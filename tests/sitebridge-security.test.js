import {describe,it} from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {assistantSchema,loginSchema,reportPdfSchema,signupSchema,whatsappShareSchema,workspaceActionSchema} from '../sitebridge-next/lib/schemas.js';
import {dashboardFor,hasRoleAccess,sameOrigin} from '../sitebridge-next/lib/security.js';

describe('authentication input validation',()=>{
  it('accepts a valid login and rejects malformed or weak credentials',()=>{
    assert.equal(loginSchema.safeParse({email:'person@example.com',password:'long-enough-test-password'}).success,true);
    assert.equal(loginSchema.safeParse({email:'no-at-sign',password:'long-enough-test-password'}).success,false);
    assert.equal(loginSchema.safeParse({email:'person@example.com',password:'short'}).success,false);
  });
  it('allows only self-serve roles during signup',()=>{
    const base={name:'Taylor Example',email:'taylor@example.com',password:'long-enough-test-password'};
    assert.equal(signupSchema.safeParse({...base,role:'contractor'}).success,true);
    assert.equal(signupSchema.safeParse({...base,role:'labor'}).success,true);
    assert.equal(signupSchema.safeParse({...base,role:'admin'}).success,false);
    assert.equal(signupSchema.safeParse({...base,email:'bad',name:'x'}).success,false);
  });
  it('validates and bounds workspace submissions',()=>{
    assert.equal(workspaceActionSchema.safeParse({action:'note',value:'Review the project update.'}).success,true);
    assert.equal(workspaceActionSchema.safeParse({action:'note',value:'  '}).success,false);
    assert.equal(workspaceActionSchema.safeParse({action:'note',value:'x'.repeat(501)}).success,false);
    assert.equal(workspaceActionSchema.safeParse({action:'root',value:'request admin'}).success,false);
    assert.equal(workspaceActionSchema.safeParse({action:'site-log',log:{projectName:'North Quarter',date:'2026-11-12',period:'daily',summary:'Concrete poured on level three.',workersPresent:18,materials:'Cement, rebar'}}).success,true);
    assert.equal(workspaceActionSchema.safeParse({action:'site-log',log:{projectName:'',date:'bad',period:'daily',summary:'x',workersPresent:-1,materials:''}}).success,false);
    assert.equal(workspaceActionSchema.safeParse({action:'job-post',job:{title:'Mason',trade:'Masonry',location:'Lahore',openings:2,description:'Experienced mason for a commercial site.'}}).success,true);
    assert.equal(workspaceActionSchema.safeParse({action:'job-post',job:{title:'x',trade:'',location:'',openings:0,description:'short'}}).success,false);
  });
  it('validates assistant questions and report service requests',()=>{
    assert.equal(assistantSchema.safeParse({message:'How can a contractor create a report?'}).success,true);
    assert.equal(assistantSchema.safeParse({message:'  '}).success,false);
    assert.equal(assistantSchema.safeParse({message:'x'.repeat(1201)}).success,false);
    assert.equal(reportPdfSchema.safeParse({logId:'log-42',period:'weekly'}).success,true);
    assert.equal(reportPdfSchema.safeParse({logId:'',period:'yearly'}).success,false);
    assert.equal(whatsappShareSchema.safeParse({logId:'log-42',period:'daily',recipient:'+92 300 1234567'}).success,true);
    assert.equal(whatsappShareSchema.safeParse({logId:'log-42',period:'daily',recipient:'javascript:alert(1)'}).success,false);
  });
});

describe('role-protected dashboards',()=>{
  for(const [role,path] of [['contractor','/dashboard/contractor'],['labor','/dashboard/labor'],['admin','/dashboard/admin']]){
    it(`routes ${role} to its own workspace`,()=>assert.equal(dashboardFor(role),path));
    it(`blocks ${role} from another role workspace`,()=>{
      const other=['contractor','labor','admin'].find(candidate=>candidate!==role);
      assert.equal(hasRoleAccess(`/dashboard/${other}`,role),false);
      assert.equal(hasRoleAccess(path,role),true);
    });
  }
  it('keeps authorization in both middleware and server-rendered pages',async()=>{
    const middleware=await readFile(new URL('../sitebridge-next/middleware.ts',import.meta.url),'utf8');
    const auth=await readFile(new URL('../sitebridge-next/lib/auth-server.ts',import.meta.url),'utf8');
    assert.match(middleware,/hasRoleAccess\(path,role\)/);
    assert.match(middleware,/AUTH_BACKEND_URL/);
    assert.match(auth,/requireRole/);
    assert.match(auth,/!roles\.includes\(user\.role\)/);
    const workspaceApi=await readFile(new URL('../sitebridge-next/app/api/workspace/action/route.ts',import.meta.url),'utf8');
    assert.match(workspaceApi,/user\.role==='contractor'/);
    assert.match(workspaceApi,/user\.role==='labor'/);
    const reports=await readFile(new URL('../sitebridge-next/lib/report-handler.ts',import.meta.url),'utf8');
    assert.match(reports,/user\.role !== 'contractor' && user\.role !== 'admin'/);
  });
});

describe('same-origin state changes and secure auth flow',()=>{
  it('rejects cross-origin or absent-origin requests',()=>{
    assert.equal(sameOrigin(new Request('https://site.test/api/auth/login',{headers:{origin:'https://site.test'}})),true);
    assert.equal(sameOrigin(new Request('https://site.test/api/auth/login',{headers:{origin:'https://attacker.test'}})),false);
    assert.equal(sameOrigin(new Request('https://site.test/api/auth/login')),false);
  });
  it('keeps session tokens server-only and attaches protected cookies',async()=>{
    const route=await readFile(new URL('../sitebridge-next/app/api/auth/[mode]/route.ts',import.meta.url),'utf8');
    assert.match(route,/httpOnly:true/);
    assert.match(route,/sameSite:'lax'/);
    assert.match(route,/secure:process\.env\.NODE_ENV==='production'/);
    assert.doesNotMatch(route,/localStorage|sessionStorage/);
    const form=await readFile(new URL('../sitebridge-next/components/auth-form.tsx',import.meta.url),'utf8');
    assert.ok(form.includes('fetch(`/api/auth/${mode}`'));
    assert.doesNotMatch(form,/accessToken|AUTH_BACKEND_URL/);
    assert.match(route,/backendAuthService\.signIn/);
    assert.match(route,/backendAuthService\.signUp/);
  });
});

describe('GSAP lifecycle cleanup',()=>{
  it('cleans hover listeners without referencing the context before initialization',async()=>{
    const motion=await readFile(new URL('../sitebridge-next/components/motion-page.tsx',import.meta.url),'utf8');
    assert.match(motion,/const cleanups:Array<\(\)=>void>=\[\]/);
    assert.match(motion,/cleanups\.push\(/);
    assert.match(motion,/cleanups\.forEach\(cleanup=>cleanup\(\)\);ctx\.revert\(\)/);
    assert.doesNotMatch(motion,/ctx\.add\(/);
  });
});
