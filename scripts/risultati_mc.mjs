// Risultati "in diretta" dal Match Centre della FIR (www.federugby.it/campionati/).
// I tabellini escono di solito il lunedì; il Match Centre ha il punteggio (provvisorio) già la domenica sera.
// Per ogni partita giocata che manca nel blocco DATA di index.html la aggiunge con il punteggio del Match Centre.
// Il Match Centre non dà le mete della singola partita: si ricavano dalla classifica
// (mete totali della squadra meno quelle delle partite già in DATA), e solo se i conti tornano
// (partite giocate e punti fatti/subiti uguali a quelli della classifica FIR).
// Le righe aggiunte finiscono con " [MC]": quando arriva il tabellino, scripts/aggiorna.mjs le sostituisce.
// Uso: node scripts/risultati_mc.mjs              (scarica i dati dal sito)
//      node scripts/risultati_mc.mjs file.json    (usa una risposta già salvata, per le prove)
import fs from "node:fs";
import { toLine } from "./tabellini.mjs";

const FILE = new URL("../index.html", import.meta.url);
const UA = { "User-Agent": "ClassificheSerieA1rugby (+https://github.com/MarcoChecchini/ClassificheSerieA1rugby)" };
const STAG = process.env.STAGIONE_MC || "20262027";
const CAT = process.env.CATEGORIA_MC || "522" + STAG;
const URL_API = `https://www.federugby.it/matchcentre/firapi.php?action=dettagli&id=${CAT}&session_id=${STAG.slice(4)}`;
const MC = " [MC]";

const html = fs.readFileSync(FILE, "utf8");
const tSrc = html.match(/const T=(\[[\s\S]*?\]\.map\(\(\[n,g,re\]\)=>\(\{n,g,re\}\)\));/);
if (!tSrc) throw new Error("Tabella squadre (const T) non trovata in index.html");
const T = new Function("return " + tSrc[1])();
const find = s => { s = String(s || "").normalize("NFD").replace(/[̀-ͯ]/g, "").toUpperCase(); return T.find(t => t.re.test(s)); };

