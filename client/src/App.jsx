import { useEffect, useRef, useState } from 'react';
import { Routes, Route, Link, NavLink, useLocation } from 'react-router-dom';
import Home from './pages/Home.jsx';
import Products from './pages/Products.jsx';
import Category from './pages/Category.jsx';
import Plans from './pages/Plans.jsx';
import PlanDetail from './pages/PlanDetail.jsx';
import Quote from './pages/Quote.jsx';
import Calculator from './pages/Calculator.jsx';
import Claims from './pages/Claims.jsx';
import Compare from './pages/Compare.jsx';
import { About, Faq, Contact, Glossary, NotFound } from './pages/Static.jsx';
import Icon from './components/Icon.jsx';
import { api } from './api.js';
import { CATEGORIES } from './data.js';

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => { window.scrollTo({ top: 0 }); }, [pathname]);
  return null;
}

const PERSONAL = CATEGORIES.filter((c) => c.key !== 'business');
const EXPLORE = [
  ['/products', 'umbrella', 'More Products', 'Full catalogue — personal & business'],
  ['/plans', 'file', 'All Plans', 'Filter & compare every plan'],
  ['/calculator', 'calculator', 'Calculators', 'Term, health & SIP maths'],
  ['/claims', 'doc', 'Claims Guide', 'Steps, documents & timelines'],
  ['/glossary', 'search', 'Glossary', 'Insurance words, simply explained'],
];

