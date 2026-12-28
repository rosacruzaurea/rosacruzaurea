import fs from 'node:fs';
import path from 'node:path';
export function pwaHead(route) {
 const prefix='../'.repeat(route.split('/').filter(Boolean).length);
 return `<link rel="manifest" href="${prefix}lembretes/manifest.webmanifest"><meta name="theme-color" content="#233f3b"><meta name="application-name" content="Rosacruz Áurea"><meta name="apple-mobile-web-app-title" content="Rosacruz Áurea"><link rel="apple-touch-icon" href="${prefix}lembretes/icons/rc-logo-180.png"><script src="${prefix}assets/pwa.js" defer></script>`;
}
export function writePwa(root, output) {
 fs.copyFileSync(path.join(root,'account/public/sw.js'),path.join(output,'sw.js'));
}
