import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { CATEGORIES, catByKey } from '../data.js';
import { api, inr, coverLabel } from '../api.js';
import Icon from '../components/Icon.jsx';
import { ApiError, LeadForm, Stars } from '../components/ui.jsx';
import { CompareTable, saveCompare } from './Compare.jsx';

export default function Quote() {
  const [params] = useSearchParams();
  const planParam = params.get('plan') || '';
  const initialCat = catByKey(params.get('category')) || CATEGORIES[0];
  const [step, setStep] = useState(1);
  const [form, setForm] = useState({
    category: initialCat.key,
    age: Number(params.get('age')) || 28,
    cover: Number(params.get('cover')) || initialCat.defaultCover,
    tenure: Number(params.get('tenure')) || initialCat.tenure,
    smoker: params.get('smoker') === 'true',
    city: params.get('city') || 'Chennai',
  });
  const [planName, setPlanName] = useState('');
  const [quotes, setQuotes] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [selected, setSelected] = useState([]);
  const [sort, setSort] = useState('price');
  const topRef = useRef(null);
  const cat = catByKey(form.category);

  useEffect(() => {
    if (!planParam) return;
    api.plan(planParam).then((d) => {
      const p = d.plan || d;
      setPlanName(`${p.insurer} · ${p.name}`);
      setForm((f) => {
        const c = catByKey(p.category);
        if (!c) return f;
        const cover = c.covers.includes(p.minCover) ? p.minCover : c.defaultCover;
        return { ...f, category: p.category, cover: params.get('cover') ? f.cover : cover, tenure: params.get('tenure') ? f.tenure : c.tenure };
      });
    }).catch(() => setPlanName(''));
  }, [planParam]); // eslint-disable-line

  const pickCategory = (key) => {
    const c = catByKey(key);
    setForm((f) => ({ ...f, category: key, cover: c.defaultCover, tenure: c.tenure }));
  };
  const goStep = (n) => { setStep(n); topRef.current?.scrollIntoView({ behavior: 'smooth' }); };

  async function getQuotes(e) {
    e.preventDefault(); setLoading(true); setError(''); setSelected([]);
    try {
      const data = await api.quotes({ ...form, age: Number(form.age), cover: Number(form.cover), tenure: Number(form.tenure) });
      setQuotes(data.quotes || []);
      if (planParam && (data.quotes || []).some((q) => String(q.planId) === String(planParam))) setSelected([planParam]);
      goStep(2);
    } catch (err) { setError(err.message); setQuotes(null); }
    setLoading(false);
  }

  const toggleSelect = (q) => {
    setSelected((prev) => {
      const next = prev.includes(q.planId) ? prev.filter((id) => id !== q.planId) : prev.length >= 3 ? prev : [...prev, q.planId];
      saveCompare((quotes || []).filter((x) => next.includes(x.planId)));
      return next;
    });
  };
  const sorted = useMemo(() => quotes ? [...quotes].sort((a, b) =>
    sort === 'price' ? a.monthlyPremium - b.monthlyPremium : sort === 'claim' ? b.claimRatio - a.claimRatio : b.rating - a.rating) : [], [quotes, sort]);
  const compareQuotes = (quotes || []).filter((q) => selected.includes(q.planId));
  const chosen = compareQuotes[0] || sorted[0];

  return (
    <main className="wrap page" ref={topRef}>
      <span className="pill"><Icon name="bolt" size={15} /> Instant quotes · GST included</span>
      <h1>Get your personalised quote</h1>
      <p className="muted">Premium is computed on our server from your age, cover, tenure, smoking status &amp; city.</p>

      <ol className="stepper">
        {[['1', 'Your details'], ['2', 'Compare quotes'], ['3', 'Talk to advisor']].map(([n, label], i) => (
          <li key={n} className={step === i + 1 ? 'active' : step > i + 1 ? 'done' : ''}>
            <button onClick={() => (i + 1 === 1 || quotes) && goStep(i + 1)}><span className="step-num">{step > i + 1 ? '✓' : n}</span> {label}</button>
          </li>
        ))}
      </ol>

      <AnimatePresence mode="wait">
        {step === 1 && (
          <motion.form key="s1" className="quote-form card" onSubmit={getQuotes} initial={{ opacity: 0, x: 24 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -24 }}>
            {planName && <p className="plan-banner"><Icon name="shield" size={17} /> Quoting for <strong>{planName}</strong> — it will be highlighted in your results.</p>}
            <div className="cat-tabs">
              {CATEGORIES.map((c) => (
                <button type="button" key={c.key} className={form.category === c.key ? 'tab active' : 'tab'} onClick={() => pickCategory(c.key)}>
                  <Icon name={c.icon} size={16} /> {c.short}
                </button>
              ))}
            </div>
            <div className="form-grid">
              <label>Your age<input type="number" min="18" max="80" required value={form.age} onChange={(e) => setForm({ ...form, age: e.target.value })} /></label>
              <label>Cover amount
                <select value={form.cover} onChange={(e) => setForm({ ...form, cover: Number(e.target.value) })}>
                  {cat.covers.map((v) => <option key={v} value={v}>{coverLabel(v)}</option>)}
                  {!cat.covers.includes(Number(form.cover)) && <option value={form.cover}>{coverLabel(form.cover)}</option>}
                </select>
              </label>
              <label>{cat.tenureLabel}<input type="number" min="1" max={form.category === 'travel' ? 180 : 50} required value={form.tenure} onChange={(e) => setForm({ ...form, tenure: e.target.value })} /></label>
              <label>City<input type="text" placeholder="e.g. Chennai" value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })} /></label>
              <label>Do you smoke / use tobacco?
                <span className="seg">
                  <button type="button" className={!form.smoker ? 'seg-btn active' : 'seg-btn'} onClick={() => setForm({ ...form, smoker: false })}>No</button>
                  <button type="button" className={form.smoker ? 'seg-btn active' : 'seg-btn'} onClick={() => setForm({ ...form, smoker: true })}>Yes</button>
                </span>
              </label>
              <button className="btn btn-lg submit" disabled={loading}>{loading ? 'Computing quotes…' : `Compare ${cat.title}`} <Icon name="arrow" size={16} /></button>
            </div>
            <ApiError error={error} />
            <p className="muted small">Not sure how much cover you need? <Link to="/calculator">Use our calculators</Link> first.</p>
          </motion.form>
        )}

        {step === 2 && quotes && (
          <motion.section key="s2" initial={{ opacity: 0, x: 24 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -24 }}>
            <div className="results-head">
              <div>
                <h2 className="left">{quotes.length} {cat.title} quotes for you</h2>
                <p className="muted">Age {form.age} · {coverLabel(Number(form.cover))} cover · {form.tenure} {form.category === 'travel' ? 'days' : 'years'} · {form.city || 'India'}{form.smoker ? ' · smoker' : ''} · GST included. Tick up to 3 to compare.</p>
              </div>
              <label className="sort">Sort by
                <select value={sort} onChange={(e) => setSort(e.target.value)}>
                  <option value="price">Lowest premium</option><option value="claim">Claim ratio</option><option value="rating">Rating</option>
                </select>
              </label>
            </div>
            {quotes.length === 0 ? (
              <div className="empty"><p>No plans matched. Try a different cover amount.</p><button className="btn" onClick={() => goStep(1)}>Edit details</button></div>
            ) : (
              <div className="quote-list">
                {sorted.map((q, i) => (
                  <motion.article key={q.planId} className={`quote-card${selected.includes(q.planId) ? ' picked' : ''}${String(q.planId) === String(planParam) ? ' highlighted' : ''}`}
                    initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: Math.min(i, 8) * 0.06 }}>
                    <div className="q-main">
                      <div className="insurer">{q.insurer}{q.tag && <span className="tag">{q.tag}</span>}{String(q.planId) === String(planParam) && <span className="tag tag-you">Your pick</span>}</div>
                      <h3><Link to={`/plan/${q.planId}`}>{q.name}</Link></h3>
                      <div className="q-meta"><span><Stars n={q.rating} /> {q.rating}</span><span>Claim ratio <strong>{q.claimRatio}%</strong></span><span>Cover <strong>{coverLabel(q.cover)}</strong></span></div>
                      <ul className="feat inline">{(q.features || []).map((f) => <li key={f}><Icon name="check" size={14} /> {f}</li>)}</ul>
                    </div>
                    <div className="q-price">
                      <div className="monthly">{inr(q.monthlyPremium)}<span>/month</span></div>
                      <div className="muted">{inr(q.annualPremium)}/year</div>
                      <label className="compare-check"><input type="checkbox" checked={selected.includes(q.planId)} onChange={() => toggleSelect(q)} disabled={!selected.includes(q.planId) && selected.length >= 3} /> Compare</label>
                      <button className="btn btn-sm" onClick={() => { if (!selected.includes(q.planId)) toggleSelect(q); goStep(3); }}>Buy / Talk to Advisor</button>
                    </div>
                  </motion.article>
                ))}
              </div>
            )}
            {compareQuotes.length >= 2 && (
              <motion.div initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }}>
                <h3 className="cmp-title">Side-by-side comparison ({compareQuotes.length} plans) · <Link to="/compare">open full compare page →</Link></h3>
                <CompareTable quotes={compareQuotes} />
              </motion.div>
            )}
            {selected.length === 1 && <p className="muted center">Select one more plan to see the side-by-side comparison.</p>}
            <div className="step-nav">
              <button className="btn btn-ghost" onClick={() => goStep(1)}>← Edit details</button>
              <button className="btn btn-lg" onClick={() => goStep(3)}>Continue to advisor callback <Icon name="arrow" size={16} /></button>
            </div>
          </motion.section>
        )}

        {step === 3 && (
          <motion.section key="s3" className="two-col" initial={{ opacity: 0, x: 24 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -24 }}>
            <div>
              <h2 className="left">Almost covered!</h2>
              {chosen ? (
                <div className="info-card highlight">
                  <div className="insurer">{chosen.insurer}{chosen.tag && <span className="tag">{chosen.tag}</span>}</div>
                  <h3>{chosen.name}</h3>
                  <div className="monthly">{inr(chosen.monthlyPremium)}<span>/month</span></div>
                  <p className="muted">{coverLabel(chosen.cover)} cover · claim ratio {chosen.claimRatio}% · ★ {chosen.rating} · {inr(chosen.annualPremium)}/year</p>
                  <ul className="feat">{(chosen.features || []).map((f) => <li key={f}><Icon name="check" size={15} /> {f}</li>)}</ul>
                </div>
              ) : <p className="muted">Request a callback and an advisor will help you pick the right {cat.short} plan.</p>}
              <ul className="feat" style={{ marginTop: 18 }}>
                <li><Icon name="check" size={15} /> One callback, zero spam — we never sell your number</li>
                <li><Icon name="check" size={15} /> Help in Tamil, English, Hindi, Telugu, Malayalam &amp; Kannada</li>
                <li><Icon name="check" size={15} /> Claims buddy support for the life of your policy</li>
              </ul>
              <button className="btn btn-ghost" onClick={() => goStep(quotes ? 2 : 1)}>← Back to {quotes ? 'quotes' : 'details'}</button>
            </div>
            <LeadForm category={form.category} city={form.city} planId={chosen?.planId} title="Request your free callback" />
          </motion.section>
        )}
      </AnimatePresence>
    </main>
  );
}
