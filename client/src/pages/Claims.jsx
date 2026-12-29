import { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { CATEGORIES, catByKey } from '../data.js';
import { CATEGORY_CONTENT, CLAIM_DOS, CLAIM_DONTS } from '../content.js';
import Icon from '../components/Icon.jsx';
import { PageHero, CtaBand, fadeUp } from '../components/ui.jsx';

export default function Claims() {
  const [params, setParams] = useSearchParams();
  const slug = catByKey(params.get('category')) ? params.get('category') : 'health';
  const cat = catByKey(slug);
  const content = CATEGORY_CONTENT[slug];
  const [checked, setChecked] = useState([]);
  const toggle = (d) => setChecked((p) => (p.includes(d) ? p.filter((x) => x !== d) : [...p, d]));
  const done = content.documents.filter((d) => checked.includes(d)).length;

  return (
    <main>
      <PageHero eyebrow="Claims Guide" icon="doc" title="Filing a claim, without the stress"
        sub="Insurance proves its worth on claim day. Pick your policy type for exact steps, documents and timelines — and let our claims buddy carry the paperwork with you.">
        <div className="hero-cta"><Link className="btn btn-lg" to="/contact">Talk to claims support</Link><Link className="btn btn-ghost btn-lg" to="/faq">Claim FAQs</Link></div>
      </PageHero>

      <div className="wrap page" style={{ paddingTop: 30 }}>
        <div className="cat-tabs" role="tablist">
          {CATEGORIES.map((c) => (
            <button key={c.key} role="tab" aria-selected={slug === c.key} className={slug === c.key ? 'tab active' : 'tab'}
              onClick={() => { setParams({ category: c.key }); setChecked([]); }}>
              <Icon name={c.icon} size={16} /> {c.short}
            </button>
          ))}
        </div>

        <motion.div key={slug} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}>
          <h2 className="left">{cat.title} claims</h2>
          <div className="two-col">
            <div className="info-card">
              <h3><span className="icon-badge"><Icon name="doc" size={20} /></span> Step-by-step</h3>
              <ol className="step-list">{content.claimSteps.map((s, i) => <li key={s}><span className="step-num">{i + 1}</span>{s}</li>)}</ol>
              <p className="muted"><Icon name="clock" size={16} /> <strong>Timeline:</strong> {content.timeline}</p>
              <Link className="btn btn-ghost" to={`/category/${slug}`}>More about {cat.short} insurance</Link>
            </div>
            <div className="info-card highlight">
              <h3><span className="icon-badge"><Icon name="file" size={20} /></span> Documents checklist</h3>
              <p className="muted small">Tick items off as you gather them — {done}/{content.documents.length} ready.</p>
              <div className="progress"><span style={{ width: `${content.documents.length ? (done / content.documents.length) * 100 : 0}%` }} /></div>
              <ul className="checklist">
                {content.documents.map((d) => (
                  <li key={d}><label><input type="checkbox" checked={checked.includes(d)} onChange={() => toggle(d)} /> <span className={checked.includes(d) ? 'struck' : ''}>{d}</span></label></li>
                ))}
              </ul>
              {done === content.documents.length && <p className="success">All documents ready — you are set to file.</p>}
            </div>
          </div>
        </motion.div>

        <div className="grid2" style={{ marginTop: 30 }}>
          <motion.div className="info-card" {...fadeUp}>
            <h3><span className="icon-badge"><Icon name="check" size={20} /></span> Do's</h3>
            <ul className="feat">{CLAIM_DOS.map((d) => <li key={d}><Icon name="check" size={15} /> {d}</li>)}</ul>
          </motion.div>
          <motion.div className="info-card bad" {...fadeUp}>
            <h3><span className="icon-badge"><Icon name="x" size={20} /></span> Don'ts</h3>
            <ul className="feat">{CLAIM_DONTS.map((d) => <li key={d}><Icon name="x" size={15} /> {d}</li>)}</ul>
          </motion.div>
        </div>

        <motion.div className="info-card" style={{ marginTop: 30 }} {...fadeUp}>
          <h3><span className="icon-badge"><Icon name="scale" size={20} /></span> If a claim is delayed or rejected</h3>
          <p>Ask the insurer for the reason in writing. Escalate to the insurer's grievance officer (they must respond within the regulator's timelines), and if still unresolved, approach the <strong>Insurance Ombudsman</strong> — a free, independent forum for policyholders. Keep copies of every form, bill and email; our claims buddy can help you draft the escalation.</p>
        </motion.div>
      </div>
      <CtaBand title="Covered already? Make sure it is enough." sub="Life changes — marriage, kids, loans. Re-check your cover with our calculators and quotes." />
    </main>
  );
}
