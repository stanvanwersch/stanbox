// Zoeken: gemeenten en buurten uit de eigen zoekindex, adressen via de PDOK Locatieserver.
(function () {
  var NPI = window.NPI;
  var LOC = "https://api.pdok.nl/bzk/locatieserver/search/v3_1/";
  var invoer = document.getElementById("zoek");
  var lijst = document.getElementById("zoeklijst");
  var resultaten = [], actief = -1, timer = null, volgnummer = 0;

  function norm(t) { return t.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, ""); }

  function lokaal(q) {
    var n = norm(q), uit = [];
    window.NPI_GEMEENTEN.forEach(function (g) {
      if (norm(g.naam).indexOf(n) === 0) uit.push({ soort: "gemeente", id: g.id, naam: g.naam });
    });
    var buurten = [];
    for (var i = 0; i < window.NPI_ZOEK.length && buurten.length < 4; i++) {
      var z = window.NPI_ZOEK[i];
      if (norm(z[1]).indexOf(n) === 0) {
        var gm = NPI.gemeenteOpId[z[2]];
        buurten.push({ soort: "buurt", id: z[0], gm: z[2], naam: z[1], sub: gm ? gm.naam : "" });
      }
    }
    return uit.slice(0, 3).concat(buurten);
  }

  function toon() {
    if (!resultaten.length) {
      lijst.innerHTML = "<li class=\"leeg\">" + NPI_T("geenResultaat") + "</li>";
    } else {
      lijst.innerHTML = resultaten.map(function (r, i) {
        return "<li role=\"option\" data-i=\"" + i + "\" class=\"" + (i === actief ? "aan" : "") + "\"><span class=\"soort\">" +
          NPI_T(r.soort) + "</span><span>" + r.naam.replace(/</g, "&lt;") +
          (r.sub ? " <span class=\"zacht\">" + r.sub + "</span>" : "") + "</span></li>";
      }).join("");
    }
    lijst.hidden = false;
  }

  function zoek() {
    var q = invoer.value.trim();
    if (q.length < 2) { lijst.hidden = true; resultaten = []; return; }
    resultaten = lokaal(q);
    actief = -1;
    // "niets gevonden" pas tonen als ook de adressen binnen zijn
    if (resultaten.length || q.length < 3) toon();
    if (q.length < 3) return;
    var nr = ++volgnummer;
    fetch(LOC + "suggest?rows=5&fq=type:adres&q=" + encodeURIComponent(q))
      .then(function (r) { return r.json(); })
      .then(function (d) {
        if (nr !== volgnummer) return;
        var adressen = (d.response && d.response.docs || []).map(function (doc) {
          return { soort: "adres", id: doc.id, naam: doc.weergavenaam };
        });
        resultaten = lokaal(q).concat(adressen);
        toon();
      })
      .catch(function () {});
  }

  function kies(r) {
    lijst.hidden = true;
    invoer.value = r.naam;
    if (r.soort === "gemeente") NPI.kies("gemeente", r.id);
    else if (r.soort === "buurt") NPI.kies("buurt", r.id, r.gm);
    else {
      fetch(LOC + "lookup?fl=*&id=" + encodeURIComponent(r.id))
        .then(function (x) { return x.json(); })
        .then(function (d) { var doc = d.response.docs[0]; if (doc) NPI.kiesAdres(doc); })
        .catch(function () { alert(NPI_T("fout")); });
    }
  }

  invoer.addEventListener("input", function () { clearTimeout(timer); timer = setTimeout(zoek, 180); });
  invoer.addEventListener("keydown", function (e) {
    if (lijst.hidden || !resultaten.length) return;
    if (e.key === "ArrowDown") { actief = Math.min(resultaten.length - 1, actief + 1); toon(); e.preventDefault(); }
    else if (e.key === "ArrowUp") { actief = Math.max(0, actief - 1); toon(); e.preventDefault(); }
    else if (e.key === "Enter") { kies(resultaten[Math.max(0, actief)]); e.preventDefault(); }
    else if (e.key === "Escape") { lijst.hidden = true; }
  });
  lijst.addEventListener("mousedown", function (e) {
    var li = e.target.closest("li[data-i]");
    if (li) { e.preventDefault(); kies(resultaten[+li.getAttribute("data-i")]); }
  });
  invoer.addEventListener("blur", function () { setTimeout(function () { lijst.hidden = true; }, 150); });
})();
