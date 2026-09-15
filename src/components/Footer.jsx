import React, { useState } from 'react';
import { ArrowUpRight, ArrowUp, CheckCircle2 } from 'lucide-react';

export default function Footer({ onNavigate }) {
  const [email, setEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);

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
    ['Explore', [['Home', 'home'], ['Features', 'features'], ['Pricing', 'pricing']]],
    ['Company', [['About', 'about'], ['Contact', 'contact'], ['Disclaimer', 'disclaimer']]],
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
              Start a workspace <ArrowUpRight size={20} />
            </button>
            <button onClick={() => onNavigate('contact')} className="footer-text-link" data-cursor="pointer">Talk to our team</button>
          </div>
        </section>

        <section className="footer-directory">
          <div className="footer-brand-block">
            <button className="footer-wordmark font-display" onClick={() => onNavigate('home')} data-cursor="pointer">
              SITE<span>BRIDGE</span>
            </button>
            <p>Infrastructure for digital experiences that want to move at the speed of imagination.</p>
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
            <p>Stay in the loop</p>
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
                {subscribed ? <CheckCircle2 size={19} /> : <ArrowUpRight size={19} />}
              </button>
            </form>
            <span>{subscribed ? 'You’re on the list.' : 'Occasional notes. No noise.'}</span>
          </div>
        </section>

        <div className="footer-bottom">
          <span>© {new Date().getFullYear()} SiteBridge</span>
          <span>Made for the next era of the web</span>
          <button onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })} data-cursor="pointer">
            Top <ArrowUp size={14} />
          </button>
        </div>
      </div>
    </footer>
  );
}
