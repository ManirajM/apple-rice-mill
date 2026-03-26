const express = require('express');
const router = express.Router();
const Shipment = require('../models/Shipment');
const Order = require('../models/Order');
const { protect, adminOnly } = require('../middleware/auth');

// GET /api/shipments/track/:trackingNumber — public tracking
router.get('/track/:trackingNumber', async (req, res) => {
  try {
    const shipment = await Shipment.findOne({ trackingNumber: req.params.trackingNumber })
      .populate({ path: 'order', select: 'orderNumber status deliveryAddress items total', populate: { path: 'user', select: 'name' } });
    if (!shipment) return res.status(404).json({ message: 'Tracking number not found' });
    res.json(shipment);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET /api/shipments/order/:orderId — get shipment by order
router.get('/order/:orderId', protect, async (req, res) => {
  try {
    const shipment = await Shipment.findOne({ order: req.params.orderId })
      .populate('order', 'orderNumber status user');
    if (!shipment) return res.status(404).json({ message: 'Shipment not found' });
    res.json(shipment);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET /api/shipments — admin: all shipments
router.get('/', protect, adminOnly, async (req, res) => {
  try {
    const { status } = req.query;
    const filter = status ? { currentStatus: status } : {};
    const shipments = await Shipment.find(filter)
      .populate({ path: 'order', select: 'orderNumber status total deliveryAddress', populate: { path: 'user', select: 'name email phone' } })
      .sort({ createdAt: -1 });
    res.json(shipments);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Map shipment statuses to order statuses
const SHIPMENT_TO_ORDER_STATUS = {
  processing: 'processing',
  packed: 'packed',
  shipped: 'shipped',
  out_for_delivery: 'out_for_delivery',
  delivered: 'delivered',
  returned: 'cancelled'
};

// POST /api/shipments/:id/events — admin: add tracking event
router.post('/:id/events', protect, adminOnly, async (req, res) => {
  try {
    const { status, description, location } = req.body;
    const shipment = await Shipment.findById(req.params.id);
    if (!shipment) return res.status(404).json({ message: 'Shipment not found' });

    shipment.trackingEvents.push({ status, description, location });
    shipment.currentStatus = status;

    // Sync order status with shipment status
    const orderStatus = SHIPMENT_TO_ORDER_STATUS[status];
    if (orderStatus) {
      const orderUpdate = { status: orderStatus };
      if (status === 'delivered') {
        shipment.deliveredAt = new Date();
        orderUpdate.paymentStatus = 'paid';
      }
      await Order.findByIdAndUpdate(shipment.order, orderUpdate);
    }

    await shipment.save();
    res.json(shipment);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// PUT /api/shipments/:id — admin: update shipment info
router.put('/:id', protect, adminOnly, async (req, res) => {
  try {
    const { carrier, estimatedDelivery, currentStatus } = req.body;
    const update = {};
    if (carrier) update.carrier = carrier;
    if (estimatedDelivery) update.estimatedDelivery = estimatedDelivery;
    if (currentStatus) update.currentStatus = currentStatus;
    const shipment = await Shipment.findByIdAndUpdate(req.params.id, update, { new: true });
    if (!shipment) return res.status(404).json({ message: 'Shipment not found' });

    // Sync order status when shipment status changes
    if (currentStatus) {
      const orderStatus = SHIPMENT_TO_ORDER_STATUS[currentStatus];
      if (orderStatus) {
        const orderUpdate = { status: orderStatus };
        if (currentStatus === 'delivered') orderUpdate.paymentStatus = 'paid';
        await Order.findByIdAndUpdate(shipment.order, orderUpdate);
      }
    }

    res.json(shipment);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

module.exports = router;
