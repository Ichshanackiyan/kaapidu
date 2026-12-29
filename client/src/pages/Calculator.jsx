import { useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { inr, coverLabel } from '../api.js';
import Icon from '../components/Icon.jsx';
import { PageHero, CtaBand } from '../components/ui.jsx';

const roundLakh = (n) => Math.max(100000, Math.round(n / 100000) * 100000);
function Slider({ label, value, set, min, max, step, format }) {
  return (
    <label className="calc-field">{label}
      <span className="calc-value">{format ? format(value) : value}</span>
      <input type="range" min={min} max={max} step={step} value={value} onChange={(e) => set(Number(e.target.value))} />
      <input type="number" value={value} min={min} max={max} step={step} onChange={(e) => set(Number(e.target.value) || 0)} />
    </label>
  );
}
function Result({ rows, cta, note }) {
  return (
    <motion.div className="calc-result" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}>
      {rows.map(([label, value, strong]) => (
        <div key={label} className={`calc-row${strong ? ' strong' : ''}`}><span>{label}</span><strong>{value}</strong></div>
      ))}
      {note && <p className="muted small">{note}</p>}
      <Link className="btn btn-lg" to={cta.to}>{cta.label} <Icon name="arrow" size={16} /></Link>
    </motion.div>
  );
}

function TermCalc() {
  const [income, setIncome] = useState(1000000);
  const [multiple, setMultiple] = useState(15);
  const [loans, setLoans] = useState(2000000);
  const [assets, setAssets] = useState(1000000);
  const [existing, setExisting] = useState(0);
  const need = Math.max(0, income * multiple + loans - assets - existing);
  const suggested = roundLakh(need);
  return (
    <div className="calc-grid">
      <div className="card calc-form">
        <Slider label="Annual income" value={income} set={setIncome} min={200000} max={5000000} step={50000} format={inr} />
        <Slider label="Income multiple (years of income to replace)" value={multiple} set={setMultiple} min={10} max={25} step={1} format={(v) => `${v}×`} />
        <Slider label="Outstanding loans (home, car, personal)" value={loans} set={setLoans} min={0} max={20000000} step={100000} format={inr} />
        <Slider label="Existing assets & savings" value={assets} set={setAssets} min={0} max={20000000} step={100000} format={inr} />
        <Slider label="Existing life cover" value={existing} set={setExisting} min={0} max={20000000} step={100000} format={inr} />
      </div>
      <Result
        rows={[['Income replacement', inr(income * multiple)], ['Plus loans to clear', inr(loans)], ['Minus assets & existing cover', '− ' + inr(assets + existing)], ['Suggested term cover', coverLabel(suggested), true]]}
        note="Rule of thumb: 10–15× income for most families; 20×+ if you are young with small children. Employer cover usually ends when you switch jobs — do not count it fully."
        cta={{ to: `/quote?category=term&cover=${suggested}`, label: `Get quotes for ${coverLabel(suggested)} cover` }} />
    </div>
  );
}

function HealthCalc() {
  const [members, setMembers] = useState(4);
  const [tier, setTier] = useState('metro');
  const [age, setAge] = useState(35);
  const suggested = useMemo(() => {
    const base = { metro: 1000000, tier2: 750000, tier3: 500000 }[tier];
    const memberFactor = 1 + Math.max(0, members - 2) * 0.35;
    const ageFactor = age >= 60 ? 2 : age >= 50 ? 1.6 : age >= 40 ? 1.3 : 1;
    return roundLakh(base * memberFactor * ageFactor);
  }, [members, tier, age]);
  return (
    <div className="calc-grid">
      <div className="card calc-form">
        <Slider label="Family members to cover" value={members} set={setMembers} min={1} max={8} step={1} />
        <Slider label="Age of oldest member" value={age} set={setAge} min={18} max={80} step={1} format={(v) => `${v} yrs`} />
        <label className="calc-field">City type
          <select value={tier} onChange={(e) => setTier(e.target.value)}>
            <option value="metro">Metro (Chennai, Bengaluru, Mumbai, Delhi…)</option>
            <option value="tier2">Tier-2 city (Coimbatore, Kochi, Pune…)</option>
            <option value="tier3">Tier-3 / town</option>
          </select>
        </label>
        <p className="muted small">Private hospital costs in metros can cross ₹3–5 Lakh for one surgery. Parents above 60 usually do better on a separate policy.</p>
      </div>
      <Result
        rows={[['Family size', `${members} member${members > 1 ? 's' : ''}`], ['City type', { metro: 'Metro', tier2: 'Tier-2', tier3: 'Tier-3' }[tier]], ['Suggested health cover', coverLabel(suggested), true], ['Good value add-on', 'Super top-up to ₹1 Crore']]}
        note="Choose no room-rent limit, restoration benefit and the shortest pre-existing-disease waiting period you can afford."
        cta={{ to: `/quote?category=health&cover=${suggested}`, label: `Get health quotes for ${coverLabel(suggested)}` }} />
    </div>
  );
}

