import React, { useState } from 'react';
import { 
  ArrowUpRight, 
  ArrowRight, 
  Layers, 
  Cpu, 
  Zap, 
  ShieldCheck, 
  Globe2, 
  Check, 
  Activity, 
  Sparkles,
  Code2,
  Database,
  Server,
  Radio,
  Compass,
  Languages
} from 'lucide-react';
import DitherCanvas from '../components/DitherCanvas';
import TextReveal from '../components/TextReveal';
import MagneticButton from '../components/MagneticButton';
import ArcCarousel from '../components/ArcCarousel';
import { useLanguage } from '../context/LanguageContext';

export default function HomePage({ onNavigate }) {
  const { t, isRTL } = useLanguage();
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
    <div style={{ paddingTop: 'var(--header-height)' }}>
      {/* 1. HERO SECTION */}
      <section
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
        <div style={{ position: 'absolute', inset: 0, zIndex: 0, opacity: 0.85 }}>
          <DitherCanvas height="100%" variant="light" isInteractive={true} />
        </div>

        {/* Top Badges & Live Telemetry ticker */}
        <div className="container" style={{ position: 'relative', zIndex: 1 }}>
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              flexWrap: 'wrap',
              gap: '16px',
              marginBottom: '32px'
            }}
          >
            <div className="badge-amber" data-cursor="pointer">
              <Sparkles size={13} />
              <span>{t('tag_live', 'SITEBRIDGE ARCHITECTURAL PLATFORM')}</span>
            </div>

            <div
              className="font-mono"
              style={{
                fontSize: '12px',
                color: 'var(--text-secondary)',
                display: 'flex',
                alignItems: 'center',
                gap: '12px'
              }}
            >
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
                <span className="pulsing-dot" /> 284 GLOBAL EDGES ACTIVE
              </span>
              <span>|</span>
              <span>P99: 0.38ms</span>
            </div>
          </div>
        </div>

        {/* Headline */}
        <div className="container" style={{ position: 'relative', zIndex: 1, margin: 'auto 0' }}>
          <div style={{ maxWidth: '1100px' }}>
            <TextReveal
              as="h1"
              className="font-display"
              style={{
                fontSize: 'clamp(34px, 6.2vw, 86px)',
                fontWeight: 800,
                lineHeight: 1.05,
                letterSpacing: '-0.035em',
                color: '#0D0D0D',
                textTransform: 'uppercase',
                marginBottom: '28px'
              }}
            >
              {t('hero_title_prefix', 'Accelerating Modern Web')}
              <br />
              <span style={{ color: 'var(--amber-dark)' }}>
                {t('hero_title_highlight', 'Architecture & Edge Systems')}
              </span>
            </TextReveal>

            <p
              style={{
                fontSize: 'clamp(16px, 1.6vw, 21px)',
                color: 'var(--text-secondary)',
                maxWidth: '680px',
                lineHeight: 1.6,
                fontWeight: 400,
                marginBottom: '36px'
              }}
            >
              {t('hero_desc', 'An ultra-high-velocity distributed runtime engine connecting next-generation edge compute, instant global state sync, and uncompromising developer elegance.')}
            </p>

            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '16px', alignItems: 'center' }}>
              <MagneticButton
                variant="amber"
                onClick={() => onNavigate('signup')}
                cursorText="LAUNCH"
                icon={<ArrowUpRight size={18} className={isRTL ? 'icon-flip-rtl' : ''} />}
              >
                {t('btn_start', 'Initialize Free Workspace')}
              </MagneticButton>

              <MagneticButton
                variant="outline"
                onClick={() => onNavigate('features')}
                cursorText="EXPLORE"
                icon={<ArrowRight size={16} className={isRTL ? 'icon-flip-rtl' : ''} />}
              >
                {t('btn_explore', 'Explore System Architecture')}
              </MagneticButton>
            </div>
          </div>
        </div>

        {/* Stats Ribbon */}
        <div className="container" style={{ position: 'relative', zIndex: 1 }}>
          <div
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
                {t('hero_stat_latency_lbl', 'COLD START LATENCY')}
              </div>
              <div className="font-mono" style={{ fontSize: '24px', fontWeight: 700, color: '#0D0D0D' }}>
                {t('hero_stat_latency_val', '< 0.2ms')}
              </div>
            </div>

            <div>
              <div className="font-mono" style={{ fontSize: '11px', color: 'var(--text-muted)', textTransform: 'uppercase' }}>
                {t('hero_stat_pops_lbl', 'GLOBAL POP NODES')}
              </div>
              <div className="font-mono" style={{ fontSize: '24px', fontWeight: 700, color: '#0D0D0D' }}>
                {t('hero_stat_pops_val', '284+ Cities')}
              </div>
            </div>

            <div>
              <div className="font-mono" style={{ fontSize: '11px', color: 'var(--text-muted)', textTransform: 'uppercase' }}>
                {t('hero_stat_throughput_lbl', 'PEAK THROUGHPUT')}
              </div>
              <div className="font-mono" style={{ fontSize: '24px', fontWeight: 700, color: '#0D0D0D' }}>
                {t('hero_stat_throughput_val', '4.8M rps')}
              </div>
            </div>

            <div>
              <div className="font-mono" style={{ fontSize: '11px', color: 'var(--text-muted)', textTransform: 'uppercase' }}>
                {t('hero_stat_uptime_lbl', 'DETERMINISTIC MESH SLA')}
              </div>
              <div className="font-mono" style={{ fontSize: '24px', fontWeight: 700, color: '#0D0D0D' }}>
                {t('hero_stat_uptime_val', '99.999%')}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. EDITORIAL LEDE STATEMENT */}
      <section style={{ padding: '90px 0', background: '#FAFAFA', borderTop: '1px solid var(--border-light)', borderBottom: '1px solid var(--border-light)' }}>
        <div className="container">
          <div style={{ maxWidth: '1000px' }}>
            <div className="font-mono" style={{ fontSize: '12px', fontWeight: 700, color: 'var(--amber-dark)', marginBottom: '16px', letterSpacing: '0.08em' }}>
              {t('editorial_tag', '// THE ARCHITECTURAL THESIS')}
            </div>
            <p
              className="font-display"
              style={{
                fontSize: 'clamp(22px, 3.2vw, 40px)',
                fontWeight: 600,
                lineHeight: 1.4,
                color: '#0D0D0D',
                letterSpacing: '-0.02em'
              }}
            >
              {t('editorial_text', 'Traditional cloud architectures force engineering teams to choose between high performance, global consistency, and developer velocity. SiteBridge dissolves this compromise by compiling edge infrastructure directly into an autonomous distributed fabric.')}
            </p>
          </div>
        </div>
      </section>

      {/* 3. WHO WE ARE */}
      <section style={{ padding: '100px 0', background: '#FFFFFF', borderBottom: '1px solid var(--border-light)' }}>
        <div className="container">
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '48px', alignItems: 'center' }}>
            <div>
              <div className="badge-amber" style={{ marginBottom: '16px', display: 'inline-flex' }}>
                <Compass size={13} />
                <span>{t('who_tag', 'WHO WE ARE • ARCHITECTURAL MISSION')}</span>
              </div>
              <h2 className="font-display" style={{ fontSize: 'clamp(28px, 3.8vw, 48px)', fontWeight: 800, letterSpacing: '-0.025em', lineHeight: 1.15, marginBottom: '20px' }}>
                {t('who_title', 'Engineering the Future of Low-Latency Global Systems')}
              </h2>
              <p style={{ color: 'var(--text-secondary)', fontSize: '16px', lineHeight: 1.7, marginBottom: '28px' }}>
                {t('who_desc', 'SiteBridge is a distributed systems engineering organisation dedicated to dismantling global web latency barriers. We bridge the divide between centralized backend databases and global edge clients through mathematically verifiable, distributed consensus networks.')}
              </p>

              <div style={{ display: 'flex', gap: '16px', flexWrap: 'wrap' }}>
                <MagneticButton
                  variant="amber"
                  onClick={() => onNavigate('about')}
                  icon={<ArrowUpRight size={16} className={isRTL ? 'icon-flip-rtl' : ''} />}
                >
                  {t('nav_about', 'Learn More About Us')}
                </MagneticButton>
              </div>
            </div>

            {/* 3 Pillars of Who We Are */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
              <div className="editorial-card" style={{ padding: '24px', borderLeft: isRTL ? 'none' : '4px solid var(--amber-primary)', borderRight: isRTL ? '4px solid var(--amber-primary)' : 'none' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '10px' }}>
                  <Globe2 size={20} color="var(--amber-dark)" />
                  <h3 className="font-display" style={{ fontSize: '19px', fontWeight: 700 }}>
                    {t('who_card1_title', 'Global Engineering Philosophy')}
                  </h3>
                </div>
                <p style={{ color: 'var(--text-secondary)', fontSize: '14px', lineHeight: 1.6 }}>
                  {t('who_card1_desc', 'Founded by distributed systems architects and kernel engineers, our mission is to make edge computation instantly accessible, observable, and resilient.')}
                </p>
              </div>

              <div className="editorial-card" style={{ padding: '24px', borderLeft: isRTL ? 'none' : '4px solid #0D0D0D', borderRight: isRTL ? '4px solid #0D0D0D' : 'none' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '10px' }}>
                  <Layers size={20} color="#0D0D0D" />
                  <h3 className="font-display" style={{ fontSize: '19px', fontWeight: 700 }}>
                    {t('who_card2_title', 'Decentralized Edge Mesh')}
                  </h3>
                </div>
                <p style={{ color: 'var(--text-secondary)', fontSize: '14px', lineHeight: 1.6 }}>
                  {t('who_card2_desc', 'Rather than routing packets across continents to a monolithic server, we orchestrate zero-copy data reconciliation at the nearest physical point of presence.')}
                </p>
              </div>

              <div className="editorial-card" style={{ padding: '24px', borderLeft: isRTL ? 'none' : '4px solid var(--amber-dark)', borderRight: isRTL ? '4px solid var(--amber-dark)' : 'none' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '10px' }}>
                  <Languages size={20} color="var(--amber-dark)" />
                  <h3 className="font-display" style={{ fontSize: '19px', fontWeight: 700 }}>
                    {t('who_card3_title', 'Sub-Millisecond Localization')}
                  </h3>
                </div>
                <p style={{ color: 'var(--text-secondary)', fontSize: '14px', lineHeight: 1.6 }}>
                  {t('who_card3_desc', 'Delivering localized assets, multi-lingual rendering, and adaptive region-specific caching with sub-millisecond edge response times.')}
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 4. WHAT SERVICES WE PROVIDE */}
      <section style={{ padding: '100px 0', background: '#FAFAFA', borderBottom: '1px solid var(--border-light)' }}>
        <div className="container">
          <div style={{ textAlign: 'center', maxWidth: '820px', margin: '0 auto 60px' }}>
            <div className="badge-amber" style={{ display: 'inline-flex', marginBottom: '14px' }}>
              <Server size={13} />
              <span>{t('services_tag', 'WHAT WE PROVIDE • ENTERPRISE CAPABILITIES')}</span>
            </div>
            <h2 className="font-display" style={{ fontSize: 'clamp(30px, 4vw, 50px)', fontWeight: 800, letterSpacing: '-0.025em', lineHeight: 1.15, marginBottom: '16px' }}>
              {t('services_title', 'Comprehensive Edge Computing & Architecture Services')}
            </h2>
            <p style={{ color: 'var(--text-secondary)', fontSize: '16px', lineHeight: 1.6 }}>
              {t('services_subtitle', 'From ultra-low latency serverless runtimes to autonomous traffic routing, explore our end-to-end infrastructure capabilities.')}
            </p>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '28px' }}>
            {/* Service 1 */}
            <div className="editorial-card" style={{ background: '#FFFFFF', padding: '32px' }} data-cursor="pointer">
              <div style={{ width: '48px', height: '48px', background: 'var(--amber-light)', border: '1px solid var(--amber-border)', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '20px' }}>
                <Zap size={24} color="var(--amber-dark)" />
              </div>
              <h3 className="font-display" style={{ fontSize: '21px', fontWeight: 700, marginBottom: '12px' }}>
                {t('service_1_title', 'Edge Compute Orchestration')}
              </h3>
              <p style={{ color: 'var(--text-secondary)', fontSize: '14px', lineHeight: 1.65 }}>
                {t('service_1_desc', 'Execute micro-WASM and V8 isolates at 280+ PoPs worldwide with under 0.2ms cold starts and automatic resource tiering.')}
              </p>
            </div>

            {/* Service 2 */}
            <div className="editorial-card" style={{ background: '#FFFFFF', padding: '32px' }} data-cursor="pointer">
              <div style={{ width: '48px', height: '48px', background: 'var(--amber-light)', border: '1px solid var(--amber-border)', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '20px' }}>
                <Radio size={24} color="var(--amber-dark)" />
              </div>
              <h3 className="font-display" style={{ fontSize: '21px', fontWeight: 700, marginBottom: '12px' }}>
                {t('service_2_title', 'Global Anycast & Dynamic Routing')}
              </h3>
              <p style={{ color: 'var(--text-secondary)', fontSize: '14px', lineHeight: 1.65 }}>
                {t('service_2_desc', 'BGP Anycast routing protocol that automatically steers traffic away from congested routes to the fastest physical fiber route.')}
              </p>
            </div>

            {/* Service 3 */}
            <div className="editorial-card" style={{ background: '#FFFFFF', padding: '32px' }} data-cursor="pointer">
              <div style={{ width: '48px', height: '48px', background: 'var(--amber-light)', border: '1px solid var(--amber-border)', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '20px' }}>
                <Database size={24} color="var(--amber-dark)" />
              </div>
              <h3 className="font-display" style={{ fontSize: '21px', fontWeight: 700, marginBottom: '12px' }}>
                {t('service_3_title', 'Real-Time State Mesh Sync')}
              </h3>
              <p style={{ color: 'var(--text-secondary)', fontSize: '14px', lineHeight: 1.65 }}>
                {t('service_3_desc', 'Conflict-free replicated data types (CRDTs) that provide causal deterministic state reconciliation across continents.')}
              </p>
            </div>

            {/* Service 4 */}
            <div className="editorial-card" style={{ background: '#FFFFFF', padding: '32px' }} data-cursor="pointer">
              <div style={{ width: '48px', height: '48px', background: 'var(--amber-light)', border: '1px solid var(--amber-border)', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '20px' }}>
                <ShieldCheck size={24} color="var(--amber-dark)" />
              </div>
              <h3 className="font-display" style={{ fontSize: '21px', fontWeight: 700, marginBottom: '12px' }}>
                {t('service_4_title', 'Quantum-Grade Security Guard')}
              </h3>
              <p style={{ color: 'var(--text-secondary)', fontSize: '14px', lineHeight: 1.65 }}>
                {t('service_4_desc', 'Layer-7 adaptive DDoS mitigation, autonomous neural bot mitigation, and post-quantum Kyber-1024 cryptographic handshakes.')}
              </p>
            </div>

            {/* Service 5 */}
            <div className="editorial-card" style={{ background: '#FFFFFF', padding: '32px' }} data-cursor="pointer">
              <div style={{ width: '48px', height: '48px', background: 'var(--amber-light)', border: '1px solid var(--amber-border)', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '20px' }}>
                <Languages size={24} color="var(--amber-dark)" />
              </div>
              <h3 className="font-display" style={{ fontSize: '21px', fontWeight: 700, marginBottom: '12px' }}>
                {t('service_5_title', 'Intelligent Multilingual Localization')}
              </h3>
              <p style={{ color: 'var(--text-secondary)', fontSize: '14px', lineHeight: 1.65 }}>
                {t('service_5_desc', 'Real-time edge translation engine supporting RTL & LTR languages, automatic script switching, and zero-latency CDN cached translations.')}
              </p>
            </div>

            {/* Service 6 */}
            <div className="editorial-card" style={{ background: '#FFFFFF', padding: '32px' }} data-cursor="pointer">
              <div style={{ width: '48px', height: '48px', background: 'var(--amber-light)', border: '1px solid var(--amber-border)', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '20px' }}>
                <Activity size={24} color="var(--amber-dark)" />
              </div>
              <h3 className="font-display" style={{ fontSize: '21px', fontWeight: 700, marginBottom: '12px' }}>
                {t('service_6_title', 'Sub-Microsecond Observability')}
              </h3>
              <p style={{ color: 'var(--text-secondary)', fontSize: '14px', lineHeight: 1.65 }}>
                {t('service_6_desc', 'High-cardinality distributed tracing, live heap telemetry, and instant metric streaming directly from edge kernels.')}
              </p>
            </div>
          </div>
        </div>
      </section>


      {/* 5. ARC CAROUSEL SECTION */}
      <ArcCarousel />

      {/* 7. CORE ARCHITECTURAL PILLARS */}
      <section style={{ padding: '100px 0', background: '#FFFFFF' }}>
        <div className="container">
          <div style={{ marginBottom: '60px', maxWidth: '700px' }}>
            <div className="badge-amber" style={{ marginBottom: '14px', display: 'inline-flex' }}>
              <Cpu size={13} />
              <span>{t('pillars_tag', 'CORE ARCHITECTURAL PILLARS')}</span>
            </div>
            <h2 className="font-display" style={{ fontSize: 'clamp(32px, 4vw, 52px)', fontWeight: 800, letterSpacing: '-0.025em', lineHeight: 1.1 }}>
              {t('pillars_title', 'Engineered from first principles for extreme throughput.')}
            </h2>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '30px' }}>
            {/* Pillar 1 */}
            <div className="editorial-card" data-cursor="pointer" data-cursor-text="VIEW">
              <div style={{ width: '48px', height: '48px', background: 'var(--amber-light)', border: '1px solid var(--amber-border)', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '24px' }}>
                <Zap size={24} color="var(--amber-dark)" />
              </div>
              <div className="font-mono" style={{ fontSize: '11px', color: 'var(--text-muted)', marginBottom: '8px' }}>
                {t('pillar1_tag', 'PILLAR 01 // COMPUTE')}
              </div>
              <h3 className="font-display" style={{ fontSize: '24px', fontWeight: 700, marginBottom: '14px' }}>
                {t('pillar1_title', 'Autonomous Edge Mesh')}
              </h3>
              <p style={{ color: 'var(--text-secondary)', fontSize: '15px', lineHeight: 1.6, marginBottom: '24px' }}>
                {t('pillar1_desc', 'Executes micro-routines instantaneously at the POP node closest to the client with sub-millisecond warm-up and 100% zero-idle resource waste.')}
              </p>
              <ul className="font-mono" style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '8px', fontSize: '12px', color: 'var(--text-primary)' }}>
                <li style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <Check size={14} color="var(--amber-dark)" /> {t('pillar1_item1', 'Instant WASM Runtime Isolation')}
                </li>
                <li style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <Check size={14} color="var(--amber-dark)" /> {t('pillar1_item2', 'Anycast BGP Routing Optimization')}
                </li>
                <li style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <Check size={14} color="var(--amber-dark)" /> {t('pillar1_item3', 'Autonomous Traffic Balancing')}
                </li>
              </ul>
            </div>

            {/* Pillar 2 */}
            <div className="editorial-card" data-cursor="pointer" data-cursor-text="VIEW">
              <div style={{ width: '48px', height: '48px', background: 'var(--amber-light)', border: '1px solid var(--amber-border)', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '24px' }}>
                <Database size={24} color="var(--amber-dark)" />
              </div>
              <div className="font-mono" style={{ fontSize: '11px', color: 'var(--text-muted)', marginBottom: '8px' }}>
                {t('pillar2_tag', 'PILLAR 02 // STATE')}
              </div>
              <h3 className="font-display" style={{ fontSize: '24px', fontWeight: 700, marginBottom: '14px' }}>
                {t('pillar2_title', 'Deterministic State Replication')}
              </h3>
              <p style={{ color: 'var(--text-secondary)', fontSize: '15px', lineHeight: 1.6, marginBottom: '24px' }}>
                {t('pillar2_desc', 'Patent-pending CRDT state synchronization guaranteeing monotonic reads and lock-free concurrency across distributed global clusters.')}
              </p>
              <ul className="font-mono" style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '8px', fontSize: '12px', color: 'var(--text-primary)' }}>
                <li style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <Check size={14} color="var(--amber-dark)" /> {t('pillar2_item1', 'Lock-free Vector Clock Concurrency')}
                </li>
                <li style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <Check size={14} color="var(--amber-dark)" /> {t('pillar2_item2', 'Sub-2ms Global State Convergence')}
                </li>
                <li style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <Check size={14} color="var(--amber-dark)" /> {t('pillar2_item3', 'Zero-Downtime Schema Evolution')}
                </li>
              </ul>
            </div>

            {/* Pillar 3 */}
            <div className="editorial-card" data-cursor="pointer" data-cursor-text="VIEW">
              <div style={{ width: '48px', height: '48px', background: 'var(--amber-light)', border: '1px solid var(--amber-border)', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '24px' }}>
                <ShieldCheck size={24} color="var(--amber-dark)" />
              </div>
              <div className="font-mono" style={{ fontSize: '11px', color: 'var(--text-muted)', marginBottom: '8px' }}>
                {t('pillar3_tag', 'PILLAR 03 // SECURITY')}
              </div>
              <h3 className="font-display" style={{ fontSize: '24px', fontWeight: 700, marginBottom: '14px' }}>
                {t('pillar3_title', 'Post-Quantum Cryptographic Guard')}
              </h3>
              <p style={{ color: 'var(--text-secondary)', fontSize: '15px', lineHeight: 1.6, marginBottom: '24px' }}>
                {t('pillar3_desc', 'Hardened defense against quantum cryptanalysis featuring Kyber-1024 handshakes, automated key attestation, and neural DDoS mitigation.')}
              </p>
              <ul className="font-mono" style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '8px', fontSize: '12px', color: 'var(--text-primary)' }}>
                <li style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <Check size={14} color="var(--amber-dark)" /> {t('pillar3_item1', 'NIST Post-Quantum FIPS 203 Compliant')}
                </li>
                <li style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <Check size={14} color="var(--amber-dark)" /> {t('pillar3_item2', 'Autonomous Layer 7 Anomaly Shield')}
                </li>
                <li style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <Check size={14} color="var(--amber-dark)" /> {t('pillar3_item3', 'Zero-Knowledge Identity Verification')}
                </li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* 8. INTERACTIVE CODE & ARCHITECTURE SANDBOX */}
      <section style={{ padding: '100px 0', background: '#0D0D0D', color: '#FFFFFF', position: 'relative' }}>
        <div className="hairline-grid-dark" style={{ position: 'absolute', inset: 0, opacity: 0.3 }} />
        
        <div className="container" style={{ position: 'relative', zIndex: 1 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', flexWrap: 'wrap', gap: '24px', marginBottom: '40px' }}>
            <div>
              <div className="badge-dark" style={{ marginBottom: '12px', display: 'inline-flex' }}>
                <Code2 size={13} />
                <span>{t('code_tag', 'DEVELOPER SYNTAX & WORKFLOW')}</span>
              </div>
              <h2 className="font-display" style={{ fontSize: 'clamp(28px, 3.5vw, 46px)', fontWeight: 700 }}>
                {t('code_title', 'Clean TypeScript. Zero Complex YAML.')}
              </h2>
            </div>

            {/* Code Tabs */}
            <div style={{ display: 'flex', background: '#18181B', border: '1px solid #27272A', padding: '4px' }}>
              <button
                onClick={() => setActiveCodeTab('edge')}
                className="font-mono"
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
                {t('code_tab_compute', 'Edge Compute')}
              </button>
              <button
                onClick={() => setActiveCodeTab('sync')}
                className="font-mono"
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
                {t('code_tab_sync', 'State Mesh Sync')}
              </button>
              <button
                onClick={() => setActiveCodeTab('security')}
                className="font-mono"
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
                {t('code_tab_security', 'Quantum Guard')}
              </button>
            </div>
          </div>

          {/* Code Window Box */}
          <div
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
                  src/endpoints/{activeCodeTab}-runtime.ts
                </span>
              </div>
              <div className="font-mono" style={{ fontSize: '11px', color: 'var(--amber-primary)' }}>
                {t('code_ready', 'READY FOR INSTANT DEPLOY (0.4s)')}
              </div>
            </div>

            {/* Code Body */}
            <pre
              className="font-mono"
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

      {/* 9. LIVE BENCHMARK MATRIX */}
      <section style={{ padding: '100px 0', background: '#FAFAFA' }}>
        <div className="container">
          <div style={{ maxWidth: '700px', marginBottom: '40px' }}>
            <div className="badge-amber" style={{ marginBottom: '14px', display: 'inline-flex' }}>
              <Activity size={13} />
              <span>{t('bench_tag', 'EMPIRICAL BENCHMARKING')}</span>
            </div>
            <h2 className="font-display" style={{ fontSize: 'clamp(30px, 4vw, 48px)', fontWeight: 800, letterSpacing: '-0.02em' }}>
              {t('bench_title', 'Performance tested under rigorous enterprise load.')}
            </h2>
          </div>

          {/* Metric Selector Tabs */}
          <div style={{ display: 'flex', gap: '10px', marginBottom: '36px', flexWrap: 'wrap' }}>
            <button
              onClick={() => setActiveMetricTab('coldstart')}
              className="font-mono"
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
              {t('bench_tab_coldstart', 'Cold-Start Execution (ms)')}
            </button>
            <button
              onClick={() => setActiveMetricTab('throughput')}
              className="font-mono"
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
              {t('bench_tab_throughput', 'Peak Throughput (req/sec)')}
            </button>
            <button
              onClick={() => setActiveMetricTab('latency')}
              className="font-mono"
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
              {t('bench_tab_latency', 'Tail Latency (P99 ms)')}
            </button>
          </div>

          {/* Bars */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', background: '#FFFFFF', border: '1px solid var(--border-light)', padding: '36px' }}>
            {benchmarkData[activeMetricTab].map((bench, idx) => {
              const maxVal = Math.max(...benchmarkData[activeMetricTab].map(b => b.value));
              const widthPct = activeMetricTab === 'throughput'
                ? Math.max(8, (bench.value / maxVal) * 100)
                : Math.max(6, (bench.value / maxVal) * 100);

              return (
                <div key={idx} style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span className="font-mono" style={{ fontSize: '13px', fontWeight: bench.highlight ? 700 : 500, color: bench.highlight ? '#0D0D0D' : 'var(--text-secondary)' }}>
                      {bench.name} {bench.highlight && <span style={{ color: 'var(--amber-dark)' }}>{t('bench_highest_efficiency', '★ HIGHEST EFFICIENCY')}</span>}
                    </span>
                    <span className="font-mono" style={{ fontSize: '14px', fontWeight: 700, color: bench.highlight ? 'var(--amber-dark)' : 'var(--text-primary)' }}>
                      {bench.value} {bench.unit}
                    </span>
                  </div>

                  <div style={{ height: '28px', background: '#F4F4F5', position: 'relative', overflow: 'hidden' }}>
                    <div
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

      {/* 10. HIGH IMPACT AMBER AURA CTA BANNER */}
      <section style={{ padding: '120px 0', background: '#0D0D0D', color: '#FFFFFF', position: 'relative', overflow: 'hidden' }}>
        <div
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
          <div className="badge-dark" style={{ marginBottom: '20px', display: 'inline-flex' }}>
            <Sparkles size={13} />
            <span>{t('cta_ready_badge', 'INSTANT DEPLOYMENT READY')}</span>
          </div>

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
            {t('cta_title', 'Ready to upgrade your web architecture to instantaneous speeds?')}
          </h2>

          <p style={{ fontSize: '18px', color: '#A1A1AA', maxWidth: '600px', margin: '0 auto 40px' }}>
            {t('cta_desc', 'Launch your first distributed edge cluster in less than 30 seconds. No credit card required.')}
          </p>

          <div style={{ display: 'flex', justifyContent: 'center', flexWrap: 'wrap', gap: '16px' }}>
            <MagneticButton
              variant="amber"
              onClick={() => onNavigate('signup')}
              cursorText="DEPLOY"
              icon={<ArrowUpRight size={18} className={isRTL ? 'icon-flip-rtl' : ''} />}
              style={{ fontSize: '15px', padding: '16px 36px' }}
            >
              {t('cta_btn_start', 'Start Free Today')}
            </MagneticButton>

            <MagneticButton
              variant="outline"
              onClick={() => onNavigate('contact')}
              cursorText="TALK"
              style={{ color: '#FFFFFF', borderColor: '#3F3F46', fontSize: '15px', padding: '16px 36px' }}
            >
              {t('cta_btn_contact', 'Schedule Architecture Brief')}
            </MagneticButton>
          </div>
        </div>
      </section>
    </div>
  );
}
