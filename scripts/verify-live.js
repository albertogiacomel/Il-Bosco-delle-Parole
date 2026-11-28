import assert from 'node:assert/strict';
import { readFile, readdir, writeFile } from 'node:fs/promises';
import { resolve, join } from 'node:path';
import { createHash } from 'node:crypto';
import { openBrowser, delay } from './browser-driver.js';
import { data } from '../src/core.ts';

const url=process.env.GAME_PUBLIC_URL;
if(!url||new URL(url).protocol!=='https:')throw new Error('Imposta GAME_PUBLIC_URL con l’URL HTTPS pubblicato');
const root=resolve(import.meta.dirname,'..');
const artifacts=join(root,'artifacts/codex/session-20261023');
const expected=await readFile(join(root,'dist/index.html'));
const response=await fetch(url,{signal:AbortSignal.timeout(30000)});
assert.equal(response.status,200);
const received=Buffer.from(await response.arrayBuffer());
const moduleText=buffer=>buffer.toString('utf8').match(/<script\b[^>]*\bid="bosco-runtime"[^>]*>([\s\S]*?)<\/script>/u)?.[1];
assert.ok(moduleText(expected),'Modulo locale identificabile');
assert.equal(moduleText(received),moduleText(expected),'Modulo del gioco pubblico identico alla versione locale verificata');
for(const name of ['runtime.js','site.css','design-tokens.css']){
 const asset=await fetch(new URL('site-privacy/'+name,url),{signal:AbortSignal.timeout(20000)});
 assert.equal(asset.status,200);assert.deepEqual(Buffer.from(await asset.arrayBuffer()),await readFile(join(root,'dist/site-privacy',name)));
}
const profiles=(await readdir(artifacts,{withFileTypes:true})).filter(p=>p.isDirectory()&&/^browser-profile-[0-9]+$/u.test(p.name));
const page=await openBrowser(root,{entry:'/dist/index.html',artifactsPath:artifacts,profilePath:profiles.length?join(artifacts,profiles[0].name):undefined});
const {command,evaluate}=page;
try{
 await command('Page.navigate',{url});
 await command('Emulation.setDeviceMetricsOverride',{width:390,height:844,deviceScaleFactor:1,mobile:true});
 for(let i=0;i<100;i++){
  if(await evaluate("document.getElementById('storage')?.textContent.length>0"))break;
  await delay(100);
 }
 assert.equal(await evaluate("document.title"),'Il bosco delle parole');
 for(let i=0;i<100&&!await evaluate('Boolean(window.SitePrivacy)');i++)await delay(100);
 await evaluate('window.SitePrivacy.ready.then(()=>true)');await evaluate('document.fonts.ready.then(()=>true)');
 assert.equal(await evaluate("document.querySelectorAll('[data-site-header]').length"),1);
 assert.equal(await evaluate("document.querySelectorAll('[data-site-footer]').length"),1);
 const click=async selector=>{
  await evaluate(`document.querySelector(${JSON.stringify(selector)}).scrollIntoView({block:'center',behavior:'instant'})`);
  await evaluate('new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)))');
  const point=await evaluate(`(()=>{const r=document.querySelector(${JSON.stringify(selector)}).getBoundingClientRect();return {x:r.x+r.width/2,y:r.y+r.height/2};})()`);
  await command('Input.dispatchMouseEvent',{type:'mousePressed',...point,button:'left',clickCount:1});
  await command('Input.dispatchMouseEvent',{type:'mouseReleased',...point,button:'left',clickCount:1});
 };
 if(await evaluate("Boolean(document.querySelector('#klaro .cookie-notice .cm-btn-decline'))"))await click('#klaro .cookie-notice .cm-btn-decline');
 await click('[data-category="mix"]');
 const prompt=await evaluate("document.getElementById('sentence').textContent");
 const card=data.find(c=>c[1]===prompt);assert.ok(card);
 const index=await evaluate(`[...document.querySelectorAll('#choices button')].findIndex(b=>b.textContent===${JSON.stringify(card[2])})`);
 assert.ok(index>=0);await click('#choices button:nth-child('+(index+1)+')');
 assert.equal(await evaluate("document.getElementById('progress').value"),1);
 assert.equal(await evaluate("document.getElementById('next').hidden"),false);
 assert.equal(await evaluate("document.documentElement.scrollWidth<=innerWidth"),true);
 assert.deepEqual(page.errors,[]);
 const shot=await command('Page.captureScreenshot',{format:'png'});
 await writeFile(join(artifacts,'public-mobile.png'),Buffer.from(shot.data,'base64'));
 const report={timestamp:new Date().toISOString(),url,status:'PASS',http_status:response.status,bytes:received.length,sha256:createHash('sha256').update(received).digest('hex'),game_module_sha256:createHash('sha256').update(moduleText(received)).digest('hex'),html_identical:received.equals(expected),checks:['Modulo pubblico identico al gioco verificato; HTML edge registrato separatamente','Shell, token e CSS pubblici identici alla fonte canonica','Accesso anonimo senza pagina di login','Interazione nativa: avvio e risposta corretta','Layout mobile senza overflow'],errors:page.errors};
 await writeFile(join(artifacts,'public-verification.json'),JSON.stringify(report,null,2)+'\n','utf8');
 console.log(JSON.stringify(report,null,2));
}finally{await page.close();}
