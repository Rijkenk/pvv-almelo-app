"""Haalt de moties, amendementen en schriftelijke vragen van de PVV uit de openbare iBabs-overzichten.

Gebruik: python3 scripts/ibabs_pvv.py uit.json [vorige.json]
Resultaat (openbaar, voor de website): {"opgehaald", "moties": [...], "amendementen": [...], "vragen": [...]}.
Een stuk telt mee als "PVV" bij de indieners, mede-indieners of fracties staat.
Bij schriftelijke vragen worden ook de PDF's (vragen en antwoord college) opgezocht op de iBabs-itempagina.
Met vorige.json worden vragen die al een antwoord-PDF hadden niet opnieuw opgevraagd.
"""
import datetime as dt, html, json, re, sys, time, urllib.parse, urllib.request

BASIS = "https://almelo.bestuurlijkeinformatie.nl"
UA = {"User-Agent": "pvv-almelo-app/1.0", "X-Requested-With": "XMLHttpRequest",
      "Content-Type": "application/x-www-form-urlencoded"}
RAPPORTEN = {
    "moties": "2a3c7d48-696a-4a7b-8636-26b1a1b1199d",
    "amendementen": "b85c4781-5426-422f-be4c-4137b4324235",
    "vragen": "cc01393a-2759-45af-b76a-92d702156ac8",
}
PVV = re.compile(r"(^|[^A-Za-z])(PVV|Partij voor de Vrijheid)([^A-Za-z]|$)")


def ophalen(req, pogingen=4):
    """iBabs verbreekt soms de verbinding: een paar keer opnieuw proberen."""
    for i in range(pogingen):
        try:
            with urllib.request.urlopen(req, timeout=30) as r:
                return r.read().decode("utf-8", "replace")
        except Exception:
            if i == pogingen - 1:
                raise
            time.sleep(3 * (i + 1))


def rijen(rapport):
    uit, start = [], 0
    while True:
        body = urllib.parse.urlencode({"draw": 1, "start": start, "length": 100,
                                       "order[0][column]": 0, "order[0][dir]": "desc"}).encode()
        req = urllib.request.Request(f"{BASIS}/Reports/GetReportData/{rapport}", data=body, headers=UA)
        d = json.loads(ophalen(req))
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


def kop(t):
    """Leesbare titel: 'Schriftelijke vragen PVV inz fietsdiefstallen 20180826' -> 'Fietsdiefstallen'."""
    t = re.sub(r"\s+", " ", t or "").strip()
    vorig = None
    while vorig != t:
        vorig = t
        t = re.sub(r"^(fractie\s+pvv\s*-\s*|schriftelijke\s+|vragen\s+|pvv\s+|fractie\s+|inz(ake)?\.?\s+|over\s+)", "", t, flags=re.I)
    t = re.sub(r"\s+\d{8}$", "", t).strip()
    return t[:1].upper() + t[1:]


def documenten(rij_id):
    """[(naam, documentId)] van de bijlagen op de itempagina."""
    req = urllib.request.Request(f"{BASIS}/Reports/Item/{rij_id}", headers={"User-Agent": UA["User-Agent"]})
    s = ophalen(req, 2)
    uit = []
    for m in re.finditer(r'<a[^>]+href="/Reports/Document/[^"?]+\?documentId=([0-9a-f-]{36})"[^>]*>(.*?)</a>', s, re.S):
        naam = html.unescape(re.sub(r"<[^>]+>", " ", m.group(2)))
        naam = re.sub(r"\s+\d+\s*[KM]B\s*$", "", re.sub(r"\s+", " ", naam).strip())
        uit.append((naam, m.group(1)))
    return uit


ANTWOORD = re.compile(r"(beantwoording|antwoord|\bUIT\b)", re.I)


def pdfs(rij_id):
    vraag = antwoord = ""
    for naam, doc in documenten(rij_id):
        url = f"{BASIS}/Document/View/{doc}"
        if ANTWOORD.search(naam):
            antwoord = antwoord or url
        else:
            vraag = vraag or url
    return vraag, antwoord


def main(uit, vorige=None):
    oud = {}
    try:
        oud = {v["id"]: v for v in json.load(open(vorige)).get("vragen", [])} if vorige else {}
    except Exception:
        pass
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
        datum = iso(r.get("registrationdate", ""))
        if not datum:  # lege dubbele registratie zonder datum en stukken
            continue
        v = {"id": r["DT_RowId"], "datum": datum, "titel": (r.get("title") or "").strip(),
             "kop": kop(r.get("title")), "fracties": lijst(r.get("fracties")),
             "beantwoord": iso(r.get("datumantwoord") or ""),
             "link": f"{BASIS}/Reports/Item/{r['DT_RowId']}"}
        o = oud.get(v["id"], {})
        if o.get("antwoord_pdf") and o.get("vraag_pdf"):
            v["vraag_pdf"], v["antwoord_pdf"] = o["vraag_pdf"], o["antwoord_pdf"]
        else:
            try:
                v["vraag_pdf"], v["antwoord_pdf"] = pdfs(v["id"])
            except Exception:
                v["vraag_pdf"], v["antwoord_pdf"] = o.get("vraag_pdf", ""), o.get("antwoord_pdf", "")
        vragen.append(v)
    vragen.sort(key=lambda v: v["datum"], reverse=True)
    res["vragen"] = vragen
    json.dump(res, open(uit, "w"), ensure_ascii=False, indent=1)
    print(len(res["moties"]), "moties,", len(res["amendementen"]), "amendementen,", len(vragen), "vragen")


if __name__ == "__main__":
    main(sys.argv[1], sys.argv[2] if len(sys.argv) > 2 else None)