const dm = html.match(/\/\*DATI-INIZIO\*\/([\s\S]*?)\/\*DATI-FINE\*\//);
if (!dm) throw new Error("Blocco DATI-INIZIO / DATI-FINE non trovato in index.html");
const DATA = JSON.parse(dm[1]);

const rowOf = line => {
  const m = line.match(/^(.*?)\s+(\d+)\s*-\s*(\d+)\s*\(\s*(\d+)\s*-\s*(\d+)\s*\)/);
  if (!m) return null;
  const p = m[1].split(/\s+-\s*/);
  const h = find(p[0]), a = find(p[1]);
  return h && a ? { h: h.n, a: a.n, hs: +m[2], as: +m[3], ht: +m[4], at: +m[5], mc: line.endsWith(MC) } : null;
};

let body;
if (process.argv[2]) body = JSON.parse(fs.readFileSync(process.argv[2], "utf8"));
else {
  const r = await fetch(URL_API, { headers: UA });
  if (!r.ok) throw new Error(`Match Centre FIR: risposta ${r.status}`);
  body = await r.json();
}
if (!body.success || !body.result || !body.result.fasi) throw new Error("Match Centre FIR: risposta non valida " + JSON.stringify(body).slice(0, 200));

// righe di classifica: oggetti con squadra, mete, partite giocate (cercati ovunque dentro il girone)
function standings(node, out = []) {
  if (Array.isArray(node)) node.forEach(n => standings(n, out));
  else if (node && typeof node === "object") {
    if ("squadra" in node && "mete" in node && "partite_giocate" in node) out.push(node);
    else Object.values(node).forEach(n => standings(n, out));
  }
  return out;
}

const changes = [], problemi = [];
const n = v => Number(String(v ?? "").trim());

for (const fase of body.result.fasi) {
  if (!/regolare|regular/i.test(fase.fase || "")) continue;
  for (const gir of fase.gironi || []) {
    // partite giocate secondo il Match Centre
    const played = [];
    for (const c of gir.comunicati || []) for (const ti of c.tipi_incontro || []) for (const gg of ti.giornate || []) {
      const gi = +((gg.giornata || "").match(/\d+/) || [])[0];
      for (const p of gg.partite || []) {
        const sc = String(p.punteggio || "").match(/^\s*(\d+)\s*[:\-]\s*(\d+)\s*$/);
        if (!sc || !/disputata/i.test(p.esito || "")) continue;
        const h = find(p.home_nome), a = find(p.guest_nome);
        if (!h || !a || h.g !== a.g) { problemi.push(`Giornata ${gi}: squadra non riconosciuta (${p.home_nome} – ${p.guest_nome})`); continue; }
        played.push({ g: String(h.g), gi: String(gi), h: h.n, a: a.n, hs: +sc[1], as: +sc[2] });
      }
    }
    if (!played.length) continue;
    const g = played[0].g;
    DATA[g] ??= {};

    // partite da scrivere: mancanti in DATA, oppure già scritte da qui ([MC]) con punteggio cambiato
    const todo = [];
    for (const x of played) {
      const rows = DATA[g][x.gi] || [];
      const i = rows.findIndex(r => { const t = rowOf(r); return t && ((t.h === x.h && t.a === x.a) || (t.h === x.a && t.a === x.h)); });
      if (i < 0) todo.push(x);
      else { const t = rowOf(rows[i]); if (t.mc && t.h === x.h && (t.hs !== x.hs || t.as !== x.as)) { x.replace = i; todo.push(x); } }
    }
    if (!todo.length) continue;

    // totali per squadra dalle partite in DATA (escluse quelle da riscrivere)
    const tot = {};
    const add = (n, pf, ps, m) => { const o = tot[n] ??= { pg: 0, m: 0, pf: 0, ps: 0 }; o.pg++; o.m += m; o.pf += pf; o.ps += ps; };
    for (const [gi, rows] of Object.entries(DATA[g])) rows.forEach((r, i) => {
      if (todo.some(x => x.gi === gi && x.replace === i)) return;
      const t = rowOf(r); if (!t) return;
      add(t.h, t.hs, t.as, t.ht); add(t.a, t.as, t.hs, t.at);
    });
    const cls = {};
    for (const s of standings(gir)) { const t = find(s.squadra); if (t) cls[t.n] = s; }
    const newCount = {};
    todo.forEach(x => { newCount[x.h] = (newCount[x.h] || 0) + 1; newCount[x.a] = (newCount[x.a] || 0) + 1; });

    const mete = (team, pf, ps) => {
      const c = cls[team], o = tot[team] || { pg: 0, m: 0, pf: 0, ps: 0 };
      if (!c) return [null, "non è nella classifica del Match Centre"];
      if (newCount[team] !== 1) return [null, "ha più di una partita da inserire"];
      if (n(c.partite_giocate) !== o.pg + 1) return [null, `partite giocate ${c.partite_giocate} in classifica, ${o.pg + 1} nei dati`];
      if ("punti_fatti" in c && n(c.punti_fatti) !== o.pf + pf) return [null, `punti fatti ${c.punti_fatti} in classifica, ${o.pf + pf} nei dati`];
      if ("punti_subiti" in c && n(c.punti_subiti) !== o.ps + ps) return [null, `punti subiti ${c.punti_subiti} in classifica, ${o.ps + ps} nei dati`];
      const m = n(c.mete) - o.m;
      if (!(m >= 0) || m * 5 > pf) return [null, `mete ricavate impossibili (${m})`];
      return [m, null];
    };

    for (const x of todo) {
      const [ht, eh] = mete(x.h, x.hs, x.as), [at, ea] = mete(x.a, x.as, x.hs);
      if (ht === null || at === null) {
        problemi.push(`Girone ${g}, giornata ${x.gi}: ${x.h} – ${x.a} ${x.hs}-${x.as} non inserita: ${eh ? x.h + " " + eh : x.a + " " + ea}`);
        continue;
      }
      const line = toLine({ ...x, ht, at }) + MC;
      if (x.replace !== undefined) { DATA[g][x.gi][x.replace] = line; changes.push(`Rettifica girone ${g}, giornata ${x.gi}: ${line}`); }
      else { (DATA[g][x.gi] ??= []).push(line); changes.push(`Nuova girone ${g}, giornata ${x.gi}: ${line}`); }
    }
  }
}

if (changes.length) {
  const gs = Object.keys(DATA).sort((a, b) => a - b).map(g => {
    const gis = Object.keys(DATA[g]).sort((a, b) => a - b).map(gi =>
      ` "${gi}":[\n` + DATA[g][gi].map(r => "  " + JSON.stringify(r)).join(",\n") + "]");
    return `"${g}":{\n` + gis.join(",\n") + "}";
  });
  fs.writeFileSync(FILE, html.replace(dm[0], `/*DATI-INIZIO*/{\n${gs.join(",\n")}\n}/*DATI-FINE*/`));
}

const report = ["### Risultati dal Match Centre FIR",
  changes.length ? `Aggiornamenti (${changes.length}):\n- ` + changes.join("\n- ") : "Nessun risultato nuovo.",
  problemi.length ? `Da controllare (${problemi.length}):\n- ` + problemi.join("\n- ") : ""].filter(Boolean).join("\n\n");
console.log(report);
if (process.env.GITHUB_STEP_SUMMARY) fs.appendFileSync(process.env.GITHUB_STEP_SUMMARY, report + "\n");
if (process.env.GITHUB_OUTPUT) fs.appendFileSync(process.env.GITHUB_OUTPUT, `problemi_mc=${problemi.length}\n`);
