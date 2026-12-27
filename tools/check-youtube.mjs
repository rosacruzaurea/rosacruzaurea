import assert from 'node:assert/strict';
import fs from 'node:fs';
import {execFileSync} from 'node:child_process';
import {youtubeVideo,youtubeEmbed} from '../site/assets/youtube-url.mjs';
import {incorporateVideos,inlineVideo,validYouTubeFrames} from './youtube.mjs';
for(const url of ['https://www.youtube.com/watch?v=MEUDBcVjK-k&t=1h2m3s','https://youtu.be/MEUDBcVjK-k?t=3723','https://youtube.com/live/MEUDBcVjK-k?start=3723'])assert.deepEqual(youtubeVideo(url),{id:'MEUDBcVjK-k',start:3723});
for(const url of ['javascript:alert(1)','http://youtu.be/MEUDBcVjK-k','https://www.youtube.com.evil.test/watch?v=MEUDBcVjK-k','https://evil.test/MEUDBcVjK-k','https://user@www.youtube.com/watch?v=MEUDBcVjK-k','https://www.youtube.com:444/watch?v=MEUDBcVjK-k','https://www.youtube.com/@rosacruzaurea'])assert.equal(youtubeVideo(url),null);
assert.throws(()=>youtubeEmbed('../evil'));assert.throws(()=>youtubeEmbed('MEUDBcVjK-k',-1));
const demo=inlineVideo('https://www.youtube.com/watch?v=MEUDBcVjK-k','<script>');assert(!demo.includes('<script>'));assert(validYouTubeFrames(demo));assert(!validYouTubeFrames(demo.replace('www.youtube-nocookie.com','evil.test')));assert(!validYouTubeFrames(demo.replace('autoplay=0','autoplay=1')));
const example='<main><a href="https://youtu.be/MEUDBcVjK-k?t=91">Teste</a><a href="https://www.youtube.com/@rosacruzaurea">Canal</a></main>';
const upgraded=incorporateVideos(example);assert.equal((upgraded.match(/data-youtube-play/g)||[]).length,1);assert(upgraded.includes('youtube-viewer'));
const routes=JSON.parse(fs.readFileSync('docs/routes.json')),ids=new Set();let pages=0,frames=0,links=0;
for(const r of routes){
 const html=fs.readFileSync('site/'+r.file,'utf8');assert(validYouTubeFrames(html));
 const anchors=[...html.matchAll(/<a\b([^>]*)>([\s\S]*?)<\/a>/g)];
 let found=false;
 for(const [,attrs] of anchors){const href=/href="([^"]+)"/.exec(attrs)?.[1]?.replaceAll('&amp;','&'),v=youtubeVideo(href);if(!v)continue;ids.add(v.id);found=true;
 assert(/data-youtube-play|data-youtube-fallback|\blib-seek\b/.test(attrs),r.path+': actionable video anchor');if(/data-youtube-play/.test(attrs))links++;
 }
 if(found){pages++;assert(html.includes("frame-src https://www.youtube-nocookie.com;"));assert(html.includes('youtube.css'));}
 else assert(html.includes("frame-src 'none';"));
 frames+=(html.match(/<iframe\b/g)||[]).length;
}
const services=JSON.parse(fs.readFileSync('content/services.json')),entries=services.collections.flatMap(c=>c.entries),html=fs.readFileSync('site/biblioteca-de-servicos-e-conferencias/index.html','utf8');
assert.equal((html.match(/data-service-entry /g)||[]).length,entries.length);assert.equal((html.match(/data-youtube-play/g)||[]).length,entries.length);assert(!html.includes('<iframe'));
for(const entry of entries)assert(youtubeVideo(entry.url));
for(const f of ['content/site.json','content/services.json'])assert.equal(fs.readFileSync(f,'utf8'),execFileSync('git',['show','f9d93e0:'+f],{encoding:'utf8'}),f+': source content preserved');
const before=JSON.parse(execFileSync('git',['show','7d22e78:content/library-videos.json'],{encoding:'utf8'})),now=JSON.parse(fs.readFileSync('content/library-videos.json'));
for(const old of before.videos){const kept=now.videos.find(v=>v.id===old.id);assert(kept);assert.equal(kept.path,old.path);assert.deepEqual(kept.transcript,old.transcript);}
console.log(JSON.stringify({pagesWithVideos:pages,staticFrames:frames,selectableLinks:links,distinctVideoIds:ids.size,serviceEntries:entries.length,collections:services.collections.length,sourceData:'articles/services and existing reviewed transcript unchanged; annual metadata expanded',negativeCases:'passed'},null,2));
