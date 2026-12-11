// Cover search (2026-12-11), run 2: Seriekatalogen cover lists for the user's Swedish series; spot-check pictures.
import fs from "fs";
const UA = { "User-Agent": "Mozilla/5.0 (Linux; Android 14) AppleWebKit/537.36 Chrome/131 Mobile Safari/537.36" };
const sleep = ms => new Promise(r => setTimeout(r, ms));
async function page(u) { try { const r = await fetch(u, { headers: UA, signal: AbortSignal.timeout(30000) }); return { s: r.status, h: await r.text() }; } catch (e) { return { s: 0, h: "" }; } }
const CAND = { "x-91-an-swedish": ["91-an", "91an", "91-karlsson"], "x-spindelmannen-swedish": ["spindelmannen"], "x-herman-hedning-swedish": ["herman-hedning"],
  "x-herman-hedning-co": ["herman-hedning-co", "herman-hedning-and-co", "herman-hedning-och-co"], "x-herman-hedning-samlade-serier-swedish": ["herman-hedning-samlade-serier"],
  "x-lucky-lukes-aventyr": ["lucky-lukes-aventyr", "lucky-luke"], "x-spirous-aventyr": ["spirous-aventyr", "spirou"], "x-asterix-swedish": ["asterix", "asterix-aventyr"],
  "x-marvel-mutanter-swedish": ["marvel-mutanter"], "x-x-en-swedish": ["x-en"], "x-x-men-swedish": ["x-men"], "x-spider-man-swedish": ["spider-man"], "x-winnetou-swedish": ["winnetou"],
  "x-scooby-doo-swedish": ["scooby-doo"], "x-scooby-doo-stort-presentalbum": ["scooby-doo-stort-presentalbum"], "x-tintin-swedish": ["tintin", "tintins-aventyr"],
  "x-blixt-gordon": ["blixt-gordon"], "x-bamse-varldens-starkaste-bjorn": ["bamse-varldens-starkaste-bjorn"], "se-KA": ["kalle-anka-co", "kalle-anka-c-o", "kalle-anka"] };
const out = { sk: {}, search: {} };
for (const q of ["91:an", "Herman Hedning", "Spirou", "Lucky Luke", "Asterix", "Tintin", "Scooby", "Marvel mutanter", "Kalle Anka"]) {
  for (const u of ["https://www.seriekatalogen.se/search?q=" + encodeURIComponent(q), "https://www.seriekatalogen.se/sok?q=" + encodeURIComponent(q)]) {
    const p = await page(u); const sl = [...new Set([...p.h.matchAll(/\/magazine\/([a-z0-9-]+)/g)].map(m => m[1]))]; if (sl.length) { out.search[q] = sl; break; } await sleep(400); }
}
console.log("SEARCH " + JSON.stringify(out.search));
for (const [sid, list] of Object.entries(CAND)) {
  const tried = new Set(list.concat(Object.values(out.search).flat().filter(s => list.some(c => s.startsWith(c.split("-")[0])))));
  for (const slug of tried) {
    const p = await page("https://www.seriekatalogen.se/magazine/" + slug + "/covers"); await sleep(500);
    if (p.s !== 200) continue;
    const title = ((p.h.match(/<title>([^<]*)<\/title>/) || [])[1] || "");
    const covers = [...p.h.matchAll(/<img alt="Framsida på ([^"]*)"[^>]*src="(https:\/\/images\.seriekatalogen\.se\/[^"]+)"/g)].map(m => [m[1], m[2]]);
    (out.sk[sid] = out.sk[sid] || []).push({ slug, title, n: covers.length, covers });
    console.log(sid, slug, p.s, title, covers.length, JSON.stringify(covers.slice(0, 2)));
  }
}
fs.writeFileSync("covers-found.json", JSON.stringify(out));
// spot-check pictures (saved for looking at)
const spot = JSON.parse(fs.readFileSync("spot.json", "utf8"));
for (let k = 0; k < spot.length; k++) { try { const r = await fetch(spot[k].u, { headers: UA }); fs.writeFileSync("probe-result-spot" + k + ".jpg", Buffer.from(await r.arrayBuffer())); } catch (e) {} }
console.log("done");
