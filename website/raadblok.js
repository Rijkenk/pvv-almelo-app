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
  var PVVDATA = "https://raw.githubusercontent.com/Rijkenk/pvv-almelo-app/nieuws-data/pvv.json";
  var SITE = "https://raw.githubusercontent.com/Rijkenk/pvv-almelo-app/main/website.json";
  var MEDIA = "https://raw.githubusercontent.com/Rijkenk/pvv-almelo-app/nieuws-data/media.json";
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
    var ruimte = el("div"); ruimte.style.height = "14px"; k.appendChild(ruimte);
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


  // ---------- Moties-pagina: nieuwe PVV-moties/amendementen uit iBabs automatisch toevoegen ----------
  var MND = { jan: 0, feb: 1, mrt: 2, maa: 2, apr: 3, mei: 4, jun: 5, jul: 6, aug: 7, sep: 8, okt: 9, nov: 10, dec: 11 };
  var KLEUR = { aangenomen: "#1f8a4c", verworpen: "#e30613", ingetrokken: "#8a8f9c", overig: "#102554" };

  function kaartDatum(kaart) { // "Motie · 6 okt 2026"
    var sp = kaart.querySelector("span");
    var m = sp && /(\d{1,2})\s+([a-z]{3})[a-z]*\.?\s+(\d{4})/i.exec(sp.textContent);
    return m && MND[m[2].toLowerCase()] != null ? new Date(+m[3], MND[m[2].toLowerCase()], +m[1]) : null;
  }
  function schoneTitel(t) {
    t = String(t || "").replace(/\s+/g, " ").trim();
    var i = t.indexOf(" - ");
    if (i > 0 && i < 70 && /(PVV|VVD|CDA|LAS|D66|GL|PRO|CU|FvD|D\.?Nu|Motie|^M\d)/i.test(t.slice(0, i))) t = t.slice(i + 3);
    t = t.replace(/^(motie( vreemd)?|amendement)\s*[:\-]?\s*/i, "").replace(/\s*\((aangenomen|verworpen)\)\s*$/i, "");
    return t.charAt(0).toUpperCase() + t.slice(1);
  }
  function statusVan(s) {
    s = String(s || "").toLowerCase();
    return /aangenomen/.test(s) ? "aangenomen" : /verworpen/.test(s) ? "verworpen" : /ingetrokken/.test(s) ? "ingetrokken" : "overig";
  }
  function isPVV(x) { return /(^|[^a-z])(pvv|partij voor de vrijheid)([^a-z]|$)/i.test(x); }
  function wie(it) {
    var alle = (it.indieners || []).concat(it.medeindieners || []);
    var anderen = alle.filter(function (x) { return !isPVV(x); });
    if ((it.indieners || []).length && isPVV(it.indieners[0]))
      return { tekst: "Ingediend door PVV" + (anderen.length ? " samen met " + anderen.join(", ") : ""), samen: anderen.length > 0 };
    return { tekst: "Ingediend door " + ((it.indieners || [])[0] || "andere fractie") + ", PVV mede-indiener", samen: true };
  }
  function nieuweKaart(it, soort) {
    var st = statusVan(it.status), k = KLEUR[st], d = parseT(it.datum + "T12:00"), w = wie(it);
    var buiten = el("div", "pvv-mo pvv-mo-auto");
    buiten.style.display = "flex";
    buiten.setAttribute("data-soort", soort);
    buiten.setAttribute("data-status", st);
    var bin = el("div");
    bin.style.cssText = "background:#fff;border-radius:10px;box-shadow:0 4px 18px rgba(16,37,84,.10);border-top:5px solid " + k + ";padding:20px 22px;flex:1;display:flex;flex-direction:column;";
    var rij = el("div");
    rij.style.cssText = "display:flex;justify-content:space-between;align-items:center;gap:10px;margin-bottom:10px;";
    var s1 = el("span", null, (soort === "motie" ? "Motie" : "Amendement") + " · " + d.getDate() + " " + MAANDEN[d.getMonth()] + " " + d.getFullYear());
    s1.style.cssText = "color:#e30613;font-weight:700;font-size:12px;letter-spacing:.12em;text-transform:uppercase;";
    var s2 = el("span", null, st === "overig" ? (it.status || "In behandeling") : st.charAt(0).toUpperCase() + st.slice(1));
    s2.style.cssText = "background:" + k + ";color:#fff;font-size:12px;font-weight:700;padding:3px 10px;border-radius:20px;white-space:nowrap;flex-shrink:0;";
    rij.appendChild(s1); rij.appendChild(s2); bin.appendChild(rij);
    var h = el("h3", null, schoneTitel(it.titel));
    h.style.cssText = "text-transform:none;font-family:inherit;margin:0 0 8px;color:#102554;font-size:19px;font-weight:800;line-height:1.3;";
    bin.appendChild(h);
    var p = el("p", null, w.tekst);
    p.style.cssText = "margin:0 0 16px;color:#5a6275;font-size:14px;";
    bin.appendChild(p);
    var href = veiligeLink(it.link);
    if (href) {
      var a = el("a", null, soort === "motie" ? "Lees de motie" : "Lees het amendement");
      a.href = href; a.target = "_blank"; a.rel = "noopener";
      a.style.cssText = "display:inline-block;margin-top:auto;align-self:flex-start;background:#102554;color:#fff;font-weight:700;font-size:13px;text-transform:uppercase;letter-spacing:.05em;padding:9px 18px;border-radius:6px;text-decoration:none;";
      bin.appendChild(a);
    }
    buiten.appendChild(bin);
    return { node: buiten, status: st, samen: w.samen };
  }
  function teller(label, erbij) {
    if (!erbij) return;
    Array.prototype.forEach.call(document.querySelectorAll("div"), function (d) {
      if (d.children.length === 0 && d.textContent.trim().toLowerCase() === label && d.previousElementSibling) {
        var n = d.previousElementSibling, v = parseInt(n.textContent, 10);
        if (!isNaN(v)) n.textContent = String(v + erbij);
      }
    });
  }
  function motiesPagina() {
    var mg = document.querySelector(".pvv-mg");
    if (!mg || mg.getAttribute("data-auto") || !window.fetch) return;
    mg.setAttribute("data-auto", "1");
    var nieuwste = 0, titels = [];
    Array.prototype.forEach.call(mg.querySelectorAll(".pvv-mo"), function (k) {
      var d = kaartDatum(k); if (d && +d > nieuwste) nieuwste = +d;
      var h = k.querySelector("h3"); if (h) titels.push(h.textContent.toLowerCase());
    });
    if (!nieuwste) return;
    haal(PVVDATA).then(function (data) {
      var nieuw = [];
      [["moties", "motie"], ["amendementen", "amendement"]].forEach(function (p) {
        (data[p[0]] || []).forEach(function (it) {
          var d = parseT((it.datum || "") + "T12:00");
          if (!d || +d <= nieuwste) return;
          var t = schoneTitel(it.titel).toLowerCase();
          if (titels.some(function (x) { return x.indexOf(t.slice(0, 25)) >= 0; })) return;
          nieuw.push({ it: it, soort: p[1], d: d });
        });
      });
      nieuw.sort(function (a, b) { return b.d - a.d; });
      var tel = { motie: 0, amendement: 0, aangenomen: 0, samen: 0 };
      for (var i = nieuw.length - 1; i >= 0; i--) {
        var k = nieuweKaart(nieuw[i].it, nieuw[i].soort);
        mg.insertBefore(k.node, mg.firstChild);
        tel[nieuw[i].soort]++; if (k.status === "aangenomen") tel.aangenomen++; if (k.samen) tel.samen++;
      }
      teller("moties", tel.motie); teller("amendementen", tel.amendement);
      teller("aangenomen", tel.aangenomen); teller("samen met andere fracties", tel.samen);
    }).catch(function () {});
  }

  // ---------- Pagina Schriftelijke vragen: volledig uit iBabs (pvv.json), incl. antwoord college ----------
  // Joomla: <div class="pvv-vg">...vaste lijst als terugval...</div>. Lukt ophalen, dan wordt de inhoud vervangen.
  var VG_CSS =
    ".pvv-vgw{color:#102554;line-height:1.45}.pvv-vgw *{box-sizing:border-box}" +
    ".pvv-vgw .vg-tel{display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:16px;margin:6px 0 26px}" +
    ".pvv-vgw .vg-t{background:#102554;border-radius:10px;padding:18px 20px;text-align:center}" +
    ".pvv-vgw .vg-t b{display:block;color:#ffcc00;font-size:38px;font-weight:900;line-height:1}" +
    ".pvv-vgw .vg-t span{display:block;color:#fff;font-size:14px;margin-top:6px}" +
    ".pvv-vgw .vg-fk{display:inline-block;background:#fff;border:2px solid #102554;color:#102554;font-weight:700;font-size:14px;padding:8px 16px;border-radius:30px;cursor:pointer;margin:0 6px 8px 0;font-family:inherit}" +
    ".pvv-vgw .vg-fk:hover{background:#e8edf7}.pvv-vgw .vg-fk.aan{background:#102554;color:#fff}" +
    ".pvv-vgw .vg-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(300px,1fr));gap:22px;margin-top:14px}" +
    ".pvv-vgw .vg-k{background:#fff;border-radius:10px;box-shadow:0 4px 18px rgba(16,37,84,.10);border-top:5px solid #1f8a4c;padding:20px 22px;display:flex;flex-direction:column}" +
    ".pvv-vgw .vg-k.open{border-top-color:#ffcc00}" +
    ".pvv-vgw .vg-r1{display:flex;justify-content:space-between;align-items:center;gap:10px;margin-bottom:10px}" +
    ".pvv-vgw .vg-kick{color:#e30613;font-weight:700;font-size:12px;letter-spacing:.12em;text-transform:uppercase}" +
    ".pvv-vgw .vg-lab{background:#1f8a4c;color:#fff;font-size:12px;font-weight:700;padding:3px 10px;border-radius:20px;white-space:nowrap;flex-shrink:0}" +
    ".pvv-vgw .open .vg-lab{background:#ffcc00;color:#102554}" +
    ".pvv-vgw h3.vg-h,.pvv-vgw .vg-h{text-transform:none!important;font-family:inherit!important;letter-spacing:0!important;margin:0 0 8px!important;color:#102554!important;font-size:19px!important;font-weight:800;line-height:1.3}" +
    ".pvv-vgw .vg-p{margin:0 0 4px;color:#5a6275;font-size:14px}" +
    ".pvv-vgw .vg-kn{display:flex;flex-wrap:wrap;gap:8px;margin-top:auto;padding-top:14px}" +
    ".pvv-vgw .vg-kn a{display:inline-block;background:#102554;color:#fff!important;font-weight:700;font-size:13px;text-transform:uppercase;letter-spacing:.05em;padding:9px 16px;border-radius:6px;text-decoration:none!important}" +
    ".pvv-vgw .vg-kn a.rood{background:#e30613}" +
    ".pvv-vgw .vg-meer{display:block;margin:26px auto 0;background:#fff;border:2px solid #102554;color:#102554;font-weight:700;font-size:14px;padding:10px 22px;border-radius:30px;cursor:pointer;font-family:inherit}" +
    ".pvv-vgw .vg-bron{margin:22px 0 0;font-size:13px;color:#5a6275}.pvv-vgw .vg-bron a{color:#102554}";
  var VG_EERST = 12; // daarna knop "Toon oudere vragen"

  function isoDatum(s) { var m = /^(\d{4})-(\d\d)-(\d\d)/.exec(s || ""); return m ? new Date(+m[1], m[2] - 1, +m[3]) : null; }
  function kortDatum(d) { return d.getDate() + " " + MAANDEN[d.getMonth()] + " " + d.getFullYear(); }
  function fractieNaam(f) {
    f = String(f || "").replace(/^Fractie\s+/i, "").trim();
    return /^democraten\.?nu$/i.test(f) ? "Democraten.Nu" : f;
  }
  function vraagKaart(v) {
    var d = isoDatum(v.datum), b = isoDatum(v.beantwoord);
    var klaar = !!(b || v.antwoord_pdf);
    var k = el("div", "vg-k" + (klaar ? "" : " open"));
    k.setAttribute("data-status", klaar ? "beantwoord" : "open");
    var r1 = el("div", "vg-r1");
    r1.appendChild(el("span", "vg-kick", "Vragen · " + (d ? kortDatum(d) : "")));
    r1.appendChild(el("span", "vg-lab", klaar ? "Beantwoord" : "Wacht op antwoord"));
    k.appendChild(r1);
    k.appendChild(el("h3", "vg-h", v.kop || v.titel || "Schriftelijke vragen"));
    var anderen = (v.fracties || []).map(fractieNaam).filter(function (f) { return !/^PVV$/i.test(f); });
    k.appendChild(el("p", "vg-p", "Gesteld door PVV" + (anderen.length ? " samen met " + anderen.join(" en ").replace(/ en (?=.* en )/g, ", ") : "")));
    if (klaar && b && d) {
      k.appendChild(el("p", "vg-p", "Antwoord college: " + kortDatum(b) + " (na " + Math.round((b - d) / 864e5) + " dagen)"));
    } else if (!klaar && d) {
      var uiterlijk = new Date(+d + 30 * 864e5);
      k.appendChild(el("p", "vg-p", "Het college antwoordt binnen 30 dagen (uiterlijk " + kortDatum(uiterlijk) + ")."));
    }
    var kn = el("div", "vg-kn");
    function knop(tekst, href, rood) {
      if (!href) return;
      var a = el("a", rood ? "rood" : null, tekst); a.href = href; a.target = "_blank"; a.rel = "noopener"; kn.appendChild(a);
    }
    knop("De vragen", v.vraag_pdf || v.link);
    knop("Het antwoord", v.antwoord_pdf, true);
    k.appendChild(kn);
    return k;
  }
  function vragenPagina() {
    var box = document.querySelector(".pvv-vg");
    if (!box || box.getAttribute("data-auto") || !window.fetch) return;
    box.setAttribute("data-auto", "1");
    haal(PVVDATA).then(function (data) {
      var vragen = (data.vragen || []).filter(function (v) { return isoDatum(v.datum); });
      vragen.sort(function (a, b) { return a.datum < b.datum ? 1 : a.datum > b.datum ? -1 : 0; });
      if (!vragen.length) return; // terugval-lijst blijft staan
      if (!document.getElementById("pvv-vg-css")) {
        var s = document.createElement("style"); s.id = "pvv-vg-css"; s.textContent = VG_CSS; document.head.appendChild(s);
      }
      var w = el("div", "pvv-vgw");
      var nBeantw = vragen.filter(function (v) { return v.beantwoord || v.antwoord_pdf; }).length;
      var nSamen = vragen.filter(function (v) { return (v.fracties || []).length > 1; }).length;
      var eerste = isoDatum(vragen[vragen.length - 1].datum).getFullYear();
      var tel = el("div", "vg-tel");
      [[vragen.length, "schriftelijke vragen sinds " + eerste], [nBeantw, "beantwoord door het college"], [vragen.length - nBeantw, "wachten op antwoord"], [nSamen, "samen met andere fracties"]].forEach(function (t) {
        if (!t[0]) return;
        var c = el("div", "vg-t"); c.appendChild(el("b", null, String(t[0]))); c.appendChild(el("span", null, t[1])); tel.appendChild(c);
      });
      w.appendChild(tel);
      var bar = el("div"), grid = el("div", "vg-grid"), filter = "alles", alles = false;
      var meer = el("button", "vg-meer", "Toon oudere vragen");
      meer.type = "button";
      function toon() {
        var n = 0;
        Array.prototype.forEach.call(grid.children, function (k) {
          var past = filter === "alles" || k.getAttribute("data-status") === filter;
          if (past) n++;
          k.style.display = past && (alles || filter !== "alles" || n <= VG_EERST) ? "" : "none";
        });
        meer.style.display = !alles && filter === "alles" && n > VG_EERST ? "" : "none";
      }
      [["alles", "Alles"], ["beantwoord", "Beantwoord"], ["open", "Wacht op antwoord"]].forEach(function (f) {
        var b = el("button", "vg-fk" + (f[0] === "alles" ? " aan" : ""), f[1]);
        b.type = "button";
        b.onclick = function () {
          filter = f[0];
          Array.prototype.forEach.call(bar.children, function (x) { x.className = "vg-fk"; });
          b.className = "vg-fk aan"; toon();
        };
        bar.appendChild(b);
      });
      w.appendChild(bar);
      vragen.forEach(function (v) { grid.appendChild(vraagKaart(v)); });
      w.appendChild(grid);
      meer.onclick = function () { alles = true; toon(); };
      w.appendChild(meer);
      var bron = el("p", "vg-bron", "Bron: ");
      var a = el("a", null, "overzicht schriftelijke vragen in het raadsinformatiesysteem van de gemeente Almelo");
      a.href = "https://almelo.bestuurlijkeinformatie.nl/Reports/Details/cc01393a-2759-45af-b76a-92d702156ac8"; a.target = "_blank"; a.rel = "noopener";
      bron.appendChild(a); bron.appendChild(document.createTextNode(". Deze lijst werkt zichzelf bij."));
      w.appendChild(bron);
      box.innerHTML = ""; box.appendChild(w);
      toon();
    }).catch(function () {});
  }

  // ---------- Pagina In de media: nieuwsberichten over PVV Almelo (media.json, elk uur uit lokale omroepen) ----------
  // Komt vanzelf bovenaan /nieuws/in-de-media, of in een <div class="pvv-media"></div> op een andere pagina.
  var MEDIA_EERST = 10;
  function mediaPagina() {
    var box = document.querySelector(".pvv-media");
    if (!box) {
      if (!/\/in-de-media(-\d+)?\/?$/.test(location.pathname)) return;
      if (/[?&](limitstart|start)=[1-9]/.test(location.search)) return;
      box = el("div", "pvv-media");
      var msg = document.getElementById("system-message-container");
      var main = document.getElementById("tm-main") || document.querySelector("main");
      if (msg && msg.parentNode) msg.parentNode.insertBefore(box, msg.nextSibling);
      else if (main) main.insertBefore(box, main.firstChild);
      else return;
    }
    if (box.getAttribute("data-auto") || !window.fetch) return;
    box.setAttribute("data-auto", "1");
    haal(MEDIA).then(function (data) {
      var items = (data.items || []).filter(function (x) { return veiligeLink(x.link) && x.titel; });
      if (!items.length) return;
      if (!document.getElementById("pvv-rb-css")) {
        var s = document.createElement("style"); s.id = "pvv-rb-css"; s.textContent = CSS; document.head.appendChild(s);
      }
      // Joomla-melding "Deze categorie bevat geen artikelen" is dan overbodig
      Array.prototype.forEach.call(document.querySelectorAll("#tm-main p, main p"), function (p) {
        if (/bevat geen artikelen/i.test(p.textContent)) p.style.display = "none";
      });
      box.className = "pvv-media pvv-rb nieuws";
      var k = el("div", "rb-kaart"), kop = el("div", "rb-kop"), body = el("div", "rb-body");
      kop.appendChild(el("div", "rb-kicker", "PVV Almelo in het nieuws"));
      kop.appendChild(el("div", "rb-titel", "In de media"));
      k.appendChild(kop);
      items.forEach(function (x, i) {
        var d = x.datum ? new Date(x.datum) : null;
        if (d && isNaN(d)) d = null;
        var a = el("a", "rb-item"); a.href = x.link; a.target = "_blank"; a.rel = "noopener";
        if (i >= MEDIA_EERST) a.style.display = "none";
        var dat = el("div", "rb-dat");
        if (d) { dat.appendChild(el("b", null, String(d.getDate()))); dat.appendChild(el("small", null, MAANDEN[d.getMonth()])); }
        a.appendChild(dat);
        var t = el("div");
        t.appendChild(el("div", "rb-it", x.titel));
        t.appendChild(el("div", "rb-id", (x.bron || "") + (d ? " · " + d.getDate() + " " + MAANDEN_LANG[d.getMonth()] + " " + d.getFullYear() : "") + " · lees het artikel ›"));
        a.appendChild(t);
        body.appendChild(a);
      });
      if (items.length > MEDIA_EERST) {
        var meer = el("a", "rb-knop blauw", "Toon oudere berichten"); meer.href = "#";
        meer.onclick = function (e) {
          e.preventDefault();
          Array.prototype.forEach.call(body.querySelectorAll(".rb-item"), function (x) { x.style.display = ""; });
          meer.style.display = "none";
        };
        body.appendChild(meer);
      }
      body.appendChild(el("p", "rb-stamp", "Deze lijst werkt zichzelf bij met berichten van lokale en regionale media."));
      k.appendChild(body);
      box.innerHTML = ""; box.appendChild(k);
    }).catch(function () {});
  }

  // ---------- Homepage: per zelfbijwerkende pagina een kaart met het nieuwste item; klik = naar die pagina ----------
  // Komt vanzelf bovenaan de homepage, of in <div class="pvv-home-kaarten"></div>.
  var HK_CSS =
    ".pvv-hk{display:grid;grid-template-columns:repeat(2,1fr);gap:18px;margin:0 0 26px;font-family:inherit}" +
    ".pvv-hk *{box-sizing:border-box}" +
    ".pvv-hk a.hk{display:flex;flex-direction:column;background:#fff;border-radius:12px;overflow:hidden;box-shadow:0 6px 22px rgba(16,37,84,.10);border-bottom:4px solid #e30613;color:#102554!important;text-decoration:none!important;transition:transform .15s,box-shadow .15s}" +
    ".pvv-hk a.hk:hover{transform:translateY(-3px);box-shadow:0 10px 28px rgba(16,37,84,.16)}" +
    ".pvv-hk .hk-kop{background:#102554;border-bottom:3px solid #ffcc00;padding:12px 16px;color:#ffcc00;font-weight:800;font-size:11px;letter-spacing:.12em;text-transform:uppercase}" +
    ".pvv-hk .hk-body{padding:14px 16px 16px;display:flex;flex-direction:column;flex:1}" +
    ".pvv-hk .hk-dat{color:#e30613;font-weight:700;font-size:12px;letter-spacing:.06em;text-transform:uppercase;margin-bottom:6px}" +
    ".pvv-hk .hk-t{font-weight:800;font-size:16px;line-height:1.3;color:#102554;display:-webkit-box;-webkit-line-clamp:4;-webkit-box-orient:vertical;overflow:hidden}" +
    ".pvv-hk .hk-m{font-size:13px;color:#5a6275;margin-top:8px}" +
    ".pvv-hk .hk-lab{display:inline-block;font-size:11px;font-weight:700;color:#fff;border-radius:20px;padding:2px 9px;margin-right:6px}" +
    ".pvv-hk .hk-meer{margin-top:auto;padding-top:14px;font-weight:800;font-size:13px;color:#e30613;text-transform:uppercase;letter-spacing:.05em}" +
    ".pvv-hk a.hk.groot{grid-column:1/-1;flex-direction:column}" +
    ".pvv-hk img.hk-img{display:block;width:100%;height:auto;max-height:none;margin:0;border-radius:0}" +
    ".pvv-hk .hk-kol{display:flex;flex-direction:column;flex:1}" +
    ".pvv-hk .groot .hk-t{font-size:22px;-webkit-line-clamp:3}" +
    ".pvv-hk.n1{grid-template-columns:1fr}.pvv-hk.n3{grid-template-columns:repeat(3,1fr)}" +
    "@media (max-width:900px){.pvv-hk.n3{grid-template-columns:1fr}}" +
    "@media (max-width:600px){.pvv-hk{grid-template-columns:1fr}}" +
    // Homepage op volle breedte: zijkolom-modules onder de kaarten, in rijen van drie (wens Kenneth 20-12-2026)
    ".pvv-home-breed>*{width:100%!important;flex:0 0 100%!important;max-width:100%!important}" +
    ".pvv-home-breed .pvv-hk{margin-bottom:0!important}.pvv-home-breed>#tm-sidebar{margin-top:-46px!important}.pvv-home-breed>#tm-sidebar::before{display:none!important}" +
    ".pvv-home-breed>#tm-sidebar>.uk-grid{display:grid!important;grid-template-columns:repeat(3,1fr);gap:24px;margin-left:0!important;align-items:stretch!important}" +
    ".pvv-home-breed>#tm-sidebar>.uk-grid>*{padding-left:0!important;margin-top:0!important;width:auto!important}" +
    ".pvv-home-breed .pvv-hk{grid-template-columns:repeat(4,1fr)}.pvv-home-breed .pvv-hk.n3{grid-template-columns:repeat(3,1fr)}" +
    ".pvv-home-breed .pvv-hk img.hk-img{max-height:380px;object-fit:contain;background:#102554}" +
    // zijkolomkaarten op home in dezelfde stijl als de homekaarten, even hoog per rij
    ".pvv-home-breed>#tm-sidebar>.uk-grid>*{display:flex}.pvv-home-breed>#tm-sidebar>.uk-grid>*>*{flex:1 1 auto;width:100%}" +
    ".pvv-home-breed #tm-sidebar .pvv-kaart{border-radius:12px!important;overflow:hidden;box-shadow:0 6px 22px rgba(16,37,84,.10)!important;border-bottom:4px solid #e30613!important;background:#fff!important}" +
    ".pvv-home-breed #tm-sidebar .pvv-kaart>.custom{padding:0 0 22px!important}" +
    ".pvv-home-breed #tm-sidebar .pvv-kaart>.custom>*{margin-left:0!important;margin-right:0!important;padding-left:22px!important;padding-right:22px!important}" +
    ".pvv-home-breed #tm-sidebar .pvv-kaart>.custom>:first-child{border-radius:0!important;margin-top:0!important;margin-bottom:18px!important;padding-top:20px!important;padding-bottom:18px!important}" +
    ".pvv-home-breed #tm-sidebar .pvv-rb .rb-kaart{border-radius:12px;border-bottom-width:4px;box-shadow:0 6px 22px rgba(16,37,84,.10)}" +
    ".pvv-home-breed #tm-sidebar .pvv-kaart>.custom>div:first-child{border-bottom:4px solid #ffcc00!important}" + // Steun-module miste de gele streep
    ".pvv-home-breed #tm-sidebar .pvv-kaart>h3{background:#102554;color:#fff!important;margin:0!important;padding:18px 22px!important;border-bottom:4px solid #ffcc00;font-size:20px;text-transform:uppercase}" +
    ".pvv-home-breed #tm-sidebar .pvv-kaart>h3::after{display:none!important}" + // geen klein geel streepje onder Ons programma
    ".pvv-home-breed #tm-sidebar .pvv-kaart:has(>.custom>p:first-child img){display:flex;flex-direction:column}" +
    ".pvv-home-breed #tm-sidebar .pvv-kaart>.custom:has(>p:first-child img){padding:0!important;flex:1;display:flex;align-items:center;background:#102554}" +
    ".pvv-home-breed #tm-sidebar .pvv-kaart>.custom>p:first-child:has(img){padding:0!important;margin:0!important;flex:1;display:flex}" +
    ".pvv-home-breed #tm-sidebar .pvv-kaart>.custom>p:first-child:has(img) a{display:flex;flex:1;align-items:center;justify-content:center}" +
    ".pvv-home-breed #tm-sidebar .pvv-kaart>.custom>p:first-child img{display:block;height:auto;width:auto;max-width:100%;max-height:320px;object-fit:contain}" +
    ".pvv-home-breed #tm-sidebar #module-117>.custom>p:first-child{background:#102554;color:#ffcc00!important;margin:0!important;padding-bottom:4px!important}" +
    ".pvv-home-breed #tm-sidebar #module-117>.custom>p:nth-child(2){background:#102554;color:#fff!important;margin:0 0 18px!important;padding-bottom:18px!important;border-bottom:4px solid #ffcc00}" +
    ".pvv-home-breed #tm-sidebar #module-117>.custom>p:nth-child(3){display:none}" +
    "@media (max-width:1100px){.pvv-home-breed>#tm-sidebar>.uk-grid{grid-template-columns:repeat(2,1fr)}.pvv-home-breed .pvv-hk{grid-template-columns:repeat(2,1fr)}}" +
    "@media (max-width:640px){.pvv-home-breed>#tm-sidebar>.uk-grid,.pvv-home-breed .pvv-hk,.pvv-home-breed .pvv-hk.n3{grid-template-columns:1fr}}";
  var PAD = {
    moties: MOTIES, vragen: "/almelo/index.php/nieuws/schriftelijke-vragen",
    media: "/almelo/index.php/nieuws/in-de-media-1", pers: "/almelo/index.php/nieuws/persberichten",
    nieuws: "/almelo/index.php/nieuws"
  };
  function isHome() { return /^\/almelo\/?(index\.php\/?(home\/?)?)?$/.test(location.pathname) && !/[?&](limitstart|start)=[1-9]/.test(location.search); }
  function joomlaFeed(pad, weg) { // eigen Joomla-categorie, zelfde domein: geen CORS nodig
    return fetch(pad + "?format=feed&type=rss", { cache: "no-store" }).then(function (r) { if (!r.ok) throw 0; return r.text(); })
      .then(function (t) {
        var items = new DOMParser().parseFromString(t, "text/xml").querySelectorAll("item");
        for (var i = 0; i < items.length; i++) {
          var it = items[i];
          var g = function (n) { var e = it.querySelector(n); return e ? e.textContent.trim() : ""; };
          var link = g("link");
          if (weg && weg.test(link)) continue; // bijv. persberichten niet nog eens als nieuws
          var img = /<img[^>]+src="([^"]+)"/i.exec(g("description"));
          var src = img ? img[1] : "";
          if (src && !/^(https?:)?\//.test(src)) src = "/almelo/" + src;
          return { titel: g("title"), datum: g("pubDate"), link: link, img: src };
        }
        return null;
      });
  }
  function homeKaarten() {
    var box = document.querySelector(".pvv-home-kaarten");
    if (!box) {
      if (!isHome()) return;
      box = el("div", "pvv-home-kaarten");
      var msg = document.getElementById("system-message-container");
      var main = document.getElementById("tm-main") || document.querySelector("main");
      if (msg && msg.parentNode) msg.parentNode.insertBefore(box, msg.nextSibling);
      else if (main) main.insertBefore(box, main.firstChild);
      else return;
    }
    if (box.getAttribute("data-auto") || !window.fetch || !window.Promise) return;
    box.setAttribute("data-auto", "1");
    var nix = function () { return null; };
    Promise.all([haal(PVVDATA).catch(nix), haal(MEDIA).catch(nix), joomlaFeed(PAD.pers).catch(nix),
      joomlaFeed(PAD.nieuws, /\/(persberichten|in-de-media[^/]*|moties-en-amendementen|schriftelijke-vragen)\//).catch(nix)]).then(function (r) {
      var pvv = r[0] || {}, media = r[1] || {}, pers = r[2], nws = r[3], kaarten = [];
      function nieuwste(l) { return (l || []).filter(function (x) { return x && x.datum && x.titel; }).sort(function (a, b) { return a.datum < b.datum ? 1 : a.datum > b.datum ? -1 : 0; })[0]; }
      function dat(s) { var d = /^\d{4}-\d\d-\d\d/.test(s || "") ? isoDatum(s) : new Date(s); return d && !isNaN(d) ? kortDatum(d) : ""; }
      var mo = nieuwste((pvv.moties || []).map(function (x) { x._s = "Motie"; return x; }).concat((pvv.amendementen || []).map(function (x) { x._s = "Amendement"; return x; })));
      if (mo) {
        var st = statusVan(mo.status);
        kaarten.push({ kop: "Moties en amendementen", pad: PAD.moties, dat: mo._s + " · " + dat(mo.datum), titel: schoneTitel(mo.titel),
          lab: st === "overig" ? "" : st.charAt(0).toUpperCase() + st.slice(1), kleur: KLEUR[st], meta: wie(mo).tekst, meer: "Alle moties" });
      }
      var vr = nieuwste(pvv.vragen);
      if (vr) {
        var klaar = !!(vr.beantwoord || vr.antwoord_pdf);
        kaarten.push({ kop: "Schriftelijke vragen", pad: PAD.vragen, dat: "Vragen · " + dat(vr.datum), titel: vr.kop || vr.titel,
          lab: klaar ? "Beantwoord" : "Wacht op antwoord", kleur: klaar ? "#1f8a4c" : "#c99a00", meta: "", meer: "Alle vragen" });
      }
      var me = nieuwste(media.items);
      if (me) kaarten.push({ kop: "In de media", pad: PAD.media, dat: (me.bron || "") + " · " + dat(me.datum), titel: me.titel, meta: "", meer: "Alle berichten" });
      if (nws && nws.titel) {
        var eigen = veiligeLink(nws.link) || (/^https:\/\/pvvoverijssel\.nl\/almelo\//.test(nws.link) ? nws.link : null);
        kaarten.push({ kop: "Laatste nieuws", pad: eigen || PAD.nieuws, dat: dat(nws.datum), titel: nws.titel, img: nws.img, groot: true, meta: "", meer: "Lees het bericht" });
      }
      if (pers && pers.titel) kaarten.push({ kop: "Persberichten", pad: PAD.pers, dat: dat(pers.datum), titel: pers.titel, meta: "", meer: "Alle persberichten" });
      if (!kaarten.length) { box.style.display = "none"; return; }
      var VOLGORDE = ["Laatste nieuws", "In de media", "Persberichten", "Moties en amendementen", "Schriftelijke vragen"]; // wens Kenneth 20-12-2026
      kaarten.sort(function (a, b) { return VOLGORDE.indexOf(a.kop) - VOLGORDE.indexOf(b.kop); });
      if (!document.getElementById("pvv-hk-css")) {
        var s = document.createElement("style"); s.id = "pvv-hk-css"; s.textContent = HK_CSS; document.head.appendChild(s);
      }
      var zk = document.getElementById("tm-sidebar");
      if (zk && zk.parentElement && isHome()) zk.parentElement.classList.add("pvv-home-breed");
      // vaste ruimte (24px) tussen homekaarten en zijkolomkaarten, op elk scherm (mobiel had 0)
      function sluitGat() {
        if (!zk || !zk.parentElement || !zk.parentElement.classList.contains("pvv-home-breed") || !box.offsetHeight) return;
        var eerste = Array.prototype.filter.call(zk.querySelectorAll(".uk-grid > *"), function (c) { return c.offsetHeight > 0; })[0];
        if (!eerste) return;
        var gat = eerste.getBoundingClientRect().top - box.getBoundingClientRect().bottom;
        var nu = parseFloat(getComputedStyle(zk).marginTop) || 0;
        if (Math.abs(gat - 24) > 1) zk.style.setProperty("margin-top", Math.round(nu + 24 - gat) + "px", "important");
      }
      var gatT; window.addEventListener("resize", function () { clearTimeout(gatT); gatT = setTimeout(sluitGat, 150); });
      window.addEventListener("load", sluitGat); setTimeout(sluitGat, 400); setTimeout(sluitGat, 1500);
      box.className = "pvv-home-kaarten pvv-hk n" + kaarten.filter(function (k) { return !k.groot; }).length;
      box.innerHTML = "";
      kaarten.forEach(function (k) {
        var a = el("a", "hk" + (k.groot ? " groot" : "")); a.href = k.pad;
        if (k.groot && k.img) {
          var fig = el("img", "hk-img"); fig.src = k.img; fig.alt = ""; fig.loading = "lazy"; fig.addEventListener("load", sluitGat); a.appendChild(fig);
        }
        var kol = k.groot ? el("div", "hk-kol") : a;
        if (k.groot) a.appendChild(kol);
        kol.appendChild(el("div", "hk-kop", k.kop));
        var b = el("div", "hk-body");
        if (k.dat) b.appendChild(el("div", "hk-dat", k.dat));
        b.appendChild(el("div", "hk-t", k.titel));
        if (k.lab || k.meta) {
          var m = el("div", "hk-m");
          if (k.lab) { var l = el("span", "hk-lab", k.lab); l.style.background = k.kleur || "#102554"; m.appendChild(l); }
          if (k.meta) m.appendChild(document.createTextNode(k.meta));
          b.appendChild(m);
        }
        b.appendChild(el("div", "hk-meer", k.meer + " ›"));
        kol.appendChild(b); box.appendChild(a);
      });
    }).catch(function () { box.style.display = "none"; });
  }

  // ---------- Pagina Persberichten: kaarten uit de eigen Joomla-feed van die categorie ----------
  var PB_CSS =
    ".pvv-pb{display:grid;grid-template-columns:repeat(2,1fr);gap:22px;margin:0 0 26px;font-family:inherit}" +
    ".pvv-pb *{box-sizing:border-box}" +
    ".pvv-pb a.pb{display:flex;flex-direction:column;background:#fff;border-radius:12px;overflow:hidden;box-shadow:0 6px 22px rgba(16,37,84,.10);border-bottom:4px solid #e30613;color:#102554!important;text-decoration:none!important;transition:transform .15s,box-shadow .15s}" +
    ".pvv-pb a.pb:hover{transform:translateY(-3px);box-shadow:0 10px 28px rgba(16,37,84,.16)}" +
    ".pvv-pb a.pb.eerste{grid-column:1/-1}" +
    ".pvv-pb img.pb-img{display:block;width:100%;height:auto;margin:0;border-radius:0}" +
    ".pvv-pb .pb-geen{height:8px;background:#102554;border-bottom:3px solid #ffcc00}" +
    ".pvv-pb .pb-body{padding:16px 18px 18px;display:flex;flex-direction:column;flex:1}" +
    ".pvv-pb .pb-dat{color:#e30613;font-weight:700;font-size:12px;letter-spacing:.06em;text-transform:uppercase;margin-bottom:6px}" +
    ".pvv-pb .pb-t{font-weight:800;font-size:18px;line-height:1.3;color:#102554}" +
    ".pvv-pb .eerste .pb-t{font-size:23px}" +
    ".pvv-pb .pb-i{font-size:14px;color:#43506b;margin-top:8px;line-height:1.5}" +
    ".pvv-pb .pb-meer{margin-top:auto;padding-top:14px;font-weight:800;font-size:13px;color:#e30613;text-transform:uppercase;letter-spacing:.05em}" +
    "@media (max-width:700px){.pvv-pb{grid-template-columns:1fr}}";
  function persPagina() {
    if (!/\/nieuws\/persberichten\/?$/.test(location.pathname) || !window.fetch || !window.DOMParser) return;
    if (document.querySelector(".pvv-pb")) return;
    fetch(PAD.pers + "?format=feed&type=rss", { cache: "no-store" }).then(function (r) { if (!r.ok) throw 0; return r.text(); }).then(function (t) {
      var items = Array.prototype.map.call(new DOMParser().parseFromString(t, "text/xml").querySelectorAll("item"), function (it) {
        var g = function (n) { var e = it.querySelector(n); return e ? e.textContent.trim() : ""; };
        var html = g("description"), img = /<img[^>]+src="([^"]+)"/i.exec(html), src = img ? img[1] : "";
        if (src && !/^(https?:)?\//.test(src)) src = "/almelo/" + src;
        var d = document.createElement("div"); d.innerHTML = html.replace(/<img[^>]*>/gi, "");
        var tekst = (d.textContent || "").replace(/\{[^}]*\}/g, "").replace(/\s+/g, " ").trim();
        if (tekst.length > 230) tekst = tekst.slice(0, 225).replace(/\s+\S*$/, "") + "…";
        return { titel: g("title"), link: g("link"), datum: g("pubDate"), img: src, tekst: tekst };
      }).filter(function (x) { return x.titel && /^https:\/\/pvvoverijssel\.nl\/almelo\//.test(x.link); });
      if (!items.length) return;
      if (!document.getElementById("pvv-pb-css")) {
        var s = document.createElement("style"); s.id = "pvv-pb-css"; s.textContent = PB_CSS; document.head.appendChild(s);
      }
      // Kale Joomla-lijst verbergen
      Array.prototype.forEach.call(document.querySelectorAll("#tm-main a[href*='/persberichten/'], main a[href*='/persberichten/']"), function (a) {
        var lijst = a.closest("table, ul, ol, form, .uk-list, .category-list, .uk-panel, .uk-card") || a.parentElement;
        if (lijst && !lijst.closest(".pvv-pb")) lijst.style.display = "none";
      });
      Array.prototype.forEach.call(document.querySelectorAll("#tm-main p, main p"), function (p) {
        if (/bevat geen artikelen/i.test(p.textContent)) p.style.display = "none";
      });
      var box = el("div", "pvv-pb");
      items.forEach(function (x, i) {
        var a = el("a", "pb" + (i === 0 ? " eerste" : "")); a.href = x.link;
        if (x.img) { var im = el("img", "pb-img"); im.src = x.img; im.alt = ""; im.loading = "lazy"; a.appendChild(im); }
        else a.appendChild(el("div", "pb-geen"));
        var b = el("div", "pb-body");
        var d = new Date(x.datum);
        if (!isNaN(d)) b.appendChild(el("div", "pb-dat", "Persbericht · " + kortDatum(d)));
        b.appendChild(el("div", "pb-t", x.titel));
        if (x.tekst) b.appendChild(el("div", "pb-i", x.tekst));
        b.appendChild(el("div", "pb-meer", "Lees het persbericht ›"));
        a.appendChild(b); box.appendChild(a);
      });
      var msg = document.getElementById("system-message-container");
      var main = document.getElementById("tm-main") || document.querySelector("main");
      if (msg && msg.parentNode) msg.parentNode.insertBefore(box, msg.nextSibling);
      else if (main) main.insertBefore(box, main.firstChild);
    }).catch(function () {});
  }

  function start() {
    persPagina();
    homeKaarten();
    mediaPagina();
    motiesPagina();
    vragenPagina();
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
