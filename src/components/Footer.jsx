import React, { useState } from 'react';
import { ArrowUpRight, ArrowUp, CheckCircle2 } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';

export default function Footer({ onNavigate }) {
  const [email, setEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);
  const { t, isRTL } = useLanguage();

  const handleSubscribe = (event) => {
    event.preventDefault();
    if (!email) return;
    setSubscribed(true);
    setTimeout(() => {
      setEmail('');
      setSubscribed(false);
    }, 4000);
  };

  const links = [
    [t('nav_explore', 'Explore'), [[t('nav_home', 'Home'), 'home'], [t('nav_features', 'Features'), 'features'], [t('nav_pricing', 'Pricing'), 'pricing']]],
    [t('nav_company', 'Company'), [[t('nav_about', 'About'), 'about'], [t('nav_contact', 'Contact'), 'contact'], [t('nav_disclaimer', 'Disclaimer'), 'disclaimer']]],
  ];

  return (
    <footer className="site-footer">
      <div className="footer-ticker" aria-hidden="true">
        <div className="footer-ticker-track">
          <span>MAKE THE NEXT MOVE</span><i>✦</i><span>MAKE THE NEXT MOVE</span><i>✦</i><span>MAKE THE NEXT MOVE</span><i>✦</i><span>MAKE THE NEXT MOVE</span><i>✦</i>
        </div>
      </div>

      <div className="site-footer-inner">
        <section className="footer-invitation">
          <p>SiteBridge / 2026</p>
          <h2 className="font-display">Let’s make the web feel <em>effortless.</em></h2>
          <div className="footer-invitation-actions">
            <button onClick={() => onNavigate('signup')} className="footer-arrow-link" data-cursor="pointer">
              {t('btn_start', 'Start a workspace')} <ArrowUpRight size={20} className={isRTL ? 'icon-flip-rtl' : ''} />
            </button>
            <button onClick={() => onNavigate('contact')} className="footer-text-link" data-cursor="pointer">
              {t('btn_contact_sales', 'Talk to our team')}
            </button>
          </div>
        </section>

        <section className="footer-directory">
          <div className="footer-brand-block">
            <button className="footer-wordmark font-display" onClick={() => onNavigate('home')} data-cursor="pointer">
              SITE<span>BRIDGE</span>
            </button>
            <p>{t('footer_tagline', 'Infrastructure for digital experiences that want to move at the speed of imagination.')}</p>
          </div>

          {links.map(([label, items]) => (
            <div className="footer-link-group" key={label}>
              <p>{label}</p>
              {items.map(([itemLabel, page]) => (
                <button key={page} onClick={() => onNavigate(page)} data-cursor="pointer">{itemLabel}</button>
              ))}
            </div>
          ))}

          <div className="footer-signup">
            <p>{t('footer_newsletter_title', 'Stay in the loop')}</p>
            <form onSubmit={handleSubscribe}>
              <input
                type="email"
                aria-label="Email address"
                placeholder="Your email"
                value={email}
                required
                onChange={(event) => setEmail(event.target.value)}
              />
              <button type="submit" aria-label="Subscribe" data-cursor="pointer">
                {subscribed ? <CheckCircle2 size={19} /> : <ArrowUpRight size={19} className={isRTL ? 'icon-flip-rtl' : ''} />}
              </button>
            </form>
            <span>{subscribed ? 'You’re on the list.' : t('footer_newsletter_hint', 'Occasional notes. No noise.')}</span>
          </div>
        </section>

        <div className="footer-bottom">
          <span>© {new Date().getFullYear()} SiteBridge</span>
          <span>{t('footer_copyright', 'Made for the next era of the web')}</span>
          <button onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })} data-cursor="pointer">
            Top <ArrowUp size={14} />
          </button>
        </div>
      </div>
    </footer>
  );
}
