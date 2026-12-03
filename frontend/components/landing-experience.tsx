'use client';

import { Canvas, useFrame, useThree } from '@react-three/fiber';
import type { Group } from 'three';
import { AnimatePresence, motion, useMotionValueEvent, useReducedMotion, useScroll, useTransform } from 'framer-motion';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import Link from 'next/link';

gsap.registerPlugin(ScrollTrigger);

const ease = [0.2, 0.72, 0.22, 1] as const;

function HeroBuildingModel({ reduced, trigger }: { reduced: boolean; trigger: HTMLDivElement | null }) {
  const scene = useRef<Group>(null);
  const ground = useRef<Group>(null);
  const frame = useRef<Group>(null);
  const glazing = useRef<Group>(null);
  const roof = useRef<Group>(null);
  const { invalidate } = useThree();

  useLayoutEffect(() => {
    const layers = [ground.current, frame.current, glazing.current, roof.current];
    if (layers.some(layer => !layer) || !trigger) return;
    if (reduced) {
      layers.forEach(layer => { if (layer) { layer.visible = true; layer.scale.set(1, 1, 1); layer.position.y = 0; } });
      invalidate();
      return;
    }

    const sequence = gsap.timeline({
      scrollTrigger: trigger ? { trigger, start: 'top 76%', once: true } : undefined,
      onUpdate: invalidate,
      onComplete: invalidate,
    });
    const assemble = (layer: Group | null, offset: number, duration: number, at?: string | number) => {
      if (!layer) return;
      const pieces = layer.children;
      const finalY = pieces.map(piece => piece.position.y);
      pieces.forEach((piece, index) => { piece.position.y = finalY[index] + offset; });
      sequence.to(pieces.map(piece => piece.position), {
        y: (index: number) => finalY[index],
        duration,
        stagger: { each: 0.025, from: 'start' },
        ease: 'power3.out',
      }, at);
    };
    assemble(ground.current, 0.38, 0.54, 0);
    assemble(frame.current, 0.52, 0.72, '-=0.12');
    assemble(glazing.current, 0.28, 0.56, '-=0.16');
    assemble(roof.current, 0.48, 0.58, '-=0.14');
    return () => { sequence.kill(); };
  }, [invalidate, reduced, trigger]);

  return <group ref={scene} rotation={[0.025, -0.34, 0]}
    onPointerMove={event => {
      event.stopPropagation();
      if (reduced || !scene.current) return;
      gsap.to(scene.current.rotation, { y: -0.34 + event.pointer.x * 0.13, x: 0.025 - event.pointer.y * 0.07, duration: 0.55, ease: 'power3.out', overwrite: 'auto', onUpdate: invalidate });
    }}
    onPointerLeave={() => {
      if (reduced || !scene.current) return;
      gsap.to(scene.current.rotation, { y: -0.34, x: 0.025, duration: 0.7, ease: 'power3.out', overwrite: 'auto', onUpdate: invalidate });
    }}>
    <group ref={ground}>
      {Array.from({ length: 12 }, (_, index) => <mesh key={index} position={[-1.05 + (index % 4) * 0.7, -0.52, -0.65 + Math.floor(index / 4) * 0.65]} castShadow receiveShadow><boxGeometry args={[0.68, 0.18, 0.63]} /><meshStandardMaterial color={index % 3 === 0 ? '#4e4a40' : '#716b5d'} roughness={0.82} /></mesh>)}
    </group>
    <group ref={frame}>
      {[-1.3, 1.3].flatMap(x => [-0.92, 0.92].map(z => <mesh key={`column-${x}-${z}`} position={[x, 0.87, z]} castShadow><boxGeometry args={[0.12, 2.48, 0.12]} /><meshStandardMaterial color="#d9d2c4" metalness={0.14} roughness={0.54} /></mesh>))}
      {[0.02, 0.86, 1.7].flatMap((y, floor) => Array.from({ length: 12 }, (_, index) => <mesh key={`floor-${floor}-${index}`} position={[-1.05 + (index % 4) * 0.7, y, -0.65 + Math.floor(index / 4) * 0.65]} castShadow receiveShadow><boxGeometry args={[0.68, 0.1, 0.63]} /><meshStandardMaterial color={floor === 2 ? '#bdb4a3' : '#c9c3b7'} roughness={0.78} /></mesh>))}
      {[0.44, 1.28, 2.12].flatMap((y, floor) => [
        <mesh key={`front-beam-${floor}`} position={[0, y, 0.92]}><boxGeometry args={[2.72, 0.07, 0.1]} /><meshStandardMaterial color="#b98241" metalness={0.16} roughness={0.5} /></mesh>,
        <mesh key={`back-beam-${floor}`} position={[0, y, -0.92]}><boxGeometry args={[2.72, 0.07, 0.1]} /><meshStandardMaterial color="#b98241" metalness={0.16} roughness={0.5} /></mesh>,
        <mesh key={`side-beam-${floor}`} position={[1.3, y, 0]}><boxGeometry args={[0.1, 0.07, 1.84]} /><meshStandardMaterial color="#b98241" metalness={0.16} roughness={0.5} /></mesh>,
      ])}
      {[-0.65, 0, 0.65].map((x, index) => <mesh key={`core-${index}`} position={[x, 0.88, -0.18]} castShadow><boxGeometry args={[0.4, 2.32, 0.46]} /><meshStandardMaterial color={index === 1 ? '#625d51' : '#a29b8d'} roughness={0.76} /></mesh>)}
    </group>
    <group ref={glazing}>
      {[0.43, 1.27, 2.11].flatMap((y, floor) => [-0.96, -0.32, 0.32, 0.96].map((x, pane) => <mesh key={`front-pane-${floor}-${pane}`} position={[x, y, 0.96]}><boxGeometry args={[0.52, 0.62, 0.035]} /><meshStandardMaterial color={pane % 2 ? '#827864' : '#a17a4a'} transparent opacity={0.72} metalness={0.18} roughness={0.28} /></mesh>))}
      {[0.43, 1.27, 2.11].flatMap((y, floor) => [-0.58, 0.06, 0.7].map((z, pane) => <mesh key={`side-pane-${floor}-${pane}`} position={[1.36, y, z]}><boxGeometry args={[0.035, 0.62, 0.52]} /><meshStandardMaterial color={pane % 2 ? '#827864' : '#a17a4a'} transparent opacity={0.72} metalness={0.18} roughness={0.28} /></mesh>))}
      {[0.02, 0.86, 1.7].flatMap(y => [-0.65, 0, 0.65].map(x => <mesh key={`mullion-${y}-${x}`} position={[x, y + 0.4, 0.99]}><boxGeometry args={[0.035, 0.68, 0.045]} /><meshStandardMaterial color="#ded7ca" metalness={0.26} roughness={0.42} /></mesh>))}
    </group>
    <group ref={roof}>
      {Array.from({ length: 12 }, (_, index) => <mesh key={index} position={[-1.05 + (index % 4) * 0.7, 2.53, -0.65 + Math.floor(index / 4) * 0.65]} castShadow><boxGeometry args={[0.68, 0.13, 0.63]} /><meshStandardMaterial color={index % 4 === 0 ? '#b98241' : '#d9d2c4'} metalness={0.1} roughness={0.56} /></mesh>)}
      <mesh position={[0.72, 2.72, -0.48]} castShadow><boxGeometry args={[0.62, 0.24, 0.52]} /><meshStandardMaterial color="#92836a" roughness={0.66} /></mesh>
    </group>
  </group>;
}

