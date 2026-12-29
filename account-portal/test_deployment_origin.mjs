import fs from 'node:fs';
import vm from 'node:vm';
import assert from 'node:assert/strict';
import {config} from './config.js';
const src=fs.readFileSync(new URL('./src.js',import.meta.url),'utf8').replace(/^import .*;$/gm,'');
function context(origin,cfg=config){
 const elements=new Map(); let clients=0,scrubs=0;
 const byId=id=>{if(!elements.has(id))elements.set(id,{hidden:false,textContent:'',value:'',dataset:{},classList:{toggle(){}},addEventListener(){},querySelectorAll(){return []}});return elements.get(id);};
 const location={origin,hash:'#type=recovery&access_token=mock&refresh_token=mock',pathname:'/account-portal/',search:''};
 return {byId,clients:()=>clients,scrubs:()=>scrubs,run:()=>vm.runInNewContext(src,{config:cfg,createClient:()=>{clients++;throw Error('mock client reached')},document:{getElementById:byId,documentElement:{},querySelectorAll:()=>[]},location,history:{replaceState(){scrubs++}},URLSearchParams,console})};
}
for(const origin of ['https://ormita.netlify.app','https://deploy-preview-1--ormita.netlify.app.example.invalid','https://deploy-preview-2--ormita.netlify.app','http://deploy-preview-1--ormita.netlify.app','null']){
 const c=context(origin);assert.throws(c.run,/origin is not authorized/);assert.equal(c.clients(),0);assert.equal(c.scrubs(),0);assert.equal(c.byId('auth').hidden,true);assert.equal(c.byId('workspace').hidden,true);assert.match(c.byId('notice').textContent,/not enabled/);
}
const missing=context(config.allowedOrigins[0],{...config,allowedOrigins:undefined});assert.throws(missing.run,/origin is not authorized/);assert.equal(missing.clients(),0);
for(const allowed of config.allowedOrigins){const c=context(allowed);assert.throws(c.run,/mock client reached/);assert.equal(c.clients(),1);assert.equal(c.scrubs(),1);}
console.log('PASS: exact deployment origin allowlist; production and foreign origins fail closed before auth processing.');
