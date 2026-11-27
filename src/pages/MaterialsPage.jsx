import React, { useMemo, useRef, useState } from 'react';
import { Calculator, BrickWall, CircleDollarSign, Info, MapPin, PackageOpen, Ruler, TrendingUp } from 'lucide-react';
import TextReveal from '../components/TextReveal';
import useSectionMotion from '../components/useSectionMotion';
import { ArcDown, ArcUp, DeepArcDown, WaveDivider } from '../components/SectionDividers';

const materialRates = [
  { material: 'OPC cement', unit: '50 kg bag', range: 'PKR 1,430–1,560', planning: 1500, note: 'Brand, dealer and city can change the final rate.' },
  { material: 'Steel rebar / saria', unit: 'per kg', range: 'PKR 235–252', planning: 244, note: 'Grade, diameter and mill affect the rate.' },
  { material: 'First-class bricks', unit: 'per brick', range: 'PKR 18–27', planning: 20, note: 'City averages differ significantly.' },
  { material: 'River / crush sand', unit: 'per CFT', range: 'PKR 85–235', planning: 95, note: 'Source, washing and delivery distance matter.' },
  { material: 'Stone crush / bajri', unit: 'per CFT', range: 'PKR 155–210', planning: 180, note: 'Size, quarry and freight affect the rate.' }
];

const cities = {
  'Pakistan average': 18.52,
  Lahore: 23.36,
  Karachi: 22,
  Islamabad: 27.02,
  Rawalpindi: 26.65,
  Faisalabad: 20.95,
  Multan: 16.48,
  Peshawar: 20.18
};

const money = (value) => new Intl.NumberFormat('en-PK', { maximumFractionDigits: 0 }).format(Math.round(value));

