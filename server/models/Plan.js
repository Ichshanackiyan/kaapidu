const mongoose = require('mongoose');

const CATEGORIES = ['term', 'health', 'investment', 'car', 'bike', 'travel', 'home', 'pet', 'cyber', 'business'];

const planSchema = new mongoose.Schema({
  id: { type: String, required: true, unique: true },
  category: { type: String, required: true, enum: CATEGORIES, index: true },
  subcategory: { type: String, default: '', index: true },
  insurer: String,
  name: String,
  baseRate: Number,
  claimRatio: Number,
  rating: Number,
  minCover: Number,
  maxCover: Number,
  features: [String],
  exclusions: [String],
  benefits: [String],
  waitingPeriod: { type: String, default: '' },
  eligibility: { type: String, default: '' },
  tag: { type: String, default: '' },
}, { timestamps: true });

module.exports = mongoose.models.Plan || mongoose.model('Plan', planSchema);
module.exports.CATEGORIES = CATEGORIES;
