// Manual, development-only live integration test. Credentials must be two dedicated,
// confirmed non-admin test users supplied securely via environment, never committed.
// When CAPTCHA is enabled, supply fresh legitimate proof tokens per login; never disable protection for this test.
// No production endpoint, data enumeration, existing user records, or destructive cleanup.
import assert from 'node:assert/strict';
import {randomUUID} from 'node:crypto';
import {createClient} from '@supabase/supabase-js';
import {config} from './config.js';
const vars=['ORMITA_TEST_A_EMAIL','ORMITA_TEST_A_PASSWORD','ORMITA_TEST_B_EMAIL','ORMITA_TEST_B_PASSWORD'];
if(!vars.every(k=>process.env[k])){
 console.error('NOT RUN: set two dedicated development test-account credentials securely.');
 process.exit(2);
}
assert.equal(config.url,'https://ydstldidmxnekjmduduj.supabase.co','Development only');
assert.ok(config.key.startsWith('sb_publishable_'),'Use a publishable key only');
assert.notEqual(process.env.ORMITA_TEST_A_EMAIL.toLowerCase(),process.env.ORMITA_TEST_B_EMAIL.toLowerCase());
if (config.hcaptchaSiteKey && !['ORMITA_TEST_A_CAPTCHA','ORMITA_TEST_B_CAPTCHA','ORMITA_TEST_DEVICE_CAPTCHA'].every(k=>process.env[k])) {
 console.error('NOT RUN: fresh legitimate CAPTCHA proofs are required for all three logins.');
 process.exit(2);
}
const make=()=>createClient(config.url,config.key,{auth:{persistSession:false,autoRefreshToken:false,detectSessionInUrl:false}});
const a=make(),b=make(),otherDevice=make(),anon=make();
const marker='ORMITA isolation test '+randomUUID();
let ownedProject=null,ownedFile=null;
const need=(condition,message)=>assert.ok(condition,message);
async function login(client,label,proofEnv){
 const captchaToken=process.env[proofEnv];
 const {data,error}=await client.auth.signInWithPassword({email:process.env['ORMITA_TEST_'+label+'_EMAIL'],password:process.env['ORMITA_TEST_'+label+'_PASSWORD'],options:captchaToken?{captchaToken}:{}});
 need(!error&&data.user?.email_confirmed_at,'Confirmed test-account sign-in failed');
 return data.user.id;
}
let primaryError=null;
try{
 const aid=await login(a,'A','ORMITA_TEST_A_CAPTCHA');
 const bid=await login(b,'B','ORMITA_TEST_B_CAPTCHA');
 const aid2=await login(otherDevice,'A','ORMITA_TEST_DEVICE_CAPTCHA');
 need(aid!==bid&&aid===aid2,'Independent sessions/accounts expected');
 for (const c of [a,b]){const {data,error}=await c.rpc('ormita_admin_summary');need(!error&&!data,'Use non-admin test accounts only');}
 const {data:created,error:createError}=await a.from('ormita_projects').insert({title:marker,product:'analytics',settings:{notes:'synthetic test only'}}).select('id').single();
 need(!createError&&created?.id,'Owner create failed');ownedProject=created.id;
 const {data:seen,error:seenError}=await otherDevice.from('ormita_projects').select('id,title').eq('id',ownedProject);
 need(!seenError&&seen?.length===1&&seen[0].title===marker,'Cross-session owner read failed');
 for(const c of [b,anon]){
  const {data,error}=await c.from('ormita_projects').select('id').eq('id',ownedProject);
  need(error||data?.length===0,'Unauthorized project read');
 }
 const attempted=await b.from('ormita_projects').update({title:marker+' unauthorized'}).eq('id',ownedProject).select('id');
 need(attempted.error||attempted.data?.length===0,'Unauthorized project write');
 const still=await a.from('ormita_projects').select('title').eq('id',ownedProject).single();
 need(!still.error&&still.data?.title===marker,'Owner record changed unexpectedly');
 const file=aid+'/'+randomUUID()+'__ormita-isolation-test.txt';
 const payload='ORMITA synthetic isolation test';
 const uploaded=await a.storage.from('ormita-private-files').upload(file,new Blob([payload],{type:'text/plain'}),{contentType:'text/plain',upsert:false});
 need(!uploaded.error,'Owner upload failed');ownedFile=file;
 const downloaded=await otherDevice.storage.from('ormita-private-files').download(file);
 need(!downloaded.error&&await downloaded.data.text()===payload,'Cross-session owner download failed');
 for(const c of [b,anon]){
  const denied=await c.storage.from('ormita-private-files').download(file);
  need(!!denied.error&&!denied.data,'Unauthorized private file download');
 }
 const deniedList=await b.storage.from('ormita-private-files').list(aid,{limit:100,search:file.split('/')[1]});
 need(deniedList.error||!deniedList.data?.length,'Unauthorized private file listing');
 const deniedUpload=await b.storage.from('ormita-private-files').upload(aid+'/'+randomUUID()+'__denied-test.txt',new Blob(['test'],{type:'text/plain'}),{contentType:'text/plain',upsert:false});
 if(!deniedUpload.error){ // If misconfigured, clean up the synthetic object as its uploader if allowed.
  await b.storage.from('ormita-private-files').remove([deniedUpload.data.path]);
  throw Error('Unauthorized cross-account upload permitted');
 }
 console.log('PASS: owner session continuity, project and private Storage isolation for independent real accounts.');
}catch(e){primaryError=e;console.error('FAIL:',e instanceof Error?e.message:'Unexpected error');}
finally{
 let cleanupOK=true;
 if(ownedFile){const r=await a.storage.from('ormita-private-files').remove([ownedFile]);cleanupOK=cleanupOK&&!r.error&&r.data?.length===1;}
 if(ownedProject){const r=await a.from('ormita_projects').delete().eq('id',ownedProject).select('id');cleanupOK=cleanupOK&&!r.error&&r.data?.length===1;}
 await Promise.allSettled([a,b,otherDevice].map(c=>c.auth.signOut({scope:'local'})));
 if(!cleanupOK){console.error('FAIL: synthetic test cleanup incomplete; inspect records matching the isolation-test marker.');process.exitCode=1;}
 if(primaryError)process.exitCode=1;
}
