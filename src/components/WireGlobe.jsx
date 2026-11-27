/**
 * WireGlobe — Three.js wireframe sphere (globe) used in demo page heroes.
 *
 * Renders a slowly-rotating wireframe sphere with an amber accent glow ring.
 * prefers-reduced-motion: static frame, no rotation.
 *
 * Props:
 *   className — extra CSS classes on the mount div
 *   style     — extra inline styles on the mount div
 *   color     — wireframe line color (default '#FFAA00')
 *   opacity   — wireframe opacity (default 0.35)
 */
import React, { useCallback } from 'react';
import * as THREE from 'three';
import WebGLCanvas from './WebGLCanvas';

export default function WireGlobe({
  className = '',
  style = {},
  color = '#FFAA00',
  opacity = 0.35,
}) {
  const setup = useCallback(
    ({ scene, camera }) => {
      camera.position.z = 3.2;

      // ── Wireframe sphere ────────────────────────────────────
      const sphereGeo = new THREE.SphereGeometry(1, 32, 32);
      const wireMat = new THREE.MeshBasicMaterial({
        color: new THREE.Color(color),
        wireframe: true,
        transparent: true,
        opacity,
      });
      const globe = new THREE.Mesh(sphereGeo, wireMat);
      scene.add(globe);

      // ── Inner solid sphere (dark) ───────────────────────────
      const innerGeo = new THREE.SphereGeometry(0.97, 24, 24);
      const innerMat = new THREE.MeshBasicMaterial({
        color: new THREE.Color('#0D0C0B'),
        transparent: true,
        opacity: 0.85,
      });
      const inner = new THREE.Mesh(innerGeo, innerMat);
      scene.add(inner);

      // ── Equatorial ring ─────────────────────────────────────
      const ringGeo = new THREE.TorusGeometry(1.22, 0.004, 4, 80);
      const ringMat = new THREE.MeshBasicMaterial({
        color: new THREE.Color(color),
        transparent: true,
        opacity: 0.5,
      });
      const ring = new THREE.Mesh(ringGeo, ringMat);
      ring.rotation.x = Math.PI / 2;
      scene.add(ring);

      // ── Inclined orbit ring ─────────────────────────────────
      const orbit = ring.clone();
      orbit.rotation.x = Math.PI / 3.5;
      orbit.rotation.y = Math.PI / 6;
      const orbitMat = ringMat.clone();
      orbitMat.opacity = 0.25;
      orbit.material = orbitMat;
      scene.add(orbit);

      // ── Ambient light so inner sphere isn't pure black ──────
      const ambient = new THREE.AmbientLight(0xffffff, 0.15);
      scene.add(ambient);

      let t = 0;

      return {
        update: (delta) => {
          t += delta;
          globe.rotation.y = t * 0.18;
          globe.rotation.x = Math.sin(t * 0.07) * 0.12;
          ring.rotation.z = t * 0.08;
          orbit.rotation.z = -t * 0.05;
        },
        cleanup: () => {
          [sphereGeo, wireMat, innerGeo, innerMat, ringGeo, ringMat, orbitMat].forEach(
            (d) => d.dispose?.(),
          );
          scene.clear();
        },
      };
    },
    [color, opacity],
  );

  return (
    <WebGLCanvas
      setup={setup}
      className={className}
      style={style}
      aria-label="Animated wireframe globe"
    />
  );
}

