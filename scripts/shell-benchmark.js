import { readFile, readdir, writeFile } from 'node:fs/promises';
import { resolve, join } from 'node:path';
import { openBrowser, delay } from './browser-driver.js';
const root=resolve(import.meta.dirname,'..');
const artifacts=join(root,'artifacts/codex/session-20261023');
const phase=process.env.BENCH_PHASE||'before';
if(!['before','after'].includes(phase))throw new Error('BENCH_PHASE non valido');
const url='https://il-bosco-delle-parole.pages.dev/';
const timings=[];
for(let i=0;i<12;i++){
 const start=performance.now();const response=await fetch(url,{cache:'no-store',signal:AbortSignal.timeout(20000)});
 if(response.status!==200)throw new Error('HTTP '+response.status);
 await response.arrayBuffer();timings.push(performance.now()-start);
}
const sorted=[...timings].sort((a,b)=>a-b),mean=timings.reduce((a,b)=>a+b,0)/timings.length;
const kitArtifacts=resolve(root,'../videogames-kit/artifacts');
const profiles=(await readdir(kitArtifacts,{withFileTypes:true})).filter(p=>p.isDirectory()&&/^browser-profile-[0-9]+$/u.test(p.name));
if(!profiles.length)throw new Error('Profilo QA riutilizzabile non disponibile');
const page=await openBrowser(root,{entry:'/dist/index.html',artifactsPath:artifacts,profilePath:join(kitArtifacts,profiles[0].name)});
const geometry={};
try{
 for(const [name,target] of [['standard','https://wordchain.giacomel.info/'],['bosco',url]]){
  await page.command('Page.navigate',{url:target});
  for(let i=0;i<100;i++){if(await page.evaluate("Boolean(document.body)&&document.readyState==='complete'"))break;await delay(100);}
  if(phase==='after'){
   for(let i=0;i<100&&!await page.evaluate('Boolean(window.SitePrivacy)');i++)await delay(100);
   await page.evaluate('window.SitePrivacy.ready.then(()=>true)');await page.evaluate('document.fonts.ready.then(()=>true)');
  }
  await delay(500);
  for(const width of [1280,390,320]){
   await page.command('Emulation.setDeviceMetricsOverride',{width,height:1000,deviceScaleFactor:1,mobile:width<500});
   const value=await page.evaluate(`(()=>{const inspect=selector=>{const n=document.querySelector(selector);if(!n)return null;const r=n.getBoundingClientRect(),s=getComputedStyle(n);return {width:r.width,height:r.height,font:s.fontFamily,fontSize:s.fontSize,lineHeight:s.lineHeight};};return {header:inspect('[data-site-header]'),footer:inspect('[data-site-footer]'),overflow:document.documentElement.scrollWidth>innerWidth};})()`);
   geometry[name+'-'+width]=value;
   if(phase==='after'&&name==='bosco'){if(!value.header||!value.footer||value.overflow)throw new Error('Shell incompleta o overflow a '+width);}
  }
  const shot=await page.command('Page.captureScreenshot',{format:'png'});
  await writeFile(join(artifacts,phase+'-'+name+'-shell.png'),Buffer.from(shot.data,'base64'));
 }
 const result={phase,timestamp:new Date().toISOString(),url,workload:'12 sequential anonymous GETs of the full HTML document from the same workstation and hostname; excludes additional assets and interactive rendering. Remote CDN timings are noisy, not proof of a speedup.',mean_ms:mean,p50_ms:sorted[5],p95_ms:sorted[11],ops_per_second:1000/mean,samples:timings,geometry,html_bytes:(await readFile(join(root,'dist/index.html'))).length};
 await writeFile(join(artifacts,'shell-benchmark-'+phase+'.json'),JSON.stringify(result,null,2)+'\n','utf8');
 console.log(JSON.stringify({phase,mean_ms:mean,p50_ms:sorted[5],p95_ms:sorted[11],ops_per_second:1000/mean,geometry},null,2));
}finally{await page.close();}
