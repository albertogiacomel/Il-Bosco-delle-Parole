# Verifica della consegna

Il gioco e pubblicato su https://bosco.giacomel.info/, con host alternativo https://il-bosco-delle-parole.pages.dev/. Il CNAME proxied e stato creato e riletto via API dopo un consenso OAuth DNS separato, mantenendo il token soltanto in memoria. I grant Pages iniziali non consentivano la modifica DNS. Le ricevute sono dns-before.json e dns-verification.json negli artifact.

La prima consegna era un nuovo gioco e non aveva una baseline di performance precedente. La successiva migrazione al design system condiviso e invece misurata prima/dopo: i file shell-benchmark-before/after.json e robot-before/benchmark.json / robot-after-benchmark.json raccolgono 12 GET sequenziali del documento sullo stesso hostname e dalla stessa workstation per ciascun confronto. Il report finale riporta mean, p50, p95, ops/s e rapporto; queste misure di rete sono rumorose, escludono gli asset aggiuntivi e non misurano GPU o FPS.

La logica e verificata con 7 test Node (incluse sicurezza callback OAuth e protezione da conflitti DNS). Il nuovo gate del design system aggiunge 3 test positivi/negativi e verifica 10 siti registrati: asset, identita, manifest e inclusione della shell nell'entrypoint.

Edge con input nativi verifica una partita completa, dettato sensibile alle maiuscole, salvataggi, versioni future, fallback voce/storage, impostazioni condivise, IT/EN della shell, tema, mobile a 320/390 px e desktop. Le frasi e l'area didattica restano intenzionalmente in italiano, con attributo lang corretto. Il contratto vocale e provato con uno stub; la pronuncia sul dispositivo del bambino non e stata ascoltata.

La verifica del vero URL pubblico confronta il modulo eseguibile del gioco e gli asset comuni con i file testati, prova avvio e risposta corretta e registra l'hash dell'HTML completo. L'edge Cloudflare aggiunge contenuto al documento: non si dichiara che l'intero HTML sia identico al file locale quando non lo e.

La shell di Word Chain e la fonte canonica coincidono byte per byte. Header e footer del Bosco hanno lo stesso font (Giacomel Inter 14/21 px) e le stesse altezze (header 73 px, footer 73/109/125 px a desktop/390/320). La differenza di larghezza desktop deriva dalla scrollbar del contenuto; a mobile le larghezze coincidono. I componenti sono riusati, non duplicati per il gioco.

Robot3D usa ora gli stessi asset comuni e conserva navigazione contestuale, tema e contenuto 3D. Il test locale e pubblico verifica lingua, tema, camminata e risata con tastiera reale, dimensioni e assenza di overflow.

Il root SOUL_GLOBAL e la nuova regola R-DESIGN-SYSTEM sono aggiornati sul NAS; la KB e sincronizzata con il metodo nativo mirato sync_file e verificata via repository. Il sync completo della wiki resta un problema distinto per identita duplicate gia segnalate: nessuna identita altrui e stata modificata per forzarlo. Gli indici Windows e il mirror SOUL sono sincronizzati e l'audit canonico passa.

I cinque profili temporanei originari risultano rimossi alla verifica successiva al passaggio manuale (zero residui). L'agente non ha eseguito la cancellazione. La QA successiva riutilizza un profilo gia esistente del kit, senza ricreare profili nel Bosco. Nessuna protezione e stata indebolita.

Le pubblicazioni del gioco e di Robot3D sono Direct Upload; questi sorgenti restano disponibili localmente per review. La scheda Bosco IT/EN e invece pubblicata nel repository website con commit badca550dd46fe4340379b98a58f1edc418e33a8: workflow CI sullo SHA esatto concluso success e Vercel success. La scheda, la copertina e il link sono verificati nel browser pubblico. Il gate R54 usa il vero account proprietario, con quota mensile autenticata sotto soglia e nessun addebito; il budget UI $0 non e verificato.

I tre moduli applicativi del Bosco sono ora TypeScript strict (.ts), con TypeScript 5.9.3 vincolato, noUncheckedIndexedAccess ed exactOptionalPropertyTypes. Sono stati aggiornati build e chiamanti dei test, verificati 7 test Node, controllo dei tipi, build, 11 gruppi browser e modulo pubblico identico a quello testato. I benchmark di rete prima/dopo della migrazione sono negli artifact globali bosco-release-20261023/typescript-benchmark-before/after.json; non dimostrano un miglioramento di performance dovuto a TypeScript.
