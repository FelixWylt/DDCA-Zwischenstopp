// ---- Coins (da-v268): a small collection of coins that came your way, kept apart from comics and books ----
// Stored in config "coins" (a list) and in the backup ("coins", "coinsDeleted"). Collection › Coins lists them, the "coin" view
// shows one coin or its form, Stats › Collection has a Coins card and Stats › Money › Spending counts what was paid for them.

// currencies: code, name, country, fixed rate to the euro (old currencies), word for the face value's main unit
const COIN_CURRENCIES = [
  ["CHF", "Swiss franc", "Switzerland"], ["EUR", "Euro", ""], ["GBP", "British pound", "United Kingdom"], ["USD", "US dollar", "United States"],
  ["NOK", "Norwegian krone", "Norway"], ["SEK", "Swedish krona", "Sweden"], ["DKK", "Danish krone", "Denmark"], ["KYD", "Cayman Islands dollar", "Cayman Islands"],
  ["CAD", "Canadian dollar", "Canada"], ["AUD", "Australian dollar", "Australia"], ["JPY", "Japanese yen", "Japan"], ["CZK", "Czech koruna", "Czechia"],
  ["PLN", "Polish złoty", "Poland"], ["HUF", "Hungarian forint", "Hungary"], ["TRY", "Turkish lira", "Turkey"],
  // more (da-v274): today's rate from the ECB where it has one; BAM and AED are tied to the euro / US dollar; the others show no CHF amount
  ["ISK", "Icelandic króna", "Iceland"], ["RON", "Romanian leu", "Romania"], ["RSD", "Serbian dinar", "Serbia"], ["BAM", "Bosnian convertible mark", "Bosnia and Herzegovina"],
  ["MKD", "Macedonian denar", "North Macedonia"], ["ALL", "Albanian lek", "Albania"], ["UAH", "Ukrainian hryvnia", "Ukraine"], ["RUB", "Russian rouble", "Russia"],
  ["CNY", "Chinese yuan", "China"], ["HKD", "Hong Kong dollar", "Hong Kong"], ["INR", "Indian rupee", "India"], ["THB", "Thai baht", "Thailand"],
  ["SGD", "Singapore dollar", "Singapore"], ["KRW", "South Korean won", "South Korea"], ["IDR", "Indonesian rupiah", "Indonesia"], ["MYR", "Malaysian ringgit", "Malaysia"],
  ["PHP", "Philippine peso", "Philippines"], ["NZD", "New Zealand dollar", "New Zealand"], ["ZAR", "South African rand", "South Africa"], ["MXN", "Mexican peso", "Mexico"],
  ["BRL", "Brazilian real", "Brazil"], ["ILS", "Israeli shekel", "Israel"], ["EGP", "Egyptian pound", "Egypt"], ["MAD", "Moroccan dirham", "Morocco"],
  ["TND", "Tunisian dinar", "Tunisia"], ["AED", "UAE dirham", "United Arab Emirates"],
  // replaced by the euro: the fixed rates at which they were changed
  ["DEM", "Deutsche Mark (DM)", "Germany", 1.95583], ["FRF", "French franc", "France", 6.55957], ["ATS", "Austrian schilling", "Austria", 13.7603],
  ["ITL", "Italian lira", "Italy", 1936.27], ["ESP", "Spanish peseta", "Spain", 166.386], ["NLG", "Dutch guilder", "Netherlands", 2.20371],
  ["BEF", "Belgian franc", "Belgium", 40.3399], ["LUF", "Luxembourg franc", "Luxembourg", 40.3399], ["FIM", "Finnish markka", "Finland", 5.94573],
  ["IEP", "Irish pound", "Ireland", 0.787564], ["PTE", "Portuguese escudo", "Portugal", 200.482], ["GRD", "Greek drachma", "Greece", 340.75],
  ["SIT", "Slovenian tolar", "Slovenia", 239.64], ["CYP", "Cypriot pound", "Cyprus", 0.585274], ["MTL", "Maltese lira", "Malta", 0.4293],
  ["SKK", "Slovak koruna", "Slovakia", 30.126], ["EEK", "Estonian kroon", "Estonia", 15.6466], ["LVL", "Latvian lats", "Latvia", 0.702804],
  ["LTL", "Lithuanian litas", "Lithuania", 3.4528], ["HRK", "Croatian kuna", "Croatia", 7.5345], ["BGN", "Bulgarian lev", "Bulgaria", 1.95583],
  ["XEU", "ECU (European Currency Unit)", "", 1],
  // gone without a fixed rate: no CHF amount
  ["DDM", "East German Mark (DDR)", "East Germany"], ["YUD", "Yugoslav dinar", "Yugoslavia"], ["SUR", "Soviet rouble", "Soviet Union"], ["CSK", "Czechoslovak koruna", "Czechoslovakia"]
];
const COIN_GRADES = [["s", "s · Fine"], ["s+", "s+ · Fine+"], ["ss", "ss · Very Fine"], ["ss+", "ss+ · Very Fine+"], ["vz", "vz · Extremely Fine"], ["vz+", "vz+ · Extremely Fine+"], ["unz", "unz/stgl · Uncirculated"]];
const COIN_FINISH = [["", "Normal"], ["PP", "PP · Proof (Polierte Platte)"], ["BU", "BU · Brilliant uncirculated (Stempelglanz)"]];
// short guide to the condition (da-v270): opened with "? How to judge" next to Condition
const COIN_GRADE_GUIDE = `<p style="margin:0"><strong>Look at the highest points</strong> of the design first (hair, cheek, beard, feathers, the rim and letters): wear shows there. Use daylight and tilt the coin.</p>
  <dl class="facts"><dt>unz/stgl</dt><dd>Uncirculated: no wear at all, the mint shine still runs round the coin like a ring of light when you tilt it. Tiny knocks from the mint bag are allowed.</dd>
  <dt>vz</dt><dd>Extremely Fine: only the very highest points slightly flat or dull; almost every fine line (single hairs, feathers) still there, some shine left in protected corners.</dd>
  <dt>ss</dt><dd>Very Fine: clearly used; high points flat and smooth, but the main details still separate (outline of the hair, the eagle's wings). Sharp letters, no shine.</dd>
  <dt>s</dt><dd>Fine: heavily worn; the design is clear but fine details have run together into flat areas. Lettering and date readable, rim complete.</dd>
  <dt>+</dt><dd>Between two grades, e.g. ss+ = a little better than ss, not quite vz.</dd></dl>
  <p style="margin:0"><strong>Not wear:</strong> scratches, dents, cleaning (dull or scratched, unnatural shine), dark toning, spots and rust. Note them in Notes instead of lowering the grade. <strong>Never clean a coin:</strong> it lowers the value far more than dirt does.</p>
  <p class="muted" style="margin:0">Coins from change are mostly s or ss. Compare with photos on Numista (button on the coin page).</p>`;
