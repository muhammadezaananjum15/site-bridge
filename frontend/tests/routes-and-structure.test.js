/**
 * tests/routes-and-structure.test.js
 *
 * Verifies the unified Next.js SiteBridge architecture:
 * 1. All dashboard role pages (contractor, labor, admin) exist and use LiveWorkspace.
 * 2. Login, signup, and dashboard redirect pages exist.
 * 3. Navigation chrome component exists with required navigation links.
 * 4. LiveWorkspace component exists and contains attendance, job posting, and verification panels.
 * 5. Landing experience components exist with WebGL / Three.js building model and reduced motion.
 * 6. Site styling and design tokens are properly defined in site.css.
 */

import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.resolve(__dirname, '..');

describe('SiteBridge Architecture & Next.js Structure', () => {
  it('confirms all 3 role dashboard pages exist and use LiveWorkspace', () => {
    const roles = ['contractor', 'labor', 'admin'];

    roles.forEach((role) => {
      const fullPath = path.join(rootDir, 'app', 'dashboard', role, 'page.tsx');
      assert.equal(fs.existsSync(fullPath), true, `app/dashboard/${role}/page.tsx must exist`);
      const content = fs.readFileSync(fullPath, 'utf8');
      assert.ok(content.includes('requireRole'), `dashboard/${role} must enforce role authorization`);
      assert.ok(content.includes('LiveWorkspace'), `dashboard/${role} must render LiveWorkspace`);
      assert.ok(content.includes('export default'), `dashboard/${role} must have a default export`);
    });
  });

  it('confirms Login, SignUp, and Dashboard routes exist in app directory', () => {
    const routes = [
      path.join(rootDir, 'app', 'login', 'page.tsx'),
      path.join(rootDir, 'app', 'signup', 'page.tsx'),
      path.join(rootDir, 'app', 'dashboard', 'page.tsx'),
    ];

    routes.forEach((routePath) => {
      assert.equal(fs.existsSync(routePath), true, `${routePath} must exist`);
      const content = fs.readFileSync(routePath, 'utf8');
      assert.ok(content.length > 50, `${routePath} must be populated`);
    });
  });

  it('confirms LoginPage and SignUpPage use secure auth form with backend auth', () => {
    const loginPath = path.join(rootDir, 'app', 'login', 'page.tsx');
    const signupPath = path.join(rootDir, 'app', 'signup', 'page.tsx');
    const authFormPath = path.join(rootDir, 'components', 'auth-form.tsx');
    const formPath = path.join(rootDir, 'components', 'Form.tsx');

    assert.equal(fs.existsSync(authFormPath), true, 'components/auth-form.tsx must exist');
    const formContent = fs.readFileSync(fs.existsSync(formPath) ? formPath : authFormPath, 'utf8');

    assert.ok(formContent.includes('/api/auth/'), 'Auth form must call backend auth API');
    assert.ok(!formContent.includes('DEMO_ACCOUNTS'), 'Auth form must not define hardcoded demo accounts');
    assert.ok(!formContent.includes("password: 'demo'"), 'Auth form must not contain shared test credentials');

    const loginContent = fs.readFileSync(loginPath, 'utf8');
    const signupContent = fs.readFileSync(signupPath, 'utf8');
    assert.ok(loginContent.includes('AuthForm') || loginContent.includes('Form'), 'LoginPage must render AuthForm or Form');
    assert.ok(signupContent.includes('AuthForm') || signupContent.includes('Form'), 'SignUpPage must render AuthForm or Form');
  });

  it('confirms site-chrome.tsx provides navigation links and auth status', () => {
    const navPath = path.join(rootDir, 'components', 'site-chrome.tsx');
    assert.equal(fs.existsSync(navPath), true, 'components/site-chrome.tsx must exist');
    const content = fs.readFileSync(navPath, 'utf8');

    assert.ok(content.includes('SiteBridge'), 'Chrome must display SiteBridge brand');
    assert.ok(content.includes('/features'), 'Chrome must link to features');
    assert.ok(content.includes('/login'), 'Chrome must link to login');
    assert.ok(content.includes('/signup'), 'Chrome must link to signup');
  });

  it('confirms LiveWorkspace component contains full CRUD capabilities', () => {
    const wsPath = path.join(rootDir, 'components', 'live-workspace.tsx');
    assert.equal(fs.existsSync(wsPath), true, 'components/live-workspace.tsx must exist');
    const content = fs.readFileSync(wsPath, 'utf8');

    assert.ok(content.includes('ContractorCrewPanel'), 'LiveWorkspace must include crew and attendance management');
    assert.ok(content.includes('JobsPanel'), 'LiveWorkspace must include job board management');
    assert.ok(content.includes('VerificationPanel'), 'LiveWorkspace must include identity verification panel');
    assert.ok(content.includes('ReviewsPanel'), 'LiveWorkspace must include admin review queue');
    assert.ok(content.includes('cnic'), 'LiveWorkspace must support CNIC identity upload');
  });

  it('confirms LandingExperience renders construction hero with reduced motion support', () => {
    const landingPath = path.join(rootDir, 'components', 'landing-experience.tsx');
    assert.equal(fs.existsSync(landingPath), true, 'components/landing-experience.tsx must exist');
    const content = fs.readFileSync(landingPath, 'utf8');

    assert.ok(content.includes('ConstructionHero'), 'Landing must export ConstructionHero');
    assert.ok(content.includes('useReducedMotion'), 'Must support reduced motion with useReducedMotion');
    assert.ok(content.includes('ProductCarousel'), 'Landing must export ProductCarousel');
    assert.ok(content.includes('SiteMission'), 'Landing must export SiteMission');
    assert.ok(content.includes('StickyFeatureStory'), 'Landing must export StickyFeatureStory');
  });

  it('confirms site styling includes responsive design tokens and layout rules', () => {
    const cssPath = path.join(rootDir, 'app', 'landing.css');
    assert.equal(fs.existsSync(cssPath), true, 'app/landing.css must exist');
    const content = fs.readFileSync(cssPath, 'utf8');

    assert.ok(content.includes('--sb-accent:'), 'Must define accent color token');
    assert.ok(content.includes('--sb-ink:'), 'Must define dark ink surface token');
    assert.ok(content.includes('clamp('), 'Must utilize clamp for responsive fluid sizing');
    assert.ok(content.includes('prefers-reduced-motion'), 'Must handle prefers-reduced-motion in styles');
  });
});
