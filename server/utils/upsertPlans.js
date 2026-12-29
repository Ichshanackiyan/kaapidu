/**
 * Upsert seed plans by their stable `id`: existing plans are updated in place,
 * new plans are inserted. Nothing is deleted, so leads and any other
 * collections are untouched.
 */
async function upsertSeedPlans(Plan, seedPlans) {
  if (!seedPlans.length) return { upserted: 0, modified: 0 };
  const ops = seedPlans.map((p) => ({
    updateOne: {
      filter: { id: p.id },
      update: { $set: p },
      upsert: true,
    },
  }));
  const result = await Plan.bulkWrite(ops, { ordered: false });
  return { upserted: result.upsertedCount || 0, modified: result.modifiedCount || 0 };
}

module.exports = { upsertSeedPlans };
