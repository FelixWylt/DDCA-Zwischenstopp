// Cover source test (2026-12-11): Google Books by ISBN for entries without a working cover.
import fs from "fs";
const items = JSON.parse(fs.readFileSync("cover-input.json", "utf8"));
const sleep = ms => new Promise(r => setTimeout(r, ms));
for (const it of items) {
  const res = { t: it.t, isbn: it.isbn };
  try {
    const j = await (await fetch("https://www.googleapis.com/books/v1/volumes?q=isbn:" + it.isbn, { signal: AbortSignal.timeout(20000) })).json();
    const v = (j.items || [])[0]; res.found = !!v; const il = v && v.volumeInfo.imageLinks;
    if (il) { const u = (il.thumbnail || il.smallThumbnail).replace("http:", "https:"); res.u = u;
      const r = await fetch(u, { signal: AbortSignal.timeout(20000) }); const b = Buffer.from(await r.arrayBuffer()); res.s = r.status; res.n = b.length; res.ty = r.headers.get("content-type"); }
  } catch (e) { res.e = String(e); }
  console.log(JSON.stringify(res)); await sleep(800);
}
console.log("done");
