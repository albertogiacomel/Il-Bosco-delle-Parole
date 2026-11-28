export type Category = 'h' | 'd' | 'm';
export type Exercise = readonly [Category, string, string, string, string, string];
export interface Save { version: 1; stars: number; }
export const data: readonly Exercise[]=[
["h","Io ___ una mela.","ho","o","Ho indica che possiedo qualcosa.","🍎"],
["h","Vuoi latte ___ acqua?","o","ho","O serve per scegliere.","🥛"],
["h","Tu ___ una palla.","hai","ai","Hai: tu possiedi qualcosa.","⚽"],
["h","Porto il pane ___ nonni.","ai","hai","Ai nonni: a chi porto il pane?","🥖"],
["h","Luca ___ un cane.","ha","a","Ha: lui possiede qualcosa.","🐕"],
["h","Vado ___ casa.","a","ha","A casa indica dove vado.","🏠"],
["h","I nonni ___ un gatto.","hanno","anno","Hanno: loro possiedono qualcosa.","🐈"],
["h","Un ___ ha dodici mesi.","anno","hanno","Anno è un periodo di tempo.","📅"],
["d","Il gatto gioca con la ___.","palla","pala","Palla ha due L: pal-la. La pala serve per scavare.","⚽"],
["d","Mangio una ___ di pane.","fetta","feta","Fetta ha due T: fet-ta.","🍞"],
["d","La ___ brilla nel cielo.","stella","stela","Stella ha due L: stel-la.","⭐"],
["d","Dormo nel mio ___.","letto","leto","Letto ha due T: let-to.","🛏️"],
["d","Il ___ canta.","gallo","galo","Gallo ha due L: gal-lo.","🐓"],
["d","La ___ mi abbraccia.","mamma","mama","Mamma ha due M vicine: mam-ma.","💛"],
["d","Sul prato vola una ___.","farfalla","farfala","Farfalla ha due L: far-fal-la.","🦋"],
["d","Mangio un ___.","biscotto","biscoto","Biscotto ha due T: bi-scot-to.","🍪"],
["m","Il mio amico si chiama ___.","Luca","luca","I nomi delle persone iniziano con la maiuscola.","👦"],
["m","La mia amica si chiama ___.","Anna","anna","Anna è un nome proprio: inizia con A grande.","👧"],
["m","___ gatto dorme.","Il","il","La prima parola di una frase inizia con la maiuscola.","🐈"],
["m","___ sole splende.","Il","il","All’inizio della frase scrivo la maiuscola.","☀️"],
["m","La nonna vive a ___.","Roma","roma","I nomi delle città iniziano con la maiuscola.","🏛️"],
["m","Il mio cane si chiama ___.","Fido","fido","Anche il nome proprio di un animale ha la maiuscola.","🐶"],
["m","___ gioco con la palla.","Io","io","La prima parola della frase ha la maiuscola.","⚽"],
["m","La maestra si chiama ___.","Sara","sara","Sara è un nome proprio: inizia con S grande.","📚"]
];

export const normalize=(s: string): string=>s.normalize("NFC").trim().replace(/\s+/g," ").replace(/[.!?]+$/u,"");
export function shuffle<T>(items: readonly T[],random: () => number=Math.random): T[] {
 const result=[...items];
 for(let i=result.length-1;i>0;i--){
  const j=Math.floor(random()*(i+1));
  [result[i],result[j]]=[result[j]!,result[i]!];
 }
 return result;
}
export function makeRound(category: string,random: () => number=Math.random): Exercise[]{
 if(!["h","d","m","mix"].includes(category))throw new Error("Sentiero non valido");
 const pool=shuffle(data,random);
 return category==="mix"
  ?shuffle(["h","d","m"].flatMap(cat=>pool.filter(c=>c[0]===cat).slice(0,2)),random)
  :pool.filter(c=>c[0]===category).slice(0,6);
}
export function parseSave(raw: string | null): Save{
 if(raw===null)return {version:1,stars:0};
 const saved: unknown=JSON.parse(raw);
 if(typeof saved!=='object'||saved===null||!('version' in saved)||saved.version!==1||!('stars' in saved)||typeof saved.stars!=='number'||!Number.isSafeInteger(saved.stars)||saved.stars<0)
  throw new Error("Salvataggio non supportato");
 return {version:1,stars:saved.stars};
}

