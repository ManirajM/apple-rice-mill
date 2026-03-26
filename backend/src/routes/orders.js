const express = require('express');
const router = express.Router();
const Order = require('../models/Order');
const Product = require('../models/Product');
const Shipment = require('../models/Shipment');
const { protect, adminOnly } = require('../middleware/auth');

// POST /api/orders — place order
router.post('/', protect, async (req, res) => {
  try {
    const { items, paymentMethod, deliveryAddress, notes } = req.body;
    const GST_RATE = Number(process.env.GST_RATE) || 5;

    let subtotal = 0;
    let totalGST = 0;
    const orderItems = [];

    for (const item of items) {
      const product = await Product.findById(item.productId);
      if (!product || !product.available) return res.status(400).json({ message: `Product ${item.productId} unavailable` });
      if (product.stock < item.quantity) return res.status(400).json({ message: `Insufficient stock for ${product.name}` });

      const gstRate = product.gstRate || GST_RATE;
      const unitPrice = product.price;
      const gstAmount = +(unitPrice * gstRate / 100 * item.quantity).toFixed(2);
      const totalPrice = +(unitPrice * item.quantity + gstAmount).toFixed(2);

      subtotal += unitPrice * item.quantity;
      totalGST += gstAmount;
      orderItems.push({ product: product._id, name: product.name, variety: product.variety, weight: product.weight, quantity: item.quantity, unitPrice, gstRate, gstAmount, totalPrice });

      // Reduce stock
      await Product.findByIdAndUpdate(product._id, { $inc: { stock: -item.quantity } });
    }

    const order = await Order.create({
      user: req.user._id, items: orderItems, subtotal: +subtotal.toFixed(2),
      totalGST: +totalGST.toFixed(2), total: +(subtotal + totalGST).toFixed(2),
      paymentMethod, deliveryAddress, notes,
      paymentStatus: paymentMethod === 'COD' ? 'pending' : 'pending'
    });

    // Auto-create shipment
    const estimated = new Date();
    estimated.setDate(estimated.getDate() + 5);
    await Shipment.create({
      order: order._id,
      estimatedDelivery: estimated,
      trackingEvents: [{ status: 'processing', description: 'Order placed and being processed', location: 'Warehouse' }]
    });

    res.status(201).json(order);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// GET /api/orders/my — user's own orders
router.get('/my', protect, async (req, res) => {
  try {
    const orders = await Order.find({ user: req.user._id })
      .populate('items.product', 'name variety weight image')
      .sort({ createdAt: -1 });
    res.json(orders);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET /api/orders — admin: all orders
router.get('/', protect, adminOnly, async (req, res) => {
  try {
    const { status, page = 1, limit = 20 } = req.query;
    const filter = status ? { status } : {};
    const orders = await Order.find(filter)
      .populate('user', 'name email phone')
      .populate('items.product', 'name variety weight')
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(Number(limit));
    const total = await Order.countDocuments(filter);
    res.json({ orders, total, page: Number(page), pages: Math.ceil(total / limit) });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET /api/orders/:id
router.get('/:id', protect, async (req, res) => {
  try {
    const order = await Order.findById(req.params.id)
      .populate('user', 'name email phone')
      .populate('items.product', 'name variety weight image');
    if (!order) return res.status(404).json({ message: 'Order not found' });
    if (req.user.role !== 'admin' && order.user._id.toString() !== req.user._id.toString())
      return res.status(403).json({ message: 'Access denied' });
    res.json(order);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Map order statuses to shipment statuses
const ORDER_TO_SHIPMENT_STATUS = {
  placed: 'processing',
  confirmed: 'processing',
  processing: 'processing',
  packed: 'packed',
  shipped: 'shipped',
  out_for_delivery: 'out_for_delivery',
  delivered: 'delivered',
  cancelled: 'returned'
};

const ORDER_STATUS_DESCRIPTIONS = {
  placed: 'Order has been placed',
  confirmed: 'Order confirmed by admin',
  processing: 'Order is being processed at warehouse',
  packed: 'Order has been packed and ready for dispatch',
  shipped: 'Order has been shipped',
  out_for_delivery: 'Order is out for delivery',
  delivered: 'Order has been delivered successfully',
  cancelled: 'Order has been cancelled'
};

// PATCH /api/orders/:id/status — admin
router.patch('/:id/status', protect, adminOnly, async (req, res) => {
  try {
    const { status, paymentStatus } = req.body;
    const update = {};
    if (status) update.status = status;
    if (paymentStatus) update.paymentStatus = paymentStatus;
    if (status === 'delivered') update.paymentStatus = 'paid';
    const order = await Order.findByIdAndUpdate(req.params.id, update, { new: true });
    if (!order) return res.status(404).json({ message: 'Order not found' });

    // Sync shipment status when order status changes
    if (status) {
      const shipmentStatus = ORDER_TO_SHIPMENT_STATUS[status];
      if (shipmentStatus) {
        const shipment = await Shipment.findOne({ order: order._id });
        if (shipment) {
          // Only add event if status actually changed
          if (shipment.currentStatus !== shipmentStatus) {
            shipment.currentStatus = shipmentStatus;
            shipment.trackingEvents.push({
              status: shipmentStatus,
              description: ORDER_STATUS_DESCRIPTIONS[status] || `Status updated to ${status}`,
              location: shipmentStatus === 'delivered' ? order.deliveryAddress?.city || 'Destination' : 'Warehouse'
            });
            if (status === 'delivered') {
              shipment.deliveredAt = new Date();
            }
            await shipment.save();
          }
        }
      }
    }

    res.json(order);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// POST /api/orders/verify-payment — Razorpay webhook
router.post('/verify-payment', protect, async (req, res) => {
  try {
    const { orderId, razorpayOrderId, razorpayPaymentId } = req.body;
    const order = await Order.findByIdAndUpdate(orderId, {
      razorpayOrderId, razorpayPaymentId, paymentStatus: 'paid', status: 'confirmed'
    }, { new: true });
    res.json({ message: 'Payment verified', order });
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// POST /api/orders/create-razorpay — create Razorpay order
router.post('/create-razorpay', protect, async (req, res) => {
  try {
    const { amount } = req.body; // in paise
    const Razorpay = require('razorpay');
    const razorpay = new Razorpay({
      key_id: process.env.RAZORPAY_KEY_ID,
      key_secret: process.env.RAZORPAY_KEY_SECRET
    });
    const razorpayOrder = await razorpay.orders.create({ amount, currency: 'INR', receipt: 'receipt_' + Date.now() });
    res.json(razorpayOrder);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