function HeroBuildingStage({ reduced }: { reduced: boolean }) {
  const [stage, setStage] = useState<HTMLDivElement | null>(null);
  return <div ref={setStage} className="hero-building-stage" role="img" aria-label="Three dimensional building model, assembled from small foundation and facade blocks">
    <Canvas fallback={<div className="hero-building-fallback" />} dpr={[1, 1.5]} frameloop="demand" gl={{ alpha: true, antialias: true }} shadows camera={{ position: [4.7, 3.5, 5.8], fov: 36 }}>
      <ambientLight intensity={1.25} />
      <directionalLight castShadow position={[5, 8, 4]} intensity={2.1} shadow-mapSize={[1024, 1024]} />
      <directionalLight position={[-4, 3, -2]} intensity={0.55} color="#91a7c5" />
      <HeroBuildingModel reduced={reduced} trigger={stage} />
    </Canvas>
  </div>;
}

export function ConstructionHero() {
  const reduced = useReducedMotion() ?? false;
  return <section className="hero hero-construction" id="home">
    <div className="hero-top"><span>SITEBRIDGE / CHAPTER 01 · FIELD OS</span><span>PROJECTS · CREW · AI · QR ATTENDANCE <i className="availability" aria-hidden="true" /></span></div>
    <div className="hero-main">
      <div className="hero-copy">
        <span className="hero-kicker">FROM THE SITE TO THE PEOPLE WHO NEED TO KNOW</span>
        <h1><span>Build with</span>{' '}<span>total site</span>{' '}<span><em>clarity.</em></span></h1>
        <p>Unite daily site logs, hardware-ready QR attendance, verified crew hiring, and Gemini-powered operational intelligence in one workspace.</p>
        <div className="hero-actions"><Link className="hero-cta" href="/signup">Start free workspace <span>↗</span></Link><Link className="hero-secondary" href="#ai-and-attendance">Explore AI &amp; QR <span>↓</span></Link></div>
        <div className="hero-promise"><span>01 / DAILY SITE LOGS</span><span>02 / QR ATTENDANCE</span><span>03 / GEMINI &amp; CLAUDE AI</span></div>
      </div>
      <div className="hero-stage-frame">
        <HeroBuildingStage reduced={reduced} />
        <div className="hero-stage-caption"><span>LIVE 3D SITE MODEL</span><span>NORTH QUARTER · BLOCK A</span></div>
      </div>
    </div>
    <div className="hero-bottom"><span>DESIGNED FOR CONTRACTORS, SUPERVISORS &amp; SKILLED TRADES</span><Link href="/features#daily-workflow">PLATFORM OVERVIEW <b>↗</b></Link></div>
  </section>;
}

function PointerSiteModel({ reduced }: { reduced: boolean }) {
  const model = useRef<Group>(null);
  useFrame((state, delta) => {
    const current = model.current;
    if (!current || reduced) return;
    const damp = 1 - Math.exp(-delta * 2.8);
    current.rotation.y += (state.pointer.x * 0.14 - current.rotation.y) * damp;
    current.rotation.x += (-state.pointer.y * 0.045 - current.rotation.x) * damp;
  });
  return <group ref={model} rotation={[0, -0.16, 0]}>
    <mesh position={[0, -0.7, 0]} receiveShadow><boxGeometry args={[6.1, 0.18, 3.8]}/><meshStandardMaterial color="#9aa7b8" roughness={0.9}/></mesh>
    <mesh position={[0, -0.59, 0]}><boxGeometry args={[5.7, 0.045, 3.4]}/><meshStandardMaterial color="#e2e6ec" roughness={0.88}/></mesh>
    <gridHelper args={[6, 18, '#54709a', '#bdc8d9']} position={[0, -0.55, 0]}/>
    <mesh position={[-0.65, 0.15, -0.05]} castShadow><boxGeometry args={[2.15, 1.42, 1.85]}/><meshStandardMaterial color="#c8d0dc" roughness={0.67}/></mesh>
    <mesh position={[-0.65, 0.91, -0.05]} castShadow><boxGeometry args={[2.26, 0.12, 1.95]}/><meshStandardMaterial color="#b98241" metalness={0.1} roughness={0.55}/></mesh>
    {[-1.25, -0.65, -0.05].map((x) => <mesh key={x} position={[x, 0.2, 0.89]}><boxGeometry args={[0.32, 1.1, 0.035]}/><meshStandardMaterial color="#8c7a62" metalness={0.17} roughness={0.35}/></mesh>)}
    <mesh position={[1.45, -0.18, -0.4]} castShadow><boxGeometry args={[1.3, 0.78, 1.15]}/><meshStandardMaterial color="#aab5c4" roughness={0.78}/></mesh>
    <mesh position={[0.9, -0.48, 1.2]}><boxGeometry args={[3.9, 0.035, 0.33]}/><meshStandardMaterial color="#FFAB00" roughness={0.7}/></mesh>
    <mesh position={[0, -0.45, -1.48]}><boxGeometry args={[4.7, 0.025, 0.14]}/><meshStandardMaterial color="#7f8ca0" roughness={0.86}/></mesh>
    {[-2.2, -1.6, 0.6, 1.2, 2.2].map((x, index) => <group key={x} position={[x, -0.49, index % 2 ? -1.15 : 1.43]}>
      <mesh position={[0, 0.16, 0]}><cylinderGeometry args={[0.045, 0.06, 0.32, 7]}/><meshStandardMaterial color="#67685f" roughness={0.8}/></mesh>
      <mesh position={[0, 0.38, 0]}><sphereGeometry args={[0.15, 10, 8]}/><meshStandardMaterial color="#83877c" roughness={0.95}/></mesh>
    </group>)}
    <mesh position={[0.35, -0.42, 0.3]} rotation={[-Math.PI / 2, 0, 0]}><torusGeometry args={[0.24, 0.018, 8, 36]}/><meshStandardMaterial color="#315f9e" emissive="#142c4d" emissiveIntensity={0.25}/></mesh>
  </group>;
}

export function PointerSiteSection() {
  const reduced = useReducedMotion() ?? false;
  return <section className="pointer-site-section">
    <motion.div className="pointer-site-copy" initial={reduced ? false : { opacity: 0, x: -24 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true, amount: 0.4 }} transition={{ duration: 0.72, ease }}>
      <span className="pointer-kicker">FIELD VIEW / 01</span><h2>Every detail,<br/>in the <em>right place.</em></h2>
      <p>See how buildings, access routes, work zones, and the next handoff connect across one project view.</p>
      <span className="pointer-hint">MOVE YOUR POINTER TO ORIENT THE SITE MODEL <b>↗</b></span>
    </motion.div>
    <motion.div className="pointer-site-canvas" initial={reduced ? false : { opacity: 0, y: 25 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: 0.25 }} transition={{ duration: 0.9, ease }}>
      <div className="pointer-canvas-label"><span>SITE COORDINATION / NQ-01</span><span>ACCESS · STRUCTURE · WORK ZONES</span></div>
      <Canvas dpr={[1, 1.5]} frameloop={reduced ? 'demand' : 'always'} shadows camera={{ position: [5.4, 4.4, 6.6], fov: 37 }}>
      <color attach="background" args={['#f1f3f6']}/><ambientLight intensity={1.5}/><directionalLight castShadow position={[4, 7, 4]} intensity={1.7}/>
        <PointerSiteModel reduced={reduced}/>
      </Canvas>
      <div className="pointer-canvas-foot"><span>PROJECT VIEW / NORTH QUARTER</span><span>3D FIELD CONTEXT</span></div>
    </motion.div>
  </section>;
}

