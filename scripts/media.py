"""PVV Almelo in de media: zoekt in lokale nieuwsfeeds naar berichten over de PVV-fractie Almelo en schrijft media.json.

Voor de websitepagina Nieuws > In de media. Alleen kop, datum, bron en link (geen tekst of foto's: auteursrecht).
Elk nieuw artikel wordt een keer gecontroleerd (feedtekst, zo nodig de artikelpagina) en daarna onthouden.
Onterechte treffers verbergen: zet de link in website.json onder "media_verbergen".
Gebruik: python3 media.py vorige_media.json website.json media.json
"""
import html, json, re, sys, urllib.request
from datetime import datetime, timezone
from email.utils import parsedate_to_datetime
import xml.etree.ElementTree as ET

UA = {"User-Agent": "Mozilla/5.0 (compatible; pvv-almelo-app mediaoverzicht; github.com/Rijkenk/pvv-almelo-app)"}
NU = datetime.now(timezone.utc)
FEEDS = [  # (url, bron, gaat altijd over Almelo)
    ("https://www.1twente.nl/feed/almelo", "1Twente", True),
    ("https://www.1twente.nl/feed/politiek", "1Twente", False),
    ("https://almelo1.nl/feed/", "Almelo1", True),
    ("https://www.oost.nl/rss/twente.xml", "Oost", False),
    ("https://www.oost.nl/rss/nieuws.xml", "Oost", False),
]
NAMEN = re.compile(r"Manon Kuipers|Marnick Nijland|Kenneth Rijken|Remco Timmers|Mart van de Lisdonk", re.I)
PVV_LOKAAL = re.compile(r"PVV[- ]?(Almelo|fractie|fractievoorzitter|raadslid|raadsleden|motie)|fractie van de PVV|"
                        r"Almelose PVV|PVV in Almelo|PVV en LAS|LAS en PVV", re.I)
# Bekende berichten van voor de start van dit overzicht (gecontroleerd)
VAST = [
    {"titel": "Almelose politiek vraagt om aanpak 'gevaarlijkste rotonde': in vijf jaar tijd negentien fietsongevallen",
     "link": "https://www.1twente.nl/artikel/6383799/almelose-politiek-vraagt-om-aanpak-gevaarlijkste-rotonde-in-vijf-jaar-tijd-negentien-fietsongevallen",
     "datum": "2026-11-05T16:41:00Z", "bron": "1Twente"},
]
MAX_CONTROLES = 25  # artikelpagina's per run, om de omroepen niet te belasten


def get(url):
    with urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=30) as r:
        return r.read()


def iso(s):
    try: return parsedate_to_datetime(s).astimezone(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ")
    except Exception: return ""


def tekst(s):
    return html.unescape(re.sub(r"<[^>]+>", " ", s or ""))


def feed(url, bron, almelo):
    root = ET.fromstring(get(url))
    uit = []
    for it in root.iter("item"):
        titel, link = (it.findtext("title") or "").strip(), (it.findtext("link") or "").strip()
        if not titel or not link.startswith("https://"): continue
        inhoud = " ".join(tekst(c.text) for c in it if c.tag.endswith(("description", "encoded")))
        uit.append({"titel": tekst(titel).strip(), "link": link, "datum": iso(it.findtext("pubDate") or ""),
                    "bron": bron, "_tekst": titel + " " + inhoud, "_almelo": almelo})
    return uit


def artikeltekst(url):
    # Alleen alinea's, citaten en de omschrijving: geen menu's of lijsten met andere koppen
    h = get(url).decode("utf-8", "ignore")
    h = re.sub(r"(?is)<(script|style|nav|header|footer|aside)\b.*?</\1>", " ", h)
    delen = re.findall(r"(?is)<p\b[^>]*>(.*?)</p>", h)
    delen += re.findall(r'(?is)<div[^>]*class="[^"]*(?:quote|intro|lead)[^"]*"[^>]*>(.*?)</div>', h)
    delen += re.findall(r'(?is)<meta[^>]+(?:property|name)="(?:og:)?description"[^>]+content="([^"]*)"', h)
    return " ".join(tekst(d) for d in delen)


def treffer(t, almelo):
    if NAMEN.search(t): return True
    return bool(PVV_LOKAAL.search(t)) and (almelo or "almelo" in t.lower())


def main(vorig_pad, site_pad, uit_pad):
    try: vorig = json.load(open(vorig_pad, encoding="utf-8"))
    except Exception: vorig = {}
    try: verbergen = set(json.load(open(site_pad, encoding="utf-8")).get("media_verbergen", []))
    except Exception: verbergen = set()
    items = {i["link"]: i for i in VAST + vorig.get("items", [])}
    gezien = list(vorig.get("gecontroleerd", []))
    gezien_set, controles, fouten = set(gezien), 0, []
    for url, bron, almelo in FEEDS:
        try: kandidaten = feed(url, bron, almelo)
        except Exception as e:
            fouten.append(f"{url}: {e}"); continue
        for i in kandidaten:
            if i["link"] in items or i["link"] in gezien_set: continue
            t = i["_tekst"]
            hit = treffer(t, i["_almelo"])
            # Feedtekst is kort: open het artikel als het over Almelo kan gaan en (nog) geen treffer is
            if not hit and (i["_almelo"] or "almelo" in t.lower()):
                if controles >= MAX_CONTROLES: continue  # volgende run verder
                controles += 1
                try: hit = treffer(t + " " + artikeltekst(i["link"]), True if i["_almelo"] else False)
                except Exception as e:
                    fouten.append(f"{i['link']}: {e}"); continue
            gezien.append(i["link"]); gezien_set.add(i["link"])
            if hit:
                items[i["link"]] = {k: v for k, v in i.items() if not k.startswith("_")}
                print("Nieuw in de media:", i["titel"])
    lijst = sorted((i for i in items.values() if i["link"] not in verbergen), key=lambda i: i["datum"], reverse=True)[:100]
    uit = {"bijgewerkt": NU.strftime("%Y-%m-%dT%H:%M:%SZ"), "items": lijst, "gecontroleerd": gezien[-1500:]}
    if fouten: uit["fouten"] = fouten[:10]; print("; ".join(fouten), file=sys.stderr)
    with open(uit_pad, "w", encoding="utf-8") as f:
        json.dump(uit, f, ensure_ascii=False, indent=1)
    print(len(lijst), "berichten,", controles, "artikelen gecontroleerd")


if __name__ == "__main__":
    main(*sys.argv[1:4])
