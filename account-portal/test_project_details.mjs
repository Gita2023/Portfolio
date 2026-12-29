import fs from 'node:fs';
import vm from 'node:vm';
import assert from 'node:assert/strict';
const src=fs.readFileSync(new URL('./src.js',import.meta.url),'utf8').replace(/^import .*;$/gm,'');
const tick=()=>new Promise(r=>setImmediate(r));
const els=new Map(),calls=[],exported=[];
function element(){return {hidden:true,disabled:false,value:'',textContent:'',dataset:{},children:[],classList:{toggle(){}},addEventListener(k,fn){this[k]=fn},querySelectorAll(){return []},replaceChildren(){this.children=[]},append(...x){this.children.push(...x)},focus(){},click(){calls.push(['download',this.download])}}}
function byId(id){if(!els.has(id))els.set(id,element());return els.get(id)}
const u={id:'11111111-1111-4111-8111-111111111111',email:'test@example.invalid'};
const p={id:'22222222-2222-4222-8222-222222222222',owner_id:u.id,product:'analytics',title:'Example',created_at:'2026-12-29',settings:{otherKey:9}};
const auth={onAuthStateChange(){},getSession:async()=>({data:{session:{}}}),getUser:async()=>({data:{user:u}}),signOut:async()=>({error:null})};
function from(table){let update,filters={};const q={select(){return q},eq(k,v){filters[k]=v;return q},order(){return q},maybeSingle(){return Promise.resolve({data:null,error:null})},update(v){update=v;return q},then(resolve){if(update){calls.push(['update',table,filters,update]);Object.assign(p,update);resolve({data:[{id:p.id}],error:null})}else resolve({data:table==='ormita_projects'?[p]:[],error:null})}};return q}
const client={auth,from,rpc:async()=>({data:null,error:null}),storage:{from:()=>({list:async()=>({data:[],error:null})})}};
const ctx={createClient:()=>client,config:{allowedOrigins:['https://example.invalid'],url:'https://example.invalid',key:'test',emailFlows:false,recoveryRequests:true},document:{getElementById:byId,createElement:element,documentElement:{},querySelectorAll:()=>[]},location:{origin:'https://example.invalid',hash:'',pathname:'/',search:''},history:{replaceState(){}},URLSearchParams,Blob,URL:{createObjectURL(b){exported.push(b);return 'blob:test'},revokeObjectURL(){}},setTimeout:(fn)=>fn(),console};
vm.runInNewContext(src,ctx);await tick();await tick();
assert.equal(byId('workspace').hidden,false);
let actions=byId('project-list').children[0].children[1].children;
assert.equal(actions[0].textContent,'تفاصيل المشروع');actions[0].click();
assert.equal(byId('detail-form').hidden,false);byId('detail-brief').value='Scope';byId('detail-notes').value='Notes';byId('detail-stage').value='inprogress';
byId('detail-form').submit({preventDefault(){},currentTarget:byId('detail-form')});await tick();await tick();
assert.equal(byId('detail-form').hidden,true);assert.equal(p.settings.notes,'Notes');assert.equal(p.settings.otherKey,9);assert.equal(calls[0][2].owner_id,u.id);assert.equal(calls[0][2].id,p.id);
actions=byId('project-list').children[0].children[1].children;actions[0].click();assert.equal(byId('detail-brief').value,'Scope');assert.equal(byId('detail-stage').value,'inprogress');byId('detail-cancel').click();assert.equal(byId('detail-form').hidden,true);
actions[2].click();const payload=JSON.parse(await exported[0].text());assert.equal(payload.settings.notes,'Notes');assert.equal(payload.owner_id,undefined);
await byId('logout').click();assert.equal(byId('detail-notes').value,'');assert.equal(byId('workspace').hidden,true);
console.log('PASS: project details save/reopen, status, preservation of prior settings, owner-scoped update, JSON export without owner ID, logout clears editor (mocked SDK).');

