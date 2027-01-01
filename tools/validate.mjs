#!/usr/bin/env node
// AI Security Cards content validator. No dependencies. Node 18 or later.
// Usage: node tools/validate.mjs [path/to/index.html]
// Reads the U (sources), DECKS and CARDS literals out of index.html and checks them.
// Exits with code 1 if any check fails.

import { readFileSync } from "node:fs";
import vm from "node:vm";

const file = process.argv[2] || "index.html";
let html;
try {
  html = readFileSync(file, "utf8");
} catch (e) {
  console.error("Cannot read " + file + ": " + e.message);
  process.exit(2);
}

const errors = [];
const warnings = [];
const err = (m) => errors.push(m);
const warn = (m) => warnings.push(m);

/* ---------- pull one literal out of the script ---------- */
// Finds "const NAME=" and returns the source text of the object or array literal that follows,
// matching brackets while skipping strings, template literals and comments.
function extractLiteral(src, name) {
  const m = new RegExp("\\bconst\\s+" + name + "\\s*=\\s*").exec(src);
  if (!m) throw new Error("const " + name + " not found");
  const start = m.index + m[0].length;
  const open = src[start];
  if (open !== "{" && open !== "[") throw new Error("const " + name + " is not an object or array literal");
  let depth = 0;
  for (let i = start; i < src.length; i++) {
    const ch = src[i];
    if (ch === '"' || ch === "'" || ch === "`") {
      for (i++; i < src.length && src[i] !== ch; i++) if (src[i] === "\\") i++;
      continue;
    }
    if (ch === "/" && src[i + 1] === "*") { i = src.indexOf("*/", i + 2) + 1; if (i === 0) break; continue; }
    if (ch === "/" && src[i + 1] === "/") { i = src.indexOf("\n", i + 2); if (i === -1) break; continue; }
    if (ch === "{" || ch === "[") depth++;
    else if (ch === "}" || ch === "]") { depth--; if (depth === 0) return src.slice(start, i + 1); }
  }
  throw new Error("const " + name + ": no matching closing bracket");
}

function load(name) {
  const text = extractLiteral(html, name);
  // The literal is plain data. It is evaluated in an empty context with a short timeout.
  return vm.runInNewContext("(" + text + ")", Object.create(null), { timeout: 2000 });
}

let U, DECKS, CARDS;
try {
  U = load("U"); DECKS = load("DECKS"); CARDS = load("CARDS");
} catch (e) {
  console.error("Could not extract the data from " + file + ": " + e.message);
  process.exit(2);
}

const isText = (v) => typeof v === "string" && v.trim().length > 0;

/* ---------- 1. no em dash or en dash anywhere in the file ---------- */
html.split("\n").forEach((line, n) => {
  for (const [ch, label] of [["\u2014", "em dash"], ["\u2013", "en dash"]]) {
    const at = line.indexOf(ch);
    if (at !== -1) err("line " + (n + 1) + ": " + label + " near \"" + line.slice(Math.max(0, at - 30), at + 30).trim() + "\"");
  }
});

