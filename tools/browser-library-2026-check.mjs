import {previewBase} from './publication.mjs';
import {chromium} from '/usr/lib/node_modules/openclaw/node_modules/playwright-core/index.mjs';
import fs from 'node:fs';import path from 'node:path';import assert from 'node:assert/strict';
import {videos} from './library-page.mjs';
const root=path.resolve(path.dirname(new URL(import.meta.url).pathname),'..'),site=path.join(root,'site'),dir=process.env.EVIDENCE_DIR||path.join(root,'docs/previews/library-2026'),live=process.argv.includes('--live');
const base=(previewBase+'/'),library=base+'biblioteca-de-palestras/',pilot=videos.find(v=>v.id==='MEUDBcVjK-k'),edited=videos.find(v=>v.id==='hMZHnd3TjGg');
fs.mkdirSync(dir,{recursive:true});const b=await chromium.connectOverCDP('http://127.0.0.1:18800',{timeout:20000}),report=[];
async function routeContext(c,failIndex=false){await c.route('**/*',async route=>{const u=new URL(route.request().url());if(u.origin==='https://www.youtube-nocookie.com')return route.fulfill({contentType:'text/html',body:'<!doctype html><title>Player fixture</title><body style="background:#172e29;color:white;font:20px sans-serif">Player de teste da interface</body>'});assert(u.href.startsWith(base),'Unexpected external request '+u.origin);let rel=u.pathname.slice(new URL(previewBase+'/').pathname.length);if(!rel||rel.endsWith('/'))rel+='index.html';if(failIndex&&rel==='assets/library-index.json')return route.fulfill({status:503,body:'Unavailable'});if(live)return route.continue();assert(fs.existsSync(path.join(site,rel)),rel);return route.fulfill({path:path.join(site,rel),contentType:rel.endsWith('.mjs')?'text/javascript':undefined});});}
try {
for(const width of (process.env.WIDTH?[Number(process.env.WIDTH)]:[320,390,1025,1365]))for(const js of (process.env.JS?[process.env.JS==='true']:[true,false])){
 const mem=Number(fs.readFileSync('/proc/meminfo','utf8').match(/MemAvailable:\s+(\d+)/)[1]);if(mem<401000)throw Error('Memory checkpoint');
 const c=await b.newContext({viewport:{width,height:900},javaScriptEnabled:js,locale:'pt-BR'}),p=await c.newPage(),errors=[];p.setDefaultTimeout(30000);p.on('pageerror',e=>errors.push(e.message));await routeContext(c);
 const count=()=>p.locator('.lib-card:visible').count();const submit=async()=>{await p.locator('button[type=submit]').click();};
 const waitCount=async n=>p.waitForFunction(n=>[...document.querySelectorAll('.lib-card')].filter(c=>!c.hidden).length===n,n);
 const reset=async()=>{await p.getByRole('button',{name:'Limpar filtros',exact:true}).click();await waitCount(12);};
 try {
 await p.goto(library,{waitUntil:'domcontentloaded'});assert.equal(await p.locator('.lib-card').count(),80);assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
 if(js){
  await p.locator('#library-search').waitFor({state:'visible'});assert.equal(await count(),12);await p.locator('#library-more').click();assert.equal(await count(),24);
  const tags=await p.locator('[name=tag] option').evaluateAll(xs=>xs.map(x=>x.value).filter(Boolean));assert(tags.every(t=>t===t.toLocaleLowerCase('pt-BR')));assert.equal(tags.filter(t=>t==='busca da verdade').length,1);assert(!tags.includes('busca pela verdade'));
  await p.locator('[name=format]').selectOption('video');await p.locator('[name=category]').selectOption('gnosis e sabedoria universal');await submit();await waitCount(5);assert(new URL(p.url()).searchParams.has('category'));
  await p.reload({waitUntil:'domcontentloaded'});await waitCount(5);assert.equal(await p.locator('[name=category]').inputValue(),'gnosis e sabedoria universal');
  await reset();await p.locator('[name=from]').fill('2026-12-23');await p.locator('[name=to]').fill('2026-12-23');await submit();await waitCount(0);
  await p.locator('[name=dateType]').selectOption('publication');await submit();await waitCount(1);await p.locator('.lib-card:visible h2 a').click({noWaitAfter:true});await p.waitForURL(base+edited.path.slice(1),{waitUntil:'domcontentloaded'});
  assert.equal(await p.locator('#player iframe').count(),1);assert((await p.locator('#player iframe').getAttribute('src')).includes(edited.id));assert.equal(await p.locator('#transcricao li').count(),edited.transcript.segments.length);assert(await p.locator('#transcricao summary').isVisible());assert.equal(await p.locator('[download],a[href$=".srt"],a[href$=".vtt"]').count(),0);assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
  if([390,1365].includes(width))await p.screenshot({path:path.join(dir,`${live?'public':'local'}-annual-video-${width}.png`)});
  await p.goto(library+'?tag=Busca%20pela%20Verdade',{waitUntil:'domcontentloaded'});await p.locator('#library-search').waitFor({state:'visible'});assert.equal(await p.locator('[name=tag]').inputValue(),'busca da verdade');assert(await count()>0);
  await reset();await p.locator('[name=q]').fill('bússola');await submit();const hit=p.locator('[data-library-record="MEUDBcVjK-k"] .lib-hits a').first();console.log('HIT',width,await hit.getAttribute('href'));await hit.click({noWaitAfter:true});await p.waitForURL(/fala-/,{waitUntil:'domcontentloaded'});console.log('AFTER HIT',p.url());assert(await p.locator('#transcricao').getAttribute('open')!==null);assert.equal(await p.locator('#transcricao li').count(),664);const seconds=new URL(p.url()).searchParams.get('t');await p.waitForFunction(s=>new URL(document.querySelector('#player iframe').src).searchParams.get('start')===s,seconds);
  await p.goto(library,{waitUntil:'domcontentloaded'});await p.locator('#library-search').waitFor({state:'visible'});await p.locator('[name=q]').fill('<script>bad()</script>');await submit();await waitCount(0);assert(await p.locator('#library-empty').isVisible());await reset();
 } else {
  assert.equal(await count(),80);assert(!await p.locator('#library-search').isVisible());await p.goto(base+pilot.path.slice(1),{waitUntil:'domcontentloaded'});await p.locator('#transcricao summary').click();assert.equal(await p.locator('#transcricao li').count(),664);assert.equal(await p.locator('#player iframe').count(),1);await p.goto(library,{waitUntil:'domcontentloaded'});
 }
 assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));assert.deepEqual(errors,[]);
 if(js&&[390,1365].includes(width)){await p.evaluate(()=>window.scrollTo(0,0));await p.screenshot({path:path.join(dir,`${live?'public':'local'}-annual-library-${width}.png`)});}
 report.push({width,js,passed:true,records:80,mode:'interface; YouTube fixture'});fs.writeFileSync(path.join(dir,`browser-annual-${live?'public':'local'}-${process.env.WIDTH||'all'}-${process.env.JS||'both'}.json`),JSON.stringify(report,null,2)+'\n');console.log('PASS',width,js);
 }catch(e){console.log('FAILED STATE',JSON.stringify({url:p.url(),width,js,errors}));await p.screenshot({path:path.join(dir,`failed-annual-ui-${width}-${js}-${Date.now()}.png`)}).catch(error=>console.log('Failure capture unavailable',error.name));throw e;}finally{await c.close();}
}
const c=await b.newContext({viewport:{width:390,height:900}}),p=await c.newPage();try{await routeContext(c,true);await p.goto(library,{waitUntil:'domcontentloaded'});await p.getByText('A busca não pôde ser carregada.',{exact:false}).waitFor();assert.equal(await p.locator('.lib-card:visible').count(),80);assert(!await p.locator('#library-search').isVisible());report.push({name:'failed index: full static catalog preserved',passed:true});}finally{await c.close();}
} finally {await b.close();fs.writeFileSync(path.join(dir,`browser-annual-${live?'public':'local'}-${process.env.WIDTH||'all'}-${process.env.JS||'both'}.json`),JSON.stringify(report,null,2)+'\n');}
console.log('PASS',report.length,'annual catalog journeys');
