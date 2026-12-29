import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { TESTIMONIALS, INSURERS } from '../data.js';
import { FAQ_GROUPS, GLOSSARY } from '../content.js';
import Icon from '../components/Icon.jsx';
import { PageHero, FaqList, LeadForm, CtaBand, fadeUp, hideOnError } from '../components/ui.jsx';

export function About() {
  return (
    <main>
      <PageHero eyebrow="About Kaapidu" icon="shield" title="காப்பீடு means protection. We make it simple."
        sub="Kaapidu started in Chennai with one frustration: insurance in India is sold, not explained. We built a comparison platform where premium, claim ratio and rating sit side by side — and the best plan wins, not the loudest agent."
        img="https://images.unsplash.com/photo-1522071820081-009f0129c71c?auto=format&fit=crop&w=900&q=80" />
      <div className="wrap page" style={{ paddingTop: 36 }}>
        <div className="stats stats-band">
          {[['10L+', 'Customers protected'], ['38,000+', 'Verified reviews'], ['12', 'Insurer partners (demo)'], ['6', 'Languages supported']].map(([n, l]) => (
            <div key={l}><strong>{n}</strong><span>{l}</span></div>
          ))}
        </div>
        <div className="grid3">
          {[['scale', 'Unbiased by design', 'Rankings use premium, claim ratio and customer rating only. Commission never changes the order you see.'],
            ['globe', 'In your language', 'Tamil-first, with English, Hindi, Telugu, Malayalam and Kannada advisors who explain before they sell.'],
            ['handshake', 'There at claim time', 'Buying is easy everywhere. Our claims buddies stay with your family till the payout lands.'],
            ['lock', 'Zero spam, zero data-selling', 'Your number is used only for the callback you ask for. Full stop.'],
            ['bolt', 'Transparent pricing', 'Personalised quotes computed live, GST included, every charge visible before you pay.'],
            ['heart', 'Built for families', 'From a first bike policy to parents’ health cover and your shop’s future — one home for protection.'],
          ].map(([icon, t, d], i) => (
            <motion.div key={t} className="why-card" initial={{ opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: (i % 3) * 0.06 }}>
              <div className="why-icon"><span className="icon-badge"><Icon name={icon} size={24} /></span></div><h3>{t}</h3><p>{d}</p>
            </motion.div>
          ))}
        </div>

        <section style={{ marginTop: 52 }}>
          <motion.div {...fadeUp}><h2>Our story</h2></motion.div>
          <div className="two-col story">
            <p>Kaapidu (காப்பீடு) is the Tamil word for insurance — literally, protection. We chose the name because protection is personal: a father’s term cover, a mother’s health policy, a first car, a family shop. Yet buying it felt like decoding fine print under pressure from sales calls.</p>
            <p>So we flipped the model. Compare every plan on the numbers that matter, read plain-language guides and glossaries, calculate the cover you actually need, and talk to an advisor only when you ask. This demo uses fictional insurers and illustrative pricing to show how honest comparison should feel.</p>
          </div>
          <div className="insurer-row" style={{ marginTop: 24 }}>{INSURERS.map((n) => <span key={n} className="insurer-logo"><Icon name="shield" size={16} /> {n}</span>)}</div>
        </section>

        <section style={{ marginTop: 52 }}>
          <motion.div {...fadeUp}><h2>What customers say</h2></motion.div>
          <div className="grid3">
            {TESTIMONIALS.slice(0, 3).map((t) => (
              <blockquote key={t.name} className="testi">
                <div className="stars">{'★'.repeat(t.stars)}{'☆'.repeat(5 - t.stars)}</div>
                <p>“{t.text}”</p>
                <footer><span className="avatar">{t.name[0]}</span><span><strong>{t.name}</strong><small>{t.city} · {t.plan}</small></span></footer>
              </blockquote>
            ))}
          </div>
        </section>
      </div>
      <CtaBand />
    </main>
  );
}

export function Faq() {
  const [q, setQ] = useState('');
  const groups = useMemo(() => FAQ_GROUPS.map((g) => ({
    ...g, faqs: g.faqs.filter((f) => !q || `${f.q} ${f.a}`.toLowerCase().includes(q.toLowerCase())),
  })).filter((g) => g.faqs.length), [q]);
  return (
    <main>
      <PageHero eyebrow="Help Centre" icon="file" title="Frequently asked questions"
        sub="Buying, term, health, motor, claims and renewals — answered in plain language. Still stuck? Our advisors are one callback away.">
        <div className="search-box hero-search"><Icon name="search" size={19} />
          <input placeholder="Search FAQs — e.g. waiting period, NCB, port…" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Search FAQs" />
          {q && <button aria-label="Clear" onClick={() => setQ('')}><Icon name="x" size={16} /></button>}
        </div>
      </PageHero>
      <div className="wrap page faq-page" style={{ paddingTop: 30 }}>
        {groups.length === 0 ? <div className="empty"><p>No FAQs match “{q}”.</p><button className="btn btn-ghost" onClick={() => setQ('')}>Clear search</button></div>
          : groups.map((g) => (
            <section key={g.title} className="faq-group">
              <h2 className="left">{g.title}</h2>
              <FaqList faqs={g.faqs} defaultOpen={-1} />
            </section>
          ))}
        <div className="empty" style={{ marginTop: 36 }}>
          <h3>Still have a question?</h3>
          <p className="muted">Check the <Link to="/glossary">insurance glossary</Link>, read the <Link to="/claims">claims guide</Link>, or talk to us.</p>
          <Link className="btn" to="/contact">Contact Kaapidu</Link>
        </div>
      </div>
    </main>
  );
}

