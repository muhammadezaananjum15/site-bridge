'use client';

import { useLayoutEffect, useRef, useState } from 'react';
import type { FormEvent } from 'react';
import Link from 'next/link';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { workspaceActionSchema } from '../lib/validation';
import type { UserRole } from '../lib/auth-types';
import type { SiteLogPeriod } from '../lib/services';

const periods: SiteLogPeriod[] = ['daily', 'weekly', 'monthly', 'yearly'];
gsap.registerPlugin(ScrollTrigger);

export function Workspace({ role, name }: { role: UserRole; name: string }) {
  const workspace = useRef<HTMLDivElement>(null);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState('');
  const [error, setError] = useState('');
  const [period, setPeriod] = useState<SiteLogPeriod>('daily');

  useLayoutEffect(() => {
    if (!workspace.current) return;
    const mm = gsap.matchMedia();
    mm.add('(prefers-reduced-motion: no-preference)', () => {
      const context = gsap.context(() => {
        gsap.from('.workspace-heading > *', { opacity: 0, y: 20, duration: 0.7, stagger: 0.08, ease: 'power3.out' });
        gsap.utils.toArray<HTMLElement>('.workspace-section').forEach(section => {
          gsap.from(section.querySelectorAll('.workspace-section-heading, .workspace-form, .empty-state, .admin-metrics'), {
            opacity: 0, y: 20, duration: 0.65, stagger: 0.08, ease: 'power3.out',
            scrollTrigger: { trigger: section, start: 'top 86%', once: true },
          });
        });
      }, workspace);
      return () => context.revert();
    });
    return () => mm.revert();
  }, []);

  async function send(payload: unknown) {
    setBusy(true); setNotice(''); setError('');
    try {
      const parsed = workspaceActionSchema.safeParse(payload);
      if (!parsed.success) throw new Error(parsed.error.issues[0]?.message ?? 'Check the information and try again.');
      const response = await fetch('/api/workspace/action', {
        method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(parsed.data),
      });
      const body: unknown = await response.json().catch(() => ({}));
      if (!response.ok) {
        const detail = body && typeof body === 'object' && 'error' in body && typeof body.error === 'string' ? body.error : 'Unable to save your update.';
        throw new Error(detail);
      }
      setNotice('Your update was sent to SiteBridge.');
      return true;
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'Network error. Check your connection and try again.');
      return false;
    } finally { setBusy(false); }
  }

  async function submitLog(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const complete = await send({ action: 'site-log', log: {
      projectName: String(form.get('projectName') ?? ''), date: String(form.get('date') ?? ''),
      period, summary: String(form.get('summary') ?? ''),
      workersPresent: Number(form.get('workersPresent')), materials: String(form.get('materials') ?? ''),
    } });
    if (complete) event.currentTarget.reset();
  }
  async function submitJob(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const complete = await send({ action: 'job-post', job: {
      title: String(form.get('title') ?? ''), trade: String(form.get('trade') ?? ''),
      location: String(form.get('location') ?? ''), openings: Number(form.get('openings')),
      description: String(form.get('description') ?? ''),
    } });
    if (complete) event.currentTarget.reset();
  }
  async function submitSimple(event: FormEvent<HTMLFormElement>, action: 'note' | 'attendance' | 'application') {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const complete = await send({ action, value: String(form.get('value') ?? '') });
    if (complete) event.currentTarget.reset();
  }
  async function logout() {
    setError('');
    try {
      const response = await fetch('/api/auth/logout', { method: 'POST' });
      if (!response.ok) throw new Error();
      window.location.href = '/';
    } catch { setError('Unable to sign out right now. Check your connection and try again.'); }
  }
  async function shareReport(mode: 'pdf' | 'whatsapp', form: FormEvent<HTMLFormElement>) {
    form.preventDefault();
    const data = new FormData(form.currentTarget);
    const endpoint = mode === 'pdf' ? '/api/reports/pdf' : '/api/reports/whatsapp';
    setBusy(true); setError(''); setNotice('');
    try {
      const response = await fetch(endpoint, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({
        logId: String(data.get('logId') ?? ''),
        period: String(data.get('period') ?? period),
        ...(mode === 'whatsapp' ? { recipient: String(data.get('recipient') ?? '') } : {}),
      }) });
      const body: unknown = await response.json().catch(() => ({}));
      if (!response.ok) {
        const detail = body && typeof body === 'object' && 'error' in body && typeof body.error === 'string' ? body.error : 'The report service is unavailable.';
        throw new Error(detail);
      }
      const url = body && typeof body === 'object' && 'url' in body && typeof body.url === 'string' ? body.url : '';
      if (!url) throw new Error('The report service returned an invalid link.');
      if (mode === 'pdf') window.open(url, '_blank', 'noopener,noreferrer');
      else window.location.assign(url);
      setNotice(mode === 'pdf' ? 'Your PDF report is ready.' : 'Your WhatsApp share link is ready.');
    } catch (reason) { setError(reason instanceof Error ? reason.message : 'Unable to prepare the report.'); }
    finally { setBusy(false); }
  }

  const roleName = role === 'labor' ? 'LABOUR' : role.toUpperCase();
  return <div className="workspace" ref={workspace}>
    <a href="#workspace-main" className="skip-link">Skip to workspace</a>
    <header className="workspace-top">
      <div><Link href="/" className="wordmark"><span className="brand-bridge">S</span>iteBridge</Link><span className="workspace-divider">/ {roleName} WORKSPACE</span></div>
      <div><span className="workspace-identity">{name}</span><button onClick={logout} className="logout-button">SIGN OUT ↗</button></div>
    </header>
    <main className="workspace-main" id="workspace-main">
      <div className="workspace-heading"><span className="eyebrow">SITEBRIDGE / {roleName} / WORKSPACE</span><h1>{role === 'contractor' ? 'Keep the site in view' : role === 'labor' ? 'Find your next site' : 'Platform oversight'}<span className="period">.</span></h1>
        <p>{role === 'contractor' ? 'A clear daily record, from the work floor to the project office.' : role === 'labor' ? 'Find relevant site work, keep your profile active, and track attendance.' : 'A considered view of contractor, worker, and platform activity.'}</p>
      </div>
      {(error || notice) && <p className={error ? 'form-error workspace-message' : 'success-message workspace-message'} role="status">{error || notice}</p>}
      <nav className="workspace-nav" aria-label="Workspace sections">{(role === 'contractor' ? [['OVERVIEW','workspace-overview'],['SITE LOG','site-log'],['REPORTS','reports'],['ATTENDANCE & QR','crew'],['MATERIALS','materials'],['CASH FLOW','cash-flow'],['HIRE CREW','jobs']] : role === 'labor' ? [['FIND WORK','jobs'],['APPLICATIONS','applications'],['ATTENDANCE','attendance'],['PROFILE','profile']] : [['OVERVIEW','overview'],['CONTRACTORS','contractors'],['WORKERS','workers'],['REVIEWS','reviews']]).map(([label, anchor]) => <a href={`#${anchor}`} key={anchor}>{label} <span>↘</span></a>)}</nav>

      {role === 'contractor' && <section className="workspace-overview" id="workspace-overview" aria-label="Contractor project overview">
        <div className="workspace-overview-heading"><div><span className="eyebrow">NORTH QUARTER / BLOCK A <i className="overview-live-dot"/> SAMPLE SITE SNAPSHOT</span><h2>Today, at a glance.</h2><p>Keep the crew, site record, and project spend within reach.</p></div><a className="overview-action" href="#site-log">Write today’s log <b>↗</b></a></div>
        <div className="overview-metrics">
          <article><span>ACTIVE PROJECTS</span><strong>03</strong><small>Across Lahore & Islamabad</small></article>
          <article><span>CREW ON SITE</span><strong>38 <i>/ 42</i></strong><small>4 trades checked in</small></article>
          <article><span>RECORDED THIS MONTH</span><strong>PKR 2.84m</strong><small>Labour & materials</small></article>
          <article><span>REPORTS READY</span><strong>12</strong><small>Daily · monthly · yearly</small></article>
        </div>
        <div className="overview-panels">
          <article className="overview-activity"><div className="overview-panel-title"><div><span className="eyebrow">SITE ACTIVITY / 13 NOV</span><h3>Work in progress</h3></div><a href="#site-log">Open log ↗</a></div>
            <div className="overview-log-row"><span>01</span><b>Level 04 slab pour</b><small>CREW / 12</small><i>RECORDED</i></div>
            <div className="overview-log-row"><span>02</span><b>Concrete · 18 m³ received</b><small>MATERIAL / 09:42</small><i>LOGGED</i></div>
            <div className="overview-log-row"><span>03</span><b>Electrical rough-in review</b><small>INSPECTION / 14:00</small><i className="is-pending">UP NEXT</i></div>
          </article>
          <article className="overview-qr-card"><div className="overview-panel-title"><div><span className="eyebrow">ATTENDANCE / SITE CHECK-IN</span><h3>Site QR preview</h3></div><span className="qr-sample-tag">SAMPLE</span></div><div className="overview-qr-content"><div className="overview-qr-grid" aria-hidden="true">{Array.from({length:225},(_,i)=>{const x=i%15,y=Math.floor(i/15);const finder=(ox:number,oy:number)=>x>=ox&&x<ox+5&&y>=oy&&y<oy+5&&(x===ox||x===ox+4||y===oy||y===oy+4||(x===ox+2&&y===oy+2));return <i key={i} className={finder(0,0)||finder(10,0)||finder(0,10)||(x*7+y*11+x*y)%5<2?'is-dark':''}/>})}</div><p>Use a site-specific QR check-in to record crew attendance. Preview data shown until the project workspace is connected.</p></div><a className="overview-qr-link" href="#crew">Set up attendance <b>↗</b></a></article>
        </div>
      </section>}

      {role === 'contractor' && <div className="workspace-sections">
        <section className="workspace-section" id="site-log"><div className="workspace-section-heading"><span className="eyebrow">01 / PROJECT RECORD</span><h2>Write the day down.</h2><p>Capture progress, crew, and materials in one structured site log.</p></div>
          <form className="workspace-form" onSubmit={submitLog}>
            <div className="form-row"><label>Project name<input name="projectName" required maxLength={180} placeholder="e.g. North Quarter — Block B"/></label><label>Log date<input name="date" type="date" required defaultValue={new Date().toISOString().slice(0,10)}/></label></div>
            <div className="period-switch" role="group" aria-label="Report period">{periods.map(item => <button type="button" key={item} aria-pressed={period === item} onClick={() => setPeriod(item)}>{item}</button>)}</div>
            <label>Work summary<textarea name="summary" required minLength={3} maxLength={1000} rows={4} placeholder="What moved forward today? Include any delays or decisions."/></label>
            <div className="form-row"><label>Workers present<input name="workersPresent" type="number" min="0" max="1000" required defaultValue="0"/></label><label>Materials received<input name="materials" maxLength={500} placeholder="Cement, rebar, aggregate…"/></label></div>
            <button className="workspace-submit" disabled={busy}>{busy ? 'SAVING…' : 'SAVE SITE LOG ↗'}</button>
          </form>
        </section>
        <section className="workspace-section muted-section" id="reports"><div className="workspace-section-heading"><span className="eyebrow">02 / SHARE WITH YOUR TEAM</span><h2>Reports that travel.</h2><p>Request a formatted PDF and create a WhatsApp hand-off through the connected report service.</p></div>
          <div className="report-actions"><form className="workspace-form compact-form" onSubmit={event => shareReport('pdf', event)}><label>Site log ID<input name="logId" required maxLength={100} placeholder="Choose a saved log ID"/></label><label>Report period<select name="period" defaultValue={period}>{periods.map(item=><option key={item}>{item}</option>)}</select></label><button className="workspace-submit" disabled={busy}>PREPARE PDF ↗</button></form>
          <form className="workspace-form compact-form" onSubmit={event => shareReport('whatsapp', event)}><label>Site log ID<input name="logId" required maxLength={100} placeholder="Choose a saved log ID"/></label><label>WhatsApp number <span>(optional)</span><input name="recipient" type="tel" maxLength={32} placeholder="+92…"/></label><button className="workspace-submit" disabled={busy}>SHARE REPORT ↗</button></form></div>
        </section>
        <section className="workspace-section" id="crew"><div className="workspace-section-heading"><span className="eyebrow">03 / LABOUR ATTENDANCE</span><h2>Keep the crew accounted for.</h2><p>Record a crew attendance update for your project; the connected workspace supplies the roster.</p></div><form className="workspace-form compact-form" onSubmit={event => submitSimple(event,'attendance')}><label>Project and attendance update<textarea name="value" required minLength={3} maxLength={500} rows={3} placeholder="Project name, date, and attendance details"/></label><button className="workspace-submit" disabled={busy}>SAVE ATTENDANCE ↗</button></form></section>
        <section className="workspace-section muted-section" id="materials"><div className="workspace-section-heading"><span className="eyebrow">04 / MATERIALS & INVENTORY</span><h2>Keep deliveries in the record.</h2><p>Add material receipts to the same site history as progress and crew activity.</p></div><form className="workspace-form compact-form" onSubmit={event => submitSimple(event,'note')}><label>Material delivery update<textarea name="value" required minLength={3} maxLength={500} rows={3} placeholder="Project, supplier, material, quantity, and delivery date"/></label><button className="workspace-submit" disabled={busy}>RECORD DELIVERY ↗</button></form></section>
        <section className="workspace-section" id="cash-flow"><div className="workspace-section-heading"><span className="eyebrow">05 / WAGES & PROJECT CASH FLOW</span><h2>Make costs easier to follow.</h2><p>Keep labour wage entries, material spend, and follow-up visible with the project records.</p></div><div className="overview-cash-summary"><div><span>LABOUR / SAMPLE</span><strong>PKR 1.64m</strong><i><b style={{width:'58%'}}/></i></div><div><span>MATERIALS / SAMPLE</span><strong>PKR 1.20m</strong><i><b style={{width:'42%'}}/></i></div><p>Sample project totals for preview. Live totals come from your connected project records.</p></div></section>
        <section className="workspace-section muted-section" id="jobs"><div className="workspace-section-heading"><span className="eyebrow">06 / CREW UP</span><h2>Post the next opening.</h2><p>Describe the trade, location, and crew size so workers can find the right site.</p></div><form className="workspace-form" onSubmit={submitJob}><div className="form-row"><label>Job title<input name="title" required maxLength={180} placeholder="Steel fixer — commercial project"/></label><label>Trade<input name="trade" required maxLength={180} placeholder="e.g. Masonry"/></label></div><div className="form-row"><label>Location<input name="location" required maxLength={180} placeholder="City or district"/></label><label>Open positions<input name="openings" type="number" min="1" max="100" required defaultValue="1"/></label></div><label>Job details<textarea name="description" required minLength={10} maxLength={1500} rows={3} placeholder="Responsibilities, schedule, and experience needed"/></label><button className="workspace-submit" disabled={busy}>PUBLISH OPENING ↗</button></form></section>
      </div>}

      {role === 'labor' && <div className="workspace-sections">
        <section className="workspace-section" id="jobs"><div className="workspace-section-heading"><span className="eyebrow">01 / DISCOVER WORK</span><h2>Your next opportunity.</h2><p>Open roles from the connected contractor marketplace will appear here.</p></div><div className="empty-state"><span>JOB BOARD</span><h3>No openings loaded</h3><p>Connect the SiteBridge workspace service to browse current postings. You can still prepare an application below.</p></div><form className="workspace-form compact-form" onSubmit={event => submitSimple(event,'application')}><label>Job reference and application note<textarea name="value" required minLength={3} maxLength={500} rows={3} placeholder="Paste a job reference and a short introduction"/></label><button className="workspace-submit" disabled={busy}>SEND APPLICATION ↗</button></form></section>
        <section className="workspace-section muted-section" id="applications"><div className="workspace-section-heading"><span className="eyebrow">02 / YOUR NEXT STEP</span><h2>Applications, clearly tracked.</h2><p>Application status and contractor replies are provided by your connected account.</p></div><div className="empty-state"><span>APPLICATIONS</span><h3>Your application list is ready</h3><p>Sign in to the SiteBridge workspace service to load your submitted applications and their latest status.</p></div></section>
        <section className="workspace-section" id="attendance"><div className="workspace-section-heading"><span className="eyebrow">03 / ATTENDANCE</span><h2>Your time on site.</h2><p>Attendance history is linked to the project team that records your shift.</p></div><div><div className="empty-state"><span>ATTENDANCE RECORD</span><h3>No shifts loaded</h3><p>Your attendance appears here when your contractor connects the project roster.</p></div><form className="workspace-form compact-form" onSubmit={event => submitSimple(event,'attendance')}><label>Submit a shift update<textarea name="value" required minLength={3} maxLength={500} rows={3} placeholder="Project reference, shift date, and attendance update"/></label><button className="workspace-submit" disabled={busy}>SEND ATTENDANCE UPDATE ↗</button></form></div></section>
        <section className="workspace-section muted-section" id="profile"><div className="workspace-section-heading"><span className="eyebrow">04 / YOUR TRADE PROFILE</span><h2>Make your experience count.</h2><p>Keep your trade and availability current so contractors can find a good fit.</p></div><form className="workspace-form compact-form" onSubmit={event => submitSimple(event,'note')}><label>Profile update<textarea name="value" required minLength={3} maxLength={500} rows={3} placeholder="Trade, years of experience, location, and availability"/></label><button className="workspace-submit" disabled={busy}>SAVE PROFILE UPDATE ↗</button></form></section>
      </div>}

      {role === 'admin' && <div className="workspace-sections">
        <section className="workspace-section" id="overview"><div className="workspace-section-heading"><span className="eyebrow">01 / PLATFORM HEALTH</span><h2>Oversight with context.</h2><p>Live counts and activity appear when the admin reporting service is connected.</p></div><div className="admin-metrics"><div><strong>—</strong><span>CONTRACTORS</span></div><div><strong>—</strong><span>REGISTERED WORKERS</span></div><div><strong>—</strong><span>ACTIVE PROJECTS</span></div><div><strong>—</strong><span>REVIEWS PENDING</span></div></div><div className="empty-state"><span>PLATFORM ACTIVITY</span><h3>Waiting for workspace data</h3><p>Connect the admin reporting endpoints to review verified platform metrics.</p></div></section>
        <section className="workspace-section muted-section" id="contractors"><div className="workspace-section-heading"><span className="eyebrow">02 / CONTRACTOR ACCOUNTS</span><h2>Manage contractor access.</h2><p>Account status, verification, and project totals are managed through the trusted admin service.</p></div><div className="empty-state"><span>CONTRACTOR DIRECTORY</span><h3>Directory not connected</h3><p>No contractor records are shown until the authenticated admin service returns them.</p></div></section>
        <section className="workspace-section" id="workers"><div className="workspace-section-heading"><span className="eyebrow">03 / WORKER ACCOUNTS</span><h2>Keep the marketplace fair.</h2><p>Review worker profiles and account activity using backend-authorized data.</p></div><div className="empty-state"><span>WORKER DIRECTORY</span><h3>Directory not connected</h3><p>Worker records and private profile details remain server controlled.</p></div></section>
        <section className="workspace-section muted-section" id="reviews"><div className="workspace-section-heading"><span className="eyebrow">04 / REVIEW QUEUE</span><h2>Close the open loops.</h2><p>Review actions should be recorded with an audit trail by the connected admin service.</p></div><form className="workspace-form compact-form" onSubmit={event => submitSimple(event,'note')}><label>Internal operations note<textarea name="value" required minLength={3} maxLength={500} rows={3} placeholder="Add an internal hand-off or review reference"/></label><button className="workspace-submit" disabled={busy}>SAVE INTERNAL NOTE ↗</button></form></section>
      </div>}
      <footer className="workspace-footer"><span>WORKSPACE ACCESS IS ROLE RESTRICTED</span><Link href="/legal">PRIVACY & DISCLAIMER ↗</Link></footer>
    </main>
  </div>;
}
