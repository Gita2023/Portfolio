// Temporary PR #3 production pilot, deliberately not a production-release path.
import {build} from 'esbuild';
import {mkdir,copyFile,writeFile,readdir} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
import {join} from 'node:path';
import assert from 'node:assert/strict';
const origin='https://deploy-preview-3--ormita.netlify.app';
export function pilotConfig(env){
 if(env.CONTEXT!=='deploy-preview'||env.REVIEW_ID!=='3'||env.DEPLOY_PRIME_URL!==origin)
   throw Error('Pilot may only build on ORMITA deploy preview 3; never production.');
 return Object.freeze({environment:'production',url:'https://bgfbwkusgbxuokogggsx.supabase.co',key:'sb_publishable_bcFOYZnsyb9WLfPKP234MQ_i9QsgV0X',hcaptchaSiteKey:'4c4a1dfe-204e-4922-9b72-c44669de1d66',allowedOrigins:[origin],emailFlows:false,recoveryRequests:true,authRedirectUrl:origin+'/account-portal/'});
}
const valid={CONTEXT:'deploy-preview',REVIEW_ID:'3',DEPLOY_PRIME_URL:origin};
for(const changes of [{CONTEXT:'production'},{CONTEXT:'branch-deploy'},{REVIEW_ID:'1'},{DEPLOY_PRIME_URL:'https://ormita.netlify.app'},{DEPLOY_PRIME_URL:origin+'.invalid'}])
 assert.throws(()=>pilotConfig({...valid,...changes}));
assert.deepEqual(pilotConfig(valid).allowedOrigins,[origin]);
assert.equal(pilotConfig(valid).emailFlows,false);
if(process.argv.includes('--test')){console.log('PASS pilot origin, context, PR and registration closure');}
else{
const config=pilotConfig(process.env);
const root=fileURLToPath(new URL('.',import.meta.url));
const publish=join(root,'../pilot-public');
const out=join(publish,'account-portal');
await mkdir(out,{recursive:true});
await build({absWorkingDir:root,entryPoints:['src.js'],bundle:true,minify:true,format:'esm',outfile:join(out,'app.js'),plugins:[{name:'pilot-config',setup(b){
 b.onResolve({filter:/^\.\/config\.js$/},()=>({path:'pilot',namespace:'pilot-config'}));
 b.onLoad({filter:/.*/,namespace:'pilot-config'},()=>({contents:'export const config = '+JSON.stringify(config)+';',loader:'js'}));
}}]});
await copyFile(join(root,'index.html'),join(out,'index.html'));
await copyFile(join(root,'portal.css'),join(out,'portal.css'));
assert.deepEqual((await readdir(out)).sort(),['app.js','index.html','portal.css']);
await writeFile(join(publish,'index.html'),'<!doctype html><html lang="ar" dir="rtl"><meta charset="utf-8"><meta name="robots" content="noindex,nofollow"><title>ORMITA | اختبار محدود</title><h1>ORMITA — اختبار محدود بالدعوة</h1><p><a href="/account-portal/">فتح بوابة الحساب التجريبي</a></p></html>');
console.log('PASS isolated invite-only production pilot bundle; no official deployment.');
}