export function Contact() {
  return (
    <main>
      <PageHero eyebrow="Contact" icon="phone" title="Talk to a human at Kaapidu"
        sub="Questions about a plan, a claim, or which cover fits your family? Call, write, or request a callback — in Tamil, English, Hindi, Telugu, Malayalam or Kannada." />
      <div className="wrap page" style={{ paddingTop: 34 }}>
        <div className="grid3 contact-cards">
          {[['phone', 'Call us', '1800-123-4567 (toll-free)', 'Mon–Sat, 9 am – 9 pm IST'],
            ['mail', 'Email us', 'care@kaapidu.example', 'Replies within one working day'],
            ['pin', 'Visit us', 'Kaapidu, Chennai, Tamil Nadu', 'Demo office — appointments by callback'],
          ].map(([icon, t, a, b]) => (
            <motion.div key={t} className="why-card" {...fadeUp}>
              <div className="why-icon"><span className="icon-badge"><Icon name={icon} size={24} /></span></div>
              <h3>{t}</h3><p><strong>{a}</strong><br />{b}</p>
            </motion.div>
          ))}
        </div>
        <div className="two-col" style={{ marginTop: 36 }}>
          <div>
            <h2 className="left">Request a callback</h2>
            <p className="muted">Tell us what you need. One call, honest advice, zero spam — that is the Kaapidu promise. For claim help, mention your policy type in the message and our claims buddy will call instead of sales.</p>
            <ul className="feat">
              <li><Icon name="check" size={15} /> Response within 4 working hours</li>
              <li><Icon name="check" size={15} /> Advice in 6 languages</li>
              <li><Icon name="check" size={15} /> No obligation to buy anything</li>
            </ul>
            <img className="contact-img" src="https://images.unsplash.com/photo-1423666639041-f56000c27a9a?auto=format&fit=crop&w=900&q=80" alt="Kaapidu advisor on a call" loading="lazy" onError={hideOnError} />
          </div>
          <LeadForm title="Request a free callback" />
        </div>
      </div>
    </main>
  );
}

export function Glossary() {
  const [q, setQ] = useState('');
  const [letter, setLetter] = useState('');
  const letters = useMemo(() => [...new Set(GLOSSARY.map((g) => g.term[0]))].sort(), []);
  const terms = GLOSSARY.filter((g) =>
    (!letter || g.term.startsWith(letter)) &&
    (!q || `${g.term} ${g.def}`.toLowerCase().includes(q.toLowerCase())));
  return (
    <main>
      <PageHero eyebrow="Glossary" icon="file" title="Insurance words, explained simply"
        sub={`${GLOSSARY.length} terms from Actuary to Zero-depreciation — no jargon, no fine print. Search or jump by letter.`}>
        <div className="search-box hero-search"><Icon name="search" size={19} />
          <input placeholder="Search terms — e.g. NCB, waiting period, IDV…" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Search glossary" />
          {q && <button aria-label="Clear" onClick={() => setQ('')}><Icon name="x" size={16} /></button>}
        </div>
      </PageHero>
      <div className="wrap page" style={{ paddingTop: 28 }}>
        <div className="chip-row">
          <button className={!letter ? 'chip active' : 'chip'} onClick={() => setLetter('')}>All</button>
          {letters.map((l) => <button key={l} className={letter === l ? 'chip active' : 'chip'} onClick={() => setLetter(letter === l ? '' : l)}>{l}</button>)}
        </div>
        {terms.length === 0 ? <div className="empty"><p>No terms match your search.</p><button className="btn btn-ghost" onClick={() => { setQ(''); setLetter(''); }}>Reset</button></div>
          : <div className="grid3 glossary-grid">{terms.map((g, i) => (
            <motion.div key={g.term} className="glossary-card" initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: Math.min(i, 9) * 0.03 }}>
              <h3>{g.term}</h3><p>{g.def}</p>
            </motion.div>
          ))}</div>}
      </div>
      <CtaBand title="Words clear? Now find your plan." sub="Compare plans with claim ratios and ratings — in plain language, always." />
    </main>
  );
}

export function NotFound() {
  return (
    <main className="wrap page">
      <div className="empty">
        <Icon name="umbrella" size={44} />
        <h1>Page not found</h1>
        <p className="muted">This page is not covered. Head back to safety:</p>
        <div className="cta-btns center-btns">
          <Link className="btn" to="/">Home</Link>
          <Link className="btn btn-ghost" to="/products">All Products</Link>
          <Link className="btn btn-ghost" to="/quote">Get a Quote</Link>
        </div>
      </div>
    </main>
  );
}