export default function App() {
  const [health, setHealth] = useState(null);
  const [mega, setMega] = useState(false);
  const [mobile, setMobile] = useState(false);
  const megaTimer = useRef(null);
  const location = useLocation();

  useEffect(() => { api.health().then(setHealth).catch(() => setHealth({ dbMode: 'offline' })); }, []);
  useEffect(() => { setMobile(false); setMega(false); }, [location.pathname]);
  const openMega = () => { clearTimeout(megaTimer.current); setMega(true); };
  const closeMega = () => { megaTimer.current = setTimeout(() => setMega(false), 180); };

  const status = !health ? 'Checking API…'
    : health.dbMode === 'mongodb' ? `MongoDB connected${health.planCount != null ? ` · ${health.planCount} plans` : ''}`
    : health.dbMode === 'memory' ? `Demo mode (in-memory data)${health.planCount != null ? ` · ${health.planCount} plans` : ''}`
    : health.dbMode === 'offline' ? 'API offline — start the server on port 5001'
    : `API: ${health.dbMode}${health.planCount != null ? ` · ${health.planCount} plans` : ''}`;
  const statusDot = !health ? 'dot-wait' : health.dbMode === 'offline' ? 'dot-off' : health.dbMode === 'memory' ? 'dot-demo' : 'dot-on';

  return (
    <>
      <ScrollToTop />
      <header className="nav">
        <div className="wrap nav-in">
          <Link to="/" className="logo"><span className="logo-icon"><Icon name="shield" size={22} /></span> Kaapidu <span>காப்பீடு</span></Link>
          <nav className="nav-links" aria-label="Primary">
            <div className="mega-wrap" onMouseEnter={openMega} onMouseLeave={closeMega}>
              <button className={`nav-btn${mega ? ' active' : ''}`} aria-expanded={mega} onClick={() => setMega(!mega)}>
                Products <Icon name="chevron" size={15} />
              </button>
              {mega && (
                <div className="mega-menu">
                  <div className="mega-col">
                    <h4>Personal Insurance</h4>
                    {PERSONAL.map((c) => (
                      <Link key={c.key} to={`/category/${c.key}`}><Icon name={c.icon} size={17} /><span>{c.title}<small>from {c.from}</small></span></Link>
                    ))}
                  </div>
                  <div className="mega-col">
                    <h4>Business Insurance</h4>
                    <Link to="/category/business"><Icon name="briefcase" size={17} /><span>Business Insurance<small>Shop, office, liability &amp; group</small></span></Link>
                    <Link to="/products?tab=business"><Icon name="ship" size={17} /><span>Marine, Fire &amp; Trade<small>All business products</small></span></Link>
                    <Link to="/products"><Icon name="umbrella" size={17} /><span>More Products<small>30+ specialised covers</small></span></Link>
                    <h4 style={{ marginTop: 16 }}>Explore</h4>
                    {EXPLORE.map(([to, icon, label, desc]) => (
                      <Link key={to} to={to}><Icon name={icon} size={17} /><span>{label}<small>{desc}</small></span></Link>
                    ))}
                  </div>
                  <div className="mega-cta">
                    <Icon name="bolt" size={28} />
                    <strong>₹1 Crore term cover from ₹490/month</strong>
                    <p>Instant personalised quotes across all categories.</p>
                    <Link className="btn btn-sm" to="/quote">Get Instant Quote</Link>
                  </div>
                </div>
              )}
            </div>
            <NavLink to="/plans">Plans</NavLink>
            <NavLink to="/calculator">Calculator</NavLink>
            <NavLink to="/claims">Claims</NavLink>
            <NavLink to="/faq">FAQ</NavLink>
          </nav>
          <Link to="/quote" className="btn btn-sm nav-cta">Get Quote</Link>
          <button className="hamburger" aria-label={mobile ? 'Close menu' : 'Open menu'} aria-expanded={mobile} onClick={() => setMobile(!mobile)}>
            <Icon name={mobile ? 'x' : 'menu'} size={24} />
          </button>
        </div>
        {mobile && (
          <nav className="mobile-menu" aria-label="Mobile">
            <Link to="/products"><Icon name="umbrella" size={18} /> More Products</Link>
            <div className="mobile-cats">
              {CATEGORIES.map((c) => <Link key={c.key} to={`/category/${c.key}`}><Icon name={c.icon} size={17} /> {c.short}</Link>)}
            </div>
            <Link to="/plans"><Icon name="file" size={18} /> Plans</Link>
            <Link to="/calculator"><Icon name="calculator" size={18} /> Calculator</Link>
            <Link to="/claims"><Icon name="doc" size={18} /> Claims</Link>
            <Link to="/compare"><Icon name="scale" size={18} /> Compare</Link>
            <Link to="/faq"><Icon name="file" size={18} /> FAQ</Link>
            <Link to="/about"><Icon name="shield" size={18} /> About</Link>
            <Link to="/contact"><Icon name="phone" size={18} /> Contact</Link>
            <Link to="/quote" className="btn">Get Instant Quote</Link>
          </nav>
        )}
      </header>

      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/products" element={<Products />} />
        <Route path="/category/:slug" element={<Category />} />
        <Route path="/plans" element={<Plans />} />
        <Route path="/plan/:id" element={<PlanDetail />} />
        <Route path="/quote" element={<Quote />} />
        <Route path="/calculator" element={<Calculator />} />
        <Route path="/claims" element={<Claims />} />
        <Route path="/compare" element={<Compare />} />
        <Route path="/about" element={<About />} />
        <Route path="/faq" element={<Faq />} />
        <Route path="/contact" element={<Contact />} />
        <Route path="/glossary" element={<Glossary />} />
        <Route path="*" element={<NotFound />} />
      </Routes>

      <footer className="footer">
        <div className="wrap foot-grid">
          <div>
            <div className="logo light"><span className="logo-icon"><Icon name="shield" size={22} /></span> Kaapidu <span>காப்பீடு</span></div>
            <p>India&rsquo;s friendly insurance comparison platform. Compare term, health, investment, motor, travel, home, pet, cyber &amp; business plans in minutes — transparent premiums in ₹, no spam calls.</p>
            <p className="db-badge"><span className={`dot ${statusDot}`} /> API status: {status}</p>
          </div>
          <div>
            <h4>Insurance</h4>
            {CATEGORIES.map((c) => <Link key={c.key} to={`/category/${c.key}`}>{c.title}</Link>)}
          </div>
          <div>
            <h4>Explore</h4>
            <Link to="/products">More Products</Link>
            <Link to="/products?tab=business">Business Products</Link>
            <Link to="/plans">All Plans</Link>
            <Link to="/quote">Get a Quote</Link>
            <Link to="/compare">Compare Plans</Link>
            <Link to="/calculator">Calculators</Link>
            <Link to="/claims">Claims Guide</Link>
          </div>
          <div>
            <h4>Company</h4>
            <Link to="/about">About Kaapidu</Link>
            <Link to="/faq">FAQs</Link>
            <Link to="/glossary">Glossary</Link>
            <Link to="/contact">Contact Us</Link>
            <p className="foot-contact"><Icon name="phone" size={15} /> 1800-123-4567 (toll-free)</p>
            <p className="foot-contact"><Icon name="mail" size={15} /> care@kaapidu.example</p>
            <p className="foot-contact"><Icon name="pin" size={15} /> Chennai, Tamil Nadu</p>
          </div>
        </div>
        <div className="wrap foot-note">
          © 2026 Kaapidu. Demo project by Ichshanackiyan R — insurer names, ratings &amp; premiums are fictional/illustrative and not a real insurance offer or solicitation. Insurance is subject to the terms &amp; conditions of the respective insurer. Please read policy documents carefully before buying.
        </div>
      </footer>
    </>
  );
}
