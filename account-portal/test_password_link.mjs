import fs from 'node:fs';import vm from 'node:vm';import assert from 'node:assert/strict';
const src=fs.readFileSync(process.argv[2] || new URL('./src.js', import.meta.url),'utf8').replace(/^import .*;$/gm,'');
const tick=()=>new Promise(r=>setImmediate(r));
async function test(type,valid,missing=false){
 const els=new Map(),calls=[],elements=id=>{if(!els.has(id))els.set(id,{hidden:true,disabled:false,value:'',textContent:'',dataset:{},classList:{toggle(){}},addEventListener(k,fn){this[k]=fn},querySelectorAll(){return []},replaceChildren(){}});return els.get(id)};
 const u={email:'invite@example.invalid',id:'test-user'};
 const auth={setSession:async v=>{calls.push(['session',v]);return valid?{data:{session:{},user:u},error:null}:{data:{session:null,user:null},error:new Error('invalid')}},getSession:async()=>({data:{session:null}}),onAuthStateChange(){},updateUser:async v=>{calls.push(['password',v]);return {error:null}},signOut:async()=>{calls.push(['logout']);return {error:null}}};
 const location={origin:'https://example.invalid',hash:'#type='+type+(missing?'':'&access_token=mock&refresh_token=mock'),pathname:'/account-portal/',search:''};
 vm.runInNewContext(src,{createClient:()=>({auth,storage:{from:()=>({})}}),config:{allowedOrigins:['https://example.invalid'],url:'https://example.invalid',key:'test',emailFlows:false},document:{getElementById:elements,documentElement:{},querySelectorAll:()=>[]},location,history:{replaceState(){location.hash=''}},URLSearchParams,console});await tick();
 assert.equal(location.hash,'');assert.equal(elements('show-signup').disabled,true);assert.equal(elements('show-recover').disabled,true);
 if(valid){assert.equal(elements('new-password').hidden,false);assert.equal(elements('password-target').textContent,u.email);elements('new-pass').value='dummy-test-password';elements('new-password').submit({preventDefault(){},currentTarget:elements('new-password')});await tick();assert.equal(calls[1][0],'password');assert.equal(calls[2][0],'logout');assert.equal(elements('login').hidden,false);}
 else{assert.equal(elements('new-password').hidden,true);assert.equal(elements('login').hidden,false);assert.equal(elements('notice').hidden,false);}
}
for (const type of ['invite','recovery']) { await test(type,true);await test(type,false);await test(type,false,true);}
console.log('PASS: six invitation and recovery callback cases; public signup and recovery requests remain disabled.');
const el=new Map(), calls=[];
const elements=id=>{if(!el.has(id))el.set(id,{hidden:true,disabled:false,value:'',textContent:'',dataset:{},classList:{toggle(){}},addEventListener(k,fn){this[k]=fn},querySelectorAll(){return []},replaceChildren(){}});return el.get(id)};
const loc={origin:'https://example.invalid',hash:'',pathname:'/account-portal/',search:''};
vm.runInNewContext(src,{createClient:(url,key,opts)=>({storage:{from:()=>({})},auth:{getSession:async()=>({data:{session:null}}),onAuthStateChange(){},resetPasswordForEmail:async(email,params)=>{calls.push({email,params,opts});return {error:null}}}}),config:{allowedOrigins:['https://example.invalid'],url:'https://example.invalid',key:'test',emailFlows:false,recoveryRequests:true,authRedirectUrl:'https://example.invalid/account-portal/'},document:{getElementById:elements,documentElement:{},querySelectorAll:()=>[]},location:loc,history:{replaceState(){}},URLSearchParams,console});await tick();
assert.equal(elements('show-signup').disabled,true);assert.equal(elements('show-recover').disabled,false);
elements('show-recover').click();assert.equal(elements('recover').hidden,false);elements('recover-email').value='test@example.invalid';elements('recover').submit({preventDefault(){},currentTarget:elements('recover')});await tick();
assert.equal(calls[0].email,'test@example.invalid');assert.equal(calls[0].opts.auth.flowType,'implicit');assert.equal(calls[0].opts.auth.persistSession,false);assert.equal(calls[0].params.redirectTo,'https://example.invalid/account-portal/');assert.equal(elements('login').hidden,false);
console.log('PASS: eligible-user recovery requests use implicit links; signup stays disabled.');

