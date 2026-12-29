require('dotenv').config();
const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');
const Plan = require('./models/Plan');
const Lead = require('./models/Lead');
const seedPlans = require('./data/plans');
const categoryGroups = require('./data/categories');
const { computeQuote } = require('./utils/premium');
const { upsertSeedPlans } = require('./utils/upsertPlans');

const app = express();
const PORT = process.env.PORT || 5001;
app.use(cors({ origin: process.env.CLIENT_ORIGIN || true }));
app.use(express.json());

const CATEGORIES = ['term', 'health', 'investment', 'car', 'bike', 'travel', 'home', 'pet', 'cyber', 'business'];
// Categories where the buyer's age is required and validated (18–80).
const AGE_REQUIRED = ['term', 'health'];

// ---- Database with graceful in-memory fallback ------------------------------
let dbMode = 'memory'; // 'mongodb' | 'memory'
const memoryLeads = [];

async function connectDb() {
  const uri = process.env.MONGO_URI;
  if (!uri) {
    console.log('[Kaapidu] MONGO_URI not set → running in IN-MEMORY demo mode (seed data). All APIs work; leads are kept in memory only.');
    return;
  }
  try {
    await mongoose.connect(uri, { serverSelectionTimeoutMS: 4000 });
    dbMode = 'mongodb';
    console.log('[Kaapidu] Connected to MongoDB.');
    // Keep the catalogue current without wiping anything: upsert seed plans
    // by id (insert new, update existing). Leads are never touched.
    try {
      const { upserted, modified } = await upsertSeedPlans(Plan, seedPlans);
      console.log(`[Kaapidu] Seed plans upserted (${upserted} inserted, ${modified} updated, ${seedPlans.length} in catalogue).`);
    } catch (err) {
      console.warn(`[Kaapidu] Seed upsert failed (${err.message}); serving existing collection / seed fallback.`);
    }
  } catch (err) {
    dbMode = 'memory';
    console.warn(`[Kaapidu] MongoDB unreachable (${err.message}) → falling back to IN-MEMORY demo mode. All APIs still work.`);
  }
}

// Normalise a plan (seed object or lean Mongo doc) to the API contract shape.
function normalizePlan(p) {
  const features = p.features || [];
  return {
    id: p.id,
    category: p.category,
    subcategory: p.subcategory || '',
    insurer: p.insurer,
    name: p.name,
    baseRate: p.baseRate,
    claimRatio: p.claimRatio,
    rating: p.rating,
    minCover: p.minCover,
    maxCover: p.maxCover,
    features,
    exclusions: p.exclusions || [],
    benefits: p.benefits && p.benefits.length ? p.benefits : features,
    waitingPeriod: p.waitingPeriod || '',
    eligibility: p.eligibility || '',
    tag: p.tag || '',
  };
}

async function getAllPlans() {
  if (dbMode === 'mongodb') {
    const docs = await Plan.find({}).lean();
    if (docs.length) return docs.map(normalizePlan);
  }
  return seedPlans.map(normalizePlan);
}

function filterPlans(plans, { category, subcategory, insurer, search, sort } = {}) {
  let out = plans;
  if (category) out = out.filter((p) => p.category === String(category).toLowerCase());
  if (subcategory) out = out.filter((p) => p.subcategory === String(subcategory).toLowerCase());
  if (insurer) {
    const q = String(insurer).trim().toLowerCase();
    out = out.filter((p) => String(p.insurer || '').toLowerCase().includes(q));
  }
  if (search) {
    const q = String(search).trim().toLowerCase();
    out = out.filter((p) =>
      [p.name, p.insurer, p.subcategory, ...(p.features || [])]
        .some((v) => String(v || '').toLowerCase().includes(q)));
  }
  if (sort === 'price') out = [...out].sort((a, b) => a.baseRate - b.baseRate);
  else if (sort === 'claim') out = [...out].sort((a, b) => b.claimRatio - a.claimRatio);
  else if (sort === 'rating') out = [...out].sort((a, b) => b.rating - a.rating);
  return out;
}

// ---- Routes ------------------------------------------------------------------
app.get('/api/health', async (req, res) => {
  let planCount = seedPlans.length;
  if (dbMode === 'mongodb') {
    try { planCount = (await Plan.countDocuments()) || seedPlans.length; } catch { /* keep seed count */ }
  }
  res.json({ status: 'ok', service: 'Kaapidu API', dbMode, time: new Date().toISOString(), planCount });
});

