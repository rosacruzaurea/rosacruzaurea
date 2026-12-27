import {previewBase} from './publication.mjs';
import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import {fileURLToPath} from 'node:url';
const root=fileURLToPath(new URL('../',import.meta.url));
const data=JSON.parse(fs.readFileSync(path.join(root,'content/site.json')));
assert.equal(data.signupUrl,'https://conteudos.rosacruzaurea.org.br/autoconhecimento-e-espiritualidade');
let checked=0;
function walk(dir){for(const item of fs.readdirSync(dir,{withFileTypes:true})){
 const name=path.join(dir,item.name);if(item.isDirectory()){walk(name);continue;}if(!name.endsWith('.html'))continue;
 const html=fs.readFileSync(name,'utf8');if(!html.includes('<nav'))continue;
 const navs=[...html.matchAll(/<nav\b[^>]*>[\s\S]*?<\/nav>/g)].map(m=>m[0]).filter(n=>/aria-label="(?:Menu|Navegação principal)"/.test(n));
 assert(navs.length,name);
 for(const nav of navs){const links=[...nav.matchAll(/<a\b([^>]*)>Ingresso<\/a>/g)];assert.equal(links.length,1,name);assert(links[0][1].includes('href="'+data.signupUrl+'"'),name);}
 for(const nav of navs){
  const links=[...nav.matchAll(/<a\b([^>]*)>(?:Palestras ao vivo|PALESTRAS AO VIVO)<\/a>/g)];assert.equal(links.length,1,name+': live menu');
  const href=/href="([^"]+)"/.exec(links[0][1])[1];const target=new URL(href,(previewBase+'/')+path.relative(path.join(root,'site'),name));
  assert.equal(target.pathname,new URL(previewBase+'/').pathname+'palestras-ao-vivo/',name+': live destination');
 }
 assert(!html.includes('@signup'),name);assert(!html.includes('cta-redirect.rdstation.com'),name);
 checked++;
}}
assert(!fs.existsSync(path.join(root,'site/autoconhecimento-e-espiritualidade/index.html')),'retired intermediate page absent');
walk(path.join(root,'site'));assert(checked>150);console.log('Ingresso e Palestras ao vivo: menus e destinos conferidos em '+checked+' páginas. Sem endpoint de coleta local.');
