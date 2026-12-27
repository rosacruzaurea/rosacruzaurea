import {previewBase} from './publication.mjs';
import fs from 'node:fs';
import {videos,recordsFor} from './library-page.mjs';
export function writeDiscovery(site,output,release=false){
 const base=release?'https://rosacruzaurea.org.br':previewBase;
 const clean=s=>String(s).replace(/[\[\]\r\n]/g,' ').replace(/\s+/g,' ').trim();
 const sorted=[...videos].sort((a,b)=>b.publishedAt.localeCompare(a.publishedAt));
 const lines=['# Rosacruz Áurea: Biblioteca de Palestras','',
  '> Catálogo público de textos e vídeos da Rosacruz Áurea (Lectorium Rosicrucianum), em português. Este arquivo é um índice de descoberta, não uma autorização para ignorar robots.txt ou acesso restrito.',
  '', '## Escopo e fontes','',
  '- As páginas HTML são a fonte principal. Cada vídeo tem título, descrição atribuída ao canal, datas, temas editoriais e player oficial.',
  '- Data de publicação no YouTube e data de realização da palestra são campos distintos. Datas ou palestrantes não confirmados são identificados como não informados.',
  '- Transcrição só é publicada depois de revisão de privacidade. A ausência de transcrição significa que o conteúdo falado ainda não está pesquisável.',
  '- Categorias e temas em minúsculas são curadoria; não são apresentados como tags originais do YouTube.',
  '- Este índice não contém exportação de transcrições.',
  release?'- Índice preparado para publicação institucional; a presença neste arquivo não garante indexação.':'- Esta é uma prévia de revisão, com noindex e robots.txt restritivo. Os links abaixo apontam à própria prévia.',
  '', '## Navegação','',
  `- [Biblioteca](${base}/biblioteca-de-palestras/): busca e filtros por título, conteúdo, palestrante, tema, categoria e data.`,
  `- [Palestras ao vivo](${base}/palestras-ao-vivo/): programação futura.`,
  '', '## Vídeos publicados em 2026','',
  ...sorted.map(v=>`- [${clean(v.title)}](${base}${v.path}): publicação ${v.publishedAt}; ${v.lectureDate?'realização '+v.lectureDate:'realização não informada'}; temas: ${v.tags.join(', ')}; ${v.transcript.status==='reviewed'?'transcrição revisada':'transcrição pendente'}.`),
  '', '## Textos da biblioteca','',
  ...recordsFor(site).filter(r=>r.format==='text').map(r=>`- [${clean(r.title)}](${base}${r.path})`),''];
 fs.writeFileSync(output+'/llms.txt',lines.join('\n'));
}
