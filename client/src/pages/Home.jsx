import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { CATEGORIES, TESTIMONIALS, FAQS, HERO_IMG, INSURERS, catByKey } from '../data.js';
import { api, coverLabel } from '../api.js';
import Icon from '../components/Icon.jsx';
import { fadeUp, hideOnError, FaqList, LeadForm, PlanCard, CtaBand } from '../components/ui.jsx';

export default function Home() {
  const navigate = useNavigate();
  const [teaser, setTeaser] = useState({ category: 'term', age: 28, cover: 10000000, city: 'Chennai' });
  const [popular, setPopular] = useState([]);
  const [openFaq] = useState(0);
  useEffect(() => {
    api.plans({ sort: 'rating' }).then((d) => setPopular((d.plans || []).slice(0, 3))).catch(() => setPopular([]));
  }, []);
  const tCat = catByKey(teaser.category);
  const pickTeaserCat = (key) => setTeaser((t) => ({ ...t, category: key, cover: catByKey(key).defaultCover }));

  return (
    <main>
      <section className="hero">
        <div className="wrap hero-grid">
          <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}>
            <span className="pill"><Icon name="shield" size={15} /> Trusted by 10 Lakh+ families across India</span>
            <h1>Insurance, compared honestly.<br /><span className="grad">காப்பீடு, எளிதாக.</span></h1>
            <p className="lead">Compare term, health, investment, car, bike, travel, home, pet, cyber &amp; business plans side by side. Instant personalised quotes in ₹ — no spam calls, no hidden charges.</p>
            <div className="hero-cta">
              <Link to="/quote" className="btn btn-lg">Get Instant Quotes <Icon name="arrow" size={17} /></Link>
              <Link to="/products" className="btn btn-ghost btn-lg">Browse All Products</Link>
            </div>
            <div className="stats">
              {[['10L+', 'Happy customers'], ['98.2%', 'Best claim ratio'], ['₹490/mo', '₹1 Cr term cover from'], ['4.7★', 'Customer rating']].map(([n, l]) => (
                <div key={l}><strong>{n}</strong><span>{l}</span></div>
              ))}
            </div>
          </motion.div>
          <motion.div className="hero-img" initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.7, delay: 0.15 }}>
            <img src={HERO_IMG} alt="Happy Indian family protected by Kaapidu" onError={hideOnError} />
            <div className="hero-card"><span className="icon-badge"><Icon name="shield" size={22} /></span><div><strong>₹1 Crore Term Cover</strong><span>from ₹490/month</span></div></div>
          </motion.div>
        </div>
        <div className="wrap">
          <form className="teaser" onSubmit={(e) => { e.preventDefault(); navigate(`/quote?category=${teaser.category}&age=${teaser.age}&cover=${teaser.cover}&city=${encodeURIComponent(teaser.city)}`); }}>
            <div className="teaser-title"><Icon name="bolt" size={19} /> Quick quote in 30 seconds</div>
            <label>I want<select value={teaser.category} onChange={(e) => pickTeaserCat(e.target.value)}>{CATEGORIES.map((c) => <option key={c.key} value={c.key}>{c.title}</option>)}</select></label>
            <label>My age<input type="number" min="18" max="80" value={teaser.age} onChange={(e) => setTeaser({ ...teaser, age: e.target.value })} /></label>
            <label>Cover<select value={teaser.cover} onChange={(e) => setTeaser({ ...teaser, cover: Number(e.target.value) })}>{tCat.covers.map((v) => <option key={v} value={v}>{coverLabel(v)}</option>)}</select></label>
            <label>City<input value={teaser.city} onChange={(e) => setTeaser({ ...teaser, city: e.target.value })} /></label>
            <button className="btn btn-lg">See Quotes <Icon name="arrow" size={17} /></button>
          </form>
        </div>
      </section>

      <section className="wrap section" id="categories">
        <motion.div {...fadeUp}><h2>What do you want to protect?</h2><p className="muted center">Ten categories, one honest comparison. Tap a category to learn, compare plans and get quotes.</p></motion.div>
        <div className="grid3">
          {CATEGORIES.map((c, i) => (
            <motion.div key={c.key} initial={{ opacity: 0, y: 28 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: (i % 3) * 0.07, duration: 0.5 }} whileHover={{ y: -6 }}>
              <Link className="cat-card" to={`/category/${c.key}`}>
                <div className="cat-img"><img src={c.img} alt={c.title} loading="lazy" onError={hideOnError} /><span className="cat-icon"><Icon name={c.icon} size={23} /></span></div>
                <div className="cat-body"><h3>{c.title}</h3><p>{c.desc}</p><span className="from">Plans from <strong>{c.from}</strong> <Icon name="arrow" size={14} /></span></div>
              </Link>
            </motion.div>
          ))}
          <motion.div initial={{ opacity: 0, y: 28 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} whileHover={{ y: -6 }}>
            <Link className="cat-card cat-card-more" to="/products">
              <div className="cat-body more-body"><span className="icon-badge lg"><Icon name="umbrella" size={28} /></span>
                <h3>More Products</h3><p>Child plans, senior health, marine, group cover &amp; 30+ specialised products for families and businesses.</p>
                <span className="from">Explore full catalogue <Icon name="arrow" size={14} /></span></div>
            </Link>
          </motion.div>
        </div>
      </section>

      <section className="insurer-strip">
        <div className="wrap">
          <p className="muted center strip-label">Plans from trusted (fictional demo) insurers</p>
          <div className="insurer-row">{INSURERS.map((n) => <span key={n} className="insurer-logo"><Icon name="shield" size={16} /> {n}</span>)}</div>
        </div>
      </section>

      {popular.length > 0 && (
        <section className="wrap section">
          <motion.div {...fadeUp}><h2>Top-rated plans right now</h2><p className="muted center">Highest customer ratings across all categories. <Link to="/plans?sort=rating">See all plans →</Link></p></motion.div>
          <div className="grid3">{popular.map((p, i) => <PlanCard key={p.id || p._id} plan={p} index={i} />)}</div>
          <p className="muted center small">*Estimated from minimum cover. Get a personalised quote for your exact premium.</p>
        </section>
      )}

      <section className="wrap section" id="why">
        <motion.div {...fadeUp}><h2>Why families choose Kaapidu</h2></motion.div>
        <div className="grid3">
          {[['scale', 'Truly unbiased comparison', 'Every plan ranked by premium, claim ratio and rating — never by commission. The cheapest and the best are both labelled.'],
            ['bolt', 'Instant, personalised quotes', 'Our pricing engine adjusts for your age, cover, tenure, smoking status and city in real time. No waiting for callbacks.'],
            ['handshake', 'Claim support, end to end', 'A dedicated claims buddy helps your family with paperwork and follows up with the insurer till settlement.'],
            ['phone', 'Zero spam promise', 'Your number is used only for the callback you ask for. No selling data, no daily sales calls.'],
            ['globe', 'Help in your language', 'Advisors who speak Tamil, English, Hindi, Telugu, Malayalam and Kannada — insurance explained simply.'],
            ['lock', 'Secure & paperless', 'Buy online in minutes, policy on email instantly, renewals and claims tracked from one dashboard.'],
          ].map(([icon, t, d], i) => (
            <motion.div key={t} className="why-card" initial={{ opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: (i % 3) * 0.06 }}>
              <div className="why-icon"><span className="icon-badge"><Icon name={icon} size={24} /></span></div><h3>{t}</h3><p>{d}</p>
            </motion.div>
          ))}
        </div>
      </section>

      <section className="band">
        <div className="wrap section">
          <motion.div {...fadeUp}><h2>How Kaapidu works</h2><p className="muted center">From confusion to covered in four simple steps.</p></motion.div>
          <div className="steps4">
            {[['search', '1. Tell us your need', 'Pick a category, cover amount and a few details — age, city, tenure.'],
              ['scale', '2. Compare honestly', 'See every plan with premium, claim ratio, rating and features side by side.'],
              ['doc', '3. Buy in minutes', 'Fill the proposal online, pay securely, policy arrives on email instantly.'],
              ['heart', '4. Claim with support', 'Our claims buddy guides your family till the money reaches your account.'],
            ].map(([icon, t, d], i) => (
              <motion.div key={t} className="step-card" initial={{ opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.08 }}>
                <span className="icon-badge lg"><Icon name={icon} size={26} /></span><h3>{t}</h3><p>{d}</p>
              </motion.div>
            ))}
          </div>
          <div className="center" style={{ marginTop: 28 }}>
            <Link className="btn btn-lg" to="/calculator">Try our calculators</Link>{' '}
            <Link className="btn btn-ghost btn-lg" to="/claims">Read the claims guide</Link>
          </div>
        </div>
      </section>

      <section className="wrap section" id="reviews">
        <motion.div {...fadeUp}><h2>Loved across India</h2><p className="muted center">4.7★ average from 38,000+ verified reviews</p></motion.div>
        <div className="grid3">
          {TESTIMONIALS.map((t, i) => (
            <motion.blockquote key={t.name} className="testi" initial={{ opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: (i % 3) * 0.06 }}>
              <div className="stars">{'★'.repeat(t.stars)}{'☆'.repeat(5 - t.stars)}</div>
              <p>“{t.text}”</p>
              <footer><span className="avatar">{t.name[0]}</span><span><strong>{t.name}</strong><small>{t.city} · {t.plan}</small></span></footer>
            </motion.blockquote>
          ))}
        </div>
      </section>

      <section className="wrap section faq-lead" id="faq">
        <div>
          <motion.h2 className="left" {...fadeUp}>Frequently asked questions</motion.h2>
          <FaqList faqs={FAQS.slice(0, 5)} defaultOpen={openFaq} />
          <p style={{ marginTop: 16 }}><Link className="btn btn-ghost" to="/faq">See all FAQs <Icon name="arrow" size={15} /></Link></p>
        </div>
        <LeadForm compact />
      </section>

      <CtaBand />
    </main>
  );
}
