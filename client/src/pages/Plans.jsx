import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { api, planId, planToQuote } from '../api.js';
import { CATEGORIES } from '../data.js';
import Icon from '../components/Icon.jsx';
import { PageHero, ApiError, Loading, PlanCard, titleCase } from '../components/ui.jsx';
import { loadCompare, saveCompare } from './Compare.jsx';

export default function Plans() {
  const [params, setParams] = useSearchParams();
  const category = params.get('category') || '';
  const subcategory = params.get('subcategory') || params.get('sub') || '';
  const sort = params.get('sort') || 'price';
  const [search, setSearch] = useState(params.get('search') || '');
  const [insurer, setInsurer] = useState(params.get('insurer') || '');
  const [plans, setPlans] = useState(null);
  const [options, setOptions] = useState([]);
  const [error, setError] = useState('');
  const [compare, setCompare] = useState(() => loadCompare().map((q) => q.planId));
  const timer = useRef(null);

  const update = (patch) => {
    const next = new URLSearchParams(params);
    Object.entries(patch).forEach(([k, v]) => (v ? next.set(k, v) : next.delete(k)));
    setParams(next, { replace: true });
  };

  const load = () => {
    setError('');
    api.plans({ category, subcategory, search, sort })
      .then((d) => setPlans(d.plans || []))
      .catch((e) => { setError(e.message); setPlans([]); });
  };
  useEffect(() => { setPlans(null); load(); }, [category, subcategory, sort]); // eslint-disable-line
  useEffect(() => { // option lists (insurers/subcategories) from category scope
    api.plans({ category }).then((d) => setOptions(d.plans || [])).catch(() => setOptions([]));
  }, [category]);
  useEffect(() => {
    clearTimeout(timer.current);
    timer.current = setTimeout(load, 350);
    return () => clearTimeout(timer.current);
  }, [search]); // eslint-disable-line

  const insurers = useMemo(() => [...new Set(options.map((p) => p.insurer).filter(Boolean))].sort(), [options]);
  const subs = useMemo(() => [...new Set(options.map((p) => p.subcategory).filter(Boolean))].sort(), [options]);
  const shown = useMemo(() => (plans || []).filter((p) => !insurer || p.insurer === insurer), [plans, insurer]);

  const toggleCompare = (plan) => {
    const id = planId(plan);
    setCompare((prev) => {
      const next = prev.includes(id) ? prev.filter((x) => x !== id) : prev.length >= 3 ? prev : [...prev, id];
      const byId = Object.fromEntries([...(plans || []), ...options].map((p) => [planId(p), p]));
      const kept = loadCompare().filter((q) => next.includes(q.planId) && !byId[q.planId]);
      saveCompare([...kept, ...next.filter((x) => byId[x]).map((x) => planToQuote(byId[x]))].slice(0, 3));
      return next;
    });
  };
  const reset = () => { setSearch(''); setInsurer(''); setParams({}, { replace: true }); };

  return (
    <main>
      <PageHero eyebrow="Plans Catalogue" icon="file" title="Browse & compare insurance plans"
        sub="Filter by category, product type and insurer. Sort by estimated premium, claim ratio or rating — tick up to 3 plans to compare side by side." />
      <div className="wrap page" style={{ paddingTop: 30 }}>
        <div className="filters card">
          <label>Category
            <select value={category} onChange={(e) => { setInsurer(''); update({ category: e.target.value, subcategory: '' }); }}>
              <option value="">All categories</option>
              {CATEGORIES.map((c) => <option key={c.key} value={c.key}>{c.title}</option>)}
            </select>
          </label>
          <label>Product type
            <select value={subcategory} onChange={(e) => update({ subcategory: e.target.value })}>
              <option value="">All types</option>
              {subs.map((s) => <option key={s} value={s}>{titleCase(s)}</option>)}
            </select>
          </label>
          <label>Insurer
            <select value={insurer} onChange={(e) => setInsurer(e.target.value)}>
              <option value="">All insurers</option>
              {insurers.map((s) => <option key={s} value={s}>{s}</option>)}
            </select>
          </label>
          <label>Sort by
            <select value={sort} onChange={(e) => update({ sort: e.target.value })}>
              <option value="price">Lowest estimated premium</option>
              <option value="claim">Claim ratio</option>
              <option value="rating">Customer rating</option>
            </select>
          </label>
          <label className="filter-search">Search
            <span className="search-box"><Icon name="search" size={17} /><input placeholder="Plan or insurer name…" value={search} onChange={(e) => setSearch(e.target.value)} /></span>
          </label>
          <button className="btn btn-ghost" onClick={reset}>Reset</button>
        </div>

        <ApiError error={error} retry={load} />
        {plans === null ? <Loading label="Loading plans…" /> : (
          <>
            <p className="muted">{shown.length} plan{shown.length !== 1 ? 's' : ''} found{category ? ` in ${titleCase(category)}` : ''}{insurer ? ` from ${insurer}` : ''}. Premiums shown are “from” estimates at minimum cover.</p>
            {shown.length === 0 ? (
              <div className="empty"><Icon name="search" size={38} />
                <p>{error ? 'Live plans are unavailable while the API is offline. You can still browse product guides.' : 'No plans match these filters.'}</p>
                <div className="cta-btns center-btns"><button className="btn btn-ghost" onClick={reset}>Clear filters</button><Link className="btn" to="/products">Browse products</Link></div>
              </div>
            ) : (
              <div className="grid3">{shown.map((p, i) => (
                <PlanCard key={planId(p)} plan={p} index={i} checked={compare.includes(planId(p))} compareDisabled={compare.length >= 3} onToggleCompare={toggleCompare} />
              ))}</div>
            )}
          </>
        )}
      </div>
      {compare.length > 0 && (
        <div className="compare-bar">
          <span>{compare.length} plan{compare.length > 1 ? 's' : ''} selected{compare.length < 2 ? ' — pick at least one more' : ''}</span>
          <Link className={`btn btn-sm${compare.length < 2 ? ' disabled-link' : ''}`} to="/compare">Compare now <Icon name="arrow" size={15} /></Link>
        </div>
      )}
    </main>
  );
}
