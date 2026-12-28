import {previewBase} from './publication.mjs';
import fs from 'node:fs';import assert from 'node:assert/strict';import {performance} from 'node:perf_hooks';import {videos,recordsFor} from './library-page.mjs';import {prepare,search} from '../site/assets/library-search.mjs';
const data=JSON.parse(fs.readFileSync('content/site.json')),index=JSON.parse(fs.readFileSync('site/assets/library-index.json'));
const llms=fs.readFileSync('site/llms.txt','utf8'),sitemap=fs.readFileSync('site/sitemap.xml','utf8');
const coverage=JSON.parse(fs.readFileSync('content/library-coverage.json'));
assert.deepEqual(coverage.records.filter(v=>v.include).map(v=>v.id).sort(),videos.map(v=>v.id).sort());assert.equal(coverage.excluded,13);
for(const v of videos){assert.equal(coverage.records.find(x=>x.id===v.id).lectureDate,v.lectureDate);assert.equal(v.metadataSource.url,v.source);assert(/^[a-f0-9]{64}$/.test(v.metadataSource.savedHtmlSha256));}
assert.equal(videos.length,63);assert.equal(index.records.length,80);
let reviewed=0,unknownDates=0;
for(const v of videos){
 const html=fs.readFileSync('site'+v.path+'index.html','utf8'),json=JSON.parse(html.match(/<script type="application\/ld\+json">([^<]*)<\/script>/)[1]),obj=json['@graph'].find(x=>x['@type']==='VideoObject'),page=json['@graph'][0];
 assert(obj);assert.equal(obj.name,v.title);assert.equal(obj.uploadDate,v.publishedAt);assert.equal(obj.duration,'PT'+v.durationSeconds+'S');assert(obj.embedUrl.includes(v.id));assert(obj.thumbnailUrl[0].endsWith(v.thumbnail));assert.equal(page.mainEntity['@id'],obj['@id']);assert(obj.potentialAction.target.endsWith('?t={seek_to_second_number}'));assert.equal(obj.potentialAction['startOffset-input'],'required name=seek_to_second_number');assert(!('contentUrl' in obj));
 assert(llms.includes(previewBase+v.path));assert(sitemap.includes('https://rosacruzaurea.org.br'+v.path));assert.equal(v.tags.join(', '),obj.keywords);assert(v.categories.length);
 assert(html.includes('noindex,nofollow'));assert(!/\.srt|\.vtt|download=/i.test(html));assert(!v.description.includes('Mais informações:'));assert(!v.description.includes('https://www.youtube.com/redirect'));
 if(v.transcript.status==='reviewed')reviewed++;else{assert.equal(v.transcript.segments.length,0);assert(!obj.hasPart);assert(!html.includes('id="transcricao"'));}
 if(!v.lectureDate){unknownDates++;assert(html.includes('Data de realização não informada'));}
 for(const id of v.relatedVideoIds)assert(videos.some(x=>x.id===id));
}
assert.equal(reviewed,63);assert.equal(unknownDates,6);assert(fs.readFileSync('site/robots.txt','utf8').includes('Disallow: /'));
const start=performance.now(),prepared=prepare(recordsFor(data)),preparedMs=performance.now()-start,times=[];
for(const q of ['gnosis','bússola','consciência','vida','"busca da verdade"','palavra consciente','zzzzxxxx']){const t=performance.now();search(prepared,{q});times.push(performance.now()-t);}
console.log(JSON.stringify({videos:videos.length,records:index.records.length,reviewed,pending:videos.length-reviewed,unknownDates,videoObjects:videos.length,llmsLinks:videos.length,indexBytes:fs.statSync('site/assets/library-index.json').size,prepareMs:+preparedMs.toFixed(2),maxSearchMs:+Math.max(...times).toFixed(2),privacy:'63 privacy-reviewed projections; editorial approval pending; no dedicated transcript exports',preview:'noindex; no indexing guarantee'},null,2));
