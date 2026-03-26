const express = require('express');
const router = express.Router();
const PDFDocument = require('pdfkit');
const Order = require('../models/Order');
const { protect } = require('../middleware/auth');

// Helper: draw text constrained to a width (prevents overflow)
function cellText(doc, text, x, y, width, opts = {}) {
  doc.text(String(text), x, y, { width, lineBreak: false, ...opts });
}

// GET /api/billing/:orderId/invoice
router.get('/:orderId/invoice', protect, async (req, res) => {
  try {
    const order = await Order.findById(req.params.orderId)
      .populate('user', 'name email phone address')
      .populate('items.product', 'name variety weight');

    if (!order) return res.status(404).json({ message: 'Order not found' });
    if (req.user.role !== 'admin' && order.user._id.toString() !== req.user._id.toString())
      return res.status(403).json({ message: 'Access denied' });

    const doc = new PDFDocument({ margin: 40, size: 'A4' });
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `inline; filename=invoice-${order.orderNumber}.pdf`);
    doc.pipe(res);

    const COMPANY = {
      name: process.env.COMPANY_NAME || 'Apple Hi Tech Modern Rice Mill',
      address: process.env.COMPANY_ADDRESS || 'Ayan kollankondan junction, Rajapalayam road, Dhalavaipuram, Krishnapuram, Solaicheri, Tamil Nadu 626142',
      gstin: process.env.COMPANY_GSTIN || '33AXHPM6066C1ZM',
      email: process.env.COMPANY_EMAIL || 'info@applemodernricemill.com',
      phone: process.env.COMPANY_PHONE || '+91 90473 71199'
    };

    const pageW = doc.page.width;
    const green = '#2d6a4f';
    const leftM = 40;
    const rightM = pageW - 40;
    const contentW = rightM - leftM;

    // ============ HEADER BAR ============
    doc.rect(0, 0, pageW, 80).fill(green);

    doc.fill('#ffffff').font('Helvetica-Bold').fontSize(18);
    doc.text(COMPANY.name, leftM, 15, { width: 320 });

    doc.font('Helvetica').fontSize(8).fill('#d0d0d0');
    doc.text(COMPANY.address, leftM, 40, { width: 320 });
    doc.text(`GSTIN: ${COMPANY.gstin}  |  ${COMPANY.email}  |  ${COMPANY.phone}`, leftM, 52, { width: 350 });

    // Invoice title (right side)
    doc.fill('#ffffff').font('Helvetica-Bold').fontSize(14);
    doc.text('TAX INVOICE', rightM - 150, 15, { width: 150, align: 'right' });
    doc.font('Helvetica').fontSize(9).fill('#c0c0c0');
    doc.text(`${order.orderNumber}`, rightM - 150, 35, { width: 150, align: 'right' });
    doc.text(`Date: ${new Date(order.createdAt).toLocaleDateString('en-IN')}`, rightM - 150, 48, { width: 150, align: 'right' });

    // ============ BILL TO + ORDER INFO (two columns) ============
    let y = 100;
    const addr = order.deliveryAddress || {};
    const usr = order.user || {};

    // Left column: Bill To
    doc.fill('#2d6a4f').font('Helvetica-Bold').fontSize(10);
    doc.text('BILL TO:', leftM, y);
    y += 16;
    doc.fill('#333333').font('Helvetica').fontSize(9);
    doc.text(addr.name || usr.name || 'Customer', leftM, y, { width: 250 }); y += 13;
    doc.text(`Phone: ${addr.phone || usr.phone || '-'}`, leftM, y, { width: 250 }); y += 13;
    doc.text(addr.street || '-', leftM, y, { width: 250 }); y += 13;
    doc.text(`${addr.city || ''}, ${addr.state || ''} - ${addr.pincode || ''}`, leftM, y, { width: 250 }); y += 13;

    // Right column: Order Info
    const rightCol = rightM - 180;
    let ry = 100;
    doc.fill('#2d6a4f').font('Helvetica-Bold').fontSize(10);
    doc.text('ORDER DETAILS:', rightCol, ry, { width: 180 });
    ry += 16;
    doc.fill('#333333').font('Helvetica').fontSize(9);
    doc.text(`Payment: ${order.paymentMethod === 'COD' ? 'Cash on Delivery' : 'Online Payment'}`, rightCol, ry, { width: 180 }); ry += 13;
    doc.text(`Payment Status: ${(order.paymentStatus || 'pending').toUpperCase()}`, rightCol, ry, { width: 180 }); ry += 13;
    doc.text(`Order Status: ${(order.status || 'placed').replace(/_/g, ' ').toUpperCase()}`, rightCol, ry, { width: 180 }); ry += 13;

    // ============ SEPARATOR LINE ============
    y = Math.max(y, ry) + 15;
    doc.moveTo(leftM, y).lineTo(rightM, y).strokeColor('#cccccc').lineWidth(0.5).stroke();
    y += 10;

    // ============ ITEMS TABLE ============
    // Column definitions: x position and width
    const cols = {
      sno:     { x: leftM,       w: 30 },
      product: { x: leftM + 30,  w: 160 },
      weight:  { x: leftM + 190, w: 50 },
      qty:     { x: leftM + 240, w: 35 },
      price:   { x: leftM + 275, w: 70 },
      gst:     { x: leftM + 345, w: 85 },
      total:   { x: leftM + 430, w: 85 }
    };
    const tableW = contentW;
    const rowH = 22;

    // Table header
    doc.rect(leftM, y, tableW, rowH).fill(green);
    doc.fill('#ffffff').font('Helvetica-Bold').fontSize(8);
    cellText(doc, '#',          cols.sno.x + 4,     y + 7, cols.sno.w);
    cellText(doc, 'Product',    cols.product.x + 4,  y + 7, cols.product.w);
    cellText(doc, 'Weight',     cols.weight.x + 4,   y + 7, cols.weight.w);
    cellText(doc, 'Qty',        cols.qty.x + 4,      y + 7, cols.qty.w);
    cellText(doc, 'Unit Price', cols.price.x + 4,    y + 7, cols.price.w);
    cellText(doc, 'GST',        cols.gst.x + 4,      y + 7, cols.gst.w);
    cellText(doc, 'Total',      cols.total.x + 4,    y + 7, cols.total.w);
    y += rowH;

    // Table rows
    order.items.forEach((item, idx) => {
      // Alternating row background
      if (idx % 2 === 0) {
        doc.rect(leftM, y, tableW, rowH).fill('#f7f7f7');
      } else {
        doc.rect(leftM, y, tableW, rowH).fill('#ffffff');
      }

      // Row border bottom
      doc.moveTo(leftM, y + rowH).lineTo(rightM, y + rowH).strokeColor('#e0e0e0').lineWidth(0.3).stroke();

      doc.fill('#333333').font('Helvetica').fontSize(8);
      const textY = y + 7;

      cellText(doc, idx + 1,                                  cols.sno.x + 4,     textY, cols.sno.w);
      cellText(doc, `${item.name} (${item.variety})`,         cols.product.x + 4,  textY, cols.product.w);
      cellText(doc, `${item.weight} kg`,                      cols.weight.x + 4,   textY, cols.weight.w);
      cellText(doc, item.quantity,                             cols.qty.x + 4,      textY, cols.qty.w);
      cellText(doc, `Rs.${item.unitPrice.toFixed(2)}`,        cols.price.x + 4,    textY, cols.price.w);
      cellText(doc, `Rs.${item.gstAmount.toFixed(2)} (${item.gstRate}%)`, cols.gst.x + 4, textY, cols.gst.w);

      doc.font('Helvetica-Bold');
      cellText(doc, `Rs.${item.totalPrice.toFixed(2)}`,       cols.total.x + 4,    textY, cols.total.w);

      y += rowH;
    });

    // ============ TOTALS BOX (right-aligned) ============
    y += 15;
    const totBoxX = rightM - 220;
    const totBoxW = 220;

    // Subtotal row
    doc.rect(totBoxX, y, totBoxW, 22).fill('#f9f9f9').strokeColor('#dddddd').lineWidth(0.5).stroke();
    doc.fill('#555555').font('Helvetica').fontSize(9);
    doc.text('Subtotal (excl. GST):', totBoxX + 10, y + 6, { width: 120 });
    doc.font('Helvetica-Bold').fill('#333333');
    doc.text(`Rs.${order.subtotal.toFixed(2)}`, totBoxX + 130, y + 6, { width: 80, align: 'right' });
    y += 22;

    // GST row
    doc.rect(totBoxX, y, totBoxW, 22).fill('#f9f9f9').strokeColor('#dddddd').lineWidth(0.5).stroke();
    doc.fill('#555555').font('Helvetica').fontSize(9);
    doc.text(`GST (${order.items[0]?.gstRate || 5}%):`, totBoxX + 10, y + 6, { width: 120 });
    doc.font('Helvetica-Bold').fill('#333333');
    doc.text(`Rs.${order.totalGST.toFixed(2)}`, totBoxX + 130, y + 6, { width: 80, align: 'right' });
    y += 22;

    // Grand total row
    doc.rect(totBoxX, y, totBoxW, 28).fill(green);
    doc.fill('#ffffff').font('Helvetica-Bold').fontSize(11);
    doc.text('GRAND TOTAL:', totBoxX + 10, y + 8, { width: 120 });
    doc.text(`Rs.${order.total.toFixed(2)}`, totBoxX + 130, y + 8, { width: 80, align: 'right' });
    y += 28;

    // ============ AMOUNT IN WORDS ============
    y += 15;
    doc.fill('#666666').font('Helvetica').fontSize(8);
    doc.text(`Amount in words: ${numberToWords(order.total)} Rupees Only`, leftM, y, { width: contentW });

    // ============ TERMS ============
    y += 25;
    doc.moveTo(leftM, y).lineTo(rightM, y).strokeColor('#cccccc').lineWidth(0.5).stroke();
    y += 10;
    doc.fill('#888888').font('Helvetica').fontSize(7);
    doc.text('Terms & Conditions:', leftM, y, { width: contentW });
    y += 11;
    doc.text('1. Goods once sold will not be taken back or exchanged.', leftM, y, { width: contentW }); y += 10;
    doc.text('2. All disputes subject to Thanjavur jurisdiction.', leftM, y, { width: contentW }); y += 10;
    doc.text('3. E&OE - Errors and Omissions Excepted.', leftM, y, { width: contentW });

    // ============ FOOTER BAR (bottom of page) ============
    const footerY = doc.page.height - 55;
    doc.rect(0, footerY, pageW, 55).fill('#f5f5f5');
    doc.fill('#888888').font('Helvetica').fontSize(8);
    doc.text('Thank you for your purchase! This is a computer-generated invoice and does not require a signature.', leftM, footerY + 10, { width: contentW, align: 'center' });
    doc.text(`${COMPANY.name}  |  GSTIN: ${COMPANY.gstin}  |  ${COMPANY.email}  |  ${COMPANY.phone}`, leftM, footerY + 25, { width: contentW, align: 'center' });

    doc.end();

    await Order.findByIdAndUpdate(order._id, { billingGenerated: true });
  } catch (err) {
    console.error('Billing error:', err);
    if (!res.headersSent) {
      res.status(500).json({ message: err.message });
    }
  }
});

