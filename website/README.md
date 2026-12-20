# Zelfbijwerkend raadsblok voor pvvoverijssel.nl/almelo

- `raadblok.js`: laadt de openbare iBabs-agenda (`ibabs.json` op branch `nieuws-data`, elk uur) en `website.json` (main) en tekent de blokken in de huisstijl.
- `../website.json`: OPENBAAR. Uitgelichte onderwerpen en korte agendateksten. Alleen openbare feiten uit iBabs met link; nooit aandachtspunten, strategie, inzendingen of vertrouwelijke stukken. De maandagtaak werkt dit bij. Ouder dan 21 dagen: de kolom Uitgelicht verdwijnt vanzelf.
- `live_url` in website.json: vul een livestream-link in als die er is; dan wordt de knop op vergaderdagen "Kijk live mee".

In Joomla: zie website-automatisch/PLAKBLOKKEN-KLAAR.txt in de projectmap. Homepage: module met `<div class="pvv-raadblok-home">...</div>`; Nieuws-overzicht (pagina-klasse pvv-nieuws) krijgt het brede blok vanzelf.
- Pagina Schriftelijke vragen (/almelo/index.php/nieuws/schriftelijke-vragen): plakblok met `<div class="pvv-vg">` (vaste lijst als terugval). `raadblok.js` vervangt die door kaarten uit `pvv.json` (branch nieuws-data): alle PVV-vragen uit iBabs met PDF van de vragen en het antwoord van het college, tellers en filters. Nieuwe vragen en antwoorden verschijnen vanzelf (workflow elk uur).

## In de media (automatisch)
- `scripts/media.py` zoekt elk uur in de feeds van 1Twente, Almelo1 en Oost naar berichten over de PVV-fractie Almelo (fractienamen, "PVV-fractie", "fractie van de PVV" e.d. in combinatie met Almelo) en schrijft `media.json` op branch `nieuws-data`. Alleen kop, datum, bron en link.
- `raadblok.js` toont de lijst vanzelf bovenaan `/almelo/index.php/nieuws/in-de-media` (ook `in-de-media-1`) (of in `<div class="pvv-media"></div>`).
- Onterechte treffer verbergen: zet de link in `website.json` onder `media_verbergen`.

## Homepage-kaarten (automatisch)
- `homeKaarten()` in `raadblok.js` zet bovenaan de homepage (`/almelo/`, `/almelo/index.php`) per zelfbijwerkende pagina een kaart met het nieuwste item, in deze volgorde: Laatste nieuws (breed, met foto; eigen Joomla-RSS van Nieuws, zonder persberichten en andere subpagina's), In de media (`media.json`), Persberichten (eigen Joomla-RSS van die categorie), moties en amendementen en schriftelijke vragen (beide `pvv.json`). Klik op een kaart gaat naar die pagina. Een kaart zonder inhoud verschijnt niet.
- Staat het blok op de verkeerde plek, plaats dan `<div class="pvv-home-kaarten"></div>` in een module of Builder-element; dan komt het daar.