const fieldScenes = [
  {
    src: 'https://images.unsplash.com/photo-1776202128321-2576846d556c?auto=format&fit=crop&w=1800&q=85',
    alt: 'Construction team working on the foundation of a new building',
    title: 'Before the next pour.',
    detail: 'SITE LOGS · WORK PROGRESS · MATERIALS',
    photographer: 'Oliver Streit',
    source: 'https://unsplash.com/photos/construction-workers-building-a-large-foundation-O-o68r6Drp8',
  },
  {
    src: 'https://images.unsplash.com/photo-1771868453049-b7b4a4680b5c?auto=format&fit=crop&w=1400&q=85',
    alt: 'Workers coordinating tasks on an active building site',
    title: 'Everyone on the same page.',
    detail: 'CREW ATTENDANCE · DAILY BRIEF · HANDOFFS',
    photographer: 'Angelyn Sanjorjo',
    source: 'https://unsplash.com/photos/construction-workers-on-a-building-site-5SPsecqLyDo',
  },
];

export function SiteWorkGallery() {
  return <section className="sitework-gallery" id="field-notes" aria-labelledby="sitework-gallery-title">
    <div className="sitework-gallery-head" data-motion="reveal"><div><span className="eyebrow">A CLOSER LOOK AT THE WORK</span><h2 id="sitework-gallery-title">Made for the <i>real site.</i></h2></div><p>Construction is physical, fast-moving work. SiteBridge keeps the plan and the people connected to what is actually happening.</p></div>
    <div className="sitework-grid">
      {fieldScenes.map((scene,index)=><figure className={`sitework-figure sitework-figure-${index+1}`} key={scene.src} data-motion="reveal">
        <div className="sitework-image"><img src={scene.src} alt={scene.alt} loading="lazy"/><span className="sitework-image-index">0{index+1} / FIELD NOTE</span><span className="sitework-image-mark">SB<span>↗</span></span></div>
        <figcaption><div><h3>{scene.title}</h3><span>{scene.detail}</span></div><a href={scene.source} target="_blank" rel="noreferrer">Photo: {scene.photographer}</a></figcaption>
      </figure>)}
    </div>
  </section>;
}

const screenData = [
  { title: 'Daily site log', label: 'SITE RECORD / TODAY', value: 'Block A · Level 04', rows: [['Progress', 'Slab pour completed'], ['Crew', '38 of 42 on site'], ['Materials', 'Concrete · 18 m³']] },
  { title: 'Periodic reports', label: 'PROJECT SUMMARY / PERIOD', value: 'North Quarter', rows: [['Daily logs', '24 recorded'], ['Monthly report', 'Ready to export'], ['Yearly summary', 'Progress & spend']] },
  { title: 'QR attendance', label: 'CREW / SITE CHECK-IN', value: 'Thursday · 13 Nov', rows: [['Concrete', '12 / 12'], ['Electrical', '09 / 10'], ['Formwork', '11 / 12']] },
  { title: 'Cash flow', label: 'WAGES & COSTS / WEEK 46', value: 'Project spend status', rows: [['Labour wages', 'PKR 284,500'], ['Materials', 'PKR 164,200'], ['Items to review', '02 entries']] },
  { title: 'Job listing', label: 'OPEN ROLE / LAHORE', value: 'Steel fixer · 6 openings', rows: [['Site', 'North Quarter'], ['Start', 'Monday, 17 Nov'], ['Shift', 'Day · full time']] },
  { title: 'PDF report', label: 'SHARE / DAILY SUMMARY', value: 'North Quarter · 13 Nov', rows: [['Site log', 'Included'], ['Attendance', 'Included'], ['Status', 'Ready to share']] },
];

function ProductScreen({screen,index,hidden}:{screen:typeof screenData[number];index:number;hidden:boolean}) {
  const qrCells = Array.from({length:121},(_,i)=>{const x=i%11,y=Math.floor(i/11);const finder=(ox:number,oy:number)=>x>=ox&&x<ox+3&&y>=oy&&y<oy+3&&(x===ox||x===ox+2||y===oy||y===oy+2||x===ox+1&&y===oy+1);return finder(0,0)||finder(8,0)||finder(0,8)||(x*7+y*11+x*y)%4<2;});
  return <article className={`product-screen product-screen-${index%6}`} aria-hidden={hidden}>
    <div className="screen-topbar"><span className="screen-mark">S</span><span>SITEBRIDGE</span><b>•••</b></div>
    <div className="screen-meta">{screen.label}<i>↗</i></div><h3>{screen.value}</h3>
    <div className="screen-tabs"><span className="selected">Overview</span><span>Activity</span><span>Files</span></div>
    <div className="screen-visual">
      {index%6===1?<div className="screen-bars">{[48,74,62,90,68,82,56,94,72,84,64,100].map((height,i)=><i key={i} style={{height:`${height}%`}}/>)}</div>
      :index%6===2?<div className="screen-checkin"><div className="screen-qr-sample" aria-hidden="true">{qrCells.map((dark,i)=><i key={i} className={dark?'is-dark':''}/>)}</div><div className="screen-attendance"><span>QR CHECK-IN / CREW PRESENT</span><strong>38 <small>/ 42</small></strong><i><b/></i></div></div>
      :index%6===3?<div className="screen-payment-total"><small>WEEKLY PAYROLL</small><strong>PKR 284,500</strong><span>12 payment entries</span></div>
      :index%6===4?<div className="screen-job-banner"><small>HIRING / NORTH QUARTER</small><strong>Steel fixer</strong><span>6 openings · Lahore</span><b>View role ↗</b></div>
      :index%6===5?<div className="screen-pdf"><i>PDF</i><b>DAILY · MONTHLY · YEARLY</b><span>North Quarter · Site report</span><hr/><small>Work completed · Crew · Materials</small><b className="screen-pdf-ready">READY TO SHARE</b></div>
      :<div className="screen-log-rows">{screen.rows.map((row,i)=><div key={row[0]}><small>{row[0]}</small><b>{row[1]}</b><i>{i===0?'↗':'·'}</i></div>)}</div>}
    </div>
    <div className="screen-foot"><span>{screen.title.toUpperCase()}</span><span>FIELD / 0{index+1}</span></div>
  </article>;
}