app.get('/api/categories', (req, res) => res.json({ groups: categoryGroups }));

app.get('/api/plans', async (req, res) => {
  try {
    const { category, subcategory, search, insurer, sort } = req.query;
    const plans = filterPlans(await getAllPlans(), { category, subcategory, search, insurer, sort });
    res.json({ count: plans.length, category: category || 'all', plans });
  } catch (e) { res.status(500).json({ error: 'Failed to fetch plans' }); }
});

app.get('/api/plans/:id', async (req, res) => {
  try {
    const plan = (await getAllPlans()).find((p) => p.id === req.params.id);
    if (!plan) return res.status(404).json({ error: 'Plan not found' });
    res.json({ plan });
  } catch (e) { res.status(500).json({ error: 'Failed to fetch plan' }); }
});

app.post('/api/quotes', async (req, res) => {
  const { category, subcategory, insurer, age, cover, tenure, smoker, city } = req.body || {};
  if (!CATEGORIES.includes(category)) return res.status(400).json({ error: `category must be one of: ${CATEGORIES.join(', ')}` });
  // Age is only relevant for term/health; elsewhere it is optional (default 30).
  let ageNum = 30;
  if (AGE_REQUIRED.includes(category)) {
    ageNum = Number(age);
    if (!ageNum || ageNum < 18 || ageNum > 80) return res.status(400).json({ error: 'age must be between 18 and 80' });
  } else if (age !== undefined && age !== null && age !== '') {
    ageNum = Number(age);
    if (!Number.isFinite(ageNum) || ageNum < 0 || ageNum > 100) return res.status(400).json({ error: 'age must be between 0 and 100' });
  }
  if (!Number(cover) || Number(cover) <= 0) return res.status(400).json({ error: 'cover must be a positive amount' });
  try {
    const plans = filterPlans(await getAllPlans(), { category, subcategory, insurer });
    const quotes = plans
      .map((p) => computeQuote(p, { age: ageNum, cover, tenure: Number(tenure) || 10, smoker: !!smoker, city }))
      .sort((a, b) => a.monthlyPremium - b.monthlyPremium);
    res.json({
      input: { category, subcategory: subcategory || '', age: ageNum, cover: Number(cover), tenure: Number(tenure) || 10, smoker: !!smoker, city: city || '' },
      count: quotes.length,
      quotes,
      note: 'Demo premiums computed server-side. Not a real insurance offer.',
    });
  } catch (e) { res.status(500).json({ error: 'Failed to compute quotes' }); }
});

app.post('/api/leads', async (req, res) => {
  const { name, phone, category = '', city = '', planId = '', message = '' } = req.body || {};
  if (!name || String(name).trim().length < 2) return res.status(400).json({ error: 'Please enter your full name' });
  const digits = String(phone || '').replace(/\D/g, '').replace(/^91(?=\d{10}$)/, '');
  if (!/^[6-9]\d{9}$/.test(digits)) return res.status(400).json({ error: 'Please enter a valid 10-digit Indian mobile number' });
  const lead = {
    name: String(name).trim(),
    phone: digits,
    category: String(category || ''),
    city: String(city || ''),
    planId: String(planId || '').trim().slice(0, 100),
    message: String(message || '').trim().slice(0, 1000),
    source: 'website',
  };
  try {
    if (dbMode === 'mongodb') {
      const saved = await Lead.create(lead);
      return res.status(201).json({ message: 'Thanks! Our advisor will call you shortly.', leadId: saved._id, dbMode });
    }
    const id = `mem-${Date.now()}`;
    memoryLeads.push({ id, ...lead, createdAt: new Date().toISOString() });
    return res.status(201).json({ message: 'Thanks! Our advisor will call you shortly.', leadId: id, dbMode });
  } catch (e) { res.status(500).json({ error: 'Could not save your details. Please try again.' }); }
});

app.get('/api/leads', async (req, res) => { // demo/admin view
  try {
    if (dbMode === 'mongodb') return res.json({ count: await Lead.countDocuments(), leads: await Lead.find().sort({ createdAt: -1 }).limit(50).lean() });
    res.json({ count: memoryLeads.length, leads: memoryLeads });
  } catch (e) { res.status(500).json({ error: 'Failed to fetch leads' }); }
});

app.use('/api', (req, res) => res.status(404).json({ error: 'API route not found' }));

connectDb().finally(() => app.listen(PORT, () => console.log(`[Kaapidu] API listening on http://localhost:${PORT}  (dbMode=${dbMode})`)));
