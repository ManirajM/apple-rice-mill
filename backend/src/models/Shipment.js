const mongoose = require('mongoose');

const trackingEventSchema = new mongoose.Schema({
  status: { type: String, required: true },
  description: { type: String, required: true },
  location: String,
  timestamp: { type: Date, default: Date.now }
});

const shipmentSchema = new mongoose.Schema({
  order: { type: mongoose.Schema.Types.ObjectId, ref: 'Order', required: true, unique: true },
  trackingNumber: { type: String, unique: true },
  carrier: { type: String, default: 'Apple Rice Mill Delivery' },
  currentStatus: {
    type: String,
    enum: ['processing', 'packed', 'shipped', 'out_for_delivery', 'delivered', 'returned'],
    default: 'processing'
  },
  estimatedDelivery: Date,
  deliveredAt: Date,
  trackingEvents: [trackingEventSchema]
}, { timestamps: true });

shipmentSchema.pre('save', function (next) {
  if (!this.trackingNumber) {
    this.trackingNumber = 'TRK' + Date.now().toString().slice(-8) + Math.floor(Math.random() * 1000);
  }
  next();
});

module.exports = mongoose.model('Shipment', shipmentSchema);
