import React, { useState } from 'react';
import { 
  Zap, 
  Database, 
  ShieldCheck, 
  Activity, 
  Terminal, 
  Cpu, 
  Globe2, 
  Layers, 
  Check, 
  ArrowRight, 
  Sliders, 
  Sparkles,
  Lock,
  RefreshCw,
  Gauge
} from 'lucide-react';
import TextReveal from '../components/TextReveal';
import MagneticButton from '../components/MagneticButton';

export default function FeaturesPage({ onNavigate }) {
  const [activeCategory, setActiveCategory] = useState('compute');
  
  // Interactive Playground states
  const [nodeCount, setNodeCount] = useState(140);
  const [cacheTTL, setCacheTTL] = useState(3600);
  const [cryptoLevel, setCryptoLevel] = useState('Kyber-1024');

  const categories = [
    { id: 'compute', label: 'Edge Compute', icon: <Zap size={16} /> },
    { id: 'state', label: 'Global State Sync', icon: <Database size={16} /> },
    { id: 'security', label: 'Zero-Trust Crypto', icon: <ShieldCheck size={16} /> },
    { id: 'observability', label: 'Deep Telemetry', icon: <Activity size={16} /> },
    { id: 'dx', label: 'Developer Engine & CLI', icon: <Terminal size={16} /> }
  ];

  const featureDeepDives = {
    compute: [
      {
        title: 'Micro-WASM Edge Runtime',
        desc: 'Sub-millisecond cold start times powered by pre-warmed snapshot memory isolation and zero runtime bloat.',
        specs: ['0.18ms boot time', 'Wasm / JS / Rust', 'Memory pooling up to 2GB']
      },
      {
        title: 'Anycast Geo-Steering',
        desc: 'Autonomous BGP routing engine that shifts incoming traffic seamlessly around network degradation and fiber cuts.',
        specs: ['BGP Path Optimization', 'Zero dropped packets', 'Sub-millisecond rerouting']
      },
      {
        title: 'Elastic Concurrency Fabric',
        desc: 'Burst automatically to over 500,000 req/sec without pre-provisioning capacity or manual auto-scaler alarms.',
        specs: ['Instant elasticity', 'Zero over-provisioning', 'Real-time billing meter']
      }
    ],
    state: [
      {
        title: 'Deterministic CRDT Mesh',
        desc: 'Mathematical conflict resolution guarantees that distributed writes converge deterministically without centralized database locking.',
        specs: ['Lock-free concurrency', 'Multi-leader replication', 'Causal consistency']
      },
      {
        title: 'Predictive Neural Cache',
        desc: 'Local edge cache pre-warms resources dynamically based on historical traffic vectors and user intent prediction.',
        specs: ['99.4% cache hit ratio', 'Zero-latency invalidation', 'Stale-while-revalidate']
      },
      {
        title: 'Zero-Downtime Schema Evolutions',
        desc: 'Migrate active state data structures across hundreds of live nodes with forward and backward compatibility validation.',
        specs: ['Dual-write validation', 'Instant rollbacks', 'Automated data diffing']
      }
    ],
    security: [
      {
        title: 'Kyber-1024 Post-Quantum Handshakes',
        desc: 'Protects critical communication channels from "harvest now, decrypt later" quantum attacks using NIST FIPS 203 standards.',
        specs: ['FIPS 203 compliant', 'Hardware HSM acceleration', 'Automated ephemeral rotation']
      },
      {
        title: 'Autonomous Layer 7 Shield',
        desc: 'Machine-learning anomaly detection mitigates sophisticated volumetric DDoS, API scrapers, and credential stuffing.',
        specs: ['Layer 3/4/7 protection', 'Zero false positives', 'Real-time attack telemetry']
      },
      {
        title: 'Zero-Knowledge Identity Attestation',
        desc: 'Verify user authorization tokens and scopes at the edge without querying centralized authentication backends.',
        specs: ['Ed25519 token validation', 'Sub-microsecond auth', 'Granular RBAC policies']
      }
    ],
    observability: [
      {
        title: 'Nanosecond Distributed Tracing',
        desc: 'Track request lifecycle down to individual bytecode instructions across the entire edge mesh in real-time.',
        specs: ['OpenTelemetry native', 'Zero overhead sampling', 'Waterfall trace graphs']
      },
      {
        title: 'Live Synthetic Health Probes',
        desc: 'Continuous automated health checks originating from every global region to detect localized ISP routing anomalies.',
        specs: ['10-second interval probes', 'Jitter & packet loss stats', 'Automated failover']
      },
      {
        title: 'Edge Log Streaming Pipeline',
        desc: 'Stream gigabytes of structured JSON audit logs directly to Datadog, S3, or your custom SIEM with sub-second delay.',
        specs: ['Real-time WebSockets', 'Custom regex filtering', 'Zero packet buffer drops']
      }
    ],
    dx: [
      {
        title: 'SiteBridge CLI (`sb`)',
        desc: 'Single unified terminal tool to create, simulate, benchmark, and deploy full distributed environments with one command.',
        specs: ['Local edge simulation', 'Instant branch preview URLs', 'CI/CD GitHub Actions']
      },
      {
        title: 'Type-Safe RPC Protocol',
        desc: 'Automatic end-to-end TypeScript type inference between your frontend React application and edge backend routines.',
        specs: ['Zero schema duplication', 'Auto-generated SDKs', 'Compile-time validation']
      },
      {
        title: 'Instant Branch Previews',
        desc: 'Every git pull request creates an ephemeral, fully functional replica of your global edge infrastructure in seconds.',
        specs: ['Deterministic staging', 'Branch data snapshots', 'Shareable review URLs']
      }
    ]
  };

  return (
    <div className="site-page page-features" style={{ paddingTop: 'var(--header-height)' }}>
      {/* 1. HERO SECTION */}
      <section style={{ padding: '80px 0', background: '#FFFFFF', borderBottom: '1px solid var(--border-light)' }}>
        <div className="container">
          <div style={{ maxWidth: '900px' }}>
            <div className="badge-amber" style={{ marginBottom: '16px' }}>
              <Zap size={13} />
              <span>COMPREHENSIVE CAPABILITIES</span>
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
              Everything the
              workday needs,
              in one place.
            </TextReveal>

            <p style={{ fontSize: 'clamp(18px, 1.8vw, 22px)', color: 'var(--text-secondary)', lineHeight: 1.5, maxWidth: '750px' }}>
              Thoughtful tools for recording the work, sharing a clear update, and keeping every project moving forward.
            </p>
          </div>
        </div>
      </section>

      {/* 2. CATEGORY SELECTOR TABS */}
      <section style={{ padding: '20px 0', background: '#FAFAFA', borderBottom: '1px solid var(--border-light)', position: 'sticky', top: 'var(--header-height)', zIndex: 100 }}>
        <div className="container">
          <div style={{ display: 'flex', gap: '8px', overflowX: 'auto', paddingBottom: '4px' }}>
            {categories.map((cat) => {
              const isSelected = activeCategory === cat.id;
              return (
                <button
                  key={cat.id}
                  onClick={() => setActiveCategory(cat.id)}
                  className="font-mono"
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '8px',
                    padding: '10px 18px',
                    fontSize: '13px',
                    fontWeight: isSelected ? 700 : 500,
                    textTransform: 'uppercase',
                    background: isSelected ? '#0D0D0D' : '#FFFFFF',
                    color: isSelected ? 'var(--amber-primary)' : '#0D0D0D',
                    border: isSelected ? '1px solid #0D0D0D' : '1px solid var(--border-light)',
                    whiteSpace: 'nowrap',
                    transition: 'all 0.2s ease'
                  }}
                  data-cursor="pointer"
                >
                  {cat.icon}
                  <span>{cat.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* 3. FEATURE CARDS GRID */}
      <section style={{ padding: '80px 0', background: '#FFFFFF' }}>
        <div className="container">
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '30px' }}>
            {featureDeepDives[activeCategory].map((feat, idx) => (
              <div key={idx} className="editorial-card" data-cursor="pointer" data-cursor-text="SPEC">
                <div className="font-mono" style={{ fontSize: '11px', color: 'var(--amber-dark)', textTransform: 'uppercase', marginBottom: '8px' }}>
                  Feature 0{idx + 1}
                </div>

                <h3 className="font-display" style={{ fontSize: '24px', fontWeight: 700, marginBottom: '14px' }}>
                  {feat.title}
                </h3>

                <p style={{ fontSize: '15px', color: 'var(--text-secondary)', lineHeight: 1.6, marginBottom: '24px' }}>
                  {feat.desc}
                </p>

                <div style={{ borderTop: '1px solid var(--border-light)', paddingTop: '16px' }}>
                  <div className="font-mono" style={{ fontSize: '11px', color: 'var(--text-muted)', marginBottom: '8px', textTransform: 'uppercase' }}>
                    TECHNICAL METRICS
                  </div>
                  <ul className="font-mono" style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '6px', fontSize: '12px' }}>
                    {feat.specs.map((spec, sIdx) => (
                      <li key={sIdx} style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#0D0D0D' }}>
                        <Check size={14} color="var(--amber-dark)" />
                        <span>{spec}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 4. INTERACTIVE CONFIGURATION & SIMULATION PLAYGROUND */}
      <section style={{ padding: '90px 0', background: '#0D0D0D', color: '#FFFFFF', position: 'relative' }}>
        <div className="hairline-grid-dark" style={{ position: 'absolute', inset: 0, opacity: 0.3 }} />

        <div className="container" style={{ position: 'relative', zIndex: 1 }}>
          <div style={{ maxWidth: '700px', marginBottom: '40px' }}>
            <div className="badge-dark" style={{ marginBottom: '12px' }}>
              <Sliders size={13} />
              <span>INTERACTIVE TOPOLOGY SIMULATOR</span>
            </div>
            <h2 className="font-display" style={{ fontSize: 'clamp(28px, 3.5vw, 44px)', fontWeight: 700 }}>
              Simulate your custom edge deployment in real-time.
            </h2>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '40px', alignItems: 'center' }}>
            {/* Left Controls */}
            <div style={{ background: '#18181B', border: '1px solid #27272A', padding: '36px' }}>
              {/* Slider 1: Node Count */}
              <div style={{ marginBottom: '28px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                  <span className="font-mono" style={{ fontSize: '13px', color: '#A1A1AA' }}>ACTIVE EDGE REGIONS</span>
                  <span className="font-mono" style={{ fontSize: '14px', fontWeight: 700, color: 'var(--amber-primary)' }}>{nodeCount} Nodes</span>
                </div>
                <input
                  type="range"
                  min="10"
                  max="284"
                  value={nodeCount}
                  onChange={(e) => setNodeCount(Number(e.target.value))}
                  style={{ width: '100%', accentColor: 'var(--amber-primary)' }}
                />
              </div>

              {/* Slider 2: Cache TTL */}
              <div style={{ marginBottom: '28px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                  <span className="font-mono" style={{ fontSize: '13px', color: '#A1A1AA' }}>EDGE CACHE TTL</span>
                  <span className="font-mono" style={{ fontSize: '14px', fontWeight: 700, color: 'var(--amber-primary)' }}>{cacheTTL} seconds</span>
                </div>
                <input
                  type="range"
                  min="60"
                  max="86400"
                  step="300"
                  value={cacheTTL}
                  onChange={(e) => setCacheTTL(Number(e.target.value))}
                  style={{ width: '100%', accentColor: 'var(--amber-primary)' }}
                />
              </div>

              {/* Select: Crypto */}
              <div>
                <div className="font-mono" style={{ fontSize: '13px', color: '#A1A1AA', marginBottom: '8px' }}>
                  POST-QUANTUM SECURITY ENCRYPTION
                </div>
                <select
                  value={cryptoLevel}
                  onChange={(e) => setCryptoLevel(e.target.value)}
                  style={{
                    width: '100%',
                    background: '#121214',
                    border: '1px solid #3F3F46',
                    color: '#FFFFFF',
                    padding: '12px',
                    fontFamily: 'var(--font-mono)',
                    fontSize: '13px',
                    outline: 'none'
                  }}
                >
                  <option value="Kyber-1024">Kyber-1024 (Highest NIST Security Category 5)</option>
                  <option value="Kyber-768">Kyber-768 (Balanced NIST Category 3)</option>
                  <option value="Classic-TLS1.3">Classic TLS 1.3 ECDHE (Legacy Support)</option>
                </select>
              </div>
            </div>

            {/* Right: Live Simulated Output */}
            <div style={{ background: '#121214', border: '1px solid #27272A', padding: '36px' }}>
              <div className="font-mono" style={{ fontSize: '11px', color: 'var(--amber-primary)', textTransform: 'uppercase', marginBottom: '16px' }}>
                Live workspace preview
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px', marginBottom: '24px' }}>
                <div style={{ background: '#18181B', padding: '16px', border: '1px solid #27272A' }}>
                  <div className="font-mono" style={{ fontSize: '10px', color: '#71717A' }}>ESTIMATED P99 LATENCY</div>
                  <div className="font-mono" style={{ fontSize: '24px', fontWeight: 800, color: 'var(--amber-primary)' }}>
                    {(0.6 - (nodeCount / 284) * 0.35).toFixed(2)} ms
                  </div>
                </div>

                <div style={{ background: '#18181B', padding: '16px', border: '1px solid #27272A' }}>
                  <div className="font-mono" style={{ fontSize: '10px', color: '#71717A' }}>PROJECTED CACHE RATIO</div>
                  <div className="font-mono" style={{ fontSize: '24px', fontWeight: 800, color: '#FFFFFF' }}>
                    {(94 + (cacheTTL > 1000 ? 5.2 : 1.5)).toFixed(1)}%
                  </div>
                </div>
              </div>

              <div className="font-mono" style={{ fontSize: '12px', color: '#A1A1AA', lineHeight: 1.6 }}>
                Topology configuration verified against NIST post-quantum validation test suites. Ready for instant deployment to production.
              </div>

              <div style={{ marginTop: '24px' }}>
                <MagneticButton variant="amber" onClick={() => onNavigate('signup')} cursorText="DEPLOY">
                  Deploy Simulated Topology
                </MagneticButton>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 5. ARCHITECTURAL COMPARISON MATRIX */}
      <section style={{ padding: '100px 0', background: '#FFFFFF' }}>
        <div className="container">
          <div style={{ maxWidth: '700px', marginBottom: '50px' }}>
            <div className="badge-amber" style={{ marginBottom: '14px' }}>
              <Layers size={13} />
              <span>ARCHITECTURAL COMPARISON</span>
            </div>
            <h2 className="font-display" style={{ fontSize: 'clamp(30px, 4vw, 48px)', fontWeight: 800 }}>
              How SiteBridge compares to traditional clouds.
            </h2>
          </div>

          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', minWidth: '700px' }}>
              <thead>
                <tr style={{ borderBottom: '2px solid #0D0D0D' }}>
                  <th className="font-mono" style={{ padding: '16px 20px', fontSize: '13px', color: 'var(--text-muted)' }}>FEATURE CAPABILITY</th>
                  <th className="font-mono" style={{ padding: '16px 20px', fontSize: '13px', background: 'var(--amber-light)', color: '#0D0D0D', fontWeight: 800 }}>SITEBRIDGE v4.2</th>
                  <th className="font-mono" style={{ padding: '16px 20px', fontSize: '13px', color: 'var(--text-secondary)' }}>LEGACY MONOLITH</th>
                  <th className="font-mono" style={{ padding: '16px 20px', fontSize: '13px', color: 'var(--text-secondary)' }}>STATIC JAMSTACK</th>
                </tr>
              </thead>
              <tbody>
                <tr style={{ borderBottom: '1px solid var(--border-light)' }}>
                  <td className="font-mono" style={{ padding: '18px 20px', fontSize: '14px', fontWeight: 600 }}>Cold-Start Boot</td>
                  <td className="font-mono" style={{ padding: '18px 20px', fontSize: '14px', background: 'rgba(255, 171, 0, 0.06)', fontWeight: 700, color: 'var(--amber-dark)' }}>&lt; 0.2ms (Zero-Idle)</td>
                  <td className="font-mono" style={{ padding: '18px 20px', fontSize: '14px', color: 'var(--text-muted)' }}>N/A (Always on, high cost)</td>
                  <td className="font-mono" style={{ padding: '18px 20px', fontSize: '14px', color: 'var(--text-muted)' }}>150ms - 800ms</td>
                </tr>
                <tr style={{ borderBottom: '1px solid var(--border-light)' }}>
                  <td className="font-mono" style={{ padding: '18px 20px', fontSize: '14px', fontWeight: 600 }}>Global State Synchronization</td>
                  <td className="font-mono" style={{ padding: '18px 20px', fontSize: '14px', background: 'rgba(255, 171, 0, 0.06)', fontWeight: 700, color: 'var(--amber-dark)' }}>CRDT Deterministic Mesh</td>
                  <td className="font-mono" style={{ padding: '18px 20px', fontSize: '14px', color: 'var(--text-muted)' }}>Single Primary SQL DB</td>
                  <td className="font-mono" style={{ padding: '18px 20px', fontSize: '14px', color: 'var(--text-muted)' }}>Eventual / Manual Webhook</td>
                </tr>
                <tr style={{ borderBottom: '1px solid var(--border-light)' }}>
                  <td className="font-mono" style={{ padding: '18px 20px', fontSize: '14px', fontWeight: 600 }}>Post-Quantum Encryption</td>
                  <td className="font-mono" style={{ padding: '18px 20px', fontSize: '14px', background: 'rgba(255, 171, 0, 0.06)', fontWeight: 700, color: 'var(--amber-dark)' }}>Kyber-1024 Default</td>
                  <td className="font-mono" style={{ padding: '18px 20px', fontSize: '14px', color: 'var(--text-muted)' }}>RSA / ECC (Vulnerable)</td>
                  <td className="font-mono" style={{ padding: '18px 20px', fontSize: '14px', color: 'var(--text-muted)' }}>Standard TLS 1.2</td>
                </tr>
                <tr style={{ borderBottom: '1px solid var(--border-light)' }}>
                  <td className="font-mono" style={{ padding: '18px 20px', fontSize: '14px', fontWeight: 600 }}>Deployment Velocity</td>
                  <td className="font-mono" style={{ padding: '18px 20px', fontSize: '14px', background: 'rgba(255, 171, 0, 0.06)', fontWeight: 700, color: 'var(--amber-dark)' }}>Sub-second Global Rollout</td>
                  <td className="font-mono" style={{ padding: '18px 20px', fontSize: '14px', color: 'var(--text-muted)' }}>15 - 45 min Pipelines</td>
                  <td className="font-mono" style={{ padding: '18px 20px', fontSize: '14px', color: 'var(--text-muted)' }}>2 - 5 min SSG Builds</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </section>

      <section className="feature-offer-section">
        <div className="container">
          <div className="feature-offer-intro">
            <span>A clearer toolkit</span>
            <h2 className="font-display">Made to support the work before, during, and after the job.</h2>
          </div>
          <div className="feature-offer-list">
            <article><span>Records</span><p>Daily and monthly project logs that stay organised and easy to revisit.</p></article>
            <article><span>Reports</span><p>Professional PDF exports with the project, dates, and contractor details in place.</p></article>
            <article><span>Connection</span><p>Client updates that are ready to send through WhatsApp when the moment is right.</p></article>
            <article><span>Momentum</span><p>Job posts, account verification, and payment visibility designed around steady progress.</p></article>
          </div>
        </div>
      </section>

      {/* 6. A BETTER RHYTHM */}
      <section className="feature-rhythm-section">
        <div className="container">
          <div className="feature-rhythm-head">
            <span>Designed around the work</span>
            <h2 className="font-display">A better rhythm from the first note to the final update.</h2>
          </div>
          <div className="feature-rhythm-grid">
            <article>
              <span>01</span>
              <div>
                <h3 className="font-display">Capture the day</h3>
                <p>Bring important details together while they are still fresh.</p>
              </div>
              <i>↘</i>
            </article>
            <article>
              <span>02</span>
              <div>
                <h3 className="font-display">Share with clarity</h3>
                <p>Turn the day’s work into an update your client can understand at a glance.</p>
              </div>
              <i>↘</i>
            </article>
            <article>
              <span>03</span>
              <div>
                <h3 className="font-display">See what is next</h3>
                <p>Keep a clear view of the project without adding another thing to manage.</p>
              </div>
              <i>↘</i>
            </article>
          </div>
        </div>
      </section>
    </div>
  );
}
