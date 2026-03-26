const mongoose = require('mongoose');

const productSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  variety: {
    type: String,
    required: true,
    enum: ['Basmati', 'Sona Masoori', 'Ponni', 'IR-64', 'Jasmine', 'Brown Rice', 'Raw Rice', 'Boiled Rice']
  },
  weight: {
    type: Number,
    required: true,
    enum: [5, 10, 26]  // kg options
  },
  price: { type: Number, required: true, min: 0 },
  stock: { type: Number, required: true, default: 0, min: 0 },
  gstRate: { type: Number, default: 5 },  // 5% GST on packaged rice
  description: { type: String },
  image: { type: String, default: '' },
  available: { type: Boolean, default: true },
  lowStockThreshold: { type: Number, default: 10 }
}, { timestamps: true });

productSchema.virtual('priceWithGST').get(function () {
  return +(this.price * (1 + this.gstRate / 100)).toFixed(2);
});

productSchema.virtual('isLowStock').get(function () {
  return this.stock <= this.lowStockThreshold;
});

productSchema.set('toJSON', { virtuals: true });

module.exports = mongoose.model('Product', productSchema);
