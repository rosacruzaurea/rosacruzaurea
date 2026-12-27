// Compiled UI in a synthetic DOM. No real backend requests or visual assertions.
import assert from 'node:assert/strict';import fs from 'node:fs';import path from 'node:path';
import {JSDOM} from '../account/node_modules/jsdom/lib/api.js';
const root=path.resolve(import.meta.dirname,'..'),html=fs.readFileSync(root+'/site/lembretes/index.html','utf8');
for(const mode of ['login','confirmation','authenticated']){
 const dom=new JSDOM(html,{url:'https://rosacruzaurea.github.io/rosacruzaurea-staging/lembretes/'+(mode==='confirmation'?'?confirmar-email#token=synthetic-only':''),runScripts:'outside-only'});
 const {window:w}=dom;const header=w.document.querySelector('#site-header').outerHTML,footer=w.document.querySelector('.elementor-location-footer').outerHTML;const calls=[];
 w.AbortController=AbortController;w.AbortSignal=AbortSignal;
 w.fetch=async url=>{calls.push(url);if(url==='/api/config')return Response.json({apiVersion:1,authEnabled:true});if(url==='/api/me')return mode==='authenticated'?Response.json({user:{id:'synthetic',name:'Pessoa',email:'fixture@example.test'}}):Response.json({message:'Entre para continuar.'},{status:401});if(url==='/api/push/settings')return Response.json({message:'Indisponível'},{status:503});throw Error('Unexpected synthetic request');};
 const src=w.document.querySelector('script[type="module"]').getAttribute('src');w.eval(fs.readFileSync(path.join(root,'site/lembretes',src),'utf8'));
 try{
  for(let i=0;i<100;i++){if(mode==='login'?w.document.querySelector('input[type="email"]'):mode==='authenticated'?w.document.body.textContent.includes('Já logado como fixture@example.test'):w.document.querySelector('#root button'))break;await new Promise(r=>setTimeout(r,50));}
  assert.equal(w.document.querySelector('#site-header').outerHTML,header);assert.equal(w.document.querySelector('.elementor-location-footer').outerHTML,footer);
  assert.equal(w.document.querySelectorAll('main').length,1);assert.equal(w.document.querySelectorAll('h1').length,1);assert.equal(w.document.querySelectorAll('.elementor-location-footer').length,1);assert.equal(w.document.querySelectorAll('#root footer').length,0);
  assert.equal(w.location.hash,'');assert.ok(!JSON.stringify(calls).includes('synthetic-only'));
  if(mode==='login'){assert.ok(w.document.querySelector('#root form input[type="email"]'));assert.equal(w.document.querySelector('h1').textContent,'Lembretes');}
  else if(mode==='authenticated'){assert.ok(w.document.body.textContent.includes('Já logado como fixture@example.test'));assert.equal(w.document.querySelector('#root input[type="email"]'),null);assert.equal(w.document.querySelector('#root input[type="password"]'),null);assert.ok([...w.document.querySelectorAll('#root button')].some(b=>b.textContent==='Excluir conta'));}
  else {assert.equal(w.document.querySelector('#root button').textContent,'Confirmar email');assert.equal(w.document.querySelector('#root form'),null);}
 }finally{w.close();}
}
console.log('Shared header/footer preserved in compiled login, authenticated and email confirmation states; synthetic API only.');
