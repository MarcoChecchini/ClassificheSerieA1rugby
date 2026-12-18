// File di dati del sito: stanno nella cartella dati/ e la pagina li carica con un tag <script> ciascuno.
// Ogni file definisce una costante (es. const DATA=...): gli script li leggono e riscrivono come testo.
import fs from "node:fs";

export const fileDati = nome => new URL(`../dati/${nome}`, import.meta.url);
export const leggiDati = nome => fs.readFileSync(fileDati(nome), "utf8");
export const scriviDati = (nome, testo) => fs.writeFileSync(fileDati(nome), testo);

// squadre e regole di riconoscimento: le stesse usate dalla pagina (dati/squadre.js)
export const squadre = () => new Function(leggiDati("squadre.js") + "\nreturn T;")();

// correzioni fatte a mano (dati/correzioni.js); se il file ha un errore si va avanti senza
export function correzioni() {
  try { return new Function(leggiDati("correzioni.js") + "\nreturn CORREZIONI;")() || {}; }
  catch (e) { console.log("ATTENZIONE: dati/correzioni.js non leggibile: " + e.message); return {}; }
}
