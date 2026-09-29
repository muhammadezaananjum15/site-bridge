import React, { useEffect, useRef, useState } from 'react';

/** A scroll-triggered three-step build: foundation, structure, then completion. */
export default function BuildingPhases({ compact = false, dark = false, label = 'FROM UPDATE TO OUTCOME' }) {
  const ref = useRef(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const node = ref.current;
    if (!node) return undefined;
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) { setVisible(true); observer.disconnect(); }
    }, { threshold: 0.25 });
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={ref} className={`build-phases ${compact ? 'is-compact' : ''} ${dark ? 'is-dark' : ''} ${visible ? 'is-visible' : ''}`} aria-label="Three phases of a building being assembled">
      <div className="build-phases__copy"><span>01 / CAPTURE</span><span>02 / ORGANISE</span><span>03 / BUILD</span></div>
      <div className="build-phases__scene">
        <div className="build-phases__ground" />
        <div className="build-phases__crane"><i /><b /><em /></div>
        <div className="build-phases__tower">
          {Array.from({ length: 18 }, (_, index) => <i key={index} className={`phase-block p${Math.floor(index / 6) + 1}`} />)}
        </div>
      </div>
      <p>{label}</p>
    </div>
  );
}
