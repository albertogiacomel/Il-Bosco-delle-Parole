import assert from 'node:assert/strict';
import { writeFile } from 'node:fs/promises';
import { resolve, join } from 'node:path';
import { openBrowser, delay } from './browser-driver.js';
const root=resolve(import.meta.dirname,'../../Robot3D');
const artifacts=resolve(import.meta.dirname,'../artifacts/codex/session-20261023');
const page=await openBrowser(root,{entry:'/dist/index.html',artifactsPath:artifacts,webgl:true});
const {command,evaluate}=page;
async function wait(expr){for(let i=0;i<200;i++){if(await evaluate(expr))return;await delay(100);}throw new Error(expr);}
async function click(selector){
 await evaluate(`document.querySelector(${JSON.stringify(selector)}).scrollIntoView({block:'center',behavior:'instant'})`);
 await evaluate('new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)))');
 const p=await evaluate(`(()=>{const r=document.querySelector(${JSON.stringify(selector)}).getBoundingClientRect();return {x:r.x+r.width/2,y:r.y+r.height/2};})()`);
 await command('Input.dispatchMouseEvent',{type:'mousePressed',...p,button:'left',clickCount:1});
 await command('Input.dispatchMouseEvent',{type:'mouseReleased',...p,button:'left',clickCount:1});
}
async function key(value,code,type='keyDown'){await command('Input.dispatchKeyEvent',{type,key:value,code,windowsVirtualKeyCode:value.toUpperCase().charCodeAt(0)});}
try{
 await command('Emulation.setDeviceMetricsOverride',{width:1280,height:1000,deviceScaleFactor:1,mobile:false});
 if(process.env.ROBOT_PUBLIC_URL)await command('Page.navigate',{url:process.env.ROBOT_PUBLIC_URL});
 await wait('Boolean(window.__robot)&&Boolean(window.SitePrivacy)');
 await evaluate('window.SitePrivacy.ready.then(()=>true)');await evaluate('document.fonts.ready.then(()=>true)');
 if(await evaluate("Boolean(document.querySelector('#klaro .cookie-notice .cm-btn-decline'))"))await click('#klaro .cookie-notice .cm-btn-decline');
 assert.equal(await evaluate("document.querySelectorAll('[data-site-header]').length"),1);
 assert.equal(await evaluate("document.querySelectorAll('[data-site-footer]').length"),1);
 assert.equal(await evaluate("getComputedStyle(document.querySelector('[data-site-header]')).fontSize"),'14px');
 await click('[data-site-language=en]');await wait("document.documentElement.lang==='en'");
 assert.ok((await evaluate("document.querySelector('[data-i18n=\"hero.title\"]').textContent")).includes('drawing'));
 await click('[data-site-language=it]');
 await click('#theme-toggle');
 assert.equal(await evaluate("document.documentElement.classList.contains('dark')"),await evaluate("document.documentElement.dataset.theme==='dark'"));
 await click('#scene');await evaluate('document.activeElement.blur()');
 const before=await evaluate('window.__robot.position()');await key('w','KeyW');await delay(600);await key('w','KeyW','keyUp');
 const after=await evaluate('window.__robot.position()');assert.ok(Math.hypot(after.x-before.x,after.z-before.z)>.1);
 await key('l','KeyL');await key('l','KeyL','keyUp');await delay(200);assert.equal(await evaluate('window.__robot.state()'),'laugh');
 for(const width of [1280,390,320]){
  await command('Emulation.setDeviceMetricsOverride',{width,height:900,deviceScaleFactor:1,mobile:width<500});
  assert.equal(await evaluate('document.documentElement.scrollWidth<=innerWidth'),true);
 }
 assert.deepEqual(page.errors,[]);
 const shot=await command('Page.captureScreenshot',{format:'png'});await writeFile(join(artifacts,'robot-shared-shell.png'),Buffer.from(shot.data,'base64'));
 const report={timestamp:new Date().toISOString(),target:process.env.ROBOT_PUBLIC_URL||'local',status:'PASS',checks:['Shell canonica unica e font 14px','IT/EN collegato al contenuto Robot3D','Tema scena e shell coerenti','Camminata e risata tramite tastiera nativa','Nessun overflow a 1280/390/320px'],errors:page.errors};
 await writeFile(join(artifacts,process.env.ROBOT_PUBLIC_URL?'robot-public-verification.json':'robot-local-verification.json'),JSON.stringify(report,null,2)+'\n','utf8');console.log(JSON.stringify(report));
}finally{await page.close();}
