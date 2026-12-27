import {youtubeVideo, youtubeEmbed} from '../site/assets/youtube-url.mjs';
const esc = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const attr = (tag, key) => new RegExp('(?:^|\\s)' + key + '="([^"]*)"').exec(tag)?.[1] || '';
const decode = s => s.replaceAll('&amp;', '&').replaceAll('&quot;', '"').replaceAll('&#39;', "'");
export function inlineVideo(url, title, classes = '') {
  const v = youtubeVideo(url); if (!v) throw Error('Invalid video URL');
  return `<div class="yt-inline ${esc(classes)}"><div class="yt-frame"><iframe data-youtube-frame data-video-id="${v.id}" src="${esc(youtubeEmbed(v.id,v.start))}" title="${esc(title)}" width="640" height="360" loading="lazy" referrerpolicy="strict-origin-when-cross-origin" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen></iframe></div><a data-youtube-fallback class="yt-fallback" href="${esc(url)}">Abrir no YouTube ↗</a></div>`;
}

export function incorporateVideos(markup) {
  let hasLinks = false;
  const out = markup.replace(/<a\b([^>]*)>([\s\S]*?)<\/a>/g, (all, attrs, body) => {
    if (/data-youtube-fallback/.test(attrs) || /\blib-seek\b/.test(attr(attrs,'class'))) return all;
    const url = decode(attr(attrs,'href')), video = youtubeVideo(url);
    if (!video) return all;
    const title = decode(body.replace(/<[^>]*>/g,' ').replace(/\s+/g,' ').trim()) || decode(attr(body,'alt')) || 'Palestra da Rosacruz Áurea';
    if (/\brc-play\b/.test(attr(attrs,'class'))) return inlineVideo(url, title === '▶' ? decode(attr(body,'alt')) || 'Palestra da Rosacruz Áurea' : title, 'rc-play');
    hasLinks = true;
    const clean = attrs.replace(/\saria-label="[^"]*"/g,'');
    return `<a${clean} data-youtube-play data-video-title="${esc(title)}" aria-label="${esc(title+'; assistir nesta página')}">${body}</a>`;
  });
  if (!hasLinks) return out;
  const viewer = '<section id="youtube-viewer" class="yt-viewer container" tabindex="-1" hidden aria-label="Vídeo selecionado"><h2 data-youtube-title>Vídeo</h2><div data-youtube-slot></div><p class="yt-privacy">Player do YouTube. Ao carregar o vídeo, seu navegador se conecta ao serviço externo.</p><button type="button" data-youtube-close>Fechar vídeo</button></section>';
  return out.replace(/<main\b[^>]*>/, '$&' + viewer);
}

export function validYouTubeFrames(html) {
  const frames = [...html.matchAll(/<iframe\b[^>]*>[\s\S]*?<\/iframe>/g)].map(m=>m[0]);
  for (const frame of frames) {
    let u; try { u = new URL(decode(attr(frame,'src'))); } catch { return false; }
    if (u.origin !== 'https://www.youtube-nocookie.com' || !/^\/embed\/[\w-]{11}$/.test(u.pathname) || u.username || u.password || /\ssrcdoc\s*=|\son\w+\s*=/i.test(frame)) return false;
    if (!attr(frame,'title') || attr(frame,'referrerpolicy') !== 'strict-origin-when-cross-origin' || u.searchParams.get('autoplay') !== '0') return false;
    if ([...u.searchParams.keys()].some(k=>!['playsinline','rel','start','autoplay'].includes(k))) return false;
  }
  return !/<iframe\b/i.test(html.replace(/<iframe\b[^>]*>[\s\S]*?<\/iframe>/g,''));
}
