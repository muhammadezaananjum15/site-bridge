import { MotionPage } from '../../components/motion-page';

export default function AboutPage() {
  return <MotionPage>
    <section className="page-hero"><span className="eyebrow">ABOUT SITEBRIDGE / 01</span><h1>One bridge.<br/><i>Better work.</i></h1><p>SiteBridge helps contractors manage the details of a project and helps skilled workers find their next opportunity.</p></section>
    <section className="about-photo-essay" data-motion="reveal">
      <figure><img src="https://images.unsplash.com/photo-1768677903496-becc4be07258?auto=format&fit=crop&w=2200&q=85" alt="A construction worker checking the steel reinforcement before the next stage of work" loading="lazy"/><figcaption><span>ON SITE / BEFORE THE NEXT POUR</span><a href="https://unsplash.com/photos/construction-worker-inspects-rebar-on-a-building-site-dSjrv4w1g1Q" target="_blank" rel="noreferrer">Photo: Toni Reed ↗</a></figcaption></figure>
      <p>Software should respect the <i>work that happens before the screen.</i></p>
    </section>
    <section className="editorial section-light"><div className="section-meta"><span>WHY WE’RE BUILDING THIS</span><span>FOR CONSTRUCTION TEAMS</span></div><div className="editorial-grid"><h2>Bring the site and the <i>office closer.</i></h2><div><p className="lead">Good site work depends on clear information moving between people.</p><p>Daily updates often live in notebooks, phone messages, and scattered spreadsheets. SiteBridge gives contractors a consistent way to record what happened, keep track of people and materials, and share a report with the wider team.</p><p>The platform also gives skilled workers a place to present their experience and find jobs that match their trade. The goal is straightforward: make useful information easier to keep and better work easier to find.</p><a className="under-link" href="/signup">Get started with SiteBridge <b>↗</b></a></div></div></section>
    <section className="about-rhythm" aria-labelledby="about-rhythm-title">
      <div className="section-meta"><span>FROM THE FIRST SHIFT TO HANDOVER</span><span>THE SITEBRIDGE APPROACH</span></div>
      <div className="about-rhythm-heading"><h2 id="about-rhythm-title">Built around the<br/><i>working day.</i></h2><p>A project is a chain of small decisions. SiteBridge helps teams keep the useful context connected as work moves from the site to the office and back.</p></div>
      <div className="about-stages">
        {[
          ['01', 'Prepare', 'Set out the work ahead, identify the next milestone, and give every team a shared starting point.'],
          ['02', 'Capture', 'Make daily progress, attendance, and material updates part of the project record.'],
          ['03', 'Coordinate', 'Share clear reports and keep job openings visible to the workers who can fill them.'],
          ['04', 'Carry forward', 'Keep open actions and current documents ready for the next briefing and handoff.'],
        ].map(([n, title, copy]) => <article className="about-stage" key={n} data-motion="reveal"><span>{n}</span><h3>{title}</h3><p>{copy}</p><i aria-hidden="true"/></article>)}
      </div>
    </section>
    <section className="values"><div className="section-meta"><span>WHAT GUIDES THE PRODUCT</span><span>THREE PRINCIPLES</span></div>{[['01','Make the daily work easier','A useful tool should save time on the tasks teams already do.'],['02','Keep records clear','Shared updates help the site team and project office stay aligned.'],['03','Connect people fairly','Workers deserve a clear way to show their skills and find openings.']].map(x=><article key={x[0]}><span>{x[0]}</span><h2>{x[1]}</h2><p>{x[2]}</p></article>)}</section>
    <section className="about-commitment"><span className="eyebrow">A PRACTICAL PROMISE</span><p>Useful on a busy site.<br/>Clear in the project office.<br/><i>Fair to the people doing the work.</i></p><a href="/features">See how the platform works <b>↗</b></a></section>
    <section className="contact-band"><span>BUILDING A PROJECT TEAM?</span><a href="/signup">Let’s make the work clearer. <b>↗</b></a></section>
  </MotionPage>;
}