export default function MaterialsPage() {
  const pageRef = useRef(null);
  useSectionMotion(pageRef);
  const [area, setArea] = useState(100);
  const [wall, setWall] = useState('single');
  const [city, setCity] = useState('Pakistan average');
  const estimate = useMemo(() => {
    const safeArea = Math.max(1, Number(area) || 1);
    const double = wall === 'double';
    const bricks = Math.ceil(safeArea * (double ? 10 : 5) * 1.05);
    const cement = safeArea * (double ? 0.09 : 0.045);
    const sand = safeArea * (double ? 0.1 : 0.05);
    const total = bricks * cities[city] + cement * 1500 + sand * 95;
    return { safeArea, bricks, cement, sand, total, perSqFt: total / safeArea };
  }, [area, city, wall]);

  return (
    <div ref={pageRef} className="site-page page-materials" data-route="materials" style={{ paddingTop: 'var(--header-height)' }}>
      <section style={{ padding: '88px 0 42px', background: '#101010', color: '#fff', overflow: 'hidden' }}>
        <div className="container">
          <div style={{ maxWidth: 820 }}>
            <TextReveal as="h1" className="font-display" style={{ fontSize: 'clamp(46px, 7vw, 86px)', fontWeight: 800, letterSpacing: '-.07em', lineHeight: '.88', marginBottom: 22 }}>
              Material rates for a more certain site plan.
            </TextReveal>
            <p style={{ maxWidth: 680, color: '#c7c4be', fontSize: 18, lineHeight: 1.65 }}>
              Check planning ranges for core Pakistani construction materials, then calculate an indicative per-square-foot brickwork cost before you call suppliers.
            </p>
          </div>
        </div>
      </section>

      {/* Arc: dark hero → warm rates section */}
      <ArcDown fill="#f5f2eb" from="#101010" />

      <section style={{ padding: '82px 0', background: '#f5f2eb' }}>
        <div className="container">
          <div style={{ display: 'flex', alignItems: 'end', justifyContent: 'space-between', gap: 24, flexWrap: 'wrap', marginBottom: 32 }}>
            <div><span className="section-kicker">MARKET PLANNING RANGES</span><h2 className="font-display" style={{ fontSize: 'clamp(34px, 4vw, 55px)', letterSpacing: '-.05em', marginTop: 10 }}>A practical starting point, not a quote.</h2></div>
            <p style={{ maxWidth: 410, color: 'var(--text-secondary)', lineHeight: 1.6, fontSize: 14 }}><Info size={15} style={{ verticalAlign: 'text-bottom', marginRight: 6 }} />Reference snapshot: 01 October 2026. Always confirm stock, grade, transport, tax and delivery with the supplier before approving a purchase order.</p>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(205px, 1fr))', borderTop: '1px solid rgba(13,13,13,.18)' }}>
            {materialRates.map((item) => <article key={item.material} style={{ padding: '26px 22px 28px 0', marginRight: 22, borderBottom: '1px solid rgba(13,13,13,.18)' }}>
              <PackageOpen size={20} style={{ color: 'var(--amber-dark)', marginBottom: 30 }} />
              <p className="font-mono" style={{ color: 'var(--text-muted)', fontSize: 11, textTransform: 'uppercase', letterSpacing: '.08em', marginBottom: 8 }}>{item.unit}</p>
              <h3 className="font-display" style={{ fontSize: 25, letterSpacing: '-.04em', marginBottom: 16 }}>{item.material}</h3>
              <strong style={{ color: 'var(--amber-dark)', fontSize: 18 }}>{item.range}</strong>
              <p style={{ color: 'var(--text-secondary)', fontSize: 13, lineHeight: 1.55, marginTop: 13 }}>{item.note}</p>
            </article>)}
          </div>
        </div>
      </section>

      {/* Arc: warm rates → white calculator */}
      <ArcUp fill="#fff" from="#f5f2eb" />

      <section style={{ padding: '88px 0', background: '#fff' }}>
        <div className="container materials-planner">
          <div className="materials-planner__intro">
            <span className="section-kicker">BRICKWORK MATERIAL PLANNER</span>
            <h2 className="font-display">Turn wall area into a first working number.</h2>
            <p>For a quick material-only allowance, choose the wall thickness and city. The calculator adds a 5% brick allowance and uses planning rates for cement and sand.</p>
            <div className="materials-planner__exclusions"><Ruler size={18} /><span>Excludes labour, plaster, RCC, lintels, reinforcement, wastage beyond 5%, transport, taxes and contractor overhead.</span></div>
          </div>
          <div className="materials-card">
            <div className="materials-card__form">
              <label>Wall area <span>sq ft</span><input min="1" type="number" value={area} onChange={(event) => setArea(event.target.value)} /></label>
              <label>Wall type<select value={wall} onChange={(event) => setWall(event.target.value)}><option value="single">4.5 in — single brick wall</option><option value="double">9 in — double brick wall</option></select></label>
              <label>Brick price location<select value={city} onChange={(event) => setCity(event.target.value)}>{Object.keys(cities).map((name) => <option key={name}>{name}</option>)}</select></label>
            </div>
            <div className="materials-result">
              <p><Calculator size={17} /> Estimated material allowance</p>
              <strong>PKR {money(estimate.total)}</strong>
              <span>PKR {money(estimate.perSqFt)} / sq ft</span>
            </div>
            <div className="materials-breakdown">
              <span><BrickWall size={16} /> {money(estimate.bricks)} bricks</span><span>{estimate.cement.toFixed(1)} cement bags</span><span>{estimate.sand.toFixed(1)} CFT sand</span>
            </div>
          </div>
        </div>
      </section>

      {/* Wave divider: white calculator → dark footer note */}
      <WaveDivider fill="#171717" from="#fff" />

      <section style={{ padding: '74px 0', background: '#171717', color: '#fff' }}>
        <div className="container" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: 42 }}>
          <div><MapPin size={21} style={{ color: 'var(--amber-primary)', marginBottom: 18 }} /><h2 className="font-display" style={{ fontSize: 34, letterSpacing: '-.05em' }}>Use the rate, then verify the delivery.</h2></div>
          <p style={{ color: '#bbb7b0', lineHeight: 1.7 }}>Materials can move daily and local freight can be the biggest difference between two sites. Save your supplier’s confirmed price in the daily log so the project team can see the change behind every total.</p>
          <p style={{ color: '#bbb7b0', lineHeight: 1.7 }}><CircleDollarSign size={18} style={{ color: 'var(--amber-primary)', verticalAlign: 'text-bottom', marginRight: 7 }} />SiteBridge does not sell materials and does not guarantee market availability or supplier pricing. These figures are for early planning and comparison only.</p>
        </div>
      </section>
    </div>
  );
}
