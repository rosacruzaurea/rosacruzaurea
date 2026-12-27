// Format the existing institutional logo for app installation; do not redraw it.
import sharp from 'sharp';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
sharp.concurrency(1);
for(const size of [180,192,512]){
 const drawing=Math.round(size*.75),before=Math.floor((size-drawing)/2),after=size-drawing-before;
 await sharp(path.join(root,'public/icons/rc-logo-source.png')).resize(drawing,drawing,{fit:'contain',kernel:'lanczos3'}).flatten({background:'#ffffff'}).extend({top:before,left:before,bottom:after,right:after,background:'#ffffff'}).png().toFile(path.join(root,`public/icons/rc-logo-${size}.png`));
}
console.log('Institutional logo formatted for PWA (180, 192 and 512 pixels).');
