import fs from 'node:fs';import path from 'node:path';import assert from 'node:assert/strict';import {createRequire} from 'node:module';
const root=path.resolve(import.meta.dirname,'..'),site=path.join(root,'site'),require=createRequire(path.join(root,'account/package.json')),sharp=require('sharp');
const links=JSON.parse(fs.readFileSync(path.join(root,'content/footer-links.json'),'utf8')).links;assert.deepEqual(links.map(item=>item.label),['Instituto Civitas Solis','Pentagrama Publicações','Revista LOGON','Contos do Roseiral (infantil)','Solarium (juvenil)','Site Rosacruz Áurea']);
const socialLabels=['Facebook','Instagram','Twitter / X','TikTok'];
let checked=0;const noFooter=[];
function walk(dir){for(const e of fs.readdirSync(dir,{withFileTypes:true})){const p=path.join(dir,e.name);if(e.isDirectory())walk(p);else if(e.name.endsWith('.html')){
 const html=fs.readFileSync(p,'utf8');assert.ok(!/Desenvolvido por|href="https:\/\/criacao\.cc\//i.test(html),p);
 if(!html.includes('elementor-location-footer')&&!html.includes('class="site-footer"')){
  const rel=path.relative(site,p);if(rel==='lembretes/offline.html'){noFooter.push(rel);continue;}
  const redirect=html.match(/http-equiv="refresh"[^>]*content="0;url=([^"]+)"/i)?.[1];assert.ok(redirect,'Unexpected page without footer: '+rel);
  const parsed=new URL(redirect,new URL(rel,'https://preview.test/'));assert.equal(parsed.origin,'https://preview.test');
  const dest=path.join(site,parsed.pathname,parsed.pathname.endsWith('/')?'index.html':'');const target=fs.readFileSync(dest,'utf8');assert.ok(target.includes('elementor-location-footer')&&target.includes('©2027 - LECTORIUM ROSICRUCIANUM'),rel+' redirect destination');continue;
 }
 assert.match(html,/©2027 - LECTORIUM ROSICRUCIANUM/);assert.ok(!/©2026/.test(html),p);
 const section=html.includes('elementor-location-footer')?html.match(/class="[^"]*\belementor-element-4be0944a\b[\s\S]*?<\/ul>/)?.[0]:html.match(/<h2>Iniciativas<\/h2>[\s\S]*?<\/ul>/)?.[0];assert.ok(section,p);
 for(const label of socialLabels)assert.ok(!section.includes('>'+label+'<'),p+' repeated social link: '+label);
 for(const item of links){assert.ok(section.includes('href="'+item.url+'"'),p+' '+item.label);assert.ok(section.includes(item.label),p+' '+item.label);}
 checked++;
}}}
walk(site);assert.ok(checked>=244);assert.deepEqual(noFooter.sort(),['lembretes/offline.html']);
const app=path.join(root,'account/public');const manifest=JSON.parse(fs.readFileSync(path.join(app,'manifest.webmanifest'),'utf8'));assert.equal(manifest.name,'Rosacruz Áurea');assert.equal(manifest.short_name,'Rosacruz Áurea');assert.equal(manifest.id,'./');assert.equal(manifest.scope,'../');assert.equal(manifest.icons.length,2);
for(const icon of manifest.icons){const p=path.join(app,icon.src),meta=await sharp(p).metadata();assert.equal(meta.width+'x'+meta.height,icon.sizes);assert.equal(meta.format,'png');assert.equal(meta.width,meta.height);assert.ok(fs.readFileSync(p).equals(fs.readFileSync(path.join(site,'lembretes',icon.src))));}
for(const location of [path.join(root,'account/index.html'),path.join(site,'lembretes/index.html')]){const html=fs.readFileSync(location,'utf8');for(const meta of ['application-name','apple-mobile-web-app-title'])assert.ok(html.includes('name="'+meta+'" content="Rosacruz Áurea"'),location+' '+meta);}
const apple=await sharp(path.join(app,'icons/rc-logo-180.png')).metadata();assert.equal(apple.width,180);assert.equal(apple.height,180);
assert.ok(fs.readFileSync(path.join(root,'account/index.html'),'utf8').includes('./icons/rc-logo-180.png'));
for(const old of ['icon.svg','icons/icon-192.png','icons/icon-512.png'])assert.ok(!fs.existsSync(path.join(site,'lembretes',old)),old);
console.log(`PASS ${checked} page footers: no developer credit, institutional copyright 2027, six initiative links without duplicate social networks; official-logo PWA PNGs and unchanged install identity.`);
