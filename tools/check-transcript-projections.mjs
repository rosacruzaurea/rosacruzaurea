import fs from 'node:fs';
import assert from 'node:assert/strict';
import {videos,escape} from './library-page.mjs';
const records=JSON.parse(fs.readFileSync('site/assets/library-index.json','utf8')).records;
for(const [id,time,phrase] of [['GeYeJDV5ffU',3770000,'uma Rosacruz Áurea'],['McVFmwsGyKs',2940000,'dentro da Rosacruz Áurea'],['mwph5OCM_Z4',4992000,'escola da Rosacruz Áurea']]){const segment=videos.find(video=>video.id===id)?.transcript.segments.find(segment=>segment.startMs===time);assert.ok(segment?.text.includes(phrase),id+' confirmed institutional name');}
let count=0;
for(const video of videos){
 const segments=video.transcript.segments;
 const record=records.find(item=>item.id===video.id&&item.format==='video');
 assert.ok(record,video.id+' missing from search');
 assert.ok(JSON.stringify(record.segments)===JSON.stringify(segments),video.id+' source/search transcript mismatch');
 const html=fs.readFileSync('site'+video.path+'index.html','utf8');
 const rows=[...html.matchAll(/<li id="(fala-[^"]+)" data-start="(\d+)" data-end="(\d+)"><a\b[^>]*>[^<]*<\/a><p>([\s\S]*?)<\/p><\/li>/g)];
 assert.equal(rows.length,segments.length,video.id+' HTML segment count');
 for(let i=0;i<segments.length;i++){
  const segment=segments[i],row=rows[i];
  const id='fala-'+segment.startMs+(i&&segments[i-1].startMs===segment.startMs?'-'+i:'');
  assert.equal(row[1],id,video.id+' segment anchor '+i);
  assert.equal(Number(row[2]),segment.startMs,video.id+' start '+i);
  assert.equal(Number(row[3]),segment.endMs,video.id+' end '+i);
  assert.ok(row[4]===escape(segment.text),video.id+' HTML text '+i);
  count++;
 }
}
console.log(`PASS ${videos.length} transcript projections and ${count} segments: source, search, rendered text and time anchors match.`);
