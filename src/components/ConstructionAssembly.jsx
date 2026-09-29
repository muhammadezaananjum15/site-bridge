import React from 'react';

/**
 * A small, CSS-only construction scene. The blocks assemble into a building so
 * the motion reinforces the product story without adding a heavy media asset.
 */
export default function ConstructionAssembly() {
  return (
    <div className="construction-assembly" aria-hidden="true">
      <div className="assembly-sun" />
      <div className="assembly-crane">
        <span className="assembly-crane-mast" />
        <span className="assembly-crane-arm" />
        <span className="assembly-crane-cable" />
        <span className="assembly-crane-hook" />
      </div>
      <div className="assembly-site-line" />
      <div className="assembly-building">
        {Array.from({ length: 20 }, (_, index) => (
          <span key={index} className={`assembly-block block-${index + 1}`} />
        ))}
      </div>
      <span className="assembly-label">SITEBRIDGE / BUILD IN PROGRESS</span>
    </div>
  );
}
