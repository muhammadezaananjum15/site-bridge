import 'server-only';
import { createHash, randomBytes } from 'node:crypto';
import bcrypt from 'bcryptjs';
import {cookies} from 'next/headers';
import {redirect} from 'next/navigation';
import type {UserRole} from './auth-types';
import {getDatabase} from './mongodb';
const cookieName='sitebridge_session';
const sessionLifetimeMs = 7 * 24 * 60 * 60 * 1000;
export const sessionCookie=cookieName;
export class LocalAuthError extends Error {
  constructor(message:string, readonly status:number) { super(message); this.name='LocalAuthError'; }
}
const tokenHash = (token:string) => createHash('sha256').update(token).digest('hex');
function sessionUser(user:any) {
  return { id:user._id.toString(), email:user.email, name:user.name, role:user.role as UserRole,
    contractorType:user.contractorType, laborType:user.laborType, companyName:user.companyName, companyId:user.companyId?.toString?.() || null,
    verificationStatus:user.verificationStatus || 'unsubmitted', trade:user.trade, city:user.city };
}
async function issueSession(db:any,user:any) {
  const token=randomBytes(32).toString('base64url');
  const expiresAt=new Date(Date.now()+sessionLifetimeMs);
  await db.collection('sessions').insertOne({tokenHash:tokenHash(token),userId:user._id,expiresAt,createdAt:new Date()});
  return {accessToken:token,user:sessionUser(user)};
}
export async function signUpWithDatabase(input:{name:string;email:string;password:string;role:'contractor'|'labor';contractorType?:'local'|'company';laborType?:'local'|'company';companyName?:string;phone?:string;city?:string;trade?:string}) {
  const db=await getDatabase(); const email=input.email.trim().toLowerCase(); const now=new Date();
  const user:any={email,name:input.name.trim(),passwordHash:await bcrypt.hash(input.password,12),role:input.role,
    contractorType:input.role==='contractor'?input.contractorType:undefined,
    laborType:input.role==='labor'?(input.laborType || 'local'):undefined,
    companyName:(input.role==='contractor'&&input.contractorType==='company')||(input.role==='labor'&&input.laborType==='company')?input.companyName?.trim():undefined,
    trade:input.role==='labor'?input.trade?.trim()||undefined:undefined,
    phone:input.phone?.trim()||undefined,city:input.city?.trim()||undefined,
    verificationStatus:'unsubmitted',accountStatus:'active',createdAt:now,updatedAt:now};
  try { const created=await db.collection('users').insertOne(user); user._id=created.insertedId; }
  catch(error:any) { if(error?.code===11000) throw new LocalAuthError('An account with this email already exists.',409); throw error; }
  return issueSession(db,user);
}
export async function signInWithDatabase(input:{email:string;password:string}) {
  const db=await getDatabase(); const user=await db.collection('users').findOne({email:input.email.trim().toLowerCase()});
  if(!user||!(await bcrypt.compare(input.password,user.passwordHash))) throw new LocalAuthError('Email or password is incorrect.',401);
  if(user.accountStatus==='suspended') throw new LocalAuthError('This account is suspended. Contact SiteBridge support.',403);
  return issueSession(db,user);
}
export async function verifyToken(token:string){if(!token||token.length>100)return null;const db=await getDatabase();const session=await db.collection('sessions').findOne({tokenHash:tokenHash(token),expiresAt:{$gt:new Date()}});if(!session)return null;const user=await db.collection('users').findOne({_id:session.userId},{projection:{passwordHash:0}});if(!user||user.accountStatus==='suspended')return null;return sessionUser(user);}
export async function requireRole(roles:UserRole[]){const jar=await cookies();const token=jar.get(cookieName)?.value;if(!token)redirect('/login');const user=await verifyToken(token);if(!user)redirect('/login?error=session');if(!roles.includes(user.role))redirect('/unauthorized');return user;}
export async function backendFetch(path:string,init:RequestInit={}){const base=process.env.AUTH_BACKEND_URL;if(!base)throw new Error('The workspace API is not configured. Start the app with `npm run dev` so the database API is available.');return fetch(new URL(path.replace(/^\//,''),base.endsWith('/')?base:`${base}/`),{...init,cache:'no-store',signal:AbortSignal.timeout(8000)});}
