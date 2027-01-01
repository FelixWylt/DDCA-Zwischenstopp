#!/usr/bin/env python3
"""Builds js/coin-rates.js (da-v279): CHF for one unit of a currency per year + Swiss consumer prices per year.

Input: text file with lines "CPI [[year, value], ...]" and "FX <country> [[year, units per US dollar], ...]" (World Bank open data,
indicators FP.CPI.TOTL for CHE and PA.NUS.FCRF; fetched on the cors-test branch, see CLAUDE.md "Network checks").
Update once a year:  python3 scripts/build_coin_rates.py probe-result.txt
"""
import json, sys
raw, cpi = {}, {}
for line in open(sys.argv[1], encoding="utf-8"):
    if line.startswith("CPI "): cpi = {y: v for y, v in json.loads(line[4:])}
    elif line.startswith("FX "):
        _, c, j = line.split(" ", 2); raw[c] = {y: v for y, v in (json.loads(j) or [])}
# currency: country, first year used (earlier official rates were artificial, or it was other money), last year (the year before the euro)
CUR = {"EUR": ("EMU", 1999), "GBP": ("GBR", 1971), "USD": ("USA", 1960), "NOK": ("NOR", 1960), "SEK": ("SWE", 1960), "DKK": ("DNK", 1960), "KYD": ("CYM", 1972),
  "CAD": ("CAN", 1960), "AUD": ("AUS", 1966), "JPY": ("JPN", 1960), "CZK": ("CZE", 1993), "PLN": ("POL", 1990), "HUF": ("HUN", 1990), "TRY": ("TUR", 1960),
  "ISK": ("ISL", 1960), "RON": ("ROU", 1991), "RSD": ("SRB", 2003), "BAM": ("BIH", 1998), "MKD": ("MKD", 1994), "ALL": ("ALB", 1992), "UAH": ("UKR", 1996),
  "RUB": ("RUS", 1996), "CNY": ("CHN", 1994), "HKD": ("HKG", 1960), "INR": ("IND", 1960), "THB": ("THA", 1960), "SGD": ("SGP", 1967), "KRW": ("KOR", 1963),
  "IDR": ("IDN", 1967), "MYR": ("MYS", 1967), "PHP": ("PHL", 1960), "NZD": ("NZL", 1967), "ZAR": ("ZAF", 1961), "MXN": ("MEX", 1960), "BRL": ("BRA", 1995),
  "ILS": ("ISR", 1986), "EGP": ("EGY", 1960), "MAD": ("MAR", 1960), "TND": ("TUN", 1960), "AED": ("ARE", 1973),
  "DEM": ("DEU", 1960, 1998), "FRF": ("FRA", 1960, 1998), "ATS": ("AUT", 1960, 1998), "ITL": ("ITA", 1960, 1998), "ESP": ("ESP", 1960, 1998), "NLG": ("NLD", 1960, 1998),
  "BEF": ("BEL", 1960, 1998), "LUF": ("LUX", 1960, 1998), "FIM": ("FIN", 1960, 1998), "IEP": ("IRL", 1971, 1998), "PTE": ("PRT", 1960, 1998), "GRD": ("GRC", 1960, 2000),
  "SIT": ("SVN", 1992, 2006), "CYP": ("CYP", 1960, 2007), "MTL": ("MLT", 1972, 2007), "SKK": ("SVK", 1993, 2008), "EEK": ("EST", 1993, 2010), "LVL": ("LVA", 1993, 2013),
  "LTL": ("LTU", 1993, 2014), "HRK": ("HRV", 1994, 2022), "BGN": ("BGR", 1992, 2025)}
# Yugoslavia isn't in the World Bank data: dinars per CHF at the end of the year, National Bank of Yugoslavia via numizmatika.net (read 2027-01-01);
# a year's rate = middle (geometric) of its start and end
YU = dict(zip(range(1966, 1990), [2.86, 2.86, 2.86, 2.86, 2.86, 4.01, 4.41, 4.87, 6.41, 6.82, 7.49, 8.78, 11.00, 11.95, 16.83, 22.14, 30.42, 57.09, 79.60, 145.30, 271.62, 950.17, 3238.29, 68546.12]))
sig = lambda v: float(f"{v:.4g}")
last = max(cpi); che = raw["CHE"]; out = {}
for code, (land, a, *b) in CUR.items():
    d = raw[land]; b = b[0] if b else last
    vals = [sig(che[y] / d[y]) if y in d else 0 for y in range(a, b + 1)]
    if 0 in vals: sys.exit(f"{code}: year missing")
    out[code] = [a, vals]
out["YUD"] = [1966, [sig(1 / (YU[y] * YU.get(y - 1, YU[y])) ** .5) for y in range(1966, 1990)]]
num = lambda v: json.dumps(int(v) if v == int(v) else v).replace("0.", ".", 1) if 0 < v < 1 and "e" not in repr(v) else json.dumps(int(v) if v == int(v) else v)
with open("js/coin-rates.js", "w", encoding="utf-8") as f:
    f.write('// Made by scripts/build_coin_rates.py (da-v279), don\'t edit by hand. Source: World Bank open data (yearly average exchange rates, Swiss consumer prices);\n'
            '// Yugoslav dinar: National Bank of Yugoslavia via numizmatika.net.\n'
            f'// Swiss consumer prices per year, {min(cpi)}–{last} (2010 = 100): how much a franc bought\n'
            f'const CHF_PRICES = [{min(cpi)}, [{",".join(f"{cpi[y]:.2f}" for y in range(min(cpi), last + 1))}]];\n'
            '// CHF for one unit of the currency: [first year, [that year, next year, ...]]; years with the euro use the euro\'s row and the fixed rate\n'
            'const COIN_FX = {\n' + ",\n".join(f'  {k}: [{a}, [{",".join(num(v) for v in vs)}]]' for k, (a, vs) in out.items()) + '\n};\n')
print(len(out), "currencies, prices to", last)
