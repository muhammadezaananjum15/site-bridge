import React from 'react';
import { ArrowRight, Eye, FileText, LockKeyhole, MessageCircle, UserCheck } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import BuildingPhases from '../components/BuildingPhases';

const sections = [
  {
    icon: FileText,
    title: 'What we collect',
    body: 'We collect the information needed to create and operate an account, such as your name, phone number, email address, company or worker profile details, project logs, job listings, and the files you choose to attach.'
  },
  {
    icon: MessageCircle,
    title: 'WhatsApp and voice updates',
    body: 'When you choose to share a report through WhatsApp or use voice input, the information you select is used only to prepare your log, PDF, or message. Please make sure you have permission before sharing client, worker, or site information.'
  },
  {
    icon: LockKeyhole,
    title: 'How we use information',
    body: 'We use your information to provide the workspace, prepare logs and PDF reports, help contractors and labourers connect, support your account, and keep the platform reliable and secure.'
  },
  {
    icon: UserCheck,
    title: 'Your choices and control',
    body: 'You can review and update your profile, manage what you share in a job listing, and request access to or deletion of your account information by contacting our support team. Some records may need to remain available where required for an active project or legal obligation.'
  }
];

export default function PrivacyPage({ onNavigate }) {
  const { isRTL } = useLanguage();

  return (
    <div style={{ paddingTop: 'var(--header-height)' }}>
      <section style={{ background: '#0D0D0D', color: '#FFFFFF', padding: 'clamp(76px, 10vw, 126px) 0' }}>
        <div className="container" style={{ maxWidth: '980px', textAlign: isRTL ? 'right' : 'left' }}>
          <span className="font-mono" style={{ color: 'var(--amber-primary)', fontSize: '11px', fontWeight: 800, letterSpacing: '.13em' }}>// PRIVACY POLICY</span>
          <h1 className="font-display" style={{ fontSize: 'clamp(38px, 6vw, 68px)', lineHeight: 1.05, letterSpacing: '-.04em', margin: '18px 0 22px', fontWeight: 800 }}>Your site data should work for you—not disappear into the noise.</h1>
          <p style={{ maxWidth: '700px', color: '#B5B5B8', fontSize: '18px', lineHeight: 1.7 }}>This policy explains how SiteBridge handles the information you provide when creating site logs, generating reports, using voice input, and connecting through the labour marketplace.</p>
          <p className="font-mono" style={{ color: '#88888E', fontSize: '11px', marginTop: '28px', letterSpacing: '.06em' }}>LAST UPDATED: SEPTEMBER 29, 2026</p>
        </div>
      </section>

      <section style={{ background: '#141414', padding: '0 0 18px' }}><div className="container"><BuildingPhases dark compact label="YOU CONTROL THE UPDATE / THE RECORD STAYS CLEAR / SHARE WITH CONFIDENCE" /></div></section>

      <section style={{ padding: 'clamp(56px, 8vw, 100px) 0', background: '#FAFAFA' }}>
        <div className="container" style={{ maxWidth: '980px' }}>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(230px, 1fr))', gap: '16px', marginBottom: '60px' }}>
            {sections.map(({ icon: Icon, title, body }) => (
              <article key={title} style={{ background: '#FFFFFF', border: '1px solid var(--border-light)', borderRadius: 'var(--radius-md)', padding: '28px', textAlign: isRTL ? 'right' : 'left' }}>
                <Icon size={22} style={{ color: 'var(--amber-dark)', marginBottom: '24px' }} />
                <h2 className="font-display" style={{ fontSize: '20px', marginBottom: '10px', fontWeight: 800 }}>{title}</h2>
                <p style={{ color: 'var(--text-secondary)', fontSize: '14px', lineHeight: 1.75 }}>{body}</p>
              </article>
            ))}
          </div>

          <div style={{ maxWidth: '760px', textAlign: isRTL ? 'right' : 'left' }}>
            <span className="font-mono" style={{ color: 'var(--amber-dark)', fontSize: '11px', fontWeight: 800, letterSpacing: '.12em' }}>// THE DETAILS</span>
            <h2 className="font-display" style={{ fontSize: 'clamp(28px, 4vw, 44px)', letterSpacing: '-.03em', margin: '12px 0 28px', fontWeight: 800 }}>Clear boundaries for a field-first platform.</h2>
            <div style={{ display: 'grid', gap: '0', borderTop: '1px solid var(--border-light)' }}>
              {[
                ['Sharing and visibility', 'Contractors control who can see their project records. Job listings are visible to people using the marketplace, while contact information and attachments should only be shared when you decide to do so.'],
                ['Service providers', 'We may use trusted providers to host the platform, deliver messages you request, and help us operate SiteBridge. They may access information only as needed to provide those services.'],
                ['Security', 'We use reasonable technical and organizational measures to protect information. No online service can promise absolute security, so please use strong account credentials and keep your device secure.'],
                ['Changes to this policy', 'If this policy changes, we will update this page and revise the date above. Continuing to use SiteBridge after a change means you accept the updated policy.']
              ].map(([title, body]) => <div key={title} style={{ padding: '25px 0', borderBottom: '1px solid var(--border-light)' }}><h3 className="font-display" style={{ fontWeight: 800, fontSize: '19px', marginBottom: '8px' }}>{title}</h3><p style={{ color: 'var(--text-secondary)', lineHeight: 1.75, fontSize: '15px' }}>{body}</p></div>)}
            </div>
          </div>
        </div>
      </section>

      <section style={{ padding: '72px 0', background: '#FFF8E7', borderTop: '1px solid var(--amber-border)' }}>
        <div className="container" style={{ maxWidth: '980px', display: 'flex', justifyContent: 'space-between', gap: '28px', alignItems: 'center', flexWrap: 'wrap', textAlign: isRTL ? 'right' : 'left' }}>
          <div><Eye size={23} style={{ color: 'var(--amber-dark)', marginBottom: '12px' }} /><h2 className="font-display" style={{ fontSize: '27px', fontWeight: 800, marginBottom: '7px' }}>Questions about your data?</h2><p style={{ color: 'var(--text-secondary)' }}>Our team can help you understand your account and privacy choices.</p></div>
          <button onClick={() => onNavigate('contact')} className="btn-primary" style={{ padding: '14px 20px', display: 'inline-flex', gap: '8px', alignItems: 'center' }}>Contact support <ArrowRight size={17} /></button>
        </div>
      </section>
    </div>
  );
}
