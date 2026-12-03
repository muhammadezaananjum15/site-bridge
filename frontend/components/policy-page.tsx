import { Head } from './Bits';
import Legal from './Legal';

const sections = [
  ['Account and session information', 'When you register or sign in, your account details are sent to the authentication service configured for this SiteBridge deployment. Registration may include your name, email address, and selected workspace role. Passwords are handled by the configured authentication provider. Session tokens are stored in a secure, httpOnly cookie by the Next.js application.'],
  ['Workspace information', 'Workspace entries you submit are sent to the connected SiteBridge backend. The backend and hosting provider determine how account and workspace data are retained and protected. Do not submit identity documents, financial information, or other sensitive details unless your organization has provided an approved process.'],
  ['Website use and external links', 'This website does not include analytics or advertising scripts. Hosting providers may process basic technical request information to deliver and protect the service. SiteBridge product descriptions explain intended workflows and do not guarantee service availability or project results. Features may depend on the plan and backend configuration available to your organization. Links to external websites are managed by their respective operators.'],
  ['Contact', 'For questions about information submitted to your organization’s SiteBridge service, contact its administrator. Job information and worker profiles should be reviewed directly before making hiring, wage, or worksite decisions. SiteBridge does not replace applicable contracts, safety procedures, or professional judgment.'],
];

export function PolicyPage() {
  return <>
    <Head h="Privacy & disclaimer." p="How SiteBridge handles account information and how to read the material on this site. Last updated 3 December 2026." />
    <Legal S={sections} />
  </>;
}
