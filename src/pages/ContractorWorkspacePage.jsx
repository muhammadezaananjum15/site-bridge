import React, { useState } from 'react';
import {
  ArrowDownRight, ArrowRight, ArrowUpRight, Banknote, Boxes, BriefcaseBusiness,
  CalendarDays, CheckCircle2, ChevronDown, ClipboardList, Download, FileText,
  HardHat, LayoutDashboard, LogOut, MapPin, Menu, Plus, QrCode, Users, Wallet,
} from 'lucide-react';

const sections = [
  ['overview', 'Overview', LayoutDashboard],
  ['logs', 'Site logs', ClipboardList],
  ['attendance', 'Attendance & QR', QrCode],
  ['materials', 'Materials', Boxes],
  ['cashflow', 'Cash flow', Wallet],
  ['reports', 'PDF reports', FileText],
  ['marketplace', 'Hire workers', BriefcaseBusiness],
];

const workRows = [
  ['Masons', '12 workers', 'Level 04 blockwork', 'Approved'],
  ['Carpenters', '8 workers', 'Formwork for slab', 'Approved'],
  ['Steel fixers', '9 workers', 'Rebar inspection', 'In review'],
  ['General helpers', '9 workers', 'Material handling', 'Approved'],
];

function QRPreview() {
  const cells = Array.from({ length: 225 }, (_, i) => {
    const x = i % 15; const y = Math.floor(i / 15);
    const finder = (ox, oy) => x >= ox && x < ox + 5 && y >= oy && y < oy + 5 &&
      (x === ox || x === ox + 4 || y === oy || y === oy + 4 || (x === ox + 2 && y === oy + 2));
    return finder(0, 0) || finder(10, 0) || finder(0, 10) || (x * 7 + y * 11 + x * y) % 5 < 2;
  });
  return <div className="contractor-qr" aria-label="Sample QR design preview">{cells.map((dark, i) => <i key={i} className={dark ? 'is-dark' : ''} />)}</div>;
}

function SummaryCard({ label, value, note, icon: Icon, trend }) {
  return <article className="contractor-summary-card"><div><span>{label}</span><Icon size={17} /></div><strong>{value}</strong><small>{trend && <ArrowDownRight size={13} />}{note}</small></article>;
}

