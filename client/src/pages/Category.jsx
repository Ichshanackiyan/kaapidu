import { useEffect, useMemo, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { api, planId, planToQuote } from '../api.js';
import { CATEGORIES, catByKey } from '../data.js';
import { CATEGORY_CONTENT } from '../content.js';
import Icon from '../components/Icon.jsx';
import { fadeUp, ApiError, Loading, PlanCard, FaqList, CtaBand, titleCase } from '../components/ui.jsx';
import { loadCompare, saveCompare } from './Compare.jsx';

function ListCard({ icon, title, items, tone }) {
  return (
    <motion.div className={`info-card ${tone || ''}`} {...fadeUp}>
      <h3><span className="icon-badge"><Icon name={icon} size={20} /></span> {title}</h3>
      <ul className="feat">{items.map((x) => <li key={x}><Icon name={tone === 'bad' ? 'x' : 'check'} size={15} /> {x}</li>)}</ul>
    </motion.div>
  );
}

export default function Category() {
  const { slug } = useParams();
  const [params, setParams] = useSearchParams();
  const sub = params.get('sub') || '';
  const cat = catByKey(slug);
  const content = CATEGORY_CONTENT[slug];
  const [plans, setPlans] = useState(null);
  const [error, setError] = useState('');
  const [compare, setCompare] = useState(() => loadCompare().map((q) => q.planId));

  const load = () => {
    setError(''); setPlans(null);
    api.plans({ category: slug }).then((d) => setPlans(d.plans || [])).catch((e) => { setError(e.message); setPlans([]); });
  };
  useEffect(load, [slug]);

  const subs = useMemo(() => [...new Set((plans || []).map((p) => p.subcategory).filter(Boolean))], [plans]);
  const shown = useMemo(() => (plans || []).filter((p) => !sub || p.subcategory === sub), [plans, sub]);

  if (!cat || !content) {
    return <main className="wrap page"><div className="empty"><h1>Category not found</h1><p className="muted">We could not find “{slug}”.</p><Link className="btn" to="/products">Browse all products</Link></div></main>;
  }

  const toggleCompare = (plan) => {
    const id = planId(plan);
    setCompare((prev) => {
      const next = prev.includes(id) ? prev.filter((x) => x !== id) : prev.length >= 3 ? prev : [...prev, id];
      const byId = Object.fromEntries((plans || []).map((p) => [planId(p), p]));
      const kept = loadCompare().filter((q) => next.includes(q.planId) && !byId[q.planId]);
      saveCompare([...kept, ...next.filter((x) => byId[x]).map((x) => planToQuote(byId[x]))].slice(0, 3));
      return next;
    });
  };

  return (
    <main>
      <section className="page-hero">
        <div className="wrap page-hero-grid">
          <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }}>
            <span className="pill"><Icon name={cat.icon} size={15} /> {cat.title} · plans from {cat.from}</span>
            <h1>{cat.title}</h1>
            <p className="lead">{cat.desc}</p>
            <div className="hero-cta">
              <Link className="btn btn-lg" to={`/quote?category=${slug}`}>Get {cat.short} Quotes <Icon name="arrow" size={17} /></Link>
              <Link className="btn btn-ghost btn-lg" to={`/plans?category=${slug}`}>Compare All Plans</Link>
            </div>
            {sub && <p className="muted">Showing focus: <strong>{titleCase(sub)}</strong> <button className="link-btn" onClick={() => setParams({})}>clear</button></p>}
          </motion.div>
          <motion.div className="page-hero-img" initial={{ opacity: 0, scale: 0.97 }} animate={{ opacity: 1, scale: 1 }}>
            <img src={cat.img} alt={cat.title} onError={(e) => { e.currentTarget.style.display = 'none'; }} />
          </motion.div>
        </div>
      </section>

      <div className="wrap page" style={{ paddingTop: 36 }}>
        <div className="two-col">
          <motion.div {...fadeUp}>
            <h2 className="left">What is {cat.short.toLowerCase()} insurance?</h2>
            <p>{content.what}</p>
            <h3 className="sub-h">Key features</h3>
            <ul className="feat two">{content.features.map((f) => <li key={f}><Icon name="check" size={15} /> {f}</li>)}</ul>
          </motion.div>
          <motion.div className="info-card highlight" {...fadeUp}>
            <h3><span className="icon-badge"><Icon name="users" size={20} /></span> Who should buy it?</h3>
            <ul className="feat">{content.who.map((w) => <li key={w}><Icon name="check" size={15} /> {w}</li>)}</ul>
            <Link className="btn" to={`/quote?category=${slug}`}>Check my premium <Icon name="arrow" size={15} /></Link>
          </motion.div>
        </div>

        <div className="grid2" style={{ marginTop: 26 }}>
          <ListCard icon="shield" title="What's covered" items={content.covered} />
          <ListCard icon="x" title="What's not covered (exclusions)" items={content.exclusions} tone="bad" />
          <ListCard icon="coin" title="What decides your premium" items={content.premiumFactors} />
          <ListCard icon="file" title="Documents required" items={content.documents} />
        </div>

        <section style={{ marginTop: 48 }}>
          <div className="section-head">
            <h2 className="left">{cat.title} plans{plans ? ` (${shown.length})` : ''}</h2>
            <Link to={`/plans?category=${slug}`}>Filter &amp; sort all <Icon name="arrow" size={14} /></Link>
          </div>
          {subs.length > 0 && (
            <div className="chip-row">
              <button className={!sub ? 'chip active' : 'chip'} onClick={() => setParams({})}>All {cat.short}</button>
              {subs.map((s) => (
                <button key={s} className={sub === s ? 'chip active' : 'chip'} onClick={() => setParams({ sub: s })}>{titleCase(s)}</button>
              ))}
            </div>
          )}
          <ApiError error={error} retry={load} />
          {plans === null ? <Loading label={`Loading ${cat.short} plans…`} />
            : shown.length === 0 ? <div className="empty"><p>{error ? 'Plans could not be loaded — the guide above still applies. Start the API server to see live plans.' : `No plans${sub ? ` for ${titleCase(sub)}` : ''} yet.`}</p><Link className="btn" to={`/quote?category=${slug}`}>Get a quote instead</Link></div>
            : <div className="grid3">{shown.map((p, i) => <PlanCard key={planId(p)} plan={p} index={i} checked={compare.includes(planId(p))} compareDisabled={compare.length >= 3} onToggleCompare={toggleCompare} />)}</div>}
          <p className="muted small">*Estimated monthly premium from minimum cover (minCover × base rate ÷ 12). Your exact quote depends on age, cover, tenure and city.</p>
          {compare.length >= 2 && <p className="center"><Link className="btn btn-lg" to="/compare">Compare {compare.length} selected plans <Icon name="arrow" size={16} /></Link></p>}
        </section>

        <section className="two-col" style={{ marginTop: 48 }}>
          <motion.div {...fadeUp}>
            <h2 className="left">How to claim</h2>
            <ol className="step-list">{content.claimSteps.map((s, i) => <li key={s}><span className="step-num">{i + 1}</span>{s}</li>)}</ol>
            <p className="muted"><Icon name="clock" size={16} /> {content.timeline}</p>
            <Link className="btn btn-ghost" to="/claims">Full claims guide</Link>
          </motion.div>
          <motion.div {...fadeUp}>
            <h2 className="left">{cat.short} FAQs</h2>
            <FaqList faqs={content.faqs} />
          </motion.div>
        </section>

        <section style={{ marginTop: 48 }}>
          <h2 className="left">Explore other insurance</h2>
          <div className="chip-row">
            {CATEGORIES.filter((c) => c.key !== slug).map((c) => (
              <Link key={c.key} className="chip chip-link" to={`/category/${c.key}`}><Icon name={c.icon} size={15} /> {c.title}</Link>
            ))}
          </div>
        </section>
      </div>
      <CtaBand category={slug} title={`Ready to compare ${cat.short.toLowerCase()} plans?`} sub="Instant personalised quotes with claim ratios and ratings — pick the plan that truly fits." />
    </main>
  );
}
