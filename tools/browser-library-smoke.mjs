import {previewBase} from './publication.mjs';
import {chromium} from '/usr/lib/node_modules/openclaw/node_modules/playwright-core/index.mjs';
import fs from 'node:fs';import path from 'node:path';import assert from 'node:assert/strict';
const root=path.resolve(path.dirname(new URL(import.meta.url).pathname),'..'),site=path.join(root,'site'),dir=process.env.EVIDENCE_DIR||path.join(root,'docs/previews/library-2026'),live=process.argv.includes('--live'),width=Number(process.env.WIDTH||390),base=(previewBase+'/'),catalog=base+'biblioteca-de-palestras/';
const videos=JSON.parse(fs.readFileSync(path.join(root,'content/library-videos.json'))).videos,pilot=videos.find(v=>v.id==='MEUDBcVjK-k'),edited=videos.find(v=>v.id==='hMZHnd3TjGg');
const b=await chromium.connectOverCDP('http://127.0.0.1:18800',{timeout:20000}),report=[];fs.mkdirSync(dir,{recursive:true});const file=path.join(dir,`smoke-${live?'public':'local'}-${width}.json`);const save=()=>fs.writeFileSync(file,JSON.stringify(report,null,2)+'\n');
async function run(name,js,fn){const c=await b.newContext({viewport:{width,height:900},javaScriptEnabled:js}),p=await c.newPage(),errors=[];p.setDefaultTimeout(30000);p.on('pageerror',e=>errors.push(e.message));
 try{await c.route('**/*',async r=>{const u=new URL(r.request().url());if(u.origin==='https://www.youtube-nocookie.com')return r.fulfill({contentType:'text/html',body:'<!doctype html><body style="background:#203c35;color:white;font:20px sans-serif">Player de teste (interface)</body>'});assert(u.href.startsWith(base),'Unexpected external origin '+u.origin);if(live)return r.continue();let rel=u.pathname.slice(new URL(previewBase+'/').pathname.length);if(!rel||rel.endsWith('/'))rel+='index.html';return r.fulfill({path:path.join(site,rel),contentType:rel.endsWith('.mjs')?'text/javascript':undefined});});
 await fn(p);assert.deepEqual(errors,[]);assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));report.push({name,width,js,passed:true,mode:'YouTube fixture; playback not tested'});save();console.log('PASS',name,width);
 }catch(e){report.push({name,width,js,passed:false,error:e.message.split('\n')[0],url:p.url()});save();throw e;}finally{await c.close();}}
try{
await run('catalog filters, aliases and dates',true,async p=>{
 await p.goto(catalog+'?tag=Busca%20pela%20Verdade',{waitUntil:'domcontentloaded'});await p.locator('#library-search').waitFor({state:'visible'});assert.equal(await p.locator('[name=tag]').inputValue(),'busca da verdade');
 await p.getByRole('button',{name:'Limpar filtros',exact:true}).click();await p.waitForFunction(()=>document.querySelector('#library-status').textContent.startsWith('80 conteúdos'));
 assert.equal(await p.locator('.lib-card:visible').count(),12);await p.locator('#library-more').click();assert.equal(await p.locator('.lib-card:visible').count(),24);
 await p.locator('[name=format]').selectOption('video');await p.locator('[name=category]').selectOption('gnosis e sabedoria universal');await p.waitForFunction(()=>document.querySelector('#library-status').textContent.startsWith('5 conteúdos'));
 await p.getByRole('button',{name:'Limpar filtros',exact:true}).click();await p.waitForFunction(()=>document.querySelector('#library-status').textContent.startsWith('80 conteúdos'));
 await p.locator('[name=from]').fill('2026-12-23');await p.locator('[name=to]').fill('2026-12-23');await p.locator('[name=dateType]').selectOption('publication');await p.waitForFunction(()=>document.querySelector('#library-status').textContent.startsWith('1 conteúdo'));
 assert(await p.locator('[data-library-record="hMZHnd3TjGg"]').isVisible());await p.getByRole('button',{name:'Limpar filtros',exact:true}).click();await p.waitForFunction(()=>document.querySelector('#library-status').textContent.startsWith('80 conteúdos'));
 await p.locator('[name=q]').fill('<script>bad()</script>');await p.waitForFunction(()=>document.querySelector('#library-status').textContent.startsWith('0 conteúdos'));assert(await p.locator('#library-empty').isVisible());
 await p.getByRole('button',{name:'Limpar filtros',exact:true}).click();await p.waitForFunction(()=>document.querySelector('#library-status').textContent.startsWith('80 conteúdos'));await p.evaluate(()=>scrollTo(0,0));await p.screenshot({path:path.join(dir,`smoke-${live?'public':'local'}-library-${width}.png`)});
});
await run('reviewed transcript, timestamp and return',true,async p=>{
 await p.goto(base+pilot.path.slice(1)+'?t=3690#fala-3690000',{waitUntil:'domcontentloaded'});await p.waitForFunction(()=>new URL(document.querySelector('#player iframe').src).searchParams.get('start')==='3690');assert.equal(await p.locator('#transcricao li').count(),664);assert(await p.locator('#transcricao').getAttribute('open')!==null);
 const link=p.locator('.lib-seek').nth(60),seconds=await link.getAttribute('data-seek');await link.click();assert.equal(new URL(await p.locator('#player iframe').getAttribute('src')).searchParams.get('start'),seconds);
 await p.getByRole('link',{name:'← Voltar à biblioteca',exact:true}).click({noWaitAfter:true});await p.waitForURL(catalog,{waitUntil:'domcontentloaded'});await p.locator('#library-search').waitFor({state:'visible'});assert.equal(await p.locator('.lib-card').count(),80);
});
await run('new video metadata and reviewed transcript',true,async p=>{
 await p.goto(base+edited.path.slice(1),{waitUntil:'domcontentloaded'});assert.equal(await p.locator('#player iframe').count(),1);assert((await p.locator('#player iframe').getAttribute('src')).includes(edited.id));assert.equal(await p.locator('#transcricao li').count(),edited.transcript.segments.length);assert(await p.locator('#transcricao summary').isVisible());assert.equal(await p.locator('[download],a[href$=".srt"],a[href$=".vtt"]').count(),0);assert(!/Mais informações:/.test(await p.locator('.lib-prose').innerText()));await p.screenshot({path:path.join(dir,`smoke-${live?'public':'local'}-video-${width}.png`)});
});
await run('complete static catalog without JavaScript',false,async p=>{await p.goto(catalog,{waitUntil:'domcontentloaded'});assert.equal(await p.locator('.lib-card:visible').count(),80);assert(!await p.locator('#library-search').isVisible());});
}finally{await b.close();save();}
