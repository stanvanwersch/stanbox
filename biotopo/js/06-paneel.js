// Paneel naast de kaart: stap 1 (omgeving) en stap 2 (perceel).
(function () {
  var NPI = window.NPI, M = window.NPI_METHODE, R = window.NPI_REKEN;
  var paneel = document.getElementById("paneel");

  function esc(t) { return String(t).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", "\"": "&quot;" }[c]; }); }
  function getal(v, dec) {
    if (v === null || v === undefined) return "–";
    return v.toLocaleString(NPI_TAAL() === "nl" ? "nl-NL" : "en-GB", { maximumFractionDigits: dec || 0, minimumFractionDigits: dec || 0 });
  }
  function klasseChip(waarde, lijst) {
    var k = R.klasse(waarde, lijst);
    return k ? "<span class=\"chip\" style=\"--chip:" + k.kleur + "\">" + NPI_L(k.naam) + "</span>" : "";
  }
  function balk(score, kleur) {
    var w = score === null ? 0 : Math.max(2, score);
    return "<span class=\"balk\"><span style=\"width:" + w + "%;background:" + kleur + "\"></span></span>";
  }
  function kleurScore(s) { var k = R.klasse(s, M.klassen); return k ? k.kleur : "#DDD6CC"; }

  function tegels(u) {
    return "<div class=\"tegels\">" +
      "<div class=\"tegel\"><div class=\"tegel-label\">" + NPI_T("score") + "</div>" +
      "<div class=\"tegel-getal\">" + (u.score === null ? "–" : Math.round(u.score)) + "<small>/100</small></div>" + klasseChip(u.score, M.klassen) + "</div>" +
      "<div class=\"tegel\"><div class=\"tegel-label\">" + NPI_T("potentie") + "</div>" +
      "<div class=\"tegel-getal\">" + (u.potentie === null ? "–" : "+" + Math.round(u.potentie)) + "<small> " + NPI_T("punten") + "</small></div>" + klasseChip(u.potentie, M.potentieKlassen) + "</div>" +
      "</div>";
  }

  function kruimels() {
    var s = NPI.stand, delen = [["nl", null, NPI_T("nederland")]];
    if (s.gemeente) delen.push(["gemeente", s.gemeente.id, s.gemeente.naam]);
    if (s.wijk) delen.push(["wijk", s.wijk.id, s.wijk.naam]);
    if (s.buurt) delen.push(["buurt", s.buurt.id, s.buurt.naam]);
    return "<nav class=\"kruimels\">" + delen.map(function (d, i) {
      return i === delen.length - 1 ? "<span>" + esc(d[2]) + "</span>" :
        "<button type=\"button\" data-actie=\"kies\" data-niveau=\"" + d[0] + "\" data-id=\"" + (d[1] || "") + "\">" + esc(d[2]) + "</button>";
    }).join("<span class=\"pijl\">›</span>") + "</nav>";
  }

  function vergelijking() {
    var s = NPI.stand, rijen = [];
    if (s.buurt) rijen.push([NPI_T("buurt"), s.buurt]);
    if (s.wijk) rijen.push([NPI_T("wijk"), s.wijk]);
    if (s.gemeente) rijen.push([NPI_T("gemeente"), s.gemeente]);
    rijen.push([NPI_T("nederland"), window.NPI_NEDERLAND]);
    if (rijen.length < 2) return "";
    return "<h3>" + NPI_T("vergelijk") + "</h3><div class=\"rijen\">" + rijen.map(function (r, i) {
      var u = NPI.uitkomst(r[1]);
      return "<div class=\"rij" + (i === 0 ? " eerste" : "") + "\"><span class=\"rij-naam\">" + r[0] + "</span>" + balk(u.score, kleurScore(u.score)) +
        "<span class=\"rij-getal\">" + (u.score === null ? "–" : Math.round(u.score)) + "</span></div>";
    }).join("") + "</div>";
  }

  function indicatoren(gebied) {
    var html = "<h3>" + NPI_T("indicatoren") + "</h3><div class=\"indicatoren\">";
    M.omgeving.forEach(function (ind) {
      var v = gebied.i[ind.id], s = R.indicator(ind, v);
      html += "<div class=\"ind\"><div class=\"ind-kop\"><span class=\"ind-naam\">" + NPI_L(ind.naam) + "</span>" +
        "<span class=\"ind-waarde\">" + (v === null ? NPI_T("geenData") : getal(v, ind.eenheid === "km" ? 1 : 0) + " " + ind.eenheid) + "</span></div>" +
        balk(s, kleurScore(s)) +
        "<div class=\"ind-uitleg\">" + NPI_L(ind.uitleg) + " <span class=\"zacht\">" + NPI_T("doel") + " " + (ind.doel < ind.slecht ? "≤ " : "≥ ") + getal(ind.doel) + " " + ind.eenheid + "</span></div></div>";
    });
    html += "</div><div class=\"extra\"><div class=\"zacht\">" + NPI_T("tellenNietMee") + "</div>";
    M.extra.forEach(function (e) {
      var v = gebied.i[e.id];
      html += "<div class=\"extra-rij\"><span>" + NPI_L(e.naam) + "</span><b>" + (v === null || v === undefined ? "–" : getal(v) + " " + e.eenheid) + "</b></div>";
    });
    return html + "</div>";
  }

  function lijst(kop, gebieden, niveau) {
    var gesorteerd = gebieden.slice().sort(function (a, b) {
      return (NPI.uitkomst(b).score || -1) - (NPI.uitkomst(a).score || -1);
    });
    return "<h3>" + kop + " <span class=\"zacht\">(" + gebieden.length + ")</span></h3><div class=\"rijen lijst\">" + gesorteerd.map(function (g) {
      var u = NPI.uitkomst(g);
      return "<button type=\"button\" class=\"rij\" data-actie=\"kies\" data-niveau=\"" + niveau + "\" data-id=\"" + g.id + "\"><span class=\"rij-naam\">" + esc(g.naam) + "</span>" +
        balk(u.score, kleurScore(u.score)) + "<span class=\"rij-getal\">" + (u.score === null ? "–" : Math.round(u.score)) + "</span></button>";
    }).join("") + "</div>";
  }

  function adresKaart() {
    var s = NPI.stand;
    if (s.adres) {
      return "<div class=\"adres-kaart\"><div><div class=\"zacht\">" + NPI_T("perceel") + "</div><b>" + esc(s.adres.naam) + "</b></div>" +
        "<button type=\"button\" class=\"knop knop-primair\" data-actie=\"stap\" data-stap=\"2\">" + NPI_T("naarPerceel") + "</button></div>";
    }
    return s.buurt ? "<p class=\"hint\">" + NPI_T("kiesAdres") + "</p>" : "";
  }

  function omgeving() {
    var s = NPI.stand;
    var gebied = s.buurt || s.wijk || s.gemeente || window.NPI_NEDERLAND;
    var soort = s.buurt ? "buurt" : s.wijk ? "wijk" : s.gemeente ? "gemeente" : "nederland";
    var html = kruimels();
    html += "<div class=\"pn-soort\">" + (soort === "nederland" ? "" : NPI_T(soort)) + "</div><h2>" + esc(gebied.naam === "Nederland" ? NPI_T("nederland") : gebied.naam) + "</h2>";
    if (gebied.inw) html += "<div class=\"pn-sub\">" + getal(gebied.inw) + " " + NPI_T("inwoners") + "</div>";
    html += tegels(NPI.uitkomst(gebied));
    html += adresKaart();
    if (soort === "nederland") html += "<p class=\"hint\">" + NPI_T("klikKaart") + "</p>";
    html += vergelijking();
    var data = s.gemeente && NPI.buurtData[s.gemeente.id];
    if (soort === "gemeente") {
      if (data) html += "<p class=\"hint\">" + NPI_T("klikBuurt") + "</p>" + lijst(NPI_T("wijken"), data.wijken, "wijk");
      else html += "<p class=\"hint\">" + NPI_T("laden") + "</p>";
    }
    if (soort === "wijk" && data) {
      html += lijst(NPI_T("buurten"), data.buurten.filter(function (b) { return b.wk === s.wijk.id; }), "buurt");
    }
    html += indicatoren(gebied);
    if (soort === "nederland") html += lijst(NPI_T("gemeente") + "n", window.NPI_GEMEENTEN, "gemeente").replace(NPI_T("gemeente") + "n", NPI_TAAL() === "nl" ? "Gemeenten" : "Municipalities");
    return html;
  }

  function perceel() {
    var s = NPI.stand;
    if (!s.adres) {
      return "<p class=\"hint\">" + NPI_T("kiesAdres") + "</p><button type=\"button\" class=\"knop knop-secundair\" data-actie=\"stap\" data-stap=\"1\">" + NPI_T("terugOmgeving") + "</button>";
    }
    var buurt = s.adres.buurt || s.buurt;
    var o = NPI.uitkomst(buurt);
    var p = R.perceel(s.antwoorden);
    var tot = R.totaal(o.score, p.score);
    var w = M.weging;

    var html = "<button type=\"button\" class=\"terug\" data-actie=\"stap\" data-stap=\"1\">" + NPI_T("terugOmgeving") + "</button>";
    html += "<div class=\"pn-soort\">" + NPI_T("perceel") + "</div><h2>" + esc(s.adres.naam) + "</h2>";

    // pand en perceel uit BAG en Kadaster
    var pc = s.perceel;
    if (pc === "laden") html += "<p class=\"hint\">" + NPI_T("laden") + "</p>";
    else if (pc) {
      html += "<div class=\"feiten\">" +
        (pc.bouwjaar ? "<div><span class=\"zacht\">" + NPI_T("bouwjaar") + "</span><b>" + pc.bouwjaar + "</b></div>" : "") +
        (pc.perceelOpp ? "<div><span class=\"zacht\">" + NPI_T("perceelOpp") + "</span><b>" + getal(pc.perceelOpp) + " m²</b></div>" : "") +
        (pc.pandOpp ? "<div><span class=\"zacht\">" + NPI_T("pandOpp") + "</span><b>" + getal(pc.pandOpp) + " m²</b></div>" : "") +
        (pc.perceelOpp && pc.pandOpp ? "<div><span class=\"zacht\">" + NPI_T("onbebouwd") + "</span><b>" + getal(Math.max(0, pc.perceelOpp - pc.pandOpp)) + " m²</b></div>" : "") +
        "</div>";
      if (pc && pc !== "laden" && pc.perceel && !NPI.stand.in3d) html += "<button type=\"button\" class=\"knop knop-secundair p3-paneelknop\" data-actie=\"3d\">" + NPI_T("p3Knop") + "</button>";
    }

    html += "<div class=\"tegels drie\">" +
      "<div class=\"tegel\"><div class=\"tegel-label\">" + NPI_T("omgevingScore") + "</div><div class=\"tegel-getal\">" + (o.score === null ? "–" : Math.round(o.score)) + "</div>" + klasseChip(o.score, M.klassen) + "</div>" +
      "<div class=\"tegel\"><div class=\"tegel-label\">" + NPI_T("perceelScore") + "</div><div class=\"tegel-getal\">" + Math.round(p.score) + "</div>" + klasseChip(p.score, M.klassen) + "</div>" +
      "<div class=\"tegel tegel-donker\"><div class=\"tegel-label\">" + NPI_T("gebouwScore") + "</div><div class=\"tegel-getal\">" + Math.round(tot) + "<small>/100</small></div>" + klasseChip(tot, M.klassen) + "</div>" +
      "</div><p class=\"zacht klein\">" + NPI_T("gebouwUitleg").replace("{o}", w.omgeving).replace("{p}", w.perceel) + "</p>";

    var potPerceel = p.potentie * w.perceel / (w.omgeving + w.perceel);
    var potBuurt = o.potentie === null ? null : o.potentie * w.omgeving / (w.omgeving + w.perceel);
    html += "<div class=\"rijen\">" +
      "<div class=\"rij\"><span class=\"rij-naam\">" + NPI_T("potentiePerceel") + "</span>" + balk(potPerceel, "#448072") + "<span class=\"rij-getal\">+" + Math.round(potPerceel) + "</span></div>" +
      (potBuurt === null ? "" : "<div class=\"rij\"><span class=\"rij-naam\">" + NPI_T("potentieBuurt") + "</span>" + balk(potBuurt, "#8FB3A8") + "<span class=\"rij-getal\">+" + Math.round(potBuurt) + "</span></div>") +
      "</div>";

    html += "<h3>" + NPI_T("maatregelen") + "</h3>";
    if (!p.maatregelen.length) html += "<p class=\"hint\">" + NPI_T("allesGoed") + "</p>";
    else html += "<ol class=\"maatregelen\">" + p.maatregelen.slice(0, 3).map(function (m) {
      var erbij = m.winst * w.perceel / (w.omgeving + w.perceel);
      return "<li><span>" + NPI_L(m.vraag.tip) + "</span><b>+" + getal(erbij, 0) + "</b></li>";
    }).join("") + "</ol>";

    html += "<h3>" + NPI_T("vragen") + "</h3><p class=\"zacht klein\">" + NPI_T("vragenUitleg") + "</p>";
    M.perceel.forEach(function (v, n) {
      var gekozen = s.antwoorden[v.id];
      html += "<fieldset class=\"vraag\"><legend><span class=\"vraag-nr\">" + (n + 1) + "</span>" + NPI_L(v.vraag) +
        (v.id === "groen" && s.groenGeschat && gekozen === s.groenGeschat.idx ? " <span class=\"chip chip-zacht\">" + NPI_T("geschat") + "</span>" : "") + "</legend><div class=\"opties\">" +
        v.opties.map(function (o, i) {
          return "<button type=\"button\" class=\"optie" + (gekozen === i ? " aan" : "") + "\" data-actie=\"antwoord\" data-vraag=\"" + v.id + "\" data-optie=\"" + i + "\" aria-pressed=\"" + (gekozen === i) + "\">" + NPI_L(o.label) + "</button>";
        }).join("") + "</div></fieldset>";
    });
    return html;
  }

  NPI.tekenPaneel = function () {
    var scroll = paneel.scrollTop;
    paneel.innerHTML = NPI.stand.stap === 1 ? omgeving() : perceel();
    paneel.scrollTop = scroll;
  };

  paneel.addEventListener("click", function (e) {
    var el = e.target.closest("[data-actie]");
    if (!el) return;
    var actie = el.getAttribute("data-actie");
    if (actie === "kies") NPI.kies(el.getAttribute("data-niveau"), el.getAttribute("data-id"));
    else if (actie === "stap") NPI.naarStap(+el.getAttribute("data-stap"));
    else if (actie === "3d") NPI.zetOndergrond("3d");
    else if (actie === "antwoord") {
      NPI.stand.antwoorden[el.getAttribute("data-vraag")] = +el.getAttribute("data-optie");
      NPI.tekenPaneel();
    }
  });
})();
