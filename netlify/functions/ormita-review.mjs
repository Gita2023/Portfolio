import { createHash } from "node:crypto";

// Read-only route for already-verified synthetic review samples.
// No payment, entitlement, production worker or construction approval is granted.
const SECURITY={"Cache-Control":"private, no-store","X-Content-Type-Options":"nosniff"};
const response=(status,obj)=>Response.json(obj,{status,headers:SECURITY});
export function makeHandler({fetcher=fetch,projectUrl,publishableKey}){
 return async function(req){
  if(req.method!=="GET") return response(405,{error:"method_not_allowed"});
  const a=req.headers.get("authorization")||"";
  if(!/^Bearer [A-Za-z0-9_=-]+\.[A-Za-z0-9_=-]+\.[A-Za-z0-9_=-]+$/.test(a)||a.length>8192) return response(401,{error:"authentication_required"});
  if(!projectUrl||!publishableKey||!/^https:\/\/[a-z0-9]+\.supabase\.co$/.test(projectUrl))return response(503,{error:"review_backend_not_configured"});
  const url=new URL(req.url);const release=url.searchParams.get("release")||"DMM-UNIFIED-REVIEW-20261229";
  if(!/^[A-Z0-9_-]{1,64}$/.test(release))return response(400,{error:"invalid_release"});
  // A caller cannot override origin, SQL fields or scope. RLS validates the signed Supabase access token.
  const target=new URL("/rest/v1/ormita_engine_review_samples",projectUrl);
  target.searchParams.set("select","release_id,title,review_only,construction_allowed,paid_final_allowed,page_count,file_name,file_sha256,file_size_bytes,content_base64,summary");
  target.searchParams.set("release_id","eq."+release);
  target.searchParams.set("limit","1");
  const h={"apikey":publishableKey,"Authorization":a,"Accept":"application/json"};
  try{
   const upstream=await fetcher(target,{headers:h,signal:AbortSignal.timeout(8000),redirect:"error"});
   if(!upstream.ok)return response(upstream.status===401||upstream.status===403?401:503,{error:"review_unavailable"});
   const rows=await upstream.json();if(!Array.isArray(rows)||rows.length!==1)return response(404,{error:"review_not_found"});
   const r=rows[0];
   if(r.review_only!==true||r.construction_allowed!==false||r.paid_final_allowed!==false||r.release_id!==release)return response(409,{error:"release_blocked"});
   if(!/^[A-Za-z0-9_.-]+\.pdf$/.test(r.file_name)||!Number.isSafeInteger(r.file_size_bytes)||r.file_size_bytes<1||r.file_size_bytes>524288||!Number.isSafeInteger(r.page_count)||r.page_count<=0||typeof r.content_base64!=="string"||r.content_base64.length>700000)return response(409,{error:"invalid_artifact"});
   const bytes=Buffer.from(r.content_base64,"base64");
   if(bytes.length!==r.file_size_bytes||bytes.subarray(0,5).toString()!=="%PDF-"||createHash("sha256").update(bytes).digest("hex")!==r.file_sha256)return response(409,{error:"artifact_integrity_failed"});
   if(url.searchParams.get("download")==="1")return new Response(bytes,{headers:{...SECURITY,"Content-Type":"application/pdf","Content-Disposition":'attachment; filename="'+r.file_name+'"'}});
   return response(200,{release:r.release_id,title:r.title,review_only:true,paid_final_allowed:false,construction_allowed:false,pages:r.page_count,sha256:r.file_sha256,bytes:r.file_size_bytes});
  }catch{return response(503,{error:"review_backend_unavailable"});}
 };
}
export default async(req,context)=> {
 // Configure only nonprivileged published settings, never a service-role credential.
 const get=(k)=>globalThis.Netlify?.env?.get(k);
 const preview=["deploy-preview","branch-deploy"].includes(context?.deploy?.context);
 // Publishable development key is scoped by Supabase RLS; no privileged key is embedded.
 return makeHandler({projectUrl:get("ORMITA_SUPABASE_URL")||(preview?"https://ydstldidmxnekjmduduj.supabase.co":null),publishableKey:get("ORMITA_SUPABASE_PUBLISHABLE_KEY")||(preview?"sb_publishable_gZh2FqPSQny7tlcFiYx0OQ_8huWUbsR":null)})(req);
};
export const config={path:"/api/ormita-review",rateLimit:{action:"rate_limit",aggregateBy:["ip"],windowSize:60,windowLimit:20}};
