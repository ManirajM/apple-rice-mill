const express = require('express');
const router = express.Router();
const Order = require('../models/Order');
const Product = require('../models/Product');
const { protect, adminOnly } = require('../middleware/auth');

// GET /api/reports/daily?date=YYYY-MM-DD
router.get('/daily', protect, adminOnly, async (req, res) => {
  try {
    const dateStr = req.query.date || new Date().toISOString().split('T')[0];
    const start = new Date(dateStr);
    start.setHours(0, 0, 0, 0);
    const end = new Date(dateStr);
    end.setHours(23, 59, 59, 999);

    const orders = await Order.find({ createdAt: { $gte: start, $lte: end }, status: { $ne: 'cancelled' } })
      .populate('user', 'name email').populate('items.product', 'name variety weight');

    const totalRevenue = orders.reduce((s, o) => s + o.total, 0);
    const totalGST = orders.reduce((s, o) => s + o.totalGST, 0);
    const totalOrders = orders.length;
    const totalItems = orders.reduce((s, o) => s + o.items.reduce((a, i) => a + i.quantity, 0), 0);

    // Product-wise breakdown
    const productSales = {};
    orders.forEach(order => {
      order.items.forEach(item => {
        const key = item.product?._id?.toString() || item.name;
        if (!productSales[key]) productSales[key] = { name: item.name, variety: item.variety, weight: item.weight, quantity: 0, revenue: 0 };
        productSales[key].quantity += item.quantity;
        productSales[key].revenue += item.totalPrice;
      });
    });

    res.json({ date: dateStr, totalOrders, totalRevenue: +totalRevenue.toFixed(2), totalGST: +totalGST.toFixed(2), netRevenue: +(totalRevenue - totalGST).toFixed(2), totalItems, productSales: Object.values(productSales), orders });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET /api/reports/monthly?year=YYYY&month=MM
router.get('/monthly', protect, adminOnly, async (req, res) => {
  try {
    const year = Number(req.query.year) || new Date().getFullYear();
    const month = Number(req.query.month) || new Date().getMonth() + 1;
    const start = new Date(year, month - 1, 1);
    const end = new Date(year, month, 0, 23, 59, 59, 999);

    const orders = await Order.find({ createdAt: { $gte: start, $lte: end }, status: { $ne: 'cancelled' } })
      .populate('items.product', 'name variety weight');

    // Daily breakdown
    const dailyData = {};
    orders.forEach(order => {
      const day = new Date(order.createdAt).getDate();
      if (!dailyData[day]) dailyData[day] = { day, orders: 0, revenue: 0, gst: 0 };
      dailyData[day].orders += 1;
      dailyData[day].revenue += order.total;
      dailyData[day].gst += order.totalGST;
    });

    // Product-wise breakdown
    const productSales = {};
    orders.forEach(order => {
      order.items.forEach(item => {
        const key = item.name + '-' + item.weight;
        if (!productSales[key]) productSales[key] = { name: item.name, variety: item.variety, weight: item.weight, quantity: 0, revenue: 0 };
        productSales[key].quantity += item.quantity;
        productSales[key].revenue += item.totalPrice;
      });
    });

    const totalRevenue = orders.reduce((s, o) => s + o.total, 0);
    const totalGST = orders.reduce((s, o) => s + o.totalGST, 0);

    res.json({
      year, month, totalOrders: orders.length,
      totalRevenue: +totalRevenue.toFixed(2), totalGST: +totalGST.toFixed(2),
      netRevenue: +(totalRevenue - totalGST).toFixed(2),
      dailyBreakdown: Object.values(dailyData).sort((a, b) => a.day - b.day),
      productSales: Object.values(productSales).sort((a, b) => b.revenue - a.revenue)
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET /api/reports/stock — stock overview
router.get('/stock', protect, adminOnly, async (req, res) => {
  try {
    const products = await Product.find().sort({ stock: 1 });
    const totalProducts = products.length;
    const lowStock = products.filter(p => p.stock <= p.lowStockThreshold);
    const outOfStock = products.filter(p => p.stock === 0);
    res.json({ totalProducts, lowStock: lowStock.length, outOfStock: outOfStock.length, products });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET /api/reports/summary — dashboard summary
router.get('/summary', protect, adminOnly, async (req, res) => {
  try {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const todayEnd = new Date();
    todayEnd.setHours(23, 59, 59, 999);

    const [totalOrders, todayOrders, pendingOrders, totalProducts, lowStockCount] = await Promise.all([
      Order.countDocuments({ status: { $ne: 'cancelled' } }),
      Order.countDocuments({ createdAt: { $gte: today, $lte: todayEnd } }),
      Order.countDocuments({ status: { $in: ['placed', 'confirmed', 'processing'] } }),
      Product.countDocuments(),
      Product.countDocuments({ $expr: { $lte: ['$stock', '$lowStockThreshold'] } })
    ]);

    const revenueResult = await Order.aggregate([
      { $match: { status: { $ne: 'cancelled' } } },
      { $group: { _id: null, total: { $sum: '$total' } } }
    ]);

    const todayRevResult = await Order.aggregate([
      { $match: { createdAt: { $gte: today, $lte: todayEnd }, status: { $ne: 'cancelled' } } },
      { $group: { _id: null, total: { $sum: '$total' } } }
    ]);

    // Last 7 days chart data
    const last7 = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      d.setHours(0, 0, 0, 0);
      const dEnd = new Date(d);
      dEnd.setHours(23, 59, 59, 999);
      const dayOrders = await Order.find({ createdAt: { $gte: d, $lte: dEnd }, status: { $ne: 'cancelled' } });
      last7.push({
        date: d.toLocaleDateString('en-IN', { month: 'short', day: 'numeric' }),
        orders: dayOrders.length,
        revenue: +dayOrders.reduce((s, o) => s + o.total, 0).toFixed(2)
      });
    }

    res.json({
      totalOrders, todayOrders, pendingOrders, totalProducts, lowStockCount,
      totalRevenue: revenueResult[0]?.total || 0,
      todayRevenue: todayRevResult[0]?.total || 0,
      last7DaysChart: last7
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
