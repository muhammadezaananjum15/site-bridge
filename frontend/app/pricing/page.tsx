'use client';

import { useState } from 'react';
import Link from 'next/link';
import { MotionPage } from '../../components/motion-page';

const plans = [
  {
    name: 'Worker', audience: 'FOR SKILLED & GENERAL WORKERS',
    monthly: 'Free', annual: 'Free', period: 'forever',
    intro: 'Build a trade profile and look for relevant site work.',
    features: ['Worker profile & trade experience', 'Job search and applications', 'Direct contractor contact'],
    cta: 'Create a worker profile', href: '/signup',
  },
  {
    name: 'Contractor Pro', audience: 'FOR CONTRACTORS & BUILDERS',
    monthly: 'PKR 7,500', annual: 'PKR 5,900', period: '/ month',
    intro: 'Daily site management and reporting for active project teams.',
    features: ['Daily, monthly & yearly site logs', 'Branded PDF reports', 'WhatsApp report sharing', 'Manpower & material tracking', 'Labour job postings'],
    cta: 'Start a contractor account', href: '/signup',
  },
  {
    name: 'Enterprise Fleet', audience: 'FOR MULTI-SITE TEAMS',
    monthly: 'PKR 19,900', annual: 'PKR 15,900', period: '/ month',
    intro: 'A broader view for teams coordinating multiple active sites.',
    features: ['Multiple active construction sites', 'Team roles and sub-accounts', 'Custom report templates', 'Priority support'],
    cta: 'Get enterprise access', href: '/signup',
  },
];

export default function PricingPage() {
  const [annual, setAnnual] = useState(true);
  return <MotionPage>
    <section className="page-hero"><span className="eyebrow">PLANS / 03</span><h1>Plans for the<br/><i>whole site.</i></h1><p>Free access for workers. Straightforward options for contractors and growing project teams.</p></section>
    <section className="offers section-light"><div className="section-meta"><span>CHOOSE A WAY TO WORK</span><span>WORKERS ALWAYS FREE</span></div>
      <div className="billing-toggle" role="group" aria-label="Billing frequency"><button type="button" aria-pressed={!annual} onClick={()=>setAnnual(false)}>Monthly</button><button type="button" aria-pressed={annual} onClick={()=>setAnnual(true)}>Annual <span>Save up to 20%</span></button></div>
      {plans.map((plan,index)=><article key={plan.name}><span>0{index+1}</span><div><span className="eyebrow">{plan.audience}</span><h2>{plan.name}</h2><p>{plan.intro}</p><ul>{plan.features.map(item=><li key={item}>{item}</li>)}</ul></div><div className="plan-price"><strong>{annual?plan.annual:plan.monthly}</strong><small>{plan.period}</small><Link href={plan.href}>{plan.cta} ↗</Link></div></article>)}
      <p className="pricing-footnote">Prices are shown in PKR. Annual prices are monthly equivalents billed annually.</p>
    </section>
    <section className="pricing-guidance">
      <div data-motion="reveal"><span className="eyebrow">A PLAN THAT FITS THE WORK</span><h2>Start with the<br/><i>team you have.</i></h2><p>Choose a workspace for an individual worker, an active contractor, or a team coordinating several sites. You can discuss the right setup before committing.</p></div>
      <div className="pricing-faq">
        {[
          ['Can workers use SiteBridge for free?', 'The worker plan is intended for individual trade profiles and job discovery. Confirm availability and any regional limits with the SiteBridge team.'],
          ['What does annual billing mean?', 'Annual amounts are shown as monthly equivalents and billed for the year. Confirm the total, taxes, and renewal terms with the team before purchase.'],
          ['Can an organization manage more than one site?', 'The multi-site plan is designed for teams coordinating several active projects. The exact roles, limits, and onboarding are confirmed for each organization.'],
        ].map(([question,answer])=><details key={question} data-motion="reveal"><summary>{question}<b>＋</b></summary><p>{answer}</p></details>)}
      </div>
    </section>
  </MotionPage>;
}