function SipCalc() {
  const [monthly, setMonthly] = useState(10000);
  const [years, setYears] = useState(15);
  const [ret, setRet] = useState(12);
  const { invested, maturity, gains } = useMemo(() => {
    const n = years * 12, r = ret / 1200;
    const fv = r > 0 ? monthly * ((Math.pow(1 + r, n) - 1) / r) * (1 + r) : monthly * n;
    return { invested: monthly * n, maturity: Math.round(fv), gains: Math.round(fv) - monthly * n };
  }, [monthly, years, ret]);
  const pct = maturity ? Math.round((invested / maturity) * 100) : 0;
  return (
    <div className="calc-grid">
      <div className="card calc-form">
        <Slider label="Monthly investment" value={monthly} set={setMonthly} min={500} max={200000} step={500} format={inr} />
        <Slider label="Investment period" value={years} set={setYears} min={1} max={40} step={1} format={(v) => `${v} years`} />
        <Slider label="Expected annual return" value={ret} set={setRet} min={4} max={18} step={0.5} format={(v) => `${v}%`} />
        <div className="sip-bar" aria-hidden="true"><span style={{ width: `${pct}%` }} /></div>
        <p className="muted small">Teal = your invested amount ({pct}%), rest = compounding gains. Market returns are not guaranteed.</p>
      </div>
      <Result
        rows={[['Total invested', inr(invested)], ['Estimated gains', inr(gains)], ['Maturity value', inr(maturity), true], ['That is about', coverLabel(maturity)]]}
        note="ULIPs and child plans add life cover and goal discipline to this growth; mutual-fund SIPs are usually lower-cost. Compare charges before choosing."
        cta={{ to: `/quote?category=investment&cover=${roundLakh(Math.max(maturity, 500000))}`, label: 'Explore investment plans' }} />
    </div>
  );
}

const TABS = [
  { key: 'term', label: 'Term Cover', icon: 'shield', el: <TermCalc /> },
  { key: 'health', label: 'Health Cover', icon: 'heart', el: <HealthCalc /> },
  { key: 'sip', label: 'SIP / Investment', icon: 'chart', el: <SipCalc /> },
];
export default function Calculator() {
  const [params, setParams] = useSearchParams();
  const tab = TABS.find((t) => t.key === params.get('tab')) || TABS[0];
  return (
    <main>
      <PageHero eyebrow="Calculators" icon="calculator" title="How much cover do you really need?"
        sub="Three honest calculators — term cover, health cover and SIP maturity. No email required, results in ₹, straight to quotes when you are ready." />
      <div className="wrap page" style={{ paddingTop: 30 }}>
        <div className="big-tabs" role="tablist">
          {TABS.map((t) => (
            <button key={t.key} role="tab" aria-selected={tab.key === t.key} className={tab.key === t.key ? 'big-tab active' : 'big-tab'}
              onClick={() => setParams(t.key === 'term' ? {} : { tab: t.key })}>
              <Icon name={t.icon} size={19} /> {t.label}
            </button>
          ))}
        </div>
        {tab.el}
      </div>
      <CtaBand title="Numbers clear? Now compare real plans." sub="Get instant quotes sized to the cover you just calculated." />
    </main>
  );
}