// usual denominations per currency (da-v273): buttons under Denomination; the ones you already have come first
const COIN_DENOMS = {
  DEM: ["1 Pfennig", "2 Pfennig", "5 Pfennig", "10 Pfennig", "50 Pfennig", "1 Mark", "2 Mark", "5 Mark", "10 Mark"],
  ATS: ["2 Groschen", "5 Groschen", "10 Groschen", "50 Groschen", "1 Schilling", "5 Schilling", "10 Schilling", "20 Schilling"],
  FRF: ["1 centime", "5 centimes", "10 centimes", "20 centimes", "½ franc", "1 franc", "2 francs", "5 francs", "10 francs", "20 francs"],
  NOK: ["10 øre", "50 øre", "1 krone", "5 kroner", "10 kroner", "20 kroner"],
  DKK: ["25 øre", "50 øre", "1 krone", "2 kroner", "5 kroner", "10 kroner", "20 kroner"],
  SEK: ["10 öre", "50 öre", "1 krona", "2 kronor", "5 kronor", "10 kronor"],
  GBP: ["1 penny", "2 pence", "5 pence", "10 pence", "20 pence", "50 pence", "1 pound", "2 pounds"],
  MTL: ["1 cent", "2 cents", "5 cents", "10 cents", "25 cents", "50 cents", "1 lira"],
  KYD: ["1 cent", "5 cents", "10 cents", "25 cents"],
  USD: ["1 cent", "5 cents", "10 cents", "25 cents", "½ dollar", "1 dollar"],
  CHF: ["5 Rappen", "10 Rappen", "20 Rappen", "½ Franken", "1 Franken", "2 Franken", "5 Franken"],
  ISK: ["1 króna", "5 krónur", "10 krónur", "50 krónur", "100 krónur"],
  DDM: ["1 Pfennig", "5 Pfennig", "10 Pfennig", "20 Pfennig", "50 Pfennig", "1 Mark", "2 Mark", "5 Mark"],
  CZK: ["1 koruna", "2 koruny", "5 korun", "10 korun", "20 korun", "50 korun"],
  HUF: ["5 forint", "10 forint", "20 forint", "50 forint", "100 forint", "200 forint"],
  PLN: ["1 grosz", "2 grosze", "5 groszy", "10 groszy", "20 groszy", "50 groszy", "1 złoty", "2 złote", "5 złotych"],
  TRY: ["1 kuruş", "5 kuruş", "10 kuruş", "25 kuruş", "50 kuruş", "1 lira"],
  EUR: ["1 cent", "2 cents", "5 cents", "10 cents", "20 cents", "50 cents", "1 euro", "2 euro"],
  // the other currencies (da-v277), from general coin knowledge; only suggestions, anything can be typed
  CYP: ["½ cent", "1 cent", "2 cents", "5 cents", "10 cents", "20 cents", "50 cents", "5 mils", "25 mils", "50 mils", "100 mils", "500 mils"],
  ITL: ["1 lira", "2 lire", "5 lire", "10 lire", "20 lire", "50 lire", "100 lire", "200 lire", "500 lire", "1000 lire"],
  ESP: ["50 céntimos", "1 peseta", "5 pesetas", "10 pesetas", "25 pesetas", "50 pesetas", "100 pesetas", "200 pesetas", "500 pesetas"],
  NLG: ["1 cent", "5 cents", "10 cents", "25 cents", "1 gulden", "2½ gulden", "5 gulden"],
  BEF: ["25 centimes", "50 centimes", "1 franc", "5 francs", "10 francs", "20 francs", "50 francs"],
  LUF: ["25 centimes", "1 franc", "5 francs", "10 francs", "20 francs", "50 francs"],
  FIM: ["1 penni", "5 penniä", "10 penniä", "20 penniä", "50 penniä", "1 markka", "5 markkaa", "10 markkaa"],
  IEP: ["½ penny", "1 penny", "2 pence", "5 pence", "10 pence", "20 pence", "50 pence", "1 pound"],
  PTE: ["50 centavos", "1 escudo", "2½ escudos", "5 escudos", "10 escudos", "20 escudos", "25 escudos", "50 escudos", "100 escudos", "200 escudos"],
  GRD: ["10 lepta", "20 lepta", "50 lepta", "1 drachma", "2 drachmas", "5 drachmas", "10 drachmas", "20 drachmas", "50 drachmas", "100 drachmas"],
  SIT: ["10 stotinov", "20 stotinov", "50 stotinov", "1 tolar", "2 tolarja", "5 tolarjev", "10 tolarjev", "20 tolarjev", "50 tolarjev"],
  SKK: ["10 halierov", "20 halierov", "50 halierov", "1 koruna", "2 koruny", "5 korún", "10 korún"],
  EEK: ["5 senti", "10 senti", "20 senti", "50 senti", "1 kroon", "5 krooni"],
  LVL: ["1 santīms", "2 santīmi", "5 santīmi", "10 santīmu", "20 santīmu", "50 santīmu", "1 lats", "2 lati"],
  LTL: ["1 centas", "2 centai", "5 centai", "10 centų", "20 centų", "50 centų", "1 litas", "2 litai", "5 litai"],
  HRK: ["1 lipa", "2 lipa", "5 lipa", "10 lipa", "20 lipa", "50 lipa", "1 kuna", "2 kune", "5 kuna"],
  BGN: ["1 stotinka", "2 stotinki", "5 stotinki", "10 stotinki", "20 stotinki", "50 stotinki", "1 lev", "2 leva"],
  RON: ["1 ban", "5 bani", "10 bani", "50 bani"],
  RSD: ["50 para", "1 dinar", "2 dinara", "5 dinara", "10 dinara", "20 dinara"],
  BAM: ["5 feninga", "10 feninga", "20 feninga", "50 feninga", "1 marka", "2 marke", "5 maraka"],
  MKD: ["50 deni", "1 denar", "2 denari", "5 denari", "10 denari", "50 denari"],
  ALL: ["1 lek", "5 lekë", "10 lekë", "20 lekë", "50 lekë", "100 lekë"],
  UAH: ["1 kopiyka", "2 kopiyky", "5 kopiyok", "10 kopiyok", "25 kopiyok", "50 kopiyok", "1 hryvnia", "2 hryvni", "5 hryvni", "10 hryvni"],
  RUB: ["1 kopeck", "5 kopecks", "10 kopecks", "50 kopecks", "1 rouble", "2 roubles", "5 roubles", "10 roubles"],
  SUR: ["1 kopeck", "2 kopecks", "3 kopecks", "5 kopecks", "10 kopecks", "15 kopecks", "20 kopecks", "50 kopecks", "1 rouble"],
  CSK: ["1 haléř", "5 haléřů", "10 haléřů", "20 haléřů", "50 haléřů", "1 koruna", "2 koruny", "5 korun", "10 korun"],
  YUD: ["5 para", "10 para", "20 para", "25 para", "50 para", "1 dinar", "2 dinara", "5 dinara", "10 dinara", "20 dinara", "50 dinara", "100 dinara"],
  CAD: ["1 cent", "5 cents", "10 cents", "25 cents", "50 cents", "1 dollar", "2 dollars"],
  AUD: ["1 cent", "2 cents", "5 cents", "10 cents", "20 cents", "50 cents", "1 dollar", "2 dollars"],
  NZD: ["1 cent", "2 cents", "5 cents", "10 cents", "20 cents", "50 cents", "1 dollar", "2 dollars"],
  HKD: ["5 cents", "10 cents", "20 cents", "50 cents", "1 dollar", "2 dollars", "5 dollars", "10 dollars"],
  SGD: ["1 cent", "5 cents", "10 cents", "20 cents", "50 cents", "1 dollar"],
  JPY: ["1 yen", "5 yen", "10 yen", "50 yen", "100 yen", "500 yen"],
  CNY: ["1 fen", "2 fen", "5 fen", "1 jiao", "5 jiao", "1 yuan"],
  INR: ["5 paise", "10 paise", "20 paise", "25 paise", "50 paise", "1 rupee", "2 rupees", "5 rupees", "10 rupees", "20 rupees"],
  THB: ["25 satang", "50 satang", "1 baht", "2 baht", "5 baht", "10 baht"],
  KRW: ["1 won", "5 won", "10 won", "50 won", "100 won", "500 won"],
  IDR: ["25 rupiah", "50 rupiah", "100 rupiah", "200 rupiah", "500 rupiah", "1000 rupiah"],
  MYR: ["1 sen", "5 sen", "10 sen", "20 sen", "50 sen", "1 ringgit"],
  PHP: ["1 sentimo", "5 sentimo", "10 sentimo", "25 sentimo", "1 peso", "5 pesos", "10 pesos", "20 pesos"],
  ZAR: ["1 cent", "2 cents", "5 cents", "10 cents", "20 cents", "50 cents", "1 rand", "2 rand", "5 rand"],
  MXN: ["5 centavos", "10 centavos", "20 centavos", "50 centavos", "1 peso", "2 pesos", "5 pesos", "10 pesos", "20 pesos"],
  BRL: ["1 centavo", "5 centavos", "10 centavos", "25 centavos", "50 centavos", "1 real"],
  ILS: ["1 agora", "5 agorot", "10 agorot", "½ shekel", "1 shekel", "2 shekels", "5 shekels", "10 shekels"],
  EGP: ["5 piastres", "10 piastres", "20 piastres", "25 piastres", "50 piastres", "1 pound"],
  MAD: ["5 centimes", "10 centimes", "20 centimes", "½ dirham", "1 dirham", "2 dirhams", "5 dirhams", "10 dirhams"],
  TND: ["5 millimes", "10 millimes", "20 millimes", "50 millimes", "100 millimes", "200 millimes", "½ dinar", "1 dinar", "2 dinars", "5 dinars"],
  AED: ["25 fils", "50 fils", "1 dirham"]
};
// key for comparing denominations: norm() drops ø/ö and ½, so "10 øre" ≠ "10 ore" and "½ franc" = "franc" (review 2026-12-29)
const denKey = s => norm(String(s || "").toLowerCase().replace(/½/g, " 0.5 ").replace(/¼/g, " 0.25 ").replace(/¾/g, " 0.75 ").replace(/[øöó]/g, "o").replace(/[æä]/g, "a").replace(/(\d)[.,](\d)/g, "$1p$2"))
  + (String(s || "").toLowerCase().match(/[^\p{Script=Latin}\P{L}]+/gu) || []).map(x => " " + x).join("");   // Cyrillic, Greek …: "1 рубль" ≠ "1 копейка" (da-v276)
function coinDenomList(cur) {
  if (!cur) return [];
  const own = (S.coins || []).filter(c => c.cur === cur && String(c.denom || "").trim()).sort((a, b) => (coinFace(a) || 0) - (coinFace(b) || 0)).map(c => c.denom.trim());
  const seen = new Set(), out = [];
  own.concat(COIN_DENOMS[cur] || []).forEach(x => { const k = denKey(x); if (!seen.has(k)) { seen.add(k); out.push(x); } });
  return out;
}
const coinDenomHtml = d => { const l = coinDenomList(d.cur); if (!l.length) return "";
  return `<div class="row" style="gap:6px;flex-wrap:wrap">${l.map(x => `<button type="button" class="chipbtn${denKey(x) === denKey(d.denom) ? " on" : ""}" data-denom="${esc(x)}">${esc(x)}</button>`).join("")}</div>`; };
// the currency of the coin saved last (da-v273): a new coin starts with it
const coinLastCur = () => { let best = null; (S.coins || []).forEach(c => { if (c.cur && (!best || String(c.updatedAt || "") > String(best.updatedAt || ""))) best = c; }); return best ? best.cur : ""; };
const COIN_SOURCES = ["Trip", "Gift", "Change", "Bought", "Found", "Inherited"];
// small units: 50 Pfennig = 0.50 DM
// (letters around the word checked with \p{L}: \b only knows a–z, so "50 øre" was missed; review 2026-12-29)
const SUBUNIT = /(?:^|[^\p{L}])(pfennig|pfennige|pf|cent|cents|ct|c|centime|centimes|centesimi|centesimo|rappen|rp|öre|øre|ore|pence|penny|pennies|p|groschen|penni\p{L}*|c[ée]ntimos?|centavos?|lepta|stotin\p{L}*|sent|senti|sant[iī]m\p{L}*|sentimos?|centas|centai|centų|lipa|lipe|halier\p{L}*|haléř\p{L}*|grosz\p{L}*|kuru[sş]|aurar|eyrir|kop[eé]?[ck]\p{L}*|kopiy\p{L}*|fils|satang|paise|paisa|fening\p{L}*|deni|fen|bani|ban|para|qindar\p{L}*|agorot|agora|piastres?|qirsh|sen)(?![\p{L}])/iu;

