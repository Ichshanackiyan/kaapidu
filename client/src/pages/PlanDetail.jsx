import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { api, inr, coverLabel, estMonthly, planId } from '../api.js';
import { catByKey } from '../data.js';
import { CATEGORY_CONTENT } from '../content.js';
import Icon from '../components/Icon.jsx';
import { fadeUp, ApiError, Loading, PlanCard, LeadForm, Stars, titleCase } from '../components/ui.jsx';

export default function PlanDetail() {
  const { id } = useParams();
  const [plan, setPlan] = useState(null);
  const [related, setRelated] = useState([]);
  const [error, setError] = useState('');

  const load = () => {
    setError(''); setPlan(null);
    api.plan(id)
      .then((d) => {
        const p = d.plan || d;
        setPlan(p);
        return api.plans({ category: p.category, sort: 'rating' }).then((r) =>
          setRelated((r.plans || []).filter((x) => String(planId(x)) !== String(id)).slice(0, 3))).catch(() => setRelated([]));
      })
      .catch((e) => setError(e.message));
  };
  useEffect(load, [id]);

  if (error && !plan) return (
    <main className="wrap page">
      <ApiError error={error} retry={load} />
      <div className="empty"><h1>Plan unavailable</h1><p className="muted">This plan could not be loaded{error.includes('offline') ? ' because the API is offline' : ''}.</p>
        <div className="cta-btns center-btns"><Link className="btn" to="/plans">Browse plans</Link><Link className="btn btn-ghost" to="/products">All products</Link></div></div>
    </main>
  );
  if (!plan) return <main className="wrap page"><Loading label="Loading plan details…" /></main>;

  const cat = catByKey(plan.category);
  const content = CATEGORY_CONTENT[plan.category];
  const est = estMonthly(plan);

  return (
    <main>
      <section className="page-hero">
        <div className="wrap">
          <p className="breadcrumb"><Link to="/plans">Plans</Link> / {cat && <Link to={`/category/${cat.key}`}>{cat.title}</Link>} / <span>{plan.name}</span></p>
          <motion.div initial={{ opacity: 0, y: 22 }} animate={{ opacity: 1, y: 0 }}>
            <div className="insurer">{plan.insurer}{plan.tag && <span className="tag">{plan.tag}</span>}</div>
            <h1>{plan.name}</h1>
            <div className="q-meta big-meta">
              <span><Stars n={plan.rating} /> <strong>{plan.rating} / 5</strong></span>
              <span>Claim ratio <strong>{plan.claimRatio}%</strong></span>
              <span>Cover <strong>{coverLabel(plan.minCover)} – {coverLabel(plan.maxCover)}</strong></span>
              {plan.subcategory && <span className="chip-sm">{titleCase(plan.subcategory)}</span>}
            </div>
          </motion.div>
        </div>
      </section>

      <div className="wrap page plan-layout" style={{ paddingTop: 34 }}>
        <div>
          <div className="stat-cards">
            <div className="stat-card"><span>Estimated premium from</span><strong>{inr(est)}/mo*</strong><small>{inr(est * 12)}/year at {coverLabel(plan.minCover)} cover</small></div>
            <div className="stat-card"><span>Claim settlement ratio</span><strong>{plan.claimRatio}%</strong><small>{plan.claimRatio >= 97 ? 'Excellent track record' : plan.claimRatio >= 93 ? 'Strong track record' : 'Check claim experience'}</small></div>
            <div className="stat-card"><span>Customer rating</span><strong>{plan.rating} / 5</strong><small><Stars n={plan.rating} /></small></div>
            <div className="stat-card"><span>Waiting period</span><strong className="stat-text">{plan.waitingPeriod || '—'}</strong><small>{plan.eligibility || ''}</small></div>
          </div>

          <div className="grid2" style={{ marginTop: 24 }}>
            <motion.div className="info-card" {...fadeUp}>
              <h3><span className="icon-badge"><Icon name="star" size={20} /></span> Key features</h3>
              <ul className="feat">{(plan.features || []).map((f) => <li key={f}><Icon name="check" size={15} /> {f}</li>)}</ul>
            </motion.div>
            <motion.div className="info-card" {...fadeUp}>
              <h3><span className="icon-badge"><Icon name="heart" size={20} /></span> Benefits</h3>
              <ul className="feat">{(plan.benefits?.length ? plan.benefits : plan.features || []).map((f) => <li key={f}><Icon name="check" size={15} /> {f}</li>)}</ul>
            </motion.div>
            <motion.div className="info-card bad" {...fadeUp}>
              <h3><span className="icon-badge"><Icon name="x" size={20} /></span> Exclusions</h3>
              <ul className="feat">{(plan.exclusions || []).map((f) => <li key={f}><Icon name="x" size={15} /> {f}</li>)}</ul>
            </motion.div>
            <motion.div className="info-card" {...fadeUp}>
              <h3><span className="icon-badge"><Icon name="file" size={20} /></span> Eligibility &amp; documents</h3>
              <p><strong>Eligibility:</strong> {plan.eligibility || 'See insurer terms.'}</p>
              <p><strong>Waiting period:</strong> {plan.waitingPeriod || '—'}</p>
              {content && <ul className="feat">{content.documents.map((d) => <li key={d}><Icon name="check" size={15} /> {d}</li>)}</ul>}
            </motion.div>
          </div>

          {content && (
            <motion.div className="info-card" style={{ marginTop: 24 }} {...fadeUp}>
              <h3><span className="icon-badge"><Icon name="doc" size={20} /></span> How claims work for {cat?.short}</h3>
              <ol className="step-list">{content.claimSteps.map((s, i) => <li key={s}><span className="step-num">{i + 1}</span>{s}</li>)}</ol>
              <p className="muted"><Icon name="clock" size={16} /> {content.timeline}</p>
            </motion.div>
          )}
          <p className="muted small">*Estimate = minimum cover × base rate ÷ 12. Your personalised premium depends on age, cover, tenure, smoker status and city — get an exact quote in 30 seconds. Demo plan with fictional insurer.</p>
        </div>

        <aside className="plan-aside">
          <div className="lead-card cta-card">
            <h3>{plan.name}</h3>
            <div className="monthly">{inr(est)}<span>/month from*</span></div>
            <Link className="btn btn-lg" to={`/quote?category=${plan.category}&plan=${id}`}>Get My Exact Quote <Icon name="arrow" size={16} /></Link>
            <Link className="btn btn-ghost" to={`/plans?category=${plan.category}`}>Compare similar plans</Link>
          </div>
          <LeadForm category={plan.category} planId={id} title="Request a callback on this plan" compact />
        </aside>
      </div>

      {related.length > 0 && (
        <section className="wrap section" style={{ paddingTop: 10 }}>
          <h2 className="left">Related {cat?.short} plans</h2>
          <div className="grid3">{related.map((p, i) => <PlanCard key={planId(p)} plan={p} index={i} />)}</div>
        </section>
      )}
    </main>
  );
}
