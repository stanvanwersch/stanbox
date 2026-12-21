// Kaart (Leaflet): gemeenten, buurten van de gekozen gemeente, en het perceel.
// window.NPI bevat de stand van de tool en de functies die de onderdelen met elkaar delen.
window.NPI = (function () {
  var M = window.NPI_METHODE, R = window.NPI_REKEN;
  var NPI = {
    stand: { laag: "score", stap: 1, gemeente: null, wijk: null, buurt: null, adres: null, perceel: null, antwoorden: {} },
    buurtData: {}
  };

  var kaart = L.map("kaart", { zoomControl: false, preferCanvas: true, minZoom: 6, maxZoom: 20, attributionControl: true })
    .setView([52.2, 5.3], 7);
  L.control.zoom({ position: "bottomleft" }).addTo(kaart);
  // de zoomknoppen staan linksonder; in stap 1 schuiven ze rechts naast de legenda
  var legendaEl = document.getElementById("legenda");
  if (legendaEl && window.ResizeObserver) new ResizeObserver(function () {
    document.getElementById("kaart").style.setProperty("--legenda-b", legendaEl.offsetWidth + "px");
  }).observe(legendaEl);
  // Twee ondergronden: de grijze kaart en de luchtfoto (handig om het perceel te beoordelen)
  var ondergronden = {
    kaart: L.tileLayer("https://service.pdok.nl/brt/achtergrondkaart/wmts/v2_0/grijs/EPSG:3857/{z}/{x}/{y}.png", {
      maxZoom: 20, maxNativeZoom: 19,
      attribution: "<a href=\"https://www.pdok.nl/\">PDOK</a>, Klimaateffectatlas, CBS"
    }),
    luchtfoto: L.tileLayer("https://service.pdok.nl/hwh/luchtfotorgb/wmts/v1_0/Actueel_orthoHR/EPSG:3857/{z}/{x}/{y}.jpeg", {
      maxZoom: 21, maxNativeZoom: 21,
      attribution: "Luchtfoto <a href=\"https://www.pdok.nl/\">PDOK</a>, Klimaateffectatlas, CBS"
    })
  };
  ondergronden.kaart.addTo(kaart);
  NPI.kaart = kaart;
  NPI.stand.ondergrond = "kaart";
  NPI.zetOndergrond = function (naam) {
    // "3d" is geen kaartlaag maar het 3D-perceel over de kaart heen (js/10-perceel3d.js)
    if (naam === "3d") { if (NPI.toon3d) NPI.toon3d(true); return; }
    if (NPI.toon3d) NPI.toon3d(false);
    if (NPI.stand.ondergrond === naam) return;
    kaart.removeLayer(ondergronden[NPI.stand.ondergrond]);
    ondergronden[naam].addTo(kaart);
    NPI.stand.ondergrond = naam;
    document.querySelectorAll("#ondergrondschakel button").forEach(function (b) {
      b.classList.toggle("aan", b.getAttribute("data-ondergrond") === naam);
    });
    document.querySelector(".kaart-vak").classList.toggle("op-luchtfoto", naam === "luchtfoto");
    if (NPI.herteken) { NPI.herteken(); NPI.tekenPerceel(); }
  };

  function vorm(g) { return { type: "MultiPolygon", coordinates: g }; }

  // Kleur van een gebied in de gekozen kaartlaag
  NPI.uitkomst = function (gebied) {
    if (!gebied) return { score: null, potentie: null };
    if (!gebied._uit) gebied._uit = R.omgeving(gebied.i);
    return gebied._uit;
  };
  NPI.kleur = function (gebied) {
    var u = NPI.uitkomst(gebied);
    var k = NPI.stand.laag === "score" ? R.klasse(u.score, M.klassen) : R.klasse(u.potentie, M.potentieKlassen);
    return k ? k.kleur : "#DDD6CC";
  };

  function tooltip(gebied) {
    var u = NPI.uitkomst(gebied);
    var w = NPI.stand.laag === "score" ? u.score : u.potentie;
    var tekst = w === null ? NPI_T("geenData") :
      (NPI.stand.laag === "score" ? Math.round(w) : "+" + Math.round(w) + " " + NPI_T("punten"));
    return "<b>" + gebied.naam + "</b><br>" + NPI_T(NPI.stand.laag === "score" ? "score" : "potentie") + ": " + tekst;
  }

  // ---------- gemeenten ----------
  NPI.gemeenteOpId = {};
  window.NPI_GEMEENTEN.forEach(function (g) { NPI.gemeenteOpId[g.id] = g; });
  var gemeenteLaag = L.geoJSON({
    type: "FeatureCollection",
    features: window.NPI_GEMEENTEN.map(function (g) { return { type: "Feature", properties: { id: g.id }, geometry: vorm(g.g) }; })
  }, {
    style: function (f) { return stijlGemeente(NPI.gemeenteOpId[f.properties.id]); },
    onEachFeature: function (f, laag) {
      var g = NPI.gemeenteOpId[f.properties.id];
      laag.bindTooltip(function () { return tooltip(g); }, { sticky: true, className: "kaart-tip" });
      laag.on("click", function () { NPI.kies("gemeente", g.id); });
    }
  });
  gemeenteLaag.addTo(kaart);

  function stijlGemeente(g) {
    var s = NPI.stand;
    if (s.gemeente && s.gemeente.id === g.id) return { fill: false, color: "#2F5E54", weight: 2.5, opacity: 1 };
    return { fill: true, fillColor: NPI.kleur(g), fillOpacity: s.gemeente ? 0.3 : 0.85, color: "#FFFFFF", weight: 0.7, opacity: 1 };
  }

  // ---------- buurten ----------
  var buurtLaag = null;
  window.NPI_BUURTEN_LADEN = function (code, data) {
    data.buurtOpId = {};
    data.wijkOpId = {};
    data.buurten.forEach(function (b) { data.buurtOpId[b.id] = b; });
    data.wijken.forEach(function (w) { data.wijkOpId[w.id] = w; });
    NPI.buurtData[code] = data;
    (wachtend[code] || []).forEach(function (fn) { fn(data); });
    delete wachtend[code];
  };
  var wachtend = {};
  NPI.laadGemeente = function (code, klaar) {
    if (NPI.buurtData[code]) return klaar(NPI.buurtData[code]);
    if (wachtend[code]) return wachtend[code].push(klaar);
    wachtend[code] = [klaar];
    var s = document.createElement("script");
    s.src = "data/buurten/" + code + ".js?v=1";
    s.onerror = function () { delete wachtend[code]; };
    document.body.appendChild(s);
  };

  function stijlBuurt(b) {
    var s = NPI.stand;
    var gekozen = s.buurt && s.buurt.id === b.id;
    var buitenWijk = s.wijk && b.wk !== s.wijk.id;
    var foto = s.ondergrond === "luchtfoto";
    var dekking = s.stap === 2 ? (foto ? 0 : 0.12) : buitenWijk ? 0.25 : (foto ? 0.55 : 0.85);
    return {
      fill: true, fillColor: NPI.kleur(b), fillOpacity: dekking,
      color: gekozen ? (foto ? "#FFFFFF" : "#2F5E54") : "#FFFFFF", weight: gekozen ? 3 : (foto ? 1 : 0.8), opacity: foto && !gekozen ? 0.7 : 1
    };
  }

  NPI.tekenBuurten = function () {
    if (buurtLaag) { kaart.removeLayer(buurtLaag); buurtLaag = null; }
    var s = NPI.stand;
    if (!s.gemeente || !NPI.buurtData[s.gemeente.id]) return;
    var data = NPI.buurtData[s.gemeente.id];
    buurtLaag = L.geoJSON({
      type: "FeatureCollection",
      features: data.buurten.map(function (b) { return { type: "Feature", properties: { id: b.id }, geometry: vorm(b.g) }; })
    }, {
      style: function (f) { return stijlBuurt(data.buurtOpId[f.properties.id]); },
      onEachFeature: function (f, laag) {
        var b = data.buurtOpId[f.properties.id];
        laag.bindTooltip(function () { return tooltip(b); }, { sticky: true, className: "kaart-tip" });
        laag.on("click", function () { NPI.kies("buurt", b.id); });
      }
    }).addTo(kaart);
    NPI.buurtLaag = buurtLaag;
  };

  NPI.herteken = function () {
    gemeenteLaag.setStyle(function (f) { return stijlGemeente(NPI.gemeenteOpId[f.properties.id]); });
    if (buurtLaag) {
      var data = NPI.buurtData[NPI.stand.gemeente.id];
      buurtLaag.setStyle(function (f) { return stijlBuurt(data.buurtOpId[f.properties.id]); });
      var s = NPI.stand;
      if (s.buurt) buurtLaag.eachLayer(function (l) { if (l.feature.properties.id === s.buurt.id) l.bringToFront(); });
    }
    NPI.tekenLegenda();
  };

  // ---------- inzoomen ----------
  function grens(g) { return L.geoJSON(vorm(g)).getBounds(); }
  NPI.zoomNaar = function (gebieden) {
    if (!gebieden.length) return;
    var b = grens(gebieden[0].g);
    gebieden.slice(1).forEach(function (x) { b.extend(grens(x.g)); });
    var breed = window.innerWidth > 900;
    kaart.flyToBounds(b, { paddingTopLeft: [20, breed ? 80 : 110], paddingBottomRight: [20, 20], duration: 0.6, maxZoom: 16 });
  };
  NPI.zoomNederland = function () { kaart.flyTo([52.2, 5.3], 7, { duration: 0.6 }); };

  // ---------- adres en perceel ----------
  kaart.createPane("perceel").style.zIndex = 450;
  var perceelLaag = L.layerGroup().addTo(kaart);
  NPI.tekenPerceel = function () {
    perceelLaag.clearLayers();
    var s = NPI.stand;
    if (!s.adres) return;
    if (s.perceel && s.perceel.perceel) {
      var foto = s.ondergrond === "luchtfoto";
      L.geoJSON(s.perceel.perceel, { pane: "perceel", interactive: false, style: { color: foto ? "#E5603F" : "#C9452A", weight: 3, fillColor: "#F7C9A9", fillOpacity: foto ? 0.08 : 0.45 } }).addTo(perceelLaag);
    }
    if (s.perceel && s.perceel.pand) {
      L.geoJSON(s.perceel.pand, { pane: "perceel", interactive: false, style: s.ondergrond === "luchtfoto" ? { color: "#FFFFFF", weight: 2, dashArray: "5 4", fill: false } : { color: "#2F5E54", weight: 1.5, fillColor: "#437C6E", fillOpacity: 0.7 } }).addTo(perceelLaag);
    }
    L.circleMarker([s.adres.lat, s.adres.lon], { pane: "perceel", radius: 7, color: "#FFFFFF", weight: 2, fillColor: "#C9452A", fillOpacity: 1, interactive: false }).addTo(perceelLaag);
  };
  NPI.zoomPerceel = function () {
    var s = NPI.stand;
    if (!s.adres) return;
    if (s.perceel && s.perceel.perceel) {
      kaart.flyToBounds(L.geoJSON(s.perceel.perceel).getBounds(), { padding: [60, 60], maxZoom: 19, duration: 0.6 });
    } else kaart.flyTo([s.adres.lat, s.adres.lon], 18, { duration: 0.6 });
  };

  // ---------- legenda ----------
  NPI.tekenLegenda = function () {
    var score = NPI.stand.laag === "score";
    var lijst = score ? M.klassen : M.potentieKlassen;
    var vanaf = 0;
    // Score/Potentie zit bovenin de legenda (21-12-2026, Stan koos optie 3 uit ontwerp/score-en-3d.html)
    var html = "<div class=\"legenda-wissel\" id=\"laagschakel\" role=\"group\">" +
      "<button type=\"button\" data-laag=\"score\"" + (score ? " class=\"aan\" aria-pressed=\"true\"" : " aria-pressed=\"false\"") + ">" + NPI_T("kaartScore") + "</button>" +
      "<button type=\"button\" data-laag=\"potentie\"" + (!score ? " class=\"aan\" aria-pressed=\"true\"" : " aria-pressed=\"false\"") + ">" + NPI_T("kaartPotentie") + "</button></div>";
    lijst.forEach(function (k) {
      var tot = Math.min(k.tot, 100);
      html += "<div class=\"legenda-rij\"><span class=\"vlak\" style=\"background:" + k.kleur + "\"></span>" +
        NPI_L(k.naam) + " <span class=\"zacht\">" + (score ? vanaf + "–" + tot : "+" + vanaf + (tot === 100 ? " " + (NPI_TAAL() === "nl" ? "of meer" : "or more") : "–" + tot)) + "</span></div>";
      vanaf = tot;
    });
    document.getElementById("legenda").innerHTML = html;
  };

  return NPI;
})();
