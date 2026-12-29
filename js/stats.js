// Dagobert Ducks Archiv – Stats, reading, favourites, book stats.
// One of several plain scripts sharing their names (see index.html for the order).
"use strict";
// ---- Stats ----
// ---- lists opened from Stats: "lang:German:c" = comics in German; scope c comics, b books, a everything ----
// da-v258: the middle value (half above, half below): a few very high prices or very long stories don't pull it
const median = xs => { const v = xs.filter(x => x != null && !isNaN(x)).sort((a, b) => a - b), n = v.length; return n ? (n % 2 ? v[(n - 1) / 2] : (v[n / 2 - 1] + v[n / 2]) / 2) : null; };
// one price per copy (an entry with 3 copies counts 3 times at a third of its price)
const unitPrices = (xs, paidOf) => xs.flatMap(c => { const p = paidOf(c), k = Math.max(1, c.copies || 1); return p == null ? [] : Array(k).fill(p / k); });
const genresOf = c => String(c.genre || "").split(/\s*[,;\/]\s*/).map(x => x.trim()).filter(Boolean);
function langOfEntry(c) { return c.lang || (c.kind !== "book" ? seriesLang(seriesById(c.seriesId) || {}) : "") || "Not set"; }
const yearOf = d => +(String(d || "").slice(0, 4)) || 0;
// a story's first publication comes as "1966", "30.05.1937" or "Januar 1966" (INDUCKS, Duckipedia): the year wherever it is
const storyYearOf = d => { const m = String(d || "").match(/\b(1[89]\d\d|20\d\d)\b/g); return m ? +m[m.length - 1] : 0; };
// when it was bought: the purchase date ("2025" alone counts for that year); entries without one aren't guessed
const boughtOn = c => { const p = isoDate(c.purchaseDate || ""); return /^\d{4}(-\d{2})?/.test(p) ? p : ""; };
// when it was entered in the app
const enteredOn = c => String(c.createdAt || "").slice(0, 10);
const addedOn = boughtOn;
const MISSING = {
  grade: { label: "condition", test: c => c.kind !== "book" && !c.grade },
  price: { label: "price paid", test: c => typeof c.pricePaid !== "number" && !c.lotId },
  cover: { label: "cover picture", test: c => !c.coverUrl },
  genre: { label: "genre", test: c => !c.genre && !(c.kind !== "book" && storyGenres(c)) },
  pages: { label: "pages", test: c => !parseInt(c.pages, 10) },
  date: { label: "purchase date", test: c => !c.purchaseDate },
  source: { label: "where it was bought", test: c => !String(c.source || "").trim() }
};
// To do lists whose comics can be marked "Can't be done" (c.todoSkip: one key per list); "skip:<pick>" shows the marked ones
const TODO_TYPES = ["miss", "readnodate", "isbn", "qnum", "noed", "nocountry", "nomatch"];
// comics without stories whose series is in INDUCKS (a comic linked to its issue that still has none has none there: DSBP 63);
// c.catNoMatch = the number Refresh all comics couldn't find (da-v242): refreshing again can't help until the number changes
const noMatch = c => !!c.catNoMatch && c.catNoMatch === ((c.issueLabel || c.issue || "") || "?");
const lacksStories = c => c.kind !== "book" && !(c.stories || []).length && !c.inducks && !!catEntry(seriesById(c.seriesId));
// a book Refresh all books could still give a country: has an ISBN, not skipped as unknown, not tried since (c.countryTried)
const countryFindable = c => c.kind === "book" && isNovel(c) && !bookCountry(c) && !c.countryTried && window.Books && Books.normalize(c.isbn) && bookDue(c);
const todoSkipKey = (type, val) => TODO_TYPES.includes(type) ? (type === "miss" ? "miss:" + val : type) : "";
const isSkipped = (c, k) => !!k && (c.todoSkip || []).includes(k);
function pickInfo(pick) {
  let [type, val, scope] = String(pick || "").split("|");
  const skipMode = /^skip:/.test(type); if (skipMode) type = type.slice(5);
  const sk = todoSkipKey(type, val);
  const inScope = c => scope === "b" ? isNovel(c) : scope === "c" ? !isNovel(c) : true;
  const scopeWord = scope === "b" ? "books" : scope === "c" ? "comics" : "entries";
  const T = {
    lang: [c => langOfEntry(c) === val, `${scopeWord} in ${val}`],
    country: [c => countryOf(c) === val, `${scopeWord} from ${val}`],
    lot: [c => c.lotId === val, (l => `from the lot ${[l && l.source, l && niceDate(l.date)].filter(Boolean).join(", ")}`)(lotInfo(val))],
    genre: [c => val ? genresOf(c).concat(c.genre ? [] : storyGenres(c) ? storyGenres(c).split(", ") : []).includes(val) : !genresOf(c).length, val ? `${val}` : "no genre"],
    grade: [c => String(c.grade || "").split("-")[0] === val, `condition Z${val}`],
    dec: [c => { const y = yearOf(c.date) || c.issueYear; return y && Math.floor(y / 10) * 10 === +val; }, `published in the ${val}s`],
    fmt: [c => (c.format || "Not set") === val, `format ${val}`],
    // da-v258: a book's form and audience (own fields; comics have none)
    form: [c => c.kind === "book" && (String(c.form || "").split(/\s*,\s*/).filter(Boolean).length ? String(c.form).split(/\s*,\s*/).includes(val) : val === "Not set"), `form ${val}`],
    aud: [c => c.kind === "book" && (String(c.audience || "").split(/\s*,\s*/).filter(Boolean).length ? String(c.audience).split(/\s*,\s*/).includes(val) : val === "Not set"), `audience ${val}`],
    pub: [c => (c.publisher || "Not set") === val, `from ${val}`],
    author: [c => splitPeople(c.author).includes(val), `by ${val}`],
    miss: [c => !!MISSING[val] && MISSING[val].test(c), `without ${(MISSING[val] || {}).label || val}`],
    // da-v258: gifts and free copies (price paid 0; "d" = only those with a purchase date, as in the typical-price card)
    free: [c => c.pricePaid === 0 && (val !== "d" || !!boughtOn(c)), "gifts and free copies"],
    added: [c => boughtOn(c).startsWith(val), `bought ${val.length === 4 ? "in " + val : niceDate(val + "-01").replace(/^1\.\s*/, "")}`],
    entered: [c => enteredOn(c).startsWith(val), `entered in the app ${val.length === 4 ? "in " + val : niceDate(val + "-01").replace(/^1\.\s*/, "")}`],
    read: [c => c.read && String(c.readDate || "").startsWith(val), `read in ${val}`],
    src: [c => String(c.source || "").trim().toLowerCase() === val.toLowerCase(), `bought from ${val}`],
    readnodate: [c => c.read && !/^\d{4}(-\d{2}(-\d{2})?)?$/.test(c.readDate || ""), "read, without a read date"],
    notowned: [c => notOwned(c), "read, not owned"],
    isbn: [c => isbnWarnings(c).length > 0, "with an ISBN warning (typo or unofficial copy?)"],
    rfrom: [c => c.read && readFromOf(c).toLowerCase() === String(val).toLowerCase(), val === "Own copy" ? "read in your own copy" : `read from ${val}`],
    qnum: [c => hasUnknownNumber(c), "with an unknown number (?)"],
    noed: [c => needsEdition(c), "without an edition (their series has prices per edition)"],
    nocountry: [c => c.kind === "book" && isNovel(c) && !bookCountry(c), "books without a country"],
    nomatch: [c => lacksStories(c) && noMatch(c), "comics whose number INDUCKS doesn't know"],
    // Unread pile (da-v254): unread, no page count, not marked "Can't be done" for pages
    unreadnopg: [c => !c.read && !c.facsimile && MISSING.pages.test(c) && !isSkipped(c, "miss:pages"), "unread, without a page count"]
  }[type] || [() => false, "?"];
  // reading lists also show what you read without owning it
  const who = ["read", "readnodate", "notowned", "rfrom"].includes(type) ? isMine : isOwn;
  // a comic marked "Can't be done" leaves that To do list (and shows only in its "marked" list)
  return { test: c => who(c) && inScope(c) && T[0](c) && (!sk || isSkipped(c, sk) === skipMode), label: skipMode ? T[1] + ", marked as can't be done" : T[1], scope, skipKey: sk, skipMode };
}
const hasUnknownNumber = c => c.kind !== "book" && /\?/.test(String(c.issueLabel || c.issue || ""));
// a comic without an edition in a series whose price ranges name editions: its value is less exact
const needsEdition = c => !isNovel(c) && c.kind !== "book" && !String(c.edition || "").trim() && !!c.seriesId && seriesEditions(c.seriesId).length > 0 && !defaultEditionOf(c.seriesId);
// where something was read: your own copy, else its "Read from" (first letter capital, so "library" and "Library" are one bar)
function readFromOf(c) { if (isOwn(c)) return "Own copy"; const s = String(c.source || "").trim(); return s ? s[0].toUpperCase() + s.slice(1) : c.link ? "Online" : "Not set"; }
function openPick(pick) { S.filters.q = ""; S.filters.status = "owned"; S.colSort = "series"; S.colTab = String(pick).endsWith("|b") ? "books" : "comics"; S.col = { pick }; S.shown = 200; nav("collection"); try { history.replaceState({ col: S.col }, "", "#collection"); } catch (e) {} }
// the number of a tapped bar, in a line above its chart, with a link to what's in it
function barRead(b) {
  const chart = b.closest(".ychart") || b.closest("svg"); if (!chart) return;
  let r = chart.previousElementSibling;
  if (!r || !r.classList.contains("barread")) { r = document.createElement("div"); r.className = "barread small"; chart.parentNode.insertBefore(r, chart); }
  chart.querySelectorAll(".col.on, rect.hit.on").forEach(x => x.classList.remove("on")); b.classList.add("on");
  const t = b.getAttribute("title") || ((b.querySelector("title") || {}).textContent) || "";
  r.innerHTML = `<strong>${esc(t)}</strong>${b.dataset.pick ? ` <button type="button" class="link">Show them</button>` : ""}`;
  const l = r.querySelector("button"); if (l) l.onclick = e => { e.stopPropagation(); openPick(b.dataset.pick); };
}
function bindPicks(root) { (root || document).querySelectorAll("[data-pick]").forEach(b => b.onclick = e => { e.stopPropagation(); openPick(b.dataset.pick); }); }
// horizontal bars that open their list: [label, count, pick]
function pickBars(list, cls) {
  const max = Math.max(1, ...list.map(x => x[1]));
  return '<div class="hbars">' + list.map(([n, c, pick]) => `<button class="hbar" ${pick ? `data-pick="${esc(pick)}"` : ""} title="${esc(n)}: ${c}"><span class="lab">${esc(n)}</span><span class="track"><span class="fill ${cls || ""}" style="width:${(c / max * 100).toFixed(1)}%"></span></span><span class="n">${Number(c).toLocaleString("de-CH")}</span></button>`).join("") + "</div>";
}
// sort direction of a ranked list: ↓ biggest first (the usual), ↑ smallest first; remembered while the app is open
const isAsc = id => !!(S.statAsc || {})[id];
const ordered = (id, arr) => id && isAsc(id) ? arr.slice().reverse() : arr;
const sortBtn = id => `<button type="button" class="sortdir" data-sortdir="${id}" title="Turn the order round" aria-label="${isAsc(id) ? "Low to high" : "High to low"}, tap to turn round">${isAsc(id) ? "↑ Low to high" : "↓ High to low"}</button>`;
const tallyOf = (list, f, n, id) => { const m = {}; list.forEach(c => f(c).forEach(x => { if (x) m[x] = (m[x] || 0) + 1; })); return ordered(id, Object.entries(m).sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0], "de", { numeric: true }))).slice(0, n || 99); };
// the scale on the left of a bar chart: a round top (1, 2, 2.5, 5 × 10ⁿ), its half and 0, with light guide lines
const niceMax = m => { if (!(m > 0)) return 1; const p = Math.pow(10, Math.floor(Math.log10(m))); return [1, 2, 2.5, 5, 10].map(f => f * p).find(v => v >= m - 1e-9); };
const shortNum = n => n >= 1e4 ? Math.round(n / 1e3) + "k" : n >= 1e3 ? String(+(n / 1e3).toFixed(1)).replace(".", ",") + "k" : String(+n.toFixed(n % 1 ? 1 : 0)).replace(".", ",");
const ychart = (max, cols) => `<div class="ychart"><div class="yax" aria-hidden="true"><span style="top:0">${shortNum(max)}</span><span style="top:50%">${shortNum(max / 2)}</span><span style="top:100%">0</span></div>${cols}</div>`;
// which labels under the bars fit: all up to 12, otherwise every n-th, counted from the end so the latest always shows
const labStep = n => n <= 12 ? 1 : Math.ceil(n / 8);
// This year / All time, for the over-time cards
function rangeSwitch() { const r = S.statRange || "year"; return `<div class="seg small" role="group" aria-label="Period"><button type="button" data-range="year" aria-pressed="${r === "year"}">This year</button><button type="button" data-range="all" aria-pressed="${r === "all"}">All time</button></div>`; }
// bars over time: months of this year, or years
function timeBars(per, word, pickType, scope, unitFmt, lite) {   // lite: same keys, the part of each bar shown lighter on top (da-v250)
  const now = new Date(), M = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  let keys;
  if ((S.statRange || "year") === "year") keys = Array.from({ length: 12 }, (_, i) => now.getFullYear() + "-" + String(i + 1).padStart(2, "0"));
  else { const ys = Object.keys(per).map(k => +k.slice(0, 4)).filter(Boolean); const lo = Math.min(now.getFullYear(), ...ys); keys = []; for (let y = Math.max(lo, now.getFullYear() - 29); y <= now.getFullYear(); y++) keys.push(String(y)); }
  const val = k => Object.keys(per).filter(x => x.startsWith(k)).reduce((a, x) => a + per[x], 0);
  const litev = k => lite ? Object.keys(lite.per).filter(x => x.startsWith(k)).reduce((a, x) => a + lite.per[x], 0) : 0;
  const max = niceMax(Math.max(1, ...keys.map(val))), f = unitFmt || (n => Number(n).toLocaleString("de-CH")), step = labStep(keys.length);
  const lab = (k, i) => (keys.length - 1 - i) % step ? "" : k.length === 7 ? M[+k.slice(5) - 1] : "'" + k.slice(2);
  return ychart(max, `<div class="cols short" role="img" aria-label="${esc(word)}">${keys.map((k, i) => `<button class="col${val(k) ? "" : " zero"}" ${pickType && val(k) ? `data-pick="${esc(pickType + "|" + k + "|" + scope)}"` : ""} title="${esc((k.length === 7 ? M[+k.slice(5) - 1] + " " + k.slice(0, 4) : k) + ": " + f(val(k)) + (lite && litev(k) ? " · " + lite.label + " " + f(litev(k)) : ""))}"><span class="bar" style="height:${(val(k) / max * 100).toFixed(1)}%;${lite && litev(k) && val(k) ? `background:linear-gradient(to bottom, color-mix(in srgb, var(--accent) 35%, transparent) ${Math.min(100, litev(k) / val(k) * 100).toFixed(1)}%, var(--accent) ${Math.min(100, litev(k) / val(k) * 100).toFixed(1)}%)` : ""}"></span><span class="x">${lab(k, i)}</span></button>`).join("")}</div>`);
}
// the country of an entry: its series' country, or the book's language
const COUNTRY_NAMES = { jp: "Japan", de: "Germany", it: "Italy", se: "Sweden", ch: "Switzerland", at: "Austria", us: "USA", dk: "Denmark", no: "Norway", fi: "Finland", fr: "France", nl: "Netherlands", es: "Spain", br: "Brazil", gb: "United Kingdom", be: "Belgium", pt: "Portugal", pl: "Poland" };
// books: the country the work first came out in (your own entry, the book series, the original language, the author's country);
// comic books: the country of your edition, like comics
const LANG_COUNTRY = { Swedish: "Sweden", Italian: "Italy", Danish: "Denmark", Norwegian: "Norway", Finnish: "Finland", Dutch: "Netherlands", Japanese: "Japan", Polish: "Poland", Russian: "Russia", Czech: "Czechia", Hungarian: "Hungary", Greek: "Greece", "Ancient Greek": "Ancient Greece", Latin: "Ancient Rome", Icelandic: "Iceland", "Old Norse": "Iceland", French: "France", Chinese: "China", Korean: "South Korea", Turkish: "Turkey", Hebrew: "Israel", Persian: "Iran", "Middle High German": "Germany", "Old High German": "Germany", "Middle English": "United Kingdom", "Old English": "United Kingdom" };
const EDITION_COUNTRY = Object.assign({}, LANG_COUNTRY, { German: "Germany", Latin: "", "Ancient Greek": "" });
function bookCountry(c) {
  if (c.country) return c.country;
  const sm = c.seriesName && typeof bookInfo === "function" ? bookInfo(c.seriesName) : {};
  if (sm.country) return sm.country;
  if (!isNovel(c)) return EDITION_COUNTRY[c.lang] || "";
  if (c.origLang && LANG_COUNTRY[c.origLang]) return LANG_COUNTRY[c.origLang];
  const a = splitPeople(c.author)[0], ac = a && (S.authorCountry || {})[a];
  if (ac) return ac;
  const translated = c.translator || c.originalTitle || (c.origLang && c.origLang !== c.lang);
  return (!translated && LANG_COUNTRY[c.lang]) || "";
}
// who a story was made for, from the first letters of its INDUCKS story code (Stats › Stories cards and the Stories filter from them, da-v257)
const STORY_ORIGIN = [[/^I\b/, "Italy"], [/^(D|DD)\b/, "Egmont · Denmark"], [/^H\b/, "Sanoma · Netherlands"], [/^F\b/, "France"], [/^B\b/, "Abril · Brazil"], [/^S\b/, "Sweden"], [/^([YZ][A-Z]?|AR)\b/, "Newspaper strips · USA"], [/^(W|US|CB|FC|KJ|QW)\b/, "US comic books"], [/^XPWC?\b/, "Disney Italia · international"], [/^XUC?\b/, "Film & TV comics · USA"], [/^Qit\b/, "Unidentified · Italy"], [/^Qdk\b/, "Unidentified · Denmark"], [/^Qse\b/, "Unidentified · Sweden"]];
function storyOriginGroup(code) { const pre = (/^[A-Za-z]+/.exec(code || "") || [""])[0]; return (STORY_ORIGIN.find(([re]) => re.test(code || "")) || [0, "Other (" + pre + ")"])[1]; }
// da-v256: Stats › Countries can show where a comic comes from (series Origin; empty = the edition's country) instead of where it was published
function countryOf(c) { if (c.kind === "book") return bookCountry(c) || "Not set"; const se = seriesById(c.seriesId); const k = se && ((S.statFrom === "from" && String(se.origin || "").trim()) || se.country || String(se.code || (catEntry(se) || {}).code || "").split("/")[0]); return k ? COUNTRY_NAMES[String(k).toLowerCase()] || String(k).toUpperCase() : "Not set"; }
// a line chart over months, one line per series of values; tapping a month opens what was bought then
function lineChart(ks, lines, pickType, bars, barWord) {
  if (!ks.length) return "";
  const W = 360, H = 160, L = 40, B = 22, max = Math.max(1, ...lines.flatMap(l => l.vals)) * 1.1;
  const x = i => ks.length === 1 ? L + (W - L) / 2 : L + i * (W - L - 8) / (ks.length - 1), y = v => H - B - v / max * (H - B - 8);
  const ticks = [0, max / 2 / 1.1, max / 1.1].map(v => `<text x="${L - 6}" y="${y(v) + 4}" text-anchor="end">${Math.round(v).toLocaleString("de-CH")}</text><line x1="${L}" x2="${W}" y1="${y(v)}" y2="${y(v)}" class="grid"/>`).join("");
  const lab = k => { const [yy, mm] = k.split("-"); return mm + "/" + yy.slice(2); }, step = Math.ceil(ks.length / 6);
  const xl = ks.map((k, i) => (i % step || ks.length - 1 - i < step * 0.75) && i !== ks.length - 1 ? "" : `<text x="${x(i)}" y="${H - 6}" text-anchor="${ks.length > 1 && i === ks.length - 1 ? "end" : "middle"}">${lab(k)}</text>`).join("");
  const path = l => `<path class="${l.cls}" d="${l.vals.map((v, i) => (i ? "L" : "M") + x(i).toFixed(1) + " " + y(v).toFixed(1)).join(" ")}"/>`;
  const w = ks.length > 1 ? (W - L - 8) / (ks.length - 1) : W - L;
  // optional bars under the line: how many were added that month (own scale: the highest bar is 40 % of the chart)
  const bmax = bars ? Math.max(1, ...bars) : 1, bh = v => v / bmax * (H - B - 8) * 0.4, bw = Math.max(1.5, Math.min(14, w * 0.7));
  const barsSvg = bars ? bars.map((v, i) => v ? `<rect class="gbar" x="${(x(i) - bw / 2).toFixed(1)}" y="${(H - B - bh(v)).toFixed(1)}" width="${bw.toFixed(1)}" height="${bh(v).toFixed(1)}"/>` : "").join("") : "";
  const hits = ks.map((k, i) => `<rect class="hit" x="${(x(i) - w / 2).toFixed(1)}" y="0" width="${w.toFixed(1)}" height="${H - B}"${pickType ? ` data-pick="${pickType}|${k}|a"` : ""}><title>${lab(k)}: ${lines.map(l => l.label + " " + l.vals[i].toLocaleString("de-CH")).join(", ")}${bars ? " · " + (barWord ? "that month" : "bought that month") + ": " + bars[i].toLocaleString("de-CH") : ""}</title></rect>`).join("");
  return `<svg class="vhist" viewBox="0 0 ${W} ${H}" role="img" aria-label="Per month">${ticks}${xl}${barsSvg}${lines.map(path).join("")}${lines.map(l => (l.dots || []).map(i => `<circle cx="${x(i).toFixed(1)}" cy="${y(l.vals[i]).toFixed(1)}" r="3.5" class="${l.cls}"/>`).join("")).join("")}${hits}</svg>
    <div class="row small" style="gap:14px;flex-wrap:wrap">${lines.map(l => `<span><span class="key ${l.cls}"></span> ${esc(l.label)}: ${l.vals[l.vals.length - 1].toLocaleString("de-CH")}</span>`).join("")}${bars ? `<span><span class="key gbar"></span> ${barWord || "bought per month"} (most: ${bmax.toLocaleString("de-CH")})</span>` : ""}</div>`;
}
// bars for the 12 months of this year
function timeBarsYear(per, word) { const r = S.statRange; S.statRange = "year"; const h = timeBars(per, word, "", "a"); S.statRange = r; return h; }
VIEWS.stats = {
  html() {
    if (!S.comics.length) return '<h2>Stats</h2><div class="empty"><h3>No stats yet</h3><p>Stats appear here once you\'ve added comics.</p></div>';
    // five tabs; the old tab names still lead somewhere
    let tab = S.statTab || "overview";
    if (tab === "comics") tab = "collection"; if (tab === "value") tab = "money"; if (tab === "books") { tab = "collection"; S.statScope = "b"; }
    S.statTab = tab;
    // Comics | Books | Coins | All: filters every tab ("c" comics incl. comic books, "b" books, "k" coins (own views in coins.js), "a" all)
    const scope = S.statScope || "a", inS = c => scope === "a" ? true : scope === "b" ? isNovel(c) : !isNovel(c);
    const sel = owned().filter(inS), selW = S.comics.filter(c => c.status === "wanted" && inS(c)), selN = S.comics.filter(c => notOwned(c) && inS(c));
    const own = sel.filter(c => !isNovel(c)), novels = sel.filter(isNovel), novelsWanted = selW.filter(isNovel);
    const word = scope === "b" ? "books" : scope === "c" ? "comics" : "comics and books";   // under All, these counts leave coins out (they have their own card)
    const nf = n => Number(n).toLocaleString("de-CH"), pct = (a, b) => b ? Math.round(a / b * 100) : 0;
    const now = new Date(), yNow = String(now.getFullYear()), ymNow = yNow + "-" + String(now.getMonth() + 1).padStart(2, "0");
    const M = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
    const card = (title, side, body) => `<div class="card stack"><div class="cardhead"><h3>${title}</h3>${side ? `<span class="muted small">${side}</span>` : ""}</div>${body}</div>`;
    const note = t => `<p class="small muted" style="margin:0">${t}</p>`;
    const T = [["overview", "Overview"], ["collection", "Collection"], ["money", "Money"], ["stories", "Stories"], ["reading", "Reading"]];
    const head = `<h2 style="margin:0">Stats</h2>
      <div class="subtabs five" role="tablist" aria-label="Show">${T.map(([k, l]) => `<button role="tab" type="button" data-sttab="${k}" aria-selected="${tab === k}">${l}</button>`).join("")}</div>
      <div class="seg small scopesw" role="group" aria-label="Count">${[["c", "Comics"], ["b", "Books"], ["k", "Coins"], ["a", "All"]].map(([k, l]) => `<button type="button" data-sscope="${k}" aria-pressed="${scope === k}">${l}</button>`).join("")}</div>`;
    if (scope === "k") return head + (typeof coinStatsTab === "function" ? coinStatsTab(tab, card, note) : "");   // Coins (da-v271)
    if (!sel.length && !(tab === "reading" && selN.length) && tab !== "stories") return head + `<div class="empty"><h3>No ${word} yet</h3><p>Switch to ${scope === "b" ? "Comics" : "Books"} or All above.</p></div>`;

    // money of a list, in CHF
    const moneyOf = list => { const r = { paid: 0, value: 0, paidValued: 0, priced: 0, valued: 0, n: list.length, sums: {}, vals: {} };
      list.forEach(c => { const n = c.copies || 1, cur = c.currency || "CHF", v = valueOf(c);
        if (typeof c.pricePaid === "number") { r.priced++; r.paid += toCHF(c.pricePaid * n, cur); r.sums[cur] = (r.sums[cur] || 0) + c.pricePaid * n; if (v) r.paidValued += toCHF(c.pricePaid * n, cur); }
        if (v) { r.valued++; r.value += toCHF(v.amount * n, v.cur); r.vals[v.cur] = (r.vals[v.cur] || 0) + v.amount * n; } });
      return r; };
    const allOwned = owned(); let mE = null, mS = null; const mEvery = () => mE || (mE = moneyOf(allOwned)), mSel = () => mS || (mS = moneyOf(sel));
    const chfOf = c => { const v = valueOf(c); return v ? toCHF(v.amount * (c.copies || 1), v.cur) : null; };
    const paidOf = c => typeof c.pricePaid === "number" ? toCHF(c.pricePaid * (c.copies || 1), c.currency) : null;
    const nameOf = c => isNovel(c) ? c.title || "Untitled" : comicTag(c) + (c.title ? ": " + c.title : "");
    const openList = xs => `<ol class="toplist">${xs.join("")}</ol>`;
    // series of comics with a known size (completion), as before
    const ownBy = new Map(), allBy = new Map(), loads = [];
    own.forEach(c => { if (c.kind !== "book") (ownBy.get(c.seriesId) || ownBy.set(c.seriesId, []).get(c.seriesId)).push(c); });
    S.comics.forEach(c => (allBy.get(c.seriesId) || allBy.set(c.seriesId, []).get(c.seriesId)).push(c));
    const perSeries = S.series.map(s => {
      const mine = ownBy.get(s.id) || [];
      if (!mine.length) return { s, n: 0, tot: 0 };   // nothing owned: no need to count its grid
      const ce = catEntry(s), gridN = s.numbering === "year" ? yearGridTotal(s) : null, catN = gridN || (ce && +ce.issues) || 0;
      if (s.numbering === "year" && ce && gridN == null && !S.catCache[ce.file] && !(S.statCat || {})[ce.file]) { S.statCat = Object.assign({}, S.statCat, { [ce.file]: 1 }); loads.push(catalogueFile(ce).catch(() => {})); }
      const zero = zeroSquares(s, ce && S.catCache[ce.file], allBy.get(s.id) || []);
      const sp = sparseRun(s, allBy.get(s.id) || []);   // Topolibri: only the numbers INDUCKS lists
      if (sp && sp.loading && !S.catCache[ce.file] && !(S.statCat || {})[ce.file]) { S.statCat = Object.assign({}, S.statCat, { [ce.file]: 1 }); loads.push(catalogueFile(ce).catch(() => {})); }
      const tot = s.numbering === "year" ? (catN || Math.max(0, perYearTotal(s))) : sp ? (sp.nums ? sp.nums.length : +sp.loading.issues) : Math.max(0, (+s.latest || 0) - Math.max(1, +s.first || 1) + 1) + (zero.has("run") ? 1 : 0);
      const inGrid = k => { const m = /^(\d{4})\/(\d{2,3})$/.exec(k); if (m && +m[2] === 0) return zero.has(m[1]); if (/^\d{4}X\d{2,3}$/.test(k)) return !!catN;
        if (splitLabel(ce && S.catCache[ce.file], k)) return true;
        if (sp) return /^\d+$/.test(k) && !!sp.nums && sp.set.has(+k);
        return s.numbering === "year" ? !!m && +m[2] >= 1 && (catN ? true : +m[1] >= +s.firstYear && +m[1] <= +s.lastYear && +m[2] <= Math.max(perYearOf(s, +m[1]), 1)) : /^\d+$/.test(k) && +k >= Math.max(1, +s.first || 1) && +k <= +s.latest; };
      const gc = s.numbering === "year" ? gridCat(s) : null, n = new Set(mine.filter(c => !c.facsimile).flatMap(c => { const f = gc && fusedSquare(gc, c.issueLabel || c.issue); return f ? [f] : issueSquares(c.issueLabel || c.issue); }).filter(k => /^\d{4}-\d{2,3}-\d{2,3}$/.test(k) ? !!catN : inGrid(k))).size;   // a double issue counts once
      return { s, n, tot };
    });
    // series you own comics of but whose end isn't known (no Latest issue, no years): How complete can't count them
    const noEnd = perSeries.filter(x => !x.tot && (ownBy.get(x.s.id) || []).length && !(x.s.numbering === "year" && catEntry(x.s))).map(x => x.s);
    // remember complete series for the gold "Complete" label (only where the size is known now; book series by their number of volumes)
    if (scope !== "b") perSeries.forEach(x => { if (isSingleSeries(x.s)) markComplete(x.s.id, false); else if (x.tot) markComplete(x.s.id, x.n >= x.tot); });   // a single comic book is no series to complete
    if (typeof bookSeriesNames === "function") bookSeriesNames().forEach(n => { if (parseInt((S.bookSizes || {})[n], 10)) markComplete("book:" + n, bookSeriesComplete(n)); });
    perSeries.splice(0, perSeries.length, ...perSeries.filter(x => x.tot && x.n && !isSingleSeries(x.s)));
    if (loads.length) Promise.allSettled(loads).then(() => { if (S.view === "stats") renderKeep(); });   // one redraw when all have loaded
    const wishIn = sid => S.comics.filter(c => c.status === "wanted" && c.seriesId === sid);
    // value per series (also tells which series have no prices)
    const bySer = {}; sel.forEach(c => { const k = isNovel(c) ? (c.seriesName ? "book:" + c.seriesName : "") : seriesKeyOf(c); if (k) (bySer[k] = bySer[k] || []).push(c); });
    const serVals = Object.keys(bySer).map(k => ({ k, v: valueChf(bySer[k]), list: bySer[k] })), noVal = serVals.filter(x => x.v == null && !isSingleSeries(seriesById(x.k))).sort((a, b) => b.list.length - a.list.length);
    const noValList = () => S.statNoVal ? `<div class="row" style="gap:6px;flex-wrap:wrap;margin-top:6px">${noVal.map(x => x.k.startsWith("name:") ? `<span class="chipbtn" title="Not in your series list">${esc(seriesTitle(x.k))} ${x.list.length}</span>` : `<button type="button" class="chipbtn" data-priceser="${esc(x.k)}">${esc(seriesTitle(x.k))} ${x.list.length}</button>`).join("")}</div><p class="small muted" style="margin:4px 0 0">Tap a series to open its price ranges (Single books: the list of your books, where each gets its own value). The number is how many you own.</p>` : "";
    const bk = () => scope !== "c" && novels.length ? bookStats(novels, novelsWanted, true) : null;
    let idx0 = null; const idxGet = () => idx0 || (idx0 = storyIndex("owned"));

    // ================= Overview =================
    if (tab === "overview") {
      const valSel = valueChf(sel), readN = sel.filter(c => c.read).length;
      const tile = (v, k, to, extra) => `<button type="button" class="stile" ${to === "wishlist" ? 'data-gowish="1"' : `data-sttab="${to}"`}><span class="v2">${v}</span><span class="k small muted">${k}</span>${extra || ""}</button>`;
      const tiles = `<div class="tiles4">${tile(nf(sel.length), word + " you own", "collection")}${tile(valSel != null ? "≈ " + Math.round(valSel).toLocaleString("de-CH") : "–", "CHF value", "money")}${tile(nf(selW.length), "on wishlist", "wishlist")}${tile(pct(readN, sel.length) + " %", "read · " + nf(sel.length - readN) + " to go", "reading", `<span class="meter"><span style="width:${pct(readN, sel.length)}%"></span></span>`)}</div>`;
      const sc = scope === "b" ? "b" : scope === "c" ? "c" : "a";
      const spentIn = prefix => sel.filter(c => typeof c.pricePaid === "number" && boughtOn(c).startsWith(prefix)).reduce((a, c) => a + paidOf(c), 0);
      const addedM = sel.filter(c => boughtOn(c).startsWith(ymNow)).length, enteredM = sel.filter(c => enteredOn(c).startsWith(ymNow)).length, readM = sel.concat(selN).filter(c => c.read && String(c.readDate || "").startsWith(ymNow)).length;   // as its list: read without owning counts too
      const month = card("This month", M[now.getMonth()] + " " + yNow, `<div class="row monthrow">
        <button type="button" class="stat3"${addedM ? ` data-pick="added|${ymNow}|${sc}"` : ""}><span class="v2">${nf(addedM)}</span><span class="k small muted">bought</span></button>
        <button type="button" class="stat3"${enteredM ? ` data-pick="entered|${ymNow}|${sc}"` : ""}><span class="v2">${nf(enteredM)}</span><span class="k small muted">entered</span></button>
        <button type="button" class="stat3"${readM ? ` data-pick="read|${ymNow}|${sc}"` : ""}><span class="v2">${nf(readM)}</span><span class="k small muted">read</span></button>
        <div class="stat3"><span class="v2">CHF ${fmt2(spentIn(ymNow))}</span><span class="k small muted">spent</span></div></div>`);
      // To do: everything that needs you, in one place (da-v237: one look for every line, most important first, "Not now",
      // comics marked "Can't be done" leave their list and are counted under it)
      const items = [], hidden = S.todoHidden || [];
      const pickLine = (id, pk, text, act) => { const n = sel.concat(selN).filter(pickInfo(pk).test).length, m = todoSkipKey(pk.split("|")[0], pk.split("|")[1]) ? sel.concat(selN).filter(pickInfo("skip:" + pk).test).length : 0;
        items.push({ id, n, skipped: m ? `<button type="button" class="link small tdskip" data-pick="skip:${esc(pk)}">${nf(m)} marked as can't be done · show</button>` : "",
          main: `<button type="button" class="link" data-pick="${esc(pk)}"><b>${nf(n)}</b> ${text}</button>`, act: act || "" }); };
      const plainLine = (id, n, main, act) => items.push({ id, n, main, act: act || "", skipped: "" });
      const bdays = daysSince(S.lastBackup);
      if (bdays > 30) plainLine("backup", 1, `<b>${S.lastBackup ? "Last backup " + nf(bdays) + " days ago" : "No backup yet"}</b>`, `<button type="button" id="goBackup">Make a backup</button>`);
      { const pw = priceBatchWaiting().filter(e => !batchTooNew(e)).length, cw = coverBatchWaiting().length;
        if (pw) plainLine("prices", pw, `<b>${nf(pw)}</b> price ${pw === 1 ? "list" : "lists"} waiting`, `<button type="button" data-tdbatch="prices">Add all</button>`);
        if (cw) plainLine("covers", cw, `<b>${nf(cw)}</b> ${cw === 1 ? "cover" : "covers"} waiting`, `<button type="button" data-tdbatch="covers">Add all</button>`); }
      if (scope !== "b") pickLine("qnum", "qnum||" + sc, "with an unknown number (?)");
      [["Condition", "grade", "c"], ["Price paid", "price", "a"], ["Purchase date", "date", "a"]].forEach(([l, k, s2]) => {
        if (s2 === "c" && scope === "b") return; pickLine("miss:" + k, `miss|${k}|${s2 === "a" ? sc : s2}`, "without " + esc(l.toLowerCase())); });
      pickLine("readnodate", "readnodate||" + sc, "read without a read date");
      [["Genre", "genre", "a"], ["Pages (books)", "pages", "b"], ["Pages (comics)", "pages", "c"]].forEach(([l, k, s2]) => {
        if ((s2 === "b" && scope === "c") || (s2 === "c" && scope === "b")) return; pickLine("miss:" + k + (s2 === "c" ? "c" : ""), `miss|${k}|${s2 === "a" ? sc : s2}`, "without " + esc(l.toLowerCase())); });
      const noCov = {}; sel.filter(c => !c.coverUrl && !isSkipped(c, "miss:cover")).forEach(c => { const k = isNovel(c) ? "" : seriesKeyOf(c); if (k) noCov[k] = (noCov[k] || 0) + 1; });
      const covTop = Object.entries(noCov).sort((a, b) => b[1] - a[1]).slice(0, 6);
      pickLine("miss:cover", `miss|cover|${sc}`, "without a cover", covTop.map(([k, n]) => { const c0 = bySer[k] && bySer[k][0]; return c0 ? `<button type="button" class="chipbtn" data-scol='${esc(JSON.stringify({ p: publisherOf(c0), g: groupOf(c0), s: k }))}'>${esc(seriesTitle(k))} ${n}</button>` : ""; }).join(" "));
      // a comic already linked to its INDUCKS issue that still has no stories has none there (a postcard book: DSBP 63), so Fill all can't help
      const noStory = own.filter(c => lacksStories(c) && !noMatch(c)).length;
      if (noStory) plainLine("stories", noStory, `<b>${nf(noStory)}</b> comics without stories (their series is in INDUCKS)`, `<button type="button" id="goFill">Refresh all comics</button>`);
      // what Refresh all comics couldn't match: the number needs fixing (Edit), or the issue isn't in INDUCKS
      if (scope !== "b") pickLine("nomatch", "nomatch||" + sc, "comics without stories: INDUCKS has no issue with their number", `<span class="small muted">Check the number in Edit (as INDUCKS writes it), or mark them "Can't be done".</span>`);
      // ISBN / bootleg warnings (da-v233): owned ones open as a list, wishes in the Wishlist
      { const iwW = S.comics.filter(c => c.status === "wanted" && (scope !== "b" || isNovel(c)) && (scope !== "c" || !isNovel(c)) && isbnWarnings(c).length).length;
        pickLine("isbn", "isbn||" + sc, "with an ISBN warning", iwW ? `<button type="button" class="link" data-gowish>${nf(iwW)} ${iwW === 1 ? "wish" : "wishes"} with one</button>` : "");
        const it = items[items.length - 1]; if (!it.n && iwW) { it.n = iwW; it.main = `<button type="button" class="link" data-gowish><b>${nf(iwW)}</b> ${iwW === 1 ? "wish" : "wishes"} with an ISBN warning</button>`; it.act = ""; } }
      if (scope !== "b") pickLine("noed", "noed||" + sc, "without an edition (their series has prices per edition)");
      if (scope !== "c") { const fb = S.comics.filter(c => isOwn(c) && countryFindable(c) && !isSkipped(c, "nocountry")).length;
        pickLine("nocountry", "nocountry||b", "books without a country", fb ? `<button type="button" id="goRefreshBooks">Refresh all books</button> <span class="small muted">${nf(fb)} can still be looked up</span>`
          : `<span class="small muted">Refresh all books can't find these: type the Country in Edit, or mark them "Can't be done".</span>`); }
      if (noVal.length) plainLine("noval", noVal.length, `<b>${nf(noVal.length)}</b> ${noVal.length === 1 ? "series has" : "series have"} no prices yet`, `<button type="button" class="link" data-novals>${S.statNoVal ? "Hide the list" : "Show them"}</button>${noValList()}`);
      const open = items.filter(x => x.n && !hidden.includes(x.id)), hid = items.filter(x => x.n && hidden.includes(x.id));
      const hidLabel = x => x.id === "backup" ? "Backup" : x.main.replace(/<[^>]+>/g, "").replace(/^[\d'’.,\s]+/, "").replace(/^without /, "").trim();
      const todoBody = (open.length ? `<div class="todos">${open.map(x => `<div class="todo"><div class="tdline"><div class="tdmain">${x.main}${x.act ? " " + x.act : ""}</div><button type="button" class="ghost tiny tdhide" data-todohide="${esc(x.id)}">Not now</button></div>${x.skipped}</div>`).join("")}</div>`
          : note(hid.length ? "Nothing else to do." : "Nothing to do: everything is filled in. ✓"))
        + (() => { const done = items.filter(x => !x.n && x.skipped).map(x => `<span class="muted">${esc(hidLabel(x))}:</span> ${x.skipped}`); return done.length ? `<div class="row small" style="gap:6px;flex-wrap:wrap">${done.join(" · ")}</div>` : ""; })()
        + (hid.length ? `<div class="row small" style="gap:6px;flex-wrap:wrap;align-items:center"><span class="muted">Hidden:</span>${hid.map(x => `<button type="button" class="chipbtn" data-todoshow="${esc(x.id)}" title="Show this line again">${esc(hidLabel(x))} ${nf(x.n)}</button>`).join("")}</div>` : "");
      const todoCard = card("To do" + (open.length ? ` · ${nf(open.length)}` : ""), "", todoBody);
      // one highlight: the series closest to complete
      const close = perSeries.map(x => Object.assign({ miss: x.tot - x.n }, x)).filter(x => x.miss > 0 && x.n / x.tot >= 0.25).sort((a, b) => a.miss - b.miss || b.n - a.n)[0];
      const hl = close && scope !== "b" ? `<button type="button" class="card highlight" data-gap="${esc(close.s.id)}"><span class="small muted">Closest to complete</span><strong>${esc(seriesLabel(close.s))}: only ${nf(close.miss)} missing</strong><span class="small muted">${nf(close.n)} of ${nf(close.tot)} · tap for the gap grid</span></button>` : "";
      const ck = Object.keys(S.completeKeys || {}).filter(k => k.startsWith("book:") ? scope !== "c" || !S.comics.some(c => c.kind === "book" && c.seriesName === k.slice(5) && isNovel(c)) : scope !== "b" && seriesById(k))
        .sort((a, b) => seriesKeyLabel(a).localeCompare(seriesKeyLabel(b), "de", { numeric: true }));
      const complCard = ck.length ? card('Complete series <span class="chip complete">Complete</span>', nf(ck.length), `<div class="row" style="flex-wrap:wrap;gap:6px">${ck.map(k => `<button type="button" class="chipbtn" data-cgap="${esc(k)}">${esc(seriesKeyLabel(k))}</button>`).join("")}</div>${note("Every number owned. Tap one for its gap grid.")}`) : "";
      return head + tiles + hl + complCard + month + todoCard;
    }

    // ================= Collection =================
    if (tab === "collection") {
      // growth: comics and books owned at the end of each month; entries without a purchase date count from the start
      const ownedAll = allOwned.filter(c => !c.facsimile || true);
      const months = (() => { const ds = ownedAll.map(c => boughtOn(c).slice(0, 7)).filter(d => d.length === 7).sort();
        const all = (S.statRange || "year") === "all", start = all ? (ds[0] || ymNow) : yNow + "-01", out = [];
        let [y, m] = start.split("-").map(Number); const [ey, em] = ymNow.split("-").map(Number);
        while (y < ey || (y === ey && m <= em)) { out.push(y + "-" + String(m).padStart(2, "0")); m++; if (m > 12) { m = 1; y++; } }
        return out; })();
      const upTo = (list, k) => list.filter(c => { const d = boughtOn(c); return !d || d.slice(0, 7) <= k || (d.length === 4 && d <= k.slice(0, 4)); }).length;
      const gc = ownedAll.filter(c => !isNovel(c)), gb = ownedAll.filter(isNovel);
      const lines = [{ cls: "v", label: "Comics", vals: months.map(k => upTo(gc, k)) }]; if (gb.length) lines.push({ cls: "b", label: "Books", vals: months.map(k => upTo(gb, k)) });
      const undated = ownedAll.filter(c => !boughtOn(c)).length;
      const perM = {}; ownedAll.forEach(c => { const d = boughtOn(c).slice(0, 7); if (d.length === 7) perM[d] = (perM[d] || 0) + 1; });
      const growth = card("Growth", "", `${rangeSwitch()}${lineChart(months, lines, "added", months.map(k => perM[k] || 0))}
        ${note(`The lines: owned at the end of each month, by purchase date. The bars: how many you bought that month. ${undated ? `<button type="button" class="link" data-pick="miss|date|a">${nf(undated)} without a purchase date</button> count from the start. ` : ""}Tap a month to see what you bought then.`)}`);
      // what you collect: universe › group
      // Disney by its groups (Italia, Sverige – Pocket …), every other universe as one bar (Franco-Belgian, Swedish comics, Marvel, Other …)
      const groups = {}; sel.forEach(c => { const p = publisherOf(c), g = p === DISNEY ? groupOf(c) : "", k = p + "\u0001" + g; (groups[k] = groups[k] || { p, g, n: 0 }).n++; });
      const gl = ordered("collect", Object.values(groups).sort((a, b) => b.n - a.n)), gmax = Math.max(1, ...gl.map(x => x.n));
      const groupLabel = x => x.p === DISNEY ? "Disney · " + x.g : x.p;
      const comp = card("What you collect " + sortBtn("collect"), gl.length + " groups", `<div class="hbars">${(S.statAllGroups ? gl : gl.slice(0, 8)).map(x => `<button class="hbar" data-p="${esc(x.p)}" data-g="${esc(x.g)}" title="${esc(groupLabel(x))}: ${x.n}"><span class="lab">${esc(groupLabel(x))}</span><span class="track"><span class="fill" style="width:${(x.n / gmax * 100).toFixed(1)}%"></span></span><span class="n">${nf(x.n)}</span></button>`).join("")}</div>
        ${gl.length > 8 ? `<button class="ghost" id="stAllGroups" type="button">${S.statAllGroups ? "Show fewer" : "Show all " + gl.length + " groups"}</button>` : ""}`);
      // countries and languages
      const sc = scope === "b" ? "b" : scope === "c" ? "c" : "a";
      const countries = tallyOf(sel, c => [countryOf(c)], 8).map(([n, k]) => [n, k, `country|${n}|${sc}`]), langs = tallyOf(sel, c => [langOfEntry(c)], 8).map(([n, k]) => [n, k, `lang|${n}|${sc}`]);
      const geo = card("Countries and languages", "", `${scope !== "b" ? `<div class="seg small" role="group" aria-label="Comics count"><button type="button" data-cfrom="" aria-pressed="${S.statFrom !== "from"}">Published in</button><button type="button" data-cfrom="from" aria-pressed="${S.statFrom === "from"}">Comes from</button></div>` : ""}${note(scope === "b" ? "Books count where the work first came out." : S.statFrom === "from" ? "Comics count where they come from (Origin in Edit series; a series without one counts its edition's country)" + (scope === "c" ? "." : "; books where the work first came out.") : "Comics count where your edition was published" + (scope === "c" ? "." : "; books where the work first came out."))}${pickBars(countries)}<div class="small muted" style="margin-top:6px">Languages</div>${pickBars(langs)}`);
      // completion: biggest or fewest missing
      const fewest = S.statCompl === "few", cl = perSeries.slice().map(x => Object.assign({ miss: x.tot - x.n }, x)).filter(x => !fewest || x.miss > 0)
        .sort(fewest ? (a, b) => a.miss - b.miss || b.n - a.n : (a, b) => b.n - a.n);
      const clO = ordered("compl", cl);
      const shown = S.statAllSeries ? clO : clO.slice(0, 8);
      const completion = scope !== "b" && cl.length ? card("How complete " + sortBtn("compl"), `<span class="seg small" role="group"><button type="button" data-compl="" aria-pressed="${!fewest}">Biggest</button><button type="button" data-compl="few" aria-pressed="${fewest}">Fewest missing</button></span>`,
        `<div class="hbars">${shown.map(({ s, n, tot }) => `<button class="hbar" data-gap="${esc(s.id)}" title="${esc(s.name)}: ${n} of ${tot}"><span class="lab">${esc(seriesLabel(s))}${n >= tot ? ' <span class="chip complete">Complete</span>' : ""}</span><span class="track"><span class="fill owned" style="width:${Math.max(1, Math.min(100, n / tot * 100)).toFixed(1)}%"></span></span><span class="n">${fewest ? nf(tot - n) + "<small>missing</small>" : pct(n, tot) + " %<small>" + nf(n) + " / " + nf(tot) + "</small>"}</span></button>`).join("")}</div>
        ${cl.length > 8 ? `<button class="ghost" id="stAllSeries" type="button">${S.statAllSeries ? "Show fewer" : "Show all " + cl.length + " series"}</button>` : ""}
        ${noEnd.length ? `<p class="small muted" style="margin:8px 0 0">Not counted: ${noEnd.length} ${noEnd.length === 1 ? "series has" : "series have"} no Latest issue (or years) set yet. Tap one to add it in Series: ${noEnd.map(s => `<button type="button" class="link" data-snoend="${esc(s.id)}">${esc(seriesLabel(s))}</button>`).join(", ")}</p>` : ""}
        ${note((fewest ? "Series with the fewest issues missing. " + (cl[0] ? nf(wishIn(cl[0].s.id).length) + " of " + esc(seriesLabel(cl[0].s)) + "'s missing ones are on your wishlist. " : "") + "Tap a series for its gap grid." : "Most owned first. Tap a series for its gap grid.") + " How it counts: a series has the issues INDUCKS lists for it (or Latest issue − First issue + 1, or issues per year × years, as set in Series); you have the different numbers you own of them. Facsimiles don't count, a double issue counts once.")}`) : "";
      // when your copies came out: decades, oldest, newest, median
      const ys = sel.map(c => ({ c, y: yearOf(c.date) || c.issueYear || 0 })).filter(x => x.y > 1400).sort((a, b) => a.y - b.y);
      const dec = {}; ys.forEach(({ y }) => { const d = Math.floor(y / 10) * 10; dec[d] = (dec[d] || 0) + 1; });
      const dks = Object.keys(dec).map(Number), decs = dks.length ? Array.from({ length: (Math.max(...dks) - Math.min(...dks)) / 10 + 1 }, (_, i) => Math.min(...dks) + i * 10) : [];
      const dmax = niceMax(Math.max(1, ...Object.values(dec))), dstep = decs.length <= 6 ? 1 : Math.ceil(decs.length / 6), peak = decs.reduce((a, d) => (dec[d] || 0) > (dec[a] || 0) ? d : a, decs[0]);
      const ol = ys[0], nw = ys[ys.length - 1], med = ys.length ? ys[Math.floor(ys.length / 2)].y : 0;
      const years = decs.length ? card("When they came out", `<span id="decread">${peak}s: ${nf(dec[peak] || 0)}</span>`, `${ychart(dmax, `<div class="cols" role="img" aria-label="Per decade">${decs.map((d, i) => `<button class="col${d === peak ? " on" : ""}" data-dec="${d}" data-n="${dec[d] || 0}"${dec[d] ? ` data-pick="dec|${d}|${sc}"` : ""} title="${d}s: ${dec[d] || 0}"><span class="bar" style="height:${((dec[d] || 0) / dmax * 100).toFixed(1)}%"></span><span class="x">${i % dstep ? "" : decs[decs.length - 1] - decs[0] >= 100 ? d : "'" + String(d).slice(2)}</span></button>`).join("")}</div>`)}
        <div class="small">Oldest: <button class="link" data-open="${esc(ol.c.id)}">${esc(nameOf(ol.c))}</button> (${ol.y}) · Newest: <button class="link" data-open="${esc(nw.c.id)}">${esc(nameOf(nw.c))}</button> (${nw.y}) · Median year ${med}</div>
        ${note(`By publication date${sel.length - ys.length ? " · " + nf(sel.length - ys.length) + " without a date" : ""}. Tap a bar to see those ${word}.`)}`) : "";
      // duplicates and trade copies
      // the same item twice: same series, same number, same edition (1. Auflage and Neuauflage are different items), not a facsimile of it;
      // an unknown number ("1989/?") or a book without a volume number is only the same as another entry with its ISBN
      const slotKey = c => { const lab = String(c.issueLabel || c.issue || "").trim();
        if (!lab || /\?/.test(lab)) return c.kind === "book" && c.isbn ? "isbn:" + String(c.isbn).replace(/[^0-9X]/gi, "") : "id:" + c.id;
        return (c.kind === "book" ? "b:" + (c.seriesName || "") : c.seriesId || c.seriesName || "") + "|" + lab + "|" + String(c.edition || "").trim().toLowerCase() + "|" + (c.facsimile ? "f" : ""); };
      // books with different ISBNs are different items (hardcover and paperback of the same volume); a book without an ISBN joins the one ISBN of its slot, if there is only one
      const isbnOf = c => c.kind === "book" && c.isbn ? String(c.isbn).replace(/[^0-9X]/gi, "").toUpperCase() : "";
      const slotIsbns = {}; sel.forEach(c => { const k = slotKey(c), i = isbnOf(c); if (i && !k.startsWith("isbn:")) (slotIsbns[k] = slotIsbns[k] || new Set()).add(i); });
      const itemKey = c => { const k = slotKey(c); if (k.startsWith("isbn:") || !slotIsbns[k]) return k; const i = isbnOf(c) || (slotIsbns[k].size === 1 ? [...slotIsbns[k]][0] : ""); return k + "|" + i; };
      const slots = {}; sel.forEach(c => { const k = itemKey(c), x = slots[k] = slots[k] || { n: 0, cs: [] }; x.n += c.copies || 1; x.cs.push(c); });
      const dupL = Object.values(slots).filter(x => x.n > 1).sort((a, b) => b.n - a.n || nameOf(a.cs[0]).localeCompare(nameOf(b.cs[0]), "de", { numeric: true }));
      const extra = dupL.reduce((a, x) => a + x.n - 1, 0), dupSlots = dupL.length, trade = sel.filter(c => c.forTrade).length;
      const dups = extra || trade ? card("Duplicates", "", `<div class="row" style="gap:24px"><div><div class="v2">${nf(extra)}</div><div class="k small muted">extra copies of ${nf(dupSlots)} ${dupSlots === 1 ? "item" : "items"}</div></div><div><div class="v2">${nf(trade)}</div><div class="k small muted">marked for trade</div></div></div>
        <div class="row" style="gap:8px;flex-wrap:wrap">${extra ? `<button type="button" class="ghost" id="stDups">${S.statDups ? "Hide the list" : "Show them"}</button>` : ""}${trade ? `<button type="button" id="goTrade">Show the trade list</button>` : ""}</div>
        ${S.statDups && extra ? openList(dupL.map(x => `<li><button class="link" data-open="${esc(x.cs[0].id)}">${esc(nameOf(x.cs[0]))}</button><span class="muted"> ×${x.n}${x.cs.length > 1 ? " · " + x.cs.length + " separate entries" : ""}</span></li>`)) + note("Copies of the same item: same series, number and edition. A different edition, a variant cover (B), a facsimile or a book with another ISBN is a different item.") : ""}`) : "";
      // wishes bought, per month this year (counted since version da-v179)
      const gotOn = c => boughtOn(c) || String(c.wishGotOn || "");   // without a purchase date: the day the wish became owned
      const got = {}; sel.filter(c => c.wasWish && gotOn(c).startsWith(yNow)).forEach(c => { const k = gotOn(c).slice(0, 7); if (k.length === 7) got[k] = (got[k] || 0) + 1; });
      const gotN = Object.values(got).reduce((a, b) => a + b, 0);
      const wishCard = card("Wishes fulfilled", yNow, gotN ? `<div class="small"><strong>${nf(gotN)}</strong> <span class="muted">bought from your wishlist this year</span></div>${timeBarsYear(got, "wishes bought")}` : note("Counted from now on: anything you buy from your wishlist (Got it, or saving a wished comic as owned) shows up here."));
      // formats and genres, one card with chips
      const fg = (S.statFG === "form" || S.statFG === "aud") && scope === "c" ? "fmt" : S.statFG || "fmt";
      const fgList = fg === "genre" ? tallyOf(sel, c => genresOf(c).length ? genresOf(c) : !isNovel(c) && storyGenres(c) ? storyGenres(c).split(", ") : [], 8, "fg").map(([n, k]) => [n, k, `genre|${n}|${sc}`])
        : fg === "form" || fg === "aud" ? tallyOf(sel.filter(c => c.kind === "book"), c => { const v = String((fg === "form" ? c.form : c.audience) || "").split(/\s*,\s*/).filter(Boolean); return v.length ? v : ["Not set"]; }, 8, "fg").map(([n, k]) => [n, k, `${fg}|${n}|${sc}`])
        : tallyOf(sel, c => [c.format || "Not set"], 8, "fg").map(([n, k]) => [n, k, `fmt|${n}|${sc}`]);
      const fgCard = card(`<span class="seg small" role="group"><button type="button" data-fg="fmt" aria-pressed="${fg === "fmt"}">Formats</button>${scope !== "c" ? `<button type="button" data-fg="form" aria-pressed="${fg === "form"}">Forms</button><button type="button" data-fg="aud" aria-pressed="${fg === "aud"}">Audience</button>` : ""}<button type="button" data-fg="genre" aria-pressed="${fg === "genre"}">Genres</button></span> ${sortBtn("fg")}`, "", fgList.length ? pickBars(fgList) + (fg === "form" || fg === "aud" ? note((fg === "form" ? "Form" : "Audience") + " is a book's own field (Edit book); comics don't have it.") : "") : note(fg === "form" || fg === "aud" ? "No books here yet." : "No genres yet. Comics get them from their stories (Duckipedia), books from the book databases."));
      const cond = conditionCard(sel, sc === "a" ? "c" : sc);
      const bkS = bk(), books = bkS ? `<div class="two">${bkS.serCard}${bkS.closeCard}</div><div class="two">${bkS.authorsCard}${bkS.collectCard}</div>` : "";
      return head + growth + `<div class="two">${comp}${geo}</div><div class="two">${completion}${years}</div>` + books + `<div class="two">${dups}${wishCard}</div><div class="two">${fgCard}${cond}</div>` + (scope === "a" && typeof coinStatsCard === "function" ? coinStatsCard(card) : "");
    }

    // ================= Money =================
    if (tab === "money") {
      const half = S.statMoney || "value";
      const sw = `<div class="subtabs" role="tablist" aria-label="Money"><button role="tab" type="button" data-money="value" aria-selected="${half === "value"}">Value</button><button role="tab" type="button" data-money="spend" aria-selected="${half === "spend"}">Spending</button></div>`;
      const settings = `<details class="card"><summary><strong>Settings for values</strong> <span class="muted small">exchange rates, condition factors</span></summary><div class="stack" style="margin-top:8px">${valueSettingsHtml()}</div></details>`;
      if (half === "value") {
        const m = mSel(), d = m.value - m.paidValued;
        const totals = card("Value", "CHF", `<div class="row" style="gap:24px;flex-wrap:wrap"><div><div class="v2">CHF ${fmt2(m.value)}</div><div class="k small muted">value of ${nf(m.valued)} of ${nf(m.n)}</div></div><div><div class="v2">CHF ${fmt2(m.paid)}</div><div class="k small muted">paid for ${nf(m.priced)} of ${nf(m.n)}</div></div>${m.paidValued ? `<div><div class="v2">${d >= 0 ? "+" : "−"} ${fmt2(Math.abs(d))}</div><div class="k small muted">gain, for those with both</div></div>` : ""}</div>`);
        const top = ordered("val", sel.map(c => ({ c, v: chfOf(c) })).filter(x => x.v != null).sort((a, b) => b.v - a.v)).slice(0, 10);
        const topCard = top.length ? card("Most valuable " + sortBtn("val"), isAsc("val") ? "lowest 10" : "top 10", openList(top.map(({ c, v }) => `<li><button class="link" data-open="${esc(c.id)}">${esc(nameOf(c))}</button><span class="muted"> ${c.grade ? "Z" + esc(c.grade) + " · " : ""}CHF ${fmt2(v)}</span></li>`))) : "";
        const gains = sel.map(c => ({ c, v: chfOf(c), p: paidOf(c) })).filter(x => x.v != null && x.p != null && x.p > 0 && !x.c.lotId).map(x => Object.assign(x, { g: x.v - x.p }));
        // a lot counts as one buy: what you paid for the whole lot against the value of everything in it
        [...new Set(sel.filter(c => c.lotId).map(c => c.lotId))].forEach(id => { const l = lotInfo(id); if (!l) return;
          const ms = l.members.filter(c => isOwn(c)), vals = ms.map(chfOf).filter(v => v != null), p = typeof parseAmt(l.total) === "number" ? toCHF(parseAmt(l.total), l.currency) : ms.reduce((a, c) => a + (paidOf(c) || 0), 0);
          if (!vals.length || !(p > 0)) return;
          const v = vals.reduce((a, b) => a + b, 0);
          gains.push({ lot: l, n: ms.length, nv: vals.length, v, p, g: v - p }); });
        const best = gains.slice().sort((a, b) => b.g - a.g).slice(0, 5).filter(x => x.g > 0), worst = gains.slice().sort((a, b) => a.g - b.g).slice(0, 5).filter(x => x.g < 0);
        const gl = x => `<li>${x.lot ? `<button class="link" data-pick="${esc("lot|" + x.lot.id + "|a")}">Lot: ${esc([x.lot.source, niceDate(x.lot.date)].filter(Boolean).join(", ") || "no date")} (${x.n}${x.nv < x.n ? ", " + x.nv + " with a value" : ""})</button>` : `<button class="link" data-open="${esc(x.c.id)}">${esc(nameOf(x.c))}</button>`}<span class="muted"> paid ${fmt2(x.p)}, worth ${fmt2(x.v)}: </span><strong>${x.g >= 0 ? "+" : "−"}${fmt2(Math.abs(x.g))}</strong></li>`;
        const buys = best.length || worst.length ? card("Best and worst buys", "CHF", `${best.length ? `<div class="small"><strong>Best</strong>${openList(best.map(gl))}</div>` : ""}${worst.length ? `<div class="small"><strong>Worst</strong>${openList(worst.map(gl))}</div>` : ""}${note("Value minus price paid; things you got for free are left out. A lot counts as one buy: the whole lot's price against the value of everything in it. Tap a lot to see what was in it.")}`) : "";
        const topSer = ordered("ser", serVals.filter(x => x.v != null).sort((a, b) => b.v - a.v)).slice(0, 10), tmax = Math.max(1e-9, ...topSer.map(x => x.v));
        const serCard = topSer.length || noVal.length ? card("Value per series " + sortBtn("ser"), "CHF", `${topSer.length ? `<div class="hbars">${topSer.map(x => { const c0 = x.list[0], col = isNovel(c0) ? { p: NOVEL_PUB, g: BOOK_GROUP, s: x.k } : { p: publisherOf(c0), g: groupOf(c0), s: x.k }; return `<button class="hbar" data-scol='${esc(JSON.stringify(col))}' title="${esc(seriesTitle(x.k))}: CHF ${fmt2(x.v)}"><span class="lab">${esc(seriesTitle(x.k))}</span><span class="track"><span class="fill" style="width:${(x.v / tmax * 100).toFixed(1)}%"></span></span><span class="n">${Math.round(x.v).toLocaleString("de-CH")}</span></button>`; }).join("")}</div>` : ""}
          ${noVal.length ? `<div class="row small" style="gap:8px;align-items:center"><span class="muted">${noVal.length} ${noVal.length === 1 ? "series has" : "series have"} no value yet.</span><button type="button" class="link" data-novals>${S.statNoVal ? "Hide the list" : "Show them"}</button></div>${noValList()}` : ""}`) : "";
        const curRows = Object.keys(Object.assign({}, m.sums, m.vals)).sort();
        const details = `<details class="card"><summary><strong>How the value is made up</strong> <span class="muted small">per currency, checked / table / estimate</span></summary><div class="stack" style="margin-top:8px">
          ${curRows.length ? `<div class="tablewrap"><table class="moneytab"><thead><tr><th>In</th><th>Value</th><th>≈ CHF</th><th>Paid</th><th>≈ CHF</th></tr></thead><tbody>${curRows.map(k => { const cv = x => x == null ? "–" : k === "CHF" ? "–" : fmt2(toCHF(x, k)); return `<tr><td>${k}</td><td>${m.vals[k] != null ? fmt2(m.vals[k]) : "–"}</td><td>${cv(m.vals[k])}</td><td>${m.sums[k] != null ? fmt2(m.sums[k]) : "–"}</td><td>${cv(m.sums[k])}</td></tr>`; }).join("")}</tbody></table></div>` : ""}
          ${own.length ? valueCard(own, "Comics") : ""}${novels.length ? valueCard(novels, "Books") : ""}</div></details>`;
        return head + sw + historyCard(mEvery()) + totals + `<div class="two">${topCard}${buys}</div>` + serCard + details + settings;
      }
      // spending
      const sc = scope === "b" ? "b" : scope === "c" ? "c" : "a";
      const perSpent = {}; sel.forEach(c => { const d = boughtOn(c).slice(0, 7), p = paidOf(c); if (d && p != null) perSpent[d] = (perSpent[d] || 0) + p; });
      // coins count too when comics and books are shown together (da-v268)
      const coinPer = sc === "a" && typeof coinSpentByMonth === "function" ? coinSpentByMonth() : {};
      Object.entries(coinPer).forEach(([k, v]) => { perSpent[k] = (perSpent[k] || 0) + v; });
      const coinIn = Object.keys(coinPer).filter(k => (S.statRange || "year") === "all" || k.startsWith(yNow)).reduce((a, k) => a + coinPer[k], 0);
      const inRange = Object.keys(perSpent).filter(k => (S.statRange || "year") === "all" || k.startsWith(yNow)).reduce((a, k) => a + perSpent[k], 0);
      // of which shipping, customs and fees: only entries with a split price (da-v247)
      const ex = { ship: 0, tax: 0, fees: 0, disc: 0 }; let exN = 0;
      sel.forEach(c => { const d = boughtOn(c); if (!d || ((S.statRange || "year") !== "all" && !d.startsWith(yNow))) return; const e = extrasOf(c); if (!e) return; exN++; Object.keys(ex).forEach(k => ex[k] += e[k]); });
      const exAll = ex.ship + ex.tax + ex.fees;
      const perEx = {}; sel.forEach(c => { const d = boughtOn(c).slice(0, 7), e = d && extrasOf(c); if (e) perEx[d] = (perEx[d] || 0) + e.ship + e.tax + e.fees; });
      const spent = card("Spent", rangeSwitch(), `<div class="small"><strong>CHF ${fmt2(inRange)}</strong> <span class="muted">${(S.statRange || "year") === "year" ? "in " + yNow : "in all"}</span>${coinIn ? ` <span class="muted">(of which CHF ${fmt2(coinIn)} for coins)</span>` : ""}</div>${timeBars(perSpent, "CHF spent", "added", sc, n => "CHF " + fmt2(n), Object.keys(perEx).length ? { per: perEx, label: "shipping, customs and fees" } : null)}${note("By purchase date. Tap a bar to see what you bought then." + (Object.keys(perEx).length ? " Lighter top: shipping, customs and fees." : ""))}`);
      // shipping, customs and fees: headline, running total with a dot per buying month, breakdown by kind; all time (da-v251)
      const exKs = Object.keys(perEx).filter(k => k.length === 7).sort(); let exCard = "";
      if (exKs.length) { const ks = []; let [yy, mm] = exKs[0].split("-").map(Number); const end = todayIso().slice(0, 7);
        while (true) { const k = yy + "-" + String(mm).padStart(2, "0"); ks.push(k); if (k >= end || ks.length > 600) break; if (++mm > 12) { mm = 1; yy++; } }
        let run = 0; const vals = ks.map(k => { run += perEx[k] || 0; return Math.round(run * 100) / 100; });
        const tot = { item: 0, ship: 0, tax: 0, fees: 0, disc: 0 }; let totN = 0;
        sel.forEach(c => { const e = boughtOn(c) && extrasOf(c); if (!e) return; totN++; Object.keys(tot).forEach(k => tot[k] += e[k]); });
        const all = tot.ship + tot.tax + tot.fees, share = tot.item > 0 ? all / tot.item * 100 : null;
        const kinds = [["Shipping", tot.ship], ["Customs & VAT", tot.tax], ["Fees", tot.fees]].filter(x => x[1] > 0), kmax = Math.max(1e-9, ...kinds.map(x => x[1]));
        exCard = card("Shipping, customs & fees", "all time", `<div class="row" style="gap:24px"><div><div class="v2">CHF ${fmt2(all)}</div><div class="k small muted">shipping, customs & fees</div></div>${share != null ? `<div><div class="v2">${pctText(share)}</div><div class="k small muted">on top of the item prices</div></div>` : ""}</div>
          ${lineChart(ks, [{ label: "So far", vals, cls: "v", dots: ks.map((k, i) => perEx[k] ? i : -1).filter(i => i >= 0) }], "added")}
          <div class="hbars">${kinds.map(([l, v]) => `<div class="hbar"><span class="lab">${l}</span><span class="track"><span class="fill" style="width:${(v / kmax * 100).toFixed(1)}%"></span></span><span class="n">${fmt2(v)}</span></div>`).join("")}</div>
          ${note(`${tot.disc > 0 ? "Discounts saved: CHF " + fmt2(tot.disc) + ". " : ""}From ${nf(totN)} ${totN === 1 ? "purchase" : "purchases"} with a split price and a purchase date. Dots: months you bought something; tap one to see what.`)}`); }
      // average price per entry, per purchase year
      // da-v258: the bars show the median (typical) price; the average is in the tooltip and the note
      // free copies (gifts, price 0) would make the typical price 0: left out of median and average, counted in the note
      const freeN = sel.filter(c => boughtOn(c) && paidOf(c) === 0).reduce((a, c) => a + (c.copies || 1), 0);
      const py = {}; sel.forEach(c => { const y = boughtOn(c).slice(0, 4), p = paidOf(c); if (y && p != null && p > 0) { const x = py[y] = py[y] || { t: 0, n: 0, v: [] }; x.t += p; x.n += c.copies || 1; x.v.push(...unitPrices([c], paidOf)); } });
      const pys = Object.keys(py).sort(); pys.forEach(y => { py[y].m = median(py[y].v); });
      const pmax = niceMax(Math.max(1, ...pys.map(y => py[y].m))), pstep = labStep(pys.length), lastY = py[pys[pys.length - 1]], firstY = py[pys[0]];
      const avgCard = pys.length ? card("Typical price per " + (scope === "b" ? "book" : scope === "c" ? "comic" : "entry"), "CHF median, by year bought", `${ychart(pmax, `<div class="cols short">${pys.map((y, i) => { const m = py[y].m, a = py[y].t / py[y].n; return `<button class="col" data-pick="added|${y}|${sc}" title="${y}: median CHF ${fmt2(m)}, average CHF ${fmt2(a)} (${py[y].n})"><span class="bar" style="height:${(m / pmax * 100).toFixed(1)}%"></span><span class="x">${(pys.length - 1 - i) % pstep ? "" : "'" + y.slice(2)}</span></button>`; }).join("")}</div>`)}
        ${freeN ? `<p class="small" style="margin:6px 0 0"><button type="button" class="link" data-pick="free|d|${sc}">Gifts and free copies: <strong>${nf(freeN)}</strong></button> <span class="muted">(price 0, not in the typical price)</span></p>` : ""}
        ${note(`Median: half of the copies cost less, half more, so a few expensive ones don't lift a year. Last year with prices: CHF ${fmt2(lastY.m)} (average ${fmt2(lastY.t / lastY.n)})${pys.length > 1 ? `; first: CHF ${fmt2(firstY.m)} (average ${fmt2(firstY.t / firstY.n)}, ${pys[0]})` : ""}.`)}`) : "";
      // lots against single purchases
      const freeAll = sel.filter(c => paidOf(c) === 0).reduce((a, c) => a + (c.copies || 1), 0);
      const lotC = sel.filter(c => c.lotId && paidOf(c) > 0), single = sel.filter(c => !c.lotId && paidOf(c) > 0);   // da-v258: free (price 0) left out
      const avgOf = xs => { const n = xs.reduce((a, c) => a + (c.copies || 1), 0); return n ? xs.reduce((a, c) => a + paidOf(c), 0) / n : null; };
      const lots = lotC.length ? card("Lots and single buys", "CHF per item, median", `<div class="row" style="gap:24px"><div><div class="v2">${fmt2(median(unitPrices(lotC, paidOf)))}</div><div class="k small muted">in lots · ${nf(lotC.length)} from ${nf(new Set(lotC.map(c => c.lotId)).size)} lots · average ${fmt2(avgOf(lotC))}</div></div>${single.length ? `<div><div class="v2">${fmt2(median(unitPrices(single, paidOf)))}</div><div class="k small muted">bought singly · ${nf(single.length)} · average ${fmt2(avgOf(single))}</div></div>` : ""}${freeAll ? `<div><div class="v2"><button type="button" class="link" data-pick="free||${sc}">${nf(freeAll)}</button></div><div class="k small muted">free · gifts, price 0</div></div>` : ""}</div>`) : "";
      // bought from
      const srcT = {}; let noSrc = 0;
      sel.forEach(c => { const v = String(c.source || "").trim(); if (!v) { noSrc++; return; } const k = v.toLowerCase(), t = srcT[k] = srcT[k] || { name: v, n: 0, chf: 0, e: 0 }; t.n++; t.e++; t.chf += paidOf(c) || 0; });
      if (sc === "a") (S.coins || []).forEach(c => { const v = String(c.seller || "").trim(); if (!v) return; const k = v.toLowerCase(), t = srcT[k] = srcT[k] || { name: v, n: 0, chf: 0, e: 0 }; t.n += coinQty(c); t.chf += coinPaidChf(c) || 0; });   // coins too (da-v271)
      const bySpent = S.statSrcBy === "chf", srcRows0 = Object.values(srcT).sort((a, b) => bySpent ? b.chf - a.chf || b.n - a.n : b.n - a.n || b.chf - a.chf);
      const srcRows = ordered("src", srcRows0), srcMax = Math.max(1, ...srcRows.map(x => bySpent ? x.chf : x.n));
      const source = srcRows.length ? card("Bought from " + sortBtn("src"), `<span class="seg" role="group"><button type="button" data-srcby="" aria-pressed="${!bySpent}">Most entries</button><button type="button" data-srcby="chf" aria-pressed="${bySpent}">Most spent</button></span>`,
        `<div class="hbars">${(S.statAllSrc ? srcRows : srcRows.slice(0, 10)).map(x => `<button class="hbar" ${x.e ? `data-pick="${esc("src|" + x.name + "|" + sc)}"` : `data-coinsrc="${esc(x.name)}"`} title="${esc(x.name)}: ${x.n} · CHF ${fmt2(x.chf)}"><span class="lab">${esc(x.name)}</span><span class="track"><span class="fill" style="width:${((bySpent ? x.chf : x.n) / srcMax * 100).toFixed(1)}%"></span></span><span class="n">${bySpent ? fmt2(x.chf) + `<small>${nf(x.n)}</small>` : nf(x.n) + `<small>CHF ${fmt2(x.chf)}</small>`}</span></button>`).join("")}</div>
        ${srcRows.length > 10 ? `<button class="ghost" id="stAllSrc" type="button">${S.statAllSrc ? "Show fewer" : "Show all " + srcRows.length}</button>` : ""}
        ${noSrc ? note(`<button type="button" class="link" data-pick="miss|source|${sc}">${nf(noSrc)} without “Bought from”</button>.`) : ""}`) : "";
      // wishlist budget
      const lvl = l => selW.filter(c => wishLevel(c) === l), cost = xs => wishCost(xs), fits = selW.filter(c => (wishBudget(c) || {}).ok).length;
      const wrow = (l, xs) => { const k = cost(xs); return xs.length ? `<tr><td>${l}</td><td>${nf(xs.length)}</td><td>${k.n ? fmt2(k.t) : "–"}</td><td class="muted">${k.n < xs.length ? (k.n ? k.n + " priced" : "no prices") : ""}</td></tr>` : ""; };
      const budget = selW.length ? card("Wishlist budget", "CHF, by your price tables", `<div class="tablewrap"><table class="moneytab"><thead><tr><th></th><th>Items</th><th>Cost</th><th></th></tr></thead><tbody>${wrow("★ Must have", lvl("must"))}${wrow("Want", lvl(""))}${wrow("Dream", lvl("dream"))}</tbody></table></div>
        ${note(`${fits ? nf(fits) + " cost no more than your maximum price. " : ""}<button type="button" class="link" id="goWish">Open the wishlist</button>`)}`) : "";
      return head + sw + spent + exCard + `<div class="two">${avgCard}${lots}</div><div class="two">${source}${budget}</div>` + settings;
    }

    // ================= Stories =================
    if (tab === "stories") {
      if (scope === "b") return head + `<div class="empty"><h3>Stories are counted for comics</h3><p>Switch to Comics or All above.</p></div>`;
      if (!idxGet().length) return head + `<div class="empty"><h3>No stories yet</h3><p>Stories come with "Fill from INDUCKS" on a comic.</p></div>`;
      // the year of first publication; without one, the year of your oldest copy with the story (shown lighter: a reprint can be later)
      const copyYear = c => +c.issueYear || yearOf(c.date) || +((/^(\d{4})/.exec(c.issueLabel || "") || [])[1]) || 0;
      const decS = {}, decC = {}; let noFirst = 0, byCopy = 0;
      idxGet().forEach(e => { let y = storyYearOf(e.first), m = decS; if (!(y > 1900)) { const ys = e.items.map(copyYear).filter(v => v > 1900); y = ys.length ? Math.min(...ys) : 0; m = decC; if (y) byCopy++; }
        if (y > 1900) { const d = Math.floor(y / 10) * 10; m[d] = (m[d] || 0) + 1; } else noFirst++; });
      const tot = d => (decS[d] || 0) + (decC[d] || 0), dk = [...new Set(Object.keys(decS).concat(Object.keys(decC)))].map(Number), ds = dk.length ? Array.from({ length: (Math.max(...dk) - Math.min(...dk)) / 10 + 1 }, (_, i) => Math.min(...dk) + i * 10) : [], dm = niceMax(Math.max(1, ...ds.map(tot))), sstep = ds.length <= 8 ? 1 : Math.ceil(ds.length / 8);
      const made = ds.length ? card("When the stories were made", "first published", `${ychart(dm, `<div class="cols">${ds.map((d, i) => `<div class="col" title="${d}s: ${tot(d)}${decC[d] ? " (" + decC[d] + " by your oldest copy)" : ""}"><span class="bar" style="height:${(tot(d) / dm * 100).toFixed(1)}%;${decC[d] ? `background:linear-gradient(to bottom, color-mix(in srgb, var(--accent) 35%, transparent) ${(decC[d] / tot(d) * 100).toFixed(1)}%, var(--accent) ${(decC[d] / tot(d) * 100).toFixed(1)}%)` : ""}"></span><span class="x">${i % sstep ? "" : "'" + String(d).slice(2)}</span></div>`).join("")}</div>`)}${note(`Per decade of the story's first publication anywhere${byCopy ? " · lighter: " + nf(byCopy) + " without a known date, placed by your oldest copy (a reprint can be later)" : ""}${noFirst ? " · " + nf(noFirst) + " without a date (Duckipedia details add it)" : ""}.`)}`) : "";
      const tally = role => { const m = {}; idxGet().forEach(e => e[role].forEach(n => m[n] = (m[n] || 0) + 1)); return ordered("who-" + role, Object.entries(m).sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0], "de", { numeric: true }))).slice(0, 10); };
      const who = (role, title) => { const top = tally(role), max = Math.max(1, ...top.map(x => x[1])); return card(title + " " + sortBtn("who-" + role), "stories", top.length ? '<div class="hbars">' + top.map(([n, c], i) => `<button class="hbar" data-who="${esc(n)}" data-role="${role}" title="${esc(n)}: ${c} stories"><span class="lab"><span class="rank">${i + 1}</span>${esc(n)}</span><span class="track"><span class="fill" style="width:${(c / max * 100).toFixed(1)}%"></span></span><span class="n">${c}</span></button>`).join("") + '</div>' : note("Not known yet for your stories.")); };
      const pairs = {}; idxGet().forEach(e => [...e.writers].forEach(w => [...e.artists].forEach(a => { if (w !== a) { const k = w + " & " + a; pairs[k] = (pairs[k] || 0) + 1; } })));
      const pl = ordered("pairs", Object.entries(pairs).sort((a, b) => b[1] - a[1])).slice(0, 8), pmax = Math.max(1, ...pl.map(x => x[1]));
      const pairCard = pl.length ? card("Writer and artist pairs " + sortBtn("pairs"), "stories", `<div class="hbars">${pl.map(([k, n]) => `<div class="hbar" title="${esc(k)}: ${n}"><span class="lab">${esc(k)}</span><span class="track"><span class="fill" style="width:${(n / pmax * 100).toFixed(1)}%"></span></span><span class="n">${n}</span></div>`).join("")}</div>`) : "";
      const appear = idxGet().reduce((a, e) => a + e.items.length, 0), rep = idxGet().filter(e => e.items.length > 1).sort((a, b) => b.items.length - a.items.length);
      const repO = ordered("rep", rep);
      const repCard = card("Reprints " + (rep.length > 1 ? sortBtn("rep") : ""), "", `<div class="row" style="gap:24px"><div><div class="v2">${pct(idxGet().length, appear)} %</div><div class="k small muted">unique: ${nf(idxGet().length)} stories in ${nf(appear)} appearances</div></div><div><div class="v2">${nf(rep.length)}</div><div class="k small muted">stories you have more than once</div></div></div>
        ${rep.length ? openList(repO.slice(0, 8).map(e => `<li><button type="button" class="link" data-stq="${esc(storyTitle(e))}">${esc(storyTitle(e) || "Untitled")}</button><span class="muted"> ×${e.items.length}</span></li>`)) : ""}`);
      const idx = idxGet(), hb = (rows, max, fmt) => `<div class="hbars">${rows.map(([l, n, t]) => `<div class="hbar" title="${esc(t || l + ": " + n)}"><span class="lab">${esc(l)}</span><span class="track"><span class="fill" style="width:${(n / Math.max(1, max) * 100).toFixed(1)}%"></span></span><span class="n">${fmt ? fmt(n) : nf(n)}</span></div>`).join("")}</div>`;
      // stories read: a story counts once it's in a comic you marked read (or read without owning it)
      const readS = idx.filter(e => e.items.some(c => c.read && isMine(c))).length, onlyN = idx.filter(e => e.items.every(c => notOwned(c))).length;
      const readCard = card("Stories read", "", `<div class="row" style="gap:24px"><div><div class="v2">${nf(readS)}</div><div class="k small muted">of ${nf(idx.length)} stories · ${pct(readS, idx.length)} %</div></div><div><div class="v2">${nf(idx.length - readS)}</div><div class="k small muted">still to read</div></div>${onlyN ? `<div><div class="v2">${nf(onlyN)}</div><div class="k small muted">only in things you read without owning</div></div>` : ""}</div><div class="meter"><span style="width:${pct(readS, idx.length)}%"></span></div>`);
      // your story ratings, by stars
      const rc = {}; let rN = 0, rT = 0; idx.forEach(e => { const r = +storyRate(e).rating; if (r > 0) { rc[r] = (rc[r] || 0) + 1; rN++; rT += r; } });
      const steps = ordered("stars", [5, 4.5, 4, 3.5, 3, 2.5, 2, 1.5, 1, 0.5].filter(r => rc[r]));
      const rateCard = card("Your story ratings " + (steps.length > 1 ? sortBtn("stars") : ""), rN ? nf(rN) + " rated" : "", rN ? hb(steps.map(r => [ratingTxt(r), rc[r]]), Math.max(...steps.map(r => rc[r]))) + note(`Average ★ ${(rT / rN).toFixed(1).replace(".", ",")}${["writing", "art"].map(k => { const v = Object.values(S.storyRatings).map(x => +x[k]).filter(x => x > 0); return v.length ? ` · ${k === "art" ? "Art" : "Writing"} ★ ${(v.reduce((a, x) => a + x, 0) / v.length).toFixed(1).replace(".", ",")} (${nf(v.length)})` : ""; }).join("")} · ${nf(Object.values(S.storyRatings).filter(x => x.fav).length)} ♥ favourites.`) : note("Open a story under Stories and tap the stars."));
      // who the stories were made for: the publisher behind the INDUCKS story code's prefix, with its country
      const ORIGIN = STORY_ORIGIN;
      const orig = {}; let noCode = 0; idx.forEach(e => { if (!e.code) { noCode++; return; } const pre = (/^[A-Za-z]+/.exec(e.code) || [""])[0], o = (ORIGIN.find(([re]) => re.test(e.code)) || [0, "Other (" + pre + ")"])[1]; orig[o] = (orig[o] || 0) + 1; });
      const orows = ordered("orig", Object.entries(orig).sort((a, b) => b[1] - a[1])).slice(0, 8);
      const originCard = orows.length ? card("Who the stories were made for " + sortBtn("orig"), "by story code", hb(orows, Math.max(...orows.map(x => x[1]))) + note(`The publisher a story was first made for, from the first letters of its INDUCKS story code (I = Italian publishers such as Mondadori, Disney Italia and Panini; D = Egmont; H = Sanoma's Donald Duck weekly; F = French publishers such as Le Journal de Mickey and Picsou; Y and Z = Disney studio daily and Sunday strips; W = Western, Gladstone and other US comic book publishers; XPW = stories Disney Italia makes for Disney's magazines worldwide (youth series such as Young Donald Duck, and film comics); XU = US comics of Disney films and TV series; Q = stories INDUCKS hasn't identified yet, named by the country they were seen in). \"Other (…)\" is a code the app has no name for. The artists can come from anywhere: many Egmont stories are drawn in Spain or Chile.${noCode ? " " + nf(noCode) + " without a code." : ""}`)) : "";
      // da-v257: where each series' stories come from: the same groups as above, per series, by pages (default) or by stories
      const oName = storyOriginGroup;
      const OCOL = { "Italy": "#2e8b57", "Egmont · Denmark": "#c0392b", "Sanoma · Netherlands": "#e67e22", "US comic books": "#2c6fbb", "Newspaper strips · USA": "#7fb3e0",
        "Disney Italia · international": "#8e6bbf", "Film & TV comics · USA": "#b39ddb", "France": "#d4a017", "Abril · Brazil": "#16a085", "Sweden": "#e8c547" };
      const oCol = o => OCOL[o] || "#9a9a9a", byPages = S.stOrigW !== "n", bySer = {};
      idx.forEach(e => { if (!e.code) return; const o = oName(e.code), w = byPages ? (e.pages > 0 ? +e.pages : 1) : 1;
        e.items.forEach(c => { const se = seriesById(c.seriesId); if (!se) return; const r = bySer[se.id] = bySer[se.id] || { id: se.id, name: se.name,   /* full name (da-v258): short codes like "LTBE" weren't explained */ tot: 0, by: {}, copies: new Set() };
          r.tot += w; r.by[o] = (r.by[o] || 0) + w; r.copies.add(c.id); }); });
      const sers = Object.values(bySer).map(r => Object.assign(r, { parts: Object.entries(r.by).sort((a, b) => b[1] - a[1]) })).map(r => Object.assign(r, { top: r.parts[0][1] / r.tot }));
      const mixedSort = S.stOrigSort === "mixed";
      const osl = ordered("oser", sers.sort(mixedSort ? (a, b) => a.top - b.top || b.tot - a.tot : (a, b) => b.tot - a.tot));
      const oshow = S.statAllOrigSer ? osl : osl.slice(0, 8), oused = [...new Set(oshow.flatMap(r => r.parts.map(p => p[0])))];
      const fmtW = n => byPages ? nf(Math.round(n)) + " pages" : nf(n) + (n === 1 ? " story" : " stories");
      const oserCard = sers.length > 1 ? card("Where each series' stories come from " + sortBtn("oser"), "by story code",
        `<div class="row" style="gap:8px;flex-wrap:wrap;margin-bottom:8px"><div class="seg small" role="group" aria-label="Count by"><button type="button" data-osw="" aria-pressed="${byPages}">Pages</button><button type="button" data-osw="n" aria-pressed="${!byPages}">Stories</button></div>
        <div class="seg small" role="group" aria-label="Order"><button type="button" data-oss="" aria-pressed="${!mixedSort}">Biggest</button><button type="button" data-oss="mixed" aria-pressed="${mixedSort}">Most mixed</button></div></div>
        <div class="stack" style="gap:10px">${oshow.map(r => `<div><div class="row" style="justify-content:space-between;gap:8px"><span class="small" style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap" title="${esc(r.name)}">${esc(r.name)}</span><span class="small muted" style="white-space:nowrap">${fmtW(r.tot)}</span></div>
          <div class="seg-bar" style="height:22px" aria-label="${esc(r.name + ": " + r.parts.map(([o, n]) => o + " " + Math.round(n / r.tot * 100) + "%").join(", "))}">${r.parts.map(([o, n]) => `<span role="button" tabindex="0" style="flex:${n};background:${oCol(o)};cursor:pointer" data-oset="${esc(r.id)}" data-oorg="${esc(o)}" title="${esc(o)}: ${fmtW(n)} (${Math.round(n / r.tot * 100)} %), tap for the stories" aria-label="${esc(o)}: ${Math.round(n / r.tot * 100)} %, show the stories"></span>`).join("")}</div>
          <div class="small muted">${esc(r.parts[0][0])} ${Math.round(r.top * 100)} %${r.parts[1] ? " · " + esc(r.parts[1][0]) + " " + Math.round(r.parts[1][1] / r.tot * 100) + " %" : ""} · from ${nf(r.copies.size)} ${r.copies.size === 1 ? "copy" : "copies"}${r.copies.size <= 2 ? " (few)" : ""}</div></div>`).join("")}</div>
        ${osl.length > 8 ? `<button class="ghost" id="stAllOS" type="button" style="margin-top:8px">${S.statAllOrigSer ? "Show fewer" : "Show all " + osl.length + " series"}</button>` : ""}
        <div class="legend2" style="margin-top:10px">${oused.map(o => `<span><i style="background:${oCol(o)}"></i>${esc(o)}</span>`).join("")}</div>`
        + note(`Who made the stories in your copies of each series, with the same groups as "Who the stories were made for". ${byPages ? "Weighted by pages, so a one-page gag counts less than a long story; a story without a page count counts as one page." : "Every story counts once per copy it's in."} A story in several of your copies of a series counts in each. Series where only one or two of your copies have stories are marked "few": their bar says more about those copies than about the series. Tap a coloured part to see those stories.`)) : "";
      // longest stories (page counts come from INDUCKS with Refresh all comics)
      const withPg = idx.filter(e => e.pages > 0), longest = ordered("long", withPg.slice().sort((a, b) => b.pages - a.pages)).slice(0, 8), pgSum = withPg.reduce((a, e) => a + e.pages, 0);
      const longCard = card((isAsc("long") ? "Shortest stories " : "Longest stories ") + (withPg.length > 1 ? sortBtn("long") : ""), withPg.length ? "pages" : "", withPg.length ? openList(longest.map(e => `<li><button type="button" class="link" data-stq="${esc(storyTitle(e))}">${esc(storyTitle(e) || "Untitled")}</button><span class="muted"> · ${nf(e.pages)} pages</span></li>`)) + note(`${nf(withPg.length)} stories with a page count: ${nf(Math.round(pgSum))} pages; a typical story (median) has ${String(median(withPg.map(e => +e.pages))).replace(".", ",")}, the average is ${(pgSum / withPg.length).toFixed(1).replace(".", ",")}.${withPg.length < idx.length ? " The others get one with Series › Tools › Refresh all comics." : ""}`) : note("Page counts come with Series › Tools › Refresh all comics."));
      // writers and artists by your story ratings (at least 2 rated stories)
      // writers by the Writing stars, artists by the Art stars; a story with only an Overall rating counts with that
      const best = role => { const m = {}; idx.forEach(e => { const sr = storyRate(e), r = +(role === "writers" ? sr.writing : sr.art) || +sr.rating; if (r > 0) e[role].forEach(n => { const x = m[n] = m[n] || { t: 0, n: 0 }; x.t += r; x.n++; }); }); return Object.entries(m).filter(([, x]) => x.n >= 2).map(([n, x]) => [n, x.t / x.n, x.n]).sort((a, b) => b[1] - a[1] || b[2] - a[2]); };
      const bW = ordered("best", best("writers")).slice(0, 8), bA = ordered("best", best("artists")).slice(0, 8), bl = xs => openList(xs.map(([n, a, k]) => `<li><button type="button" class="link" data-goperson="${xs === bW ? "writers" : "artists"}" data-n="${esc(n)}">${esc(n)}</button> <span class="muted">★ ${a.toFixed(1).replace(".", ",")} · ${k} stories</span></li>`));
      const bestCard = bW.length || bA.length ? card("Best rated creators " + sortBtn("best"), "your story ratings, at least 2", `${bW.length ? `<div class="small"><strong>Writers</strong>${bl(bW)}</div>` : ""}${bA.length ? `<div class="small"><strong>Artists</strong>${bl(bA)}</div>` : ""}`) : "";
      // story series you have most of: your stories in each, of all the stories INDUCKS puts in it (catalogue/story-info.json)
      loadStoryInfo();
      let sserCard = "";
      if (SINFO) {
        const tot = SINFO.tot || (SINFO.tot = (() => { const t = {}; SINFO.ser.forEach(v => v.forEach(k => t[k] = (t[k] || 0) + 1)); return t; })());
        const have = {}; idx.forEach(e => storySeriesOf(e).forEach(k => have[k] = (have[k] || 0) + 1));
        const sl = ordered("sser", Object.entries(have).map(([k, n]) => [k, n, Math.max(n, tot[k] || 0)]).sort((a, b) => b[1] - a[1] || b[1] / b[2] - a[1] / a[2])).slice(0, 8);
        if (sl.length) sserCard = card("Story series you have most of " + sortBtn("sser"), "stories", `<div class="hbars">${sl.map(([k, n, t]) => `<button class="hbar" data-sser="${esc(k)}" title="${esc(seriesNameOf(k))}: ${n} of ${t} stories"><span class="lab">${esc(seriesNameOf(k))}</span><span class="track"><span class="fill" style="width:${Math.max(1, n / t * 100).toFixed(1)}%"></span></span><span class="n">${nf(n)}/${nf(t)}</span></button>`).join("")}</div>` + note("Your stories in each story series, of all the stories INDUCKS lists in it; the bar shows how much of the series you have. Tap one to see your stories."));
      } else sserCard = card("Story series you have most of", "", note(sinfoMissing ? "The story series come with the next catalogue update." : "Loading the story series …"));
      return head + `<div class="two">${readCard}${rateCard}</div><div class="two">${made}${who("chars", "Top characters")}</div><div class="two">${who("writers", "Top writers")}${who("artists", "Top artists")}</div><div class="two">${pairCard}${repCard}</div><div class="two">${originCard}${longCard}</div>${oserCard}${sserCard && bestCard ? `<div class="two">${sserCard}${bestCard}</div>` : sserCard + bestCard}` + note("Each story counts once, even if you have it in several comics or languages. Stories from things you read without owning them count too. Tap a name to see the stories.");
    }

    // ================= Reading =================
    const unread = sel.filter(c => !c.read && !c.facsimile), yearAgo = new Date(now.getFullYear() - 1, now.getMonth(), now.getDate()).toISOString().slice(0, 10);
    // how long the pile takes: by pages when most unread entries have a page count (a thick novel isn't a 32-page comic), else by items;
    // your pace counts everything you read, also what you read without owning it (by pages and by items alike)
    const recent = sel.concat(selN).filter(c => c.read && /^\d{4}-\d{2}/.test(c.readDate || "") && c.readDate >= yearAgo), readYear = recent.length;
    const pgPace = recent.reduce((a, c) => a + (parseInt(c.pages, 10) || 0), 0) / 12, pgLeft = unread.reduce((a, c) => a + (parseInt(c.pages, 10) || 0), 0);
    const byPages = pgPace > 0 && unread.length && unread.filter(c => parseInt(c.pages, 10) > 0).length / unread.length >= 0.7;
    const pace = byPages ? pgPace : readYear / 12, left = byPages ? pgLeft : unread.length;
    const pile = card("Unread pile", "", `<div class="row" style="gap:24px"><div><div class="v2">${nf(unread.length)}</div><div class="k small muted">unread ${word}</div></div><div><div class="v2">${pace ? (left / pace >= 24 ? nf(Math.round(left / pace / 12)) + " years" : nf(Math.round(left / pace)) + " months") : "–"}</div><div class="k small muted">to read them all at your pace${byPages ? " (by pages)" : ""}</div></div><div><div class="v2">${pace >= 10 ? nf(Math.round(pace)) : pace.toFixed(1)}</div><div class="k small muted">${byPages ? "pages" : "read"} per month (last 12 months)</div></div>${(() => { const pg = unread.reduce((a, c) => a + (parseInt(c.pages, 10) || 0), 0), np = unread.filter(c => MISSING.pages.test(c) && !isSkipped(c, "miss:pages")), nb = np.filter(isNovel).length, nc = np.length - nb;
      // da-v254: books and comics apart, without those marked "Can't be done" (as in To do); each part opens its list
      const part = (n, w1, w2, sc) => n ? `<button type="button" class="link" data-pick="unreadnopg||${sc}">${nf(n)} ${n === 1 ? w1 : w2}</button>` : "";
      const parts = [part(nb, "book", "books", "b"), part(nc, "comic", "comics", "c")].filter(Boolean).join(" and ");
      return pg ? `<div><div class="v2">${nf(pg)}</div><div class="k small muted">pages still to read${parts ? ` (${parts} without a page count)` : ""}</div></div>` : ""; })()}</div>`);
    // average rating per series and per artist
    const rs = {}; sel.filter(c => +c.rating > 0).forEach(c => { const k = isNovel(c) ? (c.seriesName ? "book:" + c.seriesName : "") : seriesKeyOf(c); if (!k) return; const x = rs[k] = rs[k] || { t: 0, n: 0 }; x.t += +c.rating; x.n++; });
    const avgRows = (o, label, all) => ordered("avg", Object.entries(o).filter(([, x]) => x.n >= 2).map(([k, x]) => [label(k), x.t / x.n, x.n]).sort((a, b) => b[1] - a[1])).slice(0, all ? 1e9 : 6);
    const rS = avgRows(rs, seriesTitle, S.statAllAvg), rA = [], nAvg = Object.values(rs).filter(x => x.n >= 2).length;
    const avgCard = rS.length || rA.length ? card("Average ratings " + sortBtn("avg"), "with at least 2 rated", `${rS.length ? `<div class="small"><strong>Series</strong>${openList(rS.map(([n, a, k]) => `<li>${esc(n)} <span class="muted">★ ${a.toFixed(1).replace(".", ",")} · ${k} rated</span></li>`))}</div>` : ""}${rA.length ? `<div class="small"><strong>Artists (story ratings)</strong>${openList(rA.map(([n, a, k]) => `<li>${esc(n)} <span class="muted">★ ${a.toFixed(1).replace(".", ",")} · ${k} stories</span></li>`))}</div>` : ""}${nAvg > rS.length + rA.length || S.statAllAvg ? `<button class="ghost" id="stAllAvg" type="button">${S.statAllAvg ? "Show fewer" : "Show all " + nAvg}</button>` : ""}`) : "";
    // where you read things: your own copy, or what you noted under "Read from" (Library, Online …)
    const rfl = tallyOf(sel.concat(selN).filter(c => c.read), c => [readFromOf(c)], 8, "rfrom");
    const fromCard = selN.some(c => c.read) && rfl.length > 1 ? card("Reading by where from " + sortBtn("rfrom"), "everything read", pickBars(rfl.map(([n, k]) => [n, k, `rfrom|${n}|${scope}`])) + note("Own copy = something you own. The others come from “Read from” on things you read without owning them. Tap a bar to see them.")) : "";
    return head + readingCard(sel, word, selN) + `<div class="two">${pile}${avgCard}</div>` + fromCard + ratedCard(sel.concat(selN), scope === "b" ? "books" : "comics");
  },
  bind() {
    document.querySelectorAll("[data-sttab]").forEach(b => b.onclick = () => { S.statTab = b.dataset.sttab; render(); window.scrollTo(0, 0); });
    document.querySelectorAll("[data-sscope]").forEach(b => b.onclick = () => { S.statScope = b.dataset.sscope; renderKeep(); });
    // coins (da-v271): a seller with only coins opens Collection › Coins searched for it; a coin opens its page
    document.querySelectorAll("[data-coinsrc]").forEach(b => b.onclick = () => { S.coinQ = b.dataset.coinsrc; S.coinF = {}; S.colTab = "coins"; S.col = {}; nav("collection"); });
    document.querySelectorAll("[data-coin]").forEach(b => b.onclick = () => { S.coinId = b.dataset.coin; S.coinEdit = false; S.coinUndo = null; nav("coin"); });
    document.querySelectorAll("[data-money]").forEach(b => b.onclick = () => { S.statMoney = b.dataset.money; renderKeep(); });
    document.querySelectorAll("[data-compl]").forEach(b => b.onclick = () => { S.statCompl = b.dataset.compl; renderKeep(); });
    document.querySelectorAll("[data-cfrom]").forEach(b => b.onclick = () => { S.statFrom = b.dataset.cfrom; renderKeep(); });
    document.querySelectorAll("[data-osw]").forEach(b => b.onclick = () => { S.stOrigW = b.dataset.osw; renderKeep(); });
    document.querySelectorAll("[data-oss]").forEach(b => b.onclick = () => { S.stOrigSort = b.dataset.oss; renderKeep(); });
    $("#stAllOS") && ($("#stAllOS").onclick = () => { S.statAllOrigSer = !S.statAllOrigSer; renderKeep(); });
    document.querySelectorAll("[data-oset]").forEach(b => { const go = () => storiesGo({ oser: b.dataset.oset, oorig: b.dataset.oorg, status: "owned" /* the card counts owned stories */ }); b.onclick = go; b.onkeydown = e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); go(); } }; });
    document.querySelectorAll("[data-fg]").forEach(b => b.onclick = () => { S.statFG = b.dataset.fg; renderKeep(); });
    document.querySelectorAll(".highlight[data-gap]").forEach(b => b.onclick = () => { S.gapSeries = b.dataset.gap; S.gapTab = "gaps"; nav("gaps"); });
    document.querySelectorAll("[data-stq]").forEach(b => b.onclick = () => storiesGo({ q: b.dataset.stq }));
    $("#goFill") && ($("#goFill").onclick = () => { S.serTab = "tools"; S.serEditObj = null; S.serEditBook = null; nav("series"); setTimeout(() => { const r = $("#rfbox"); r && r.scrollIntoView({ block: "start" }); }, 100); });
    $("#goBackup") && ($("#goBackup").onclick = () => nav("backup"));
    // To do (da-v237): "Not now" hides a line, the Hidden chips bring it back; waiting lists added from here
    document.querySelectorAll("[data-todohide]").forEach(b => b.onclick = async () => { S.todoHidden = [...new Set((S.todoHidden || []).concat(b.dataset.todohide))]; await setConfig("todoHidden", S.todoHidden).catch(() => {}); renderKeep(); });
    document.querySelectorAll("[data-todoshow]").forEach(b => b.onclick = async () => { S.todoHidden = (S.todoHidden || []).filter(x => x !== b.dataset.todoshow); await setConfig("todoHidden", S.todoHidden).catch(() => {}); renderKeep(); });
    document.querySelectorAll("[data-tdbatch]").forEach(b => b.onclick = async () => { b.disabled = true;
      try { if (b.dataset.tdbatch === "covers") { const n = await applyCoverBatch(); toast("Added " + n + " covers"); } else { const r = await applyPriceBatch(); toast("Added " + r.ranges + " price ranges for " + r.series + " series"); } } catch (e) { toast(errText(e)); } renderKeep(); });
    $("#goRefreshBooks") && ($("#goRefreshBooks").onclick = () => { S.serTab = "tools"; S.serEditObj = null; S.serEditBook = null; nav("series"); setTimeout(() => { const r = $("#rbbox"); r && r.scrollIntoView({ block: "start" }); }, 100); });
    $("#goTrade") && ($("#goTrade").onclick = () => { S.filters.q = ""; S.filters.status = "trade"; S.colTab = "comics"; S.col = {}; nav("collection"); });
    $("#goWish") && ($("#goWish").onclick = () => { S.gapTab = "wishlist"; nav("gaps"); });
    document.querySelectorAll("[data-srcby]").forEach(b => b.onclick = () => { S.statSrcBy = b.dataset.srcby; renderKeep(); });
    $("#stAllSrc") && ($("#stAllSrc").onclick = () => { S.statAllSrc = !S.statAllSrc; renderKeep(); });
    $("#stAllAvg") && ($("#stAllAvg").onclick = () => { S.statAllAvg = !S.statAllAvg; renderKeep(); });
    document.querySelectorAll(".hbar[data-who]").forEach(b => b.onclick = () => storiesGo({ who: { role: b.dataset.role, name: b.dataset.who } }));
    document.querySelectorAll("[data-sser]").forEach(b => b.onclick = () => storiesGo({ who: { role: "series", name: b.dataset.sser } }));
    document.querySelectorAll("[data-gowish]").forEach(b => b.onclick = () => { if (S.statScope === "b") S.wishKind = "books"; else if (S.statScope === "c") S.wishKind = "comics"; S.wishFilter = "all"; S.gapTab = "wishlist"; nav("gaps"); window.scrollTo(0, 0); });
    document.querySelectorAll(".hbar[data-g]").forEach(b => b.onclick = () => { S.filters.q = ""; S.filters.status = "owned"; S.colSort = "series"; S.shown = 200; S.col = b.dataset.p === BOOK_PUB ? { p: BOOK_PUB, g: BOOK_GROUP } : { p: b.dataset.p, g: b.dataset.g }; nav("collection"); window.scrollTo(0, 0); });
    document.querySelectorAll("[data-cgap]").forEach(b => b.onclick = () => { S.gapSeries = b.dataset.cgap; S.gapTab = "gaps"; nav("gaps"); window.scrollTo(0, 0); });
    document.querySelectorAll(".hbar[data-gap]").forEach(b => b.onclick = () => { S.gapSeries = b.dataset.gap; S.gapTab = "gaps"; nav("gaps"); });
    document.querySelectorAll("[data-snoend]").forEach(b => b.onclick = () => { const s = seriesById(b.dataset.snoend); if (!s) return; S.serTab = "comics"; S.serPath = { u: s.publisher || "No universe yet", g: s.group || OTHER_GROUP }; S.serEditObj = s; S.serEditBook = null; nav("series"); });
    refreshRates();
    document.querySelectorAll("[data-rate]").forEach(inp => inp.onchange = async () => { let v = parseFloat(String(inp.value).replace(",", ".")); if (!(v > 0)) return;
      const k = inp.dataset.rate, usual = (S.rates && !S.rates.manual && S.rates[k]) || RATE_DEFAULT[k];
      if (usual && (v > usual * 3 || v < usual / 3)) {
        const inv = 1 / v, fits = inv > usual / 1.5 && inv < usual * 1.5;
        if (!confirm(`CHF per ${k} is usually about ${usual.toFixed(4)}. You typed ${v}.` + (fits ? ` That looks like ${k} per CHF: use ${inv.toFixed(4)} instead?` : " Keep it anyway?"))) { if (!fits) { inp.value = rateOf(k); return; } }
        else if (fits) v = +inv.toFixed(5);
      } S.rates = Object.assign({}, S.rates, { [inp.dataset.rate]: v, manual: true, date: S.rates && S.rates.date || todayIso() }); await setConfig("rates", S.rates); renderKeep(); });
    $("#rateauto") && ($("#rateauto").onclick = async () => { S.rates = Object.assign({}, S.rates, { manual: false }); S.ratesTried = false; await refreshRates(true); toast(S.rates && !S.rates.manual && S.rates.date ? "ECB rates of " + niceDate(S.rates.date) : "Rates couldn't be fetched"); renderKeep(); });
    document.querySelectorAll("[data-gf2]").forEach(inp => inp.onchange = async () => { const v = parseFloat(String(inp.value).replace(",", ".")); S.gradeFactors = Object.assign({}, S.gradeFactors); if (isNaN(v)) delete S.gradeFactors[inp.dataset.gf2]; else S.gradeFactors[inp.dataset.gf2] = v; await setConfig("gradeFactors", S.gradeFactors); renderKeep(); });
    document.querySelectorAll("#app [data-open]").forEach(b => b.onclick = () => { S.editing = b.dataset.open; S.draft = null; nav("add"); });
    $("#stAllSeries") && ($("#stAllSeries").onclick = () => { S.statAllSeries = !S.statAllSeries; render(); });
    document.querySelectorAll("[data-range]").forEach(b => b.onclick = () => { S.statRange = b.dataset.range; renderKeep(); });
    document.querySelectorAll("[data-readnow]").forEach(b => b.onclick = async () => { const c = S.comics.find(x => x.id === b.dataset.readnow); if (!c) return; try { await saveComic(Object.assign({}, c, { read: true, readDate: todayIso() })); toast("✓ " + (isNovel(c) ? c.title : comicTag(c)) + " marked read"); renderKeep(); } catch (e) { toast(errText(e)); } });
    document.querySelectorAll(".folder[data-gap]").forEach(b => b.onclick = () => { S.gapSeries = b.dataset.gap; S.gapTab = "gaps"; nav("gaps"); });
    document.querySelectorAll("[data-scol]").forEach(b => b.onclick = () => { S.filters.q = ""; S.filters.status = "owned"; S.colSort = "series"; S.col = JSON.parse(b.dataset.scol); S.shown = 200; nav("collection"); });
    document.querySelectorAll("[data-novals]").forEach(b => b.onclick = () => { S.statNoVal = !S.statNoVal; renderKeep(); });
    document.querySelectorAll("[data-priceser]").forEach(b => b.onclick = () => {
      const k = b.dataset.priceser;
      // single books (comic books without a series) have no price ranges: open their list in Collection, where each gets its own value
      if (k === "book:") { S.colTab = "comics"; S.col = { p: BOOK_PUB, g: BOOK_GROUP, s: "book:" }; S.filters.q = ""; nav("collection"); return; }
      if (k.startsWith("book:")) { S.serTab = "books"; S.serEditBook = k.slice(5); S.serEditObj = null; }
      else { const se = seriesById(k); if (!se) return; S.serTab = "comics"; S.serEditBook = null; S.serEditObj = se; S.serPath = { u: se.publisher || "No universe yet", g: se.group || OTHER_GROUP }; S.sect = Object.assign({}, S.sect, { [se.id + "|prices"]: true }); }
      nav("series");
      setTimeout(() => { const d = document.querySelector('[data-sect$="|prices"]'); if (d) { d.open = true; d.scrollIntoView({ block: "start" }); } }, 80);
    });
    document.querySelectorAll("[data-bgap]").forEach(b => b.onclick = () => { S.gapSeries = "book:" + b.dataset.bgap; S.gapTab = "gaps"; nav("gaps"); });
    document.querySelectorAll("[data-sortdir]").forEach(b => b.onclick = e => { e.stopPropagation(); S.statAsc = Object.assign({}, S.statAsc, { [b.dataset.sortdir]: !isAsc(b.dataset.sortdir) }); renderKeep(); });
    $("#stDups") && ($("#stDups").onclick = () => { S.statDups = !S.statDups; renderKeep(); });
    $("#stAllGroups") && ($("#stAllGroups").onclick = () => { S.statAllGroups = !S.statAllGroups; render(); });
    const show = b => { b.parentNode.querySelectorAll(".col.on").forEach(x => x.classList.remove("on")); b.classList.add("on"); $("#decread").textContent = b.dataset.dec + "s: " + Number(b.dataset.n).toLocaleString("de-CH") + (b.dataset.n === "1" ? " comic" : " comics"); };
    document.querySelectorAll(".col[data-dec]").forEach(b => { b.onmouseenter = () => show(b); });
    bindPicks(document.getElementById("app"));
    // a tap on a bar shows its exact number above the chart (a phone has no hover); "Show them" opens what's in it
    document.querySelectorAll("#app .cols .col, #app svg rect.hit").forEach(b => b.onclick = e => { e.stopPropagation(); barRead(b); if (b.dataset.dec) show(b); });
    // index: on the long tabs a row of buttons that jump to each card
    if (["collection", "money", "stories", "reading"].includes(S.statTab)) {
      const cards = [...document.querySelectorAll("#app .card > .cardhead > h3")].map(h => h.closest(".card"));
      if (cards.length > 3) {
        const nav0 = document.createElement("div"); nav0.className = "statindex"; nav0.setAttribute("aria-label", "Jump to");
        cards.forEach((c, i) => { c.id = "stc" + i; const b = document.createElement("button"); b.type = "button"; b.className = "fchip";
          const h = c.querySelector("h3").cloneNode(true); h.querySelectorAll("[data-sortdir]").forEach(x => x.remove());
          b.textContent = h.querySelector(".seg") ? [...h.querySelectorAll(".seg button")].map(x => x.textContent.trim()).join(" & ") : h.textContent.trim();
          b.onclick = () => c.scrollIntoView({ block: "start", behavior: "smooth" }); nav0.appendChild(b); });
        const first = cards[0].closest(".two") || cards[0]; first.parentNode.insertBefore(nav0, first);
      }
    }
  }
};
// ---- Value over time: one point per month (the month's latest value), kept on this phone in "valueHistory" ----
function historyCard(m) {
  const ym = todayIso().slice(0, 7), h = S.valueHistory || {};
  if (m.valued) { const cur = { v: Math.round(m.value), p: Math.round(m.paid), n: m.n };
    if (!h[ym] || h[ym].v !== cur.v || h[ym].p !== cur.p || h[ym].n !== cur.n) { S.valueHistory = Object.assign({}, h, { [ym]: cur }); setConfig("valueHistory", S.valueHistory).catch(() => {}); } }
  const ks = Object.keys(S.valueHistory || {}).sort(); if (!ks.length) return "";
  const pts = ks.map(k => S.valueHistory[k]), W = 360, H = 150, L = 46, B = 22, max = Math.max(1, ...pts.map(p => Math.max(p.v, p.p || 0))) * 1.1;
  const x = i => ks.length === 1 ? L + (W - L) / 2 : L + i * (W - L - 8) / (ks.length - 1), y = v => H - B - v / max * (H - B - 8);
  const line = key => pts.map((p, i) => (i ? "L" : "M") + x(i).toFixed(1) + " " + y(p[key] || 0).toFixed(1)).join(" ");
  const ticks = [0, max / 2 / 1.1, max / 1.1].map(v => `<text x="${L - 6}" y="${y(v) + 4}" text-anchor="end">${Math.round(v).toLocaleString("de-CH")}</text><line x1="${L}" x2="${W}" y1="${y(v)}" y2="${y(v)}" class="grid"/>`).join("");
  const lab = k => { const [yy, mm] = k.split("-"); return mm + "/" + yy.slice(2); }, step = Math.ceil(ks.length / 6);
  const xl = ks.map((k, i) => (i % step || ks.length - 1 - i < step * 0.75) && i !== ks.length - 1 ? "" : `<text x="${x(i)}" y="${H - 6}" text-anchor="${ks.length > 1 && i === ks.length - 1 ? "end" : "middle"}">${lab(k)}</text>`).join("");
  const dots = key => pts.map((p, i) => `<circle cx="${x(i)}" cy="${y(p[key] || 0)}" r="3" class="${key}"><title>${lab(ks[i])}: CHF ${(p[key] || 0).toLocaleString("de-CH")}</title></circle>`).join("");
  const first = pts[0], last = pts[pts.length - 1], d = last.v - first.v;
  return `<div class="card stack"><div class="cardhead"><h3>Value over time</h3><span class="muted small">CHF, per month</span></div>
    <svg class="vhist" viewBox="0 0 ${W} ${H}" role="img" aria-label="Value per month">${ticks}${xl}<path d="${line("p")}" class="p"/><path d="${line("v")}" class="v"/>${dots("p")}${dots("v")}</svg>
    <div class="row small" style="gap:14px"><span><span class="key v"></span> Value</span><span><span class="key p"></span> Paid</span>${ks.length > 1 ? `<span class="muted">Since ${lab(ks[0])}: ${d >= 0 ? "+" : "−"}CHF ${Math.abs(d).toLocaleString("de-CH")}</span>` : ""}</div>
    <p class="small muted" style="margin:0">${ks.length === 1 ? "The chart starts this month. Each month you open Stats, that month's value is kept, so the line grows by itself." : "Each month's last value when you opened Stats. It changes when you add comics, prices or price tables."}</p></div>`;
}
// ---- Reading: what was marked as read, by month (dates are kept since 31.10.2026) ----
// ---- Favourites and ratings ----
function ratedCard(list, word) {
  const rated = ordered("rated", list.filter(c => +c.rating > 0).sort((a, b) => b.rating - a.rating || String(b.readDate || "").localeCompare(String(a.readDate || ""))));
  const favs = list.filter(c => c.fav).length;
  let stories = [];
  if (word === "comics") {
    const idx = storyIndex("owned");
    stories = ordered("rated", idx.filter(e => +storyRate(e).rating > 0).sort((a, b) => storyRate(b).rating - storyRate(a).rating)).slice(0, 5);
  }
  const sFav = word === "comics" ? Object.values(S.storyRatings).filter(x => x.fav).length : 0;
  if (!rated.length && !favs && !stories.length && !sFav) return "";
  const name = c => c.kind === "book" ? c.title : comicTag(c) + (c.title ? ": " + c.title : "");
  const avg = rated.length ? (rated.reduce((a, c) => a + +c.rating, 0) / rated.length).toFixed(1).replace(".", ",") : "–";
  return `<div class="card stack"><h3>Favourites and ratings ${rated.length > 1 || stories.length > 1 ? sortBtn("rated") : ""}</h3>
    <div class="row" style="gap:24px"><div><div class="v2">${favs}</div><div class="k small muted">favourite ${word}</div></div><div><div class="v2">${rated.length}</div><div class="k small muted">rated · average ★ ${avg}</div></div>${word === "comics" ? `<div><div class="v2">${sFav}</div><div class="k small muted">favourite stories</div></div>` : ""}</div>
    ${rated.length ? `<div class="small"><strong>${isAsc("rated") ? "Lowest" : "Top"} rated ${word}</strong><ol style="margin:4px 0 0;padding-left:20px">${rated.slice(0, 5).map(c => `<li><button class="link" data-open="${esc(c.id)}">${esc(name(c))}</button> <span class="muted">${ratingTxt(c.rating)}${c.fav ? " ♥" : ""}</span></li>`).join("")}</ol></div>` : ""}
    ${stories.length ? `<div class="small"><strong>${isAsc("rated") ? "Lowest" : "Top"} rated stories</strong><ol style="margin:4px 0 0;padding-left:20px">${stories.map(e => `<li>${esc((e.titles[0] || e.code || "").replace(/^\((.*)\)$/, "$1"))} <span class="muted">${ratingTxt(storyRate(e).rating)}${storyRate(e).fav ? " ♥" : ""}</span></li>`).join("")}</ol></div>` : ""}
  </div>`;
}
function readingCard(list, word, extra) {
  extra = extra || [];   // read but not owned: in the reading totals and charts, kept apart in the counts; not in the progress or Up next
  if (!list.length && !extra.length) return "";
  const nf = n => Number(n).toLocaleString("de-CH");
  const readOwn = list.filter(c => c.read), read = readOwn.concat(extra), dated = read.filter(c => /^\d{4}(-\d{2}(-\d{2})?)?$/.test(c.readDate || "")), undated = read.length - dated.length;
  const scope = word === "books" ? "b" : word === "entries" ? "a" : "c", all = (S.statRange || "year") === "all", now = new Date(), year = String(now.getFullYear());
  const per = {}, perPages = {}; dated.forEach(c => { const k = c.readDate.slice(0, 7); per[k] = (per[k] || 0) + 1; perPages[k] = (perPages[k] || 0) + (parseInt(c.pages, 10) || 0); });
  // All time: everything you've read, with or without a read date; This year: what has a read date this year
  const inRange = all ? read : dated.filter(c => c.readDate.startsWith(year)), pages = inRange.reduce((a, c) => a + (parseInt(c.pages, 10) || 0), 0);
  // months in the period, for an average: All time counts from January 2016 (your wish, 2026-11-20)
  const months = all ? (now.getFullYear() - 2016) * 12 + now.getMonth() + 1 : now.getMonth() + 1;
  // read dates with only a year can't go into a month bar: they count in the totals and in the yearly bars
  const yearOnly = all ? 0 : inRange.filter(c => c.readDate.length === 4).length;
  const avg = inRange.length / Math.max(1, months);
  const w = n => n === 1 ? word.replace(/ies$/, "y").replace(/s$/, "") : word, pct = list.length ? Math.round(readOwn.length / list.length * 100) : 0;
  const inRangeN = inRange.filter(c => notOwned(c)).length;
  const tag = c => c.kind === "book" && isNovel(c) ? (c.title || "Untitled") : comicTag(c);
  const thumb = c => { const cv = coverOf(c); return `<span class="rthumb">${cv ? `<img src="${esc(cv)}" alt="" loading="lazy" onerror="this.remove()">` : ""}</span>`; };
  const last = dated.slice().sort((a, b) => b.readDate.localeCompare(a.readDate)).slice(0, 4);
  // up next: in each series you've been reading, the lowest unread copy after what you read; then unread copies bought most recently
  const num = c => (c.issueSort != null ? +c.issueSort : parseFloat(c.issue)) || 0;
  const key = c => isNovel(c) ? (c.seriesName ? "b:" + c.seriesName : "") : c.seriesId;
  const lastRead = {}; read.forEach(c => { const k = key(c); if (!k) return; const d = c.readDate || "0"; if (!lastRead[k] || d > lastRead[k].d) lastRead[k] = { d, n: num(c) }; });
  const unread = list.filter(c => !c.read && isOwn(c) && !c.facsimile);
  const cont = Object.keys(lastRead).sort((a, b) => lastRead[b].d.localeCompare(lastRead[a].d)).map(k => unread.filter(c => key(c) === k && num(c) > lastRead[k].n).sort((a, b) => num(a) - num(b))[0]).filter(Boolean);
  const fresh = unread.filter(c => !cont.includes(c)).sort((a, b) => String(b.purchaseDate || b.createdAt || "").localeCompare(String(a.purchaseDate || a.createdAt || "")));
  const next = cont.concat(fresh).slice(0, 4);
  return `<div class="card stack reading"><div class="cardhead"><h3>Reading</h3>${rangeSwitch()}</div>
    <div><div class="row between small"><span><strong>${nf(readOwn.length)}</strong> of your ${nf(list.length)} ${w(list.length)} read</span><span class="muted">${pct} %</span></div><div class="meter"><span style="width:${pct}%"></span></div></div>
    <div class="row rstats">
      <div><div class="v2">${nf(inRange.length)}</div><div class="k small muted">read ${all ? "in all" : "in " + year}${extra.length ? ` · ${nf(inRange.length - inRangeN)} owned, ${nf(inRangeN)} not owned` : ""}</div></div>
      <div><div class="v2">${avg >= 10 ? Math.round(avg) : avg.toFixed(avg > 0 && avg < 0.95 ? 2 : 1)}</div><div class="k small muted">per month${all ? " since 2016" : ""}</div></div>
      ${pages ? `<div><div class="v2">${nf(pages)}</div><div class="k small muted">pages</div></div><div><div class="v2">${nf(Math.round(pages / Math.max(1, months)))}</div><div class="k small muted">pages per month${all ? " since 2016" : ""}</div></div>` : ""}
    </div>
    ${dated.length ? timeBars(per, word + " read", "read", scope) : ""}
    ${pages ? `<div class="small muted">Pages read</div>${timeBars(perPages, "pages read", "", scope)}` : ""}
    ${last.length ? `<div class="small muted">Recently read</div><div class="rlist">${last.map(c => `<button class="ritem" data-open="${esc(c.id)}">${thumb(c)}<span class="rt">${esc(tag(c))}</span><span class="rd muted">${esc(niceDate(c.readDate))}</span></button>`).join("")}</div>` : ""}
    ${next.length ? `<div class="small muted">Up next</div><div class="rlist">${next.map(c => `<div class="ritem">${thumb(c)}<button class="link rt" data-open="${esc(c.id)}">${esc(tag(c))}</button><button type="button" class="ghost tiny" data-readnow="${esc(c.id)}" aria-label="Mark ${esc(tag(c))} read today">✓ Read</button></div>`).join("")}</div>` : ""}
    ${extra.length ? `<p class="small muted" style="margin:0"><button type="button" class="link" data-pick="notowned||${scope}">${nf(extra.length)} read without owning ${extra.length === 1 ? "it" : "them"}</button> (library, e-books …) count in the totals, charts and pages above, not in the progress bar.</p>` : ""}
    <p class="small muted" style="margin:0">${undated ? `<button type="button" class="link" data-pick="readnodate||${scope}">${nf(undated)} marked read without a date</button> count in the progress${all ? " and the All time totals" : ""} but not in the charts. ` : ""}${yearOnly ? `${nf(yearOnly)} read in ${year} without a month count in the total but not in the month bars. ` : ""}Tap a bar to see what you read then.</p></div>`;
}
// ---- Stats for normal books, kept apart from the comics ----
// condition of graded entries; scope "c" comics, "b" books
function conditionCard(list, scope) {
  const graded = list.filter(c => c.grade), word = scope === "b" ? "books" : "comics";
  if (!graded.length) return "";
  const gradeMap = {}; graded.forEach(c => { const g = String(c.grade).split("-")[0]; gradeMap[g] = (gradeMap[g] || 0) + 1; });
  const gradeNames = { 0: "Z0 as new", 1: "Z1 very good", 2: "Z2 good", 3: "Z3 worn", 4: "Z4 poor", 5: "Z5 very poor" };
  return `<div class="card stack"><div class="cardhead"><h3>Condition</h3><span class="muted small">${graded.length} of ${Number(list.length).toLocaleString("de-CH")} graded</span></div>
      <div class="seg-bar" role="img" aria-label="Condition of graded ${word}">${Object.keys(gradeNames).filter(g => gradeMap[g]).map(g => `<span class="g${g}" style="flex:${gradeMap[g]}" title="${gradeNames[g]}: ${gradeMap[g]}"></span>`).join("")}</div>
      <div class="legend2">${Object.keys(gradeNames).filter(g => gradeMap[g]).map(g => `<button type="button" class="legbtn" data-pick="grade|${g}|${scope}"><i class="g${g}"></i>${gradeNames[g]} <b>${gradeMap[g]}</b></button>`).join("")}</div>
      <p class="small muted" style="margin:0">Half grades (Z1-2) count with the better grade. Tap a grade to see those ${word}.</p></div>`;
}
function bookStats(own, wanted, parts) {
  const nf = n => Number(n).toLocaleString("de-CH"), pct = (a, b) => b ? Math.round(a / b * 100) : 0;
  const read = own.filter(c => c.read), pagesRead = read.reduce((a, c) => a + (parseInt(c.pages, 10) || 0), 0);
  const pk = (list, type) => list.map(([n, k]) => [n, k, `${type}|${n}|b`]);
  const authors = pk(tallyOf(own, c => splitPeople(c.author), 10, "authors"), "author"), langs = pk(tallyOf(own, c => [c.lang || "Not set"], 8), "lang");
  const genres = pk(tallyOf(own, c => genresOf(c), 8), "genre"), formats = pk(tallyOf(own, c => [c.format || "Not set"], 8), "fmt");
  // decades of publication
  const dec = {}; own.forEach(c => { const y = yearOf(c.date); if (y > 1400) { const d = Math.floor(y / 10) * 10; dec[d] = (dec[d] || 0) + 1; } });
  const decs = Object.keys(dec).map(Number).sort((a, b) => a - b), dmax = niceMax(Math.max(1, ...Object.values(dec))), bstep = decs.length <= 6 ? 1 : Math.ceil(decs.length / 6);
  const decCard = decs.length ? `<div class="card stack"><div class="cardhead"><h3>When they came out</h3><span class="muted small">books per decade</span></div>
    ${ychart(dmax, `<div class="cols" role="img" aria-label="Books per decade">${decs.map((d, i) => `<button class="col" data-pick="dec|${d}|b" title="${d}s: ${dec[d]} books"><span class="bar book" style="height:${(dec[d] / dmax * 100).toFixed(1)}%"></span><span class="x">${i % bstep ? "" : decs[decs.length - 1] - decs[0] >= 100 ? d : "'" + String(d).slice(2)}</span></button>`).join("")}</div>`)}
    <p class="small muted" style="margin:0">${decs[0]}s to ${decs[decs.length - 1]}s. Tap a bar to see those books.</p></div>` : "";
  // book series: how many volumes you have of the volumes there are
  const sers = {}; own.forEach(c => { if (c.seriesName) (sers[c.seriesName] = sers[c.seriesName] || new Set()).add(String(c.issue || "")); });
  const serRows = Object.keys(sers).map(n => { const tot = +(S.bookSizes || {})[n] || 0, have = [...sers[n]].filter(v => /^\d+$/.test(v) && (!tot || +v <= tot)).length; return { n, have, tot }; }).filter(x => x.tot).sort((a, b) => (b.have / b.tot) - (a.have / a.tot) || a.n.localeCompare(b.n, "de"));
  const unsized = Object.keys(sers).length - serRows.length;
  const pubs = pk(tallyOf(own, c => [c.publisher || "Not set"], 8), "pub");
  const collectCard = `<div class="card stack"><div class="cardhead"><h3>What you collect</h3><span class="muted small">by publisher</span></div>${pickBars(pubs, "book")}</div>`;
  const close = serRows.filter(x => x.have < x.tot).sort((a, b) => (a.tot - a.have) - (b.tot - b.have) || b.have - a.have).slice(0, 6);
  const closeCard = close.length ? `<div class="card stack"><div class="cardhead"><h3>Closest to complete</h3><span class="muted small">fewest missing</span></div>
    <div class="list">${close.map(x => { const w = wanted.filter(c => c.seriesName === x.n).length;
      return `<button class="folder" data-bgap="${esc(x.n)}"><div style="min-width:0"><div class="t">${esc(x.n)}</div><div class="s">${nf(x.have)} of ${nf(x.tot)} · ${w ? nf(w) + " on wishlist" : "none on wishlist yet"}</div></div><span class="count wanted-count">${nf(x.tot - x.have)}</span><span class="chev" aria-hidden="true">›</span></button>`; }).join("")}</div>
    <p class="small muted" style="margin:0">The number is how many volumes are missing. Tap a series for its gap grid.</p></div>` : "";
  const condCard = conditionCard(own, "b");
  const serCard = Object.keys(sers).length ? `<div class="card stack"><div class="cardhead"><h3>Book series</h3><span class="muted small">${Object.keys(sers).length} series</span></div>
    ${serRows.length ? `<div class="hbars">${serRows.map(x => `<button class="hbar" data-bgap="${esc(x.n)}" title="${esc(x.n)}: ${x.have} of ${x.tot}"><span class="lab">${esc(x.n)}</span><span class="track"><span class="fill book" style="width:${Math.max(1, Math.min(100, x.have / x.tot * 100)).toFixed(1)}%"></span></span><span class="n">${x.have}/${x.tot}</span></button>`).join("")}</div>` : ""}
    <p class="small muted" style="margin:0">Tap a series for its gap grid.${unsized ? ` ${unsized} ${unsized === 1 ? "series has" : "series have"} no number of volumes yet: set it in Gaps under “Volumes in this series”.` : ""}</p></div>` : "";
  if (parts) return { serCard, closeCard, collectCard, decCard, condCard, authorsCard: own.length ? `<div class="card stack"><div class="cardhead"><h3>Top authors ${sortBtn("authors")}</h3><span class="muted small">books</span></div>${authors.length ? pickBars(authors, "book") : '<p class="muted small" style="margin:0">Add authors to your books to see them here.</p>'}</div>` : "" };
  return `<h2 class="sectionhead">Books</h2>
    <div class="hero card">
      <div class="hero-main"><div class="v book">${nf(own.length)}</div><div class="k">${own.length === 1 ? "book" : "books"} you own</div><div class="small muted">novels, non-fiction and other books that aren't comics</div></div>
      <div class="hero-side">
        <div><div class="v2">${nf(wanted.length)}</div><div class="k">on wishlist</div></div>
        <div><div class="v2">${nf(Object.keys(sers).length)}</div><div class="k">series</div></div>
        <div><div class="v2">${nf(new Set(own.map(c => c.author).filter(Boolean)).size)}</div><div class="k">${new Set(own.map(c => c.author).filter(Boolean)).size === 1 ? "author" : "authors"}</div></div>
        <div><div class="v2">${pct(read.length, own.length)} %</div><div class="k">read · ${nf(own.length - read.length)} to go</div><div class="meter"><span style="width:${pct(read.length, own.length)}%"></span></div></div>
        <div><div class="v2">${nf(pagesRead)}</div><div class="k">pages read</div></div>
      </div>
    </div>
    ${readingCard(own, "books")}
    ${ratedCard(own, "books")}
    ${own.length ? `<div class="two">
      <div class="card stack"><div class="cardhead"><h3>Top authors ${sortBtn("authors")}</h3><span class="muted small">books</span></div>${authors.length ? pickBars(authors, "book") : '<p class="muted small" style="margin:0">Add authors to your books to see them here.</p>'}</div>
      <div class="card stack"><div class="cardhead"><h3>Languages</h3><span class="muted small">books</span></div>${pickBars(langs, "book")}
        ${genres.length ? `<div class="cardhead" style="margin-top:8px"><h3>Genres</h3><span class="muted small">books</span></div>${pickBars(genres, "book")}` : ""}</div>
    </div>
    <div class="two">${collectCard}${decCard}</div>
    <div class="two">${serCard}${closeCard}</div>
    <div class="two"><div class="card stack"><div class="cardhead"><h3>Formats</h3><span class="muted small">books</span></div>${pickBars(formats, "book")}</div>${condCard}</div>
    <p class="small muted">Tap any bar to see those books.</p>` : ""}`;
}
