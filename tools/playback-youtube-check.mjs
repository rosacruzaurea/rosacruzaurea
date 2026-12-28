import {previewBase} from './publication.mjs';
import {chromium} from '/usr/lib/node_modules/openclaw/node_modules/playwright-core/index.mjs';
import fs from 'node:fs';import path from 'node:path';
const root=path.resolve(path.dirname(new URL(import.meta.url).pathname),'..'),dir=process.env.EVIDENCE_DIR?path.resolve(process.env.EVIDENCE_DIR):path.join(root,'docs/previews/embeds'),site=path.join(root,'site'),live=process.argv.includes('--live'),base=(previewBase+'/');
fs.mkdirSync(dir,{recursive:true});
const browser=await chromium.connectOverCDP('http://127.0.0.1:18800'),results=[];
try{for(const [label,route] of [['pilot','biblioteca-de-palestras/pioneirismo-espiritual-meudbcvjk-k/'],['service','biblioteca-de-servicos-e-conferencias/']]){
 const c=await browser.newContext({viewport:{width:1365,height:900}}),p=await c.newPage();
 try{
 if(!live)await c.route(base+'**',async r=>{const u=new URL(r.request().url());let rel=u.pathname.slice(new URL(previewBase+'/').pathname.length);if(rel.endsWith('/'))rel+='index.html';await r.fulfill({path:path.join(site,rel),contentType:rel.endsWith('.mjs')?'text/javascript':undefined});});
 await p.goto(base+route,{waitUntil:'domcontentloaded',timeout:45000});if(label==='service')await p.locator('.service-record').first().click();
 const iframe=p.locator('iframe').first();await iframe.scrollIntoViewIfNeeded();const src=await iframe.getAttribute('src');
 const frame=await (await iframe.elementHandle()).contentFrame();await frame.waitForSelector('body',{timeout:20000});console.log('CONTROLS',label,await frame.locator('button,[role=button]').evaluateAll(xs=>xs.map(x=>({tag:x.tagName,label:x.getAttribute('aria-label'),title:x.title,class:x.className}))));let result={label,src,mode:live?'public':'local page with real YouTube',played:false};
 try{await frame.getByRole('button',{name:/^(Play|Reproduzir)/i}).first().click({timeout:12000});await frame.waitForFunction(()=>{const v=document.querySelector('video');return v&&!v.paused&&v.currentTime>1;},{},{timeout:15000});result.played=true;result.video=await frame.locator('video').evaluate(v=>({currentTime:v.currentTime,duration:v.duration,paused:v.paused,readyState:v.readyState}));await frame.locator('video').evaluate(v=>v.pause());}
 catch(e){result.error=e.message.split('\n')[0];result.playerText=(await frame.locator('body').innerText({timeout:5000}).catch(()=>'' )).slice(0,1200);}
 await p.screenshot({path:path.join(dir,`${live?'public':'local'}-playback-${label}.png`)});results.push(result);console.log(JSON.stringify(result));
 }finally{await c.close();}
}}finally{await browser.close();fs.writeFileSync(path.join(dir,live?'playback-public.json':'playback-local.json'),JSON.stringify(results,null,2)+'\n');}
