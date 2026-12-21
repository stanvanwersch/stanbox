// Besturing: gebied kiezen, adres kiezen, pand en perceel ophalen, wisselen tussen de stappen.
(function () {
  var NPI = window.NPI, R = window.NPI_REKEN, M = window.NPI_METHODE;
  var s = NPI.stand;

  // ---------- meetkunde ----------
  function inRing(x, y, ring) {
    var binnen = false;
    for (var i = 0, j = ring.length - 1; i < ring.length; j = i++) {
      var xi = ring[i][0], yi = ring[i][1], xj = ring[j][0], yj = ring[j][1];
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) binnen = !binnen;
    }
    return binnen;
  }
  function inMulti(x, y, multi) {
    return multi.some(function (poly) {
      return inRing(x, y, poly[0]) && !poly.slice(1).some(function (gat) { return inRing(x, y, gat); });
    });
  }
  function alsMulti(geo) { return geo.type === "Polygon" ? [geo.coordinates] : geo.coordinates; }
  // Oppervlakte in m² (benadering, ruim nauwkeurig genoeg voor een perceel)
  function oppervlakte(geo) {
    var kx = 111320 * Math.cos(52.2 * Math.PI / 180), ky = 110574;
    return alsMulti(geo).reduce(function (som, poly) {
      return som + poly.reduce(function (s2, ring, n) {
        var a = 0;
        for (var i = 0, j = ring.length - 1; i < ring.length; j = i++) a += (ring[j][0] * kx) * (ring[i][1] * ky) - (ring[i][0] * kx) * (ring[j][1] * ky);
        return s2 + (n === 0 ? 1 : -1) * Math.abs(a / 2);
      }, 0);
    }, 0);
  }

  // ---------- gebied kiezen ----------
  function verversAlles() { NPI.herteken(); NPI.tekenPaneel(); }

  NPI.kies = function (niveau, id, gm) {
    if (niveau === "nl") {
      s.gemeente = s.wijk = s.buurt = null;
      NPI.tekenBuurten();
      NPI.zoomNederland();
      return verversAlles();
    }
    if (niveau === "gemeente") {
      var g = NPI.gemeenteOpId[id];
      if (!g) return;
      if (!s.gemeente || s.gemeente.id !== g.id) wisAdres();
      s.gemeente = g; s.wijk = s.buurt = null;
      NPI.zoomNaar([g]);
      verversAlles();
      NPI.laadGemeente(g.id, function () {
        if (s.gemeente !== g) return;
        NPI.tekenBuurten();
        verversAlles();
      });
      return;
    }
    // wijk of buurt: eerst de gemeente laden
    var code = gm || (s.gemeente && s.gemeente.id) || "GM" + id.slice(2, 6);
    if (!s.gemeente || s.gemeente.id !== code) {
      var gem = NPI.gemeenteOpId[code];
      if (!gem) return;
      wisAdres();
      s.gemeente = gem;
      NPI.laadGemeente(code, function () { NPI.tekenBuurten(); NPI.kies(niveau, id, code); });
      return;
    }
    var data = NPI.buurtData[code];
    if (!data) return NPI.laadGemeente(code, function () { NPI.tekenBuurten(); NPI.kies(niveau, id, code); });
    if (niveau === "wijk") {
      s.wijk = data.wijkOpId[id]; s.buurt = null;
      NPI.zoomNaar(data.buurten.filter(function (b) { return b.wk === id; }));
    } else {
      var b = data.buurtOpId[id];
      if (!b) return;
      if (s.adres && s.adres.buurt !== b) wisAdres();
      s.buurt = b; s.wijk = data.wijkOpId[b.wk] || null;
      if (s.stap === 1) NPI.zoomNaar([b]);
    }
    verversAlles();
  };

  function wisAdres() {
    s.adres = null; s.perceel = null; s.antwoorden = {}; s.groenGeschat = null;
    NPI.tekenPerceel();
    document.getElementById("stap2").classList.remove("klaar");
  }

  // ---------- adres ----------
  NPI.kiesAdres = function (doc) {
    var m = /POINT\(([\d.]+) ([\d.]+)\)/.exec(doc.centroide_ll || "");
    if (!m) return;
    var lon = +m[1], lat = +m[2];
    // gemeente: eerst op code, anders op ligging (indelingen kunnen per jaar verschillen)
    var g = NPI.gemeenteOpId["GM" + doc.gemeentecode];
    if (!g || !inMulti(lon, lat, g.g)) {
      g = window.NPI_GEMEENTEN.filter(function (x) { return inMulti(lon, lat, x.g); })[0] || g;
    }
    if (!g) return;
    NPI.laadGemeente(g.id, function (data) {
      var b = data.buurtOpId[doc.buurtcode];
      if (!b || !inMulti(lon, lat, b.g)) b = data.buurten.filter(function (x) { return inMulti(lon, lat, x.g); })[0] || b;
      if (s.gemeente !== g) { s.gemeente = g; NPI.tekenBuurten(); }
      s.buurt = b || null;
      s.wijk = b ? data.wijkOpId[b.wk] || null : null;
      s.adres = { naam: doc.weergavenaam, lat: lat, lon: lon, buurt: s.buurt };
      s.antwoorden = {};
      var schat = b ? R.schatGroen(b.i.tuin) : null;
      s.groenGeschat = schat === null ? null : { idx: schat };
      if (schat !== null) s.antwoorden.groen = schat;
      s.perceel = "laden";
      document.getElementById("stap2").classList.add("klaar");
      NPI.tekenPerceel();
      if (s.stap === 2) NPI.zoomPerceel(); else if (b) NPI.zoomNaar([b]);
      verversAlles();
      haalPerceel(lon, lat);
    });
  };

  function haalPerceel(lon, lat) {
    var bbox = [lon - 0.0004, lat - 0.0003, lon + 0.0004, lat + 0.0003].join(",");
    var adres = s.adres;
    function items(url) {
      return fetch(url + "&bbox=" + bbox).then(function (r) { return r.json(); })
        .then(function (d) { return d.features || []; }).catch(function () { return []; });
    }
    function kiesVorm(lijst) {
      return lijst.filter(function (f) { return f.geometry && inMulti(lon, lat, alsMulti(f.geometry)); })[0] || null;
    }
    Promise.all([
      items("https://api.pdok.nl/kadaster/bag/ogc/v2/collections/pand/items?f=json&limit=50"),
      items("https://api.pdok.nl/kadaster/brk-kadastrale-kaart/ogc/v1/collections/perceel/items?f=json&limit=50")
    ]).then(function (res) {
      if (s.adres !== adres) return;
      var pand = kiesVorm(res[0]), perceel = kiesVorm(res[1]);
      s.perceel = {
        pand: pand ? pand.geometry : null,
        perceel: perceel ? perceel.geometry : null,
        bouwjaar: pand ? pand.properties.bouwjaar : null,
        pandOpp: pand ? Math.round(oppervlakte(pand.geometry)) : null,
        perceelOpp: perceel ? (perceel.properties.kadastrale_grootte_waarde || Math.round(oppervlakte(perceel.geometry))) : null,
        dak: null   // daktype en hoogte uit de 3D BAG, zie haalDak
      };
      NPI.tekenPerceel();
      if (s.stap === 2) NPI.zoomPerceel();
      NPI.tekenPaneel();
      if (pand) { haalDak(pand.properties.identificatie, s.perceel); haalLagen(pand, s.perceel); }
    });
  }

  // Daktype en hoogte uit de 3D BAG (TU Delft, gemeten met het AHN); zonder antwoord blijft het een schatting.
  function haalDak(id, pc) {
    if (!id) return;
    fetch("https://api.3dbag.nl/collections/pand/items/NL.IMBAG.Pand." + id)
      .then(function (r) { return r.ok ? r.json() : null; })
      .then(function (d) {
        if (!d || s.perceel !== pc) return;
        var objecten = (d.feature || d).CityObjects || {}, a = null;
        Object.keys(objecten).some(function (k) { a = objecten[k].attributes; return a && a.b3_dak_type; });
        if (!a || !a.b3_dak_type || a.b3_h_dak_max == null || a.b3_h_maaiveld == null) return;
        var schuin = a.b3_dak_type === "slanted" && (a.b3_opp_dak_schuin || 0) >= (a.b3_opp_dak_plat || 0);
        var mv = a.b3_h_maaiveld;
        pc.dak = {
          schuin: schuin,
          goot: Math.max(2.5, (schuin ? a.b3_h_dak_min : a.b3_h_dak_70p) - mv),
          nok: schuin ? Math.max(1, Math.min(9, a.b3_h_dak_max - a.b3_h_dak_min)) : 0,
          lagen: a.b3_bouwlagen || null
        };
        NPI.tekenPaneel();
      })
      .catch(function () {});
  }

  // Bouwlagen uit de BAG: gebruiksoppervlakte van alle verblijfsobjecten in het pand, omgerekend naar bvo
  // (gebruiksoppervlakte is ongeveer 80 % van het bvo), gedeeld door het grondvlak. Idee van Stan (21-12-2026).
  function haalLagen(pand, pc) {
    var xs = [], ys = [];
    alsMulti(pand.geometry).forEach(function (p) { p[0].forEach(function (c) { xs.push(c[0]); ys.push(c[1]); }); });
    var bbox = [Math.min.apply(null, xs), Math.min.apply(null, ys), Math.max.apply(null, xs), Math.max.apply(null, ys)].join(",");
    fetch("https://api.pdok.nl/kadaster/bag/ogc/v2/collections/verblijfsobject/items?f=json&limit=1000&bbox=" + bbox)
      .then(function (r) { return r.json(); })
      .then(function (d) {
        if (s.perceel !== pc || !pc.pandOpp) return;
        var go = 0, n = 0;
        (d.features || []).forEach(function (f) {
          var href = f.properties["pand.href"] || [];
          if (href.some(function (h) { return h.slice(-pand.id.length) === pand.id; })) { go += f.properties.oppervlakte || 0; n++; }
        });
        if (!n) return;
        pc.gebruiksOpp = go;
        pc.lagen = Math.max(1, Math.min(40, Math.round(go / 0.8 / pc.pandOpp)));
        NPI.tekenPaneel();
      })
      .catch(function () {});
  }

  // ---------- stappen ----------
  NPI.naarStap = function (n) {
    s.stap = n;
    document.getElementById("stap1").classList.toggle("aan", n === 1);
    document.getElementById("stap2").classList.toggle("aan", n === 2);
    document.querySelector(".tool").classList.toggle("stap-perceel", n === 2);
    NPI.zetOndergrond(n === 2 ? "luchtfoto" : "kaart");
    if (n === 2) NPI.zoomPerceel();
    else if (s.buurt) NPI.zoomNaar([s.buurt]);
    verversAlles();
    document.getElementById("paneel").scrollTop = 0;
  };
  document.querySelectorAll(".stap").forEach(function (knop) {
    knop.addEventListener("click", function () { NPI.naarStap(+knop.getAttribute("data-stap")); });
  });

  // ---------- kaartlaag ----------
  document.querySelectorAll("#laagschakel button").forEach(function (knop) {
    knop.addEventListener("click", function () {
      s.laag = knop.getAttribute("data-laag");
      document.querySelectorAll("#laagschakel button").forEach(function (k) { k.classList.toggle("aan", k === knop); });
      NPI.herteken();
    });
  });

  // ---------- ondergrond ----------
  document.querySelectorAll("#ondergrondschakel button").forEach(function (knop) {
    knop.addEventListener("click", function () { NPI.zetOndergrond(knop.getAttribute("data-ondergrond")); });
  });

  // ---------- taal ----------
  document.addEventListener("npi-taal", verversAlles);

  verversAlles();
})();
