# ClassificheSerieA1rugby
Contiene le classifiche giornata per giornata del campionato di Serie A di rugby (girone A1 e i tre gironi A2), con calendario completo e le rose dei giocatori.

La pagina si apre sulla **Home** (prossimo turno, chi è in testa, la tua squadra) e ha tre sezioni:
- **Classifiche**: risultati della giornata (una partita per riga), poi classifica e calendario di tutte le 22 giornate (le partite da giocare hanno il punteggio `-- – --`). Toccando una squadra in classifica si apre la sua formazione nella giornata scelta (titolari e panchina, minuti giocati, ingressi e uscite, mete, cartellini e punti); con le frecce si passa alle formazioni delle altre squadre in ordine di classifica.
  Toccando un **risultato** si apre la scheda della partita: le due formazioni complete a confronto (i 15 titolari numero per numero e la panchina) con i minuti giocati, ingressi e uscite; le mete di ogni squadra con marcatore, minuto e trasformazione; calci piazzati e drop; i cartellini gialli e rossi con il minuto (per i rossi motivo e squalifica dal Giudice Sportivo); le multe date alle due squadre, se ci sono; l'arbitro.
- **Statistiche**: per ogni girone, all'ultima giornata giocata, miglior attacco e miglior difesa, i 5 giocatori con più punti, i 5 con più mete e i 5 migliori al piede (punti da trasformazioni e punizioni) e le classifiche dei cartellini gialli e rossi, più la **squadra più fallosa** (somma di gialli e rossi della squadra). Con pari merito sull'ultimo posto utile compaiono tutti. L'ultimo riquadro, **Tutti i gironi**, mette insieme i quattro gironi. Sotto i gironi si sceglie **Totale** oppure una singola giornata. Si aggiornano da sole con risultati e tabellini.
- **Rose giocatori**: le rose 2026-27 dall'annuario *Rugby 2027* (Pacitti – Volpe), divise per girone e per ruolo. Nella pagina di ogni squadra, in cima, il pulsante **Info società** sotto il nome, che apre staff tecnico e società, più fondazione, colori, campo e sponsor, dall'annuario; file `dati/staff.js`), poi i 5 migliori per punti, mete e punti al piede, più gialli e rossi. Toccando un giocatore si vede la sua scheda partita per partita. La scheda **Stagione** della squadra mostra presenze, minuti e punti di tutti i giocatori, in totale o giornata per giornata.

Dalla scheda di una partita, **Crea la grafica** prepara l'immagine per le storie e i post di Instagram (risultato o formazione).

Colori dei gironi: 1 azzurro, 2 rosso, 3 arancio, 4 viola.

Le statistiche dei giocatori sono calcolate nella pagina dal testo dei tabellini FIR, salvato in `dati/tabellini.js`.

## Dati del sito e correzioni a mano

I dati non stanno più dentro `index.html` ma nella cartella `dati/`; la pagina li carica con un tag `<script>` ciascuno, prima del suo codice.

| File | Contenuto | Chi lo scrive |
|---|---|---|
| `dati/risultati.js` | risultati (`DATA`) | il bot |
| `dati/tabellini.js` | testo dei tabellini FIR (`TABELLINI`) | il bot |
| `dati/arbitri.js` | ufficiali di gara (`ARBITRI`) | il bot (riscritto a ogni esecuzione) |
| `dati/squalifiche.js` | squalifiche dal Giudice Sportivo (`SQUALIFICHE`) | il bot |
| `dati/sanzioni.js` | multe, ammonizioni e altre voci (`SANZIONI`) | il bot |
| `dati/squadre.js` | squadre, gironi e nomi usati dalla FIR (`T`) | a mano |
| `dati/penalita.js` | penalità in classifica (`PEN`) | a mano |
| `dati/rose.js` | rose dei giocatori (`ROSE`) | a mano |
| `dati/staff.js` | staff e società (`STAFF`) | a mano |
| `dati/correzioni.js` | correzioni ai dati del bot (`CORREZIONI`) | a mano, il bot non lo apre mai |

**Per correggere un dato sbagliato della FIR** (risultato, tabellino, arbitro, squalifica, sanzione) aggiungi una riga in `dati/correzioni.js`: ci sono gli esempi per ogni tipo. La pagina carica prima i dati del bot e poi applica le correzioni, quindi restano valide anche quando il bot riscrive i suoi file. Una correzione che non trova il suo dato viene ignorata e segnalata nella console del browser con "Correzione non applicata". Le rose, lo staff, le squadre e le penalità si correggono direttamente nel loro file.

Per pubblicare il sito servono `index.html`, `privacy.html`, `ads.txt` e tutte le cartelle `dati/`, `img/` (foto di copertina) e `font/` (caratteri Bungee Inline, Bungee e Figtree, licenza OFL).

## Aggiornamento automatico

I risultati stanno in `dati/risultati.js`, nel blocco `DATA` (girone → giornata → una riga per partita, con le mete tra parentesi).

