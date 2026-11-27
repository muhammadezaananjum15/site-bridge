/**
 * tests/routes-and-structure.test.js
 *
 * Verifies that:
 * 1. All demo routes (demo-contractor, demo-labour, demo-admin) are registered in App.jsx.
 * 2. Curvature line components (ArcDown, ArcUp, WaveDivider, DeepArcDown, DeepArcUp) exist.
 * 3. Three.js / WebGL component files exist and export components properly.
 * 4. Responsive design tokens are present in tokens.css.
 */

import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.resolve(__dirname, '..');

describe('SiteBridge Architecture & Demo Pages', () => {
  it('confirms all 3 demo page files exist and are populated', () => {
    const pages = [
      'ContractorDemoPage.jsx',
      'LabourDemoPage.jsx',
      'AdminDemoPage.jsx',
    ];

    pages.forEach((page) => {
      const fullPath = path.join(rootDir, 'src', 'pages', page);
      assert.equal(fs.existsSync(fullPath), true, `${page} must exist in src/pages/`);
      const content = fs.readFileSync(fullPath, 'utf8');
      assert.ok(content.length > 500, `${page} must have substantial production code`);
      assert.ok(content.includes('export default function'), `${page} must have a default export`);
    });
  });

  it('confirms App.jsx registers demo routes in the route whitelist', () => {
    const appPath = path.join(rootDir, 'src', 'App.jsx');
    const content = fs.readFileSync(appPath, 'utf8');

    assert.ok(content.includes("'demo-contractor'"), 'App.jsx must route demo-contractor');
    assert.ok(content.includes("'demo-labour'"), 'App.jsx must route demo-labour');
    assert.ok(content.includes("'demo-admin'"), 'App.jsx must route demo-admin');
    assert.ok(content.includes("'login'"), 'App.jsx must route login');
    assert.ok(content.includes("'signup'"), 'App.jsx must route signup');
  });

  it('confirms LoginPage and SignUpPage do not include client-side demo credentials', () => {
    const loginPath = path.join(rootDir, 'src', 'pages', 'LoginPage.jsx');
    const signupPath = path.join(rootDir, 'src', 'pages', 'SignUpPage.jsx');

    assert.equal(fs.existsSync(loginPath), true, 'LoginPage.jsx must exist');
    assert.equal(fs.existsSync(signupPath), true, 'SignUpPage.jsx must exist');

    const loginContent = fs.readFileSync(loginPath, 'utf8');
    const signupContent = fs.readFileSync(signupPath, 'utf8');

    assert.ok(loginContent.includes('await login('), 'LoginPage must use the configured auth provider');
    assert.ok(!loginContent.includes('DEMO_ACCOUNTS'), 'LoginPage must not define demo accounts');
    assert.ok(!loginContent.includes("password: 'demo'"), 'LoginPage must not contain a shared password');
    assert.ok(signupContent.includes('await signup('), 'SignUpPage must use the configured auth provider');
    assert.ok(!signupContent.includes('PRESET_PROFILES'), 'SignUpPage must not contain preset account data');
    assert.ok(!signupContent.includes('loginDemoUser'), 'SignUpPage must not simulate successful account creation');
  });

  it('confirms Navbar.jsx includes the Demo dropdown and links', () => {
    const navPath = path.join(rootDir, 'src', 'components', 'Navbar.jsx');
    const content = fs.readFileSync(navPath, 'utf8');

    assert.ok(content.includes('DEMO_LINKS'), 'Navbar must define DEMO_LINKS');
    assert.ok(content.includes('demo-contractor'), 'Navbar must link to demo-contractor');
    assert.ok(content.includes('demo-labour'), 'Navbar must link to demo-labour');
    assert.ok(content.includes('demo-admin'), 'Navbar must link to demo-admin');
  });

  it('confirms SectionDividers.jsx exports all required curvature divider variants', () => {
    const dividerPath = path.join(rootDir, 'src', 'components', 'SectionDividers.jsx');
    const content = fs.readFileSync(dividerPath, 'utf8');

    assert.ok(content.includes('export function ArcDown'), 'Must export ArcDown');
    assert.ok(content.includes('export function ArcUp'), 'Must export ArcUp');
    assert.ok(content.includes('export function WaveDivider'), 'Must export WaveDivider');
    assert.ok(content.includes('export function DeepArcDown'), 'Must export DeepArcDown');
    assert.ok(content.includes('export function DeepArcUp'), 'Must export DeepArcUp');
  });

  it('confirms WebGL / Three.js components exist and handle errors/cleanup', () => {
    const canvasPath = path.join(rootDir, 'src', 'components', 'WebGLCanvas.jsx');
    assert.equal(fs.existsSync(canvasPath), true, 'WebGLCanvas.jsx must exist');
    const content = fs.readFileSync(canvasPath, 'utf8');

    assert.ok(content.includes('prefersReducedMotion'), 'WebGLCanvas must check reduced motion');
    assert.ok(content.includes('renderer.dispose()'), 'WebGLCanvas must clean up WebGL resources');
    assert.ok(content.includes('ResizeObserver'), 'WebGLCanvas must adapt responsively with ResizeObserver');
  });

  it('confirms design tokens include responsive spacing and accent colors', () => {
    const tokensPath = path.join(rootDir, 'src', 'design', 'tokens.css');
    const content = fs.readFileSync(tokensPath, 'utf8');

    assert.ok(content.includes('--accent:'), 'Must define primary accent');
    assert.ok(content.includes('--font-display:'), 'Must define display font');
    assert.ok(content.includes('--font-mono:'), 'Must define monospace font');
    assert.ok(content.includes('clamp('), 'Must utilize clamp for responsive sizing');
  });
});

