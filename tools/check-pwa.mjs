import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import {JSDOM} from '../account/node_modules/jsdom/lib/api.js';
const root=path.resolve(import.meta.dirname,'..'),site=path.join(root,'site');
const manifest=JSON.parse(fs.readFileSync(path.join(site,'lembretes/manifest.webmanifest')));
assert.equal(manifest.id,'./');assert.equal(manifest.name,'Rosacruz Áurea');assert.equal(manifest.short_name,manifest.name);
assert.equal(manifest.scope,'../');assert.equal(manifest.start_url,'../palestras-ao-vivo/');
assert.equal(manifest.display,'standalone');
const script=fs.readFileSync(path.join(site,'assets/pwa.js'),'utf8');
let pages=0;
const walk=dir=>fs.readdirSync(dir,{withFileTypes:true}).flatMap(d=>d.isDirectory()?walk(path.join(dir,d.name)):[path.join(dir,d.name)]);
for(const f of walk(site).filter(f=>f.endsWith('.html'))){
 const html=fs.readFileSync(f,'utf8');if(/http-equiv="refresh"/.test(html)||f.endsWith('/offline.html'))continue;
 const route=path.relative(site,f);
 const dom=new JSDOM(html,{url:'https://example.test/staging/'+route});
 const doc=dom.window.document,links=doc.querySelectorAll('link[rel="manifest"]');
 assert.equal(links.length,1,route);assert.equal(links[0].href,'https://example.test/staging/lembretes/manifest.webmanifest',route);
 assert.equal(new URL(manifest.scope,links[0].href).pathname,'/staging/');
 assert.equal(new URL(manifest.start_url,links[0].href).pathname,'/staging/palestras-ao-vivo/');
 const pwa=doc.querySelector('script[src$="/pwa.js"]');assert.equal(pwa?.src,'https://example.test/staging/assets/pwa.js',route);
 const csp=doc.querySelector('meta[http-equiv="Content-Security-Policy"]')?.content;assert.ok(csp.includes("worker-src 'self'")&&csp.includes("manifest-src 'self'"),route);
 for(const name of ['application-name','apple-mobile-web-app-title'])assert.equal(doc.querySelector(`meta[name="${name}"]`)?.content,manifest.name);
 dom.window.close();pages++;
}
assert.ok(pages>=244);
for(const base of ['https://example.test/','https://example.test/staging/']){
 const calls=[];let listener;
 vm.runInNewContext(script,{URL,document:{currentScript:{src:base+'assets/pwa.js'},readyState:'loading'},window:{isSecureContext:true,addEventListener:(type,fn)=>{assert.equal(type,'load');listener=fn;}},navigator:{serviceWorker:{register:async(url,opts)=>calls.push({url:String(url),opts})}}});
 await listener();assert.equal(calls.length,1);assert.equal(calls[0].url,base+'sw.js');assert.equal(calls[0].opts.scope,new URL(base).pathname);
}
const worker=fs.readFileSync(path.join(site,'sw.js'),'utf8');
assert.equal(worker,fs.readFileSync(path.join(site,'lembretes/sw.js'),'utf8'));
for(const base of ['https://example.test/','https://example.test/staging/'])for(const legacy of [false,true]){
 const handlers={},added=[],stored=[],opened=[],shown=[];let offline=false;
 const rootPath=new URL(base).pathname;
 const scope=base+(legacy?'lembretes/':'');
 const context={URL,Promise,self:{location:new URL(scope+'sw.js'),registration:{scope,showNotification:async(...v)=>shown.push(v)},skipWaiting:async()=>{},clients:{claim:async()=>{},matchAll:async()=>[],openWindow:async(url)=>opened.push(url)},addEventListener:(type,fn)=>handlers[type]=fn},caches:{open:async()=>({addAll:async(files)=>added.push(...files),put:()=>stored.push('put')}),match:async(url)=>({offline:url})},fetch:async(req)=>{if(offline)throw Error('offline');return {network:typeof req==='string'?req:req.url};}};
 vm.runInNewContext(worker,context);
 let pending;handlers.install({waitUntil:p=>pending=p});await pending;
 assert.deepEqual(added,[rootPath+'lembretes/offline.html',rootPath+'lembretes/offline.css',rootPath+'lembretes/icons/rc-logo-192.png']);
 function request(url,method='GET',mode='navigate') {let result;handlers.fetch({request:{url,method,mode},respondWith:p=>result=p});return result;}
 for(const url of ['https://third.test/video',new URL('/api/me',base).href,base+'api/session'])assert.equal(request(url),undefined);
 assert.equal(request(base+'lembretes/','POST'),undefined);
 if(rootPath!=='/')assert.equal(request('https://example.test/another-site/'),undefined);
 assert.deepEqual(await request(base+'palestras-ao-vivo/'),{network:base+'palestras-ao-vivo/'});
 assert.deepEqual(await request(base+'lembretes/?confirmar-email'),{network:base+'lembretes/?confirmar-email'});
 offline=true;
 assert.deepEqual(await request(base+'biblioteca-de-palestras/'),{offline:rootPath+'lembretes/offline.html'});
 assert.equal(stored.length,0,'Navigation never persists');
 handlers.notificationclick({notification:{data:{eventId:'00000000-0000-0000-0000-000000000000',url:'https://evil.test/'},close(){}},waitUntil:p=>pending=p});await pending;
 assert.equal(opened[0],base+'lembretes/?reminder=00000000-0000-0000-0000-000000000000');
}
console.log(`PASS PWA: ${pages} pages; same manifest/identity; full root/subpath scope; agenda launch; root + legacy worker; API/POST/cross-origin isolation; public-only offline; safe notification destination.`);