const coinCur = code => COIN_CURRENCIES.find(x => x[0] === code);
const coinCurName = code => { const k = coinCur(code); return k ? k[1] : code || "No currency"; };
function coinCurFrom(text) {
  const t = String(text || "").trim(); if (!t) return "";
  const m = /\(([A-Z]{3})\)\s*$/.exec(t); if (m) return m[1];
  const up = t.toUpperCase(), n = norm(t);
  const k = COIN_CURRENCIES.find(x => x[0] === up || norm(x[1]) === n || norm(x[1].replace(/\s*\(.*\)/, "")) === n) || (/^dm$|^d-?mark$|^mark$/i.test(t) ? coinCur("DEM") : null);
  return k ? k[0] : t;
}
const coinCurLabel = code => { const k = coinCur(code); return k ? k[1] + " (" + k[0] + ")" : code || ""; };
// CHF for one unit of the currency: today's rates, the euro rate fixed for old currencies, KYD tied to the US dollar
function coinRate(code) {
  const k = coinCur(code); if (!code) return 0;
  if (code === "CHF") return 1;
  if (k && k[3]) return rateOf("EUR") / k[3];
  if (code === "KYD") return 1.2 * rateOf("USD");
  if (code === "BAM") return rateOf("EUR") / 1.95583;
  if (code === "AED") return rateOf("USD") / 3.6725;
  if (!RATE_MORE.includes(code) && !RATE_DEFAULT[code]) return 0;
  return rateOf(code);
}
// face value of one coin in its currency's main unit, from the denomination text ("2 Mark" = 2, "50 Pfennig" = 0.5, "½ Penny" = 0.005)
const THOUSANDTH = /(?:^|[^\p{L}])(mils?|millim\p{L}*|milli[eè]mes?)(?!\p{L})/iu, TENTH = /(?:^|[^\p{L}])jiao(?!\p{L})/iu;   // 1000 mils = 1 pound, 10 jiao = 1 yuan (da-v277)
function coinFace(c) {
  const t = String(c.denom || "").replace(/(\d)\s*½/g, "$1.5").replace(/½/g, "0.5").replace(/¼/g, "0.25").replace(/¾/g, "0.75");
  const m = /(\d+(?:[.,]\d+)?)(?:\s*\/\s*(\d+))?/.exec(t); if (!m) return null;
  let n = parseFloat(m[1].replace(",", ".")); if (m[2]) n = n / +m[2];
  if (!isFinite(n)) return null;
  if (["GBP", "IEP"].includes(c.cur) && /shilling/i.test(t)) return n / 20;   // 20 shillings = 1 pound (da-v279)
  return THOUSANDTH.test(t) ? n / 1000 : SUBUNIT.test(t) ? n / 100 : TENTH.test(t) ? n / 10 : n;
}
// currencies that cut zeros under the same name (da-v278): [first year on the new coins, old units per new one, name of the old money]
const COIN_REFORM = {
  FRF: [1960, 100, "old francs"], FIM: [1963, 100, "old markkaa"], ISK: [1981, 100, "old krónur"], PLN: [1990, 10000, "old złoty"], TRY: [2005, 1000000, "old lira"],
  RON: [2005, 10000, "old lei"], RUB: [1997, 1000, "old roubles"], BGN: [1999, 1000, "old leva"], MXN: [1992, 1000, "old pesos"],
  YUD: [1965, 100, "old dinars"]
};
// the reform when the coin is old money, else null; new złoty coins carry years from 1990 on, but their highest was 5 zł
function coinOld(c) {
  const r = COIN_REFORM[c.cur], y = +c.year || 0; if (!r || !y) return null;
  return y < r[0] || (c.cur === "PLN" && y < 1995 && coinFace(c) >= 10) ? r : null;
}
const coinFaceRate = c => { const r = coinRate(c.cur), o = coinOld(c); return r && o ? r / o[1] : r; };
// ---- what the face value was worth (da-v279) ----
// coins struck ahead of their currency's first year: [earliest year on them]; they count from that first year on (the 1965 dinar from 1966)
const COIN_AHEAD = { YUD: 1965, EEK: 1991, LTL: 1991, LVL: 1992, HRK: 1993, UAH: 1992, MKD: 1993, BRL: 1994, ILS: 1985 };
// CHF for one unit of the currency in a year (js/coin-rates.js), 0 = no usable rate
function fxIn(code, y) {
  if (code === "CHF") return 1;
  const t = COIN_FX[code]; if (!t) return 0;
  if (y >= t[0] && t[1][y - t[0]]) return t[1][y - t[0]];
  const fixed = (coinCur(code) || [])[3];   // euro already there, old coins still struck (FRF 1999–2001)
  return fixed && y >= t[0] ? fxIn("EUR", y) / fixed : 0;
}
// { y: year counted, then: CHF back then, now: in today's money } for the whole face value of one coin, or null (no year, before 1960, no rate)
function coinThen(c) {
  const f = coinFace(c), first = CHF_PRICES[0], last = first + CHF_PRICES[1].length - 1; let y = /^\d{4}$/.test(String(c.year || "")) ? +c.year : 0;
  if (f == null || !c.cur || !y) return null;
  const t = COIN_FX[c.cur]; if (t && y < t[0] && y >= (COIN_AHEAD[c.cur] || 9999)) y = t[0];
  if (c.cur === "PLN" && y >= 1990 && y < 1995 && !coinOld(c)) y = 1995;   // new złoty dated 1990–94 only came out in 1995
  if (y < first) return null;
  const was = coinOld(c), cur = coinCur(c.cur), r = y > last ? (cur && cur[3] || COIN_GONE.includes(c.cur) ? 0 : coinRate(c.cur)) : fxIn(c.cur, y); if (!r) return null;
  const then = f * r / (was ? was[1] : 1);
  return { y, then, now: y > last ? then : then * CHF_PRICES[1][last - first] / CHF_PRICES[1][y - first] };
}
// can the coin still be used? Looked up 2027-01-01 (ECB table, Norges Bank, Riksbank, Danmarks Nationalbank, Central Bank of Iceland, Japan's Ministry of
// Finance, OeNB, Banco de España, Cayman Islands Monetary Authority, Royal Mint). "ok" = still valid, "ex" = the central bank still exchanges it, "no" = neither; "old", "gone": see coinUseGbp; "ask" = the Numista number is needed; null = not known, so nothing is said
const COIN_GONE = ["DDM", "YUD", "SUR", "CSK"];
const COIN_ENDED = { BEF: 2005, LUF: 2005, CYP: 2010, HRK: 2026, FIM: 2012, FRF: 2005, GRD: 2004, ITL: 2011, MTL: 2010, NLG: 2007, PTE: 2003, SKK: 2014, SIT: 2017, ESP: 2021 };   // the year from which nobody takes them
// years with two versions of the same coin: the Numista number (Catalogue number) tells which one (checked on numista.com 2027-01-02)
const COIN_TWO = {
  "GBP|0.05|1990": { ok: ["875", "43787", "79145"], old: ["874", "43785"] }, "GBP|0.1|1992": { ok: ["879", "44725", "102723"], old: ["17902", "44724"] },
  "GBP|0.5|1997": { ok: ["20700", "56363"], old: ["866", "41311"] }, "GBP|1|2016": { ok: ["100658"], old: ["79032", "70554", "87321", "87361"] },
  "NOK|0.5|1996": { ex: ["1442"], no: ["1439"] }
};
// British coins (looked up 2027-01-02): "old" = withdrawn, but UK banks often still take it; "gone" = no longer valid
function coinUseGbp(c, f, y) {
  const is = s => ({ s }), d = String(c.denom || "");
  if (!/^(united kingdom|uk|great britain|england|scotland|wales|)$/i.test(coinCountry(c).trim())) return null;   // Guernsey, Jersey, Isle of Man … have their own coins
  if (y < 1971) {
    if (y >= 1968 && [0.05, 0.1, 0.5].includes(f) && !/shilling|florin|crown/i.test(d)) return is("old");
    if (/sovereign|guinea/i.test(d) || /crown/i.test(d) && !/half|½|1\/2/i.test(d) || [0.02, 0.04].includes(f) && /penn|pence|\dp\b/i.test(d)) return null;   // crowns, gold and Maundy money are a case of their own
    return /shilling|florin|crown|farthing|half-?\s?penn|penn|pence|\dd\b/i.test(d) ? is("gone") : null;
  }
  if (f == null) return null;
  if (f === 0.005) return is("old");
  if (f === 0.01 || f === 0.02) return is("ok");
  if (f === 0.05) return is(y > 1990 ? "ok" : "old");
  if (f === 0.1) return is(y > 1992 ? "ok" : "old");
  if (f === 0.2) return y >= 1982 ? is("ok") : null;
  if (f === 0.5) return is(y > 1997 ? "ok" : "old");
  if (f === 1) return y >= 2017 ? is("ok") : y >= 1983 ? is("old") : null;
  return f === 2 && y >= 1998 ? is("ok") : null;
}
function coinUse(c) {
  const k = c.cur, f = coinFace(c), y = /^\d{4}$/.test(String(c.year || "")) ? +c.year : 0, is = s => ({ s }); if (!k) return null;
  if (COIN_GONE.includes(k)) return { s: "no", why: "the currency no longer exists" };
  if (COIN_ENDED[k]) return coinOld(c) ? is("no") : { s: "no", since: COIN_ENDED[k] };
  if (k === "EUR" || k === "USD") return is("ok");
  if (k === "KYD") return is("ok");   // Cayman Islands Monetary Authority: no coin has lost its value
  if (["EEK", "LVL", "LTL"].includes(k)) return is("ex");
  if (!y) return null;
  const two = COIN_TWO[k + "|" + f + "|" + y];
  if (two && (k !== "GBP" || coinUseGbp(c, f, y))) { const no = coinNumista(c), s = no && Object.keys(two).find(x => two[x].includes(no)); return s ? is(s) : no ? null : is("ask"); }
  if (k === "GBP") return coinUseGbp(c, f, y);
  if (f == null) return null;
  if (k === "DEM") return f === 2 && y === 1951 ? null : is("ex");
  if (k === "IEP") return y >= 1971 && f >= 0.01 ? is("ex") : null;
  if (k === "BGN") return y >= 1999 ? is("ex") : null;
  if (k === "ATS") return f >= 0.02 && f <= 20 && (y >= 1974 || y >= 1959 && f <= 1) ? is("ex") : null;
  if (k === "CHF") return y >= 1981 ? is(f >= 0.05 ? "ok" : "no") : null;
  if (k === "JPY") return y >= 1955 ? is("ok") : null;
  if (k === "SGD") return y >= 1967 ? is("ok") : null;   // Monetary Authority of Singapore (looked up 2027-01-02): all its notes and coins since 1967 are legal tender
  if (k === "INR") return y < 1957 ? null : f < 0.3 ? is("no") : f >= 0.5 && f <= 20 ? is("ok") : null;   // Reserve Bank of India (2027-01-02): 25 paise and less ended 30 June 2011, 50 paise to 20 rupees are legal tender
  if (k === "HKD") return y >= 1955 && f > 0.09 ? is("ok") : null;   // Hong Kong Monetary Authority (2027-01-02): flower coins, Queen's portrait coins and commemoratives are legal tender
  if (k === "ISK") return is(y >= 1981 && f >= 1 ? "ok" : "no");
  if (k === "DKK") return is(f >= 0.5 ? "ok" : "no");
  if (k === "SEK") return f < 1 ? is("no") : f <= 5 ? is(y >= 2016 ? "ok" : "no") : f === 10 && y >= 1991 ? is("ok") : null;
  if (k === "NOK") {
    if (f < 0.5) return is("no");
    if (f === 0.5) return y > 1996 ? is("ex") : y < 1996 ? is("no") : null;
    if (f === 1) return is(y >= 1997 ? "ok" : "no");
    if (f === 5) return y >= 1998 ? is("ok") : y >= 1963 ? is("ex") : null;
    if (f === 10) return y >= 1995 ? is("ok") : y >= 1983 ? is("ex") : null;
    return f === 20 && y >= 1994 ? is("ok") : null;
  }
  return null;
}
// the lines under the face value on the coin page
function coinWorthLines(c) {
  const f = coinFace(c), t = coinThen(c), u = coinUse(c), r = coinFaceRate(c), now = f != null && r && c.cur !== "CHF" ? aboutChf(f * r) : "", a = v => aboutChf(v).replace("≈", "about"), last = CHF_PRICES[0] + CHF_PRICES[1].length - 1, out = [];
  if (t && t.y <= last) out.push(c.cur === "CHF" ? "in today's money " + a(t.now) : "in " + t.y + " " + a(t.then) + ", in today's money " + a(t.now));
  if (u && u.s === "ok") out.push("still valid money" + (now ? ", " + now + " at today's rate" : ""));
  else if (u && u.s === "ex") out.push("can still be exchanged at the central bank" + (now ? ", " + now : ""));
  else if (u && u.s === "old") out.push("no longer valid, but many UK banks still take it from their customers" + (now ? ", " + now : ""));
  else if (u && u.s === "gone") out.push("no longer valid");
  else if (u && u.s === "ask") out.push("two versions were made that year: add the Numista number under Catalogue number to see whether yours is still money");
  else if (u) out.push("no longer exchangeable" + (u.since ? " (since " + u.since + " at the latest)" : u.why ? " (" + u.why + ")" : ""));
  else if (now && !(coinCur(c.cur) || [])[3] && !coinOld(c)) out.push(now + " at today's rate");
  return out;
}
const aboutChf = v => v > 0 && v < 0.005 ? "less than CHF 0.01" : "≈ CHF " + fmt2(v);
const coinQty = c => Math.max(1, parseInt(c.qty, 10) || 1);
const coinCountry = c => c.country || (coinCur(c.cur) || [])[2] || "";
const coinTitle = c => [c.denom || "Coin", c.year].filter(Boolean).join(" ");
const coinSum = list => list.reduce((a, c) => a + coinQty(c), 0);
const coinPaidChf = c => typeof c.paid === "number" ? c.paid * coinQty(c) * coinRate(c.paidCur || "CHF") : null;
const coinValueChf = c => typeof c.value === "number" ? c.value * coinQty(c) : null;
// Numista (da-v269; German pages since da-v270): the coin's own page when a Numista number (plain, or with "Numista"/"N#") is typed into Catalogue number, else a search for denomination, year and country
function coinNumista(c) {
  const cat = String(c.catNo || "").trim(), m = /numista\.com\/(?:\w+\/pieces)?(\d{1,7})\b/i.exec(cat) || /^#?\s*(\d{1,7})(?:\s*\(.*\))?$/.exec(cat) || /(?:numista(?:\s*(?:nr|no)\b\.?)?|(?<!\p{L})n)\s*#?\s*:?\s*(\d{1,7})\b/iu.exec(cat); // a plain number or a pasted link = Numista (da-v275/276)
  return m ? m[1] || m[2] || m[3] || "" : "";
}
function numistaUrl(c) {
  const no = coinNumista(c);
  if (no) return "https://de.numista.com/catalogue/pieces" + no + ".html";
  const land = coinCountry(c), q = [c.denom, c.year, land || (coinCur(c.cur) ? coinCurName(c.cur).replace(/\s*\(.*\)/, "") : c.cur)].filter(Boolean).join(" ");
  return "https://de.numista.com/catalogue/index.php?r=" + encodeURIComponent(q).replace(/%20/g, "+");
}
// catalogue numbers already used on your coins of the same currency and denomination (da-v272): suggestions, never filled in by themselves
function coinCatSuggest(d) {
  const den = denKey(d.denom); if (!d.cur || !den) return [];
  const by = {};
  (S.coins || []).forEach(c => { if (c.id === d.id || c.cur !== d.cur || denKey(c.denom) !== den || !String(c.catNo || "").trim()) return; const k = c.catNo.trim(); (by[k] = by[k] || []).push(c.year || "?"); });
  return Object.entries(by).map(([cat, years]) => ({ cat, years: [...new Set(years)].sort() }));
}
const coinCatSuggHtml = d => { if (String(d.catNo || "").trim()) return ""; const l = coinCatSuggest(d); if (!l.length) return "";
  return `<div class="small row" style="gap:6px;align-items:center;flex-wrap:wrap"><span class="muted">From your other ${esc(d.denom)} coins:</span>${l.map(x => `<button type="button" class="ghost tiny" data-catsugg="${esc(x.cat)}">Use ${esc(x.cat)}?</button><span class="muted">(${esc(x.years.join(", "))})</span>`).join("")}<span class="muted">Check on Numista that it's the same type.</span></div>`; };
