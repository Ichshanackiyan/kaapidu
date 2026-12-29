/**
 * Server-side premium computation (demo actuarial model).
 * annual = cover * baseRate * ageFactor * tenureFactor * smokerFactor * cityFactor
 *
 * Age only prices life/health/travel risk. For asset, liability and
 * investment plans (car, bike, home, pet, cyber, business, investment)
 * the premium does not scale with the buyer's age.
 */
const AGE_PRICED = ['term', 'health', 'travel'];

function ageFactor(category, age) {
  if (!AGE_PRICED.includes(category)) return 1;
  if (age < 25) return 0.85;
  if (age < 30) return 1.0;
  if (age < 35) return 1.15;
  if (age < 40) return 1.35;
  if (age < 45) return 1.65;
  if (age < 50) return 2.05;
  if (age < 60) return 2.8;
  return 3.8;
}
const METROS = ['mumbai','delhi','bengaluru','bangalore','chennai','hyderabad','pune','kolkata','ahmedabad'];
function computeQuote(plan, { age = 30, cover, tenure = 10, smoker = false, city = '' }) {
  const clampedCover = Math.min(Math.max(Number(cover) || plan.minCover, plan.minCover), plan.maxCover);
  const tenureFactor = plan.category === 'travel' ? Math.max(0.05, tenure / 365) : (tenure >= 20 ? 0.92 : tenure >= 10 ? 1 : 1.06);
  const smokerFactor = smoker && ['term','health'].includes(plan.category) ? 1.45 : 1;
  const cityFactor = METROS.includes(String(city).trim().toLowerCase()) ? 1.08 : 1;
  let annual = clampedCover * plan.baseRate * ageFactor(plan.category, Number(age)) * tenureFactor * smokerFactor * cityFactor;
  annual = Math.max(annual, 299); // floor premium
  const annualPremium = Math.round(annual);
  const features = plan.features || [];
  return {
    planId: plan.id, category: plan.category, subcategory: plan.subcategory || '',
    insurer: plan.insurer, name: plan.name,
    cover: clampedCover, tenure: Number(tenure), claimRatio: plan.claimRatio, rating: plan.rating,
    features,
    benefits: plan.benefits && plan.benefits.length ? plan.benefits : features,
    exclusions: plan.exclusions || [],
    waitingPeriod: plan.waitingPeriod || '',
    eligibility: plan.eligibility || '',
    tag: plan.tag || '',
    annualPremium, monthlyPremium: Math.round(annualPremium / 12),
    gstIncluded: true,
  };
}
module.exports = { computeQuote, ageFactor, AGE_PRICED };
