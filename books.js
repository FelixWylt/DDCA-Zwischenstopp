// Book lookups for Dagobert Ducks Archiv: ISBN and title/author search in free library databases.
// Deutsche Nationalbibliothek, LIBRIS (Swedish national library), Open Library and Google Books all allow
// requests straight from the browser. Each is asked in parallel; the answers are merged field by field.
(function (root) {
  "use strict";

  const LANG = { ger: "German", deu: "German", de: "German", swe: "Swedish", sv: "Swedish", ita: "Italian", it: "Italian",
    eng: "English", en: "English", fre: "French", fra: "French", fr: "French", nor: "Norwegian", nob: "Norwegian", no: "Norwegian", nb: "Norwegian",
    dan: "Danish", da: "Danish", dut: "Dutch", nld: "Dutch", nl: "Dutch", spa: "Spanish", es: "Spanish",
    jpn: "Japanese", ja: "Japanese", fin: "Finnish", fi: "Finnish", pol: "Polish", pl: "Polish", rus: "Russian", ru: "Russian", cze: "Czech", ces: "Czech", hun: "Hungarian",
    gre: "Greek", ell: "Greek", grc: "Ancient Greek", lat: "Latin", ice: "Icelandic", isl: "Icelandic", non: "Old Norse", gmh: "Middle High German", goh: "Old High German", enm: "Middle English", ang: "Old English",
    chi: "Chinese", zho: "Chinese", kor: "Korean", por: "Portuguese", pt: "Portuguese", tur: "Turkish", heb: "Hebrew", ara: "Arabic", per: "Persian", fas: "Persian" };
  const langName = code => LANG[String(code || "").toLowerCase()] || "";

  // ---- ISBN ----
  function clean(isbn) { return String(isbn || "").toUpperCase().replace(/[^0-9X]/g, ""); }
  function valid13(s) { if (!/^\d{13}$/.test(s)) return false; let t = 0; for (let i = 0; i < 12; i++) t += +s[i] * (i % 2 ? 3 : 1); return (10 - t % 10) % 10 === +s[12]; }
  function valid10(s) { if (!/^\d{9}[\dX]$/.test(s)) return false; let t = 0; for (let i = 0; i < 10; i++) t += (s[i] === "X" ? 10 : +s[i]) * (10 - i); return t % 11 === 0; }
  function to13(s) { const b = "978" + s.slice(0, 9); let t = 0; for (let i = 0; i < 12; i++) t += +b[i] * (i % 2 ? 3 : 1); return b + ((10 - t % 10) % 10); }
  // returns the ISBN-13, or "" if it isn't a valid ISBN
  // old numbers: an ISBN-10 (1970–2006) becomes its ISBN-13; a 9-digit SBN (British and American books 1966–1974) is an ISBN-10 without its leading 0;
  // a phone's number keyboard has no X, so an ISBN-10 typed without its final X is completed too
  function normalize(isbn) {
    const s = clean(isbn); if (valid13(s) && /^97[89]/.test(s)) return s; if (valid10(s)) return to13(s);
    if (/^\d{9}$/.test(s)) { if (valid10("0" + s)) return to13("0" + s); if (valid10(s + "X")) return to13(s + "X"); }
    return "";
  }
  // the ISBN-10 form of a 978 ISBN-13: older books are often catalogued only under it
  function to10(s13) {
    if (!/^978\d{10}$/.test(s13)) return ""; const b = s13.slice(3, 12); let t = 0;
    for (let i = 0; i < 9; i++) t += +b[i] * (10 - i); const c = (11 - t % 11) % 11; return b + (c === 10 ? "X" : c);
  }
  function hyphenless(isbn) { return clean(isbn); }
  // a subtitle that only describes the book ("Schauspiel", "A Legend novel", "Norton critical editions, 2nd edition",
  // "Buch mit Vokabelbeilage") isn't part of the title; a real subtitle ("oder Hin und zurück") is kept
  const DESCRIBES = /\b(novel|novels|roman|romane|romanzo|erzählung|erzählungen|novelle|novellen|geschichten|stories|schauspiel|drama|tragödie|trauerspiel|komödie|lustspiel|gedichte|poems|play|plays|edition|editions|ausgabe|auflage|beilage|vokabel\w*|annotated|annotiert|critical|kommentiert|materialien|textausgabe|lektüre|unabridged|thriller|krimi|kriminalroman|jugendbuch|kinderbuch|bilderbuch|sachbuch|bestseller|reclam|book \d+|band \d+|volume \d+|teil \d+)\b/i;
  function titleWith(title, sub) {
    let t = tidy(title), s = tidy(sub);
    // the subtitle is sometimes inside the title: "Prodigy: a Legend novel", "Wilhelm Tell - Schauspiel"
    if (!s) { const m = /^(.{2,}?)\s*(?::|\s[-–]\s)\s*([^:–]+)$/.exec(t); if (m && DESCRIBES.test(m[2])) { t = m[1]; s = m[2]; } }
    return { title: s && !DESCRIBES.test(s) ? t + " – " + s : t, sub: s };
  }
  // Italian ISBNs (978-88, 979-12): the Italian union catalogue (SBN) can't be asked by apps, but it can be opened in the browser.
  // SBN files a book under the number printed on it (10 digits before 2007, 13 after), so the link asks for both forms
  function isItalian(isbn) { return /^97(888|912)/.test(normalize(isbn)); }
  function sbnUrl(isbn) {
    const s = normalize(isbn) || clean(isbn); if (!s) return "";
    return "https://opac.sbn.it/risultati-ricerca-avanzata?item:7:ISBN::@or@=" + encodeURIComponent([s, to10(s)].filter(Boolean).join(" "));
  }

  // ---- helpers ----
  function withTimeout(p, ms) { return Promise.race([p, new Promise((_, rej) => setTimeout(() => rej(new Error("timeout")), ms))]); }
  // a database that didn't answer (timeout, no connection) is skipped for 10 minutes, so the others don't wait 9 seconds for it each time
  const downUntil = {}, hostOf = u => { try { return new URL(u).host; } catch (e) { return ""; } };
  async function fetchOk(url) {
    const h = hostOf(url);
    if (downUntil[h] && Date.now() < downUntil[h]) throw new Error("skipped: " + h + " didn't answer a moment ago");
    try { return await withTimeout(fetch(url), 9000); }
    catch (e) { if (navigator.onLine !== false) downUntil[h] = Date.now() + 600000; throw e; }
  }
  async function getJson(url) { const r = await fetchOk(url); if (!r.ok) throw new Error("HTTP " + r.status); return r.json(); }
  async function getText(url) { const r = await fetchOk(url); if (!r.ok) throw new Error("HTTP " + r.status); return r.text(); }
  const tidy = s => String(s || "").replace(/[\u0098\u009c]/g, "").replace(/\s+/g, " ").replace(/\s*[\/:;,=]\s*$/, "").replace(/\s+\.$/, "").trim();
  // "Lindgren, Astrid, 1907-2002" -> "Astrid Lindgren"
  function personName(s) {
    const t = tidy(String(s || "").replace(/,?\s*\d{4}-(\d{4})?\.?$/, ""));
    const m = /^([^,]+),\s*(.+)$/.exec(t); return m ? m[2] + " " + m[1] : t;
  }
  const year = s => ((/(1[5-9]|20)\d{2}/.exec(String(s || "")) || [])[0]) || "";

  // binding, from the words libraries add to the ISBN ("inb.", "hft.", "Gb.", "kart.", "Festeinband") or Open Library's physical_format
  function bindingOf(text, swedish) {
    const t = " " + String(text || "").toLowerCase() + " ";
    if (/ljudbok|ljudböcker|audio|hörbuch|\bmp3\b|\bcd\b|daisy/.test(t)) return "Audiobook";
    if (/e-bok|e-böcker|ebook|e-book|epub|\bpdf\b|kindle|online/.test(t)) return "E-book";
    if (/box|schuber|kassett|\bset\b/.test(t)) return "Box set";
    if (/\b(inb|inbunden|danskt band|kartonnage|gb|geb|gebunden|festeinband|pappband|hardcover|hardback|hard cover|library binding|board book|pp)\b/.test(t)) return "Hardcover";
    if (/\bkart/.test(t)) return swedish ? "Hardcover" : "Softcover";   // Swedish kartonnage has board covers; German "kartoniert" is a soft cover
    if (/\b(pocket|storpocket|taschenbuch|tb|paperback|mass market|pb)\b/.test(t)) return "Paperback";
    if (/\b(hft|häftad|flexband|broschur|broschiert|klappenbroschur|softcover|soft cover|trade paperback)\b/.test(t)) return "Softcover";
    return "";
  }
  const NOT_SERIES = /\b(werk|werke|werkausgabe|ausgabe|gesammelte|sämtliche|classics|klassiker|bibliothek|bibliothèque|library|taschenbuch|taschenbücher|erläuterungen|lektüre|lektürehilfe|edition|reihe|collection|meisterwerke|bücherei|samlade|verk)\b|^(dtv|rororo|detebe|fischer|btb|suhrkamp|insel|reclam|goldmann|heyne|diogenes)\b/i;
  // da-v266: publisher lines and brands the libraries give as a series (the user removed them)
  const NOT_SERIES_NAME = /^(lättläst|penguin clothbound classics|penguin clothband classics|puffin books?|sammlung tusculum|dark horse books|gothic fantasy|fakta för nyfikna|n\/l|dungeons (&|and) dragons)$/i;
  // numbered publisher series that collectors gather by number
  const COLLECTED = /^insel[- ]bücherei\b|^insel[- ]taschenbuch\b/i;
  function storySeries(fields, sub) {
    const authorWorks = new Set(fields("800").map(f => tidy(sub(f, "t")[0]).toLowerCase()).filter(Boolean));
    // one volume of a work in several volumes: "Uhlands Werke, Bd. 1" -> series Uhlands Werke, volume 1
    const t245 = fields("245")[0], part = t245 ? tidy(sub(t245, "n")[0]) : "", partNo = (/(\d+)/.exec(part) || [])[1];
    const books = fields("490").concat(fields("830"));
    if (partNo && !books.some(f => COLLECTED.test(tidy(sub(f, "a")[0]).normalize("NFC")))) return { series: tidy(sub(t245, "a")[0]).replace(/^\[([^\]]+)\]\s*/, "$1 "), volume: partNo };
    for (const f of books) {
      const name = tidy(sub(f, "a")[0]).replace(/(\S)[\s-]+(serie|serien|series)$/i, "$1"), vol = tidy(sub(f, "v")[0]), n = +String(vol).replace(/[^\d.]/g, "");
      if (name && COLLECTED.test(name.normalize("NFC"))) return { series: name.replace(/\s*;.*$/, ""), volume: vol.replace(/^\D+/, "") };
      if (!name || authorWorks.has(name.toLowerCase()) || NOT_SERIES.test(name.normalize("NFC")) || NOT_SERIES_NAME.test(name.normalize("NFC").trim()) || n > 200) continue;
      return { series: name, volume: vol };
    }
    return null;
  }
  // DNB subject groups (Sachgruppen) that say something about the genre
  const SDNB = { B: "Fiction", K: "Kinder- und Jugendliteratur", "741.5": "Comics", "830": "Fiction", "833": "Fiction", "823": "Fiction", "839": "Fiction", "S": "" };
  // ---- Deutsche Nationalbibliothek (MARC 21 over SRU) ----
  function parseMarc(xml) {
    const doc = new DOMParser().parseFromString(xml, "text/xml");
    const recs = [...doc.getElementsByTagNameNS("*", "record")].filter(r => (r.getAttribute("type") || "Bibliographic") === "Bibliographic" && [...r.children].some(x => x.localName === "datafield"));
    return recs.map(rec => {
      const fields = tag => [...rec.getElementsByTagNameNS("*", "datafield")].filter(f => f.getAttribute("tag") === tag);
      const sub = (f, code) => f ? [...f.getElementsByTagNameNS("*", "subfield")].filter(s => s.getAttribute("code") === code).map(s => s.textContent) : [];
      const first = (tag, code) => { for (const f of fields(tag)) { const v = sub(f, code)[0]; if (v) return v; } return ""; };
      const authors = fields("100").map(f => personName(sub(f, "a")[0]));
      const others = fields("700").filter(f => !sub(f, "t").length);
      // translators: written out ("Übersetzer"), abbreviated ("Übers.", "Übertr.", "Hrsg. und übers.") or as the code trl
      const isTrl = f => /übers|ubers|übertr|bersetz|översätt|translat|\btrl\b/i.test(sub(f, "e").concat(sub(f, "4")).join(" "));
      let translator = others.filter(isTrl).map(f => personName(sub(f, "a")[0])).join(", ");
      // older records only name the translator in the title line: "… / Ovid. Hrsg. und übers. von Niklas Holzberg"
      if (!translator) { const c = sub(fields("245")[0], "c").join(" "); const m = /(?:übers(?:etzt|\.)?|übertr(?:agen|\.)?|deutsch)\s+(?:und\s+\w+\.?\s+)?von\s+([^;.\]]+?)(?:\s*[;.\]]|$)/i.exec(c); if (m) translator = tidy(m[1]); }
      // an anonymous work (Nibelungenlied, Edda, Beowulf) is catalogued under its title (130), not under an author: its editors aren't its authors
      if (!authors.length && !fields("110").length && fields("130").length) authors.push("Anonymous");
      // a translated classic can be catalogued under its work ("Ovidius Naso, Publius / Metamorphoses" in 700 with $t): that person is the author, not the editor
      if (!authors.length) fields("700").filter(f => sub(f, "t").length && sub(f, "a").length).slice(0, 1).forEach(f => authors.push(personName(sub(f, "a")[0])));
      let weakAuthors = false;   // only an editor found: another database's author wins (see merge)
      if (!authors.length) weakAuthors = true;
      if (!authors.length) others.filter(f => /(Verfasser|Hrsg|Herausgeber)/i.test(sub(f, "e").join(" "))).forEach(f => authors.push(personName(sub(f, "a")[0])));
      const t245 = fields("245")[0];
      const { title, sub: subtitle } = titleWith(tidy(sub(t245, "a")[0]).replace(/\s*[:\/;=]$/, ""), tidy(sub(t245, "b")[0]).replace(/\s*[:\/;=]$/, ""));
      const orig = fields("700").map(f => sub(f, "t")[0]).filter(Boolean)[0] || fields("240").map(f => sub(f, "a")[0])[0] || "";
      const extent = first("300", "a");
      const pages = (/(\d+)\s*(?:s\.|s\b|seiten|sidor|p\.|pages?\b)/i.exec(extent) || (/tim|min|vol|band|cd|mp3|punktskrift/i.test(extent) ? null : /^\s*\[?(\d+)\]?\s*$/.exec(extent)) || [])[1] || "";
      const isbn = fields("020").map(f => clean(sub(f, "a")[0])).find(x => x.length === 13) || fields("020").map(f => clean(sub(f, "a")[0]))[0] || "";
      const langs = fields("041").flatMap(f => sub(f, "a")).map(langName).filter(Boolean);
      const lang = langs.length > 1 ? (langs.find(l => l !== "German" && l !== "Swedish") || langs[0]) : langs[0] || "";
      // 041 $h: the language the work was first written in (a translation names it), for the country the work comes from
      const origLang = fields("041").flatMap(f => sub(f, "h")).map(langName).filter(Boolean).find(l => l !== lang) || "";
      const binding = bindingOf(fields("020").map(f => sub(f, "q").concat(sub(f, "c")).join(" ")).join(" ") + " " + fields("655").map(f => sub(f, "a")[0]).join(" "), lang === "Swedish");
      return {
        title, subtitle, authors: authors.filter(Boolean), weakAuthors, translator, originalTitle: tidy(orig), format: binding,
        publisher: tidy(first("264", "b") || first("260", "b")), year: year(first("264", "c") || first("260", "c")),
        pages, lang, origLang,
        // a publisher's paperback number (dtv 21412, rororo 23315), an author's collected works ("Das dramatische Werk", Werkausgabe)
        // or a publisher's line ("Modern classics", "Königs Erläuterungen") isn't a book series
        ...(storySeries(fields, sub) || {}),
        rawSeries: tidy(first("490", "a") || first("830", "a")), rawVolume: tidy(first("490", "v") || first("830", "v")),
        genre: fields("655").map(f => sub(f, "a")[0]).filter(Boolean)
          .concat(oneGenre(fields("650").map(f => sub(f, "a")[0]).filter(Boolean).join(", "), true))
          .concat(fields("084").filter(f => sub(f, "2")[0] === "sdnb").map(f => SDNB[sub(f, "a")[0]] || ""))
          .concat(fields("082").filter(f => /sdnb/.test(sub(f, "2")[0] || "")).flatMap(f => sub(f, "a")).filter(a => a === "B" || a === "K").map(a => SDNB[a])).filter(Boolean).join(", "), isbn
      };
    });
  }
  async function dnb(query, max) {
    const url = "https://services.dnb.de/sru/dnb?version=1.1&operation=searchRetrieve&recordSchema=MARC21-xml&maximumRecords=" + (max || 1) + "&query=" + encodeURIComponent(query);
    return parseMarc(await getText(url));
  }

  // ---- LIBRIS (Swedish national library) ----
  function fromLibris(x) {
    const pub = [].concat(x.publisher || []);
    const p = pub.map(s => (/:\s*(.+)$/.exec(s) || [])[1]).filter(Boolean)[0] || (pub.length > 1 ? pub[1] : "");
    const tt = titleWith(x.title);
    return { title: tt.title, subtitle: tt.sub, authors: [].concat(x.creator || []).map(personName), publisher: tidy(p), year: year(x.date), lang: langName(x.language), genre: [].concat(x.subject || [], x.genre || []).filter(v => typeof v === "string").join(", "), isbn: clean([].concat(x.isbn || [])[0]) };
  }
  async function libris(query, n) {
    try {
      const xml = await getText("https://libris.kb.se/xsearch?format=marcxml&n=" + (n || 1) + "&query=" + encodeURIComponent(query));
      const recs = parseMarc(xml).filter(r => r.title);
      if (recs.length) return recs;
    } catch (e) {}
    const j = await getJson("https://libris.kb.se/xsearch?format=json&n=" + (n || 1) + "&query=" + encodeURIComponent(query));
    return ((j.xsearch || {}).list || []).map(fromLibris);
  }

  // ---- Open Library ----
  async function openLibraryIsbn(isbn) {
    const j = await getJson("https://openlibrary.org/api/books?jscmd=data&format=json&bibkeys=ISBN:" + isbn);
    const x = j["ISBN:" + isbn]; if (!x) return [];
    let fmt = "", lang = ""; try { const ed = await getJson("https://openlibrary.org/isbn/" + isbn + ".json"); fmt = bindingOf(ed.physical_format); lang = langName(String(((ed.languages || [])[0] || {}).key || "").split("/").pop()); if (!x.number_of_pages && ed.number_of_pages) x.number_of_pages = ed.number_of_pages; } catch (e) {}
    const tt = titleWith(x.title, x.subtitle);
    return [{ format: fmt, lang, title: tt.title, subtitle: tt.sub, authors: (x.authors || []).map(a => a.name), publisher: tidy(((x.publishers || [])[0] || {}).name),
      year: year(x.publish_date), pages: x.number_of_pages ? String(x.number_of_pages) : "", cover: (x.cover || {}).medium || "", genre: oneGenre((x.subjects || []).slice(0, 25).map(s => s.name).join(", "), true), isbn }];
  }
  async function openLibrarySearch(q) {
    const j = await getJson("https://openlibrary.org/search.json?limit=12&fields=title,author_name,first_publish_year,isbn,cover_i,publisher,language&q=" + encodeURIComponent(q));
    return (j.docs || []).map(x => ({ title: tidy(x.title), authors: x.author_name || [], year: x.first_publish_year ? String(x.first_publish_year) : "",
      publisher: tidy((x.publisher || [])[0]), isbn: ((x.isbn || []).find(i => i.length === 13) || (x.isbn || [])[0] || ""), cover: x.cover_i > 0 ? "https://covers.openlibrary.org/b/id/" + x.cover_i + "-M.jpg" : "",
      lang: langName((x.language || [])[0]) }));
  }

  // ---- Google Books ----
  function fromGoogle(v) {
    const x = v.volumeInfo || {}, ids = x.industryIdentifiers || [];
    const tt = titleWith(x.title, x.subtitle);
    return { title: tt.title, subtitle: tt.sub, authors: x.authors || [], publisher: tidy(x.publisher), year: year(x.publishedDate),
      pages: x.pageCount ? String(x.pageCount) : "", lang: langName(x.language), cover: ((x.imageLinks || {}).thumbnail || "").replace(/^http:/, "https:"),
      genre: (x.categories || []).join(", "), isbn: clean((ids.find(i => i.type === "ISBN_13") || ids[0] || {}).identifier) };
  }
  async function google(q, n) {
    const j = await getJson("https://www.googleapis.com/books/v1/volumes?maxResults=" + (n || 1) + "&q=" + encodeURIComponent(q));
    return (j.items || []).map(fromGoogle);
  }

  // genre: databases send lists and catalogue codes ("Serie:The_Kane_Chronicles", "Juvenile Fiction / Fantasy & Magic"),
  // each in its own language. Common names become one English name; up to five genres (plus form and audience) are kept, comma separated.
  const GENRES = {
    "Fantasy": ["fantasy literature", "high fantasy", "urban fantasy", "fantasy", "fantasy fiction", "fantasy & magic", "fantasyroman", "fantasyromane", "fantasylitteratur", "fantasy-literatur", "fantastik", "fantasyberättelser"],
    "Science Fiction": ["science fiction literature", "dystopian fiction", "dystopias", "dystopier", "apocalyptic fiction", "science fiction novel", "science-fiction", "science fiction", "science-fiction", "sf", "sci-fi", "scifi", "science fiction-roman", "sciencefiction"],
    "Crime": ["crime novel", "detective fiction", "detective novel", "mystery fiction", "krimi", "krimi", "kriminalroman", "kriminalromane", "kriminalgeschichte", "crime", "crime fiction", "mystery", "mysteries", "mystery & detective", "detective and mystery stories", "detective and mystery fiction", "deckare", "detektivböcker", "kriminalromaner", "detektivgeschichte"],
    "Thriller": ["thriller", "thrillers", "suspense", "spänning", "spänningsromaner", "spänningsböcker", "psychothriller"],
    "Adventure": ["adventure fiction", "adventure novel", "abenteuer", "abenteuer", "adventure", "adventure stories", "adventure and adventurers", "action & adventure", "äventyr", "äventyrsberättelser", "äventyrsromaner", "äventyrsböcker", "abenteuerroman", "abenteuergeschichte"],
    "Children's": ["juvenile fiction", "juvenile literature", "juvenile works", "kapitelböcker", "barnböcker", "bilderböcker", "children's literature", "children's books", "children's novel", "kinderbuch", "kinderbuch", "kinderliteratur", "children's fiction", "children's stories", "juvenile literature", "barnböcker", "barnlitteratur", "bilderbuch"],
    "Young Adult": ["young adult fiction", "young adult literature", "young adult works", "young adult novel", "jugendbuch", "jugendbuch", "jugendliteratur", "jugendroman", "young adult", "young adult fiction", "ungdomsböcker", "ungdomslitteratur", "ungdomsromaner"],
    "Children's & Young Adult": ["kinder- und jugendbuch", "kinder- und jugendliteratur", "kinder- und jugendbuch", "barn- och ungdomslitteratur", "barn- och ungdomsböcker"],
    "Novel": ["fiction", "general fiction", "literary fiction", "roman", "roman", "romane", "novel", "novels", "romaner", "belletristik", "skönlitteratur", "erzählende literatur", "unterhaltungsliteratur"],
    "Historical Fiction": ["historical novel", "historischer roman", "historical fiction", "historischer roman", "historiska romaner", "historisk roman", "historiska böcker", "history fiction"],
    "Horror": ["horror fiction", "horror literature", "horror", "horror tales", "horror stories", "skräck", "skräckromaner", "skräckböcker", "gruselgeschichte", "gruselroman"],
    "Humour": ["comedy", "humorous fiction", "humor", "humor", "humour", "humorous stories", "humorous fiction", "humoristiska berättelser", "humoristisk", "humoristiska böcker"],
    "Romance": ["romance novel", "liebesroman", "romance", "love stories", "liebesroman", "kärleksromaner", "kärleksböcker", "liebesgeschichte"],
    "Non-fiction": ["sachbuch", "sachbuch", "nonfiction", "non-fiction", "facklitteratur"],
    "Biography": ["biografie", "biografie", "biographie", "biography", "biographies", "autobiography", "biografi", "biografier", "memoarer"],
    "Comics": ["comic book", "comic book series", "comic strip", "comic", "comic", "comics", "comics & graphic novels", "graphic novels", "graphic novel", "tecknade serier", "serier", "bildgeschichte", "manga"],
    "Mythology": ["mythological fiction", "mythologie", "mythologie", "mythology", "mytologi", "götter und helden"],
    "Fairy Tales": ["fairy tale", "märchen", "märchen", "fairy tales", "sagor", "sagor och sägner", "folklore"],
    "History": ["geschichte", "geschichte", "history", "historia"],
    "Short Stories": ["short story collection", "short stories", "short story", "short fiction", "kurzgeschichten", "kurzgeschichte", "erzählungen", "erzählung", "noveller", "novellsamling", "berättelser", "short stories, english", "anthologies", "anthologie", "antologi"],
    "Novella": ["novella", "novellas", "novellen", "novelle", "novelette", "kortroman", "kortromaner", "romanzo breve", "racconto lungo"],
    "Drama": ["drama", "dramen", "schauspiel", "theaterstück", "bühnenwerk", "dramatisches gedicht", "tragödie", "trauerspiel", "komödie", "lustspiel", "tragische komödie", "plays", "play", "english drama", "german drama", "comedies", "tragedies", "drama (genre)", "dramatic works", "theater", "tragedy", "comedy (drama)", "pjäs", "pjäser", "skådespel", "dramatik"],
    "Poetry": ["poems", "gedichte", "gedichte", "lyrik", "poetry", "dikter"],
    // da-v258
    "Epic Poetry": ["epic poetry", "epic poems", "epics", "epos", "epen", "heldenepos", "heldenepen", "heldendichtung", "hjältediktning", "hjältedikter", "epik", "poema epico", "poemi epici", "epica"],
    "Role-playing Games": ["role-playing games", "role playing games", "role-playing game", "roleplaying games", "rpg", "rollspel", "rollenspiel", "rollenspiele", "giochi di ruolo", "gioco di ruolo"],
    "Caricature": ["caricature", "caricatures", "karikatur", "karikaturen", "karikatyr", "karikatyrer", "caricatura", "caricature e vignette", "political cartoons", "editorial cartoons"]
  };
  const GENRE_OF = {}; Object.keys(GENRES).forEach(k => { GENRE_OF[k.toLowerCase()] = k; GENRES[k].forEach(v => { GENRE_OF[v] = k; }); });
  const DROP = /^(ej skönlitteratur|pressendruck|geschenkbuch|geschenkbücher|fiktionale darstellung|lehr- und lernressource|lehrmittel|schulbuch|unterrichtsmaterial|lernhilfe|lektürehilfe|aufgabensammlung|quelle|hochschulschrift|online-publikation|bildband|ratgeber|verzeichnis|katalog|einführung|textsammlung|läromedel|study guides?|textbooks?|serie|series|reihe|general|ljudböcker|e-böcker|e-bok|talböcker|punktskrift|lättläst|storstil|audiobooks?|accessible book|protected daisy|in library|large type books|fiktionale darstellung|lending library|open library staff picks|english language|deutsch|svenska|nyt[: ].*|reading level.*|lexile.*|literature|fiction in english|translations into .*|.*\d{4}.*)$/i;
  const GENERIC = new Set(["Novel", "Children's", "Young Adult", "Children's & Young Adult"]);
  function oneGenre(g, knownOnly) {
    const seen = new Set(), known = [], other = [];
    String(g || "").normalize("NFC").split(/[,;|]/).map(x => x.split("/").pop().replace(/_/g, " ").replace(/\.$/, "").replace(/\s*\([^)]*\)\s*$/, "").trim())
      .map(x => x.split(":")[0].trim()).filter(x => x && !DROP.test(x) && x.length <= 40)
      .forEach(x => {
        const k = GENRE_OF[x.toLowerCase()] || GENRE_OF[x.toLowerCase().replace(/ fiction$| stories$| novels?$/, "")];
        if (k) { if (!seen.has(k)) { seen.add(k); known.push(k); } }
        else if (x.length <= 25 && !/\d/.test(x) && !seen.has(x.toLowerCase())) { seen.add(x.toLowerCase()); other.push(x[0].toUpperCase() + x.slice(1)); }
      });
    // specific genres before general ones ("Fantasy, Children's"); unknown words only when no known genre was found
    const specific = known.filter(k => !GENERIC.has(k)), general = known.filter(k => GENERIC.has(k));
    // da-v258: forms (Novel …) and audiences (Children's …) are kept here and moved to their own fields by the app; up to 5 genres plus those
    const pick = specific.concat(general);
    return (pick.length ? pick : knownOnly ? [] : other).slice(0, 8).join(", ");
  }

  // "adapted by Alan Grant", "Cam Kennedy (Illustrator)", "Hrsg. von ..." -> the name; each person once
  const ROLE = /^(adapted|adaptation|retold|illustrated|illustrations?|edited|translated|introduced|introduction|foreword|afterword|written|text|drawn|art|bearbeitet|übersetzt|illustriert|herausgegeben|hrsg\.?|nacherzählt|aus dem \w+ von|bearbetad|översatt|illustrerad)(\s+(and|und|och|&)\s+\w+)?\s*(by|von|av|:)?\s+/i;
  function cleanPeople(list) {
    const seen = new Set(), out = [];
    [].concat(list || []).flatMap(a => String(a || "").split(/\s*;\s*|,\s*(?=(?:adapted|adaptation|retold|illustrated|edited|translated|with|and)\b)|\s+(?:and|und|och|&)\s+(?=\w+ by\b)/i)).forEach(a => {
      let n = tidy(String(a).replace(ROLE, "").replace(/\s*[\(\[][^)\]]*[\)\]]\s*$/, "").replace(/,?\s*\b(ed|eds|hrsg|ill|illus|trans|transl|adapter|illustrator|editor)\.?$/i, ""));
      n = personName(n);
      const k = n.toLowerCase().normalize("NFC").replace(/[^a-z0-9äöüåéèàç]+/g, "");
      if (n && k && !seen.has(k)) { seen.add(k); out.push(n); }
    });
    return out;
  }
  // ---- merge: national libraries first, then Open Library, then Google ----
  const KEYS = ["title", "authors", "translator", "originalTitle", "publisher", "year", "pages", "format", "lang", "origLang", "series", "volume", "rawSeries", "rawVolume", "genre", "cover", "isbn"];
  function merge(list) {
    const out = {};
    list = list.map(r => r && Object.assign({}, r, { authors: cleanPeople(r.authors) }));
    // an editor standing in for the author: a real author from another database comes first
    const realAuthors = list.find(r => r && !r.weakAuthors && (r.authors || []).length);
    KEYS.forEach(k => { if (k === "genre") return; if (k === "authors" && realAuthors) { out.authors = realAuthors.authors; return; } for (const r of list) { const v = r && r[k]; if (Array.isArray(v) ? v.length : v) { out[k] = v; break; } } });
    // genres from all databases together; the shared names make the same genre count once
    out.genre = oneGenre(list.map(r => r && r.genre).filter(Boolean).join(", "));
    if (!out.genre || out.genre === "Novel") {
      const sub = [out.title].concat(list.map(r => r && r.subtitle)).filter(Boolean).join(" ").toLowerCase().normalize("NFC");
      const m = /\b(dramatisches gedicht|schauspiel|tragödie|trauerspiel|komödie|lustspiel|drama|pjäs|comedy|tragedy|a play|play in \w+ acts?)\b/.exec(sub) ? "Drama"
        : /\b(novellen?|novella)\b/.exec(sub) ? "Novella" : /\b(erzählungen|kurzgeschichten|noveller)\b/.exec(sub) ? "Short Stories" : /\b(gedichte|dikter|poems)\b/.exec(sub) ? "Poetry"
        : /\b(roman|novel)\b/.exec(sub) ? "Novel" : "";
      if (m) out.genre = m;
    }
    // library catalogues abbreviate publishers ("Dt. Taschenbuch-Verl."): take a written-out name if another source has one
    const full = list.map(r => r && r.publisher).filter(p => p && !/\.\s*$|\b[A-ZÄÖÜ][a-zäöü]{0,4}\./.test(p));
    if (out.publisher && /\./.test(out.publisher) && full.length) out.publisher = full[0];
    return out;
  }
  // does a picture load? (8 s at most; a 1×1 placeholder counts as no picture)
  function pictureLoads(u) {
    if (typeof Image !== "function") return Promise.resolve(false);
    return new Promise(res => { const im = new Image(); const t = setTimeout(() => { im.src = ""; res(false); }, 8000);
      im.onload = () => { clearTimeout(t); res(im.naturalWidth > 1 && im.naturalHeight > 1); }; im.onerror = () => { clearTimeout(t); res(false); }; im.src = u; });
  }
  async function lookupIsbn(raw, opts) {
    const isbn = normalize(raw);
    if (!isbn) return { error: "invalid" };
    // ask under the ISBN-13; if no database knows it, ask again under the old 10-digit form
    let res = await askIsbn(isbn), hits = res.filter(x => x.r && x.r.title);
    const ten = to10(isbn);
    if (!hits.length && ten) { const res10 = await askIsbn(ten); if (res10.some(x => x.r && x.r.title)) { res = res10; hits = res10.filter(x => x.r && x.r.title); } }
    if (!hits.length) return { isbn, sources: [], offline: res.every(x => x.err), data: null };
    const data = merge(hits.map(x => x.r));
    if (!data.genre && data.title && !(opts && opts.skipGenre)) data.genre = await genreFromOtherEditions(data, isbn);   // 3 more searches: skipped when the book already has a genre
    // da-v264: Open Library's cover by ISBN is only a guess: keep it only when a picture really comes back (no more dead links)
    if (!data.cover) { const guess = "https://covers.openlibrary.org/b/isbn/" + isbn + "-M.jpg?default=false"; if (await pictureLoads(guess)) data.cover = guess; }
    data.isbn = isbn;
    // no database names the language: the ISBN's country group usually does (978-0/1 English, 978-3 German, 978-91 Swedish ...)
    if (!data.lang) data.lang = langFromIsbn(isbn);
    return { isbn, sources: hits.map(x => x.name), data };
  }
  async function askIsbn(isbn) {
    const tries = [
      // one ISBN can stand for a boxed set and its volumes: the set is the record the others name as their series
      ["Deutsche Nationalbibliothek", async () => { const rs = await dnb("isbn=" + isbn, 5); const set = rs.find(r => rs.some(o => o !== r && o.rawSeries && r.title && tidy(r.title.split(" – ")[0]).toLowerCase() === tidy(o.rawSeries).toLowerCase())); return set ? [set].concat(rs.filter(r => r !== set)) : rs; }],
      ["LIBRIS", () => libris("isbn:" + isbn)],
      ["Open Library", () => openLibraryIsbn(isbn)],
      ["Google Books", () => google("isbn:" + isbn)]
    ];
    return Promise.all(tries.map(([name, f]) => f().then(r => ({ name, r: r[0] || null }), e => ({ name, r: null, err: e }))));
  }
  // a school or study edition often has no genre of its own: take it from other editions of the same work
  // the work's title without edition words: "Strange Case of Dr. Jekyll and Mr. Hyde, Norton Critical Editions, 2nd Edition" -> "Strange Case of Dr. Jekyll and Mr. Hyde"
  function workTitle(t) {
    let x = tidy(String(t || "").split(" – ")[0]).replace(/\s*\([^)]*\)\s*$/, "");
    for (let i = 0; i < 3; i++) x = x.replace(/,\s*[^,]*\b(editions?|ausgabe|auflage|upplaga|edizione|classics|reader)\b[^,]*$/i, "");
    return x.trim();
  }
  const workKey = t => workTitle(t).toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, " ").trim().replace(/^(the|a|an|der|die|das|le|la|les|il|lo|el|den|det)\s+/, "");
  async function genreFromOtherEditions(data, isbn) {
    const title = workTitle(data.title), author = (data.authors || [])[0] || "";
    if (!title) return "";
    const surname = author.split(" ").pop();
    // the same work: same title, and the same author when the record names one (older records of the same ISBN count too)
    const same = r => r && workKey(r.title) === workKey(title) && (!surname || !(r.authors || []).length || (r.authors || []).some(a => a.toLowerCase().includes(surname.toLowerCase())));
    const olSubjects = async () => {
      const j = await getJson("https://openlibrary.org/search.json?limit=8&fields=title,author_name,subject&title=" + encodeURIComponent(title) + (surname ? "&author=" + encodeURIComponent(surname) : ""));
      return (j.docs || []).map(d => ({ title: d.title, authors: d.author_name || [], genre: oneGenre((d.subject || []).slice(0, 40).join(", "), true) }));
    };
    const asks = [
      dnb('tit="' + title + '"' + (surname ? ' and per="' + surname + '"' : ""), 12).catch(() => []),
      libris('tit:"' + title + '"', 12).catch(() => []),
      olSubjects().catch(() => [])
    ];
    const recs = [].concat(...await Promise.all(asks)).filter(same).map(r => oneGenre(r.genre)).filter(Boolean);
    // genres most editions agree on; one comic adaptation shouldn't make the novel a comic
    const count = {}; recs.forEach(g => g.split(", ").forEach(x => { count[x] = (count[x] || 0) + 1; }));
    const ranked = Object.keys(count).sort((a, b) => count[b] - count[a]), specific = ranked.filter(k => !GENERIC.has(k));
    // specific genres named by at least two editions and at least half as often as the most named one
    const top = specific.length ? count[specific[0]] : 0;
    const keep = specific.filter(k => count[k] >= 2 && count[k] * 2 >= top);
    if (keep.length) return oneGenre(keep.join(", "));
    return oneGenre(specific.length === 1 ? specific[0] : ranked[0] || "");
  }
  function langFromIsbn(isbn) {
    const t = String(isbn);
    if (t.startsWith("979")) { const g9 = t.slice(3); return g9.startsWith("8") ? "English" : g9.startsWith("10") ? "French" : g9.startsWith("12") ? "Italian" : ""; }
    const g = t.slice(3);
    const groups = [["0", "English"], ["1", "English"], ["2", "French"], ["3", "German"], ["82", "Norwegian"], ["87", "Danish"], ["88", "Italian"], ["91", "Swedish"], ["90", "Dutch"], ["94", "Dutch"], ["84", "Spanish"]];
    const hit = groups.find(([p]) => g.startsWith(p));
    return hit ? hit[1] : "";
  }
  // title/author search: several catalogues, one list without duplicates
  async function search(q) {
    const tries = [() => openLibrarySearch(q), () => google(q, 10), () => dnb("WOE=" + q, 8), () => libris(q, 8)];
    const res = await Promise.all(tries.map(f => f().catch(() => [])));
    const seen = new Set(), out = [];
    const key = r => r.isbn ? "i" + r.isbn : "t" + (r.title + "|" + (r.authors || [])[0] + "|" + r.year).toLowerCase();
    // interleave so each source shows its best hits first
    for (let i = 0; i < 12; i++) res.forEach(list => { const r = list[i]; if (r && r.title && !seen.has(key(r))) { seen.add(key(r)); out.push(r); } });
    // search hits are used directly when they have no ISBN, so their genres get the same clean-up as a lookup
    return out.slice(0, 30).map(r => Object.assign({}, r, { genre: oneGenre(r.genre || ""), authors: cleanPeople(r.authors) }));
  }

  // one volume of a series, found by series name and volume number alone (title not known yet):
  // the national libraries record the series and the volume number, so ask them for the series and keep the records with that number
  async function seriesSearch(name, vol, opts) {
    opts = opts || {};
    const key = x => String(x || "").toLowerCase().normalize("NFC").replace(/[^\p{L}\p{N}]+/gu, " ").trim();
    const want = key(name), num = parseFloat(String(vol).replace(",", "."));
    if (!want || !(num >= 0)) return [];
    const nOf = v => { const m = /(\d+(?:[.,]\d+)?)/.exec(String(v || "")); return m ? parseFloat(m[1].replace(",", ".")) : NaN; };
    const author = String(opts.author || "").trim();
    const asks = [
      dnb('WOE="' + name + '"' + (author ? ' and PER="' + author.split(/\s+/).pop() + '"' : ""), 100),
      libris('"' + name + '"' + (author ? " " + author.split(/\s+/).pop() : ""), 100)
    ];
    const res = await Promise.all(asks.map(p => p.catch(() => [])));
    const seen = new Set(), out = [];
    res.flat().forEach(r => {
      if (!r || !r.title) return;
      const sname = key(r.series || r.rawSeries), title = key(r.title);
      const inSeries = sname && (sname === want || sname.startsWith(want + " ") || sname.includes(want));
      const v = inSeries ? (Number.isFinite(nOf(r.volume)) ? nOf(r.volume) : nOf(r.rawVolume)) : NaN;
      // some books carry the series only in the title: "Artemis Fowl 2 – Die Verschwörung", "Artemis Fowl – Band 2"
      const tv = !inSeries && title.startsWith(want) ? nOf(title.slice(want.length).replace(/^\D*?(band|bd|vol|volume|del|teil|book|bok)?\s*/, "")) : NaN;
      if (v !== num && tv !== num) return;
      const k = r.isbn || title + "|" + r.year; if (seen.has(k)) return; seen.add(k);
      const score = (sname === want ? 4 : 0) + (r.isbn ? 2 : 0) - (/audio|e-book/i.test(r.format || "") || /\bcds?\b|ungekürzt|hörbuch|ljudbok/i.test(r.title) ? 5 : 0);
      out.push(Object.assign({}, r, { genre: oneGenre(r.genre || ""), authors: cleanPeople(r.authors), _score: score }));
    });
    // the reader's language first, then the exact series with an ISBN (printed books before audiobooks), then newest
    const lang = opts.lang || "";
    out.sort((a, b) => ((b.lang === lang) - (a.lang === lang)) || (b._score - a._score) || (+b.year || 0) - (+a.year || 0));
    out.forEach(r => delete r._score);
    return out.slice(0, 30);
  }

  // how many volumes a series has in this language's national library: the highest volume number listed under exactly that series name
  async function seriesVolumes(name, lang) {
    const key = x => String(x || "").toLowerCase().normalize("NFC").replace(/[\s.;:,\/]+$/, "").replace(/\s+/g, " ").trim();
    const want = key(name);
    const read = xml => {
      const doc = new DOMParser().parseFromString(xml, "text/xml"); let max = 0;
      [...doc.getElementsByTagNameNS("*", "datafield")].filter(f => ["490", "830"].includes(f.getAttribute("tag"))).forEach(f => {
        const sub = c => ([...f.children].find(x => x.getAttribute("code") === c) || {}).textContent || "";
        if (key(sub("a")) !== want) return;
        const n = parseInt(String(sub("v")).replace(/^\D+/, ""), 10); if (n > 0 && n < 500) max = Math.max(max, n);
      });
      return max;
    };
    const asks = [];
    if (lang !== "German") asks.push(getText("https://libris.kb.se/xsearch?format=marcxml&n=200&query=" + encodeURIComponent('"' + name + '"')).then(read).catch(() => 0));
    if (lang !== "Swedish") asks.push(getText("https://services.dnb.de/sru/dnb?version=1.1&operation=searchRetrieve&recordSchema=MARC21-xml&maximumRecords=100&query=" + encodeURIComponent('WOE="' + name + '"')).then(read).catch(() => 0));
    return Math.max(0, ...(await Promise.all(asks)));
  }
  root.Books = { isItalian, sbnUrl, seriesVolumes, seriesSearch, normalize, hyphenless, lookupIsbn, search, parseMarc, fromLibris, langName, oneGenre, bindingOf };
})(typeof window !== "undefined" ? window : globalThis);
