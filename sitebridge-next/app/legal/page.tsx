import { MotionPage } from '../../components/motion-page';

export default function LegalPage() {
  return <MotionPage>
    <section className="page-hero"><span className="eyebrow">POLICIES / 04</span><h1>Privacy &<br/><i>disclaimer.</i></h1><p>How SiteBridge handles account information and how to read the material on this site.</p></section>
    <section className="legal section-light">
      <article><span className="eyebrow">01 — PRIVACY POLICY</span><h2>Your account information.</h2><p>When you register or sign in, your account details are sent to the authentication service configured for this SiteBridge deployment. Registration may include your name, email address, and selected workspace role. Passwords are handled by the configured authentication provider. Session tokens are stored in a secure, httpOnly cookie by the Next.js application.</p><p>Workspace entries you submit are sent to the connected SiteBridge backend. The backend and hosting provider determine how account and workspace data are retained and protected. Do not submit identity documents, financial information, or other sensitive details unless your organization has provided an approved process.</p><p>This website does not include analytics or advertising scripts. Hosting providers may process basic technical request information to deliver and protect the service.</p><p>For questions about information submitted to your organization’s SiteBridge service, contact its administrator.</p></article>
      <article><span className="eyebrow">02 — DISCLAIMER</span><h2>Use the right context.</h2><p>SiteBridge product descriptions explain intended workflows and are not a guarantee of service availability or project results. Features may depend on the plan and backend configuration available to your organization.</p><p>Job information and worker profiles should be reviewed directly by contractors and workers before making hiring, wage, or worksite decisions. SiteBridge does not replace applicable contracts, safety procedures, or professional judgment.</p><p>Links to external websites are provided for convenience. Their content and privacy practices are managed by their respective operators.</p></article>
      <small>LAST UPDATED — NOVEMBER 2026</small>
    </section>
  </MotionPage>;
}
