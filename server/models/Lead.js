const mongoose = require('mongoose');
const leadSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  phone: { type: String, required: true, trim: true },
  category: { type: String, default: '' },
  city: { type: String, default: '' },
  planId: { type: String, default: '' },
  message: { type: String, default: '' },
  source: { type: String, default: 'website' },
}, { timestamps: true });
module.exports = mongoose.models.Lead || mongoose.model('Lead', leadSchema);