export function ProductCarousel() {
  const track=useRef<HTMLDivElement>(null);
  const viewport=useRef<HTMLDivElement>(null);
  const loop=useRef<gsap.core.Tween|null>(null);
  const drag=useRef<{pointer:number;start:number;offset:number}|null>(null);
  const reduced=useReducedMotion()??false;
  useLayoutEffect(()=>{
    if(reduced||!track.current||!viewport.current)return;
    const element=track.current;
    const begin=(from:number)=>{
      loop.current?.kill();
      const width=()=>element.scrollWidth/2;
      loop.current=gsap.to(element,{x:from-width(),duration:42,ease:'none',repeat:-1,modifiers:{x:value=>{const distance=width()||1;const position=parseFloat(value);return `${((position%distance)+distance)%distance-distance}px`;}}});
    };
    begin(0);
    const resize=new ResizeObserver(()=>{if(!drag.current)begin(gsap.getProperty(element,'x') as number);});
    resize.observe(element);
    return()=>{loop.current?.kill();resize.disconnect();};
  },[reduced]);
  const pointerDown=(event:React.PointerEvent<HTMLDivElement>)=>{
    if(reduced||!track.current)return;
    const element=track.current;loop.current?.pause();
    drag.current={pointer:event.pointerId,start:event.clientX,offset:gsap.getProperty(element,'x') as number};
    viewport.current?.setPointerCapture(event.pointerId);
  };
  const pointerMove=(event:React.PointerEvent<HTMLDivElement>)=>{
    if(!drag.current||drag.current.pointer!==event.pointerId||!track.current)return;
    gsap.set(track.current,{x:drag.current.offset+event.clientX-drag.current.start});
  };
  const pointerUp=(event:React.PointerEvent<HTMLDivElement>)=>{
    if(!drag.current||drag.current.pointer!==event.pointerId||!track.current)return;
    drag.current=null;
    const element=track.current, distance=element.scrollWidth/2, current=gsap.getProperty(element,'x') as number;
    loop.current?.kill();
    loop.current=gsap.to(element,{x:current-distance,duration:42,ease:'none',repeat:-1,modifiers:{x:value=>{const width=element.scrollWidth/2||1;const position=parseFloat(value);return `${((position%width)+width)%width-width}px`;}}});
  };
  const pause=()=>loop.current?.pause();
  const play=()=>{if(!drag.current)loop.current?.resume();};
  const keyboardMove=(event:React.KeyboardEvent<HTMLDivElement>)=>{
    if(event.key!=='ArrowLeft'&&event.key!=='ArrowRight')return;
    event.preventDefault();
    if(!track.current)return;
    const element=track.current;
    const distance=element.scrollWidth/2||1;
    const current=gsap.getProperty(element,'x') as number;
    const destination=current+(event.key==='ArrowRight'?-220:220);
    const normalized=((destination%distance)+distance)%distance-distance;
    loop.current?.kill();
    const resume=()=>{
      loop.current=gsap.to(element,{x:normalized-distance,duration:42,ease:'none',repeat:-1,modifiers:{x:value=>{const position=parseFloat(value);return `${((position%distance)+distance)%distance-distance}px`;}}});
      if(viewport.current?.contains(document.activeElement))loop.current.pause();
    };
    if(reduced){gsap.set(element,{x:normalized});resume();return;}
    gsap.to(element,{x:normalized,duration:.42,ease:'power3.out',onComplete:resume});
  };
  return <section className="product-carousel" aria-labelledby="product-carousel-title">
    <div className="carousel-head" data-motion="reveal"><div><span className="eyebrow">A WORKSPACE THAT TRAVELS WITH THE WORK</span><h2 id="product-carousel-title">The whole site,<br/><i>in view.</i></h2></div><p>Daily records, reports, crews, payments, and job opportunities—kept clear on the devices people already use.</p></div>
    <div ref={viewport} className="product-carousel-viewport" role="region" aria-roledescription="carousel" tabIndex={0} onKeyDown={keyboardMove} onFocus={pause} onBlur={event=>{if(!event.currentTarget.contains(event.relatedTarget))play();}} onPointerDown={pointerDown} onPointerMove={pointerMove} onPointerUp={pointerUp} onPointerCancel={pointerUp} onPointerEnter={pause} onPointerLeave={play} aria-label="SiteBridge product screens. Use the left and right arrow keys or drag to explore.">
      <div className="product-carousel-track" ref={track}>{[...screenData,...screenData].map((screen,index)=><ProductScreen key={`${screen.title}-${index}`} screen={screen} index={index%6} hidden={index>=screenData.length}/>)}</div>
    </div>
    <div className="carousel-foot"><span>PRODUCT PREVIEW / SAMPLE INFORMATION</span><span>DRAG TO EXPLORE <b>↔</b></span></div>
  </section>;
}

export function SiteMission() {
  return <section className="site-mission" id="our-approach">
    <div className="site-mission-meta" data-motion="reveal"><span className="eyebrow">OUR APPROACH / SITEBRIDGE</span><span>BUILT FOR THE SITE AND THE PEOPLE ON IT</span></div>
    <div className="site-mission-body"><h2 data-motion="reveal">Site paperwork should not get between <i>people and progress.</i></h2><div data-motion="reveal"><p>Contractors need reliable records without adding another pile of admin. Workers need a fair, direct way to find work. SiteBridge brings both needs into one practical place.</p><strong>Make the work clearer.<br/><i>Make opportunity easier to reach.</i></strong><Link href="/about">More about SiteBridge <b>↗</b></Link></div></div>
  </section>;
}

export function WorkflowShowcase() {
  const workflows=[
    {label:'01 / LOGS & REPORTS',title:'A daily record that is ready for tomorrow.',copy:'Capture progress, materials, and site notes while they are fresh. Roll daily activity into monthly and yearly summaries.',image:fieldScenes[0]},
    {label:'02 / ATTENDANCE & PAYMENTS',title:'Know who showed up—and what needs follow-up.',copy:'Use a site QR check-in to record attendance, then keep wages and payment follow-up in the same project view.',image:fieldScenes[1]},
    {label:'03 / REPORTS & MARKETPLACE',title:'Share a clean update. Find the next worker.',copy:'Send a PDF by WhatsApp, or publish a role with trade and location details for workers looking for a job.',image:{...fieldScenes[0],src:'https://images.unsplash.com/photo-1653280668407-50b18ec4ef42?auto=format&fit=crop&w=1800&q=85',alt:'Construction team measuring and assembling a building structure',photographer:'Shraga Kopstein',source:'https://unsplash.com/photos/a-construction-worker-working-on-a-building-under-construction-qNChJd-MhRs'}},
  ];
  return <section className="workflow-showcase" id="workflows" aria-labelledby="workflow-title">
    <div className="workflow-heading" data-motion="reveal"><span className="eyebrow">SELECTED SITEBRIDGE WORKFLOWS</span><h2 id="workflow-title">Small details.<br/><i>Better-run days.</i></h2><p>Built around the everyday work of contractors, supervisors, and field crews.</p></div>
    <div className="workflow-list">{workflows.map((item,index)=><article id={index===2?'marketplace':undefined} className={`workflow-row workflow-row-${index+1}`} key={item.label} data-motion="reveal">
      <figure><img src={item.image.src} alt={item.image.alt} loading="lazy"/><span>{item.label}</span><figcaption><a href={item.image.source} target="_blank" rel="noreferrer">Photo: {item.image.photographer} ↗</a></figcaption></figure>
      <div><span className="eyebrow">{item.label}</span><h3>{item.title}</h3><p>{item.copy}</p><Link href="/features">Explore this workflow <b>↗</b></Link></div>
    </article>)}</div>
  </section>;
}

const features = [
  { key: 'schedule', index: '01', eyebrow: 'PROJECT SCHEDULING', title: 'Keep every handoff on time.', copy: 'See the sequence, dependencies, and next milestone before a delay reaches the whole site.' },
  { key: 'budget', index: '02', eyebrow: 'BUDGET & COST CONTROL', title: 'Catch cost drift while it is small.', copy: 'Compare commitments with the project baseline and keep package-level costs in view.' },
  { key: 'crew', index: '03', eyebrow: 'CREW & LABOR', title: 'Know who is on the work.', copy: 'Connect attendance and trade assignments to the work happening on each site.' },
  { key: 'changes', index: '04', eyebrow: 'CHANGE ORDERS & DOCUMENTS', title: 'Move changes with a clear record.', copy: 'Keep requests, approvals, and current drawings together before the next task begins.' },
];

