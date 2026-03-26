const mongoose = require('mongoose');

const orderItemSchema = new mongoose.Schema({
  product: { type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: true },
  name: String,
  variety: String,
  weight: Number,
  quantity: { type: Number, required: true, min: 1 },
  unitPrice: Number,      // price before GST
  gstRate: Number,
  gstAmount: Number,
  totalPrice: Number      // price * quantity (including GST)
});

const orderSchema = new mongoose.Schema({
  orderNumber: { type: String, unique: true },
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  items: [orderItemSchema],
  subtotal: { type: Number, required: true },       // before GST
  totalGST: { type: Number, required: true },
  total: { type: Number, required: true },           // after GST
  paymentMethod: { type: String, enum: ['COD', 'online'], required: true },
  paymentStatus: { type: String, enum: ['pending', 'paid', 'failed', 'refunded'], default: 'pending' },
  razorpayOrderId: String,
  razorpayPaymentId: String,
  deliveryAddress: {
    name: String,
    phone: String,
    street: String,
    city: String,
    state: String,
    pincode: String,
    country: { type: String, default: 'India' }
  },
  status: {
    type: String,
    enum: ['placed', 'confirmed', 'processing', 'packed', 'shipped', 'out_for_delivery', 'delivered', 'cancelled'],
    default: 'placed'
  },
  notes: String,
  billingGenerated: { type: Boolean, default: false }
}, { timestamps: true });

orderSchema.pre('save', async function (next) {
  if (!this.orderNumber) {
    const date = new Date();
    const seq = Math.floor(Math.random() * 9000) + 1000;
    this.orderNumber = `ORD-${date.getFullYear()}${String(date.getMonth() + 1).padStart(2, '0')}${String(date.getDate()).padStart(2, '0')}-${seq}`;
  }
  next();
});

module.exports = mongoose.model('Order', orderSchema);
