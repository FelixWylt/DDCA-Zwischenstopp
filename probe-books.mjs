// Cover search (2026-12-11), run 4: rest of 91:an's cover list; check that every chosen Seriekatalogen picture loads from the app's site.
import fs from "fs";
const UA = { "User-Agent": "Mozilla/5.0 (Linux; Android 14) AppleWebKit/537.36 Chrome/131 Mobile Safari/537.36" };
const sleep = ms => new Promise(r => setTimeout(r, ms));
async function page(u) { try { const r = await fetch(u, { headers: UA, signal: AbortSignal.timeout(30000) }); return { s: r.status, h: await r.text() }; } catch (e) { return { s: 0, h: "" }; } }
const grab = h => [...h.matchAll(/<img alt="Framsida på ([^"]*)"[^>]*src="(https:\/\/images\.seriekatalogen\.se\/[^"]+)"/g)].map(m => [m[1], m[2]]);
const sk = JSON.parse(fs.readFileSync("sk3.json", "utf8"));
for (let p = 9; p <= 40; p++) { const r = await page("https://www.seriekatalogen.se/magazine/91-an/covers?page=" + p); await sleep(350); const L = grab(r.h); const any = /Framsida på|Ingen bild/.test(r.h); console.log("91-an page", p, r.s, L.length, any); if (!any) break; sk["91-an"].push(...L); }
fs.writeFileSync("covers-found.json", JSON.stringify(sk));
const ch = JSON.parse(fs.readFileSync("sk-chosen.json", "utf8"));
for (const [id, x] of Object.entries(ch)) { try { const r = await fetch(x.u, { headers: Object.assign({ Referer: "https://felixwylt.github.io/" }, UA) }); const b = Buffer.from(await r.arrayBuffer()); console.log(JSON.stringify({ id, s: r.status, ty: r.headers.get("content-type"), n: b.length })); } catch (e) { console.log(JSON.stringify({ id, s: 0 })); } await sleep(200); }
console.log("done");
