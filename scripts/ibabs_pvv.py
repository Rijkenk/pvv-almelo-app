"""Haalt de moties, amendementen en schriftelijke vragen van de PVV uit de openbare iBabs-overzichten.

Gebruik: python3 scripts/ibabs_pvv.py uit.json
Resultaat (openbaar, voor de website): {"opgehaald", "moties": [...], "amendementen": [...], "vragen": [...]}.
Een stuk telt mee als "PVV" bij de indieners, mede-indieners of fracties staat.
"""
import datetime as dt, json, re, sys, urllib.parse, urllib.request

BASIS = "https://almelo.bestuurlijkeinformatie.nl"
UA = {"User-Agent": "pvv-almelo-app/1.0", "X-Requested-With": "XMLHttpRequest",
      "Content-Type": "application/x-www-form-urlencoded"}
RAPPORTEN = {
    "moties": "2a3c7d48-696a-4a7b-8636-26b1a1b1199d",
    "amendementen": "b85c4781-5426-422f-be4c-4137b4324235",
    "vragen": "cc01393a-2759-45af-b76a-92d702156ac8",
}
PVV = re.compile(r"(^|[^A-Za-z])(PVV|Partij voor de Vrijheid)([^A-Za-z]|$)")


def rijen(rapport):
    uit, start = [], 0
    while True:
        body = urllib.parse.urlencode({"draw": 1, "start": start, "length": 100,
                                       "order[0][column]": 0, "order[0][dir]": "desc"}).encode()
        req = urllib.request.Request(f"{BASIS}/Reports/GetReportData/{rapport}", data=body, headers=UA)
        with urllib.request.urlopen(req, timeout=30) as r:
            d = json.loads(r.read().decode("utf-8", "replace"))
        uit += d.get("data", [])
        start += 100
        if start >= int(d.get("recordsTotal") or 0) or not d.get("data"):
            return uit


def lijst(s):
    return [x.strip() for x in re.split(r"[\n,]", s or "") if x.strip()]


def iso(d):
    try:
        return dt.datetime.strptime(d, "%d-%m-%Y").strftime("%Y-%m-%d")
    except Exception:
        return ""


def main(uit):
    res = {"opgehaald": dt.datetime.now(dt.timezone.utc).strftime("%Y-%m-%dT%H:%MZ")}
    for soort in ("moties", "amendementen"):
        items = []
        for r in rijen(RAPPORTEN[soort]):
            ind, mede = lijst(r.get("raadsleden")), lijst(r.get("medeindiener"))
            if not any(PVV.search(x) for x in ind + mede):
                continue
            items.append({"id": r["DT_RowId"], "datum": iso(r.get("datum", "")), "titel": (r.get("title") or "").strip(),
                          "indieners": ind, "medeindieners": mede, "status": (r.get("status") or "").strip(),
                          "link": f"{BASIS}/Reports/Item/{r['DT_RowId']}"})
        res[soort] = items
    vragen = []
    for r in rijen(RAPPORTEN["vragen"]):
        if not PVV.search(r.get("fracties") or ""):
            continue
        vragen.append({"id": r["DT_RowId"], "datum": iso(r.get("registrationdate", "")), "titel": (r.get("title") or "").strip(),
                       "fracties": lijst(r.get("fracties")), "beantwoord": iso(r.get("datumantwoord") or ""),
                       "link": f"{BASIS}/Reports/Item/{r['DT_RowId']}"})
    res["vragen"] = vragen
    json.dump(res, open(uit, "w"), ensure_ascii=False, indent=1)
    print(len(res["moties"]), "moties,", len(res["amendementen"]), "amendementen,", len(vragen), "vragen")


if __name__ == "__main__":
    main(sys.argv[1])
