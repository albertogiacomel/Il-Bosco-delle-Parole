# Il bosco delle parole

Gioco di italiano per bambini di circa 6 anni: H, doppie e maiuscole. 24 schede, quattro sentieri e turni da sei domande, senza timer, vite o penalità.

## Gioca

Apri `dist/index.html` con doppio clic in Edge, Chrome, Firefox o Safari. Non servono installazioni, account o server. Il funzionamento da file locale è stato verificato in Edge. Gli altri browser non sono stati verificati.

Versione pubblicata e verificata: https://bosco.giacomel.info/

Host alternativo: https://il-bosco-delle-parole.pages.dev/

1. Scegli **Scegli la parola** per iniziare con due risposte grandi.
2. Scegli un sentiero: H, doppie, maiuscole o misto.
3. Premi **Ascolta** per sentire la frase completa. **Un aiutino** mostra una spiegazione.
4. Per allenare il dettato, scegli **Ascolta e scrivi** e scrivi la frase intera.

Nel dettato le maiuscole contano. Spazi ripetuti e punto finale sono tollerati. Dopo due tentativi compare la risposta da ricopiare. Una risposta completata fa crescere un albero, anche se è servito un aiuto.

La voce italiana dipende dal browser e dalle voci del sistema. Alcune voci richiedono Internet. Se non funziona, un adulto può leggere dal riquadro dedicato. Il file del gioco non carica asset remoti e funziona offline con lettura da parte di un adulto.

Si salva solo il totale delle stelle nello stesso browser e dominio, senza nomi o dati personali. La partita in corso non viene salvata. Se il browser impedisce il salvataggio, il gioco lo segnala. Salvataggi non validi o di versioni future non vengono sovrascritti.

## Sviluppo

Richiede Node.js >=22.18, TypeScript ed esbuild come dipendenze di sviluppo e il checkout fratello `videogames-kit`, fonte canonica dei componenti condivisi. I tre moduli applicativi sono TypeScript strict; la build controlla i tipi prima di produrre il JavaScript per il browser. Il gioco compilato non richiede npm. Per creare lo ZIP serve Python 3 con la libreria standard zipfile.

```sh
npm ci
npm run build
npm test
npm run test:browser
node scripts/package.js
```

Il test browser richiede Edge o Chrome già installato. Imposta `BROWSER_BINARY` se necessario. Il runner CDP è riutilizzato da `videogames-kit`, senza modificarne il progetto. Screenshot, verifiche e ricevuta SHA256 sono in `artifacts/codex/session-20261023/`.

La pubblicazione usa Cloudflare Pages con `dist` come unico contenuto pubblico. Il repository è `albertogiacomel/Il-Bosco-delle-Parole`: la CI verifica tipi, build, privacy, kit, unit e gameplay in Chrome; il job `publish` esegue `wrangler pages deploy` solo con la variabile `BOSCO_PUBLISH=true` e il secret `CLOUDFLARE_API_TOKEN`. La verifica pubblica confronta SHA256/contenuto e prova un'interazione reale su schermo mobile; risultato in `public-verification.json`.

Il rilascio verificato passa dal workflow centrale `pages-deploy.yml` del repo AgentPippo (progetto `il-bosco-delle-parole`, verifica dell'hash live).

Il kit condiviso è vendorizzato in `shared/videogames-kit` (manifest con SHA256 verificato da `npm run check:kit`): il build non legge nulla fuori dal repository.

```mermaid
flowchart LR
  C[src/core.ts: schede e regole] --> B[scripts/build.js]
  U[src/app.ts: interazione e audio] --> B
  H[src/index.html e style.css] --> B
  B --> D[dist/index.html: gioco autonomo]
  D --> L[localStorage: totale stelle]
  D --> V[Voce italiana del browser]
```

Per annullare una modifica ai sorgenti, ripristina la versione precedente dei file e rigenera `dist/index.html`. La shell e i controlli vengono dalla stessa fonte di Word Chain. Nella migrazione del design system è stato aggiornato anche l'adapter di Robot3D; gli altri otto siti già conformi sono stati verificati senza ripubblicarli.

## Verifica e limiti

La logica è verificata con test Node; l'interfaccia con Edge e input nativi CDP a 1280, 390 e 320 px. Le prove comprendono una partita completa, dettato con maiuscole, persistenza, protezione dei salvataggi futuri e apertura diretta del file. Il contratto di lettura italiana è verificato con voce simulata; l'audio reale va ascoltato sul dispositivo del bambino.

Non è uno strumento diagnostico o una valutazione scolastica. Conviene iniziare con un singolo turno accompagnato da un adulto.
