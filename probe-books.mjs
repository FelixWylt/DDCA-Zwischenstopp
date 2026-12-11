// Cover search (2026-12-11), run 3: Seriekatalogen cover lists with paging / years.
import fs from "fs";
const UA = { "User-Agent": "Mozilla/5.0 (Linux; Android 14) AppleWebKit/537.36 Chrome/131 Mobile Safari/537.36" };
const sleep = ms => new Promise(r => setTimeout(r, ms));
async function page(u) { try { const r = await fetch(u, { headers: UA, signal: AbortSignal.timeout(30000) }); return { s: r.status, h: await r.text() }; } catch (e) { return { s: 0, h: "" }; } }
const grab = h => [...h.matchAll(/<img alt="Framsida på ([^"]*)"[^>]*src="(https:\/\/images\.seriekatalogen\.se\/[^"]+)"/g)].map(m => [m[1], m[2]]);
const NEED = { "spindelmannen": [1987, 1988], "herman-hedning": [1998, 1999, 2000, 2009, 2010], "91-an": [1956, 1978, 1979, 1998], "lucky-lukes-aventyr": [], "spirous-aventyr": [], "asterix": [],
  "marvel-mutanter": [1989, 1990], "x-men": [1990], "spider-man": [2004], "scooby-doo": [1979], "bamse-varldens-starkaste-bjorn": [1976], "herman-hedning-och-co": [] };
const out = {};
const base = await page("https://www.seriekatalogen.se/magazine/spindelmannen/covers");
const hrefs = [...new Set([...base.h.matchAll(/href="([^"]*(?:covers|page|year|ar=)[^"]*)"/g)].map(m => m[1]))];
console.log("HREFS", hrefs.slice(0, 40).join(" "));
const qs = [...new Set([...base.h.matchAll(/[?&](\w+)=/g)].map(m => m[1]))]; console.log("PARAMS", qs.join(" "));
const yrs = [...new Set([...base.h.matchAll(/\b(19[5-9]\d|20[0-2]\d)\b/g)].map(m => m[1]))]; console.log("YEARS IN PAGE", yrs.join(" "));
for (const [slug, years] of Object.entries(NEED)) {
  const all = new Map(); const add = (L, tag) => { let n = 0; L.forEach(([a, s]) => { if (!all.has(a + "|" + s)) { all.set(a + "|" + s, [a, s]); n++; } }); return n; };
  const b = await page("https://www.seriekatalogen.se/magazine/" + slug + "/covers"); add(grab(b.h));
  const tries = [];
  for (let p = 2; p <= 8; p++) tries.push("?page=" + p);
  years.forEach(y => tries.push("?year=" + y, "/" + y, "?ar=" + y));
  for (const t of tries) { const p = await page("https://www.seriekatalogen.se/magazine/" + slug + "/covers" + t); await sleep(350); const n = p.s === 200 ? add(grab(p.h)) : 0; console.log(slug, t, p.s, "new", n); }
  out[slug] = [...all.values()];
  console.log(slug, "TOTAL", out[slug].length);
}
fs.writeFileSync("covers-found.json", JSON.stringify(out));
console.log("done");