function FeatureInterface({ active, animated = true }: { active: number; animated?: boolean }) {
  const enter = (index: number) => animated ? { initial: { opacity: 0, x: -10 }, animate: { opacity: 1, x: 0 }, transition: { duration: 0.34, delay: index * 0.07, ease } } : { initial: false as const, animate: { opacity: 1, x: 0 } };
  if (active === 0) return <div className="interface-schedule"><div className="interface-toolbar"><span>North Quarter / Block A</span><span>6 WEEK LOOKAHEAD</span></div><div className="gantt"><div className="gantt-days"><span>WEEK 01</span><span>WEEK 02</span><span>WEEK 03</span><span>WEEK 04</span></div>{[['Structure', 4, 4], ['Electrical rough-in', 8, 3], ['Facade', 11, 4], ['Inspection', 15, 2]].map(([label, start, width], index) => <motion.div className="gantt-row" key={label} {...enter(index)}><span>{label}</span><div className="gantt-track"><motion.i initial={animated ? { scaleX: 0 } : false} animate={{ scaleX: 1 }} transition={{ duration: 0.55, delay: index * 0.08 + 0.12, ease }} style={{ left: `${Number(start) * 4.4}%`, width: `${Number(width) * 4.4}%`, transformOrigin: 'left' }}/></div></motion.div>)}</div><motion.div className="interface-note" {...enter(4)}><b>DEPENDENCY</b><span>Electrical rough-in follows level 4 slab inspection</span><strong>ON TRACK</strong></motion.div></div>;
  if (active === 1) return <div className="interface-budget"><div className="budget-total"><span>COMMITTED / PROJECT BASELINE</span><strong>PKR 48.6m <i>/ 52.0m</i></strong><div className="budget-bar"><motion.i initial={animated ? { scaleX: 0 } : false} animate={{ scaleX: 0.935 }} transition={{ duration: 0.8, ease }} style={{ transformOrigin: 'left' }}/></div><small>93.5% allocated · 6 cost packages in review</small></div>{[['Concrete & structure','PKR 18.2m','Within baseline'],['Electrical package','PKR 8.4m','Review pending'],['Facade works','PKR 11.7m','Within baseline']].map((row,index)=><motion.div className="budget-row" key={row[0]} {...enter(index)}><span>{row[0]}</span><strong>{row[1]}</strong><small>{row[2]}</small></motion.div>)}</div>;
  if (active === 2) return <div className="interface-crew"><div className="crew-summary">{[['42','PLANNED TODAY'],['38','CHECKED IN'],['04','TRADES ON SITE']].map(([count,label], index)=><motion.div key={label} {...enter(index)}><strong>{count}</strong><span>{label}</span></motion.div>)}</div>{[['Concrete crew','12 / 12','ON SITE'],['Electrical','09 / 10','ON SITE'],['Formwork','11 / 12','ON SITE'],['Site supervision','06 / 08','ON SITE']].map((row,index)=><motion.div className="crew-row" key={row[0]} {...enter(index + 1)}><span>{row[0]}</span><strong>{row[1]}</strong><small>{row[2]}</small></motion.div>)}</div>;
  return <div className="interface-changes"><motion.div className="change-head" {...enter(0)}><span>CHANGE REGISTER</span><span>3 OPEN ITEMS</span></motion.div>{[['CO-018','Revised lift core detail','Awaiting approval'],['CO-017','Level 4 slab opening','Approved · 10:42'],['DOC-204','Structural drawing · Rev C','Current issue']].map((row,index)=><motion.div className="change-row" key={row[0]} {...enter(index + 1)}><b>{row[0]}</b><span>{row[1]}</span><small>{row[2]}</small><i>↗</i></motion.div>)}<motion.div className="change-footer" {...enter(4)}>LATEST APPROVED DOCUMENT / REV C</motion.div></div>;
}

export function FeatureFilm() {
  const section = useRef<HTMLElement>(null);
  const reducedMotion = useReducedMotion() ?? false;
  const { scrollYProgress } = useScroll({ target: section, offset: ['start start', 'end end'] });
  const [active, setActive] = useState(0);
  const rotateX = useTransform(scrollYProgress, [0, 0.5, 1], [3, 0, -3]);
  const rotateY = useTransform(scrollYProgress, [0, 1], [-3, 3]);
  useMotionValueEvent(scrollYProgress, 'change', progress => setActive(Math.min(3, Math.floor(progress * 4))));

  if (reducedMotion) return <section className="feature-film feature-film-static" id="product-film" ref={section}>
    <div className="feature-film-heading"><span>THE SITEBRIDGE PROJECT CONTROL ROOM</span><h2>From first schedule<br/>to final sign-off.</h2></div>
    {features.map((feature, index) => <article className="feature-static-row" key={feature.key}><span>{feature.index} / {feature.eyebrow}</span><div><h3>{feature.title}</h3><p>{feature.copy}</p><FeatureInterface active={index} animated={false}/></div></article>)}
  </section>;

  return <section className="feature-film" id="product-film" ref={section}>
    <div className="feature-film-sticky">
        <div className="feature-film-heading"><span>THE SITEBRIDGE PROJECT CONTROL ROOM</span><h2>From first schedule<br/>to final sign-off.</h2><p>One connected view of the decisions that keep a project moving.</p><div className="film-progress" aria-label={`Feature ${active + 1} of 4`}>{features.map((feature, index) => <i className={index === active ? 'is-active' : ''} key={feature.key}/>)}</div><div className="film-progress-label"><span>0{active + 1}</span><span>{features[active].eyebrow}</span><span>04</span></div></div>
      <motion.div className="feature-film-device" style={{ rotateX, rotateY }}>
        <div className="feature-device-top"><span>SITEBRIDGE <i>/</i> PROJECT CONTROL</span><span>SAMPLE PROJECT DATA</span></div>
        <div className="feature-device-body">
          <nav className="feature-device-nav" aria-label="Product feature sequence">{features.map((feature, index) => <div className={index === active ? 'is-active' : ''} key={feature.key}>{index === active && <motion.i className="feature-nav-marker" layoutId="feature-nav-marker" transition={{ duration: 0.42, ease }}/>}<span>{feature.index}</span><span>{feature.eyebrow}</span></div>)}</nav>
          <AnimatePresence mode="wait"><motion.div key={features[active].key} className="feature-device-content" initial={{ opacity: 0, y: 14, z: -22 }} animate={{ opacity: 1, y: 0, z: 0 }} exit={{ opacity: 0, y: -8, z: 18 }} transition={{ duration: 0.42, ease }}><span className="feature-current-label">{features[active].eyebrow}</span><h3>{features[active].title}</h3><p>{features[active].copy}</p><FeatureInterface active={active} animated={!reducedMotion}/></motion.div></AnimatePresence>
        </div>
        <div className="feature-device-foot"><span>PROJECT / NQ-01</span><span>SYNCED WITH SITE TEAM</span><span>SB / 01</span></div>
      </motion.div>
      <div className="film-scroll-prompt">SCROLL TO MOVE THROUGH THE PROJECT <b>↓</b></div>
    </div>
  </section>;
}