const coinFree = c => !(typeof c.paid === "number" && c.paid > 0);
async function saveCoins() { await setConfig("coins", S.coins); }
async function loadCoins() { S.coins = await getConfig("coins") || []; S.coinsDel = await getConfig("coinsDeleted") || {}; const v = await getConfig("coinView") || {}; S.coinView = { sort: COIN_SORTS.some(x => x[0] === v.sort) ? v.sort : "cur", fold: v.fold || {} }; }

// ---- Collection › Coins ---- (da-v276: same coins together, sort, filter buttons, values, denomination dots, currencies fold)
const COIN_SORTS = [["cur", "Currency"], ["year", "Year"], ["value", "Value"], ["added", "Added last"]];
const COIN_FILL = { photo: ["no photo", c => !c.photo], value: ["no value", c => typeof c.value !== "number"], cat: ["no catalogue number", c => !String(c.catNo || "").trim()] };
const coinView = () => S.coinView = S.coinView || { sort: "cur", fold: {} };
const saveCoinView = () => setConfig("coinView", S.coinView).catch(() => {});   // only how the tab looks, not in the backup
const coinSrcKey = c => String(c.source || "").trim().toLowerCase();
const coinCount = n => n + (n === 1 ? " coin" : " coins");
const coinWorth = list => { const v = list.map(coinValueChf).filter(x => x != null); return v.length ? "CHF\u00a0" + fmt2(v.reduce((a, b) => a + b, 0)) : ""; };
// the round picture: the photo, else the denomination ("50" over "øre")
function coinDot(c) {
  if (c.photo) return `<img src="${esc(c.photo)}" alt="">`;
  const m = /^\s*([\d.,\/½¼¾]+(?:\s*[½¼¾])?)\s*(.*)$/.exec(String(c.denom || ""));
  if (!m) return '<span class="coinph" aria-hidden="true">●</span>';
  const u = m[2].trim();
  return `<span class="coinph" aria-hidden="true"><b>${esc(m[1].slice(0, 6))}</b>${u ? `<i>${esc(u.length > 8 ? u.slice(0, 6) + "." : u)}</i>` : ""}</span>`;
}
// filter buttons: only those that would make the list shorter (and the ones switched on, so they can be switched off)
function coinFilterHtml(all) {
  const f = S.coinF = S.coinF || {}, total = all.length;
  const chip = (kind, key, label, list) => { const on = f[kind] === key; return on || (list.length && list.length < total)
    ? `<button type="button" class="chipbtn${on ? " on" : ""}" aria-pressed="${on}" data-coinf="${kind}" data-key="${esc(key)}">${esc(label)} ${coinSum(list)}</button>` : ""; };
  const group = (kind, keyOf, nameOf) => {
    const by = {}; all.forEach(c => { const k = keyOf(c); if (k) (by[k] = by[k] || []).push(c); });
    if (f[kind] && !by[f[kind]]) by[f[kind]] = [];
    const keys = Object.keys(by).sort((a, b) => coinSum(by[b]) - coinSum(by[a]) || a.localeCompare(b, "de"));
    const few = S.coinAllF || keys.length <= 9 ? keys : keys.filter((k, i) => i < 8 || k === f[kind]);
    return few.map(k => chip(kind, k, by[k].length ? nameOf(by[k][0]) : k, by[k])).join("") + (few.length < keys.length ? `<button type="button" class="link small" data-coinallf>${keys.length - few.length} more</button>` : "");
  };
  const line = (label, html) => html ? `<div class="row small" style="gap:6px;align-items:center;flex-wrap:wrap"><span class="muted">${label}</span>${html}</div>` : "";
  return line("Country", group("land", coinCountry, coinCountry)) + line("From", group("src", coinSrcKey, c => String(c.source).trim()))
    + line("To fill in", Object.entries(COIN_FILL).map(([k, [l, test]]) => chip("fill", k, l, all.filter(test))).join(""));
}
// does the coin pass the search and the filter buttons?
function coinHit(c) {
  const q = norm(S.coinQ || ""), f = S.coinF || {};
  return (!q || norm([c.denom, c.year, coinCurName(c.cur), c.cur, coinCountry(c), c.source, c.seller, c.notes, c.mint, c.catNo].join(" ")).includes(q))
    && (!f.land || coinCountry(c) === f.land) && (!f.src || coinSrcKey(c) === f.src) && (!f.fill || COIN_FILL[f.fill][1](c));
}
// a coin just added must be visible in the list: drop a filter or search that hides it, open its currency
function coinShowNew(c) {
  if (!coinHit(c)) { S.coinQ = ""; S.coinF = {}; }
  const v = coinView(); if (v.fold[c.cur || ""]) { delete v.fold[c.cur || ""]; saveCoinView(); }
}
function coinsTabHtml(tabs) {
  const q = norm(S.coinQ || ""), all = S.coins || [], f = S.coinF = S.coinF || {}, view = coinView();
  const list = all.filter(coinHit), narrowed = !!(q || f.land || f.src || f.fill);
  const curs = new Set(all.map(c => c.cur || "")), lands = new Set(all.map(coinCountry).filter(Boolean));
  const row = (c, withCur) => {
    const v = coinValueChf(c), extra = [withCur ? coinCurName(c.cur) : "", c.grade === "unz" ? "unz/stgl" : c.grade, c.finish, c.source].filter(Boolean).join(" · ");
    return `<button type="button" class="coinrow" data-coin="${esc(c.id)}">${coinDot(c)}
      <span class="ct"><strong>${esc(coinTitle(c))}</strong>${coinQty(c) > 1 ? ` <span class="chip">×${coinQty(c)}</span>` : ""}${extra ? `<span class="small muted"> ${esc(extra)}</span>` : ""}</span>
      <span class="small muted">${v != null ? "CHF " + fmt2(v) : ""}</span></button>`;
  };
  // several entries of one denomination: one block, a button per year
  const block = l => {
    // a year that is there twice gets what differs: mint mark, finish, country, condition (else a number)
    const same = c => l.filter(x => String(x.year || "") === String(c.year || "")), used = {};
    const btn = c => {
      const diff = same(c).length < 2 ? [] : [x => x.mint, x => x.finish, coinCountry, x => x.grade].filter(g => new Set(same(c).map(x => g(x) || "")).size > 1).map(g => g(c)).filter(Boolean);
      let t = [c.year || "no year"].concat(diff).join(" "); used[t] = (used[t] || 0) + 1; if (used[t] > 1) t += " (" + used[t] + ")";
      t += coinQty(c) > 1 ? " ×" + coinQty(c) : "";
      return `<button type="button" class="chipbtn" data-coin="${esc(c.id)}" aria-label="${esc((c.denom || "Coin") + " " + t)}">${esc(t)}</button>`; };
    return `<div class="coinrow">${coinDot(l.find(c => c.photo) || l[0])}
      <span class="ct"><strong>${esc(String(l[0].denom || "").trim() || "No denomination")}</strong> <span class="small muted">${coinCount(coinSum(l))}</span><span class="coinyears">${l.map(btn).join("")}</span></span>
      <span class="small muted">${coinWorth(l)}</span></div>`;
  };
  const byYear = (a, b) => (+a.year || 9999) - (+b.year || 9999);
  let body;
  if (view.sort === "cur") {
    const groups = {}; list.forEach(c => (groups[c.cur || ""] = groups[c.cur || ""] || []).push(c));
    body = Object.keys(groups).sort((a, b) => coinCurName(a).localeCompare(coinCurName(b), "de")).map(k => {
      const den = {}; groups[k].forEach(c => { const x = denKey(c.denom); (den[x] = den[x] || []).push(c); });
      const parts = Object.values(den).sort((a, b) => (coinFace(a[0]) ?? 1e9) - (coinFace(b[0]) ?? 1e9) || String(a[0].denom || "").localeCompare(String(b[0].denom || "")));
      const shut = !narrowed && !!view.fold[k], sum = `<span class="muted small">${[coinCount(coinSum(groups[k])), coinWorth(groups[k])].filter(Boolean).join(" · ")}</span>`;
      const head = narrowed ? `<div class="cardhead"><h3>${esc(coinCurName(k))}</h3>${sum}</div>`
        : `<h3 class="coinhead"><button type="button" data-coinfold="${esc(k)}" aria-expanded="${!shut}"><span><span class="tri" aria-hidden="true">${shut ? "▸" : "▾"}</span> ${esc(coinCurName(k))}</span>${sum}</button></h3>`;
      return `<div class="card stack coingroup" style="gap:4px">${head}${shut ? "" : parts.map(l => l.length > 1 ? block(l.sort(byYear)) : row(l[0])).join("")}</div>`;
    }).join("");
  } else {
    const by = { year: byYear, value: (a, b) => (coinValueChf(b) ?? -1) - (coinValueChf(a) ?? -1), added: (a, b) => String(b.createdAt || "").localeCompare(String(a.createdAt || "")) }[view.sort];
    body = list.length ? `<div class="card stack coingroup" style="gap:4px">${list.slice().sort((a, b) => by(a, b) || byYear(a, b)).map(c => row(c, true)).join("")}</div>` : "";
  }
  return `<div class="row between"><div><h2>Collection</h2><p class="lede hide-phone">Coins that came your way: from trips, gifts and change.</p></div>
      <button class="primary" id="newcoin">Add coin</button></div>${tabs}
    ${all.length ? `<p class="small" style="margin:0"><strong>${coinSum(all)}</strong> ${coinSum(all) === 1 ? "coin" : "coins"} · ${curs.size} ${curs.size === 1 ? "currency" : "currencies"} · ${lands.size} ${lands.size === 1 ? "country" : "countries"}${coinWorth(all) ? ` · <strong>${coinWorth(all)}</strong>` : ""} <span class="muted">· more in Stats (pick Coins)</span></p>
      <div class="filters two-col"><label class="q"><span class="l">Search</span><input id="coinq" type="search" placeholder="e.g. Mark, 1971, Malta, gift" value="${esc(S.coinQ || "")}"></label>
        <label><span class="l">Sort by</span><select id="coinsort">${COIN_SORTS.map(([k, l]) => `<option value="${k}"${view.sort === k ? " selected" : ""}>${l}</option>`).join("")}</select></label></div>
      ${coinFilterHtml(all)}
      ${narrowed ? `<p class="small" style="margin:0">Showing <strong>${coinSum(list)}</strong> of ${coinCount(coinSum(all))}${coinWorth(list) ? " · " + coinWorth(list) : ""} · <button type="button" class="link" id="coinclear">Show all</button></p>` : ""}
      <div id="coinlist" class="stack" style="gap:12px">${body || '<p class="muted">No coin matches.</p>'}</div>`
    : `<div class="empty"><h3>No coins yet</h3><p>Add the coins you have: currency, denomination and year are enough.</p><div class="row" style="justify-content:center;margin-top:12px"><button class="primary" id="newcoin2">Add coin</button></div></div>`}`;
}
function bindCoinsTab() {
  const add = () => { S.coinId = null; S.coinEdit = true; S.coinDraft = { qty: 1, cur: coinLastCur() }; nav("coin"); };
  $("#newcoin") && ($("#newcoin").onclick = add); $("#newcoin2") && ($("#newcoin2").onclick = add);
  document.querySelectorAll("[data-coin]").forEach(b => b.onclick = () => { S.coinId = b.dataset.coin; S.coinEdit = false; S.coinUndo = null; nav("coin"); });
  document.querySelectorAll("[data-coinf]").forEach(b => b.onclick = () => { const k = b.dataset.coinf; const key = b.dataset.key; S.coinF[k] = S.coinF[k] === key ? "" : key; renderKeep();
    const n = [...document.querySelectorAll("[data-coinf]")].find(x => x.dataset.coinf === k && x.dataset.key === key); if (n) n.focus({ preventScroll: true }); });
  document.querySelectorAll("[data-coinfold]").forEach(b => b.onclick = () => {
    const k = b.dataset.coinfold, v = coinView(); if (v.fold[k]) delete v.fold[k]; else v.fold[k] = true;
    saveCoinView(); renderKeep(); const n = [...document.querySelectorAll("[data-coinfold]")].find(x => x.dataset.coinfold === k); if (n) n.focus({ preventScroll: true });
  });
  const more = document.querySelector("[data-coinallf]"); if (more) more.onclick = () => { S.coinAllF = true; renderKeep(); };
  $("#coinsort") && ($("#coinsort").onchange = e => { coinView().sort = e.target.value; saveCoinView(); renderKeep(); $("#coinsort").focus({ preventScroll: true }); });
  $("#coinclear") && ($("#coinclear").onclick = () => { S.coinQ = ""; S.coinF = {}; render(); });
  $("#coinq") && ($("#coinq").oninput = e => {
    S.coinQ = e.target.value; const pos = e.target.selectionStart;
    render(); const i = $("#coinq"); if (i) { i.focus(); try { i.setSelectionRange(pos, pos); } catch (x) {} }
  });
}

