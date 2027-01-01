// Yearly exchange rates and Swiss consumer prices (2027-01-01) for "in today's money" on the coin page: World Bank open data, no browser.
const C = "CHE EMU NOR SWE DNK GBR USA CYM CAN AUS JPN CZE POL HUN TUR ISL ROU SRB BIH MKD ALB UKR RUS CHN HKG IND THA SGP KOR IDN MYS PHL NZL ZAF MEX BRA ISR EGY MAR TUN ARE DEU FRA AUT ITA ESP NLD BEL LUX FIN IRL PRT GRC SVN CYP MLT SVK EST LVA LTU HRV BGR".split(" ");
async function get(c, ind) {
  for (let t = 0; t < 4; t++) {
    try {
      const r = await fetch(`https://api.worldbank.org/v2/country/${c}/indicator/${ind}?format=json&per_page=100&date=1960:2026`, { signal: AbortSignal.timeout(30000) });
      const j = await r.json(); return (j[1] || []).filter(x => x.value != null).map(x => [+x.date, x.value]).sort((a, b) => a[0] - b[0]);
    } catch (e) { await new Promise(r => setTimeout(r, 1500)); }
  }
  return null;
}
console.log("CPI " + JSON.stringify(await get("CHE", "FP.CPI.TOTL")));
for (const c of C) console.log("FX " + c + " " + JSON.stringify(await get(c, "PA.NUS.FCRF")));
console.log("done");
