/* PVV Almelo - zelfbijwerkend raadsblok voor pvvoverijssel.nl/almelo
 * Laad dit script een keer (YOOtheme > Aangepaste code > Script).
 * Homepage: module "Aangepast" in de zijkolom met
 *   <div class="pvv-raadblok-home">Komende vergaderingen worden geladen...</div>
 * Nieuws-overzicht (pagina-klasse pvv-nieuws): het brede blok komt er vanzelf bovenaan.
 * Elders kan ook <div class="pvv-raadblok-nieuws">...</div> geplaatst worden.
 * Bronnen (alleen openbare informatie):
 *   - ibabs.json  : openbare iBabs-kalender, elk uur bijgewerkt (branch nieuws-data)
 *   - website.json: uitgelichte onderwerpen + korte agendateksten, door de maandagtaak bijgewerkt
 * Lukt het ophalen niet, dan blijft het blok onzichtbaar.
 */
(function () {
  "use strict";
  var IBABS = "https://raw.githubusercontent.com/Rijkenk/pvv-almelo-app/nieuws-data/ibabs.json";
  var SITE = "https://raw.githubusercontent.com/Rijkenk/pvv-almelo-app/main/website.json";
  var KALENDER = "https://almelo.bestuurlijkeinformatie.nl/Calendar";
  var MOTIES = "/almelo/index.php/nieuws/moties-en-amendementen";
  var MAANDEN = ["jan", "feb", "mrt", "apr", "mei", "jun", "jul", "aug", "sep", "okt", "nov", "dec"];
  var MAANDEN_LANG = ["januari", "februari", "maart", "april", "mei", "juni", "juli", "augustus", "september", "oktober", "november", "december"];
  var UITGELICHT_MAX_DAGEN = 21; // ouder dan dit: kolom "Uitgelicht" verbergen

  var CSS =
    ".pvv-rb{font-family:inherit;color:#102554;line-height:1.4;margin:0 0 22px}" +
    ".pvv-rb *{box-sizing:border-box}" +
    ".pvv-rb .rb-kaart{background:#fff;border-radius:14px;overflow:hidden;box-shadow:0 8px 28px rgba(16,37,84,.10);border-bottom:5px solid #e30613}" +
    ".pvv-rb .rb-kop{background:#102554;padding:20px 22px 18px;border-bottom:4px solid #ffcc00}" +
    ".pvv-rb .rb-kicker,#tm-sidebar .pvv-rb .rb-kicker{display:block!important;margin:0 0 6px!important;padding:0!important;color:#ffcc00!important;font-family:inherit!important;font-weight:700;letter-spacing:.14em;font-size:11px;text-transform:uppercase}" +
    ".pvv-rb .rb-kicker.rood,#tm-sidebar .pvv-rb .rb-kicker.rood{color:#e30613!important}" +
    ".pvv-rb .rb-titel,#tm-sidebar .pvv-rb .rb-titel{display:block!important;margin:0!important;padding:0!important;color:#fff!important;text-transform:none!important;letter-spacing:0!important;font-size:21px!important;font-weight:800;line-height:1.15}" +
    ".pvv-rb .rb-body{padding:14px 22px 20px}" +
    ".pvv-rb .rb-item{display:flex;gap:14px;padding:12px 0;border-bottom:1px solid #e8ecf3;color:inherit!important;text-decoration:none!important}" +
    ".pvv-rb .rb-item:last-of-type{border-bottom:0}" +
    ".pvv-rb a.rb-item:hover .rb-it{text-decoration:underline}" +
    ".pvv-rb .rb-dat{flex:0 0 52px;height:56px;border-radius:8px;background:#f3f5f9;text-align:center;padding-top:6px;border:2px solid #102554;color:#102554}" +
    ".pvv-rb .rb-dat b{display:block;font-size:20px;line-height:1.05}" +
    ".pvv-rb .rb-dat small{display:block;font-size:11px;font-weight:700;text-transform:uppercase}" +
    ".pvv-rb .rb-dat.raad,#tm-sidebar .pvv-rb .rb-dat.raad{background:#102554;color:#fff!important}" +
    ".pvv-rb .rb-dat b,.pvv-rb .rb-dat small,#tm-sidebar .pvv-rb .rb-dat b,#tm-sidebar .pvv-rb .rb-dat small{color:inherit!important}" +
    ".pvv-rb .rb-dat.nu,#tm-sidebar .pvv-rb .rb-dat.nu{background:#e30613;border-color:#e30613;color:#fff!important}" +
    ".pvv-rb .rb-it{font-weight:800;font-size:15px;color:#102554}" +
    ".pvv-rb .rb-lab{display:inline-block;font-size:10px;font-weight:800;letter-spacing:.08em;text-transform:uppercase;background:#ffcc00;color:#102554;border-radius:4px;padding:2px 6px;margin-left:6px;vertical-align:2px}" +
    ".pvv-rb .rb-lab.rood{background:#e30613;color:#fff}" +
    ".pvv-rb .rb-id{font-size:13px;color:#43506b;margin-top:3px;line-height:1.4}" +
    ".pvv-rb .rb-knop{display:inline-block;background:#e30613;color:#fff!important;font-weight:700;text-transform:uppercase;letter-spacing:.05em;font-size:13px;padding:11px 20px;border-radius:6px;text-decoration:none!important;box-shadow:0 4px 0 #a5040e;margin-top:10px}" +
    ".pvv-rb .rb-knop.blauw{background:#102554;box-shadow:0 4px 0 #e30613}" +
    ".pvv-rb .rb-stamp{font-size:11px;color:#7b869c;margin-top:14px}" +
    ".pvv-rb .rb-grid{display:grid;grid-template-columns:1fr 1fr;gap:36px;padding:22px 30px 10px}" +
    ".pvv-rb.nieuws .rb-kop{padding:24px 30px}" +
    ".pvv-rb.nieuws .rb-titel{font-size:28px}" +
    ".pvv-rb ul.rb-speelt{padding-left:18px;margin:6px 0 0}" +
    ".pvv-rb ul.rb-speelt li{margin:0 0 12px;font-size:14px;line-height:1.45;color:#102554}" +
    ".pvv-rb ul.rb-speelt a{color:#e30613;font-weight:700;text-decoration:none;font-size:12px;white-space:nowrap}" +
    "@media (max-width:760px){.pvv-rb .rb-grid{grid-template-columns:1fr;gap:18px;padding:18px 22px 6px}.pvv-rb.nieuws .rb-kop{padding:20px 22px}.pvv-rb.nieuws .rb-titel{font-size:22px}.pvv-rb.nieuws .rb-stamp{padding:0 22px 16px!important}}";

  // Procedurele agendapunten die we niet tonen
  var WEG = /^(opening|sluiting|vaststellen (van de )?(agenda|besluitenlijst)|vaststellen afhandelwijze|ingekomen stukken|aan de gemeenteraad|raadsbrieven vanuit|mondelinge vragenhalfuur|vragenhalfuur|ordevoorstel|raadsvoorstel (hamerstuk|bespreekstuk)|mededelingen|rondvraag|spreektijd)/i;

  function el(tag, cls, tekst) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (tekst != null) e.textContent = tekst;
    return e;
  }
  function veiligeLink(u) {
    return typeof u === "string" && /^(https:\/\/|\/almelo\/)/.test(u) ? u : null;
  }
  function dagKey(d) {
    return d.getFullYear() + "-" + ("0" + (d.getMonth() + 1)).slice(-2) + "-" + ("0" + d.getDate()).slice(-2);
  }
  function parseT(s) { // "2026-12-15T19:30" als lokale (Nederlandse) tijd
    var m = /^(\d{4})-(\d\d)-(\d\d)T(\d\d):(\d\d)/.exec(s || "");
    return m ? new Date(+m[1], m[2] - 1, +m[3], +m[4], +m[5]) : null;
  }
  function tijd(d) { return ("0" + d.getHours()).slice(-2) + "." + ("0" + d.getMinutes()).slice(-2) + " uur"; }

  function kortOnderwerp(desc) {
    if (!desc || /nog niet gepubliceerd/i.test(desc)) return "";
    var afgekapt = /…$/.test(desc);
    var delen = desc.split(";").map(function (s) { return s.trim(); });
    if (afgekapt) delen.pop(); // laatste punt is half
    var uit = [];
    delen.forEach(function (s) {
      if (WEG.test(s)) return;
      s = s.replace(/^politieke avond\s*\d*\s*:\s*/i, "")
           .replace(/\s*-\s*(oordeelsvormend|informerend|beeldvormend|besluitvormend)( beraad)?$/i, "")
           .replace(/^spreekrecht\s*-\s*/i, "spreekrecht: ")
           .replace(/^(vaststelling|gewijzigde vaststelling|vaststellen)\s+/i, "")
           .replace(/^raadsvoorstel\s+/i, "")
           .trim();
      if (!s || WEG.test(s)) return;
      s = s.replace(/^zienswijze op /i, "zienswijze ").replace(/\s+(regio Almelo )?\d{4}-\d{4}$/i, "");
      if (s.length > 48) s = s.slice(0, 46).replace(/\s+\S*$/, "") + "…";
      if (uit.indexOf(s) < 0) uit.push(s);
    });
    return uit.slice(0, 3).join(", ");
  }

  function komende(events, n) {
    var nu = new Date();
    return (events || [])
      .filter(function (e) { return e && (e.type === "raad" || e.type === "beraad"); })
      .map(function (e) {
        var b = parseT(e.t), eind = parseT(e.end) || (b && new Date(b.getTime() + 3.5 * 3600e3));
        return b ? { e: e, b: b, eind: eind } : null;
      })
      .filter(function (x) { return x && x.eind > nu; })
      .sort(function (a, b) { return a.b - b.b; })
      .slice(0, n);
  }

  function itemNode(x, site) {
    var e = x.e, b = x.b, vandaag = dagKey(new Date()), morgen = dagKey(new Date(Date.now() + 864e5));
    var link = veiligeLink(e.link);
    var it = el(link ? "a" : "div", "rb-item");
    if (link) { it.href = link; it.target = "_blank"; it.rel = "noopener"; }
    var isRaad = e.type === "raad";
    var dk = dagKey(b);
    var dat = el("div", "rb-dat" + (dk === vandaag ? " nu" : isRaad ? " raad" : ""));
    dat.appendChild(el("b", null, String(b.getDate())));
    dat.appendChild(el("small", null, MAANDEN[b.getMonth()]));
    it.appendChild(dat);
    var tekst = el("div");
    var titel = /^raad$/i.test(e.title) ? "Gemeenteraad" : String(e.title || "").replace(/\s*-\s*reserve avond/i, " (reserveavond)");
    var t = el("div", "rb-it", titel);
    if (dk === vandaag) t.appendChild(el("span", "rb-lab rood", b.getHours() >= 17 ? "Vanavond" : "Vandaag"));
    else if (dk === morgen) t.appendChild(el("span", "rb-lab rood", "Morgen"));
    else if (isRaad && !/hamer/i.test(e.title)) t.appendChild(el("span", "rb-lab", "Besluit"));
    tekst.appendChild(t);
    var kort = (site && site.agenda_kort && site.agenda_kort[dk + (isRaad ? "-raad" : "-beraad")]) ||
               (site && site.agenda_kort && site.agenda_kort[dk]) || kortOnderwerp(e.desc);
    tekst.appendChild(el("div", "rb-id", tijd(b) + " · " + (kort || "agenda volgt")));
    it.appendChild(tekst);
    return it;
  }

  function knopNode(items, site, kleur) {
    var live = site && veiligeLink(site.live_url);
    var vandaag = items.length && dagKey(items[0].b) === dagKey(new Date());
    var a = el("a", "rb-knop" + (kleur ? " " + kleur : ""));
    a.target = "_blank"; a.rel = "noopener";
    if (vandaag && live) { a.textContent = "Kijk live mee"; a.href = live; }
    else if (vandaag && veiligeLink(items[0].e.link)) { a.textContent = "Agenda van vanavond"; a.href = items[0].e.link; }
    else { a.textContent = "Alle vergaderingen"; a.href = KALENDER; }
    return a;
  }

  function datumLang(s) {
    var d = parseT((s || "").slice(0, 10) + "T12:00");
    return d ? d.getDate() + " " + MAANDEN_LANG[d.getMonth()] + " " + d.getFullYear() : "";
  }

  function renderHome(box, ibabs, site) {
    var items = komende(ibabs.events, 3);
    if (!items.length) return false;
    var k = el("div", "rb-kaart"), kop = el("div", "rb-kop"), body = el("div", "rb-body");
    kop.appendChild(el("div", "rb-kicker", "Gemeenteraad Almelo"));
    kop.appendChild(el("div", "rb-titel", "Komende vergaderingen"));
    items.forEach(function (x) { body.appendChild(itemNode(x, site)); });
    body.appendChild(knopNode(items, site));
    body.appendChild(el("div", "rb-stamp", "Automatisch bijgewerkt · bron: raadsinformatie gemeente Almelo"));
    k.appendChild(kop); k.appendChild(body); box.appendChild(k);
    return true;
  }

  function renderNieuws(box, ibabs, site) {
    var items = komende(ibabs.events, 4);
    var u = (site && site.uitgelicht) || [];
    var vers = site && site.bijgewerkt && (Date.now() - parseT(site.bijgewerkt.slice(0, 10) + "T12:00")) < UITGELICHT_MAX_DAGEN * 864e5;
    if (!vers) u = [];
    if (!items.length && !u.length) return false;
    var k = el("div", "rb-kaart"), kop = el("div", "rb-kop");
    kop.appendChild(el("div", "rb-kicker", "Deze week in de raad"));
    kop.appendChild(el("div", "rb-titel", "Wat speelt er in Almelo?"));
    k.appendChild(kop);
    var grid = el("div", "rb-grid");
    if (items.length) {
      var l = el("div");
      l.appendChild(el("p", "rb-kicker rood", "Op de agenda"));
      items.forEach(function (x) { l.appendChild(itemNode(x, site)); });
      l.appendChild(knopNode(items, site));
      grid.appendChild(l);
    }
    if (u.length) {
      var r = el("div");
      r.appendChild(el("p", "rb-kicker rood", "Uitgelicht"));
      var ul = el("ul", "rb-speelt");
      u.slice(0, 4).forEach(function (x) {
        var li = el("li");
        li.appendChild(el("b", null, x.kop || ""));
        if (x.tekst) li.appendChild(document.createTextNode(" " + x.tekst + " "));
        var href = veiligeLink(x.link);
        if (href) {
          var a = el("a", null, (x.linktekst || "Lees meer") + " ›");
          a.href = href; a.target = "_blank"; a.rel = "noopener";
          li.appendChild(a);
        }
        ul.appendChild(li);
      });
      r.appendChild(ul);
      var mk = el("a", "rb-knop blauw", "Onze moties en vragen");
      mk.href = MOTIES;
      r.appendChild(mk);
      grid.appendChild(r);
    } else {
      grid.style.gridTemplateColumns = "1fr";
    }
    k.appendChild(grid);
    var st = el("div", "rb-stamp", "Automatisch bijgewerkt" + (vers ? " op " + datumLang(site.bijgewerkt) : "") + " · bron: almelo.bestuurlijkeinformatie.nl");
    st.style.cssText = "padding:0 30px 18px;margin:0";
    k.appendChild(st);
    box.appendChild(k);
    return true;
  }

  function haal(url) {
    return fetch(url + "?t=" + Math.floor(Date.now() / 300000), { cache: "no-store" })
      .then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); });
  }

  function variantVan(box) {
    if (box.getAttribute("data-variant") === "nieuws" || /pvv-raadblok-nieuws/.test(box.className)) return "nieuws";
    return "home";
  }

  // Nieuws-overzicht (/almelo/index.php/nieuws, eerste pagina): blok automatisch bovenaan de inhoud
  function autoNieuws() {
    if (document.querySelector(".pvv-raadblok-nieuws, .pvv-raadblok[data-variant=nieuws]")) return;
    if (!/\/nieuws\/?$/.test(location.pathname)) return;              // alleen de Nieuws-pagina zelf
    if (/[?&](limitstart|start)=[1-9]/.test(location.search)) return;  // niet op pagina 2, 3, ...
    var art = document.querySelector(".uk-article");
    if (!art) return;
    var box = el("div", "pvv-raadblok-nieuws");
    var msg = document.getElementById("system-message-container");
    if (msg && msg.parentNode) { msg.parentNode.insertBefore(box, msg.nextSibling); return; }
    // anders: vlak voor het blok met berichten, binnen de hoofdkolom
    var main = document.getElementById("tm-main") || document.querySelector("main");
    if (!main) return;
    var e = art;
    while (e.parentElement && e.parentElement !== main && !(main && e.parentElement.contains(document.getElementById("tm-sidebar")))) e = e.parentElement;
    if (main && !main.contains(e)) return;
    e.parentNode.insertBefore(box, e);
  }

  // Homekaart hoort bovenaan de zijkolom, los van de module waarin hij geplakt is
  function isGrid(n) {
    return !!n && n.nodeType === 1 && (/(^|\s)uk-grid(\s|$)/.test(n.className || "") || n.hasAttribute("uk-grid"));
  }
  function naarZijkolom() {
    var zij = document.getElementById("tm-sidebar");
    if (!zij) return;
    Array.prototype.forEach.call(document.querySelectorAll(".pvv-raadblok-home, .pvv-raadblok[data-variant=home]"), function (box) {
      var oud = box.parentElement;
      // module-omhulling: voorouder die direct in de zijkolom of direct in een grid in de zijkolom staat
      var mod = null, e = box;
      while (e && e !== zij && e !== document.body) {
        var p = e.parentElement;
        if (p === zij || (isGrid(p) && zij.contains(p))) { mod = e; break; }
        e = p;
      }
      if (!zij.contains(box)) mod = null;
      var houder = el("div", "pvv-rb-houder");
      var lijst = mod ? mod.parentElement : zij;
      lijst.insertBefore(houder, lijst.firstChild);
      houder.appendChild(box);
      if (mod) { mod.style.display = "none"; return; }
      // stond buiten de zijkolom: lege omhulling verbergen
      var leeg = null; e = oud;
      while (e && e !== document.body && !e.matches(".tm-top, .tm-main, #tm-main, main, .uk-section, .uk-container, .tm-page") &&
             e.textContent.trim() === "" && !e.querySelector("img, iframe, video")) {
        leeg = e; e = e.parentElement;
      }
      if (leeg) leeg.style.display = "none";
    });
  }

  // De kaart heeft eigen opmaak: haal rand/achtergrond van de module-omhulling in de zijkolom weg
  function kaalModule(box) {
    var zij = document.getElementById("tm-sidebar");
    if (!zij || !zij.contains(box)) return;
    var e = box.parentElement;
    while (e && e !== zij) {
      if (!/(^|\s)(uk-card[\w-]*|uk-panel|uk-tile[\w-]*|moduletable[\w-]*|custom[\w-]*|[\w-]*pvv-kaart[\w-]*)(\s|$)/.test(e.className || "")) { e = e.parentElement; continue; }
      ["background", "box-shadow", "border", "padding"].forEach(function (p) {
        e.style.setProperty(p, p === "background" ? "transparent" : p === "box-shadow" ? "none" : "0", "important");
      });
      e.style.setProperty("border-radius", "0", "important");
      e = e.parentElement;
    }
  }

  function start() {
    autoNieuws();
    naarZijkolom();
    var boxes = document.querySelectorAll(".pvv-raadblok, .pvv-raadblok-home, .pvv-raadblok-nieuws");
    if (!boxes.length || !window.fetch || !window.Promise) {
      Array.prototype.forEach.call(boxes, function (b) { b.style.display = "none"; });
      return;
    }
    if (!document.getElementById("pvv-rb-css")) {
      var s = document.createElement("style"); s.id = "pvv-rb-css"; s.textContent = CSS;
      document.head.appendChild(s);
    }
    Promise.all([
      haal(IBABS).catch(function () { return { events: [] }; }),
      haal(SITE).catch(function () { return {}; })
    ]).then(function (res) {
      var heeftNieuws = Array.prototype.some.call(boxes, function (b) { return variantVan(b) === "nieuws"; });
      Array.prototype.forEach.call(boxes, function (box) {
        var variant = variantVan(box);
        if (heeftNieuws && variant === "home") { box.style.display = "none"; return; }
        box.innerHTML = "";
        box.className = "pvv-raadblok pvv-rb " + variant;
        var ok = variant === "nieuws" ? renderNieuws(box, res[0], res[1]) : renderHome(box, res[0], res[1]);
        if (!ok) { box.style.display = "none"; return; }
        if (variant === "home") kaalModule(box);
      });
    });
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start);
  else start();
})();
