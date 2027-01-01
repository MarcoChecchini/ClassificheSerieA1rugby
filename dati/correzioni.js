// CORREZIONI FATTE A MANO
// Questo file non viene mai toccato dagli aggiornamenti automatici. La pagina carica prima gli altri dati e poi applica
// queste correzioni sopra: anche se gli altri file vengono riscritti, quello che è scritto qui vince sempre.
// Quando la FIR sistema il dato, la riga si può cancellare.
// Una correzione che non trova il suo dato viene ignorata e segnalata nella console del browser ("Correzione non applicata").
// Attenzione alle virgole tra una voce e l'altra e alle virgolette: un errore qui fa saltare tutte le correzioni (il sito funziona lo stesso).
const CORREZIONI = {

  // RISULTATI: la riga giusta, nello stesso formato di dati/risultati.js (casa - ospite punti - punti ( mete- mete)).
  // Sostituisce la partita tra le stesse due squadre in quella giornata; se la partita non c'è, la aggiunge.
  // Per toglierla: { girone: 2, giornata: 5, riga: "...", togli: true }
  risultati: [
    // { girone: 2, giornata: 5, riga: "MODENA RUGBY - BRIXIA 24 - 20 ( 3- 2)" },
    // Risultato rettificato dal Giudice Sportivo (Match Centre FIR: 0-28, "rettificato"); in campo era finita 25-40.
    { girone: 4, giornata: 8, riga: "PRIMAVERA RUGBY - FIFASECURITY SAN BENEDETTO 0 - 28 ( 0- 4)" },
  ],

  // TABELLINI: nel tabellino che comincia con "partita" (come in dati/tabellini.js) sostituisce "trova" con "sostituisci".
  // Il testo da trovare va scritto esattamente come nel tabellino; vengono sostituite tutte le volte che compare.
  tabellini: [
    { partita: "PIACENZA – VALSUGANA", trova: "Chino; 32’", sostituisci: "Chino, 32’" },
    { partita: "PERUGIA – RUGBY ROMA", trova: "Sotelo Gomez", sostituisci: "Sotelo" },
    { partita: "PERUGIA – RUGBY ROMA", trova: "Fatucci; 29’", sostituisci: "Fatucci, 29’" },
    { partita: "PAGANICA – CUS CATANIA", trova: "Rotellini; 30′", sostituisci: "Rotellini, 30′" },
    { partita: "ROVATO – AMATORI&UNION MILANO", trova: "tr Guidi", sostituisci: "tr. Guidi" },
    { partita: "LAZIO – PAGANICA", trova: "st; 13’", sostituisci: "st: 13’" },
    { partita: "CUS MILANO – MODENA", trova: "; s: 2′", sostituisci: "; st: 2′" },
    { partita: "PRIMAVERA – SAN BENEDETTO", trova: "m. Agostino", sostituisci: "m. D’Agostino" },
    { partita: "SAN DONÀ – UNIONE FIRENZE", trova: "Mammoletto tr, Cancellier", sostituisci: "Mammoletto tr. Cancellier" },
    { partita: "AMATORI&UNION MILANO – BRIXIA", trova: "m.tecnica Amatori,", sostituisci: "m.tecnica Amatori&Union," },
    { partita: "PARMA – LIVORNO", trova: "Degli Antoni L.", sostituisci: "L. Degli Antoni" },
    { partita: "PARMA – LIVORNO", trova: "Degli L. Antoni", sostituisci: "L. Degli Antoni" },
    // Zanella a Feltre: il sito del Rugby Casale indica Alessandro.
    { partita: "FELTRE – CASALE", trova: "m. Zanella", sostituisci: "m. A. Zanella" },
    // Zanella con Villorba: la meta è al 39' del primo tempo, quando in campo c'era solo Lorenzo (Alessandro è entrato al 18' st).
    { partita: "CASALE – VILLORBA", trova: "m. Zanella", sostituisci: "m. L. Zanella" },
    // { partita: "PARMA – PIACENZA", trova: "Sorio", sostituisci: "Sorio jr" },
  ],

  // ARBITRI: giornata, squadra di casa e ospite (nomi come in dati/squadre.js) e i campi da cambiare
  // (arb = arbitro, gl = giudici di linea, tmo, data, ora, campo). I nomi si scrivono "COGNOME,NOME" con il comitato.
  arbitri: [
    // { giornata: 9, casa: "Rugby Parma", ospite: "Piacenza Rugby", arb: ["ROSSI,MARIO", "PR"] },
  ],

  // SQUALIFICHE: numero del comunicato e nome del giocatore come in dati/squalifiche.js, poi i campi da cambiare
  // (motivo, squalifica, periodo, minuto, squadra...). togli: true per toglierla.
  // Se la voce non c'è viene aggiunta: in quel caso scrivi anche data e squadra.
  squalifiche: [
    // { com: 3, nome: "FARINACCI LORENZO", motivo: "ginocchiata", squalifica: "un mese di squalifica" },
  ],

  // SANZIONI (multe, ammonizioni...): numero del comunicato, un pezzo del testo per trovarla ("cerca") e i campi da cambiare.
  // togli: true per toglierla.
  sanzioni: [
    // { com: 1, cerca: "ANDREOLI RICCARDO", testo: "..." },
  ],
};
