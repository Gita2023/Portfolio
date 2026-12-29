// Explicit offline build for the eventual invite-only production portal.
// Netlify production is NOT wired to this script until release review.
import {build} from 'esbuild';
import {mkdtemp,copyFile,writeFile,rm,rename} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
import {join} from 'node:path';
import {productionConfig} from './release-config.mjs';
const config=productionConfig(process.env); // Fail before touching any output file.
const root=fileURLToPath(new URL('.',import.meta.url));
const out=join(root,'dist-production');
const tmp=await mkdtemp(join(root,'.release-'));
try{
 await build({absWorkingDir:root,entryPoints:['src.js'],bundle:true,minify:true,format:'esm',outfile:join(tmp,'app.js'),plugins:[{name:'production-config',setup(b){
  b.onResolve({filter:/^\.\/config\.js$/},()=>({path:'production',namespace:'ormita-production'}));
  b.onLoad({filter:/.*/,namespace:'ormita-production'},()=>({contents:'export const config = '+JSON.stringify(config)+';',loader:'js'}));
 }}]});
 // Only public runtime assets; no SQL, tests, dev config, package metadata or secrets.
 await copyFile(join(root,'index.html'),join(tmp,'index.html'));
 await copyFile(join(root,'portal.css'),join(tmp,'portal.css'));
 await writeFile(join(tmp,'_headers'),'/account-portal/*\n  Cache-Control: no-store\n  X-Robots-Tag: noindex, nofollow\n');
 // Preserve a previous build if present rather than deleting it silently.
 await rename(tmp,out);
 console.log('Production portal bundle prepared locally; not deployed.');
}catch(e){await rm(tmp,{recursive:true,force:true});throw e}
