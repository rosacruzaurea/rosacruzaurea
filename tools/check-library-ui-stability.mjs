import fs from 'node:fs';import assert from 'node:assert/strict';
import {JSDOM} from '../account/node_modules/jsdom/lib/api.js';
import {canonicalTag} from '../site/assets/library-taxonomy.mjs';
import {prepare,search} from '../site/assets/library-search.mjs';
const dom=new JSDOM(fs.readFileSync('site/biblioteca-de-palestras/index.html','utf8'),{url:'https://preview.example.test/biblioteca-de-palestras/',runScripts:'outside-only'}),w=dom.window;
const index=JSON.parse(fs.readFileSync('site/assets/library-index.json','utf8'));
w.canonicalTag=canonicalTag;w.prepare=prepare;w.search=search;w.fetch=async()=>({ok:true,json:async()=>index});
const source=fs.readFileSync('site/assets/library-ui.mjs','utf8').replace(/^import .*;\n/gm,'').replaceAll('import.meta.url',JSON.stringify('https://preview.example.test/assets/library-ui.mjs'));
try{
 await w.eval('(async()=>{'+source+'})()');
 const form=w.document.querySelector('#library-search'),q=form.elements.q,visible=()=>[...w.document.querySelectorAll('.lib-card')].filter(c=>!c.hidden);
 q.focus();q.value='Rosacruz Áurea';q.dispatchEvent(new w.Event('input',{bubbles:true}));await new Promise(r=>setTimeout(r,250));
 const link=w.document.querySelector('.lib-card:not([hidden]) .lib-hits a');assert.ok(link,'spoken result required');
 const before=link.href;link.dispatchEvent(new w.MouseEvent('mousedown',{bubbles:true}));q.dispatchEvent(new w.Event('change',{bubbles:true}));q.blur();
 assert.ok(link.isConnected,'Blur/change must not detach the snippet being clicked');assert.equal(link.href,before);
 let clicked=false;link.addEventListener('click',e=>{e.preventDefault();clicked=true});link.click();assert.ok(clicked);
 w.document.querySelector('#library-more').click();assert.equal(visible().length,24);q.dispatchEvent(new w.Event('change',{bubbles:true}));assert.equal(visible().length,24);
 form.dispatchEvent(new w.Event('submit',{bubbles:true,cancelable:true}));assert.equal(visible().length,12);
 q.value='zzzz-no-result';q.dispatchEvent(new w.Event('input',{bubbles:true}));q.dispatchEvent(new w.Event('change',{bubbles:true}));assert.equal(visible().length,0);
 form.reset();await new Promise(r=>setTimeout(r,10));assert.equal(q.value,'');assert.equal(visible().length,12);
 w.history.replaceState(null,'','?q=Rosacruz%20%C3%81urea');w.dispatchEvent(new w.PopStateEvent('popstate'));assert.equal(q.value,'Rosacruz Áurea');assert.equal(visible().length,12);
 console.log('PASS library UI: first-click target retained on unchanged blur/change, more, submit, empty, reset and URL history.');
}finally{w.close()}
