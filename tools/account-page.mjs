import fs from 'node:fs';import path from 'node:path';import {createHash} from 'node:crypto';
export const accountCsp="default-src 'self'; script-src 'self' https://challenges.cloudflare.com; frame-src https://challenges.cloudflare.com; style-src 'self'; img-src 'self'; font-src 'self'; connect-src 'self' https://challenges.cloudflare.com; worker-src 'self'; manifest-src 'self'; object-src 'none'; base-uri 'none'; form-action 'self'";
export function accountSourceHash(root){
 const files=[];for(const dir of ['src','shared','public']){const walk=p=>{for(const d of fs.readdirSync(p,{withFileTypes:true})){const f=path.join(p,d.name);d.isDirectory()?walk(f):files.push(path.relative(root,f));}};walk(path.join(root,dir));}
 files.push('index.html','package.json','package-lock.json','vite.config.ts');
 const hash=createHash('sha256');for(const f of files.sort())hash.update(f).update(fs.readFileSync(path.join(root,f)));return hash.digest('hex');
}
export function writeAccount(root,output,meta,layout){
 const account=path.join(root,'account'),dist=path.join(account,'dist'),manifest=path.join(dist,'.source-hash');
 if(!fs.existsSync(manifest)||fs.readFileSync(manifest,'utf8').trim()!==accountSourceHash(account))throw Error('Build account frontend first: npm --prefix account run build');
 const dest=path.join(output,'lembretes');fs.mkdirSync(dest,{recursive:true});
 for(const d of fs.readdirSync(dist))if(d!=='.source-hash')fs.cpSync(path.join(dist,d),path.join(dest,d),{recursive:true});

 let html=fs.readFileSync(path.join(dest,'index.html'),'utf8').replace(/<title>[\s\S]*?<\/title>/,'').replace(/<meta name="description"[^>]*\/>/,'');
 html=html.replace('<head>',`<head><meta name="referrer" content="no-referrer"><meta http-equiv="Content-Security-Policy" content="${accountCsp}">`).replace('</head>',`${meta}</head>`);
 const body=html.match(/<body>([\s\S]*?)<\/body>/)?.[1];
 if(!body||!layout)throw Error('Account requires the shared site layout');
 const view=layout(`<main id="main" class="site-main clr" tabindex="-1"><div class="container clr">${body}</div></main>`);
 html=html.replace(/<body>[\s\S]*?<\/body>/,`<body class="${view.body} rc-account-page">${view.markup}</body>`);
 html=html.replace('<script type="module"',`<link rel="stylesheet" href="../assets/${view.css}"><link rel="stylesheet" href="../assets/visual.css"><script src="../assets/app.js" defer></script><script src="../assets/pwa.js" defer></script><script type="module"`);
 fs.writeFileSync(path.join(dest,'index.html'),html);
}
