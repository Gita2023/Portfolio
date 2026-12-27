import { createHmac, timingSafeEqual, randomUUID } from 'node:crypto';
const BASE='https://api-m.sandbox.paypal.com';
const catalog={
 'bi-basic:m':{amount:'13.00',interval:'MONTH',env:'PAYPAL_SANDBOX_BASIC_MONTHLY'},
 'bi-basic:y':{amount:'130.00',interval:'YEAR',env:'PAYPAL_SANDBOX_BASIC_YEARLY'},
 'bi-pro:m':{amount:'26.00',interval:'MONTH',env:'PAYPAL_SANDBOX_PRO_MONTHLY'},
 'bi-pro:y':{amount:'260.00',interval:'YEAR',env:'PAYPAL_SANDBOX_PRO_YEARLY'},
 'bi-business:m':{amount:'66.00',interval:'MONTH',env:'PAYPAL_SANDBOX_BUSINESS_MONTHLY'},
 'bi-business:y':{amount:'660.00',interval:'YEAR',env:'PAYPAL_SANDBOX_BUSINESS_YEARLY'}
};
const env=k=>globalThis.Netlify?.env?.get(k)||'';
const enabled=()=>env('PAYPAL_SANDBOX_ENABLED')==='true'&&!!env('PAYPAL_SANDBOX_CLIENT_ID')&&!!env('PAYPAL_SANDBOX_CLIENT_SECRET')&&env('PAYPAL_SANDBOX_STATE_SECRET').length>=32;
const plans=()=>enabled()?Object.keys(catalog).filter(k=>/^P-[A-Z0-9]+$/.test(env(catalog[k].env))):[];
function response(data,status=200,headers={}){return Response.json(data,{status,headers:{'Cache-Control':'no-store','X-Content-Type-Options':'nosniff',...headers}})}
const sign=s=>createHmac('sha256',env('PAYPAL_SANDBOX_STATE_SECRET')).update(s).digest('base64url');
function state(data){const s=Buffer.from(JSON.stringify(data)).toString('base64url');return s+'.'+sign(s)}
function readState(req){try{const token=(req.headers.get('cookie')||'').split(';').map(v=>v.trim()).find(v=>v.startsWith('ormita_pp_test='))?.split('=')[1];if(!token)return null;const [s,h]=token.split('.');if(!s||!h)return null;const a=Buffer.from(h),b=Buffer.from(sign(s));if(a.length!==b.length||!timingSafeEqual(a,b))return null;const d=JSON.parse(Buffer.from(s,'base64url'));return d.exp>Date.now()&&/^I-[A-Z0-9]+$/.test(d.id)?d:null}catch{return null}}
async function token(){const res=await fetch(BASE+'/v1/oauth2/token',{method:'POST',headers:{Authorization:'Basic '+Buffer.from(env('PAYPAL_SANDBOX_CLIENT_ID')+':'+env('PAYPAL_SANDBOX_CLIENT_SECRET')).toString('base64'),'Content-Type':'application/x-www-form-urlencoded'},body:'grant_type=client_credentials',signal:AbortSignal.timeout(10000)});if(!res.ok)throw Error('token');const d=await res.json();if(!d.access_token)throw Error('token');return d.access_token}
async function api(path,access,options={}){const res=await fetch(BASE+path,{...options,headers:{Authorization:'Bearer '+access,'Content-Type':'application/json',...(options.headers||{})},signal:AbortSignal.timeout(12000)});if(!res.ok)throw Error('PayPal API');return res.json()}
export default async function handler(req){
 const url=new URL(req.url);
 if(req.method==='GET'&&!url.searchParams.has('status'))return response({mode:'sandbox',live:false,plans:plans()});
 if(!enabled())return response({error:'Sandbox not configured'},503);
 try{
  if(req.method==='GET'&&url.searchParams.has('status')){
    const d=readState(req);if(!d)return response({error:'No test session'},401);
    const sub=await api('/v1/billing/subscriptions/'+encodeURIComponent(d.id),await token());
    if(sub.plan_id!==d.plan)return response({error:'Plan mismatch'},409);
    return response({mode:'sandbox',status:sub.status,live:false,entitlement:false});
  }
  if(req.method!=='POST')return response({error:'Method not allowed'},405);
  if(req.headers.get('origin')!==url.origin||!req.headers.get('content-type')?.startsWith('application/json'))return response({error:'Origin or content type'},403);
  if(!/^(?:ormita|[a-z0-9-]+--ormita)\.netlify\.app$/.test(url.hostname)||url.protocol!=='https:')return response({error:'Invalid checkout host'},403);
  const raw=await req.text();if(raw.length>500)return response({error:'Request too large'},413);
  let data;try{data=JSON.parse(raw)}catch{return response({error:'Invalid JSON'},400)}
  const key=data?.service+':'+data?.cycle;if(!plans().includes(key))return response({error:'Plan not configured'},400);
  const spec=catalog[key],plan=env(spec.env),access=await token();
  const p=await api('/v1/billing/plans/'+encodeURIComponent(plan),access);
  const cycles=p.billing_cycles||[],regular=cycles[0],price=regular?.pricing_scheme?.fixed_price;
  if(p.status!=='ACTIVE'||cycles.length!==1||regular?.tenure_type!=='REGULAR'||regular?.frequency?.interval_unit!==spec.interval||regular?.frequency?.interval_count!==1||price?.currency_code!=='USD'||Number(price?.value)!==Number(spec.amount)||Number(p.payment_preferences?.setup_fee?.value||0)!==0)return response({error:'Configured plan terms do not match catalog'},409);
  const sub=await api('/v1/billing/subscriptions',access,{method:'POST',headers:{'PayPal-Request-Id':randomUUID()},body:JSON.stringify({plan_id:plan,quantity:'1',application_context:{brand_name:'ORMITA Sandbox',user_action:'SUBSCRIBE_NOW',shipping_preference:'NO_SHIPPING',return_url:url.origin+'/payments.html?sandbox=return',cancel_url:url.origin+'/payments.html?sandbox=cancel'}})});
  const link=sub.links?.find(l=>l.rel==='approve')?.href,approval=new URL(link);
  if(!/^I-[A-Z0-9]+$/.test(sub.id)||approval.protocol!=='https:'||approval.hostname!=='www.sandbox.paypal.com')throw Error('Invalid response');
  return response({approvalUrl:approval.href,mode:'sandbox'},200,{'Set-Cookie':'ormita_pp_test='+state({id:sub.id,plan,exp:Date.now()+3600000})+'; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=3600'});
 }catch{return response({error:'Sandbox request failed'},502)}
}
export const config={rateLimit:{action:'rate_limit',aggregateBy:'ip',windowSize:60,windowLimit:15}};