La GitHub Action **Aggiorna risultati** (`.github/workflows/aggiorna.yml`) gira da sola: ogni 2 ore dal lunedì al mercoledì e una volta al giorno negli altri giorni.
Legge gli articoli "tabellini" della Serie A pubblicati su [federugby.it](https://www.federugby.it/campionati/), ricava punteggio e mete dai marcatori e salva i risultati nuovi con un commit.

- Ogni partita viene controllata: le mete, le trasformazioni e i calci elencati devono dare esattamente il punteggio finale. Se non tornano, la partita non viene inserita.
- Le partite che non è riuscita a leggere (marcatori mancanti o sbagliati nell'articolo) compaiono nel riepilogo dell'esecuzione, nella scheda **Actions**, con un avviso giallo: vanno aggiunte a mano in `dati/correzioni.js` (sezione `risultati`).
- Le partite già presenti non vengono toccate, salvo che l'articolo riporti un punteggio diverso (rettifica).
- Le penalità in classifica (`PEN`) restano da inserire a mano.
- La stessa Action aggiunge a `dati/tabellini.js` il testo dei tabellini nuovi; quelli già presenti non vengono toccati, così le correzioni fatte a mano restano.
- Per lanciarla subito: scheda **Actions** → *Aggiorna risultati* → **Run workflow**.

### Risultati provvisori dal Match Centre (sabato e domenica)

I tabellini escono di solito il lunedì. Per avere i risultati già nel weekend, la stessa Action legge il Match Centre della FIR con `scripts/risultati_mc.mjs`; il sabato e la domenica gira ogni ora dalle 14 alle 23.

- Aggiunge le partite giocate che mancano nel blocco `DATA`, con il punteggio (provvisorio) del Match Centre.
- Il Match Centre non dà le mete della partita: si ricavano dalla classifica FIR (mete totali meno quelle già nei dati), e la partita entra solo se partite giocate, punti fatti e punti subiti tornano con la classifica. Altrimenti compare un avviso giallo nel riepilogo.
- Queste righe finiscono con ` [MC]`. Quando esce il tabellino, `scripts/aggiorna.mjs` le sostituisce con i dati definitivi.
- Per provare senza rete: `node scripts/risultati_mc.mjs risposta.json`.

### Arbitri e giudici di linea

La stessa Action legge dal Match Centre della FIR (quello della pagina [federugby.it/campionati](https://www.federugby.it/campionati/)) gli ufficiali di gara di ogni partita della Serie A maschile — arbitro, due giudici di linea e TMO — con data, ora e campo, e li salva in `dati/arbitri.js` (`scripts/arbitri.mjs`). Il blocco viene riscritto a ogni esecuzione con i dati della FIR. Le designazioni escono di solito il giovedì, per questo il giovedì l'Action gira ogni 2 ore. Nella pagina compaiono nella scheda della partita (sezione **Ufficiali di gara**) e, per le partite da giocare, anche nella riga del risultato.

- Se una squadra non viene riconosciuta compare un avviso giallo nel riepilogo dell'esecuzione: basta aggiungere l'alias nella tabella `T` di `dati/squadre.js`.
- Per provare senza rete: `node scripts/arbitri.mjs risposta.json` con una risposta del Match Centre salvata.

### Squalifiche (motivo dei cartellini rossi)

La stessa Action legge anche i comunicati del Giudice Sportivo della Serie A maschile (PDF su federugby.it) con `scripts/giudice.mjs` e salva le squalifiche dei giocatori in `dati/squalifiche.js`: motivo, durata e periodo. La pagina collega ogni cartellino rosso alla sua squalifica (stessa squadra, stesso cognome, primo comunicato dopo la partita) e la mostra in Statistiche, nella pagina squadra delle Rose e nella scheda del giocatore. Finché il comunicato non esce compare "motivo non ancora pubblicato".

- **Cartellini**: per ogni partita con il comunicato già uscito, gialli e rossi mostrati e contati nel sito sono quelli del Giudice Sportivo, non quelli del tabellino (doppio giallo = 2 gialli + 1 rosso, staff escluso). Lo fa la pagina a ogni apertura, quindi vale anche per le giornate nuove e gli aggiornamenti automatici non lo cancellano. Fino all'uscita del comunicato, o se un nome non viene riconosciuto (avviso nella console), restano i cartellini del tabellino. Per correggere un cartellino ufficiale sbagliato: `dati/correzioni.js`, sezioni `sanzioni` e `squalifiche`.
- Le altre voci dei comunicati (multe, ammonizioni, interdizioni...) finiscono in `dati/sanzioni.js`; la scheda della partita mostra solo le multe alle due squadre, dal primo comunicato uscito dopo la partita.
- I comunicati già letti non vengono riscritti: le correzioni a mano restano.
- Le voci che lo script non riesce a leggere compaiono nel riepilogo dell'esecuzione con un avviso giallo.
- Per provare senza rete: `node scripts/giudice.mjs --dump` stampa il testo dei PDF; `node scripts/giudice.mjs --file testo.txt` lo analizza.

Il codice è in `scripts/aggiorna.mjs` (aggiornamento dei risultati), `scripts/dati.mjs` (lettura e scrittura dei file in `dati/`) e `scripts/tabellini.mjs` (lettura degli articoli) e `scripts/giudice.mjs` (comunicati del Giudice Sportivo).
Se una squadra compare negli articoli con un nome nuovo, basta aggiungere l'alias alla sua espressione regolare nella tabella `T` di `dati/squadre.js`.
