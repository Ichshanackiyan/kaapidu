require('dotenv').config();
const mongoose = require('mongoose');
const Plan = require('./models/Plan');
const plans = require('./data/plans');
const { upsertSeedPlans } = require('./utils/upsertPlans');

(async () => {
  const uri = process.env.MONGO_URI;
  if (!uri) { console.log('MONGO_URI not set — nothing to seed. The server will use in-memory seed data automatically.'); process.exit(0); }
  try {
    await mongoose.connect(uri, { serverSelectionTimeoutMS: 5000 });
    // Upsert by plan id only — never deletes plans or touches leads.
    const { upserted, modified } = await upsertSeedPlans(Plan, plans);
    const total = await Plan.countDocuments();
    console.log(`Seed upsert complete: ${upserted} inserted, ${modified} updated, ${total} plans in collection.`);
  } catch (e) {
    console.error('Seed failed:', e.message);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect().catch(() => {});
  }
})();
