import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {spawn} from 'node:child_process';
import {JSDOM} from '../account/node_modules/jsdom/lib/api.js';
import {accountSourceHash} from './account-page.mjs';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const html=fs.readFileSync(path.join(root,'site/lembretes/index.html'),'utf8');
assert.equal(fs.readFileSync(path.join(root,'account/dist/.source-hash'),'utf8').trim(),accountSourceHash(path.join(root,'account')));
assert.deepEqual(fs.readdirSync(path.join(root,'site/lembretes/assets')).sort(),fs.readdirSync(path.join(root,'account/dist/assets')).sort());
assert.ok(html.indexOf('Content-Security-Policy')<html.indexOf('<script'));
assert.match(html,/name="robots" content="noindex,nofollow"/);
const dom=new JSDOM(html,{url:'https://rosacruzaurea.github.io/rosacruzaurea-staging/lembretes/?confirmar-email#token=synthetic-only',runScripts:'outside-only'});
const calls=[];
dom.window.fetch=async (url,options)=>{calls.push({url,options});return new Response('Not Found',{status:404});};
dom.window.AbortController=AbortController;dom.window.AbortSignal=AbortSignal;
const script=dom.window.document.querySelector('script[type="module"][src]');assert.ok(script);
const scriptPath=path.resolve(root,'site/lembretes',script.getAttribute('src'));
assert.ok(scriptPath.startsWith(path.join(root,'site/lembretes/assets/')));
dom.window.eval(fs.readFileSync(scriptPath,'utf8'));
try {
 for(let i=0;i<100&&!dom.window.document.body.textContent.includes('Esta tela não solicita');i++)await new Promise(r=>setTimeout(r,50));
 assert.match(dom.window.document.body.textContent,/Esta tela não solicita dados de cadastro/);
 assert.equal(dom.window.document.querySelectorAll('input,form').length,0);
 assert.equal(dom.window.document.querySelectorAll('h1').length,1);
 assert.equal(dom.window.location.hash,'');
 assert.ok(calls.length>0&&calls.every(call=>call.url==='/api/config'&&call.options.cache==='no-store'&&call.options.credentials==='same-origin'));
 assert.ok(!JSON.stringify(calls).includes('synthetic-only'));
 assert.equal(dom.window.document.querySelector('a').href,'https://rosacruzaurea.github.io/rosacruzaurea-staging/palestras-ao-vivo/');
 assert.equal(dom.window.document.querySelectorAll('script[src*="challenges.cloudflare.com"]').length,0);
} finally {dom.window.close();}
const server=spawn(process.execPath,['tools/serve.mjs'],{cwd:root,env:{...process.env,PORT:'0'},stdio:['ignore','pipe','pipe']});
try {
 const base=await new Promise((resolve,reject)=>{let output='';const timer=setTimeout(()=>reject(new Error('Preview startup timeout')),10000);server.stdout.on('data',chunk=>{output+=chunk;const found=output.match(/Preview: (http:\/\/127\.0\.0\.1:\d+)/);if(found){clearTimeout(timer);resolve(found[1]);}});server.on('exit',code=>{clearTimeout(timer);reject(Error('Preview exited '+code));});});
 const page=await fetch(base+'/lembretes/');assert.equal(page.status,200);assert.match(page.headers.get('content-security-policy'),/script-src 'self' https:\/\/challenges.cloudflare.com/);assert.equal(page.headers.get('referrer-policy'),'no-referrer');
 const manifest=await fetch(base+'/lembretes/manifest.webmanifest');assert.equal(manifest.status,200);assert.match(manifest.headers.get('content-type'),/application\/manifest\+json/);const manifestData=await manifest.json();assert.equal(manifestData.scope,'./');assert.equal(manifestData.display,'standalone');for(const icon of manifestData.icons)assert.equal((await fetch(new URL(icon.src,base+'/lembretes/'))).status,200);
 const offline=await fetch(base+'/lembretes/offline.html');assert.equal(offline.status,200);assert.match(await offline.text(),/Você está sem conexão/);
 assert.equal((await fetch(base+'/lembretes/icon.svg')).status,200);
 const missing=await fetch(base+'/api/config');assert.equal(missing.status,404);
 const agenda=await fetch(base+'/palestras-ao-vivo/');assert.equal(agenda.status,200);assert.ok(!(agenda.headers.get('content-security-policy')||'').includes('challenges.cloudflare.com'));assert.match(await agenda.text(),/href="\.\.\/lembretes\/"/);
 assert.equal((await fetch(base+'/lembretes/',{method:'POST',body:'synthetic-only'})).status,405);
} finally {server.kill('SIGTERM');}
console.log('Compiled account DOM and loopback HTTP checks passed; no external API, layout or real signup proof.');