export default function ContractorWorkspacePage({ onNavigate }) {
  const [active, setActive] = useState('overview');
  const [mobileNav, setMobileNav] = useState(false);
  const [notice, setNotice] = useState('');
  const [logs, setLogs] = useState(workRows);
  const [material, setMaterial] = useState('');

  const notify = (message) => { setNotice(message); window.setTimeout(() => setNotice(''), 2600); };
  const addLog = () => { setLogs((rows) => [['Site team', '3 workers', 'New work entry · just now', 'In review'], ...rows]); notify('A draft site log has been added.'); };
  const addMaterial = (event) => { event.preventDefault(); if (!material.trim()) return; notify(`${material.trim()} added to the materials log.`); setMaterial(''); };
  const exportRows = () => {
    const content = [['Trade', 'Crew', 'Work completed', 'Status'], ...logs].map((row) => row.map((value) => `"${String(value).replaceAll('"', '""')}"`).join(',')).join('\n');
    const url = URL.createObjectURL(new Blob([content], { type: 'text/csv;charset=utf-8' }));
    const link = document.createElement('a'); link.href = url; link.download = 'sitebridge-daily-log.csv'; link.click(); URL.revokeObjectURL(url);
    notify('Your log export is ready.');
  };

  return <div className="contractor-app">
    <aside className={`contractor-sidebar ${mobileNav ? 'is-open' : ''}`}>
      <button className="contractor-brand" onClick={() => onNavigate('home')}><span className="contractor-brand-mark">S</span><span>SiteBridge</span></button>
      <div className="contractor-company"><span className="contractor-company-icon"><LayoutDashboard size={16} /></span><span><b>Northline Build Co.</b><small>Contractor workspace</small></span><ChevronDown size={15} /></div>
      <span className="contractor-nav-label">PROJECT WORKSPACE</span>
      <nav aria-label="Contractor workspace navigation">{sections.map(([id, label, Icon]) => <button key={id} className={active === id ? 'is-active' : ''} onClick={() => { setActive(id); setMobileNav(false); }}><Icon size={16} /><span>{label}</span>{id === 'attendance' && <i>47</i>}</button>)}</nav>
      <button className="contractor-account" onClick={() => onNavigate('home')}><span>AK</span><b>Ahmed Khan<small>Project director</small></b><LogOut size={15} /></button>
    </aside>

    <main className="contractor-main">
      <header className="contractor-topbar"><button className="contractor-mobile-menu" onClick={() => setMobileNav(!mobileNav)} aria-label="Toggle workspace navigation"><Menu size={20} /></button><div>Workspace <span>/</span> <b>{sections.find(([id]) => id === active)?.[1]}</b></div><button className="contractor-project-select"><MapPin size={14} /> Gulberg Heights · Block C <ChevronDown size={13} /></button></header>
      <div className="contractor-content">
        <div className="contractor-page-heading"><div><span className="contractor-eyebrow">THURSDAY, 20 NOVEMBER 2026 <i /> SAMPLE PROJECT</span><h1>{active === 'overview' ? 'Good morning, Ahmed.' : sections.find(([id]) => id === active)?.[1]}<em>.</em></h1><p>{active === 'overview' ? 'Your sites, crews, and records in one clear view.' : 'Gulberg Heights · Block C · Lahore'}</p></div><button className="contractor-action" onClick={active === 'logs' ? addLog : active === 'reports' ? () => window.print() : () => setActive('logs')}><Plus size={16} />{active === 'logs' ? 'New site log' : active === 'reports' ? 'Print reports' : 'Add site update'}</button></div>

        {active === 'overview' && <>
          <section className="contractor-metrics"><SummaryCard label="ACTIVE PROJECTS" value="03" note="Lahore & Islamabad" icon={LayoutDashboard} /><SummaryCard label="WORKERS ON SITE" value="47" note="Across 6 active trades" icon={Users} /><SummaryCard label="MONTH TO DATE" value="PKR 2.84m" note="Recorded labour & materials" icon={Banknote} trend /><SummaryCard label="REPORTS READY" value="12" note="Daily · monthly · yearly" icon={FileText} /></section>
          <section className="contractor-overview-grid">
            <article className="contractor-panel contractor-attendance"><div className="contractor-panel-title"><div><span className="contractor-eyebrow">LIVE ATTENDANCE</span><h2>Today on site</h2></div><button onClick={() => setActive('attendance')}>Open register <ArrowRight size={14} /></button></div><div className="contractor-attendance-count"><strong>47 <small>/ 52 expected</small></strong><span><i /> 90% checked in</span></div><div className="contractor-progress"><i /></div>{[['Masons','12 / 12'],['Carpenters','8 / 9'],['Steel fixers','9 / 10'],['General helpers','18 / 21']].map(([trade, count], i) => <div className="contractor-trade-row" key={trade}><i className={`trade-${i}`} /><b>{trade}</b><span>{count}</span></div>)}<button className="contractor-qr-link" onClick={() => setActive('attendance')}><QrCode size={15} /> View site check-in QR preview <ArrowRight size={14} /></button></article>
            <article className="contractor-panel contractor-spend"><div className="contractor-panel-title"><div><span className="contractor-eyebrow">PROJECT CASH FLOW</span><h2>Spend, in view</h2></div><button onClick={() => setActive('cashflow')}>This month <ChevronDown size={13} /></button></div><strong className="contractor-spend-total">PKR 2,840,500</strong><small className="contractor-spend-note"><ArrowUpRight size={13} /> 8.2% from last month</small><div className="contractor-spend-chart" aria-label="Sample project spend chart">{[35,48,42,63,57,72,68,86,74,96,82,100].map((height,i)=><i key={i} style={{height:`${height}%`}} />)}</div><div className="contractor-spend-key"><span>LABOUR <b>PKR 1.64m</b></span><span>MATERIALS <b>PKR 1.20m</b></span></div></article>
          </section>
          <section className="contractor-panel contractor-log-panel"><div className="contractor-panel-title"><div><span className="contractor-eyebrow">PROJECT ACTIVITY</span><h2>Today’s site log</h2></div><div className="contractor-panel-actions"><button onClick={exportRows}><Download size={14} /> Export CSV</button><button onClick={() => setActive('logs')}>View logbook <ArrowRight size={14} /></button></div></div><div className="contractor-table-wrap"><table className="contractor-table"><thead><tr><th>TRADE / CREW</th><th>TEAM</th><th>WORK COMPLETED</th><th>STATUS</th></tr></thead><tbody>{logs.slice(0,4).map((row,i)=><tr key={`${row[0]}-${i}`}><td><b>{row[0]}</b></td><td>{row[1]}</td><td>{row[2]}</td><td><span className={row[3] === 'Approved' ? 'status-approved' : 'status-review'}><i />{row[3]}</span></td></tr>)}</tbody></table></div><div className="contractor-panel-foot"><span><CheckCircle2 size={14} /> Supervisor review recorded at 11:26 AM</span><button onClick={() => setActive('reports')}>Create site report <ArrowRight size={14} /></button></div></section>
          <section className="contractor-bottom-grid"><article className="contractor-panel contractor-materials"><div className="contractor-panel-title"><div><span className="contractor-eyebrow">SITE RECEIPTS</span><h2>Materials & deliveries</h2></div><button onClick={() => setActive('materials')}><ArrowRight size={14} /></button></div><div><Boxes size={17} /><span><b>Portland cement · 50 kg</b><small>Maple Leaf Cement · received 09:42</small></span><strong>120 bags</strong></div><div><Boxes size={17} /><span><b>Grade 60 rebar · 16 mm</b><small>Mughal Steel · received 08:16</small></span><strong>4.5 tonnes</strong></div></article><article className="contractor-report-callout"><FileText size={20} /><span><small>READY WHEN YOU ARE</small><b>Your monthly report</b><i>Workforce, materials & progress · October</i><button onClick={() => setActive('reports')}>Preview report <ArrowRight size={14} /></button></span></article></section>
        </>}

        {active === 'logs' && <section className="contractor-panel contractor-log-panel contractor-detail-panel"><div className="contractor-panel-title"><div><span className="contractor-eyebrow">DAILY SITE REGISTER</span><h2>Project activity & work logs</h2></div><div className="contractor-panel-actions"><button onClick={exportRows}><Download size={14} /> Export CSV</button><button onClick={addLog}><Plus size={14} /> Add entry</button></div></div><p className="contractor-detail-copy">Log progress, weather, crew attendance, material receipts, equipment, and delays as work happens.</p><div className="contractor-table-wrap"><table className="contractor-table"><thead><tr><th>TRADE / CREW</th><th>TEAM</th><th>WORK COMPLETED</th><th>STATUS</th></tr></thead><tbody>{logs.map((row,i)=><tr key={`${row[0]}-${i}`}><td><b>{row[0]}</b></td><td>{row[1]}</td><td>{row[2]}</td><td><span className={row[3] === 'Approved' ? 'status-approved' : 'status-review'}><i />{row[3]}</span></td></tr>)}</tbody></table></div></section>}

        {active === 'attendance' && <section className="contractor-detail-grid"><article className="contractor-panel contractor-detail-panel"><span className="contractor-eyebrow">GULBERG HEIGHTS · BLOCK C</span><h2>Attendance register</h2><p className="contractor-detail-copy">47 workers checked in today. Use the project’s assigned QR once staff attendance is connected.</p>{[['Masons','12 / 12'],['Carpenters','8 / 9'],['Steel fixers','9 / 10'],['General helpers','18 / 21']].map(([trade,count])=><div className="contractor-trade-row" key={trade}><i /><b>{trade}</b><span>{count} present</span></div>)}</article><article className="contractor-panel contractor-qr-panel"><span className="contractor-eyebrow">ATTENDANCE / PREVIEW ONLY</span><h2>Site check-in QR</h2><QRPreview /><p>This is a visual preview. A scannable, site-specific code needs a connected check-in service.</p><button className="contractor-action" onClick={() => notify('Connect the site attendance service to activate QR check-in.')}>Set up attendance <ArrowRight size={14} /></button></article></section>}

        {active === 'materials' && <section className="contractor-panel contractor-detail-panel contractor-material-list"><div className="contractor-panel-title"><div><span className="contractor-eyebrow">INVENTORY & DELIVERY RECORD</span><h2>Materials received</h2></div></div>{[['Portland cement · 50 kg','Maple Leaf Cement','120 bags'],['Grade 60 rebar · 16 mm','Mughal Steel','4.5 tonnes'],['Crush aggregate · ¾ in','City Stone Supply','1 truck']].map(([name,supplier,quantity])=><div key={name}><Boxes size={18}/><span><b>{name}</b><small>{supplier}</small></span><strong>{quantity}</strong><CheckCircle2 size={15}/></div>)}<form onSubmit={addMaterial}><label htmlFor="material-entry">Add a material receipt</label><input id="material-entry" value={material} onChange={(event)=>setMaterial(event.target.value)} placeholder="Material, quantity, supplier"/><button className="contractor-action"><Plus size={15}/> Record delivery</button></form></section>}

        {active === 'cashflow' && <section className="contractor-panel contractor-detail-panel contractor-cashflow-detail"><span className="contractor-eyebrow">NOVEMBER 2026 / SAMPLE PROJECT TOTALS</span><h2>Cash flow & wage rollup</h2><p className="contractor-detail-copy">Keep labour payments and material costs tied to your site records for clearer follow-up.</p><div><span>Labour and wages</span><strong>PKR 1,640,000</strong><i><b style={{width:'58%'}}/></i></div><div><span>Materials and delivery</span><strong>PKR 1,200,500</strong><i><b style={{width:'42%'}}/></i></div><small>Sample figures · project totals depend on connected records.</small></section>}

        {active === 'reports' && <section className="contractor-report-grid">{[['Daily site report','Progress, attendance, site conditions & notes','20 Nov 2026'],['Monthly progress report','Workforce, materials, costs & project activity','November 2026'],['Yearly project summary','A year of daily records in one report','2026']].map(([name,copy,date])=><article className="contractor-panel contractor-report-card" key={name}><span className="contractor-file-icon"><FileText size={19}/></span><small>PDF REPORT</small><h2>{name}</h2><p>{copy}</p><span className="contractor-report-date"><CalendarDays size={13}/>{date}</span><button onClick={()=>window.print()}><Download size={14}/> Print / save as PDF</button></article>)}</section>}

        {active === 'marketplace' && <section className="contractor-detail-grid"><article className="contractor-hiring-intro"><span className="contractor-eyebrow">FREE WORKER MARKETPLACE</span><h2>Find the right people for the work.</h2><p>Post a site opening or review local tradespeople. Workers can create profiles and apply without marketplace fees.</p><button className="contractor-action" onClick={()=>notify('Job posting is available in the next workflow step.')}>Post a job <ArrowRight size={14}/></button></article><div className="contractor-worker-list">{[['Umar Farooq','Mason · 8 years','Lahore','PKR 1,750 / day'],['Bilal Ahmed','Formwork carpenter · 6 years','Gulberg, Lahore','PKR 1,900 / day'],['Rashid Mehmood','Steel fixer · 10 years','Model Town, Lahore','PKR 2,100 / day']].map(([name,trade,place,rate])=><article className="contractor-panel contractor-worker" key={name}><span>{name.split(' ').map(x=>x[0]).join('')}</span><div><b>{name} <CheckCircle2 size={13}/></b><small>{trade}</small><small><MapPin size={12}/>{place}</small></div><strong>{rate}</strong><button onClick={()=>notify(`Profile preview: ${name}`)}>View profile <ArrowRight size={13}/></button></article>)}</div></section>}
      </div>
    </main>
    {notice && <div className="contractor-toast"><CheckCircle2 size={15}/>{notice}</div>}
  </div>;
}
