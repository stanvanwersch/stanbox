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
        dak: null,  // daktype en hoogte uit de 3D BAG, zie haalDak
        // buurpanden: een gevel die daartegen staat is een blinde muur (tussenwoning), zie js/10-perceel3d.js
        buren: res[0].filter(function (f) { return f !== pand && f.geometry; }).map(function (f) { return f.geometry; })
      };
      NPI.tekenPerceel();
      if (s.stap === 2) NPI.zoomPerceel();
      NPI.tekenPaneel();
      if (pand) { haalDak(pand.properties.identificatie, s.perceel); haalLagen(pand, s.perceel); }
    });
  }

  // Richting van de nok uit de dakvlakken van het 3D-model (LoD 2.2) in de 3D BAG. Elk schuin dakvlak heeft een
  // azimut (kompasrichting waarnaar het vlak kijkt); de nok staat daar haaks op. Gewogen naar oppervlakte,
  // met dubbele hoeken, zodat tegenover elkaar liggende vlakken elkaar versterken.
  // Uitkomst in de assen van het 3D-perceel: x naar het oosten, y naar het zuiden.
  function nokRichting(d) {
    var f = d.feature || d, tr = (d.metadata && d.metadata.transform) || { scale: [1, 1, 1] }, sc = tr.scale;
    var V = f.vertices || [], cx = 0, cy = 0;
    Object.keys(f.CityObjects || {}).forEach(function (k) {
      (f.CityObjects[k].geometry || []).forEach(function (g) {
        if (String(g.lod) !== "2.2" || !g.semantics || g.type !== "Solid") return;
        var vlakken = g.boundaries[0], waarden = g.semantics.values[0], soorten = g.semantics.surfaces;
        vlakken.forEach(function (vlak, i) {
          var srt = soorten[waarden[i]];
          if (!srt || srt.type !== "RoofSurface" || !(srt.b3_hellingshoek >= 15) || srt.b3_azimut == null) return;
          // oppervlakte (Newell) van de buitenring
          var r = vlak[0], nx = 0, ny = 0, nz = 0;
          for (var j = 0; j < r.length; j++) {
            var p = V[r[j]], q = V[r[(j + 1) % r.length]];
            var px = p[0] * sc[0], py = p[1] * sc[1], pz = p[2] * sc[2], qx = q[0] * sc[0], qy = q[1] * sc[1], qz = q[2] * sc[2];
            nx += (py - qy) * (pz + qz); ny += (pz - qz) * (px + qx); nz += (px - qx) * (py + qy);
          }
          var opp = Math.hypot(nx, ny, nz) / 2, az = srt.b3_azimut * Math.PI / 180;
          // nokrichting (oost, zuid) = haaks op de kijkrichting (sin az, -cos az)
          var hoekNok = Math.atan2(Math.sin(az), Math.cos(az));
          cx += opp * Math.cos(2 * hoekNok); cy += opp * Math.sin(2 * hoekNok);
        });
      });
    });
    if (!cx && !cy) return null;
    var h = Math.atan2(cy, cx) / 2;
    return [Math.cos(h), Math.sin(h)];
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
          lagen: a.b3_bouwlagen || null,
          nokRichting: schuin ? nokRichting(d) : null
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
  // de knoppen Score en Potentie staan in de legenda, die steeds opnieuw wordt getekend
  document.getElementById("legenda").addEventListener("click", function (e) {
    var knop = e.target.closest("[data-laag]");
    if (!knop || s.laag === knop.getAttribute("data-laag")) return;
    s.laag = knop.getAttribute("data-laag");
    NPI.herteken();
  });

  // ---------- ondergrond ----------
  document.querySelectorAll("#ondergrondschakel button").forEach(function (knop) {
    knop.addEventListener("click", function () { NPI.zetOndergrond(knop.getAttribute("data-ondergrond")); });
  });

  // ---------- taal ----------
  document.addEventListener("npi-taal", verversAlles);

  verversAlles();
})();
