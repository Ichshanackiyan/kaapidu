import { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import Icon from './Icon.jsx';
import { api, inr, coverLabel, estMonthly, planId } from '../api.js';
import { CATEGORIES, catByKey } from '../data.js';

export const fadeUp = { initial: { opacity: 0, y: 28 }, whileInView: { opacity: 1, y: 0 }, viewport: { once: true, margin: '-60px' }, transition: { duration: 0.55 } };
export const hideOnError = (e) => { e.currentTarget.style.display = 'none'; };
export const titleCase = (s = '') => String(s).replace(/[-_]/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase());

export function Stars({ n = 0 }) {
  const full = Math.round(n);
  return <span className="stars" aria-label={`${n} out of 5`}>{'★'.repeat(full)}{'☆'.repeat(Math.max(0, 5 - full))}</span>;
}

export function PageHero({ eyebrow, title, sub, icon, img, children }) {
  return (
    <section className="page-hero">
      <div className="wrap page-hero-grid">
        <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
          {eyebrow && <span className="pill">{icon && <Icon name={icon} size={15} />} {eyebrow}</span>}
          <h1>{title}</h1>
          {sub && <p className="lead">{sub}</p>}
          {children}
        </motion.div>
        {img && <motion.div className="page-hero-img" initial={{ opacity: 0, scale: 0.97 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.6 }}>
          <img src={img} alt="" onError={hideOnError} />
        </motion.div>}
      </div>
    </section>
  );
}

export function ApiError({ error, retry }) {
  if (!error) return null;
  return (
    <div className="api-error" role="alert">
      <Icon name="bolt" size={20} />
      <div><strong>Live data unavailable.</strong><span>{error}</span></div>
      {retry && <button className="btn btn-sm btn-ghost" onClick={retry}>Retry</button>}
    </div>
  );
}

export function Loading({ label = 'Loading…' }) {
  return <div className="loading"><span className="spinner" /> {label}</div>;
}

export function PlanCard({ plan, checked, onToggleCompare, compareDisabled, index = 0 }) {
  const id = planId(plan);
  const cat = catByKey(plan.category);
  return (
    <motion.article className={`plan-card${checked ? ' picked' : ''}`} initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: Math.min(index, 8) * 0.05 }}>
      <div className="insurer">{plan.insurer}{plan.tag && <span className="tag">{plan.tag}</span>}</div>
      <h3><Link to={`/plan/${id}`}>{plan.name}</Link></h3>
      <div className="q-meta">
        <span><Stars n={plan.rating} /> {plan.rating}</span>
        <span>Claim ratio <strong>{plan.claimRatio}%</strong></span>
        {plan.subcategory && <span className="chip-sm">{titleCase(plan.subcategory)}</span>}
      </div>
      <p className="muted plan-cover">Cover {coverLabel(plan.minCover)} – {coverLabel(plan.maxCover)}</p>
      <ul className="feat">{(plan.features || []).slice(0, 3).map((f) => <li key={f}><Icon name="check" size={15} /> {f}</li>)}</ul>
      <div className="plan-card-foot">
        <div><span className="from-label">from</span><div className="monthly sm">{inr(estMonthly(plan))}<span>/mo*</span></div></div>
        <div className="plan-actions">
          {onToggleCompare && (
            <label className="compare-check"><input type="checkbox" checked={!!checked} disabled={!checked && compareDisabled} onChange={() => onToggleCompare(plan)} /> Compare</label>
          )}
          <Link className="btn btn-sm" to={`/quote?category=${plan.category}&plan=${id}`}>Get Quote</Link>
          <Link className="btn btn-sm btn-ghost" to={`/plan/${id}`}>Details</Link>
        </div>
      </div>
      {cat && <span className="sr-only">{cat.title}</span>}
    </motion.article>
  );
}

export function FaqList({ faqs, defaultOpen = 0 }) {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <div>
      {faqs.map((f, i) => (
        <div key={f.q} className="faq">
          <button onClick={() => setOpen(open === i ? -1 : i)} aria-expanded={open === i}>{f.q}<span>{open === i ? '−' : '+'}</span></button>
          <AnimatePresence initial={false}>{open === i && (
            <motion.p initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }}>{f.a}</motion.p>
          )}</AnimatePresence>
        </div>
      ))}
    </div>
  );
}

export function LeadForm({ category: cat0 = 'term', city: city0 = '', planId: pid, title = 'Talk to an advisor — free', compact = false, onDone }) {
  const [form, setForm] = useState({ name: '', phone: '', category: cat0, city: city0, message: '' });
  const [msg, setMsg] = useState('');
  const [busy, setBusy] = useState(false);
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });
  async function submit(e) {
    e.preventDefault(); setMsg('');
    const digits = form.phone.replace(/\D/g, '').slice(-10);
    if (digits.length !== 10) { setMsg('err:Please enter a valid 10-digit mobile number.'); return; }
    setBusy(true);
    try {
      const d = await api.lead({ name: form.name, phone: digits, category: form.category, city: form.city, planId: pid || undefined, message: form.message || undefined });
      setMsg('ok:' + (d.message || 'Thanks! Our advisor will call you shortly.'));
      setForm({ ...form, name: '', phone: '', message: '' });
      onDone?.();
    } catch (err) { setMsg('err:' + err.message); }
    setBusy(false);
  }
  return (
    <form className="lead-card" onSubmit={submit}>
      <h3><Icon name="phone" size={19} /> {title}</h3>
      <p className="muted">Leave your number. We call once, help you choose, and never spam.</p>
      <label>Full name<input required placeholder="e.g. Ichshanackiyan R" value={form.name} onChange={set('name')} /></label>
      <label>Mobile number<input required inputMode="numeric" placeholder="10-digit mobile" value={form.phone} onChange={set('phone')} /></label>
      {!compact && <>
        <label>Insurance type
          <select value={form.category} onChange={set('category')}>
            {CATEGORIES.map((c) => <option key={c.key} value={c.key}>{c.title}</option>)}
          </select>
        </label>
        <label>City<input placeholder="e.g. Chennai" value={form.city} onChange={set('city')} /></label>
        <label>Message (optional)<textarea rows="3" placeholder="Anything we should know?" value={form.message} onChange={set('message')} /></label>
      </>}
      <button className="btn btn-lg" disabled={busy}>{busy ? 'Sending…' : 'Request Callback'} <Icon name="arrow" size={17} /></button>
      {msg && <p className={msg.startsWith('ok:') ? 'success' : 'error'}>{msg.slice(msg.indexOf(':') + 1)}</p>}
      <small className="muted">Saved securely via our API (MongoDB when connected).</small>
    </form>
  );
}

export function CtaBand({ title = 'Protection that fits your pocket', sub = 'Compare plans from fictional demo insurers in under a minute — transparent premiums in ₹, zero spam.', category }) {
  return (
    <section className="cta-band">
      <div className="wrap cta-in">
        <motion.div {...fadeUp}><h2 className="light-h left">{title}</h2><p className="muted light">{sub}</p></motion.div>
        <div className="cta-btns">
          <Link className="btn btn-lg btn-amber" to={category ? `/quote?category=${category}` : '/quote'}>Get Instant Quote <Icon name="arrow" size={17} /></Link>
          <Link className="btn btn-lg btn-outline-light" to="/products">Browse All Products</Link>
        </div>
      </div>
    </section>
  );
}
