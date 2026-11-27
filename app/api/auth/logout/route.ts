import {NextResponse} from 'next/server';
import {sessionCookie} from '../../../../lib/auth-server';
import {sameOrigin} from '../../../../lib/security.js';
export async function POST(req:Request){
  if(!sameOrigin(req))return NextResponse.json({error:'Request origin could not be verified.'},{status:403});
  const response=NextResponse.json({ok:true});
  response.cookies.set(sessionCookie,'',{httpOnly:true,secure:process.env.NODE_ENV==='production',sameSite:'lax',path:'/',maxAge:0});
  response.cookies.set('sitebridge_role','',{httpOnly:false,secure:process.env.NODE_ENV==='production',sameSite:'lax',path:'/',maxAge:0});
  return response;
}
