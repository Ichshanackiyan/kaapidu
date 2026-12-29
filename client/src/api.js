const BASE = import.meta.env.VITE_API_URL || '/api';
async function req(path, options = {}) {
  let res;
  try {
    res = await fetch(`${BASE}${path}`, { headers: { 'Content-Type': 'application/json' }, ...options });
  } catch {
    throw new Error('Kaapidu API is offline. Start the server (port 5001) and try again — browsing pages still work.');
  }
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || `Request failed (${res.status}). Is the server running on port 5001?`);
  return data;
}
function qs(params = {}) {
  const p = new URLSearchParams();
  Object.entries(params).forEach(([k, v]) => { if (v !== '' && v != null) p.set(k, v); });
  const s = p.toString();
  return s ? `?${s}` : '';
}
export const api = {
  health: () => req('/health'),
  categories: () => req('/categories'),
  plans: (params) => req(`/plans${qs(typeof params === 'string' ? { category: params } : params)}`),
  plan: (id) => req(`/plans/${encodeURIComponent(id)}`),
  quotes: (payload) => req('/quotes', { method: 'POST', body: JSON.stringify(payload) }),
  lead: (payload) => req('/leads', { method: 'POST', body: JSON.stringify(payload) }),
};
export const inr = (n) => '₹' + Math.round(Number(n) || 0).toLocaleString('en-IN');
export function coverLabel(n) {
  n = Number(n) || 0;
  if (n >= 10000000) return `₹${+(n / 10000000).toFixed(2)} Crore`;
  if (n >= 100000) return `₹${+(n / 100000).toFixed(2)} Lakh`;
  return inr(n);
}
export const planId = (p) => p?.id ?? p?._id ?? p?.planId;
export const estMonthly = (p) => Math.max(1, Math.round(((Number(p?.minCover) || 0) * (Number(p?.baseRate) || 0)) / 12));
export function planToQuote(p) {
  const monthly = estMonthly(p);
  return {
    planId: planId(p), category: p.category, subcategory: p.subcategory,
    insurer: p.insurer, name: p.name, cover: p.minCover,
    monthlyPremium: monthly, annualPremium: monthly * 12,
    claimRatio: p.claimRatio, rating: p.rating, features: p.features || [],
    tag: p.tag, tenure: null, waitingPeriod: p.waitingPeriod, eligibility: p.eligibility,
    estimated: true,
  };
}