const exampleStories = [
  {
    author: 'Tariq Mehmood',
    role: 'CHIEF PROJECT SUPERVISOR',
    company: 'AL-REHMAN BUILDERS · LAHORE',
    quote: 'Daily logs on WhatsApp cut our site dispute resolution time from days to zero. Sub-contractors and site engineers know exactly what got poured, when, and who signed off.',
    result: '42 PROJECTS DELIVERED · 0 PAYMENT DISPUTES',
    badge: 'VERIFIED CONTRACTOR',
    rating: 5,
    avatar: 'TM',
    image: 'https://images.unsplash.com/photo-1541888946425-d0fbb1861564?auto=format&fit=crop&w=1200&q=85',
  },
  {
    author: 'Engr. Aslam Niazi',
    role: 'MANAGING DIRECTOR',
    company: 'NIAZI INFRASTRUCTURE · ISLAMABAD',
    quote: 'Attendance tracking and daily expense logs gave our clients complete transparency. We reduced our weekly payroll reconciliation from 6 hours to 20 minutes.',
    result: 'PKR 180M+ BUDGET TRACKED · 99.4% ON-TIME PAYOUTS',
    badge: 'VERIFIED BUILDER',
    rating: 5,
    avatar: 'AN',
    image: 'https://images.unsplash.com/photo-1504307651254-35680f356dfd?auto=format&fit=crop&w=1200&q=85',
  },
  {
    author: 'Rashid Ali Khan',
    role: 'LEAD STRUCTURAL MASON',
    company: 'ALI MASONRY & CONSTRUCTION · KARACHI',
    quote: 'SiteBridge helped us secure direct commercial slab contracts without paying commission to middlemen. Every worker on my crew is verified and paid on schedule.',
    result: '85 TRADESPEOPLE EMPLOYED · VERIFIED TRADE TIER',
    badge: 'VERIFIED TRADE LEAD',
    rating: 5,
    avatar: 'RA',
    image: 'https://images.unsplash.com/photo-1581094794329-c8112a89af12?auto=format&fit=crop&w=1200&q=85',
  },
  {
    author: 'Bilal Siddiqui',
    role: 'OPERATIONS & SITE MANAGER',
    company: 'APEX CONSTRUCTION GROUP · RAWALPINDI',
    quote: 'Exporting site reports directly as clean PDFs with photos directly to our engineering directors saved us countless site visits. It is the cleanest tool for field teams.',
    result: '100% DIGITAL AUDIT TRAIL · ISO 9001 COMPLIANT',
    badge: 'VERIFIED CONTRACTOR',
    rating: 5,
    avatar: 'BS',
    image: 'https://images.unsplash.com/photo-1653280668407-50b18ec4ef42?auto=format&fit=crop&w=1200&q=85',
  },
];

