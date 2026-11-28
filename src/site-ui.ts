import { registerGameProfile } from '../shared/videogames-kit/src/index.js';
import { createIntegratedSettings, GameUIController } from '../shared/videogames-kit/src/integration.js';

export function mountSharedUI({stopVoice}: {stopVoice: () => void}){
 registerGameProfile({gameId:'bosco-parole',channels:['voice'],defaults:{language:'it',voice:true,effects:false,music:false},messages:{it:{normal:'Con calma'},en:{normal:'At your pace'}}});
 const settings=createIntegratedSettings('bosco-parole',{onError:(error,operation)=>{
  document.body.dataset.preferenceStorage='unavailable';
  window.dispatchEvent(new CustomEvent('preference-storage-error',{detail:{operation,message:error instanceof Error ? error.message : String(error)}}));
 }});
 const controls=document.getElementById('game-controls');
 if(!controls)throw new Error('Game controls mount missing');
 const listen=document.getElementById('listen');
 if(!(listen instanceof HTMLButtonElement))throw new Error('Listen button missing');
 const controller=new GameUIController({gameId:'bosco-parole',settings,root:document.body,mount:controls,onOpen:stopVoice});
 const update=()=>{
  const value=settings.getSnapshot();controls.lang=value.language;
  if(value.muted||!value.voice)stopVoice();
  listen.disabled=!('speechSynthesis' in window)||value.muted||!value.voice;
 };
 settings.subscribe(update);update();
 return {controller,canSpeak:()=>!settings.getSnapshot().muted&&settings.getSnapshot().voice};
}
