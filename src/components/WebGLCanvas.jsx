/**
 * WebGLCanvas — Reusable Three.js canvas host component.
 *
 * Renders a Three.js scene into a <canvas> element sized to its container.
 * The caller provides a `setup` function that receives `{ scene, camera, renderer }`
 * and returns an optional `{ update(delta), cleanup() }` object.
 *
 * prefers-reduced-motion: when set, the render loop is replaced by a single
 * still frame so the scene is visible but nothing moves.
 *
 * @example
 * <WebGLCanvas
 *   className="hero-canvas"
 *   setup={({ scene, camera, renderer }) => {
 *     // add meshes to scene, configure camera…
 *     return {
 *       update: (delta) => { mesh.rotation.y += delta * 0.5; },
 *       cleanup: () => { geometry.dispose(); material.dispose(); },
 *     };
 *   }}
 * />
 */
import React, { useRef, useEffect, useCallback } from 'react';
import * as THREE from 'three';

/** True when the user has opted into reduced motion. */
const prefersReducedMotion = () =>
  typeof window !== 'undefined' &&
  window.matchMedia('(prefers-reduced-motion: reduce)').matches;

export default function WebGLCanvas({
  setup,
  className = '',
  style = {},
  'aria-label': ariaLabel = 'Interactive 3D visualisation',
}) {
  const mountRef = useRef(null);

  // Stable ref for the setup callback so the effect doesn't re-run on rerenders
  const setupRef = useRef(setup);
  useEffect(() => { setupRef.current = setup; }, [setup]);

  useEffect(() => {
    const mount = mountRef.current;
    if (!mount) return;

    // ── Renderer ────────────────────────────────────────────────
    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      powerPreference: 'low-power',
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(mount.clientWidth, mount.clientHeight);
    renderer.setClearColor(0x000000, 0);
    mount.appendChild(renderer.domElement);

    // ── Scene & Camera ───────────────────────────────────────────
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(
      50,
      mount.clientWidth / mount.clientHeight,
      0.1,
      1000,
    );
    camera.position.z = 5;

    // ── User setup ───────────────────────────────────────────────
    const userHooks = setupRef.current?.({ scene, camera, renderer }) ?? {};
    const { update, cleanup } = userHooks;

    // ── Render loop ──────────────────────────────────────────────
    let animFrameId;
    let lastTime = performance.now();
    const reduced = prefersReducedMotion();

    const tick = (now) => {
      animFrameId = requestAnimationFrame(tick);
      const delta = Math.min((now - lastTime) / 1000, 0.1); // cap at 100 ms
      lastTime = now;
      if (update && !reduced) update(delta);
      renderer.render(scene, camera);
    };

    // Single still frame for reduced-motion users
    if (reduced) {
      renderer.render(scene, camera);
    } else {
      animFrameId = requestAnimationFrame(tick);
    }

    // ── Resize observer ─────────────────────────────────────────
    const ro = new ResizeObserver(() => {
      const w = mount.clientWidth;
      const h = mount.clientHeight;
      if (!w || !h) return;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
      if (reduced) renderer.render(scene, camera); // re-render still frame
    });
    ro.observe(mount);

    // ── Cleanup ──────────────────────────────────────────────────
    return () => {
      cancelAnimationFrame(animFrameId);
      ro.disconnect();
      cleanup?.();
      renderer.dispose();
      if (mount.contains(renderer.domElement)) {
        mount.removeChild(renderer.domElement);
      }
    };
  }, []); // runs once on mount

  return (
    <div
      ref={mountRef}
      className={`webgl-canvas-host${className ? ` ${className}` : ''}`}
      style={{ width: '100%', height: '100%', overflow: 'hidden', ...style }}
      role="img"
      aria-label={ariaLabel}
    />
  );
}