// ---- one coin: its page, or the form to add or change it ----
VIEWS.coin = {
  html() {
    const c = S.coinId ? (S.coins || []).find(x => x.id === S.coinId) : null;
    if (!S.coinEdit && c) return coinPageHtml(c);
    if (!S.coinEdit && !c) return `<div class="empty"><h3>Coin not found</h3><p><button id="coinback">Back to Coins</button></p></div>`;
    const d = S.coinDraft || Object.assign({}, c || { qty: 1 });
    S.coinDraft = d;
    const opt = (list, cur) => list.map(([k, l]) => `<option value="${esc(k)}"${(cur || "") === k ? " selected" : ""}>${esc(l)}</option>`).join("");
    const payCurs = [...new Set(["CHF", "EUR", "SEK", "NOK", "GBP", "USD", "DKK"].concat(d.cur && coinCur(d.cur) && !coinCur(d.cur)[3] ? [d.cur] : []).concat(d.paidCur ? [d.paidCur] : []))];
    const more = d.grade || d.finish || d.country || d.mint || d.catNo || coinCatSuggest(d).length;
    return `<div class="row between"><div><h2>${c ? "Edit coin" : "Add coin"}</h2><p class="lede">Currency, denomination and year are enough; everything else is up to you.</p></div><button id="coinback">Back</button></div>
      <div class="card stack">
        <div class="grid-form">
          <label class="wide"><span class="l">Currency</span><input id="k-cur" list="coincurs" autocomplete="off" value="${esc(coinCurLabel(d.cur))}" placeholder="e.g. Deutsche Mark (DM), Norwegian krone"></label>
          <datalist id="coincurs">${COIN_CURRENCIES.map(x => `<option value="${esc(x[1] + " (" + x[0] + ")")}"></option>`).join("")}</datalist>
          <label><span class="l">Denomination</span><input id="k-denom" value="${esc(d.denom || "")}" placeholder="e.g. 2 Mark, 50 pence"></label>
          <div class="wide" id="k-denoms">${coinDenomHtml(d)}</div>
          <label><span class="l">Year</span><input id="k-year" inputmode="numeric" maxlength="4" value="${esc(d.year || "")}" placeholder="e.g. 1971"></label>
          <label><span class="l">How many</span><input id="k-qty" type="number" min="1" inputmode="numeric" value="${esc(d.qty || 1)}"></label>
          <label><span class="l">Where it came from</span><input id="k-source" list="coinsrc" value="${esc(d.source || "")}" placeholder="Trip, gift, change …"></label>
          <datalist id="coinsrc">${COIN_SOURCES.map(s => `<option value="${esc(s)}"></option>`).join("")}</datalist>
          <div class="wide row" style="gap:8px;align-items:center;flex-wrap:wrap"><input type="file" accept="image/*" id="k-photofile" hidden>
            <button type="button" class="ghost" id="k-photo">${d.photo ? "Change photo" : "Add photo"}</button>
            ${d.photo ? `<img src="${esc(d.photo)}" alt="" style="height:56px;border-radius:6px"><button type="button" class="ghost" id="k-photodel">Remove photo</button>` : '<span class="small muted">Front and back side by side fits in one photo.</span>'}</div>
          <label><span class="l">Price paid (each)</span><input id="k-paid" inputmode="decimal" value="${esc(typeof d.paid === "number" ? d.paid : "")}" placeholder="empty = free"></label>
          <label><span class="l">Paid in</span><select id="k-paidcur">${opt(payCurs.map(k => [k, k]), d.paidCur || "CHF")}</select></label>
          <label><span class="l">When</span><input id="k-paiddate" type="date" value="${esc(d.paidDate || "")}"></label>
          <label><span class="l">Bought from</span><input id="k-seller" list="coinsellers" value="${esc(d.seller || "")}" placeholder="shop, seller or website"></label>
          <datalist id="coinsellers">${[...new Set((S.coins || []).map(c => c.seller).concat(S.comics.map(c => c.source)).map(x => String(x || "").trim()).filter(Boolean))].sort((a, b) => a.localeCompare(b, "de")).slice(0, 200).map(x => `<option value="${esc(x)}"></option>`).join("")}</datalist>
          <label><span class="l">Value now (CHF, each) <a href="#" id="k-numista" class="small" style="text-transform:none;letter-spacing:0">Search on Numista</a></span><input id="k-value" inputmode="decimal" value="${esc(typeof d.value === "number" ? d.value : "")}" placeholder="e.g. 2"></label>
          <label class="wide"><span class="l">Notes</span><textarea id="k-notes" rows="2">${esc(d.notes || "")}</textarea></label>
        </div>
        <details${more ? " open" : ""}><summary><strong>More details</strong> <span class="small muted">condition, finish, country, mint mark, catalogue number</span></summary>
          <div class="grid-form" style="margin-top:10px">
            <label><span class="l">Condition <a href="#" id="k-gradehelp" class="small" style="text-transform:none;letter-spacing:0" aria-expanded="false">? How to judge</a></span><select id="k-grade"><option value="">–</option>${opt(COIN_GRADES, d.grade)}</select></label>
            <label><span class="l">Finish</span><select id="k-finish">${opt(COIN_FINISH, d.finish)}</select></label>
            <div class="wide small card stack" id="k-gradeguide" hidden style="gap:6px;padding:12px">${COIN_GRADE_GUIDE}</div>
            <label><span class="l">Country</span><input id="k-country" value="${esc(d.country || "")}" placeholder="${esc((coinCur(d.cur) || [])[2] || "from the currency")}"></label>
            <label><span class="l">Mint mark</span><input id="k-mint" value="${esc(d.mint || "")}" placeholder="e.g. D, F, G, J"></label>
            <label><span class="l">Catalogue number</span><input id="k-cat" value="${esc(d.catNo || "")}" placeholder="Numista number, e.g. 1234 (or KM# 116)"></label>
            <div class="wide" id="k-catsugg">${coinCatSuggHtml(d)}</div>
          </div></details>
        <div class="row"><button class="primary" id="k-save">${c ? "Save changes" : "Save coin"}</button><button id="k-saveadd" type="button">Save and add another</button>${c ? '<button class="danger" id="k-del">Delete</button>' : ""}</div>
      </div>`;
  },
  bind() {
    const c = S.coinId ? (S.coins || []).find(x => x.id === S.coinId) : null;
    const back = () => { S.coinUndo = null; if (c && S.coinEdit) { S.coinEdit = false; S.coinDraft = null; render(); window.scrollTo(0, 0); return; } S.coinDraft = null; S.colTab = "coins"; nav("collection"); };
    $("#coinback") && ($("#coinback").onclick = back);
    if (!S.coinEdit) {
      $("#coinnumista") && ($("#coinnumista").onclick = () => window.open(numistaUrl(c), "_blank", "noopener"));
      const plus = async n => { const cur = (S.coins || []).find(x => x.id === c.id) || c;   // the saved coin, so quick taps add up
        const q = Math.max(1, coinQty(cur) + n); if (q === coinQty(cur)) { S.coinUndo = null; render(); return; }
        const out = Object.assign({}, cur, { qty: q, updatedAt: new Date().toISOString() });
        S.coins = S.coins.map(x => x.id === c.id ? out : x);
        try { await saveCoins(); } catch (x) { toast(errText(x)); return; }
        S.coinUndo = n > 0 ? c.id : null; toast(n > 0 ? "Now " + q + " of this coin" : "Back to " + q); render(); };
      $("#coinplus") && ($("#coinplus").onclick = () => plus(1));
      $("#coinundo") && ($("#coinundo").onclick = () => plus(-1));
      $("#coinedit") && ($("#coinedit").onclick = () => { S.coinUndo = null; S.coinEdit = true; S.coinDraft = Object.assign({}, c); render(); window.scrollTo(0, 0); });
      return;
    }
    const d = S.coinDraft;
    const num = v => { const t = String(v || "").trim().replace(",", "."); if (!t) return ""; const n = parseFloat(t); return isFinite(n) ? n : ""; };
    const grab = () => {
      d.cur = coinCurFrom($("#k-cur").value); d.denom = $("#k-denom").value.trim(); d.year = $("#k-year").value.trim();
      d.qty = Math.max(1, parseInt($("#k-qty").value, 10) || 1); d.source = $("#k-source").value.trim();
      d.paid = num($("#k-paid").value); d.paidCur = $("#k-paidcur").value; d.paidDate = $("#k-paiddate").value; d.seller = $("#k-seller").value.trim();
      d.value = num($("#k-value").value); d.notes = $("#k-notes").value.trim();
      d.grade = $("#k-grade").value; d.finish = $("#k-finish").value; d.country = $("#k-country").value.trim(); d.mint = $("#k-mint").value.trim(); d.catNo = $("#k-cat").value.trim();
    };
    $("#k-gradehelp").onclick = e => { e.preventDefault(); const g = $("#k-gradeguide"); g.hidden = !g.hidden; e.target.setAttribute("aria-expanded", String(!g.hidden)); };
    $("#k-numista").onclick = e => { e.preventDefault(); grab(); window.open(numistaUrl(d), "_blank", "noopener"); };
    $("#k-photo").onclick = () => $("#k-photofile").click();
    $("#k-photofile").onchange = async e => { const f = e.target.files[0]; if (!f) return; grab(); try { d.photo = await photoToCover(f); toast("Photo added: tap Save to keep it"); render(); } catch (x) { toast("That photo couldn't be read"); } };
    $("#k-photodel") && ($("#k-photodel").onclick = () => { grab(); d.photo = ""; render(); });
    const catSugg = () => { const box = $("#k-catsugg"); if (!box) return; box.innerHTML = coinCatSuggHtml(d);
      if (box.innerHTML) { const det = box.closest("details"); if (det) det.open = true; }
      box.querySelectorAll("[data-catsugg]").forEach(b => b.onclick = () => { $("#k-cat").value = b.dataset.catsugg; grab(); catSugg(); }); };
    catSugg();
    const denoms = () => { const box = $("#k-denoms"); if (!box) return; box.innerHTML = coinDenomHtml(d);
      box.querySelectorAll("[data-denom]").forEach(b => b.onclick = () => { $("#k-denom").value = b.dataset.denom; grab(); denomOn(); catSugg(); }); };
    denoms();
    // only move the highlight here: rebuilding the buttons while a button is being tapped would swallow that tap (review 2026-12-29)
    const denomOn = () => document.querySelectorAll("#k-denoms [data-denom]").forEach(b => b.classList.toggle("on", denKey(b.dataset.denom) === denKey(d.denom)));
    $("#k-denom").addEventListener("change", () => { grab(); catSugg(); denomOn(); });
    $("#k-cat").addEventListener("input", () => { grab(); catSugg(); });
    $("#k-cur").onchange = () => { grab(); catSugg(); denoms(); const i = $("#k-country"); if (i) i.placeholder = (coinCur(d.cur) || [])[2] || "from the currency"; };
    const save = async another => {
      const btn = $("#k-save"), btn2 = $("#k-saveadd"); if (btn.disabled) return;
      grab();
      if (!d.cur && !d.denom) { toast("Give at least the currency or the denomination"); return; }
      d.id = d.id || newId(); btn.disabled = true; btn2.disabled = true;   // a second tap while saving must not make a second coin
      const now = new Date().toISOString(), out = Object.assign({}, d, { updatedAt: now, createdAt: d.createdAt || now });
      Object.keys(out).forEach(k => { if (out[k] === "" || out[k] == null) delete out[k]; });
      S.coins = (S.coins || []).filter(x => x.id !== out.id).concat([out]);
      try { await saveCoins(); } catch (x) { btn.disabled = false; btn2.disabled = false; toast(errText(x)); return; }
      if (!c) coinShowNew(out);
      if (another) {   // da-v273: a fresh form that keeps currency, where it came from, seller and date
        toast((c ? "Saved" : "Coin added") + ": next one");
        S.coinId = null; S.coinEdit = true; S.coinDraft = { qty: 1, cur: d.cur, source: d.source, seller: d.seller, paidDate: d.paidDate, paidCur: d.paidCur };
        render(); window.scrollTo(0, 0); const i = $("#k-denom"); if (i) i.focus(); return;
      }
      toast(c ? "Saved" : "Coin added"); S.coinId = out.id; S.coinEdit = false; S.coinDraft = null; render(); window.scrollTo(0, 0);
    };
    $("#k-save").onclick = () => save(false);
    $("#k-saveadd").onclick = () => save(true);
    $("#k-del") && ($("#k-del").onclick = async () => {
      if (!confirm("Delete this coin?")) return;
      S.coins = S.coins.filter(x => x.id !== c.id); S.coinsDel = Object.assign({}, S.coinsDel, { [c.id]: new Date().toISOString() });
      try { await saveCoins(); await setConfig("coinsDeleted", S.coinsDel); } catch (x) { toast(errText(x)); return; }
      toast("Coin deleted"); S.coinId = null; S.coinEdit = false; S.coinDraft = null; S.colTab = "coins"; nav("collection");
    });
  }
};
function coinPageHtml(c) {
  const row = (k, v) => v || v === 0 ? `<dt>${esc(k)}</dt><dd>${v}</dd>` : "";
  const f = coinFace(c), was = coinOld(c), ref = COIN_REFORM[c.cur];
  const why = was ? fmt2(was[1]).replace(/\.00$/, "") + " " + was[2] + " = 1 new" : ref && !+c.year ? "counted as new money: without a year the app can't tell it from " + ref[2] : "";
  const face = f != null ? [esc((c.cur || "") + " " + fmt2(f)) + (was ? " (" + esc(was[2]) + ")" : "")].concat(coinWorthLines(c).concat(why || []).map(x => `<span class="muted">${esc(x[0].toUpperCase() + x.slice(1))}</span>`)).join("<br>") : coinWorthLines(c).map(x => esc(x[0].toUpperCase() + x.slice(1))).join("<br>");
  const paid = typeof c.paid === "number" ? esc(money(c.paid, c.paidCur || "CHF")) + (coinQty(c) > 1 ? " each" : "") + (c.paidDate ? ` <span class="muted">(${esc(niceDate(c.paidDate))})</span>` : "") : "nothing (free)";
  return `<div class="row between"><div><h2>${esc(coinTitle(c))}</h2><p class="lede">${esc([coinCurName(c.cur), coinCountry(c)].filter(Boolean).join(" · "))}</p></div>
      <div class="row"><button id="coinback">Back</button><button id="coinnumista" type="button">Look up on Numista</button><button id="coinplus" type="button" title="One more of this coin">+1</button>${S.coinUndo === c.id && coinQty(c) > 1 ? '<button id="coinundo" type="button" class="ghost">Undo +1</button>' : ""}<button class="primary" id="coinedit">Edit</button></div></div>
    <div class="card stack">
      ${c.photo ? `<img src="${esc(c.photo)}" alt="Photo of the coin" style="max-width:100%;max-height:360px;object-fit:contain;border-radius:8px;justify-self:start">` : ""}
      <dl class="facts">${[row("Currency", esc(coinCurLabel(c.cur))), row("Denomination", esc(c.denom)), row("Year", esc(c.year)), row("How many", coinQty(c) > 1 ? coinQty(c) : ""),
        row("Face value", face), row("Country", esc(coinCountry(c))), row("Where it came from", esc(c.source)), row("Paid", paid), row("Bought from", esc(c.seller)),
        row("Value now", typeof c.value === "number" ? "CHF " + fmt2(c.value) + (coinQty(c) > 1 ? " each, CHF " + fmt2(c.value * coinQty(c)) + " together" : "") : ""),
        row("Condition", esc((COIN_GRADES.find(g => g[0] === c.grade) || [])[1] || "")), row("Finish", esc(c.finish ? (COIN_FINISH.find(g => g[0] === c.finish) || [])[1] : "")),
        row("Mint mark", esc(c.mint)), row("Catalogue number", esc(c.catNo)), row("Notes", esc(c.notes))].join("")}</dl>
    </div>`;
}

