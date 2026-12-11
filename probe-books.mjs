// Cover search (2026-12-11), run 1: book covers by ISBN from 3 sources; Seriekatalogen page structure.
import fs from "fs";
const inp = JSON.parse(fs.readFileSync("cover-input.json", "utf8"));
const UA = { "User-Agent": "Mozilla/5.0 (Linux; Android 14) AppleWebKit/537.36 Chrome/131 Mobile Safari/537.36" };
const sleep = ms => new Promise(r => setTimeout(r, ms));
async function img(u, ref) { try { const r = await fetch(u, { headers: Object.assign({ Accept: "image/*,*/*;q=0.5" }, UA, ref ? { Referer: ref } : {}), signal: AbortSignal.timeout(20000) }); const b = Buffer.from(await r.arrayBuffer()); return { s: r.status, ty: r.headers.get("content-type") || "", n: b.length, f: r.url }; } catch (e) { return { s: 0, e: String(e.name) }; } }
async function page(u) { try { const r = await fetch(u, { headers: UA, signal: AbortSignal.timeout(20000) }); return { s: r.status, h: await r.text() }; } catch (e) { return { s: 0, h: "" }; } }
function to10(i) { if (!/^978\d{10}$/.test(i)) return ""; const b = i.slice(3, 12); let s = 0; for (let k = 0; k < 9; k++) s += (10 - k) * +b[k]; const c = (11 - s % 11) % 11; return b + (c === 10 ? "X" : c); }
const found = { books: [], sk: {} };
for (const b of inp.books) {
  const i = b.isbn, t = to10(i), res = { id: b.id, isbn: i };
  const srcs = { libris: "https://xinfo.libris.kb.se/xinfo/getxinfo?identifier=/PICTURE/bokrondellen/isbn/" + i + "/" + i + ".jpg/orginal",
    dnb: "https://portal.dnb.de/opac/mvb/cover?isbn=" + i, amazon: t ? "https://images-na.ssl-images-amazon.com/images/P/" + t + ".01.LZZZZZZZ.jpg" : "" };
  for (const [k, u] of Object.entries(srcs)) { if (!u) continue; if (k === "libris" && !i.startsWith("97891")) continue; if (k === "dnb" && !/^9783/.test(i)) continue; res[k] = Object.assign({ u }, await img(u)); await sleep(300); }
  found.books.push(res); console.log(JSON.stringify(res));
}
// Seriekatalogen: sitemap, a covers page and an issue page
const sm = await page("https://www.seriekatalogen.se/sitemap.xml"); console.log("SITEMAP", sm.s, sm.h.length, sm.h.slice(0, 600));
const slugs = [...new Set([...sm.h.matchAll(/\/magazine\/([a-z0-9-]+)/g)].map(m => m[1]))]; found.sk.slugs = slugs; console.log("SLUGS", slugs.length, slugs.filter(s => /91|spind|herman|lucky|spirou|asterix|mutant|x-en|spider|winnetou|scooby|tintin|blixt|bamse|kalle-anka-c/.test(s)).join(" "));
const cp = await page("https://www.seriekatalogen.se/magazine/bamse-varldens-starkaste-bjorn/covers"); console.log("COVERS", cp.s, cp.h.length);
const imgs = [...cp.h.matchAll(/<img[^>]+>/g)].slice(0, 8).map(m => m[0]); console.log(imgs.join("\n"));
const i1 = cp.h.indexOf("1976 #10"); console.log("AROUND", cp.h.slice(Math.max(0, i1 - 900), i1 + 200));
const ip = await page("https://www.seriekatalogen.se/magazine/bamse-varldens-starkaste-bjorn/issue/04d4f511-9e09-44a8-99d5-210562a4731c"); console.log("ISSUE", ip.s, [...ip.h.matchAll(/(og:image[^>]+>|<img[^>]+>)/g)].slice(0, 6).map(m => m[0]).join("\n"));
const any = (cp.h.match(/https:\/\/images\.seriekatalogen\.se\/[^"' )]+/g) || [])[1]; if (any) console.log("HOTLINK", any, JSON.stringify(await img(any, "https://felixwylt.github.io/")));
fs.writeFileSync("covers-found.json", JSON.stringify(found));
console.log("done");
