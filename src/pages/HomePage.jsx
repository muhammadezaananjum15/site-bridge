import React, { useState } from 'react';
import { 
  ArrowUpRight, 
  ArrowRight, 
  Layers, 
  Cpu, 
  Zap, 
  ShieldCheck, 
  Globe2, 
  Terminal, 
  Check, 
  Activity, 
  Sparkles,
  Maximize2,
  Code2,
  Database,
  Server
} from 'lucide-react';
import DitherCanvas from '../components/DitherCanvas';
import TextReveal from '../components/TextReveal';
import MagneticButton from '../components/MagneticButton';
import ArcCarousel from '../components/ArcCarousel';
import MotionReveal from '../components/MotionReveal';

export default function HomePage({ onNavigate }) {
  const [activeCodeTab, setActiveCodeTab] = useState('edge');
  const [activeMetricTab, setActiveMetricTab] = useState('coldstart');

  const codeSnippets = {
    edge: `// SiteBridge Edge Orchestrator v4.2
import { edgeCompute, cache } from '@sitebridge/engine';

export default edgeCompute({
  region: 'auto-optimal',
  memory: '512mb',
  timeout: 300,
  handler: async (req, ctx) => {
    const session = await ctx.auth.verify(req.headers.get('Authorization'));
    const cachedData = await cache.get(\`user:\${session.id}\`, { ttl: '1h' });
    
    if (cachedData) return Response.json(cachedData, { status: 200 });
    
    const liveState = await ctx.db.replicate('global-mesh', session.id);
    await cache.set(\`user:\${session.id}\`, liveState);
    
    return Response.json(liveState, {
      headers: { 'x-edge-latency': '0.24ms', 'x-sitebridge-pop': ctx.geo.pop }
    });
  }
});`,
    sync: `// Real-Time Multi-Region State Synchronization
import { StateMesh } from '@sitebridge/sync';

const stateMesh = new StateMesh({
  consistency: 'causal-deterministic',
  encryption: 'kyber-1024'
});

stateMesh.subscribe('cluster:alpha', (delta) => {
  console.log('Zero-copy delta propagated in 1.4ms across 12 zones:', delta);
});`,
    security: `// Zero-Trust Perimeter & Quantum Auth Guard
import { QuantumGuard } from '@sitebridge/security';

export const guard = new QuantumGuard({
  ddosMitigation: 'layer7-adaptive',
  rateLimit: { requests: 50000, window: '1s' },
  botDetection: 'neural-behavioral'
});`
  };

  const benchmarkData = {
    coldstart: [
      { name: 'SiteBridge Engine', value: 0.18, unit: 'ms', highlight: true },
      { name: 'Traditional Edge Worker', value: 18.5, unit: 'ms', highlight: false },
      { name: 'Serverless Functions', value: 142.0, unit: 'ms', highlight: false },
      { name: 'Container Cold Boot', value: 850.0, unit: 'ms', highlight: false }
    ],
    throughput: [
      { name: 'SiteBridge Engine', value: 480000, unit: 'rps', highlight: true },
      { name: 'Traditional Edge Worker', value: 110000, unit: 'rps', highlight: false },
      { name: 'Serverless Functions', value: 35000, unit: 'rps', highlight: false },
      { name: 'Container Cold Boot', value: 18000, unit: 'rps', highlight: false }
    ],
    latency: [
      { name: 'SiteBridge Engine', value: 0.38, unit: 'ms P99', highlight: true },
      { name: 'Traditional Edge Worker', value: 8.2, unit: 'ms P99', highlight: false },
      { name: 'Serverless Functions', value: 45.0, unit: 'ms P99', highlight: false },
      { name: 'Container Cold Boot', value: 92.0, unit: 'ms P99', highlight: false }
    ]
  };

  return (
    <div className="site-page page-home" style={{ paddingTop: 'var(--header-height)' }}>
      {/* 1. HERO SECTION: Interactive Dither Canvas + Kinetic Headline (Codapress Style) */}
      <section
        className="hero-premium"
        style={{
          position: 'relative',
          minHeight: 'calc(100vh - var(--header-height))',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          padding: '40px 0 60px',
          overflow: 'hidden',
          background: '#FFFFFF'
        }}
      >
        {/* Generative Dither Background */}
        <div
          className="hero-canvas"
          style={{
            position: 'absolute',
            inset: 0,
            zIndex: 0,
            opacity: 0.85
          }}
        >
          <DitherCanvas height="100%" variant="light" isInteractive={true} scrollReactive />
        </div>

        {/* Hero identity rail */}
        <div className="container hero-meta" style={{ position: 'relative', zIndex: 1 }}>
          <div className="hero-identity-rail">
            <div className="hero-identity">
              <span className="hero-identity-mark" aria-hidden="true"><span className="brand-diamond" /></span>
              <span>SiteBridge</span>
              <em>Built for the workday</em>
            </div>
            <div className="hero-principles">
              <span>Clear from day one</span>
              <span>Made to move</span>
            </div>
          </div>
        </div>

        {/* Main Giant Kinetic Typography Headline */}
        <div className="container" style={{ position: 'relative', zIndex: 1, margin: 'auto 0' }}>
          <div style={{ maxWidth: '1100px' }}>
            <TextReveal
              as="h1"
              className="font-display"
              style={{
                fontSize: 'clamp(38px, 6.8vw, 92px)',
                fontWeight: 800,
                lineHeight: 0.96,
                letterSpacing: '-0.035em',
                color: '#0D0D0D',
                marginBottom: '28px'
              }}
            >
              Make every workday
              feel under
              control.
            </TextReveal>

            <p
              className="hero-description"
              style={{
                fontSize: 'clamp(17px, 1.8vw, 22px)',
                color: 'var(--text-secondary)',
                maxWidth: '680px',
                lineHeight: 1.5,
                fontWeight: 400,
                marginBottom: '36px'
              }}
            >
              A calm, capable workspace for contractors to capture the day, keep projects moving, and stay close to every client.
            </p>

            <div className="hero-actions" style={{ display: 'flex', flexWrap: 'wrap', gap: '16px', alignItems: 'center' }}>
              <MagneticButton
                variant="amber"
                onClick={() => onNavigate('signup')}
                cursorText="LAUNCH"
                icon={<ArrowUpRight size={18} />}
              >
                Start your workspace
              </MagneticButton>

              <MagneticButton
                variant="outline"
                onClick={() => onNavigate('features')}
                cursorText="EXPLORE"
                icon={<ArrowRight size={16} />}
              >
                See what’s possible
              </MagneticButton>
            </div>
            <div className="hero-scroll-cue">
              <span>Scroll to discover</span>
              <span className="hero-scroll-line" />
            </div>
          </div>
        </div>

        {/* Bottom Hero Stats Ribbon */}
        <div className="container" style={{ position: 'relative', zIndex: 1 }}>
          <div
            className="hero-stats"
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
              gap: '24px',
              paddingTop: '32px',
              borderTop: '1px solid rgba(0,0,0,0.08)'
            }}
          >
            <div>
              <div className="font-mono" style={{ fontSize: '11px', color: 'var(--text-muted)', textTransform: 'uppercase' }}>
                Daily records
              </div>
              <div className="font-mono" style={{ fontSize: '24px', fontWeight: 700, color: '#0D0D0D' }}>
                Clear<span style={{ color: 'var(--amber-primary)' }}> notes</span>
              </div>
            </div>

            <div>
              <div className="font-mono" style={{ fontSize: '11px', color: 'var(--text-muted)', textTransform: 'uppercase' }}>
                Client updates
              </div>
              <div className="font-mono" style={{ fontSize: '24px', fontWeight: 700, color: '#0D0D0D' }}>
                Ready<span style={{ color: 'var(--amber-primary)' }}> to share</span>
              </div>
            </div>

            <div>
              <div className="font-mono" style={{ fontSize: '11px', color: 'var(--text-muted)', textTransform: 'uppercase' }}>
                New opportunities
              </div>
              <div className="font-mono" style={{ fontSize: '24px', fontWeight: 700, color: '#0D0D0D' }}>
                Easy<span style={{ color: 'var(--amber-primary)' }}> to find</span>
              </div>
            </div>

            <div>
              <div className="font-mono" style={{ fontSize: '11px', color: 'var(--text-muted)', textTransform: 'uppercase' }}>
                Payments
              </div>
              <div className="font-mono" style={{ fontSize: '24px', fontWeight: 700, color: '#0D0D0D' }}>
                Easy<span style={{ color: 'var(--amber-primary)' }}> to follow</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. EDITORIAL LEDE STATEMENT (Codapress Style) */}
      <section className="editorial-section" style={{ padding: '90px 0', background: '#FAFAFA', borderTop: '1px solid var(--border-light)', borderBottom: '1px solid var(--border-light)' }}>
        <MotionReveal className="container editorial-lede">
          <div style={{ maxWidth: '1000px' }}>
            <div className="font-mono" style={{ fontSize: '12px', fontWeight: 700, color: 'var(--amber-dark)', marginBottom: '16px', letterSpacing: '0.08em' }}>
              The SiteBridge point of view
            </div>
            <p
              className="font-display"
              style={{
                fontSize: 'clamp(24px, 3.4vw, 44px)',
                fontWeight: 600,
                lineHeight: 1.3,
                color: '#0D0D0D',
                letterSpacing: '-0.02em'
              }}
            >
              Running a project should not mean jumping between messages, notes, payment reminders, and spreadsheets. SiteBridge brings the <span style={{ background: 'var(--amber-light)', padding: '0 6px', borderBottom: '2px solid var(--amber-primary)' }}>record</span>, the <span style={{ background: 'var(--amber-light)', padding: '0 6px', borderBottom: '2px solid var(--amber-primary)' }}>update</span>, and the <span style={{ background: 'var(--amber-light)', padding: '0 6px', borderBottom: '2px solid var(--amber-primary)' }}>next move</span> together in one calm workspace.
            </p>
          </div>
        </MotionReveal>
      </section>

      {/* 3. ARC CAROUSEL SECTION */}
      <ArcCarousel />

      {/* 4. EDITORIAL VALUE STRIP */}
      <section className="signal-section">
        <MotionReveal className="container">
          <div className="signal-intro">
            <span className="section-kicker">Designed around momentum</span>
            <h2 className="font-display">The details should feel invisible. The difference should feel immediate.</h2>
          </div>
          <div className="signal-grid">
            <article>
              <span>01</span>
              <h3 className="font-display">Clarity first</h3>
              <p>One coherent platform replaces the layers of configuration your team should never have had to manage.</p>
            </article>
            <article>
              <span>02</span>
              <h3 className="font-display">Closer by default</h3>
              <p>Experiences stay close to every audience, so every interaction feels considered and immediate.</p>
            </article>
            <article>
              <span>03</span>
              <h3 className="font-display">Built to evolve</h3>
              <p>Start with what matters now, then grow confidently without rebuilding the foundation beneath it.</p>
            </article>
          </div>
        </MotionReveal>
      </section>

      {/* 5. CORE ARCHITECTURAL PILLARS */}
      <section className="editorial-section home-legacy-pillars" style={{ padding: '100px 0', background: '#FFFFFF' }}>
        <div className="container">
          <div style={{ marginBottom: '60px', maxWidth: '700px' }}>
            <span className="section-kicker">What makes it different</span>
            <h2 className="font-display" style={{ fontSize: 'clamp(32px, 4vw, 52px)', fontWeight: 800, letterSpacing: '-0.025em', lineHeight: 1.1 }}>
              Engineered from first principles for extreme throughput.
            </h2>
          </div>

          <div className="premium-card-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '30px' }}>
            {/* Pillar 1 */}
            <div className="editorial-card pillar-card" data-cursor="pointer" data-cursor-text="VIEW">
              <div style={{ width: '48px', height: '48px', background: 'var(--amber-light)', border: '1px solid var(--amber-border)', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '24px' }}>
                <Zap size={24} color="var(--amber-dark)" />
              </div>
              <div className="font-mono" style={{ fontSize: '11px', color: 'var(--text-muted)', marginBottom: '8px' }}>
                01 · Compute
              </div>
              <h3 className="font-display" style={{ fontSize: '24px', fontWeight: 700, marginBottom: '14px' }}>
                Autonomous Edge Mesh
              </h3>
              <p style={{ color: 'var(--text-secondary)', fontSize: '15px', lineHeight: 1.6, marginBottom: '24px' }}>
                Executes micro-routines instantaneously at the POP node closest to the client with sub-millisecond warm-up and 100% zero-idle resource waste.
              </p>
              <ul className="font-mono" style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '8px', fontSize: '12px', color: 'var(--text-primary)' }}>
                <li style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <Check size={14} color="var(--amber-dark)" /> Instant WASM Runtime Isolation
                </li>
                <li style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <Check size={14} color="var(--amber-dark)" /> Anycast BGP Routing Optimization
                </li>
                <li style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <Check size={14} color="var(--amber-dark)" /> Autonomous Traffic Balancing
                </li>
              </ul>
            </div>

            {/* Pillar 2 */}
            <div className="editorial-card pillar-card" data-cursor="pointer" data-cursor-text="VIEW">
              <div style={{ width: '48px', height: '48px', background: 'var(--amber-light)', border: '1px solid var(--amber-border)', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '24px' }}>
                <Database size={24} color="var(--amber-dark)" />
              </div>
              <div className="font-mono" style={{ fontSize: '11px', color: 'var(--text-muted)', marginBottom: '8px' }}>
                02 · State
              </div>
              <h3 className="font-display" style={{ fontSize: '24px', fontWeight: 700, marginBottom: '14px' }}>
                Deterministic State Replication
              </h3>
              <p style={{ color: 'var(--text-secondary)', fontSize: '15px', lineHeight: 1.6, marginBottom: '24px' }}>
                Patent-pending CRDT state synchronization guaranteeing monotonic reads and lock-free concurrency across distributed global clusters.
              </p>
              <ul className="font-mono" style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '8px', fontSize: '12px', color: 'var(--text-primary)' }}>
                <li style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <Check size={14} color="var(--amber-dark)" /> Lock-free Vector Clock Concurrency
                </li>
                <li style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <Check size={14} color="var(--amber-dark)" /> Sub-2ms Global State Convergence
                </li>
                <li style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <Check size={14} color="var(--amber-dark)" /> Zero-Downtime Schema Evolution
                </li>
              </ul>
            </div>

            {/* Pillar 3 */}
            <div className="editorial-card pillar-card" data-cursor="pointer" data-cursor-text="VIEW">
              <div style={{ width: '48px', height: '48px', background: 'var(--amber-light)', border: '1px solid var(--amber-border)', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '24px' }}>
                <ShieldCheck size={24} color="var(--amber-dark)" />
              </div>
              <div className="font-mono" style={{ fontSize: '11px', color: 'var(--text-muted)', marginBottom: '8px' }}>
                03 · Security
              </div>
              <h3 className="font-display" style={{ fontSize: '24px', fontWeight: 700, marginBottom: '14px' }}>
                Post-Quantum Cryptographic Guard
              </h3>
              <p style={{ color: 'var(--text-secondary)', fontSize: '15px', lineHeight: 1.6, marginBottom: '24px' }}>
                Hardened defense against quantum cryptanalysis featuring Kyber-1024 handshakes, automated key attestation, and neural DDoS mitigation.
              </p>
              <ul className="font-mono" style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '8px', fontSize: '12px', color: 'var(--text-primary)' }}>
                <li style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <Check size={14} color="var(--amber-dark)" /> NIST Post-Quantum FIPS 203 Compliant
                </li>
                <li style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <Check size={14} color="var(--amber-dark)" /> Autonomous Layer 7 Anomaly Shield
                </li>
                <li style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <Check size={14} color="var(--amber-dark)" /> Zero-Knowledge Identity Verification
                </li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* 6. INTERACTIVE CODE & ARCHITECTURE SANDBOX */}
      <section className="editorial-section code-section studio-section" style={{ padding: '100px 0', background: '#0D0D0D', color: '#FFFFFF', position: 'relative' }}>
        <div className="hairline-grid-dark" style={{ position: 'absolute', inset: 0, opacity: 0.3 }} />
        
        <div className="container" style={{ position: 'relative', zIndex: 1 }}>
          <div className="studio-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', flexWrap: 'wrap', gap: '24px', marginBottom: '40px' }}>
            <div>
              <span className="section-kicker section-kicker-light">A more thoughtful workflow</span>
              <h2 className="font-display" style={{ fontSize: 'clamp(28px, 3.5vw, 46px)', fontWeight: 700 }}>
                Write the idea. Let the infrastructure follow.
              </h2>
              <p className="studio-intro">A calm, direct path from your first line of code to a global experience.</p>
            </div>

            {/* Code Tabs */}
            <div className="studio-tabs" style={{ display: 'flex', background: '#18181B', border: '1px solid #27272A', padding: '4px' }}>
              <button
                onClick={() => setActiveCodeTab('edge')}
                className="font-mono studio-tab"
                style={{
                  padding: '8px 16px',
                  fontSize: '12px',
                  background: activeCodeTab === 'edge' ? 'var(--amber-primary)' : 'transparent',
                  color: activeCodeTab === 'edge' ? '#0D0D0D' : '#A1A1AA',
                  fontWeight: activeCodeTab === 'edge' ? 700 : 500,
                  transition: 'all 0.2s ease'
                }}
                data-cursor="pointer"
              >
                Edge Compute
              </button>
              <button
                onClick={() => setActiveCodeTab('sync')}
                className="font-mono studio-tab"
                style={{
                  padding: '8px 16px',
                  fontSize: '12px',
                  background: activeCodeTab === 'sync' ? 'var(--amber-primary)' : 'transparent',
                  color: activeCodeTab === 'sync' ? '#0D0D0D' : '#A1A1AA',
                  fontWeight: activeCodeTab === 'sync' ? 700 : 500,
                  transition: 'all 0.2s ease'
                }}
                data-cursor="pointer"
              >
                State Mesh Sync
              </button>
              <button
                onClick={() => setActiveCodeTab('security')}
                className="font-mono studio-tab"
                style={{
                  padding: '8px 16px',
                  fontSize: '12px',
                  background: activeCodeTab === 'security' ? 'var(--amber-primary)' : 'transparent',
                  color: activeCodeTab === 'security' ? '#0D0D0D' : '#A1A1AA',
                  fontWeight: activeCodeTab === 'security' ? 700 : 500,
                  transition: 'all 0.2s ease'
                }}
                data-cursor="pointer"
              >
                Quantum Guard
              </button>
            </div>
          </div>

          {/* Code Window Box */}
          <div
            className="code-window studio-window"
            style={{
              background: '#121214',
              border: '1px solid #27272A',
              overflow: 'hidden',
              boxShadow: '0 24px 60px rgba(0, 0, 0, 0.4)'
            }}
          >
            {/* Terminal Header */}
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                padding: '12px 20px',
                background: '#18181B',
                borderBottom: '1px solid #27272A'
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <div style={{ width: '10px', height: '10px', borderRadius: '50%', background: '#EF4444' }} />
                <div style={{ width: '10px', height: '10px', borderRadius: '50%', background: '#F59E0B' }} />
                <div style={{ width: '10px', height: '10px', borderRadius: '50%', background: '#10B981' }} />
                <span className="font-mono" style={{ fontSize: '11px', color: '#71717A', marginLeft: '12px' }}>
                  A working example
                </span>
              </div>
              <div className="font-mono" style={{ fontSize: '11px', color: 'var(--amber-primary)' }}>
                Ready when you are
              </div>
            </div>

            {/* Code Body */}
            <pre
              key={activeCodeTab}
              className="font-mono code-content"
              style={{
                padding: '28px',
                fontSize: '13px',
                lineHeight: 1.7,
                overflowX: 'auto',
                color: '#E4E4E7',
                margin: 0
              }}
            >
              <code>{codeSnippets[activeCodeTab]}</code>
            </pre>
          </div>
        </div>
      </section>

      {/* 7. PERFORMANCE OVERVIEW */}
      <section className="editorial-section performance-section" style={{ padding: '100px 0', background: '#FAFAFA' }}>
        <div className="container">
          <div className="performance-heading">
            <div>
              <span className="section-kicker">Performance, clearly shown</span>
              <h2 className="font-display">
                Fast enough to disappear into the experience.
              </h2>
            </div>
            <p>Less waiting. More momentum. Every part of SiteBridge is shaped around the feeling of an experience simply responding.</p>
          </div>

          {/* Metric Selector Tabs */}
          <div className="performance-tabs" style={{ display: 'flex', gap: '10px', marginBottom: '36px', flexWrap: 'wrap' }}>
            <button
              onClick={() => setActiveMetricTab('coldstart')}
              className="font-mono performance-tab"
              style={{
                padding: '10px 20px',
                fontSize: '13px',
                border: '1px solid',
                borderColor: activeMetricTab === 'coldstart' ? 'var(--amber-primary)' : 'var(--border-light)',
                background: activeMetricTab === 'coldstart' ? 'var(--amber-light)' : '#FFFFFF',
                color: '#0D0D0D',
                fontWeight: 600
              }}
              data-cursor="pointer"
            >
              Cold-Start Execution (ms)
            </button>
            <button
              onClick={() => setActiveMetricTab('throughput')}
              className="font-mono performance-tab"
              style={{
                padding: '10px 20px',
                fontSize: '13px',
                border: '1px solid',
                borderColor: activeMetricTab === 'throughput' ? 'var(--amber-primary)' : 'var(--border-light)',
                background: activeMetricTab === 'throughput' ? 'var(--amber-light)' : '#FFFFFF',
                color: '#0D0D0D',
                fontWeight: 600
              }}
              data-cursor="pointer"
            >
              Peak Throughput (req/sec)
            </button>
            <button
              onClick={() => setActiveMetricTab('latency')}
              className="font-mono performance-tab"
              style={{
                padding: '10px 20px',
                fontSize: '13px',
                border: '1px solid',
                borderColor: activeMetricTab === 'latency' ? 'var(--amber-primary)' : 'var(--border-light)',
                background: activeMetricTab === 'latency' ? 'var(--amber-light)' : '#FFFFFF',
                color: '#0D0D0D',
                fontWeight: 600
              }}
              data-cursor="pointer"
            >
              Tail Latency (P99 ms)
            </button>
          </div>

          {/* Bars */}
          <div className="performance-matrix" style={{ display: 'flex', flexDirection: 'column', gap: '20px', background: '#FFFFFF', border: '1px solid var(--border-light)', padding: '36px' }}>
            {benchmarkData[activeMetricTab].map((bench, idx) => {
              const maxVal = Math.max(...benchmarkData[activeMetricTab].map(b => b.value));
              const widthPct = activeMetricTab === 'throughput'
                ? Math.max(8, (bench.value / maxVal) * 100)
                : Math.max(6, (bench.value / maxVal) * 100);

              return (
                <div key={idx} style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span className="font-mono" style={{ fontSize: '13px', fontWeight: bench.highlight ? 700 : 500, color: bench.highlight ? '#0D0D0D' : 'var(--text-secondary)' }}>
                      {bench.name} {bench.highlight && <span style={{ color: 'var(--amber-dark)' }}>★ SiteBridge</span>}
                    </span>
                    <span className="font-mono" style={{ fontSize: '14px', fontWeight: 700, color: bench.highlight ? 'var(--amber-dark)' : 'var(--text-primary)' }}>
                      {bench.value} {bench.unit}
                    </span>
                  </div>

                  <div style={{ height: '28px', background: '#F4F4F5', position: 'relative', overflow: 'hidden' }}>
                    <div
                      className="metric-bar"
                      style={{
                        height: '100%',
                        width: `${widthPct}%`,
                        background: bench.highlight ? 'var(--amber-primary)' : '#71717A',
                        transition: 'width 0.8s cubic-bezier(0.16, 1, 0.3, 1)'
                      }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 8. EDITORIAL MANIFESTO */}
      <section className="manifesto-section">
        <div className="container">
          <div className="manifesto-frame">
            <div className="manifesto-copy">
              <span className="section-kicker">Beyond infrastructure</span>
              <h2 className="font-display">When nothing gets in the way, your best ideas have room to move.</h2>
              <p>SiteBridge keeps the complex parts quietly in motion, so your team can stay focused on the moments people actually notice.</p>
              <button className="manifesto-link" onClick={() => onNavigate('features')} data-cursor="pointer">
                Discover the platform <ArrowUpRight size={18} />
              </button>
            </div>
            <div className="manifesto-word" aria-hidden="true">MOVE</div>
            <div className="manifesto-orb" aria-hidden="true"><span className="manifesto-logo-mark"><span /></span></div>
          </div>
        </div>
      </section>

      {/* 9. WORKDAY SHOWCASE */}
      <section className="workday-section">
        <div className="container workday-layout">
          <div className="workday-copy">
            <span className="section-kicker">One calm place to work</span>
            <h2 className="font-display">The work moves. Your day stays clear.</h2>
            <p>Keep the essential pieces of a project within reach, so the next update is never a search away and every client conversation feels considered.</p>
            <MagneticButton variant="primary" onClick={() => onNavigate('features')} cursorText="EXPLORE" icon={<ArrowRight size={17} />}>
              Explore SiteBridge
            </MagneticButton>
          </div>
          <div className="workday-board" aria-hidden="true">
            <div className="workday-board-top">
              <span className="workday-brand"><span className="workday-diamond" />SiteBridge</span>
              <span>Monday / 09:42</span>
            </div>
            <div className="workday-board-body">
              <div className="workday-board-title"><span>Today, in focus</span><i /></div>
              <div className="workday-item workday-item-main">
                <span className="workday-item-index">01</span>
                <div><strong>Project record</strong><small>Keep the details close</small></div>
                <b>Open</b>
              </div>
              <div className="workday-item">
                <span className="workday-item-index">02</span>
                <div><strong>Client update</strong><small>Ready when you are</small></div>
                <b>Draft</b>
              </div>
              <div className="workday-item">
                <span className="workday-item-index">03</span>
                <div><strong>Work overview</strong><small>The next move, clearly seen</small></div>
                <b>View</b>
              </div>
            </div>
            <div className="workday-board-foot"><span>Everyday clarity</span><span className="workday-status"><i /> In step</span></div>
          </div>
        </div>
      </section>

      <section className="home-offer-section">
        <div className="container">
          <div className="home-offer-head">
            <span>What SiteBridge brings together</span>
            <h2 className="font-display">Everything around the job, finally in step.</h2>
          </div>
          <div className="home-offer-grid">
            <article><span>01</span><h3 className="font-display">Daily and monthly logs</h3><p>Keep a structured record of the work, the date, and the important details.</p></article>
            <article><span>02</span><h3 className="font-display">Professional reports</h3><p>Turn completed records into a polished PDF whenever a project needs a clear handover.</p></article>
            <article><span>03</span><h3 className="font-display">Client updates</h3><p>Share progress naturally through the channels your clients already use, including WhatsApp.</p></article>
            <article><span>04</span><h3 className="font-display">Work and payment view</h3><p>See new job opportunities, project progress, and earnings without losing the thread.</p></article>
          </div>
        </div>
      </section>

      {/* 10. EDITORIAL CLOSING */}
      <section className="closing-note-section">
        <div className="container closing-note-inner">
          <span className="closing-note-symbol">✦</span>
          <p className="font-display">Technology should make the future feel closer, not more complicated.</p>
          <span className="closing-note-caption">SiteBridge is built for that feeling.</span>
        </div>
      </section>

      {/* 11. HIGH IMPACT CTA BANNER */}
      <section className="cta-section" style={{ padding: '120px 0', background: '#0D0D0D', color: '#FFFFFF', position: 'relative', overflow: 'hidden' }}>
        {/* Amber Ambient Aura */}
        <div
          className="cta-aura"
          style={{
            position: 'absolute',
            top: '50%',
            left: '50%',
            transform: 'translate(-50%, -50%)',
            width: '600px',
            height: '350px',
            background: 'radial-gradient(ellipse, rgba(255, 171, 0, 0.28) 0%, rgba(0, 0, 0, 0) 70%)',
            pointerEvents: 'none'
          }}
        />

        <div className="container" style={{ position: 'relative', zIndex: 1, textAlign: 'center' }}>
          <span className="section-kicker section-kicker-light">For the next big thing</span>

          <h2
            className="font-display"
            style={{
              fontSize: 'clamp(32px, 5.5vw, 68px)',
              fontWeight: 800,
              lineHeight: 1.05,
              letterSpacing: '-0.03em',
              maxWidth: '900px',
              margin: '0 auto 24px'
            }}
          >
            Build the web experience your ideas deserve.
          </h2>

          <p style={{ fontSize: '18px', color: '#A1A1AA', maxWidth: '600px', margin: '0 auto 40px' }}>
            Give your team infrastructure that feels as considered as the product it supports.
          </p>

          <div style={{ display: 'flex', justifyContent: 'center', flexWrap: 'wrap', gap: '16px' }}>
            <MagneticButton
              variant="amber"
              onClick={() => onNavigate('signup')}
              cursorText="DEPLOY"
              icon={<ArrowUpRight size={18} />}
              style={{ fontSize: '15px', padding: '16px 36px' }}
            >
              Start building
            </MagneticButton>

            <MagneticButton
              variant="outline"
              onClick={() => onNavigate('contact')}
              cursorText="TALK"
              style={{ color: '#FFFFFF', borderColor: '#3F3F46', fontSize: '15px', padding: '16px 36px' }}
            >
              Talk to us
            </MagneticButton>
          </div>
        </div>
      </section>
    </div>
  );
}
