import fs from 'node:fs';
import vm from 'node:vm';
import assert from 'node:assert/strict';
const src=fs.readFileSync(new URL('./src.js',import.meta.url),'utf8').replace(/^import .*;$/gm,'');
const settle=()=>new Promise(r=>setImmediate(r));
async function harness(siteKey,emailFlows=true){
 const els=new Map(),calls=[],widgets=new Map(),resets=[],responses=new Map();
 const byId=id=>{if(!els.has(id))els.set(id,{hidden:true,disabled:false,value:'',textContent:'',dataset:{},classList:{toggle(){}},addEventListener(k,fn){this[k]=fn},querySelectorAll(){return []},replaceChildren(){}});return els.get(id)};
 let iid=0;
 const hcaptcha={render(el,opts){const id=String(++iid);widgets.set(id,{...opts,callback(token){responses.set(id,token);opts.callback(token)}});return id;},reset(id){responses.delete(id);resets.push(id)},getResponse(id){return responses.get(id)||''}};
 const auth={onAuthStateChange(){},getSession:async()=>({data:{session:null}}),signInWithPassword:async v=>{calls.push(['login',v]);return {error:Error('mock login failure')};},signUp:async v=>{calls.push(['signup',v]);return {data:{session:null},error:null}},resetPasswordForEmail:async(email,v)=>{calls.push(['recover',email,v]);return {error:null}}};
 vm.runInNewContext(src,{createClient:()=>({auth,storage:{from:()=>({})}}),config:{allowedOrigins:['https://example.invalid'],url:'https://example.invalid',key:'public-test',emailFlows,recoveryRequests:true,hcaptchaSiteKey:siteKey,authRedirectUrl:'https://example.invalid/account-portal/'},document:{getElementById:byId,documentElement:{},querySelectorAll:()=>[]},window:{hcaptcha},location:{origin:'https://example.invalid',hash:'',pathname:'/',search:''},history:{replaceState(){}},URLSearchParams,console,setTimeout,clearTimeout});
 await settle();await settle();
 const current=()=>widgets.get(String(iid));
 async function submit(id){byId(id).submit({preventDefault(){},currentTarget:byId(id)});await settle();await settle();}
 async function click(id){byId(id).click();await settle();}
 return {byId,calls,widgets,resets,current,submit,click};
}
const closed=await harness('');
assert.equal(closed.byId('show-signup').disabled,true,'signup requires configured sitekey');
await closed.submit('signup');assert.equal(closed.calls.length,0);
const protectedApp=await harness('mock-widget-sitekey');
const {byId,calls,current,submit,click,resets}=protectedApp;
assert.equal(byId('show-signup').disabled,false);
const login=current();
await submit('login');assert.equal(calls.length,0);
login.callback('mock-login-token');login['expired-callback']();
await submit('login');assert.equal(calls.length,0,'expired token cannot be sent');
login.callback('mock-login-token-2');
await submit('login');assert.equal(calls[0][1].options.captchaToken,'mock-login-token-2');assert.ok(resets.length);
await submit('login');assert.equal(calls.length,1,'proof is single-use');
await click('show-signup');assert.ok(resets.length);
login.callback('stale-login-token');await submit('signup');assert.equal(calls.length,1,'stale widget cannot authorize a different form');
current().callback('mock-signup-token');
await submit('signup');assert.equal(calls[1][1].options.captchaToken,'mock-signup-token');assert.equal(byId('login').hidden,false);
await click('show-recover');
current()['error-callback']();await submit('recover');assert.equal(calls.length,2,'widget error fails closed');
current().callback('mock-recover-token');await submit('recover');assert.equal(calls[2][2].captchaToken,'mock-recover-token');
assert.equal(byId('login').hidden,false);
console.log('PASS: registration gate, missing/expired/reused/stale proof denial, reset after error, signup/login/recovery token forwarding (mocked SDK and widget).');
