import { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { api } from '../api.js';
import { FALLBACK_CATALOGUE } from '../content.js';
import Icon from '../components/Icon.jsx';
import { PageHero, Loading, CtaBand } from '../components/ui.jsx';

export default function Products() {
  const [params, setParams] = useSearchParams();
  const [groups, setGroups] = useState(null);
  const [offline, setOffline] = useState(false);
  const [search, setSearch] = useState('');
  const tab = params.get('tab') === 'business' ? 'business' : 'personal';

  useEffect(() => {
    api.categories()
      .then((d) => { if (d.groups?.length) setGroups(d.groups); else { setGroups(FALLBACK_CATALOGUE.groups); setOffline(true); } })
      .catch(() => { setGroups(FALLBACK_CATALOGUE.groups); setOffline(true); });
  }, []);

  const group = groups?.find((g) => g.key === tab) || groups?.[0];
  const q = search.trim().toLowerCase();
  const sections = useMemo(() => (group?.sections || []).map((s) => ({
    ...s,
    items: (s.items || []).filter((it) => !q || `${it.title} ${it.desc || ''} ${it.category} ${it.subcategory}`.toLowerCase().includes(q)),
  })).filter((s) => s.items.length), [group, q]);
  const total = sections.reduce((n, s) => n + s.items.length, 0);

  return (
    <main>
      <PageHero eyebrow="More Products" icon="umbrella" title="Every protection your family & business needs"
        sub="From term life and child plans to marine cargo and group health — browse the full Kaapidu catalogue, then compare plans and get instant quotes.">
        <div className="search-box hero-search">
          <Icon name="search" size={19} />
          <input placeholder="Search products — e.g. child, senior, marine, zero-dep…" value={search} onChange={(e) => setSearch(e.target.value)} aria-label="Search products" />
          {search && <button aria-label="Clear search" onClick={() => setSearch('')}><Icon name="x" size={16} /></button>}
        </div>
      </PageHero>

      <div className="wrap page" style={{ paddingTop: 28 }}>
        {offline && <div className="api-error"><Icon name="bolt" size={20} /><div><strong>Showing offline catalogue.</strong><span>The Kaapidu API is not reachable, so this is our built-in product list. Start the server for live plans and quotes.</span></div></div>}

        <div className="big-tabs" role="tablist">
          {(groups || FALLBACK_CATALOGUE.groups).map((g) => (
            <button key={g.key} role="tab" aria-selected={tab === g.key} className={tab === g.key ? 'big-tab active' : 'big-tab'}
              onClick={() => setParams(g.key === 'personal' ? {} : { tab: g.key })}>
              <Icon name={g.key === 'business' ? 'briefcase' : 'users'} size={19} /> {g.title}
            </button>
          ))}
        </div>

        {!groups ? <Loading label="Loading catalogue…" /> : sections.length === 0 ? (
          <div className="empty"><Icon name="search" size={38} /><p>No products match “{search}” in {group?.title}. Try the other tab or a different word.</p>
            <button className="btn btn-ghost" onClick={() => setSearch('')}>Clear search</button></div>
        ) : (
          <>
            {q && <p className="muted">{total} product{total !== 1 ? 's' : ''} matching “{search}”</p>}
            {sections.map((s) => (
              <section key={s.title} className="catalogue-section">
                <div className="section-head">
                  <h2 className="left">{s.title}</h2>
                  {s.category && <Link to={`/category/${s.category}`}>View {s.title} plans <Icon name="arrow" size={14} /></Link>}
                </div>
                <div className="product-grid">
                  {s.items.map((it, i) => (
                    <motion.div key={it.slug || it.title} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: Math.min(i, 8) * 0.04 }}>
                      <Link className="product-card" to={`/category/${it.category}${it.subcategory ? `?sub=${encodeURIComponent(it.subcategory)}` : ''}`}>
                        <span className="icon-badge lg"><Icon name={it.icon} size={26} /></span>
                        <span className="product-text"><strong>{it.title}</strong><small>{it.desc}</small></span>
                        <Icon name="arrow" size={17} className="product-arrow" />
                      </Link>
                    </motion.div>
                  ))}
                </div>
              </section>
            ))}
          </>
        )}
      </div>
      <CtaBand title="Not sure which product fits?" sub="Tell us your goal — family protection, hospital bills, a new car, your shop — and compare the right plans in minutes." />
    </main>
  );
}