export function CustomerStories() {
  const reducedMotion = useReducedMotion() ?? false;
  const [active, setActive] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const story = exampleStories[active];
  const go = (direction: number) => setActive(index => (index + direction + exampleStories.length) % exampleStories.length);

  useEffect(() => {
    if (reducedMotion || isPaused) return;
    const timer = setInterval(() => {
      setActive(i => (i + 1) % exampleStories.length);
    }, 6500);
    return () => clearInterval(timer);
  }, [reducedMotion, isPaused]);

  return <section className="customer-stories" aria-labelledby="stories-heading" onMouseEnter={() => setIsPaused(true)} onMouseLeave={() => setIsPaused(false)}>
    <div className="stories-heading">
      <div>
        <span>TESTIMONIALS & REVIEWS / FIELD PROVEN</span>
        <h2 id="stories-heading">Trusted on active sites.<br/><em>Proven across Pakistan.</em></h2>
      </div>
      <p>Over 140+ general contractors, trade supervisors, and commercial builders manage daily records, attendance, and sub-contractor payouts on SiteBridge.</p>
    </div>
    <div className="story-feature-layout">
      <div className="story-quote-image">
        <img src={story.image} alt={`${story.author} - ${story.company}`} loading="lazy"/>
        <span>FIELD PERSPECTIVE / {story.company}</span>
      </div>
      <div className="story-quote-content">
        <AnimatePresence mode="wait">
          <motion.article className="story-featured" key={story.author} initial={reducedMotion ? false : { opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} transition={{ duration: .42, ease }} aria-live="polite">
            <div className="story-top-meta">
              <span className="story-index">{story.badge}</span>
              <div className="story-stars" role="img" aria-label="5 out of 5 stars">★★★★★</div>
            </div>
            <blockquote className="story-scenario">"{story.quote}"</blockquote>
            <div className="story-feature-footer">
              <div className="story-attribution">
                <strong>{story.author}</strong>
                <span>{story.role}</span>
                <small>{story.company}</small>
              </div>
              <span className="story-result">{story.result}</span>
            </div>
          </motion.article>
        </AnimatePresence>
        <div className="story-carousel-controls">
          <span>0{active + 1} <i>/ 0{exampleStories.length}</i></span>
          <div className="story-carousel-dots">
            {exampleStories.map((_, i) => (
              <button key={i} type="button" className={`story-dot ${i === active ? 'is-active' : ''}`} onClick={() => setActive(i)} aria-label={`Go to review ${i + 1}`} />
            ))}
          </div>
          <div>
            <button type="button" aria-label="Previous review" onClick={() => go(-1)}>←</button>
            <button type="button" aria-label="Next review" onClick={() => go(1)}>→</button>
          </div>
        </div>
      </div>
    </div>
  </section>;
}

export function PlatformCapabilities() {
  const capabilities = [
    { n: '01', name: 'Project controls', copy: 'Plan the next sequence, watch commitments, and keep approvals tied to the work.', items: ['Schedules & dependencies', 'Budget visibility', 'Change register'] },
    { n: '02', name: 'Site operations', copy: 'Give every site one useful record from the first check-in through monthly and yearly reporting.', items: ['Daily, monthly & yearly logs', 'QR attendance check-in', 'Materials, wages & cash flow', 'PDF & WhatsApp sharing'] },
    { n: '03', name: 'Workforce connection', copy: 'Help contractors find available trades and give workers a direct path to relevant jobs.', items: ['Trade profiles', 'Job postings', 'Applications & attendance'] },
  ];
  return <section className="platform-capabilities" id="capabilities" aria-labelledby="capabilities-title">
    <div className="platform-capabilities-head" data-motion="reveal"><span className="eyebrow">ONE PLATFORM / THREE CONNECTED CAPABILITIES</span><h2 id="capabilities-title">Built around how<br/><i>construction moves.</i></h2><p>From the project plan to the crew on site, keep the tools close to the decisions they support.</p></div>
    <div className="capability-rows">{capabilities.map(item=><article className="capability-row" key={item.n} data-motion="reveal"><span className="capability-index">{item.n}</span><div className="capability-copy"><h3>{item.name}</h3><p>{item.copy}</p></div><ul>{item.items.map(label=><li key={label}><span>{label}</span><b>↗</b></li>)}</ul></article>)}</div>
  </section>;
}

const stickyScenes = [
  { step:'01', label:'LOGS & REPORTS', title:'Keep the story of the day.', copy:'Record work completed, site conditions, and materials while the detail is still fresh.', rows:[['WORK COMPLETED','Level 04 slab pour'],['SITE CONDITIONS','Clear · 31°C'],['MATERIALS','Concrete · 18 m³']] },
  { step:'02', label:'ATTENDANCE & PAYMENTS', title:'Know who worked and what is due.', copy:'Bring crew check-in and wage records into the same daily view for clearer follow-up.', rows:[['CREW PRESENT','38 / 42'],['WEEKLY PAYROLL','PKR 284,500'],['PAYMENT REVIEW','2 entries pending']] },
  { step:'03', label:'FREE JOB MARKETPLACE', title:'Make the next connection easier.', copy:'Post an opening by trade and location. Help workers find relevant work without a listing fee.', rows:[['OPEN ROLE','Steel fixer'],['LOCATION','Lahore · North Quarter'],['APPLICATIONS','6 profiles to review']] },
];

export function StickyFeatureStory() {
  const section=useRef<HTMLElement>(null);
  const [active,setActive]=useState(0);
  const reduced=useReducedMotion()??false;
  const {scrollYProgress}=useScroll({target:section,offset:['start start','end end']});
  useMotionValueEvent(scrollYProgress,'change',progress=>setActive(Math.min(2,Math.floor(progress*3))));
  const scene=stickyScenes[active];
  return <section className="sticky-feature-story" ref={section} id="product-film" aria-labelledby="sticky-features-title">
    <div className="sticky-feature-intro"><span className="eyebrow">THREE WORKFLOWS / ONE DAILY RHYTHM</span><h2 id="sticky-features-title">The details that<br/><i>move work forward.</i></h2><p>Keep the important site records clear and close to the people who need to act on them.</p></div>
    <div className="sticky-feature-content">
      <div className="sticky-feature-steps">{stickyScenes.map((item,index)=><article className={index===active?'is-active':''} key={item.step} data-motion="reveal"><span>{item.step} / {item.label}</span><h3>{item.title}</h3><p>{item.copy}</p></article>)}</div>
      <div className="sticky-screen-wrap" aria-live="polite"><AnimatePresence mode="wait"><motion.div key={scene.step} className="sticky-screen" initial={reduced?false:{opacity:0,y:15,rotateY:-3}} animate={{opacity:1,y:0,rotateY:0}} exit={{opacity:0,y:-10}} transition={{duration:.5,ease}}>
        <div className="sticky-screen-top"><span className="screen-mark">S</span><span>SITEBRIDGE / {scene.label}</span><b>•••</b></div><div className="sticky-screen-heading"><small>NORTH QUARTER / BLOCK A</small><strong>{scene.title}</strong><span>LIVE PROJECT RECORD</span></div>
        <div className="sticky-screen-chart"><i/><i/><i/><i/><i/><b>THU 13 NOV</b></div>
        <div className="sticky-screen-rows">{scene.rows.map(([label,value],index)=><div key={label}><span>{label}</span><b>{value}</b><i>{index===0?'↗':'·'}</i></div>)}</div><div className="sticky-screen-footer"><span>UPDATED JUST NOW</span><b>OPEN WORKSPACE ↗</b></div>
      </motion.div></AnimatePresence></div>
    </div>
  </section>;
}

export function HowItWorks() {
  const steps=[['01','Create your account','Choose a contractor workspace or a worker profile.'],['02','Add a site and team','Set up the project and bring the right people into the record.'],['03','Log and track the day','Record progress, attendance, materials, and payments as work happens.'],['04','Share or hire','Send a clear report, or post a role and review applicants.']];
  const progress=useRef<HTMLDivElement>(null);
  const reduced=useReducedMotion()??false;
  useLayoutEffect(()=>{
    if(reduced||!progress.current)return;
    const fill=progress.current.querySelector<HTMLElement>('.how-progress-fill');if(!fill)return;
    const tween=gsap.fromTo(fill,{scaleY:0},{scaleY:1,ease:'none',scrollTrigger:{trigger:progress.current,start:'top 65%',end:'bottom 65%',scrub:.6}});
    return()=>{tween.scrollTrigger?.kill();tween.kill();};
  },[reduced]);
  return <section className="how-it-works" id="how-it-works" aria-labelledby="how-title">
    <div className="how-heading" data-motion="reveal"><span className="eyebrow">FROM FIRST LOGIN TO CLEARER HANDOFF</span><h2 id="how-title">Four steps.<br/><i>One connected day.</i></h2><p>Start small and make the project record part of the work your team already does.</p></div>
    <div className="how-steps" ref={progress}><div className="how-progress-track"><i className="how-progress-fill"/></div>{steps.map(([n,title,copy])=><article className="how-step" key={n} data-motion="reveal"><span>{n}</span><div><h3>{title}</h3><p>{copy}</p></div></article>)}</div>
  </section>;
}

export function TrustMarquee() {
  const items=['FREE JOB MARKETPLACE','PDF REPORTS','WHATSAPP SHARING','SITE LOGS','ATTENDANCE & PAYMENTS','BUILT FOR FIELD TEAMS'];
  return <section className="trust-marquee" aria-label="SiteBridge product principles"><div className="trust-marquee-track">{[...items,...items].map((item,index)=><span key={`${item}-${index}`}><i aria-hidden="true"/>{item}</span>)}</div></section>;
}

export function SitebridgeStory() {
  return <section className="sitebridge-story" id="about-sitebridge">
    <div className="sitebridge-story-image" data-motion="reveal"><img src="https://images.unsplash.com/photo-1653280668407-50b18ec4ef42?auto=format&fit=crop&w=1400&q=85" alt="Construction workers measuring and assembling a building structure" loading="lazy"/><span>THE WORK IS REAL. THE RECORD SHOULD BE USEFUL.</span><a href="https://unsplash.com/photos/a-construction-worker-working-on-a-building-under-construction-qNChJd-MhRs" target="_blank" rel="noreferrer">Photo: Shraga Kopstein ↗</a></div>
    <div className="sitebridge-story-copy" data-motion="reveal"><span className="eyebrow">WHY SITEBRIDGE EXISTS</span><h2>Respect the work.<br/><i>Connect the people.</i></h2><p>Construction depends on more than plans. It depends on crews, timely decisions, and clear handoffs between the field and the office.</p><p>SiteBridge is being built to make those everyday connections easier to keep and easier to trust.</p><Link href="/about">Read the SiteBridge story <b>↗</b></Link></div>
  </section>;
}

export function AudienceSections() {
  const audiences = [
    { role: '01 / GENERAL CONTRACTORS', title: 'Keep every moving part visible.', copy: 'Coordinate schedules, crews, costs, and change requests without rebuilding the project picture from scattered updates.', href: '/features', action: 'Explore contractor tools' },
    { role: '02 / FIELD TEAMS & TRADES', title: 'Spend less time chasing details.', copy: 'Get a clear daily brief, record attendance, and keep the latest work information close to the people doing the job.', href: '/signup', action: 'Create a worker profile' },
    { role: '03 / ENTERPRISE BUYERS', title: 'See across sites with confidence.', copy: 'Give project leaders a consistent operating rhythm, traceable approvals, and shared reporting across the portfolio.', href: '/pricing', action: 'View team plans' },
  ];
  const reducedMotion = useReducedMotion() ?? false;
  return <section className="audiences" id="audiences"><div className="audiences-heading"><span>ONE PLATFORM / CLEAR RESPONSIBILITY</span><h2>For the office.<br/><em>For the field.</em></h2></div><div className="audience-list">{audiences.map((item, index) => <motion.article className="audience-row" key={item.role} initial={reducedMotion ? false : { opacity: 0, x: index % 2 === 0 ? -18 : 18 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true, amount: 0.35 }} transition={{ duration: 0.62, ease }}>
    <span>{item.role}</span><div><h3>{item.title}</h3><p>{item.copy}</p><Link href={item.href}>{item.action} <b>↗</b></Link></div>
  </motion.article>)}</div></section>;
}

export function ContactSection() {
  const [form, setForm] = useState({ name: '', email: '', phone: '', subject: 'General Inquiry', message: '' });
  const [submitting, setSubmitting] = useState(false);
  const [status, setStatus] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setStatus(null);
    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Submission failed');
      setStatus({ type: 'success', message: 'Message sent successfully. Our team will contact you shortly.' });
      setForm({ name: '', email: '', phone: '', subject: 'General Inquiry', message: '' });
    } catch (err: any) {
      setStatus({ type: 'error', message: err.message || 'Failed to send message.' });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="contact-section" id="contact" aria-labelledby="contact-heading">
      <div className="contact-container">
        <div className="contact-header" data-motion="reveal">
          <span className="eyebrow">GET IN TOUCH</span>
          <h2 id="contact-heading">Ready to discuss your <i>next site?</i></h2>
          <p>Whether you manage residential builds, commercial contracts, or skilled trades, we are here to support your operations.</p>
        </div>
        <form className="contact-form" onSubmit={handleSubmit} data-motion="reveal">
          {status && (
            <div className={`contact-alert ${status.type}`}>
              {status.message}
            </div>
          )}
          <div className="contact-grid">
            <div className="contact-field">
              <label htmlFor="contact-name">Full Name *</label>
              <input
                id="contact-name"
                type="text"
                required
                value={form.name}
                onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
                placeholder="e.g. Aslam Niazi"
              />
            </div>
            <div className="contact-field">
              <label htmlFor="contact-email">Email Address *</label>
              <input
                id="contact-email"
                type="email"
                required
                value={form.email}
                onChange={e => setForm(f => ({ ...f, email: e.target.value }))}
                placeholder="name@company.com"
              />
            </div>
            <div className="contact-field">
              <label htmlFor="contact-phone">Phone Number</label>
              <input
                id="contact-phone"
                type="tel"
                value={form.phone}
                onChange={e => setForm(f => ({ ...f, phone: e.target.value }))}
                placeholder="+92 300 1234567"
              />
            </div>
            <div className="contact-field">
              <label htmlFor="contact-subject">Topic</label>
              <select
                id="contact-subject"
                value={form.subject}
                onChange={e => setForm(f => ({ ...f, subject: e.target.value }))}
              >
                <option value="General Inquiry">General Inquiry</option>
                <option value="Contractor Onboarding">Contractor Onboarding</option>
                <option value="Workforce & Hiring">Workforce & Hiring</option>
                <option value="Enterprise Solution">Enterprise Solution</option>
              </select>
            </div>
          </div>
          <div className="contact-field full">
            <label htmlFor="contact-message">Your Message *</label>
            <textarea
              id="contact-message"
              required
              rows={4}
              value={form.message}
              onChange={e => setForm(f => ({ ...f, message: e.target.value }))}
              placeholder="Tell us about your project requirements..."
            />
          </div>
          <button type="submit" className="contact-submit" disabled={submitting}>
            {submitting ? 'Sending...' : 'Send Message ↗'}
          </button>
        </form>
      </div>
    </section>
  );
}