/* ---------- 2. sources ---------- */
const srcKeys = Object.keys(U);
for (const k of srcKeys) {
  const v = U[k];
  if (!Array.isArray(v) || v.length !== 3 || !v.every(isText)) { err("source " + k + ": expected [short label, full name, url]"); continue; }
  if (!/^https:\/\//.test(v[2])) err("source " + k + ": url must start with https://");
}
const secondary = srcKeys.filter((k) => Array.isArray(U[k]) && typeof U[k][0] === "string" && U[k][0].endsWith("*"));

/* ---------- 3. decks ---------- */
const deckKeys = new Set();
const deckCodes = new Set();
for (const d of DECKS) {
  if (!isText(d.k) || !isText(d.name) || !isText(d.code)) { err("deck " + JSON.stringify(d.k) + ": k, name and code are required"); continue; }
  if (deckKeys.has(d.k)) err("deck key used twice: " + d.k);
  if (deckCodes.has(d.code)) err("deck code used twice: " + d.code);
  deckKeys.add(d.k); deckCodes.add(d.code);
}

/* ---------- 4. cards and questions ---------- */
const ids = new Set();
const usedSources = new Set();
const perDeck = Object.fromEntries(DECKS.map((d) => [d.k, { cards: 0, questions: 0 }]));
let questions = 0, correctLongest = 0, correctShortest = 0;

function checkQuestion(where, q) {
  questions++;
  if (!isText(q.q)) err(where + ": question text (q) is missing");
  if (!isText(q.x)) err(where + ": explanation (x) is missing");
  if (!Array.isArray(q.o) || q.o.length !== 4 || !q.o.every(isText)) { err(where + ": needs exactly four options (o)"); return; }
  const norm = q.o.map((s) => s.trim().toLowerCase());
  if (new Set(norm).size !== 4) err(where + ": the four options must be distinct");
  const len = q.o.map((s) => s.length);
  const others = len.slice(1);
  if (len[0] > Math.max(...others)) correctLongest++;
  if (len[0] < Math.min(...others)) correctShortest++;
  if (Math.max(...len) > 2 * Math.min(...len)) warn(where + ": options differ a lot in length (" + len.join(", ") + " characters)");
}

for (const c of CARDS) {
  const where = "card " + (isText(c.id) ? c.id : JSON.stringify(c.id));
  if (!isText(c.id)) err(where + ": id is missing");
  else if (ids.has(c.id)) err(where + ": duplicate id");
  ids.add(c.id);

  if (!deckKeys.has(c.c)) err(where + ": unknown deck key " + JSON.stringify(c.c));
  else perDeck[c.c].cards++;

  if (!isText(c.t)) err(where + ": title (t) is missing");

  if (!Array.isArray(c.s) || c.s.length === 0) err(where + ": no source (s)");
  else for (const k of c.s) {
    if (!Object.prototype.hasOwnProperty.call(U, k)) err(where + ": unknown source key " + JSON.stringify(k));
    else usedSources.add(k);
  }

  const story = Array.isArray(c.b) && c.b.length > 0;
  const concept = isText(c.w) && isText(c.k);
  if (!story && !concept) err(where + ": needs reading sections (b) or both w and k");
  if (story) c.b.forEach((sec, i) => {
    if (!Array.isArray(sec) || sec.length !== 2 || !sec.every(isText)) err(where + ": section " + (i + 1) + " of b must be [label, text]");
  });

  const before = questions;
  if (c.q !== undefined || c.o !== undefined || c.x !== undefined) checkQuestion(where, c);
  if (c.more !== undefined) {
    if (!Array.isArray(c.more)) err(where + ": more must be an array of questions");
    else {
      if (c.q === undefined) err(where + ": has more questions but no main question");
      c.more.forEach((m, i) => checkQuestion(where + "." + (i + 2), m));
    }
  }
  if (deckKeys.has(c.c)) perDeck[c.c].questions += questions - before;
}

for (const k of srcKeys) if (!usedSources.has(k)) err("source " + k + " is not used by any card");
for (const d of DECKS) if (perDeck[d.k].cards === 0) err("deck " + d.k + " has no cards");

/* ---------- report ---------- */
const ver = /Content version ([^,<]+), app (v[0-9.]+)/.exec(html);
const pct = (n) => (questions ? Math.round((100 * n) / questions) : 0) + "%";

console.log("AI Security Cards validation: " + file);
if (ver) console.log("Content version " + ver[1] + ", app " + ver[2]);
console.log("");
console.log("Decks:     " + DECKS.length);
console.log("Cards:     " + CARDS.length);
console.log("Questions: " + questions);
console.log("Sources:   " + srcKeys.length + " (" + secondary.length + " marked secondary)");
console.log("");
const w = Math.max(...DECKS.map((d) => d.code.length));
for (const d of DECKS) {
  console.log("  " + d.code.padEnd(w) + "  " + String(perDeck[d.k].cards).padStart(3) + " cards  " + String(perDeck[d.k].questions).padStart(3) + " questions  " + d.name);
}
console.log("");
console.log("Correct option is the longest of the four:  " + correctLongest + " of " + questions + " (" + pct(correctLongest) + "). About 25% would be chance.");
console.log("Correct option is the shortest of the four: " + correctShortest + " of " + questions + " (" + pct(correctShortest) + ").");
console.log("");
if (warnings.length) {
  console.log("Warnings (" + warnings.length + "), these do not fail the run:");
  warnings.forEach((m) => console.log("  - " + m));
  console.log("");
}
if (errors.length) {
  console.log("FAILED with " + errors.length + " error" + (errors.length === 1 ? "" : "s") + ":");
  errors.forEach((m) => console.log("  - " + m));
  process.exit(1);
}
console.log("PASSED. All checks are clean.");
