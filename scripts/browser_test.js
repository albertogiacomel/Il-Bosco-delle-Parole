import assert from 'node:assert/strict';
import { readFile, writeFile } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { openBrowser, delay } from './browser-driver.js';
import { data } from '../src/core.ts';

const root=resolve(import.meta.dirname,'..');
const artifacts=join(root,'artifacts/codex/session-20261023');
const page=await openBrowser(root,{entry:'/dist/index.html',artifactsPath:artifacts});
const { evaluate, command }=page;
const checks=[];
const started=performance.now();
async function wait(expression){
 for(let i=0;i<100;i++){if(await evaluate(expression))return;await delay(50);}
 await screenshot('debug-last.png');
 throw new Error('Condizione non soddisfatta: '+expression+' '+JSON.stringify(await evaluate("({language:document.documentElement.lang,preferences:window.__gameKit?.settings.getSnapshot(),modal:document.querySelector('#klaro .cookie-modal')?.className,errors:document.body.dataset.preferenceStorage})")));
}
async function click(selector){
 if(await evaluate("location.protocol!=='file:'")){
  await wait('Boolean(window.SitePrivacy)');
  await evaluate('window.SitePrivacy.ready.then(()=>true)');
  await wait("getComputedStyle(document.querySelector('[data-site-header]')).fontSize==='14px'");
  await evaluate('document.fonts.ready.then(()=>true)');
 }
 await evaluate(`document.querySelector(${JSON.stringify(selector)}).scrollIntoView({block:'center',behavior:'instant'})`);
 await evaluate('new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)))');
 const point=await evaluate(`(()=>{const e=document.querySelector(${JSON.stringify(selector)});const r=e.getBoundingClientRect();if(!r.width||!r.height)throw new Error('Controllo invisibile: '+${JSON.stringify(selector)});const x=r.x+r.width/2,y=r.y+r.height/2;const hit=document.elementFromPoint(x,y);if(!e.contains(hit)&&hit!==e)throw new Error('Controllo coperto: '+${JSON.stringify(selector)}+' da '+hit?.outerHTML.slice(0,150));return {x,y};})()`);
 await command('Input.dispatchMouseEvent',{type:'mousePressed',...point,button:'left',clickCount:1});
 await command('Input.dispatchMouseEvent',{type:'mouseReleased',...point,button:'left',clickCount:1});
}
async function enter(value){
 await click('#answer');
 await evaluate("document.getElementById('answer').value=''");
 await command('Input.insertText',{text:value});
 await command('Input.dispatchKeyEvent',{type:'keyDown',key:'Enter',code:'Enter',windowsVirtualKeyCode:13,text:'\r',unmodifiedText:'\r'});
 await command('Input.dispatchKeyEvent',{type:'keyUp',key:'Enter',code:'Enter',windowsVirtualKeyCode:13});
}
async function screenshot(name){
 const shot=await command('Page.captureScreenshot',{format:'png',captureBeyondViewport:false});
 await writeFile(join(artifacts,name),Buffer.from(shot.data,'base64'));
}
try{
 await command('Emulation.setDeviceMetricsOverride',{width:1280,height:1000,deviceScaleFactor:1,mobile:false});
 await wait("document.querySelectorAll('[data-category]').length===4 && document.getElementById('storage').textContent.length>0");
 await wait("Boolean(window.__gameKit)&&Boolean(document.querySelector('[data-site-header]'))&&Boolean(document.querySelector('[data-site-footer]'))");
 await evaluate('window.SitePrivacy.ready.then(()=>true)');
 await evaluate('document.fonts.ready.then(()=>true)');
 await wait("getComputedStyle(document.querySelector('[data-site-header]')).fontSize==='14px'");
 if(await evaluate("Boolean(document.querySelector('#klaro .cookie-notice .cm-btn-decline'))"))await click('#klaro .cookie-notice .cm-btn-decline');
 assert.equal(await evaluate("document.querySelectorAll('[data-site-header]').length"),1);
 assert.equal(await evaluate("getComputedStyle(document.querySelector('[data-site-header]')).fontSize"),'14px');
 assert.equal(await evaluate("document.querySelector('[data-site-header] [data-site-home]').href"),'https://www.giacomel.info/');
 await click('[data-site-language="en"]');
 await wait("document.documentElement.lang==='en'");
 assert.equal(await evaluate("document.querySelector('main').lang"),'it');
 await click('[data-site-language="it"]');
 await click('[data-kit-settings]');
 await wait("document.querySelector('[data-kit-dialog]').open");
 await evaluate("(()=>{const e=document.querySelector('[data-setting=theme]');e.value='dark';e.dispatchEvent(new Event('change',{bubbles:true}));})()");
 assert.equal(await evaluate("document.body.dataset.agTheme"),'dark');
 await click('[data-setting=muted]');
 assert.equal(await evaluate("document.getElementById('listen').disabled"),true);
 await click('[data-setting=muted]');
 await evaluate("(()=>{const e=document.querySelector('[data-setting=theme]');e.value='light';e.dispatchEvent(new Event('change',{bubbles:true}));})()");
 await command('Input.dispatchKeyEvent',{type:'keyDown',key:'Escape',code:'Escape',windowsVirtualKeyCode:27});
 await command('Input.dispatchKeyEvent',{type:'keyUp',key:'Escape',code:'Escape',windowsVirtualKeyCode:27});
 await wait("!document.querySelector('[data-kit-dialog]').open");
 assert.equal(await evaluate("window.SitePrivacy.hasConsent('advertising')"),false);
 checks.push('Shell Word Chain condivisa: home, IT/EN, impostazioni native, tema scuro, voce muta e consenso negato di default');
 await command('Emulation.setDeviceMetricsOverride',{width:1280,height:1000,deviceScaleFactor:1,mobile:false});
 await screenshot('home-desktop.png');
 for(const width of [1280,390,320]){
  await command('Emulation.setDeviceMetricsOverride',{width,height:900,deviceScaleFactor:1,mobile:width<500});
  const layout=await evaluate(`(()=>{const nodes=[...document.querySelectorAll('[data-category]')];return {overflow:document.documentElement.scrollWidth>innerWidth,widths:nodes.map(n=>n.getBoundingClientRect().width),heights:nodes.map(n=>n.getBoundingClientRect().height)};})()`);
  assert.equal(layout.overflow,false);
  assert.ok(Math.max(...layout.widths)-Math.min(...layout.widths)<=1);
  assert.ok(layout.heights.every(h=>h>=44));
 }
 checks.push('Layout 1280, 390 e 320 px: nessun overflow, schede uguali, target accessibili');
 await screenshot('home-mobile.png');
 await click('[data-category="h"]');
 await wait("!document.getElementById('play').hidden");
 const prompt=await evaluate("document.getElementById('sentence').textContent");
 const card=data.find(c=>c[1]===prompt);
 const initialStars=await evaluate("Number(document.getElementById('stars').textContent.match(/[0-9]+/)[0])");
 const choose=async word=>{
  const index=await evaluate(`[...document.querySelectorAll('#choices button')].findIndex(b=>b.textContent===${JSON.stringify(word)})`);
  assert.ok(index>=0);await click('#choices button:nth-child('+(index+1)+')');
 };
 await choose(card[3]);
 assert.equal(await evaluate("document.getElementById('next').hidden"),true);
 assert.equal(await evaluate("Number(document.getElementById('stars').textContent.match(/[0-9]+/)[0])"),initialStars);
 await choose(card[3]);
 assert.ok((await evaluate("document.getElementById('feedback').textContent")).includes(card[2]));
 await choose(card[2]);
 assert.equal(await evaluate("document.getElementById('progress').value"),1);
 assert.equal(await evaluate("document.querySelectorAll('#choices button:disabled').length"),2);
 const solvedStars=await evaluate("document.getElementById('stars').textContent");
 await evaluate("document.querySelector('#choices button').click()");
 assert.equal(await evaluate("document.getElementById('stars').textContent"),solvedStars);
 await screenshot('exercise-mobile.png');
 assert.equal(await evaluate("document.documentElement.scrollWidth<=innerWidth"),true);
 checks.push('Click nativi: errore, aiuto dopo due tentativi, correzione, stelle senza duplicati');
 for(let i=1;i<6;i++){
  await click('#next');
  const nextPrompt=await evaluate("document.getElementById('sentence').textContent");
  await choose(data.find(c=>c[1]===nextPrompt)[2]);
 }
 await click('#next');
 assert.equal(await evaluate("document.getElementById('finish').hidden"),false);
 assert.ok((await evaluate("document.getElementById('result').textContent")).startsWith('5 risposte senza aiuti e 1 con un aiuto'));
 assert.equal(await evaluate("JSON.parse(localStorage.getItem('bosco-parole-v1')).stars"),initialStars+6);
 checks.push('Partita completa da 6 domande, riepilogo corretto e salvataggio');
 await command('Page.reload',{ignoreCache:true});
 await wait(`document.getElementById('stars').textContent.includes('${initialStars+6} parole')`);
 checks.push('Totale preservato dopo ricaricamento');
 await evaluate("document.getElementById('mode').value='write'");
 await click('[data-category="m"]');
 await enter('');
 assert.equal(await evaluate("document.getElementById('next').hidden"),true);
 const phrase=await evaluate("document.getElementById('readText').textContent");
 await enter(phrase.toLowerCase());
 assert.equal(await evaluate("document.getElementById('next').hidden"),true);
 await enter('  '+phrase.replace(/[.!?]+$/u,'')+'  ');
 assert.equal(await evaluate("document.getElementById('next').hidden"),false,JSON.stringify(await evaluate("({answer:document.getElementById('answer').value,expected:document.getElementById('readText').textContent,feedback:document.getElementById('feedback').textContent,mode:document.getElementById('mode').value,focus:document.activeElement.id})")));
 assert.equal(await evaluate("document.getElementById('progress').value"),1);
 checks.push('Dettato con tastiera nativa: vuoto e maiuscole errate rifiutati, punto facoltativo');
 await click('#next');
 await evaluate(`(()=>{window.__speech=[];const stub={cancel(){window.__speech.push({cancel:true});},getVoices(){return [{lang:'it-IT',name:'test'}];},speak(u){window.__speech.push({text:u.text,lang:u.lang,rate:u.rate});}};Object.defineProperty(window,'speechSynthesis',{configurable:true,value:stub});Object.defineProperty(window,'SpeechSynthesisUtterance',{configurable:true,value:class{constructor(text){this.text=text;}}});document.getElementById('listen').disabled=false;})()`);
 await click('#listen');
 const speech=await evaluate("window.__speech.filter(s=>s.text).at(-1)");
 assert.equal(speech.lang,'it-IT');assert.equal(speech.rate,.8);
 assert.equal(speech.text,await evaluate("document.getElementById('readText').textContent"));
 await click('#back');
 assert.ok(await evaluate("window.__speech.at(-1).cancel"));
 checks.push('Contratto audio italiano e interruzione all’uscita (voce simulata, ascolto reale non verificato)');
 await evaluate("localStorage.setItem('bosco-parole-v1',JSON.stringify({version:99,stars:100}))");
 await command('Page.reload',{ignoreCache:true});
 await wait("document.getElementById('storage').textContent.includes('solo')");
 await click('[data-category="d"]');
 const dp=await evaluate("document.getElementById('sentence').textContent");
 await choose(data.find(c=>c[1]===dp)[2]);
 assert.equal(await evaluate("JSON.parse(localStorage.getItem('bosco-parole-v1')).version"),99);
 checks.push('Salvataggio di versione futura preservato senza sovrascrittura');
 await evaluate("localStorage.removeItem('bosco-parole-v1')");
 await command('Page.navigate',{url:pathToFileURL(join(root,'dist/index.html')).href});
 await wait("document.getElementById('storage')?.textContent.length>0");
 await click('[data-category="mix"]');
 assert.equal(await evaluate("document.getElementById('play').hidden"),false);
 assert.equal(await evaluate("document.documentElement.scrollWidth<=innerWidth"),true);
 checks.push('Avvio da file locale con doppio clic, senza server');
 await command('Page.addScriptToEvaluateOnNewDocument',{source:`Object.defineProperty(window,'localStorage',{configurable:true,get(){throw new DOMException('Storage bloccato','SecurityError');}});Object.defineProperty(window,'speechSynthesis',{configurable:true,value:undefined});delete window.speechSynthesis;`});
 await command('Page.reload',{ignoreCache:true});
 await wait("document.getElementById('storage')?.textContent.includes('solo')");
 await click('[data-category="h"]');
 assert.equal(await evaluate("document.getElementById('listen').disabled"),true);
 assert.equal(await evaluate("document.activeElement.parentElement.id"),'choices');
 const fallbackPrompt=await evaluate("document.getElementById('sentence').textContent");
 await choose(data.find(c=>c[1]===fallbackPrompt)[2]);
 assert.equal(await evaluate("document.getElementById('progress').value"),1);
 checks.push('Gioco utilizzabile con storage bloccato e sintesi vocale assente');
 assert.deepEqual(page.errors,[]);
 const html=await readFile(join(root,'dist/index.html'),'utf8');
 assert.ok(!/<(?:script|link)[^>]+(?:src|href)="https?:/u.test(html));
 checks.push('Nessun asset remoto richiesto');
 await writeFile(join(artifacts,'browser-verification.json'),JSON.stringify({timestamp:new Date().toISOString(),status:'PASS',duration_ms:performance.now()-started,checks,errors:page.errors},null,2)+'\n','utf8');
 console.log('PASS: '+checks.join('; '));
}finally{await page.close();}
