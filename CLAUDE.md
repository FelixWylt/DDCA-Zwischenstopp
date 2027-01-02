# Notes for Claude (read before working on this repo)

## About the user
- Not a programmer. Write in plain language and say where new buttons are in the app.
- The app's data lives only on the user's phone (IndexedDB, DuckDuckGo browser on a Fairphone 5).
  Anything that needs their data (prices, entries) is given to them as text to paste or type in.

## Time estimates (the user has asked for this several times — follow it every time)
1. **Before starting** any job, give an estimate in real time as a range, plus how sure you are. EVERY job, also checks,
   lookups in the backup/catalogue and research before an answer, and also when the user's go comes with new data
   (a pasted table): the estimate comes in the first message, before any tool call (2026-11-22: forgotten several times).
   Estimate at Claude's own pace, not a person's. Base it on the log below: Claude tends to estimate too HIGH.
   State waiting separately (GitHub Actions network probe: about 1 minute; the user's replies don't count).
   **Format (the user's wish, 2026-11-26):** the waiting goes inside the total, e.g. "3–4 min (including 2–3 min of waiting)";
   the same for the real time ("2–3 min (including about 2.5 min of waiting)"). Never "under 1 min + ~2–3 min waiting".
2. **Measure from the user's message time** (system reminder, minute precision) to the commit time
   (`git log -1 --format=%ad --date=format:%H:%M:%S`). Don't start the clock at your first command:
   that misses the thinking/writing before it. Give a range where the minute precision matters.
3. **After every job** (also lookups, checks and stopped research, not only after publishing), report estimate vs. real time
   and add its log line. Never report a guess as a measurement: read the clock FIRST, then write the row from it
   (2026-11-22: a row said "3–4 min" before the clock was read; it was 1–2).
4. **Add a line to the log in TIMELOG.md** in the same commit, with the real time read from the clock IN the commit
   command (python/`date` just before `git commit`), never written by hand beforehand. Start = user's message
   minute, so give it as a range (e.g. message 22:56, commit 22:58:10 → "1–2 min").

### Time log
The log lives in **TIMELOG.md** (moved out 2026-11-22, the user's wish: this file is sent with every message).
Open TIMELOG.md only to add a line or to read the recent rows for an estimate. Keep it short: at the end of each month,
replace that month's rows by one summary row.

Rough guide from the log (as of 2026-11-15): real time is ~0–1 min for a small fix or answer, ~1–3 min for a bundle
of changes or a research job. Estimates were 2× too high for small jobs and 3–6× too high for bundles/bigger jobs,
and did not improve on their own. So: **take the first guess and divide it by about 5** for bundles and bigger jobs (was 3 until 2026-11-26: still 2–3× too high,
24 bigger jobs 22–26 Nov; the user chose 5 over 6. Check again around 2026-12-03)
(by 2 for small ones), and say that you did. In replies write "first guess", never "gut" (the user reads it as the German word). A whole-tab rebuild (Stats, 2026-11-15) took 6–7 min against an estimate of 10–15 (gut ÷ 3): for rebuilds, divide by about 5.

Where the clock stops: do everything first (code, tests, research, the prices/tables for the reply), then make the
commit with the log line the **last** step before writing the reply, so the measured time covers the whole job
except typing the reply itself. Say in the report that the reply writing and GitHub's publishing/rebuild aren't included.

## Current state (2026-11-26) — details of every version are in HISTORY.md
- App da-v245 published 2026-11-26 18:34, check run series + visit: no errors (shot shows the list, not a series page) (Fill from Wikidata and Wikipedia on comic series pages; only empty fields, never overwrites). Before that published:
  da-v244 (Cover photo button in Edit; dead GCD cover links dropped), 13 price lists 2026-11-26 (price check clean).
- Waiting on the phone: Add all for the 2026-11-26 price lists; Restore file book-values-2026-11-26.json (38 book values, sent in chat);
  Blixt Gordon prices and the DD Taschenbuch T4 test-issue value (the user does them); once Series › Tools › Refresh all books.
- **da-v246 published 2026-11-26 19:35 (check run edit-comic + visit: no errors):** lots: ticking "Bought as a lot" pre-picks only a lot with something ADDED
  in the last day (newest createdAt, was: last changed), and copies its purchase date/where bought into empty fields; leaving a lot empties
  the lot's share price (prepareLot, unless a new price was typed). Cause: Valhall landed in Uhland's lot; Uhland had no date. Restore file
  lot-fix-2026-11-26.json (Uhland 2025/Street, Valhall price empty) sent in chat, not committed.
- **da-v247 published 2026-11-26 20:41 (check run edit-comic,new-comic,stats-spend + visit: no errors; shot shows the "Split the price" line):** price split.
  Add/Edit › Your copy › "Split the price" under Price paid (or under the lot price): Item price, Shipping, Customs & import VAT, Fees, Discount;
  their sum fills the total and wins on save (priceParts on a comic, lotParts on every lot member, shared by afterLotSave). Detail view row
  "Price split"; Stats › Money › Spending › Spent card: "of which shipping, customs and fees" (extrasOf: lot share by pricePaid/lotTotal).
- **da-v248 published 2026-11-26 20:53 (check run new-comic + visit: no errors):** Discount in the price split takes an amount or "10%"
  (percentage of the item price only; kept as discPct, disc recomputed by cleanParts; the field has no "amt" class so blur keeps the %).
- **da-v249 published 2026-11-26 21:03 (check run new-comic + visit: no errors):** Discount note under the field
  ("= 8.3% of the item price" for an amount, "= 3.00" for a %; discNote); comic page always shows "Discount 8.3% (2.50 CHF)" (percentage first, discPctOf).
- **da-v250 published 2026-11-26 21:58 (check run stats-spend + visit: no errors; shot shows lighter bar tops and the new card):** Stats › Spending: Spent bars get a lighter top part
  for shipping, customs and fees (timeBars lite), new card "Shipping, customs & fees over time" (lineChart running total + bars per month).
  Test data: a1 priceParts, a7 lotParts + date, new sp1 (this month).
- **da-v251 published 2026-11-26 22:23:** extras card rebuilt: "Shipping, customs & fees" (all time): CHF total + % on top of the item prices,
  one solid line (running total) with dots on buying months (lineChart dots), bars by kind (Shipping, Customs & VAT, Fees) + discounts saved;
  the old text line in Spent is gone, Spent bars keep their lighter tops. extrasOf now also returns item.
- **Wishlist prices (go 2026-11-26 22:36 and 2026-11-27 16:06; published 2026-11-27 17:05, price check: no errors):** the user's wish: wishes STILL IN PRINT use the Swiss
  shop price (Ex Libris, CHF), out-of-print ones the used VG price. Waiting lists: it/DLL (Disney lingua latina 1-: 35 €, out of print, one eBay
  sale) and Frieren EN (book:Frieren: Beyond Journey's End, 1-: 14.40 CHF, Ex Libris). 61 other wished books: Restore file
  wishlist-book-values-2026-11-27.json (sent in chat, not committed; replaces the 2026-11-26 file; updatedAt = backup + 1 s, so it wins over
  the old file but not over wishes changed on the phone). Looked up at Ex Libris: Mistborn 16.20, Piranesi 17.30, Codex Seraphinianus 174.80,
  Die unendliche Geschichte 19.80; the rest by kind (English PB 18, mass market 16, children's PB 13–15, self-published 22) = estimates;
  Viking Way 50, Codex Borgia 35, poetiska Eddan 25 estimated (not found at Ex Libris). Out of print, used: OHOTMU 15, Mac Cana 15, Parzival
  (DKV hardcover 1994, Ex Libris doesn't carry it) 70/vol (ZVAB 2026-11-27: used sets 144–150 €, one like new 399 €). 2026-11-27 17:00: Ex Libris pages: Jonathan Strange HC 38.80, And Then There Were
  None 14.60 → latest file wishlist-book-values-2026-11-27d.json (63 books, updatedAt = backup + 4 s) replaces the earlier ones. Dark Lord: Amazon paperbacks
  (Bongosian Press), 8 CHF each with free shipping (the user's price, 2026-11-27).
- **da-v252 published 2026-11-29 12:35 (check run stats-stories: no errors, shot OK):** Stats › Stories › "Who the stories were made for": short names (labels
  cut at ~25 letters), all Y/Z codes = Newspaper strips, XPW(C) / XU(C) = Film & TV comics · Italy / USA, Qit/Qdk/Qse = Unidentified · country; details in the note.
- **da-v253 published 2026-11-29 (check run stats-collection,stats-stories,stories,story-series):** sort buttons framed with words
  (sortBtn "↓ High to low"/"↑ Low to high"; Stories list #stdir "A → Z", "Best first" …); sparseRun() in core.js: numbered series whose INDUCKS list
  jumps (Topolibri 3629…3667, 8 issues) count/show only listed numbers (+ own numbers above) in How complete and Gaps; How complete note says how it counts;
  story series descriptions: Duckipedia.fetchIntro (≤6 sentences, page must say Serie/Reihe…) on opening a series, cached in config storySeriesDk
  (miss retried after 30 days), else catalogue/story-series-desc.json (48 by Claude, marked); first sentence in Stories › Story series list.
  Matching: German-looking names first (deScore), strict test isSeriesIntro (first 2 sentences "ist eine … serie/reihe", not "Geschichte aus der Serie"),
  then Duckipedia search with the first name (result must contain one of the names); "Wrong text?" link sets {wrong:true} for good.
- **da-v254 published 2026-12-01 12:25 (with v255; check run no errors):** Unread pile: "(N books and M comics without a page count)",
  without those marked "Can't be done" for pages, each part opens its list (pick unreadnopg||b/c); To do: new line "without pages (comics)"
  (id miss:pagesc, scope c = not isNovel, so comic albums in book form like "Ende gut, alles gut!" count as comics).
- **da-v255 published 2026-12-01 12:25 (check run new-comic,edit-comic,series-tools,wishlist-books,series,stats-reading,todo-list,prices + visit: no errors; Add shows Comic | Book; test data's "Ende gut" now a comic #1):** no more "Comic book" type
  (the user's wish: an LTB and a manga differ only in INDUCKS). Add: Comic | Book; comic form: Author or creator + Translator (shown when the series isn't
  in INDUCKS or filled), "Fill from book databases" next to ISBN (comicFromCode; fillEmptyFromBook fills only empty fields). mergeComicBooks() (series.js,
  at start and after a restore, idempotent): comic books in a numbered book series → bookToComicSeries(name, "Other"); without a volume → single
  comic series (single "yes", issue 1); a book series also holding real books keeps them as books. Refresh all comics: ISBN step for non-INDUCKS
  comics (empty fields only, isbnNone/bookDue); Refresh all books: isNovel only. Book series sheets offer books only. prices.json: Frieren EN/Ragnarök
  also under id:x-frieren-beyond-journey-s-end / id:x-ragnarok (restore-batch unchanged: already added). Test on the 2026-11-30 backup: 20 moved
  (15 Frieren wishes, Valhall, Ragnarök, 2 Chappatte, Jekyll & Hyde), 945/945 entries, 864/864 price ranges, nothing else changed, 2nd run 0.
  The user's German Frieren series sits under Disney (told 2026-11-30).
  Fixes after an independent review (go 2026-12-01): mergeComicBooks no longer calls bookToComicSeries: it reuses an x- series of the same name
  (no "-2"), gives moved entries updatedAt = now (an older backup or Restore file can't bring "Comic book" copies back), keeps a volume number
  on singles, moves book: price ranges only when all of a book series went to one comic series, cleans bookSeriesExtra. Book-series drafts
  (collection.js, add.js "next volume", gaps.js) always bookType "book". "Fill from book databases" calls Books.lookupIsbn + fillEmptyFromBook
  only (never series/number/title). Retest: + simulated restore of the old backup (nothing comes back) and a forced re-run (0 new series).
- **da-v256 published 2026-12-01 23:33 (with v257; check run stats-collection,stats-stories,stories + visit: no errors):** comic series get "Origin" (Edit series, next to
  "Country (this edition)"); Stats › Collection › Countries: switch "Published in · Comes from" (S.statFrom, default Published in; empty Origin =
  edition country); countryOf matches codes case-blind (hand-typed "SE" now = Sweden, was shown as "SE"). Valhall = DK, Ragnarök = NO (the user).
- **da-v257 published 2026-12-01 23:33 (check run: no errors; shot shows the new card: LTB/KAP Italy 100 %, MM Newspaper strips, legend, Pages/Stories + Biggest/Most mixed):** Origin rule (the user's, 2026-12-01): where the
  characters first appeared (all Disney = US; LTB Young Comics/Premium Plus are young Donald/Mickey series made in Italy, NOT W.I.T.C.H.: still US).
  Origin hint in Edit series; Restore seriesPatch and batch patch accept "origin". Restore file series-origin-2026-12-01.json (108 series incl. the
  6 made by mergeComicBooks; sent in chat, not committed). Waiting on the phone: load it (More › Backup › Restore). Stats › Stories: new card "Where each series' stories come from" (per series stacked
  seg-bar by ORIGIN group, Pages/Stories switch S.stOrigW, Biggest/Most mixed S.stOrigSort, 8 + Show all, "few" when ≤2 copies; no tap-through).
  XPW label "Film & TV comics · Italy" → "Disney Italia · international" (note explains). Not tested in a browser here: check the shot.
  Tap-through (go 2026-12-01 22:53): tapping a coloured part (data-oset/data-oorg, bars 22px high) → storiesGo({oser, oorig, status: "owned"}) (first try used "all" = with wishlist stories the bar doesn't count; fixed 2026-12-01); Stories
  › All stories filters by series + storyOriginGroup(code) (STORY_ORIGIN + storyOriginGroup now top-level in stats.js), chip "Series · origin ✕".
  Review 2026-12-01 23:00 (independent): nothing serious. Fixed (go 23:31): jp "Japan" in COUNTRY_NAMES; a Restore file with only seriesPatch (patchOnly)
  asks "Change details of N of your series (only Origin)?" without the red backup comparison, toast "N series updated"; the chip shows only where the
  filter applies (not Story series, not All INDUCKS) and uses short || name; Merge series carries origin over.
- **da-v258 published 2026-12-07 18:28 (check run wishlist-books,stats-collection,stats-spend,stats-stories,edit-comic,new-comic + visit: no app errors; only 12 Duckipedia CORS refusals from the GitHub runner, network-side; shots OK):**
  Wish all missing: read-not-owned squares count as missing (first diagnosis "series size" was wrong), labels oldest first, From/To swapped if reversed,
  "N of them you've already read". Books: new fields Form (BOOK_FORMS) and Audience (BOOK_AUDIENCES) in Edit book + detail; splitGenres/normAudience
  (core.js); moveFormsOut() (series.js, at start after mergeComicBooks and after restore, idempotent, updatedAt = now) moves form/audience words out
  of genre (test on the 2026-12-02 backup: 41 forms, 59 audiences moved, 0 left, nothing else changed). Genres: oneGenre keeps up to 8 (forms split
  off later), applyBookData keeps 5 genres, skips genre when d.ownGenre (set by typing in Genres), fills form/audience only when empty; new
  translations Epic Poetry, Role-playing Games, Caricature. Stats: median() + unitPrices(); "Typical price per …" (median by year, average in
  tooltip/note, price 0 = free left out and counted), Lots and single buys median + average (price 0 left out), longest stories median + average;
  Collection card Formats · Forms · Audience · Genres (pick form/aud); "Where each series' stories come from" uses full names. More menu: "App da-vNNN"
  (#appver). The user's wishes: up to 5 genres; forms/audience in own fields; "most often paid": no. Step 2 (later): genres/forms Restore file.
  Review 2026-12-07 (independent): nothing serious. Fixed: comics keep their genres unsplit (no Form/Audience for comics); book-series "About"
  genres = splitGenres(...).genres, 3; genre suggestions without forms/audiences; splitGenres splits on , ; / and curly apostrophes; Forms/Audience
  switch falls back to Formats in the Comics scope; wording. Risk told to the user: moveFormsOut gives moved books updatedAt = now, so an OLDER
  Restore file (book values, wishlist values) loses on those books: load waiting Restore files BEFORE the update, or ask for a rebuilt file.
  Gifts (go 2026-12-07 17:43, the user's wish): price 0 stays out of median/average but is counted on its own: "Gifts and free copies: N" under the
  typical-price bars (pick free|d|sc = with a purchase date) and a third value "free" in Lots and single buys (pick free||sc).
- **da-v259 published 2026-12-09 16:03 (first check run failed to start on ubuntu-latest/26.04, runner fonts; rerun on ubuntu-24.04 16:11: no errors):** genres step 2. Restore file kind "bookPatch" ({comics: [], basedOn: backup time,
  bookPatch: {id: {genre, form, audience, ownGenre}}}): changes only those fields (+ ownGenre, updatedAt = now) on the named books, asks "Change
  Genres, Form and Audience of N of your books?" (button "Change", no backup comparison), skips books changed on the phone after basedOn (also
  stops a second load). File book-genres-2026-12-09.json (157 books, from the 2026-12-09 backup; sent in chat, not committed; needs da-v259):
  genres added up to 5, form/audience only where empty, plus clear fixes (Comics off Eye of the World/Champion, SF off Eye of the World + audience
  Adult, forms Novel → Short Stories/Novella/Drama/Non-fiction/Epic Poetry on 7 books, Parzival Poetry → Epic Poetry). Left unchanged (unknown):
  Accidentally Legendary 1–2, I Swear I'm Not A Dark Lord! (4 entries), Laurentius Krönika 1, Sparven från Nim 1–2, Illborn. Review: nothing serious.
  Rebuilt 15:53 (the user's answers): 167 books; Nibelungenlied Epic Poetry; Xianxia → Cultivation (the user: use Cultivation); all 28 Riordan books
  audience Children & Young Adult (Disney Hyperion Ages 10+ for all series incl. Senior Year 2023/24, Puffin/Swedish shops 9–12, Carlsen Magnus Chase
  ab 12; the user thought the newest are for younger readers: not confirmed by publishers, told). ownGenre only where the file sets genre. Review: nothing
  serious; the confirm text "these genres count as your own" overstates for the 8 audience-only books (not changed: code frozen for this file).
- **da-v260 published 2026-12-09 16:43 (check run wishlist-books + visit: no errors):** "I bought it" (Fair mode, a wish's or Read-not-owned page) gets "Bought as a lot: several for one price"
  (data-glot): price label → "Price for the whole lot", lot picker (A new lot + 12 newest); a lot with purchase date = today is pre-picked and fills
  price/currency/seller (createdAt rule of Edit doesn't work: a wish keeps its old createdAt). Save: lotId/lotTotal/lotCurrency, pricePaid "",
  lot's date/seller/parts, then afterLotSave (rebalance). Browser test on the 2026-12-09 backup: 2 wishes, 20 CHF → 10 + 10, nothing else changed.
- **da-v261 published 2026-12-09 17:35 (check run fair + visit: no errors; shot shows the lot box and Split the price):** "I bought it" gets "Split the price" (partsHtml, closed; inputs scoped to the form):
  parts add up into the price field (lot price when the lot box is ticked; summary says "for the whole lot"); single → priceParts, lot → lotParts
  (replaces the lot's split; picking an existing lot pre-fills its split). Test on the backup: 10 + 5 ship = 15; lot 20 + 6 − 10% = 24 → 12 + 12.
- **da-v262 published 2026-12-09 19:13 (check run visit: no errors):** genres Restore question names only the fields the file changes ("Change Audience of 2 of your books? Nothing else changes.");
  "The new genres (N books) count as your own" only where the file sets genres. Restore file senior-year-audience-2026-12-09.json (Chalice of the Gods,
  Wrath of the Triple Goddess → audience Young Adult, the user's choice; sent in chat, not committed). Review: nothing serious.
- **da-v263 published 2026-12-11 20:51 (check run visit: no errors):** tapping an empty square in Gaps (comic series) or a book series grid offers "Read, not owned…" (cpRead,
  between I own it and Add to wishlist): Add with status notowned, read, read date today. Several-copies square list says "read, not owned".
- **da-v264 published 2026-12-12 11:09 (check run visit: no errors):** books.js: the guessed Open Library cover by ISBN (?default=false) is kept only when
  pictureLoads() gets a real picture (8 s max); Open Library search ignores cover_i ≤ 0 (was b/id/-1). Restore file cover-cleanup-2026-12-11.json
  (from the 2026-12-11 22:41 backup; sent in chat, not committed): 128 entries, only coverUrl + updatedAt (= backup + 1 s): 89 dead links (86 guessed
  Open Library 404s, Mark of Athena b/id/-1, 2 amazon.de product pages on A Cursed Child) → 80 replaced, 9 emptied; 39 entries without a cover got one.
  Sources (probe on cors-test 2026-12-11): Amazon by ISBN-10 images-na.ssl-images-amazon.com/images/P/<isbn10>.01.LZZZZZZZ.jpg (82 of 89 ISBNs; 43-byte gif = none;
  7 spot checks matched); Seriekatalogen covers pages /magazine/<slug>/covers?page=N, img alt "Framsida på <Name> #N (YYYY)", images.seriekatalogen.se
  hotlink OK (37 comics). From GitHub NOT usable: Google Books (0 of 12, refused), Libris xinfo (no answer), DNB MVB cover (HTML). 92 entries still
  without a cover (mostly web novels without ISBN, 91:an 1956/04–10, Spindelmannen 1987/88: no pictures at Seriekatalogen). Review: nothing serious.
- **da-v265 published 2026-12-14 17:24 (with v266; check run collection + visit: no app errors, only Duckipedia CORS from the runner; shot shows Show = Everything, wishlist counted):** Collection › Show starts on "Everything" (S.filters default "all", first in the menu); Stats links and the jump after saving still pick Owned/Wishlist.
- **da-v266 published 2026-12-14 17:24:** emptying a book's series in Edit sets noSeries (applyBookData skips series/volume then, so Refresh all books and lookups don't refill it);
  books.js NOT_SERIES_NAME skips Lättläst, Penguin clothbound/clothband classics, Puffin books, Sammlung Tusculum, Dark horse books, Gothic fantasy, Fakta för nyfikna, N/L, Dungeons & dragons.
  bookPatch Restore files also take seriesName/issue (empty seriesName = noSeries) and top-level bookSeriesDrop (deletes stored details of series no book uses).
  Restore file book-series-cleanup-2026-12-12.json (from the 2026-12-12 10:14 backup; sent in chat, not committed): 12 books lose their series (the 9 above, both Sagen spellings,
  Deutsche Kurzgeschichten), 19 series details dropped (those + 7 leftovers). Kept by the user: Insel-Bücherei, Guinness; Earthsea quartet not moved. Review: nothing serious;
  Deutsche Kurzgeschichten loses its 3 € value from the book-series range (told: type it into Value).
- **da-v267 published 2026-12-29 14:23 (check run series + visit: no errors):** Edit series › "Show every number" (data-k allNums, checkbox; shown when sparseCandidate(s) or already ticked):
  sparseRun() returns null for allNums, so Gaps and How complete show/count every number First–Latest. For se/FIB (FIB:s gyllene böcker: INDUCKS lists only
  the 68 Disney books, from Libris; the user doesn't collect the others but wants them shown, all squares alike). grab() in series.js saves checkboxes as true/deleted.
- **da-v268 published 2026-12-29 16:46 (check run coins,coin-page,coin-form,stats-collection,stats-spend + visit: no errors; shots OK):** Coins (js/coins.js, the user's wish: a small mixed collection that came their way: DM, MTL, NOK, FRF, ATS, GBP, KYD;
  not collected actively). Collection › third tab Coins (subtabs three; VIEWS.collection html split into _rest/_head), list grouped by currency, search, Add coin;
  VIEWS.coin = coin page or form (S.coinId, S.coinEdit, S.coinDraft). Fields: cur (COIN_CURRENCIES code; old euro currencies carry the fixed euro rate), denom (text,
  face value parsed: "50 Pfennig" = 0.5), year, qty, photo (photoToCover, in the entry), source, paid/paidCur/paidDate (each; empty or 0 = free), value (CHF each), notes;
  More details: grade (s … vz+, unz = unz/stgl; the user chose the German scale), finish (PP/BU separate), country, mint, catNo. Stored in config "coins" + "coinsDeleted"
  (deleted ids with time), in the backup (coins, coinsDeleted; restoreCoins: newer wins, deleted stays deleted; compare row "Coins"). Stats › Collection (scope Both):
  Coins card (counts, value, paid, free, by currency, by decade, face value ≈ CHF with fixed euro rates, * marked). Stats › Money › Spending (Both): coin payments
  by paidDate added to Spent ("of which CHF … for coins"). Rates: refreshRates also fetches NOK GBP USD DKK CAD AUD JPY CZK PLN HUF TRY (RATE_MORE, kept with manual
  EUR/SEK); KYD = 1.2 USD. Check run screens: coins, coin-page, coin-form (+ stats-collection shows the card). Tested here in Chrome: list, page, edit, add, card, spending, backup round trip.
  Review 2026-12-29 (independent): first try failed, 3 bugs + 3 small points, all fixed (go 16:40): SUBUNIT used \b (ASCII only) so "50 øre" = NOK 50 → \p{L} with u flag,
  + short forms p/pf/ct/c/rp; paid in KYD counted 0 (toCHF) → coinRate; double tap on Save made 2 coins → id first + button off; backup reminder counts coins
  (changedSinceBackup); Stats month list names coins bought then (coinPickNote); INDUCKS banner hidden on Coins; jumps with S.col.pick/s/g leave the Coins tab. Retested in Chrome.
- **da-v269 published 2026-12-29 16:55 (check run coin-page + visit: no errors; shot shows the button):** Numista: coin page button "Look up on Numista" (#coinnumista) and form link "Search on Numista" next to Value now (#k-numista);
  numistaUrl(c): Catalogue number "Numista 1234"/"N# 1234" → de.numista.com (since v270)/catalogue/pieces1234.html, else search index.php?r=denomination+year+country. Numista blocks fetches
  from here (robots), so the link formats are untested against the site: the user tests on the phone.
- **da-v270 published 2026-12-29 17:30 (check run coin-form + visit: no errors; shot shows the guide):** coin form › More details › Condition: "? How to judge" (#k-gradehelp) opens #k-gradeguide (COIN_GRADE_GUIDE: highest points,
  unz/stgl … s and "+", not wear: scratches, cleaning, toning, spots and rust → Notes; never clean). Numista links now de.numista.com (the user's wish).
- **da-v271 published 2026-12-29 18:04 (check run coin-form,stats-coins,stats-spend + visit: no errors; shots OK):** Stats switch Comics · Books · Coins · All (scope "k"; "Both" → "All"; word under All = "comics and books").
  scope k → coinStatsTab(tab, card, note) in coins.js: Overview = coin card + Added last; Collection = coin card + Most valuable; Money = Spent on coins
  (timeBars, no pick) + Bought from (data-coinsrc → Collection › Coins searched) + Free coins; Reading/Stories = "Not for coins". Coins get "Bought from" (seller,
  datalist from coin sellers + comic sources), on the coin page and in the Coins search. Stats › Money › Spending › Bought from under All counts coins (t.e = comic/book
  entries; coin-only sellers open Coins via data-coinsrc; mixed sellers open the list + coinPickNote "Also from there"). coinStatsCard split into coinStatsBody.
- **da-v272 published 2026-12-29 18:22 (check run coin-form + visit: no errors; shot shows the suggestion):** coin form: catalogue number suggestions (coinCatSuggest: other coins with the same cur + norm(denom) and a catNo;
  #k-catsugg buttons "Use Numista 1234?" with their years; only when Catalogue number is empty; More details opens when there is one; never filled by itself
  because one denomination can be several coin types). Updates on currency/denomination change and typing in Catalogue number.
- **da-v273 published 2026-12-29 18:56 (check run coin-form,coin-page + visit: no errors; shots show +1 and the denomination buttons):** smoother Add coin: "Save and add another" (#k-saveadd; new draft keeps cur, source, seller, paidDate, paidCur);
  Add coin starts with the currency of the coin saved last (coinLastCur, newest updatedAt); denomination buttons under Denomination (COIN_DENOMS per currency,
  your own denominations of that currency first, coinDenomList/coinDenomHtml, .chipbtn.on); coin page "+1" (#coinplus, qty + 1) with "Undo +1" (#coinundo, S.coinUndo). Tested in Chrome.
  Review 2026-12-29 (independent): nothing serious; fixed: denomination tap swallowed by a rebuild on blur (now only the highlight moves, denomOn);
  +1 counts from the saved coin (quick taps add up); denKey() compares denominations (ø/ö = o, ½ = 0.5; also used by coinCatSuggest); Undo +1 hidden at 1.
- **da-v274 (published 2026-12-29 19:08, check run coin-form + visit: no errors):** more coin currencies: ISK, RON, RSD, BAM (EUR/1.95583), MKD, ALL, UAH, RUB, CNY, HKD, INR, THB, SGD, KRW, IDR, MYR, PHP, NZD, ZAR,
  MXN, BRL, ILS, EGP, MAD, TND, AED (USD/3.6725); old: BGN (euro rate), XEU (ECU = 1 €), DDM, YUD, SUR, CSK (no rate). RATE_MORE has all ECB ones (refresh now checks r.ISK, so phones fetch again);
  SUBUNIT + aurar, eyrir, kopek, fils, satang, paise, fen, bani, para, qindarka, agorot, piastres, sen; COIN_DENOMS + ISK, DDM, CZK, HUF, PLN, TRY.
- **da-v275 published 2026-12-29 23:52 (with v276; check run visit: no errors):** numistaUrl: a plain number in Catalogue number ("1530", "#1530") = Numista number (the user confirmed: all
  their plain numbers are Numista's) → the coin's page; KM#/Schön/other text still searches ("Schön 45" was wrongly read as N 45: \b is ASCII only). Placeholder says so. No data changed.
- **da-v276 published 2026-12-29 23:52 (check run coins + visit: no errors; shot OK):** Collection › Coins rebuilt (the user's go on 6 points): entries of one denomination (denKey) = one block with a
  button per year (grade added when a year is there twice); Sort by Currency/Year/Value/Added last (#coinsort; the last three = one flat list); filter buttons (data-coinf land/src/fill, S.coinF; only
  shown when they'd shorten the list, so "no photo" and "From" stay hidden while they fit every coin); values at the top and per currency; coinDot() = photo, else denomination in the circle;
  currency headings fold (data-coinfold; ignored while searching/filtering). Sort + folds in config "coinView" (not in the backup). data-coinsrc jumps clear S.coinF. Tested in Chrome with the
  user's 17 entries + odd coins (no currency/denomination/year, ½, same year twice): no errors, coin data unchanged.
  Review 2026-12-29 (independent): nothing serious; fixed (go 23:27): year buttons add mint/finish/country/grade where the same year differs, else "(2)"; denKey() keeps Cyrillic/Greek letters;
  coinShowNew(): a coin just added drops a filter/search that hides it and opens its currency; numistaUrl also reads pasted links, "Numista Nr. 99", "1530 (ss)"; focus kept after sort/filter. Retested in Chrome.
- **da-v277 published 2026-12-30 01:54 (check run coin-form + visit: no errors; shot OK):** denomination buttons for every coin currency except XEU (COIN_DENOMS, general coin knowledge; CYP cents + old mils);
  coinFace: mils/millimes = 1/1000 (THOUSANDTH), jiao = 1/10, "2½" = 2.5; SUBUNIT + penniä (was read as markka: the user's 10 Penniä 1963 counted as FIM 10), santīmi, centų, feninga, deni, sentimo.
  Only the calculated face value changes, no stored data. Old francs: see v278.
- **da-v278 published 2026-12-30 02:12 (check run coin-page,stats-coins + visit: no errors; the stats-coins shot shows Money, not the face value table):** face value of old money under the same currency code: COIN_REFORM (first year on new coins, old units per new
  one, name) for FRF 1960, FIM 1963, ISK 1981, PLN 1990 (1990–94 with 10 zł or more = old), TRY/RON 2005, RUB 1997, BGN 1999, MXN 1992; coinOld(c), coinFaceRate(c). Coin page says "old francs" + why; no year =
  counted as new, with a note; tiny amounts "less than CHF 0.01"; Stats face value table has own lines for old money. Only calculated values, no stored data. Tested in Chrome with the user's coins (none old).
- **da-v279 published 2027-01-02 00:18 (check run coin-page,coin-worth,coin-faces + visit: no errors; shots OK):** face value in today's money (the user's wish): coin page "Face value" = amount + "In 1966 about CHF 0.35, in today's money
  about CHF 1.25" (coinThen: rate of the coin's year × Swiss consumer prices to the last full year) + coinUse label (still valid / can still be exchanged / no longer exchangeable; null = not known, no label;
  rules looked up 2027-01-01, per year and denomination for NOK, SEK, DKK, ISK, JPY, CHF, ATS). Stats › Coins face value table: column "Today, CHF" + total. js/coin-rates.js (62 currencies, 1960–2025) is
  made by scripts/build_coin_rates.py from World Bank data fetched on cors-test (probe-books.mjs there); YUD from numizmatika.net. Update once a year (new data about July). No amount: no year, before 1960,
  eastern currencies before about 1990, DDM/SUR/CSK. No stored data changed. Tested in Chrome, totals recalculated separately. Check run: coin-page,coin-worth,coin-faces + visit.
  Added 2027-01-02 (go 00:00, the user's idea: the catalogue number tells which version): KYD = valid; coinUseGbp (withdrawn sizes "old" = UK banks often still take them; before 1971 "gone"; not for Guernsey,
  Jersey …); COIN_TWO = years with two versions (5p 1990, 10p 1992, 50p 1997, £1 2016, 50 øre 1996) decided by the Numista number (coinNumista(c), shared with numistaUrl), no number = asks for it;
  "1 shilling" = GBP 0.05 (was 1.00). Other currencies without a label (PLN, CZK, CAD …): look up when the user has such coins.
- **da-v280 (local, not published; go 2027-01-02 01:02):** coinUse: SGD coins from 1967 on = "ok" (MAS: all notes and coins issued since 1967 are legal tender). No stored data changed.
  Added (go 03:00): INR from 1957: 50 paise to 20 rupees "ok", 25 paise and less "no" (ended 30 June 2011), others null; HKD from 1955: 10 cents and up "ok", others null.
  Tested in Chrome (coin page shows "Still valid money"). When publishing: check run visit only. More currencies follow in small batches as the user finds coins.
- App version: since da-v258 at the bottom of the More menu ("App da-vNNN"); before that only in the update message.
- Not wanted / don't repeat: GCD covers (pictures never load in the app); webcomic page reader ("not yet"); idea 40 of the bug hunt.
- **HISTORY.md**: open it only when a job touches an older feature or a past decision. Index (version → feature):
  v193 price batch · v194 own issue lists · v195 double issues · v205 titleNumbers · v208 patch keys · v210 Read, not owned, cover ratings ·
  v211 own story titles · v212 book lookup roles · v213 Stats scales, book countries · v215/216 serial chapters, web books · v217 story series ·
  v219/220 Read-not-owned bundle · v221–224 bug-hunt bundles A–D · v225–228 longest stories, story ratings, English formats ·
  v229–232 covers, About this series, bare-year grids · v233/234 Wish all missing, ISBN warning, move/merge, Complete label ·
  v235/236 single comics/books · v237 To do rebuild, story series kinds · v238 Where to find them · v239/240 All INDUCKS search ·
  v241 slim issue lists · v242 To do no-match · v243/244 covers (GCD) · v245 Wikidata for comic series · 2026-11-15/26 price lists, Asterix, 91:an.

## Feature notes still needed for coding
- **Two chats at once (2026-11-22):** a push is refused when another chat pushed first. ALWAYS check the push result
  (`git fetch --depth=5 origin main` + compare), never hide its output; on refusal: `git fetch --depth=50 origin main`, `git rebase origin/main`.
- **Price batch (the user's wish, 2026-11-15):** new price lists are COLLECTED and the user adds them all at once in
  **Series › Tools › Price lists waiting › Add all** (da-v193). For each new list: add it to catalogue/prices.json (as usual)
  AND an entry to catalogue/restore-batch.json (id = the user's series id from their backup, sugg = the prices.json key,
  replace = true if the series already has ranges in the app, patch = perYear/firstYear/lastYear/defaultEdition/issueList).
  The app fetches both files fresh (service worker: network first for these two) and remembers what it added
  (config priceBatchDone, key = series + list date + text length), so a corrected list shows up again. Old entries
  can stay; remove them once the user has added them. Fallback: scripts/build_restore_batch.py makes a Restore file.
  All 34 lists sent so far were published (last bundle 2026-11-15 about 23:18; nothing local). Their series ids, keys and patches
  are in catalogue/restore-batch.json, their prices and source notes in catalogue/prices.json (trimmed from this file 2026-11-22).
  Hand fixes told to the user then: Spirous äventyr Guldmaskinen 5 → 0; Tintin #20 Edition 1. Auflage; Legend: Prodigy needs a volume
  number, Swedish Legend a series; Ninja Timmy: Sansoria and Vita apan need the series; several "year/?" copies need their number.
  The user asked (2026-11-15) not to repeat the "Waiting now" list in every reply.
  **Publish price lists in bundles (the user's wish, 2026-11-15):** for each series the user sends, prepare it and commit
  locally (with its log line) but do NOT push and do NOT run the price check. When the user says "publish" (or "done"),
  push everything at once and run ONE price check for the whole bundle. Say in each reply how many lists are unpublished.
  Book series: "titleNumbers": {"title words": "number"} numbers the user's books without a number by title (da-v205).
  Patch keys: numbering, perYear, firstYear, lastYear, defaultEdition, issueList, latest, first (da-v208); plus renumber {old label: new}.
- Own issue lists (da-v194): a series INDUCKS doesn't have can carry `issueList` (keys as in the INDUCKS files: "1956/01",
  doubles "2007-09-10" plus their single numbers, extras "1982X14" = 14½). Gaps then shows exactly those numbers
  (gridCat/ownIssueCat in core.js). 91:an's list (1732 keys, from the user's Seriekatalogen CSV) goes in via the batch patch.
- Double issues (da-v195): in yearly series a double the list knows ("1987-52-53", "2007-09-10") is ONE wide square in Gaps
  (catDoubles/fusedSquare in add.js); a comic "2007-9-10" or "2007/09" fills it; Gaps totals and Stats count it once.
- "Per year" in Series takes one number or ranges by year ("1978-1983: 12, 1984-: 24"); Gaps, Stats and Next issue use it.
- **Read, not owned (da-v210):** status "notowned" (third button in Add: I own it / Wishlist / Read, not owned). Helpers in
  core.js: `isOwn(c)` = owned (collection, value, gaps, insurance, lots), `isMine(c)` = owned or read-not-owned (ratings,
  hearts, read lists), `notOwned(c)`. Stats › Reading counts them apart (with a total); Stories and its stats include them.
  When adding code that asks "not on the wishlist", decide between isOwn and isMine.
- **Own story titles (da-v211):** a title changed in Edit › Stories gets `ownTitle: true`; keepOwnTitles() keeps it when
  Refresh all comics or Fill from INDUCKS replace the stories (matched by story code).

## How to make price ranges (the user's way)
- **Variants (the user's wish, 2026-11-15):** when Seriekatalogen ("Variant: Ja") or another source lists a variant,
  add it as its own issue with a capital letter: issueList key "2003-01B" (double: "2019-01-02B"), and a price line
  "2003/1B: 35 kr" only when its price differs from the plain issue. The plain issue keeps no letter.
  Running numbers too since da-v209 ("5B: 6 €"). Write variant lines ONE PER ISSUE: a range "1B-4B" would also cover plain 2–4.
- **Value = condition Z1** (very good). Other conditions are worked out by the app's condition factors, so never lower
  a range for worn copies.
- **Sources, best first:** Comicguide.de (column "Zustand 1"), Seriekatalogen.se (VF column), then real sold prices
  (eBay "sold", Tradera, Ricardo, Catawiki, auctions such as Little Nemo/Eppli). Asking prices only as a last resort,
  and say so. The user's own ranges (from Comicguide/Seriekatalogen) win: don't overwrite them.
- **Text format for Paste prices** (one range per line, currency sign at the end):
  `1: 900 €` · `2-5: 150 €` · `81-: 3 €` (81 and all later) · `-25: 8 €` (all up to 25).
  Yearly series: `1951/1: 6000 €` · `1952: 300 €` (whole year) · `1956-1957: 60 €` · `1951/2-1951/4: 900 €`.
- **Editions / reprints:** when a series has reprints (Asterix, LTB, Micky Maus), give separate ranges per edition
  ("1. Auflage", "Neuauflage" …) and tell the user to set the comic's Edition field; a range without an edition counts
  for every edition. Facsimiles count 50 % automatically.
- **Keep ranges stable:** never change a price without a reason. When merging or re-sending lists, check that
  every range still has the same price as before, and list any change with its reason.
- **Give the source and date** with each list (a short note), and for general series also add it to
  catalogue/prices.json (see below). Fewer, wider ranges are better than many guessed single prices; say where
  the numbers are only estimates.

## Other working rules
- **Mistakes not to repeat (2026-11-22, the user's wish):**
  - **Every reply ends with "Unpublished: …"** (app versions, price lists, log/notes commits), also "Unpublished: nothing".
  - **A plan for an app change names:** the new version (da-vNNN), "committed locally, pushed only on 'publish'", and whether a
    screenshot check is needed (visible change: which screens) — plus estimate, how sure, waiting, Model/effort.
  - **Check before promising web research:** test ONE source first, then estimate. Blocked from here (2026-11-22): comics.org (GCD,
    WebFetch and curl), openlibrary.org (robots, proxy 403); comicbooks.com opens but WebFetch shows no picture links; curl reaches
    no outside site. So cover links can't be collected here: the app finds them on the phone (it can reach Open Library, Google Books, Libris).
    GCD from GitHub (probes 2026-11-22): its API answers (series by name: /api/series/name/<name>/, issue JSON has "cover"), but sends no
    CORS header (the app can't ask it), and its pictures (files1.comics.org) fail with 403 on GitHub, also in a headless browser.
    Shop list: a Claude doc https://claude.ai/artifact/RC1qQvSjfR3sfWAUWboi52 (tables; claude/shops-zurich.md in the project only points to it).
- **Covers waiting:** catalogue/covers-batch.json → Series › Tools › Covers waiting › Add all (only comics without a cover). GCD (comics.org)
  links are useless since da-v244: don't collect them. Details in HISTORY.md.
- **Repo access:** the first push-access request in a chat is often refused by the safety check (it wants the user's own words).
  Ask for push access only when the user asks for work on the repo; if refused, say so in one line and ask the user to say "try again".
- **The backup is per chat:** a file sent in another chat can't be opened here, and project files hold no backup. Ask the user to
  attach it. A 0-byte upload failed: ask again (pick it from Files, wait for its size, or zip it).
- **Publish only on "publish" (the user's wish, 2026-11-22):** app changes too, not only price lists: after the go, make the change,
  test what can be tested here and commit locally (with its log line), but do NOT push. Say in each reply what is unpublished
  (app versions and price lists). On "publish" (or "done"): push everything at once, then ONE check run for all of it.
  Never count a "yes" to a plan as "publish", even when the plan says it would be published.
- **Report before starting (the user's wish, 2026-11-20):** before changing anything, report what you found and the plan
  (with the time estimate and any questions), then wait for the user's go. Only answers need no report first.
  **Answers to questions are NOT a go** (the user's wish, 2026-11-23): after the user answers a plan's questions or adds to it,
  restate the plan and wait for an explicit "go".
- **More power (the user's wish, 2026-11-21):** (see the guideline table below) before a job, say when it needs more than the current setting: a higher "effort"
  setting (usually "high" is enough for big bundles; "extra" only for one very tricky problem) or a stronger model. Say it in the
  report, before the go, with one line on why.
- **Switching model/effort (checked 2026-11-24, support.claude.com):** a change applies from Claude's NEXT response, never to a job
  already running. So tell the user to switch BEFORE saying "go" (or to stop, switch, and say "continue"); never "switch now" mid-job.
- **Model/effort guideline (the user's wish, 2026-11-21):** in every report before a job, add ONE line "Model/effort: …" taken from
  this table, without working it out anew (saves energy):
  | Kind of job | Model | Effort |
  |---|---|---|
  | Plain answers, explanations, notes/CLAUDE.md edits | Opus (Sonnet is enough too) | Low or Medium |
  | Checks/research that draw conclusions from the user's data or the web; value estimates; price lists from a table; one small fix | Opus | Medium |
  | Bundles of several changes, a new screen/card/filter, catalogue build changes | Opus | High |
  | One very tricky bug that already failed once, a whole-tab rebuild | Opus | Extra high |
  | Extra high failed on the same problem | Opus | Max |
  | Max failed twice on the same problem | Fable | High |
  (Checked 2026-12-01 on support.claude.com: the app's levels are Low, Medium, High, Extra high, Max; Opus 5.5 defaults to Medium. Opus 5.5 at Max
  beat Fable 5.1 on Anthropic's knowledge-work test, so Opus Max comes before Fable. 2026-12-01: two wrong "answers" in one chat (Disney story
  majorities, a W.I.T.C.H. guess) were really conclusions from data done at Low: hence the Medium row for checks/research.)
  Say it only when the current setting differs from the table ("switch to high for this one"), else just "current setting is fine".
  Judge by the job's real size, not by "it's an app change": ONE feature with one or two small parts is a "small fix" (medium);
  high only for bundles of several changes or a tricky part (2026-11-22: a 2-part cover finder was wrongly put at high).
- **Say failures plainly (the user's wish, 2026-12-01):** when something called done turns out wrong (a fix that didn't work, a bug found by
  the check run, the phone or a review), the reply STARTS with "First try failed: …" / "Second try failed: …" and names the next step from the
  table. Don't soften it ("weak spots"). Keep a count per problem under "Failures" below so it carries into a new chat.
- **Independent review for data changes (the user's wish, 2026-12-01):** every job that converts, moves or rewrites the user's data
  (migrations, Restore files that change entries) gets an independent review by a fresh helper (Agent tool, no access to this chat) BEFORE
  publishing; ~2 min. Check each finding against the code yourself before reporting it.
- **Failures** (count per problem): da-v255 comic-book merge: first try failed (review 2026-12-01: restoring an older backup would have made
  duplicate series), fixed on the second try (retest with a simulated restore).
  da-v268 coins: first try failed (review 2026-12-29: øre not a small unit, KYD price = 0, double save), fixed on the second try (retest in Chrome).
- **New chat (the user's wish, 2026-11-20):** say on your own when it's time for a new chat: when the chat has grown long
  (many replies, this file re-sent many times) or answers slow down, and best at a quiet moment (nothing local, nothing waiting).
- Bundle changes. Ask before bigger changes. Keep the climate impact low (few test runs, no needless searches).
- Only test what changed; don't rerun earlier tests.
- The app code is split by section into `js/*.js` (plain scripts sharing their names; order in index.html: core first,
  start last). Code that runs while a file loads may only use names from earlier files. New files: add them to
  index.html and to the file list in sw.js.
- sw.js was found EMPTY on 2026-11-15 (wiped by the 19:25 commit, restored in da-v204): after editing it, check it isn't empty.
- Raise `APP_VERSION` in sw.js with every change, and `APP_BUILD` in js/core.js to the same number (da-v199 → 199).
  A waiting price list that needs new app code gets "minApp": that build (old apps can't apply it properly: the price
  lists load fresh, the code only with the update). Changing "added" makes a list show up again. A push to `main` publishes to GitHub Pages.
- Network checks: push probe-books.mjs to the `cors-test` branch; the workflow writes probe-result.txt.
  2026-11-21: royalroad.com answers 403 to GitHub's servers and sends no CORS header; fullreads.com no CORS header either: the app can't fetch them.
- **Check run system (2026-12-09):** screens.yml runs on ubuntu-24.04 (input `runner`, empty = 24.04). On 2026-12-09 ubuntu-latest (26.04) failed
  at `playwright install --with-deps` (apt found no Ubuntu font packages, only Microsoft's list loaded; Playwright itself supports 26.04).
  Reminder (the user's wish): in January 2027 test it with `-f 'inputs[runner]=ubuntu-latest'`; if it works, tell the user and offer to switch back.
  A scheduled task for 2027-01-12 does this test and reports.
- Screenshot check (the user's rule): only for a **visible** change, and only of the screens that changed. Start it by hand:
  `gh api -X POST repos/FelixWylt/DDCA-Zwischenstopp/actions/workflows/screens.yml/dispatches -f ref=main -f 'inputs[screens]=wishlist,copy-picker'`
  (`gh workflow run` is blocked here). Add `-f 'inputs[visit]=1'` to open every screen without pictures, only to catch errors (names: collection, group-ltb,
  series-ltb-copies, group-singles, series-tools (also taps Add all), stories (same story twice in one comic = once), stats-singles, wishlist, wishlist-books, edit-comic, new-comic, stats, series, copy-picker,
  price-suggestion, trade, person, value, fair, coins, coin-page, coin-form, coin-worth, coin-faces, stats-coins, stats-collection, stats-spend, stats-stories, stats-reading, story-series, todo-list; `prices` = check that every list in catalogue/prices.json reads). It always records JavaScript
  errors. Results on the `screens` branch: `*.png` and `errors.txt`. No run for invisible changes.
  **Timing (measured 2026-11-29): a run takes about 35 s** (browser install ~15 s, shots ~7 s). Start it RIGHT after the push (it serves the app
  from the code, so don't wait for GitHub Pages), then check every 15 s (`gh run list --workflow screens.yml -L 1 --json status,conclusion`)
  instead of a fixed sleep. Estimate the waiting for publish + check as about 1 min.
- **Handover tips (2026-11-15):** the user's backup (.json, sent in the chat) is private: never commit it. It is the only
  source for the user's series ids (non-INDUCKS series "x-<name>-<lang>", book series "book:<name>") and for what they
  already typed in; ask for a fresh one when needed. The user pastes Seriekatalogen CSVs (use the VF column) and
  Comicguide tables (Zustand 1). Before a push: `test -s sw.js`, `node --check` on sw.js and js/*.js, json.load of
  catalogue/prices.json and restore-batch.json. After a check run (~35 s, see Timing above) read the result with
  `gh api "repos/FelixWylt/DDCA-Zwischenstopp/contents/errors.txt?ref=screens" -H "Accept: application/vnd.github.raw"`
  (it starts with a "price batch:" test line; real errors follow it). Commits end with the session's attribution lines.
- Price suggestions live in `catalogue/prices.json` (per INDUCKS code, or `id:<series id>` for non-Disney series, text as for Paste prices). Add new price research
  there too (with date and a short note on the sources), then run the check with `prices`.