// ---- Stats › Collection: the Coins card ----
function coinStatsCard(card) {
  const all = S.coins || []; if (!all.length) return "";
  const n = coinSum(all);
  return card("Coins", n + (n === 1 ? " coin" : " coins"), coinStatsBody(all) + "");
}
function coinStatsBody(all) {
  const n = coinSum(all), curs = {}, decades = {}, faces = {};
  all.forEach(c => {
    const q = coinQty(c), k = c.cur || ""; curs[k] = (curs[k] || 0) + q;
    if (/^\d{4}$/.test(String(c.year || ""))) { const d = String(c.year).slice(0, 3) + "0s"; decades[d] = (decades[d] || 0) + q; }
    const f = coinFace(c); if (f != null && k) { const o = coinOld(c), t = faces[k + (o ? "|old" : "")] = faces[k + (o ? "|old" : "")] || { k, o, n: 0, now: 0, with: 0, no: 0 }, w = coinThen(c); t.n += f * q; if (w) { t.now += w.now * q; t.with += q; } else t.no += q; }
  });
  const val = all.map(coinValueChf).filter(v => v != null), paid = all.map(coinPaidChf).filter(v => v != null);
  const free = coinSum(all.filter(coinFree)), noVal = coinSum(all.filter(c => coinValueChf(c) == null));
  const bars = list => { const max = Math.max(1, ...list.map(x => x[1])); return '<div class="hbars">' + list.map(([l, v]) => `<div class="hbar" title="${esc(l)}: ${v}"><span class="lab">${esc(l)}</span><span class="track"><span class="fill owned" style="width:${(v / max * 100).toFixed(1)}%"></span></span><span class="small">${v}</span></div>`).join("") + "</div>"; };
  const curRows = Object.entries(curs).sort((a, b) => b[1] - a[1]).map(([k, v]) => [coinCurName(k), v]);
  const decRows = Object.entries(decades).sort((a, b) => a[0].localeCompare(b[0]));
  let faceChf = 0, faceNo = 0;
  const faceRows = Object.values(faces).sort((a, b) => coinCurName(a.k).localeCompare(coinCurName(b.k), "de") || (a.o ? 1 : 0) - (b.o ? 1 : 0)).map(({ k, o, n: v, now, with: w, no }) => {
    faceChf += now; faceNo += no;
    return `<tr><td>${esc(coinCurName(k))}${o ? " · " + esc(o[2]) : ""}</td><td>${esc(k)} ${fmt2(v)}</td><td>${w ? (now < 0.005 ? "&lt; 0.01" : fmt2(now)) + (no ? ` <span class="muted">(${no} not counted)</span>` : "") : "–"}</td></tr>`; });
  const tile = (big, small) => `<div class="stat"><div class="v">${big}</div><div class="k">${small}</div></div>`;
  return `
    <div class="row" style="gap:18px">${tile(n, n === 1 ? "coin" : "coins")}${tile(Object.keys(curs).length, "currencies")}${tile(new Set(all.map(coinCountry).filter(Boolean)).size, "countries")}
      ${tile("CHF " + fmt2(val.reduce((a, b) => a + b, 0)), "value now" + (noVal ? ` (${noVal} without a value)` : ""))}${tile("CHF " + fmt2(paid.reduce((a, b) => a + b, 0)), "paid · " + free + " free")}</div>
    <div class="two"><div><div class="small"><strong>By currency</strong></div>${bars(curRows)}</div>${decRows.length ? `<div><div class="small"><strong>By decade</strong></div>${bars(decRows)}</div>` : ""}</div>
    ${faceRows.length ? `<details class="small"><summary><strong>Face value</strong> in today's money: ${aboutChf(faceChf)}${faceNo ? ` (${faceNo} ${faceNo === 1 ? "coin" : "coins"} not counted)` : ""}</summary><div class="tablewrap"><table class="moneytab"><thead><tr><th>Currency</th><th>Face value</th><th>Today, CHF</th></tr></thead><tbody>${faceRows.join("")}</tbody></table></div>
      <p class="muted" style="margin:4px 0 0">What the coins say on them, added up: a curiosity, not what they're worth. Each coin is changed into francs at the rate of the year on it, then Swiss inflation up to ${CHF_PRICES[0] + CHF_PRICES[1].length - 1} is added: what that money would buy in Switzerland today. Not counted: coins without a year, from before 1960 or without a usable old rate. Face value comes from the denomination ("50 Pfennig" = DM 0.50).</p></details>` : ""}`;
}
// ---- Stats with "Coins" picked (da-v271): every tab gets its own coin view ----
function coinStatsTab(tab, card, note) {
  const all = S.coins || [];
  const go = `<p class="small" style="margin:0"><button type="button" class="link" data-coinsrc="">Open Collection › Coins</button></p>`;
  if (tab === "reading" || tab === "stories") return `<div class="empty"><h3>Not for coins</h3><p>${tab === "reading" ? "Reading" : "Stories"} is about comics and books. Pick Comics, Books or All above.</p></div>`;
  if (!all.length) return `<div class="empty"><h3>No coins yet</h3><p>Add them in Collection › Coins.</p></div>`;
  const row = c => `<li><button type="button" class="link" data-coin="${esc(c.id)}">${esc(coinTitle(c))}</button> <span class="muted">${esc(coinCurName(c.cur))}${coinQty(c) > 1 ? " · ×" + coinQty(c) : ""}</span>${coinValueChf(c) != null ? ` <span class="muted">· CHF ${fmt2(coinValueChf(c))}</span>` : ""}</li>`;
  if (tab === "overview") {
    const latest = all.slice().sort((a, b) => String(b.createdAt || "").localeCompare(String(a.createdAt || ""))).slice(0, 5);
    return card("Coins", coinSum(all) + (coinSum(all) === 1 ? " coin" : " coins"), coinStatsBody(all) + go) + card("Added last", "", `<ol class="toplist">${latest.map(row).join("")}</ol>`);
  }
  if (tab === "collection") {
    const top = all.filter(c => coinValueChf(c) != null).sort((a, b) => coinValueChf(b) - coinValueChf(a)).slice(0, 10);
    return coinStatsCard(card) + (top.length ? card("Most valuable", "CHF, value now", `<ol class="toplist">${top.map(row).join("")}</ol>`) : "");
  }
  // money: spending by month or year, and who you bought from
  const per = coinSpentByMonth(), yNow = String(new Date().getFullYear()), allT = (S.statRange || "year") === "all";
  const inRange = Object.keys(per).filter(k => allT || k.startsWith(yNow)).reduce((a, k) => a + per[k], 0);
  const paidAll = all.map(coinPaidChf).filter(v => v != null).reduce((a, b) => a + b, 0), noDate = all.filter(c => coinPaidChf(c) && !String(c.paidDate || "").trim()).length;
  const spent = card("Spent on coins", rangeSwitch(), `<div class="small"><strong>CHF ${fmt2(inRange)}</strong> <span class="muted">${allT ? "in all" : "in " + yNow} · CHF ${fmt2(paidAll)} paid altogether</span></div>${timeBars(per, "CHF spent on coins", "", "k", n => "CHF " + fmt2(n))}${note("By the date paid." + (noDate ? " " + noDate + (noDate === 1 ? " coin has" : " coins have") + " a price but no date, so " + (noDate === 1 ? "it isn't" : "they aren't") + " in the bars." : ""))}`);
  const by = {}; all.forEach(c => { const v = String(c.seller || "").trim(); if (!v) return; const k = v.toLowerCase(), t = by[k] = by[k] || { name: v, n: 0, chf: 0 }; t.n += coinQty(c); t.chf += coinPaidChf(c) || 0; });
  const rows = Object.values(by).sort((a, b) => b.chf - a.chf || b.n - a.n), max = Math.max(1, ...rows.map(x => x.n));
  const sellers = card("Bought from", rows.length + (rows.length === 1 ? " seller" : " sellers"), rows.length ? `<div class="hbars">${rows.map(x => `<button class="hbar" data-coinsrc="${esc(x.name)}" title="${esc(x.name)}: ${x.n} · CHF ${fmt2(x.chf)}"><span class="lab">${esc(x.name)}</span><span class="track"><span class="fill" style="width:${(x.n / max * 100).toFixed(1)}%"></span></span><span class="n">${x.n}<small class="muted"> · ${fmt2(x.chf)}</small></span></button>`).join("")}</div>${note("Tap a seller to see its coins.")}` : note("Type a seller into “Bought from” on a coin to see it here."));
  const free = coinSum(all.filter(coinFree));
  return spent + `<div class="two">${sellers}${card("Free coins", "", `<div class="small"><strong>${free}</strong> of ${coinSum(all)} cost you nothing (gifts, change, found).</div>`)}</div>`;
}
// Stats › Money › Spending: what was paid for coins, by month of the date paid (CHF)
function coinSpentByMonth() { const per = {}; (S.coins || []).forEach(c => { const p = coinPaidChf(c), d = String(c.paidDate || "").slice(0, 7); if (p && d.length === 7) per[d] = (per[d] || 0) + p; }); return per; }

