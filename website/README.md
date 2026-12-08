# Zelfbijwerkend raadsblok voor pvvoverijssel.nl/almelo

- `raadblok.js`: laadt de openbare iBabs-agenda (`ibabs.json` op branch `nieuws-data`, elk uur) en `website.json` (main) en tekent de blokken in de huisstijl.
- `../website.json`: OPENBAAR. Uitgelichte onderwerpen en korte agendateksten. Alleen openbare feiten uit iBabs met link; nooit aandachtspunten, strategie, inzendingen of vertrouwelijke stukken. De maandagtaak werkt dit bij. Ouder dan 21 dagen: de kolom Uitgelicht verdwijnt vanzelf.
- `live_url` in website.json: vul een livestream-link in als die er is; dan wordt de knop op vergaderdagen "Kijk live mee".

In Joomla: zie PLAKBLOKKEN in de projectmap (website-automatisch/PLAKBLOKKEN-KLAAR.txt).
