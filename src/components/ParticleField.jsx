/**
 * ParticleField — Three.js particle system for hero backgrounds.
 *
 * Renders a field of small amber/white point particles that drift slowly.
 * prefers-reduced-motion: renders a static frame, no animation.
 *
 * Props:
 *   count      — number of particles (default 400)
 *   color      — hex color (default '#FFAA00')
 *   accentColor— secondary color mixed in (default '#FFFFFF')
 *   className  — extra CSS classes on the mount div
 *   style      — extra inline styles
 */
import React, { useCallback } from 'react';
import * as THREE from 'three';
import WebGLCanvas from './WebGLCanvas';

export default function ParticleField({
  count = 400,
  color = '#FFAA00',
  accentColor = '#FFFFFF',
  className = '',
  style = {},
}) {
  const setup = useCallback(
    ({ scene, camera }) => {
      camera.position.z = 4;

      // ── Geometry ────────────────────────────────────────────
      const positions = new Float32Array(count * 3);
      const colors = new Float32Array(count * 3);
      const sizes = new Float32Array(count);

      const baseColor = new THREE.Color(color);
      const alt = new THREE.Color(accentColor);

      for (let i = 0; i < count; i++) {
        // Spread particles in a wide box
        positions[i * 3]     = (Math.random() - 0.5) * 14;
        positions[i * 3 + 1] = (Math.random() - 0.5) * 10;
        positions[i * 3 + 2] = (Math.random() - 0.5) * 6;

        // Mix amber and white
        const c = Math.random() > 0.6 ? alt : baseColor;
        colors[i * 3]     = c.r;
        colors[i * 3 + 1] = c.g;
        colors[i * 3 + 2] = c.b;

        sizes[i] = Math.random() * 3 + 1;
      }

      const geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
      geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
      geo.setAttribute('size', new THREE.BufferAttribute(sizes, 1));

      // ── Shader material for round particles ─────────────────
      const mat = new THREE.PointsMaterial({
        size: 0.04,
        vertexColors: true,
        transparent: true,
        opacity: 0.7,
        sizeAttenuation: true,
        depthWrite: false,
      });

      const points = new THREE.Points(geo, mat);
      scene.add(points);

      // Store original positions for drift
      const origPos = Float32Array.from(positions);
      let t = 0;

      return {
        update: (delta) => {
          t += delta;
          const posAttr = geo.attributes.position;
          for (let i = 0; i < count; i++) {
            const ix = i * 3;
            // Gentle sine-wave drift per particle
            posAttr.array[ix + 1] =
              origPos[ix + 1] + Math.sin(t * 0.3 + i * 0.4) * 0.08;
            posAttr.array[ix] =
              origPos[ix] + Math.cos(t * 0.2 + i * 0.3) * 0.05;
          }
          posAttr.needsUpdate = true;
          points.rotation.y = t * 0.01;
        },
        cleanup: () => {
          geo.dispose();
          mat.dispose();
          scene.remove(points);
        },
      };
    },
    [count, color, accentColor],
  );

  return (
    <WebGLCanvas
      setup={setup}
      className={className}
      style={style}
      aria-label="Animated particle field background"
    />
  );
}