// a Stats list of what you bought in one month: the coins paid for then are named under it (they aren't comics or books)
function coinPickNote(pick) {
  const sm = /^src\|(.*)\|a$/.exec(String(pick || ""));
  if (sm) { const k = sm[1].trim().toLowerCase(), list = (S.coins || []).filter(c => String(c.seller || "").trim().toLowerCase() === k); return list.length ? `<p class="small" style="margin:0 0 8px">Also from there: ${list.map(c => esc(coinTitle(c) + " (" + coinCurName(c.cur) + ")")).join(", ")}, in Collection › Coins.</p>` : ""; }
  const m = /^added\|(\d{4}(?:-\d{2})?)\|a$/.exec(String(pick || "")); if (!m) return "";
  const list = (S.coins || []).filter(c => coinPaidChf(c) && String(c.paidDate || "").startsWith(m[1])); if (!list.length) return "";
  return `<p class="small" style="margin:0 0 8px">Also bought then: ${list.map(c => esc(coinTitle(c) + " (" + coinCurName(c.cur) + ")")).join(", ")}, CHF ${fmt2(list.reduce((a, c) => a + coinPaidChf(c), 0))}, in Collection › Coins.</p>`;
}
// ---- backup ----
// restore: a coin from the backup comes in when it's missing here or newer; one deleted here after it was saved stays deleted
async function restoreCoins(b) {
  if (!Array.isArray(b.coins) && !(b.coinsDeleted && typeof b.coinsDeleted === "object")) return 0;
  const del = Object.assign({}, b.coinsDeleted || {}, S.coinsDel || {}), by = new Map((S.coins || []).map(x => [x.id, x])); let n = 0;
  (b.coins || []).forEach(x => {
    if (!x || !x.id) return;
    if (del[x.id] && del[x.id] >= String(x.updatedAt || "")) return;
    const h = by.get(x.id); if (!h || String(x.updatedAt || "") > String(h.updatedAt || "")) { by.set(x.id, x); n++; }
  });
  [...by.keys()].forEach(id => { const h = by.get(id); if (del[id] && del[id] >= String(h.updatedAt || "")) by.delete(id); });
  S.coins = [...by.values()]; S.coinsDel = del;
  await saveCoins(); await setConfig("coinsDeleted", del);
  return n;
}
