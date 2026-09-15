import React, { useState } from 'react';
import { 
  ArrowUpRight, 
  Layers, 
  ShieldCheck, 
  Terminal, 
  Users, 
  Award, 
  Compass, 
  Cpu, 
  Zap, 
  Globe2, 
  Sparkles,
  GitBranch,
  BriefcaseBusiness
} from 'lucide-react';
import TextReveal from '../components/TextReveal';
import MagneticButton from '../components/MagneticButton';
import DitherCanvas from '../components/DitherCanvas';

export default function AboutPage({ onNavigate }) {
  const [activePrinciple, setActivePrinciple] = useState(0);

  const principles = [
    {
      num: '01',
      title: 'Monolithic Simplicity, Distributed Power',
      description: 'Developers should write clean, unified code without worrying about cross-region routing tables, edge cold boots, or complex multi-cloud plumbing. The infrastructure should adapt to code, not vice-versa.'
    },
    {
      num: '02',
      title: 'Zero Compromise on Latency',
      description: 'Every millisecond of latency degrades human attention and compounding system throughput. We optimise every layer, from byte-level protocol serialization to kernel-bypass networking.'
    },
    {
      num: '03',
      title: 'Deterministic Consistency by Default',
      description: 'Eventual consistency shouldn’t mean eventual chaos. We implement mathematically proven CRDT algorithms ensuring global state reconciles deterministically without split-brain anomalies.'
    },
    {
      num: '04',
      title: 'Radical Observability & Transparency',
      description: 'No black boxes. Every request, edge cache hit, and cryptographic handshake is instrumented with sub-microsecond precision and exposed to telemetry APIs in real-time.'
    }
  ];

  const milestones = [
    {
      year: '2022',
      tag: 'ORIGIN',
      title: 'Protocol Inception & Core Kernel',
      detail: 'Architected the initial micro-WASM edge execution runtime with sub-millisecond cold start times in London and Frankfurt.'
    },
    {
      year: '2023',
      tag: 'EXPANSION',
      title: 'Global Mesh & Anycast Deployment',
      detail: 'Scaled our node footprint across 120+ PoPs worldwide and launched the deterministic state synchronization engine.'
    },
    {
      year: '2024',
      tag: 'ENTERPRISE',
      title: 'Quantum-Resistant Guard & SOC2',
      detail: 'Introduced Kyber-1024 post-quantum handshakes and attained SOC2 Type II and ISO 27001 compliance standards.'
    },
    {
      year: '2025',
      tag: 'AUTONOMY',
      title: 'Adaptive AI Edge Intelligence',
      detail: 'Rolled out autonomous traffic re-routing and self-healing distributed cluster rebalancing across 280+ cities.'
    },
    {
      year: '2026',
      tag: 'APEX',
      title: 'SiteBridge 4.0 Next-Gen Platform',
      detail: 'Full general availability of multi-cloud unified fabric with zero-config edge compute and instant team collaboration.'
    }
  ];

  const team = [
    {
      name: 'Dr. Elena Rostova',
      role: 'Chief Architect & Co-Founder',
      bio: 'Former distributed systems research lead at CERN and Oxford. Specialist in lock-free concurrency and CRDT structures.',
      location: 'London, UK'
    },
    {
      name: 'Marcus Vance',
      role: 'Head of Edge Infrastructure',
      bio: 'Pioneered low-latency BGP routing frameworks and kernel-bypass packet filtering systems for high-frequency trading platforms.',
      location: 'San Francisco, US'
    },
    {
      name: 'Kenji Takahashi',
      role: 'Principal Security Scientist',
      bio: 'Post-quantum cryptography contributor to NIST standards and author of high-throughput hardware enclave attestation models.',
      location: 'Tokyo, Japan'
    },
    {
      name: 'Siddharth Nair',
      role: 'VP of Developer Ecosystem',
      bio: 'Passionate about seamless DX, author of popular open-source tooling, and speaker on next-generation web architectures.',
      location: 'Berlin, Germany'
    }
  ];

  return (
    <div className="site-page page-about" style={{ paddingTop: 'var(--header-height)' }}>
      {/* 1. HERO SECTION */}
      <section style={{ padding: '80px 0 90px', background: '#FFFFFF', borderBottom: '1px solid var(--border-light)', position: 'relative' }}>
        <div className="container">
          <div style={{ maxWidth: '900px' }}>
            <div className="badge-amber" style={{ marginBottom: '16px' }}>
              <Compass size={13} />
              <span>THE SITEBRIDGE ETHOS</span>
            </div>

            <TextReveal
              as="h1"
              className="font-display"
              style={{
                fontSize: 'clamp(36px, 5.5vw, 76px)',
                fontWeight: 800,
                lineHeight: 1.05,
                letterSpacing: '-0.03em',
                marginBottom: '28px',
                textTransform: 'uppercase'
              }}
            >
              Built for the people
              who keep projects
              moving.
            </TextReveal>

            <p style={{ fontSize: 'clamp(18px, 1.8vw, 24px)', color: 'var(--text-secondary)', lineHeight: 1.5, maxWidth: '750px' }}>
              SiteBridge brings the everyday work of contractors into one considered place, clear enough to trust and simple enough to use every day.
            </p>
          </div>
        </div>
      </section>

      {/* 2. LIVE METRICS GRID */}
      <section style={{ padding: '70px 0', background: '#FAFAFA', borderBottom: '1px solid var(--border-light)' }}>
        <div className="container">
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '30px' }}>
            <div className="editorial-card" style={{ padding: '30px' }}>
              <div className="font-mono" style={{ fontSize: '11px', color: 'var(--text-muted)', marginBottom: '8px' }}>
                GLOBAL FOOTPRINT
              </div>
              <div className="font-mono" style={{ fontSize: '36px', fontWeight: 800, color: '#0D0D0D' }}>
                284<span style={{ color: 'var(--amber-primary)' }}>+</span>
              </div>
              <p style={{ fontSize: '13px', color: 'var(--text-secondary)', marginTop: '6px' }}>
                Edge points of presence operating with sub-millisecond local network proximity.
              </p>
            </div>

            <div className="editorial-card" style={{ padding: '30px' }}>
              <div className="font-mono" style={{ fontSize: '11px', color: 'var(--text-muted)', marginBottom: '8px' }}>
                DAILY INVOCATIONS
              </div>
              <div className="font-mono" style={{ fontSize: '36px', fontWeight: 800, color: '#0D0D0D' }}>
                4.2<span style={{ color: 'var(--amber-primary)' }}>B</span>
              </div>
              <p style={{ fontSize: '13px', color: 'var(--text-secondary)', marginTop: '6px' }}>
                Stateless and stateful edge micro-routines executed with 99.994% availability.
              </p>
            </div>

            <div className="editorial-card" style={{ padding: '30px' }}>
              <div className="font-mono" style={{ fontSize: '11px', color: 'var(--text-muted)', marginBottom: '8px' }}>
                MEDIAN COLD START
              </div>
              <div className="font-mono" style={{ fontSize: '36px', fontWeight: 800, color: '#0D0D0D' }}>
                0.18<span style={{ color: 'var(--amber-primary)' }}>ms</span>
              </div>
              <p style={{ fontSize: '13px', color: 'var(--text-secondary)', marginTop: '6px' }}>
                Instant runtime bootstrap utilizing pre-warmed snapshot memory isolation.
              </p>
            </div>

            <div className="editorial-card" style={{ padding: '30px' }}>
              <div className="font-mono" style={{ fontSize: '11px', color: 'var(--text-muted)', marginBottom: '8px' }}>
                CLIENT CONCURRENCY
              </div>
              <div className="font-mono" style={{ fontSize: '36px', fontWeight: 800, color: '#0D0D0D' }}>
                100<span style={{ color: 'var(--amber-primary)' }}>%</span>
              </div>
              <p style={{ fontSize: '13px', color: 'var(--text-secondary)', marginTop: '6px' }}>
                Lock-free CRDT data consistency maintained across asynchronous networks.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 3. CORE ENGINEERING PRINCIPLES */}
      <section style={{ padding: '100px 0', background: '#FFFFFF' }}>
        <div className="container">
          <div style={{ maxWidth: '700px', marginBottom: '60px' }}>
            <div className="badge-amber" style={{ marginBottom: '14px' }}>
              <Cpu size={13} />
              <span>OUR ARCHITECTURAL FOUNDATION</span>
            </div>
            <h2 className="font-display" style={{ fontSize: 'clamp(30px, 4vw, 50px)', fontWeight: 800, letterSpacing: '-0.025em' }}>
              Principles governing every line of code we ship.
            </h2>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '24px' }}>
            {principles.map((p, idx) => (
              <div
                key={idx}
                onClick={() => setActivePrinciple(idx)}
                style={{
                  background: activePrinciple === idx ? '#0D0D0D' : '#FAFAFA',
                  color: activePrinciple === idx ? '#FFFFFF' : '#0D0D0D',
                  border: activePrinciple === idx ? '2px solid var(--amber-primary)' : '1px solid var(--border-light)',
                  padding: '36px',
                  cursor: 'pointer',
                  transition: 'all 0.3s cubic-bezier(0.16, 1, 0.3, 1)'
                }}
                data-cursor="pointer"
              >
                <div
                  className="font-mono"
                  style={{
                    fontSize: '18px',
                    fontWeight: 700,
                    color: activePrinciple === idx ? 'var(--amber-primary)' : 'var(--text-muted)',
                    marginBottom: '16px'
                  }}
                >
                  Principle {p.num}
                </div>
                <h3 className="font-display" style={{ fontSize: '20px', fontWeight: 700, marginBottom: '12px' }}>
                  {p.title}
                </h3>
                <p style={{ fontSize: '14px', lineHeight: 1.6, color: activePrinciple === idx ? '#A1A1AA' : 'var(--text-secondary)' }}>
                  {p.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 4. TIMELINE / MILESTONES (Codapress Style Editorial Stream) */}
      <section style={{ padding: '100px 0', background: '#FAFAFA', borderTop: '1px solid var(--border-light)', borderBottom: '1px solid var(--border-light)' }}>
        <div className="container">
          <div style={{ maxWidth: '700px', marginBottom: '60px' }}>
            <div className="badge-amber" style={{ marginBottom: '14px' }}>
              <GitBranch size={13} />
              <span>EVOLUTION ROADMAP</span>
            </div>
            <h2 className="font-display" style={{ fontSize: 'clamp(30px, 4vw, 50px)', fontWeight: 800, letterSpacing: '-0.025em' }}>
              From theoretical whitepaper to global edge reality.
            </h2>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
            {milestones.map((item, idx) => (
              <div
                key={idx}
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
                  gap: '24px',
                  background: '#FFFFFF',
                  border: '1px solid var(--border-light)',
                  padding: '28px 36px',
                  alignItems: 'center',
                  transition: 'border-color 0.2s ease'
                }}
                onMouseEnter={(e) => (e.currentTarget.style.borderColor = 'var(--amber-primary)')}
                onMouseLeave={(e) => (e.currentTarget.style.borderColor = 'var(--border-light)')}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
                  <span className="font-mono" style={{ fontSize: '28px', fontWeight: 800, color: '#0D0D0D' }}>
                    {item.year}
                  </span>
                  <span
                    className="font-mono"
                    style={{
                      fontSize: '11px',
                      padding: '3px 8px',
                      background: 'var(--amber-light)',
                      color: 'var(--amber-dark)',
                      border: '1px solid var(--amber-border)'
                    }}
                  >
                    {item.tag}
                  </span>
                </div>

                <div>
                  <h4 className="font-display" style={{ fontSize: '18px', fontWeight: 700, marginBottom: '4px' }}>
                    {item.title}
                  </h4>
                  <p style={{ fontSize: '14px', color: 'var(--text-secondary)' }}>
                    {item.detail}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 5. LEADERSHIP & CORE SCIENTISTS */}
      <section style={{ padding: '100px 0', background: '#FFFFFF' }}>
        <div className="container">
          <div style={{ maxWidth: '700px', marginBottom: '60px' }}>
            <div className="badge-amber" style={{ marginBottom: '14px' }}>
              <Users size={13} />
              <span>CORE ARCHITECTS</span>
            </div>
            <h2 className="font-display" style={{ fontSize: 'clamp(30px, 4vw, 50px)', fontWeight: 800, letterSpacing: '-0.025em' }}>
              Engineered by distributed systems specialists.
            </h2>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '30px' }}>
            {team.map((member, idx) => (
              <div key={idx} className="editorial-card" data-cursor="pointer" data-cursor-text="TEAM">
                <div
                  style={{
                    width: '54px',
                    height: '54px',
                    background: '#0D0D0D',
                    color: 'var(--amber-primary)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    marginBottom: '20px',
                    fontFamily: 'var(--font-mono)',
                    fontSize: '18px',
                    fontWeight: 700
                  }}
                >
                  {member.name.charAt(0)}
                </div>

                <div className="font-mono" style={{ fontSize: '11px', color: 'var(--amber-dark)', textTransform: 'uppercase', marginBottom: '4px' }}>
                  {member.role}
                </div>

                <h3 className="font-display" style={{ fontSize: '20px', fontWeight: 700, marginBottom: '8px' }}>
                  {member.name}
                </h3>

                <p style={{ fontSize: '13px', color: 'var(--text-secondary)', lineHeight: 1.5, marginBottom: '20px' }}>
                  {member.bio}
                </p>

                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderTop: '1px solid var(--border-light)', paddingTop: '14px' }}>
                  <span className="font-mono" style={{ fontSize: '11px', color: 'var(--text-muted)' }}>
                    📍 {member.location}
                  </span>
                  <div style={{ display: 'flex', gap: '10px' }}>
                    <GitBranch size={16} color="#71717A" />
                    <BriefcaseBusiness size={16} color="#71717A" />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 6. THE WAY WE WORK */}
      <section className="about-belief-section">
        <div className="container">
          <div className="about-belief-intro">
            <span>How we think</span>
            <h2 className="font-display">Good tools make the next move feel obvious.</h2>
            <p>We believe the best systems stay out of the way. They hold the details, create calm in the busy parts, and give people room to do their best work.</p>
          </div>
          <div className="about-belief-list">
            <article>
              <span>01</span>
              <h3 className="font-display">Keep it human</h3>
              <p>Every detail should feel clear to the person using it, not just the person who designed it.</p>
            </article>
            <article>
              <span>02</span>
              <h3 className="font-display">Make space for focus</h3>
              <p>Less chasing, less repetition, and more time spent doing the work that matters.</p>
            </article>
            <article>
              <span>03</span>
              <h3 className="font-display">Let progress show</h3>
              <p>When everyone can see what is moving, collaboration becomes a little more effortless.</p>
            </article>
          </div>
        </div>
      </section>

      <section className="about-offer-section">
        <div className="container about-offer-layout">
          <div>
            <span>Built around real projects</span>
            <h2 className="font-display">Less administration. More room for the work itself.</h2>
          </div>
          <div className="about-offer-copy">
            <p>SiteBridge is being shaped around the moments that usually get scattered: logging the day, preparing a report, keeping a client informed, finding the next job, and seeing where payment stands.</p>
            <button onClick={() => onNavigate('features')} className="about-offer-link">Explore what is coming <span>↘</span></button>
          </div>
        </div>
      </section>

      {/* 7. CALL TO ACTION */}
      <section style={{ padding: '80px 0', background: '#0D0D0D', color: '#FFFFFF', textAlign: 'center' }}>
        <div className="container">
          <h2 className="font-display" style={{ fontSize: 'clamp(28px, 4vw, 48px)', fontWeight: 800, marginBottom: '20px' }}>
            Join the distributed engineering revolution.
          </h2>
          <p style={{ color: '#A1A1AA', maxWidth: '600px', margin: '0 auto 36px', fontSize: '16px' }}>
            Deploy your first global mesh service or talk directly to our architecture team.
          </p>
          <div style={{ display: 'flex', justifyContent: 'center', gap: '16px', flexWrap: 'wrap' }}>
            <MagneticButton variant="amber" onClick={() => onNavigate('signup')} cursorText="JOIN">
              Create Workspace
            </MagneticButton>
            <MagneticButton variant="outline" onClick={() => onNavigate('contact')} cursorText="CONTACT" style={{ color: '#FFFFFF', borderColor: '#3F3F46' }}>
              Connect with Engineering
            </MagneticButton>
          </div>
        </div>
      </section>
    </div>
  );
}