export function AiAndAttendanceShowcase() {
  return (
    <section className="sb-showcase-band" id="ai-and-attendance" aria-labelledby="ai-attendance-title">
      <div className="sb-showcase-head" data-motion="reveal">
        <div>
          <span className="eyebrow">INTELLIGENCE &amp; FIELD VERIFICATION</span>
          <h2 id="ai-attendance-title">
            Site intelligence.<br /><i>Hardware-ready attendance.</i>
          </h2>
        </div>
        <p>
          Pair multi-provider AI operations with tamper-resistant QR check-ins across Android phones and dedicated USB/Bluetooth site scanners.
        </p>
      </div>
      <div className="sb-showcase-grid">
        <article className="sb-showcase-card dark" data-motion="reveal">
          <div className="sb-showcase-meta">
            <span>01 / AI SITEBOT &amp; OPERATIONS</span>
            <b>GEMINI · CLAUDE · AGENT PLATFORM</b>
          </div>
          <h3>Advisory intelligence grounded in your project records.</h3>
          <p>
            Public visitors get instant product answers via Gemini, while verified contractors analyze site logs, draft approval workflows, and inspect site photos or receipts.
          </p>
          <div className="sb-showcase-specs">
            <div><span>PUBLIC SUPPORT</span><strong>Gemini 3.8 / 3.5 Flash</strong></div>
            <div><span>MULTIMODAL REVIEW</span><strong>Site photos &amp; receipts</strong></div>
            <div><span>TENANT ISOLATION</span><strong>Strict role &amp; project scope</strong></div>
          </div>
          <Link href="/signup" className="sb-showcase-link">Try SiteBridge AI <b>↗</b></Link>
        </article>
        <article className="sb-showcase-card" data-motion="reveal">
          <div className="sb-showcase-meta">
            <span>02 / QR ATTENDANCE SYSTEM</span>
            <b>ANDROID · USB · BLUETOOTH</b>
          </div>
          <h3>Opaque worker tokens with shift &amp; grace-period enforcement.</h3>
          <p>
            Generate printable QR ID cards containing revocable SHA-256-hashed tokens—never exposing CNIC or phone numbers. Scan via Android camera or dedicated keyboard-wedge hardware.
          </p>
          <div className="sb-showcase-specs">
            <div><span>PRIVACY</span><strong>Zero PII inside QR codes</strong></div>
            <div><span>HARDWARE</span><strong>Camera &amp; keyboard-wedge</strong></div>
            <div><span>AUDIT TRAIL</span><strong>Late, overtime &amp; void history</strong></div>
          </div>
          <Link href="/features#daily-workflow" className="sb-showcase-link">Explore attendance tools <b>↗</b></Link>
        </article>
      </div>
    </section>
  );
}

export function FAQSection() {
  const faqs = [
    { q: 'What is SiteBridge?', a: 'SiteBridge is a unified construction operations platform that connects project owners, general contractors, and trade workers on one transparent system.' },
    { q: 'How does CNIC verification protect contractors?', a: 'Every worker and contractor must complete identity verification. This ensures authentic crew records, prevents ghost workers, and elevates safety standards.' },
    { q: 'Can I generate PDF site reports to share on WhatsApp?', a: 'Yes. Contractors can generate instant PDF site logs and share tamper-evident download links directly with clients or managers via WhatsApp.' },
    { q: 'Does SiteBridge charge commissions on worker wages?', a: 'No. The trade worker job marketplace is commission-free for labor. Contractors only pay for their workspace subscription.' },
    { q: 'How does QR attendance work on site?', a: 'Contractors generate printable QR badges with opaque revocable tokens. Supervisors can scan badges using an Android phone camera or a dedicated USB/Bluetooth QR reader.' }
  ];

  return (
    <section className="faq-section" id="faq" aria-labelledby="faq-title">
      <div className="faq-container">
        <div className="faq-header" data-motion="reveal">
          <span className="eyebrow">COMMON QUESTIONS</span>
          <h2 id="faq-title">Frequently asked <i>questions</i></h2>
        </div>
        <div className="faq-accordion">
          {faqs.map((f, i) => (
            <details className="faq-item" key={i} data-motion="reveal">
              <summary>{f.q} <span aria-hidden="true">+</span></summary>
              <p>{f.a}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
