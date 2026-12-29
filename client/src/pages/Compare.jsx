import { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { inr, coverLabel } from '../api.js';
import Icon from '../components/Icon.jsx';
import { titleCase } from '../components/ui.jsx';

export function loadCompare() {
  try { return JSON.parse(localStorage.getItem('kaapidu-compare') || '[]'); } catch { return []; }
}
export function saveCompare(list) { localStorage.setItem('kaapidu-compare', JSON.stringify(list)); }

export function CompareTable({ quotes }) {
  if (!quotes.length) return null;
  const cheapest = Math.min(...quotes.map((q) => q.monthlyPremium));
  const bestClaim = Math.max(...quotes.map((q) => q.claimRatio || 0));
  const bestRating = Math.max(...quotes.map((q) => q.rating || 0));
  const rows = [
    ['Monthly premium', (q) => <strong className={q.monthlyPremium === cheapest ? 'best' : ''}>{q.estimated ? 'from ' : ''}{inr(q.monthlyPremium)}/mo{q.monthlyPremium === cheapest && quotes.length > 1 ? ' ★ cheapest' : ''}</strong>],
    ['Annual premium', (q) => inr(q.annualPremium) + ' /yr'],
    ['Cover amount', (q) => coverLabel(q.cover)],
    ['Category', (q) => titleCase(q.subcategory || q.category || '—')],
    ['Claim settlement ratio', (q) => <span className={q.claimRatio === bestClaim ? 'best' : ''}>{q.claimRatio}%{q.claimRatio === bestClaim && quotes.length > 1 ? ' ★ best' : ''}</span>],
    ['Customer rating', (q) => <span className={q.rating === bestRating ? 'best' : ''}>★ {q.rating} / 5</span>],
    ['Tenure', (q) => q.tenure == null ? '—' : q.category === 'travel' ? `${q.tenure} days` : `${q.tenure} years`],
    ...(quotes.some((q) => q.waitingPeriod) ? [['Waiting period', (q) => q.waitingPeriod || '—']] : []),
    ...(quotes.some((q) => q.eligibility) ? [['Eligibility', (q) => q.eligibility || '—']] : []),
    ['Key features', (q) => <ul className="feat">{(q.features || []).map((f) => <li key={f}><Icon name="check" size={14} /> {f}</li>)}</ul>],
  ];
  return (
    <div className="table-scroll"><table className="compare-table">
      <thead><tr><th></th>{quotes.map((q) => (
        <th key={q.planId}>
          <div className="insurer">{q.insurer}</div>
          <Link to={`/plan/${q.planId}`}>{q.name}</Link>
          {q.tag && <span className="tag">{q.tag}</span>}
          <div className="cmp-cta"><Link className="btn btn-sm" to={`/quote?category=${q.category || ''}&plan=${q.planId}`}>Get Quote</Link></div>
        </th>
      ))}</tr></thead>
      <tbody>{rows.map(([label, fn]) => <tr key={label}><th>{label}</th>{quotes.map((q) => <td key={q.planId}>{fn(q)}</td>)}</tr>)}</tbody>
    </table></div>
  );
}

export default function Compare() {
  const [quotes, setQuotes] = useState(loadCompare);
  const remove = (id) => { const next = quotes.filter((q) => q.planId !== id); setQuotes(next); saveCompare(next); };
  const clear = () => { setQuotes([]); saveCompare([]); };
  return (
    <main className="wrap page">
      <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }}>
        <span className="pill"><Icon name="scale" size={15} /> Side-by-side</span>
        <h1>Compare plans</h1>
        <p className="muted">Your selected plans (up to 3) from quote results or the plans catalogue. Catalogue premiums are estimates from minimum cover.</p>
        {quotes.length ? (
          <>
            <div className="chip-row">
              {quotes.map((q) => <span key={q.planId} className="chip">{q.insurer} · {q.name}<button aria-label={`Remove ${q.name}`} onClick={() => remove(q.planId)}><Icon name="x" size={13} /></button></span>)}
              <button className="btn btn-sm btn-ghost" onClick={clear}>Clear all</button>
              <Link className="btn btn-sm" to="/plans">Add more plans</Link>
            </div>
            <CompareTable quotes={quotes} />
            {quotes.length === 1 && <p className="muted center" style={{ marginTop: 16 }}>Add at least one more plan for a true side-by-side. <Link to="/plans">Browse plans →</Link></p>}
          </>
        ) : (
          <div className="empty">
            <Icon name="scale" size={40} />
            <p>No plans selected yet. Tick “Compare” on up to 3 plans from quotes or the catalogue.</p>
            <div className="cta-btns center-btns"><Link className="btn" to="/quote">Get quotes</Link><Link className="btn btn-ghost" to="/plans">Browse plans</Link></div>
          </div>
        )}
      </motion.div>
    </main>
  );
}