// Convert number to Indian English words
function numberToWords(num) {
  if (num === 0) return 'Zero';
  const ones = ['', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine',
    'Ten', 'Eleven', 'Twelve', 'Thirteen', 'Fourteen', 'Fifteen', 'Sixteen', 'Seventeen', 'Eighteen', 'Nineteen'];
  const tens = ['', '', 'Twenty', 'Thirty', 'Forty', 'Fifty', 'Sixty', 'Seventy', 'Eighty', 'Ninety'];

  const whole = Math.floor(num);
  const paise = Math.round((num - whole) * 100);

  function convert(n) {
    if (n < 20) return ones[n];
    if (n < 100) return tens[Math.floor(n / 10)] + (n % 10 ? ' ' + ones[n % 10] : '');
    if (n < 1000) return ones[Math.floor(n / 100)] + ' Hundred' + (n % 100 ? ' and ' + convert(n % 100) : '');
    if (n < 100000) return convert(Math.floor(n / 1000)) + ' Thousand' + (n % 1000 ? ' ' + convert(n % 1000) : '');
    if (n < 10000000) return convert(Math.floor(n / 100000)) + ' Lakh' + (n % 100000 ? ' ' + convert(n % 100000) : '');
    return convert(Math.floor(n / 10000000)) + ' Crore' + (n % 10000000 ? ' ' + convert(n % 10000000) : '');
  }

  let result = convert(whole);
  if (paise > 0) result += ' and ' + convert(paise) + ' Paise';
  return result;
}

module.exports = router;
