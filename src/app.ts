import { normalize, shuffle, makeRound, parseSave } from "./core.js";
import type { Exercise } from './core.js';
import { mountSharedUI } from './site-ui.js';
interface Elements {mode:HTMLSelectElement;progress:HTMLProgressElement;reader:HTMLDetailsElement;answer:HTMLInputElement;form:HTMLFormElement;listen:HTMLButtonElement;help:HTMLButtonElement;}
function $<K extends keyof Elements>(id:K): Elements[K];
function $(id:string): HTMLElement;
function $(id:string): HTMLElement {const element=document.getElementById(id);if(!element)throw new Error('Missing element: '+id);return element;}
let stars=0,canSave=true,round: Exercise[]=[],position=0,attempts=0;
let solved=false,helped=false,independent=0,mode="choice",active=false;
const key="bosco-parole-v1";
try{ const saved=parseSave(localStorage.getItem(key)); stars=saved.stars; }catch(error){ canSave=false; $("storage").textContent="I progressi restano solo in questa partita."; }
if(canSave)$("storage").textContent="Il totale delle parole allenate si salva in questo browser.";
function updateGarden(done: number){ $("garden").textContent=Array.from({length:6},(_,i)=>i<done?"🌳":"🌱").join(" "); $("garden").setAttribute("aria-label",done+" alberi cresciuti su 6"); }
function totals(){$("stars").textContent="⭐ "+stars+" parole allenate";}
totals();
let speechRun=0;
function stopVoice(){speechRun++;if("speechSynthesis" in window)speechSynthesis.cancel();}
function screen(id: 'home'|'play'|'finish'){ ["home","play","finish"].forEach(name=>$(name).hidden=name!==id); }
function current(): Exercise {const exercise=round[position];if(!exercise)throw new Error('No active exercise');return exercise;}
function full(){const c=current();return c[1].replace("___",c[2]);}
function start(category: string){ stopVoice();mode=$("mode").value; round=makeRound(category); position=0;independent=0;active=true;screen("play");show(); }
function show(){
 solved=false;attempts=0;helped=false; updateGarden(position); $("step").textContent="Passo "+(position+1)+" di 6"; $("progress").value=position;
 $("picture").textContent=current()[5]; $("sentence").textContent=mode==="choice"?current()[1]:"Ascolta e scrivi la frase.";
 $("choices").hidden=mode!=="choice"; $("form").hidden=mode!=="write"; $("reader").hidden=mode!=="write";
 $("reader").open=false; $("readText").textContent=full(); $("answer").value="";$("answer").disabled=false;
 $("form").querySelector("button")!.disabled=false; $("next").hidden=true; $("help").disabled=false;
 $("feedback").textContent="La volpe è qui per aiutarti. 🦊";
 $("audioNote").textContent="speechSynthesis" in window ?"Premi Ascolta. Se non senti la voce, chiedi a un adulto." :"Voce non disponibile: chiedi a un adulto di leggere.";
 $("listen").disabled=!("speechSynthesis" in window)||!sharedUI.canSpeak(); $("choices").replaceChildren();
 shuffle([current()[2],current()[3]]).forEach(word=>{ const b=document.createElement("button"); b.textContent=word;b.onclick=()=>check(word); $("choices").append(b); });
 if(!$("listen").disabled)$("listen").focus();
 else if(mode==="write")$("answer").focus();
 else $("choices").querySelector("button")!.focus();
}
function check(value: string){
 if(solved||!active)return;
 if(!value.trim()){ $("feedback").textContent="Scrivi la frase, poi premi Controlla."; $("answer").focus();return; }
 const expected=mode==="choice"?current()[2]:full();
 if(normalize(value)!==normalize(expected)){
  attempts++;helped=true; $("feedback").textContent=attempts>=2 ?"Guardiamo insieme: «"+expected+"». Ora prova tu! "+current()[4] :"Riproviamo insieme. "+current()[4];
  if(mode==="write")$("answer").focus(); return;
 }
 solved=true; if(!helped)independent++; if(stars<Number.MAX_SAFE_INTEGER)stars++;totals();
 if(canSave){ try{localStorage.setItem(key,JSON.stringify({version:1,stars}));}catch(error){ canSave=false; $("storage").textContent="Salvataggio non disponibile: progressi solo in questa partita."; } }
 $("feedback").textContent=(helped?"Ce l’hai fatta con un aiuto! 🌱 ":"Ben fatto! ⭐ ")+current()[4];
 $("progress").value=position+1; updateGarden(position+1); $("choices").querySelectorAll("button").forEach(b=>b.disabled=true);
 $("answer").disabled=true; $("form").querySelector("button")!.disabled=true; $("help").disabled=true;
 $("next").textContent=position===5?"Guarda il tuo bosco 🌳":"Avanti →"; $("next").hidden=false;$("next").focus();
}
document.querySelectorAll<HTMLButtonElement>("[data-category]").forEach(b=>{ b.onclick=()=>{if(b.dataset.category)start(b.dataset.category);}; });
$("form").onsubmit=e=>{e.preventDefault();check($("answer").value);};
$("help").onclick=()=>{ helped=true; $("feedback").textContent=current()[4]+(mode==="write"?" Ricorda anche la maiuscola all’inizio della frase.":""); };
$("reader").ontoggle=()=>{if($("reader").open)helped=true;};
$("listen").onclick=()=>{
 if(!active||!("speechSynthesis" in window)||!sharedUI.canSpeak())return; stopVoice();
 const run=speechRun; const u=new SpeechSynthesisUtterance(full()); u.lang="it-IT";u.rate=.8;
 const voice=speechSynthesis.getVoices().find(v=>v.lang.startsWith("it")); if(voice)u.voice=voice;
 u.onerror=()=>{if(run!==speechRun||!active)return;$("audioNote").textContent="La voce non è disponibile. Chiedi a un adulto di leggere.";};
 speechSynthesis.speak(u);
};
$("next").onclick=()=>{
 if(!solved||!active)return; stopVoice();
 if(++position===6){ active=false;screen("finish"); $("result").textContent=independent+" risposte senza aiuti e "+(6-independent)+" con un aiuto. Tutte fanno crescere il bosco!"; $("again").focus(); }else show();
};
function home(){active=false;stopVoice();screen("home");$("mode").focus();}
$("back").onclick=home; $("again").onclick=home;
$("brand").onclick=e=>{e.preventDefault();home();};
$("restart").onclick=home;
document.addEventListener("visibilitychange",()=>{if(document.hidden)stopVoice();});
window.addEventListener("pagehide",stopVoice);
const sharedUI=mountSharedUI({stopVoice});

