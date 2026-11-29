import { MotionPage } from '../../components/motion-page';
import { HowItWorks } from '../../components/landing-experience';

const capabilities = [
  ['SITE MANAGEMENT', 'Daily site logs', 'Attendance & muster roll', 'Work progress notes', 'Material inward tracking', 'Project-by-project records'],
  ['REPORTING', 'Daily, monthly & yearly summaries', 'Branded PDF exports', 'Shareable WhatsApp reports', 'Clear records for project teams'],
  ['WORKER MARKETPLACE', 'Trade-focused worker profiles', 'Local construction vacancies', 'Direct applications to contractors', 'No worker registration fee'],
];

export default function FeaturesPage() {
  return <MotionPage>
    <section className="page-hero"><span className="eyebrow">PLATFORM / 02</span><h1>Built for the<br/><i>work on site.</i></h1><p>Simple daily tools for the people coordinating construction work and the people carrying it out.</p></section>
    <section className="capabilities section-light"><div className="section-meta"><span>ONE PLATFORM, PRACTICAL TOOLS</span><span>FOR CONTRACTORS & WORKERS</span></div>{capabilities.map(([title,...items],index)=><article key={title} data-motion="reveal"><span className="eyebrow">0{index+1} / {title}</span><ul>{items.map(x=><li key={x}>{x}<b>↗</b></li>)}</ul></article>)}</section>
    <section className="feature-detail" id="daily-workflow" aria-labelledby="feature-detail-title">
      <div className="feature-detail-copy" data-motion="reveal"><span className="eyebrow">A BETTER DAILY RECORD</span><h2 id="feature-detail-title">Less chasing.<br/><i>More useful context.</i></h2><p>Capture the information a project team needs while the site day is happening. Then give that record a clear path into the next decision.</p><a className="under-link" href="/signup">See SiteBridge in action <b>↗</b></a></div>
      <div className="feature-detail-board" data-motion="reveal" aria-label="Illustrative project log summary">
        <div className="detail-board-head"><span>SITE LOG / NORTH QUARTER</span><span>THURSDAY · 16:40</span></div>
        <div className="detail-board-title"><div><small>DAILY PROGRESS</small><strong>Block A / Level 04</strong></div><span>READY TO SHARE</span></div>
        <div className="detail-board-line"><span>WORK COMPLETED</span><b>Slab pour completed · grid C—F</b><i>RECORDED</i></div>
        <div className="detail-board-line"><span>CREW ATTENDANCE</span><b>38 of 42 workers checked in</b><i>UPDATED</i></div>
        <div className="detail-board-line"><span>MATERIALS</span><b>Concrete delivery · 18 m³</b><i>LOGGED</i></div>
        <div className="detail-board-foot"><span>3 ENTRIES · 1 PROJECT RECORD</span><b>PREVIEW REPORT ↗</b></div>
      </div>
    </section>
    <section className="feature-field-story" data-motion="reveal"><figure><img src="https://images.unsplash.com/photo-1768677903496-becc4be07258?auto=format&fit=crop&w=1800&q=85" alt="A construction worker checks reinforcement on an active building site" loading="lazy"/><figcaption><span>FIELD RECORD / REINFORCEMENT CHECK</span><a href="https://unsplash.com/photos/construction-worker-inspects-rebar-on-a-building-site-dSjrv4w1g1Q" target="_blank" rel="noreferrer">Photo: Toni Reed ↗</a></figcaption></figure><div><span className="eyebrow">DESIGNED FOR THE MOMENT WORK HAPPENS</span><h2>Useful in the field.<br/><i>Clear back at the desk.</i></h2><p>Daily progress, attendance, materials, and next steps belong in one consistent project record—ready for the people who need to act on them.</p></div></section>
    <section className="feature-audiences" id="worker-marketplace"><div className="section-meta"><span>ONE PLATFORM / DISTINCT NEEDS</span><span>BUILT AROUND THE ROLE</span></div>{[
      ['CONTRACTORS', 'Run the site with a clearer daily record.', 'Keep logs, attendance, materials, jobs, and report sharing close to the project.'],
      ['FIELD WORKERS', 'Make experience easier to find.', 'Build a trade profile, browse relevant openings, apply, and keep attendance information together.'],
      ['PROJECT LEADERS', 'See how work is moving across sites.', 'Use consistent updates to coordinate teams and review commitments without piecing together separate messages.'],
    ].map(([role,title,copy],i)=><article key={role} data-motion="reveal"><span>0{i+1} / {role}</span><div><h3>{title}</h3><p>{copy}</p></div><b aria-hidden="true">↗</b></article>)}</section>
    <HowItWorks />
    <section className="contact-band"><span>READY TO GET STARTED?</span><a href="/pricing">Compare plans. <b>↗</b></a></section>
  </MotionPage>;
}
