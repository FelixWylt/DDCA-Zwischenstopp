// Cover link check (2026-12-11): GET every link in cover-input.json, print status, type and size (one JSON per line).
import fs from "fs";
const urls = JSON.parse(fs.readFileSync("cover-input.json", "utf8"));
const H = { "User-Agent": "Mozilla/5.0 (Linux; Android 14) AppleWebKit/537.36 Chrome/131 Mobile Safari/537.36", "Accept": "image/avif,image/webp,image/*,*/*;q=0.8" };
const sleep = ms => new Promise(r => setTimeout(r, ms));
async function one(u) {
  for (let t = 0; t < 2; t++) {
    try { const r = await fetch(u, { headers: H, redirect: "follow", signal: AbortSignal.timeout(20000) });
      const b = Buffer.from(await r.arrayBuffer());
      const res = { u, s: r.status, t: r.headers.get("content-type") || "", n: b.length, f: r.url !== u ? r.url : undefined };
      if (r.status >= 500 || r.status === 429) { await sleep(3000); if (t === 0) continue; } return res;
    } catch (e) { if (t === 1) return { u, s: 0, e: String(e.name || e) }; await sleep(3000); }
  }
}
let i = 0; const out = [];
async function worker() { while (i < urls.length) { const u = urls[i++]; out.push(await one(u)); await sleep(150); } }
await Promise.all(Array.from({ length: 6 }, worker));
out.forEach(x => console.log(JSON.stringify(x)));
console.log("done " + out.length);
