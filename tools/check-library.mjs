import {canonicalTag,categoryNames} from '../site/assets/library-taxonomy.mjs';
import {cleanVideoDescription} from './video-description.mjs';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {prepare,search,parseQuery} from '../site/assets/library-search.mjs';
import {videos,verifyVideo,recordsFor} from './library-page.mjs';
const data=JSON.parse(fs.readFileSync(new URL('../content/site.json',import.meta.url)));
const records=prepare(recordsFor(data)),v=videos.find(v=>v.id==='MEUDBcVjK-k');let checks=0;
function test(label,fn){fn();checks++;console.log('PASS',label)}
test('63 lectures, existing 17 texts and both original recordings preserved',()=>{assert.equal(videos.length,63);assert.equal(records.length,80);assert.equal(records.filter(r=>r.format==='text').length,17);assert.equal(records.filter(r=>r.format==='video').length,63);for(const event of data.events)assert(records.some(r=>r.source===event.recording));assert.equal(search(records).results[0].record.id,v.id);});
test('title case/accent normalization',()=>assert.equal(search(records,{q:'PIONEIRISMO',scope:'title'}).results[0].record.id,v.id));
test('spoken phrase and timestamps',()=>{const r=search(records,{q:'"bússola"',scope:'content'}).results.find(x=>x.record.id===v.id);assert(r?.moments.length);assert(r.moments.some(m=>m.startMs>3600000));});
test('body, not only excerpt',()=>{const r=records.find(r=>r.format==='text');const word=r.body.split(' ').find(w=>w.length>8&&!r.description.includes(w)&&!r.title.includes(w));assert(word);assert(search(records,{q:word,scope:'content'}).results.some(x=>x.record.id===r.id));});
test('speaker search and filter',()=>{const expected=records.filter(r=>r.speakers.includes('Carlos César')).length;assert(expected>1);assert.equal(search(records,{q:'carlos cesar',scope:'speaker'}).results.length,expected);assert.equal(search(records,{speaker:'Carlos César'}).results.length,expected);assert.equal(search(records,{speaker:'unknown'}).results.length,records.filter(r=>!r.speakers.length).length);});
test('format/tag/review coverage',()=>{assert.equal(search(records,{format:'video'}).results.length,63);assert.equal(search(records,{tag:'Pioneirismo espiritual'}).results.length,1);assert.equal(search(records,{coverage:'transcript'}).results.length,63);});
test('realization dates distinct from publication',()=>{assert.equal(search(records,{from:'2026-12-15',to:'2026-12-15'}).results.length,1);assert.equal(search(records,{dateType:'publication',from:'2026-12-15',to:'2026-12-15'}).results.length,1);assert(search(records,{from:'2027-01-01',to:'2026-01-01'}).error);});
test('sort/reset/empty/query limits',()=>{assert.notEqual(search(records,{sort:'oldest'}).results[0].record.id,v.id);assert.equal(search(records,{q:'zzzzxxxxxxxx'}).results.length,0);assert.equal(search(records,{}).results.length,80);assert(parseQuery('a '.repeat(500)).length<=20);});
test('unsafe search is data, no regex execution',()=>assert.equal(search(records,{q:'<script>alert(1)</script>'}).results.length,0));
test('phrases across segment boundary (synthetic)',()=>{const r=prepare([{id:'fiction',title:'',description:'',body:'',tags:[],speakers:['Pessoa de teste'],transcriptStatus:'reviewed',segments:[{startMs:0,endMs:1000,text:'estrela azul'},{startMs:1000,endMs:2000,text:'do horizonte'}]}]);assert(search(r,{q:'"azul do horizonte"'}).results[0].moments.length);assert.equal(search(r,{q:'estrela horizonte'}).results.length,1);});
test('unreviewed text and unsafe source rejected',()=>{assert.throws(()=>verifyVideo({...v,source:'javascript:alert(1)'}));assert.throws(()=>verifyVideo({...v,thumbnail:'../../secret.txt'}));assert.throws(()=>verifyVideo({...v,transcript:{status:'pending-source',segments:[{text:'segredo'}]}}));assert.throws(()=>verifyVideo({...v,transcript:{...v.transcript,reviewVersion:null}}));assert.throws(()=>verifyVideo({...v,transcript:{...v.transcript,segments:[{startMs:0,endMs:1,text:'pessoa@example.test'}]}}));});
test('all artifacts originate from sanitized source',()=>{const index=JSON.parse(fs.readFileSync(new URL('../site/assets/library-index.json',import.meta.url))).records.find(r=>r.id===v.id);assert.deepEqual(index.segments,v.transcript.segments);assert.equal(v.transcript.segments.length,664);for(const s of v.transcript.segments){assert(s.endMs>s.startMs);assert(!/\[música\]/.test(s.text));}const html=fs.readFileSync(new URL('../site'+v.path+'index.html',import.meta.url),'utf8');assert.equal((html.match(/data-start=/g)||[]).length,664);assert(html.includes('https://www.youtube-nocookie.com/embed/'+v.id));assert(!/<video|<audio/.test(html));assert(html.includes('noindex,nofollow'));assert(html.includes('Revisão editorial')||html.includes('revisão editorial'));});
test('no transcript export or download control',()=>{
 const html=fs.readFileSync(new URL('../site'+v.path+'index.html',import.meta.url),'utf8');
 assert(!/<(?:a|area)\b[^>]*\sdownload(?:[\s=>])|Baixar transcri|href="[^"]+\.(?:srt|vtt)(?:[?#"])/i.test(html));
 const dir=new URL('../site/assets/transcripts/',import.meta.url);
 assert(!fs.existsSync(dir)||fs.readdirSync(dir).length===0,'no legacy transcript export in deploy output');
 assert(html.includes('Ler transcrição revisada'));
});
test('remove only repeated institutional description footer',()=>{
 const footer='\nMais informações: \nSite: https://www.rosacruzaurea.org.br\nFacebook: / rosacruzaurea\nInstagram: @rosacruzaurea\nSolarium (juvenil): / solarium.rca';
 assert.equal(cleanVideoDescription('Texto sobre a palestra.'+footer),'Texto sobre a palestra.');
 assert.equal(cleanVideoDescription('Texto sobre a palestra.'+footer.replaceAll('\n','\r\n')),'Texto sobre a palestra.');
 for(const text of ['Mais informações:\nA palestra discute o autoconhecimento.','Uma referência: https://www.rosacruzaurea.org.br','Texto integral sem rodapé.'])assert.equal(cleanVideoDescription(text),text);
 assert.throws(()=>verifyVideo({...v,description:v.description+footer}));
 for(const record of records.filter(r=>r.format==='video'))assert(!/Mais informações:|contosdoroseiral|solarium\.rca/.test(record.description));
 assert.equal(search(records,{q:'contosdoroseiral',format:'video'}).results.length,0);
 assert.equal(search(records,{q:'pioneirismo',format:'video'}).results[0].record.id,v.id);
});
test('canonical lowercase themes, aliases and categories',()=>{
 for(const r of records)for(const tag of r.tags)assert.equal(tag,canonicalTag(tag));
 for(const tag of ['Busca da Verdade','Busca pela Verdade','busca da verdade'])assert.deepEqual(search(records,{tag}).results.map(r=>r.record.id),search(records,{tag:'busca da verdade'}).results.map(r=>r.record.id));
 for(const category of categoryNames){const found=search(records,{category}).results;assert(found.length);assert(found.every(r=>r.record.categories.includes(category)));}
 assert.notEqual(canonicalTag('transfiguração'),canonicalTag('transmutação'));
});
test('publication sort and exact realization/publication provenance',()=>{
 const edited=videos.find(v=>v.id==='hMZHnd3TjGg');assert.equal(edited.publishedAt,'2026-12-23');assert.equal(edited.lectureDate,'2026-10-06');
 assert.equal(search(records,{format:'video',dateType:'publication'}).results[0].record.id,edited.id);
 assert(!search(records,{from:'2026-12-23',to:'2026-12-23'}).results.some(x=>x.record.id===edited.id));
 assert(search(records,{dateType:'publication',from:'2026-12-23',to:'2026-12-23'}).results.some(x=>x.record.id===edited.id));
});
test('every lecture has its own page, player, dates and truthful transcript status',()=>{
 const paths=new Set();for(const video of videos){assert(!paths.has(video.path));paths.add(video.path);verifyVideo(video);
 const html=fs.readFileSync(new URL('../site'+video.path+'index.html',import.meta.url),'utf8');
 assert(html.includes('youtube-nocookie.com/embed/'+video.id));assert(!html.includes('datetime=\"null\"'));
 if(video.transcript.status==='pending-source'){assert.equal(video.transcript.segments.length,0);assert(html.includes('Transcrição em preparação'));}
 assert(!/<(?:a|area)\b[^>]*\sdownload(?:[\s=>])|href=\"[^\"]+\.(?:srt|vtt)(?:[?#\"])/i.test(html));
 }
});
test('all 63 transcript projections match HTML/index with bounded times',()=>{
 const indexed=JSON.parse(fs.readFileSync('site/assets/library-index.json')).records;
 for(const video of videos){
  const t=video.transcript;assert.equal(t.status,'reviewed');assert.equal(t.editorialStatus,'pending-presidium');assert(t.reviewScope);assert(t.segments.length);
  assert.deepEqual(indexed.find(r=>r.id===video.id).segments,t.segments);
  const html=fs.readFileSync('site'+video.path+'index.html','utf8');assert.equal((html.match(/data-start=/g)||[]).length,t.segments.length);
  for(const seg of t.segments){assert(seg.endMs<=video.durationSeconds*1000);assert(html.includes('id="fala-'+seg.startMs+'"'));}
 }
});
console.log(checks,'library test groups passed');
