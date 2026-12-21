// 3D-perceel (stap 2): pand en perceel als papieren maquette, in de stijl van het startscherm.
// Pand en perceel komen uit BAG en Kadaster; de hoogte is geschat. Wat je ziet volgt de antwoorden op de
// perceelvragen (NPI.stand.antwoorden): klik op een onderdeel om het antwoord te veranderen.
// Getekend als SVG in isometrie, zonder 3D-bibliotheek. Sleep of gebruik de knoppen om te draaien.
(function () {
  var NPI = window.NPI, M = window.NPI_METHODE, R = window.NPI_REKEN;
  var s = NPI.stand;
  var vak = document.querySelector(".kaart-vak");
  var VRAAG = {};
  M.perceel.forEach(function (v) { VRAAG[v.id] = v; });

  var KLEUR = {
    wandLicht: [251, 249, 244], wandDonker: [235, 201, 174],
    dak: ["#E5603F", "#C9452A"], sedum: ["#BFA36E", "#A88C58"], kruiden: ["#8FB3A8", "#6E9D90"],
    raam: "#3A3A3A", raamGlas: "#5F7A80",
    tegels: "#EDE3D6", tegelLijn: "#E0D2C1", gras: "#A9C7AE", rand: "#EFC4A5",
    boom: ["#448072", "#2F5E54", "#6E9D90"], struik: ["#6E9D90", "#448072"],
    bloem: ["#E5603F", "#FBF9F4", "#F7C9A9", "#C9452A"],
    water: "#8DB8C0", waterRand: "#C9E0E2", schutting: "#D9B89C", schuttingLijn: "#B98F70",
    schaduw: "rgba(150, 75, 40, 0.2)"
  };
  var C30 = Math.cos(Math.PI / 6), S30 = Math.sin(Math.PI / 6);

  // ---------- opbouw van de laag ----------
  var laag = document.createElement("div");
  laag.className = "perceel3d";
  laag.hidden = true;
  laag.innerHTML =
    '<svg class="p3-svg" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="xMidYMid meet" aria-hidden="true"></svg>' +
    '<div class="p3-kaart"><button type="button" class="p3-uitleg"><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M4 6l4 4 4-4" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg></button><div class="p3-score"></div><p class="p3-hint"></p>' +
    // dakvorm als twee kaartjes met een huisje (21-12-2026, Stan koos optie 3 uit ontwerp/dakvorm.html)
    '<div class="p3-dakvorm" role="group"><button type="button" class="p3-dak-tegel" data-dakvorm="plat"><svg viewBox="0 0 52 36" aria-hidden="true"><path d="M8 26 L26 34 L44 26 L26 18Z" fill="#F7C9A9"/><path d="M14 25 V14 L26 20 V31Z" fill="#FBF9F4"/><path d="M26 31 V20 L38 14 V25Z" fill="#F2D9C4"/><path d="M14 14 L26 8 L38 14 L26 20Z" fill="#E5603F"/></svg><span></span></button>' +
    '<button type="button" class="p3-dak-tegel" data-dakvorm="schuin"><svg viewBox="0 0 52 36" aria-hidden="true"><path d="M8 27 L26 35 L44 27 L26 19Z" fill="#F7C9A9"/><path d="M14 26 V18 L26 24 V32Z" fill="#FBF9F4"/><path d="M26 32 V24 L38 18 V26Z" fill="#F2D9C4"/><path d="M38 18 L26 24 L30 9Z" fill="#F2D9C4"/><path d="M14 18 L18 3 L30 9 L26 24Z" fill="#E5603F"/><path d="M18 3 L30 9 L38 18 L34 14Z" fill="#C9452A"/></svg><span></span></button></div></div>' +
    '<p class="p3-melding" hidden></p>' +
    '<div class="p3-onder"><div class="p3-kenmerken"></div>' +
    '<div class="p3-draai"><button type="button" data-draai="-1">↺</button><button type="button" data-draai="1">↻</button></div></div>' +
    '<div class="p3-keuze" hidden></div>';
  vak.appendChild(laag);
  var svg = laag.querySelector(".p3-svg"), keuze = laag.querySelector(".p3-keuze");

  var dakVorm = null, adresVorm = null;   // eigen keuze "plat" of "schuin", per adres
  var hoek = -0.35;          // draaiing van de maquette (radialen)
  var model = null;          // opbouw van het perceel, opnieuw bij een ander perceel
  // uitleg in het scorekaartje is in te klappen (Stan, 21-12-2026); de keuze wordt onthouden, op een smal scherm standaard dicht
  var uitlegDicht = (function () {
    var w = null; try { w = localStorage.getItem("npi-uitleg"); } catch (e) {}
    return w ? w === "dicht" : !!(window.matchMedia && matchMedia("(max-width: 700px)").matches);
  })();
  laag.querySelector(".p3-uitleg").addEventListener("click", function () {
    uitlegDicht = !uitlegDicht;
    try { localStorage.setItem("npi-uitleg", uitlegDicht ? "dicht" : "open"); } catch (e) {}
    zetUitleg();
  });
  function zetUitleg() {
    laag.classList.toggle("uitleg-dicht", uitlegDicht);
    var k = laag.querySelector(".p3-uitleg");
    // alleen een pijltje omlaag (Stan); open wijst het omhoog, de naam staat in aria-label en tooltip
    k.setAttribute("aria-label", NPI_T(uitlegDicht ? "p3UitlegToon" : "p3UitlegVerberg"));
    k.title = k.getAttribute("aria-label");
    k.setAttribute("aria-expanded", String(!uitlegDicht));
  }

  // ---------- animaties (21-12-2026, Stan koos 1, 2 en 4 uit ontwerp/score-en-3d.html) ----------
  // 1 pop-upboek: bij openen vouwt het perceel open, het pand klapt omhoog, het dak valt erop, de rest plopt erbij.
  // 2 groen groeit: wat er bij een ander antwoord bijkomt (groen, bloemen, bomen, struiken, water) plopt op.
  // 4 levend perceel: bomen wiegen, de vijver rimpelt, een wolkschaduw schuift over en de bij vliegt rond.
  // teken() bouwt de svg steeds opnieuw (ook bij slepen); daarom krijgt een lopende animatie een negatieve
  // vertraging, zodat hij gewoon doorloopt. De levende beweging is SMIL en loopt op de klok van de svg.
  var rustig = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  var opbouwStart = 0, geboren = {}, vorigGetekend = null, getekend = {}, animBron = null, nieuwTeller = 0;
  function klok() { return performance.now() / 1000; }
  function begin(start, wacht, duur) {      // stijl voor een animatie die op start + wacht begint, of null als hij klaar is
    var t = klok() - start - wacht;
    return t > duur ? null : ' style="animation-delay:' + (-t).toFixed(2) + 's"';
  }
  function anim(sleutel, soort, wacht) {
    if (rustig) return "";
    getekend[sleutel] = true;
    // nieuw ten opzichte van de vorige tekening: dit plopt op (groen groeit)
    if (vorigGetekend && !opbouwStart && !vorigGetekend[sleutel]) geboren[sleutel] = { t: klok(), wacht: Math.min(nieuwTeller++, 40) * 0.025 };
    var st = null;
    if (opbouwStart) st = begin(opbouwStart, wacht, 0.6);
    if (!st && geboren[sleutel]) st = begin(geboren[sleutel].t, geboren[sleutel].wacht, 0.6);
    return st ? ' class="p3a-' + soort + '"' + st : "";
  }

  NPI.toon3d = function (aan) {
    if (aan && !s.in3d) { opbouwStart = klok(); geboren = {}; vorigGetekend = null; }
    s.in3d = aan;
    laag.hidden = !aan;
    vak.classList.toggle("op-3d", aan);
    document.querySelectorAll("#ondergrondschakel button").forEach(function (b) {
      var o = b.getAttribute("data-ondergrond");
      b.classList.toggle("aan", aan ? o === "3d" : o === s.ondergrond);
    });
    sluitKeuze();
    if (aan) teken();
    if (NPI.tekenPaneel) NPI.tekenPaneel();
  };

  // ---------- meetkunde ----------
  function grootsteRing(geo) {
    if (!geo) return null;
    var lijst = geo.type === "Polygon" ? [geo.coordinates] : geo.coordinates, best = null, ba = -1;
    lijst.forEach(function (p) { var a = Math.abs(opp(p[0])); if (a > ba) { ba = a; best = p[0]; } });
    return best;
  }
  function opp(r) {
    var a = 0;
    for (var i = 0, j = r.length - 1; i < r.length; j = i++) a += r[j][0] * r[i][1] - r[i][0] * r[j][1];
    return a / 2;
  }
  function inRing(x, y, r) {
    var b = false;
    for (var i = 0, j = r.length - 1; i < r.length; j = i++) {
      if ((r[i][1] > y) !== (r[j][1] > y) && x < (r[j][0] - r[i][0]) * (y - r[i][1]) / (r[j][1] - r[i][1]) + r[i][0]) b = !b;
    }
    return b;
  }
  function afstandTotRand(x, y, r) {
    var d = Infinity;
    for (var i = 0, j = r.length - 1; i < r.length; j = i++) {
      var ax = r[j][0], ay = r[j][1], bx = r[i][0] - ax, by = r[i][1] - ay;
      var t = Math.max(0, Math.min(1, ((x - ax) * bx + (y - ay) * by) / (bx * bx + by * by || 1)));
      d = Math.min(d, Math.hypot(x - ax - t * bx, y - ay - t * by));
    }
    return d;
  }
  // vast willekeurig getal per plek, zodat de tuin niet verspringt
  function ruis(n) { var x = Math.sin(n * 12.9898) * 43758.5453; return x - Math.floor(x); }

  // staat de gevel a-b tegen een buurpand? (tussenwoning: blinde muur)
  function tegenBuur(a, b, buren) {
    return buren.length > 0 && [0.2, 0.5, 0.8].every(function (f) {
      var x = a[0] + (b[0] - a[0]) * f, y = a[1] + (b[1] - a[1]) * f;
      return buren.some(function (r) { return afstandTotRand(x, y, r) < 0.8 || inRing(x, y, r); });
    });
  }

  // kleinste omsluitende rechthoek (voor het zadeldak)
  function rechthoek(r) {
    var best = null;
    for (var i = 0; i < r.length; i++) {
      var a = r[i], b = r[(i + 1) % r.length], l = Math.hypot(b[0] - a[0], b[1] - a[1]);
      if (l < 0.5) continue;
      var u = [(b[0] - a[0]) / l, (b[1] - a[1]) / l], v = [-u[1], u[0]];
      var mu = [Infinity, -Infinity], mv = [Infinity, -Infinity];
      r.forEach(function (p) {
        var pu = p[0] * u[0] + p[1] * u[1], pv = p[0] * v[0] + p[1] * v[1];
        mu = [Math.min(mu[0], pu), Math.max(mu[1], pu)]; mv = [Math.min(mv[0], pv), Math.max(mv[1], pv)];
      });
      var opv = (mu[1] - mu[0]) * (mv[1] - mv[0]);
      if (!best || opv < best.opp) best = { opp: opv, u: u, v: v, mu: mu, mv: mv };
    }
    if (!best) return null;
    if (best.mu[1] - best.mu[0] < best.mv[1] - best.mv[0]) {   // u langs de lange zijde
      best = { opp: best.opp, u: best.v, v: [-best.u[0], -best.u[1]], mu: best.mv, mv: [-best.mu[1], -best.mu[0]] };
    }
    var cu = (best.mu[0] + best.mu[1]) / 2, cv = (best.mv[0] + best.mv[1]) / 2;
    best.midden = [cu * best.u[0] + cv * best.v[0], cu * best.u[1] + cv * best.v[1]];
    best.L = (best.mu[1] - best.mu[0]) / 2; best.W = (best.mv[1] - best.mv[0]) / 2;
    return best;
  }

  // ---------- model: perceel en pand in meters rond het adres ----------
  function bouwModel(pc) {
    var lon0 = s.adres.lon, lat0 = s.adres.lat;
    var kx = 111320 * Math.cos(lat0 * Math.PI / 180), ky = 110574;
    function naarM(r) {
      if (!r) return null;
      var m = r.map(function (p) { return [(p[0] - lon0) * kx, (lat0 - p[1]) * ky]; });
      if (m.length > 1 && m[0][0] === m[m.length - 1][0] && m[0][1] === m[m.length - 1][1]) m.pop();
      return m;
    }
    var perceel = naarM(grootsteRing(pc.perceel)), pand = naarM(grootsteRing(pc.pand));
    if (!perceel) return null;
    var buren = [];
    (pc.buren || []).forEach(function (g) {
      (g.type === "Polygon" ? [g.coordinates] : g.coordinates).forEach(function (p) { buren.push(naarM(p[0])); });
    });

    // midden en straal; een heel groot perceel knippen we af rond het pand
    var basis = pand || perceel, mx = 0, my = 0;
    perceel.forEach(function (p) { mx += p[0]; my += p[1]; });
    var midden = [mx / perceel.length, my / perceel.length];
    var straal = Math.max.apply(null, perceel.map(function (p) { return Math.hypot(p[0] - midden[0], p[1] - midden[1]); }));
    var MAX = 60, groot = straal > MAX;
    if (groot) {
      mx = 0; my = 0; basis.forEach(function (p) { mx += p[0]; my += p[1]; });
      midden = [mx / basis.length, my / basis.length];
    }
    function binnenBeeld(x, y) { return !groot || Math.hypot(x - midden[0], y - midden[1]) < MAX; }

    // pand: hoogte geschat uit het grondvlak
    var pandOpp = pand ? Math.abs(opp(pand)) : 0, rh = pand ? rechthoek(pand) : null;
    var rechthoekig = rh && pandOpp / rh.opp > 0.82;
    // Rijwoning: de nok loopt van buur naar buur (langs de straat), de puntgevels staan tegen de buren.
    // Ligt de langste gevel tegen een buurpand evenwijdig aan de nok, draai de nok dan een kwartslag.
    var nokR = pc.dak && pc.dak.nokRichting;
    if (rh && nokR) {
      // gemeten richting van de nok uit de 3D BAG
      if (Math.abs(nokR[0] * rh.u[0] + nokR[1] * rh.u[1]) < Math.abs(nokR[0] * rh.v[0] + nokR[1] * rh.v[1])) {
        rh = { opp: rh.opp, u: rh.v, v: [-rh.u[0], -rh.u[1]], midden: rh.midden, L: rh.W, W: rh.L };
      }
    } else if (rh && buren.length) {
      var langst = null, ll = 0;
      for (var bi = 0; bi < pand.length; bi++) {
        var pa = pand[bi], pb = pand[(bi + 1) % pand.length], lw = Math.hypot(pb[0] - pa[0], pb[1] - pa[1]);
        if (lw > ll && tegenBuur(pa, pb, buren)) { ll = lw; langst = [(pb[0] - pa[0]) / lw, (pb[1] - pa[1]) / lw]; }
      }
      if (langst && Math.abs(langst[0] * rh.u[0] + langst[1] * rh.u[1]) > Math.abs(langst[0] * rh.v[0] + langst[1] * rh.v[1])) {
        rh = { opp: rh.opp, u: rh.v, v: [-rh.u[0], -rh.u[1]], midden: rh.midden, L: rh.W, W: rh.L };
      }
    }
    var klein = pandOpp <= 260;
    // Dakvorm en hoogte: gemeten uit de 3D BAG als die er is, anders geschat uit het grondvlak.
    // Bouwlagen: uit de BAG (gebruiksoppervlakte gedeeld door grondvlak), anders uit de hoogte.
    // Bij een schuin dak zit de bovenste laag in de kap, als er meer dan één laag is.
    var d3 = pc.dak, lagen = pc.lagen || null;
    var zadel = d3 ? d3.schuin && !!rh : klein && rechthoekig;
    var gebouw = null;
    if (pand) {
      var wandZadel = lagen ? Math.max(1, lagen - 1) : 2, wandPlat = lagen || (klein ? 2 : (pandOpp <= 900 ? 3 : 4));
      gebouw = {
        ring: pand, rh: rh, gemeten: !!d3, lagenBekend: !!lagen, zadel: zadel,
        lagenZadel: wandZadel, lagenPlat: wandPlat, zolder: lagen ? lagen > 1 : true,
        h: d3 && d3.schuin ? d3.goot : wandZadel * 3,
        hPlat: d3 && !d3.schuin ? d3.goot : wandPlat * 3.1,
        nok: d3 && d3.schuin ? d3.nok : (rh ? Math.min(4.5, rh.W * 0.9) : 0)
      };
    }

    // vakjes op de onbebouwde grond
    var xs = perceel.map(function (p) { return p[0]; }), ys = perceel.map(function (p) { return p[1]; });
    var bx0 = Math.min.apply(null, xs), bx1 = Math.max.apply(null, xs), by0 = Math.min.apply(null, ys), by1 = Math.max.apply(null, ys);
    if (groot) { bx0 = Math.max(bx0, midden[0] - MAX); bx1 = Math.min(bx1, midden[0] + MAX); by0 = Math.max(by0, midden[1] - MAX); by1 = Math.min(by1, midden[1] + MAX); }
    var stap = Math.max(1.2, Math.sqrt((bx1 - bx0) * (by1 - by0) / 900));
    var vakjes = [], n = 0;
    for (var x = bx0 + stap / 2; x < bx1; x += stap) {
      for (var y = by0 + stap / 2; y < by1; y += stap) {
        n++;
        if (!inRing(x, y, perceel) || !binnenBeeld(x, y)) continue;
        if (pand && inRing(x, y, pand)) continue;
        vakjes.push({ x: x, y: y, r: ruis(n), dPand: pand ? afstandTotRand(x, y, pand) : 99, dRand: afstandTotRand(x, y, perceel) });
      }
    }
    // tuin: eerst groen ver van het pand
    var opGroen = vakjes.slice().sort(function (a, b) { return (b.dPand + b.r * 2) - (a.dPand + a.r * 2); });

    // plekken voor bomen, water, lamp: ruim van pand en rand
    function plekken(aantal, minPand, minRand, tussen, voorkeur) {
      var lijst = vakjes.filter(function (v) { return v.dPand >= minPand && v.dRand >= minRand; })
        .sort(voorkeur || function (a, b) { return (b.dPand + b.r * 3) - (a.dPand + a.r * 3); });
      var gekozen = [];
      lijst.some(function (v) {
        if (gekozen.every(function (g) { return Math.hypot(g.x - v.x, g.y - v.y) >= tussen; })) gekozen.push(v);
        return gekozen.length >= aantal;
      });
      return gekozen;
    }
    var bomen = plekken(4, 2.5, 1.2, 5);
    if (bomen.length < 4) bomen = bomen.concat(plekken(4 - bomen.length, 1.2, 0.6, 3).filter(function (v) { return bomen.indexOf(v) < 0; }));
    var vijver = plekken(1, 2, 1.8, 0, function (a, b) { return (b.dRand + b.r) - (a.dRand + a.r); })[0] ||
      plekken(1, 1, 1, 0)[0] || null;
    var lamp = plekken(1, 1.2, 0.5, 0, function (a, b) { return Math.abs(a.dPand - 2) - Math.abs(b.dPand - 2); })[0] || null;
    var struiken = vakjes.filter(function (v) { return v.dRand < stap * 1.2 && v.dRand > 0.4 && v.dPand > 1.2; })
      .sort(function (a, b) { return a.r - b.r; });
    var bergplek = plekken(1, 2, 0.8, 0, function (a, b) { return a.r - b.r; })[0] || null;

    // erfgrens in stukjes; niet waar het pand tegen de grens staat
    var grens = [];
    for (var i = 0; i < perceel.length; i++) {
      var a = perceel[i], b = perceel[(i + 1) % perceel.length], l = Math.hypot(b[0] - a[0], b[1] - a[1]);
      var delen = Math.max(1, Math.ceil(l / 1.6));
      for (var k = 0; k < delen; k++) {
        var p = [a[0] + (b[0] - a[0]) * k / delen, a[1] + (b[1] - a[1]) * k / delen];
        var q = [a[0] + (b[0] - a[0]) * (k + 1) / delen, a[1] + (b[1] - a[1]) * (k + 1) / delen];
        var mxx = (p[0] + q[0]) / 2, myy = (p[1] + q[1]) / 2;
        if (pand && (afstandTotRand(mxx, myy, pand) < 0.9 || inRing(mxx, myy, pand))) continue;
        if (!binnenBeeld(mxx, myy)) continue;
        grens.push([p, q]);
      }
    }

    // vaste uitsnede: groot genoeg voor elke draaiing
    var punten = (groot ? [] : perceel).concat(pand || []);
    if (groot) for (var g = 0; g < 16; g++) punten.push([midden[0] + MAX * Math.cos(g * Math.PI / 8), midden[1] + MAX * Math.sin(g * Math.PI / 8)]);
    var hoogst = gebouw ? gebouw.h + gebouw.nok + 3 : 8, uit = [Infinity, -Infinity, Infinity, -Infinity];
    for (var d = 0; d < 24; d++) {
      var t = d * Math.PI / 12, c = Math.cos(t), sn = Math.sin(t);
      punten.forEach(function (p) {
        var dx = p[0] - midden[0], dy = p[1] - midden[1], rx = dx * c - dy * sn, ry = dx * sn + dy * c;
        var X = (rx - ry) * C30, Y = (rx + ry) * S30;
        uit = [Math.min(uit[0], X), Math.max(uit[1], X), Math.min(uit[2], Y - Math.max(hoogst, 7)), Math.max(uit[3], Y)];
      });
    }
    var marge = Math.max(3, (uit[1] - uit[0]) * 0.06);
    var viewBox = [uit[0] - marge, uit[2] - marge, uit[1] - uit[0] + 2 * marge, uit[3] - uit[2] + 2 * marge + 1];

    return { bron: pc, perceel: perceel, pand: pand, gebouw: gebouw, buren: buren, vakjes: vakjes, opGroen: opGroen, stap: stap,
      bomen: bomen, vijver: vijver, lamp: lamp, struiken: struiken, bergplek: bergplek, grens: grens,
      midden: midden, viewBox: viewBox, groot: groot, straal: Math.min(straal, MAX) };
  }

  // ---------- projectie ----------
  var cosT, sinT, md;
  function draai(x, y) { var dx = x - md[0], dy = y - md[1]; return [dx * cosT - dy * sinT, dx * sinT + dy * cosT]; }
  function P(x, y, z) { var r = draai(x, y); return [(r[0] - r[1]) * C30, (r[0] + r[1]) * S30 - (z || 0)]; }
  function diepte(x, y) { var r = draai(x, y); return r[0] + r[1]; }
  function richting(nx, ny) { return [nx * cosT - ny * sinT, nx * sinT + ny * cosT]; }
  function pt(p) { return p[0].toFixed(2) + "," + p[1].toFixed(2); }
  function vlak(pts3, vul, extra) {
    return '<polygon points="' + pts3.map(function (p) { return pt(P(p[0], p[1], p[2])); }).join(" ") + '" fill="' + vul + '"' + (extra || "") + "/>";
  }
  function mix(a, b, t) { return "rgb(" + a.map(function (v, i) { return Math.round(v + (b[i] - v) * t); }).join(",") + ")"; }
  function vraag(id) { return ' data-vraag="' + id + '"'; }
  function antw(id) { var a = s.antwoorden[id]; return a === undefined ? 0 : a; }

  // ---------- tekenen ----------
  function teken() {
    if (laag.hidden) return;
    var melding = laag.querySelector(".p3-melding"), pc = s.perceel;
    var fout = !s.adres ? NPI_T("p3Zoek") : pc === "laden" ? NPI_T("laden") : (!pc || !pc.perceel) ? NPI_T("p3Geen") : null;
    melding.hidden = !fout;
    melding.textContent = fout || "";
    laag.classList.toggle("leeg", !!fout);
    tekenKenmerken();
    zetUitleg();
    if (fout) { svg.innerHTML = ""; return; }
    if (!model || model.bron !== pc || model.dak !== pc.dak || model.lagen !== pc.lagen) { model = bouwModel(pc); if (model) { model.dak = pc.dak; model.lagen = pc.lagen; } }
    if (adresVorm !== s.adres) { adresVorm = s.adres; dakVorm = null; }
    if (!model) { svg.innerHTML = ""; return; }
    if (animBron !== model.bron) { animBron = model.bron; opbouwStart = klok(); geboren = {}; vorigGetekend = null; }
    if (opbouwStart && klok() - opbouwStart > 3) opbouwStart = 0;
    getekend = {}; nieuwTeller = 0;

    cosT = Math.cos(hoek); sinT = Math.sin(hoek); md = model.midden;
    svg.setAttribute("viewBox", model.viewBox.map(function (v) { return v.toFixed(2); }).join(" "));
    var plat = [], dingen = [];

    // papieren plaat: schaduw, rand en bovenkant
    var ring = model.perceel, dik = 0.7;
    plat.push("<g" + anim("grond", "grond", 0) + ">");
    if (!model.groot) {
      plat.push('<polygon points="' + ring.map(function (p) { var q = P(p[0], p[1], -dik); return pt([q[0] + 1, q[1] + 0.7]); }).join(" ") + '" fill="' + KLEUR.schaduw + '"/>');
      for (var i = 0; i < ring.length; i++) {
        var a = ring[i], b = ring[(i + 1) % ring.length];
        if (!naarKijker(a, b, ring)) continue;
        plat.push(vlak([[a[0], a[1], 0], [b[0], b[1], 0], [b[0], b[1], -dik], [a[0], a[1], -dik]], KLEUR.rand));
      }
    }
    plat.push(vlak(ring.map(function (p) { return [p[0], p[1], 0]; }), KLEUR.tegels, vraag("groen")));
    plat.push("</g>");

    // tuin: aandeel groen volgens vraag 1
    var deel = [0.06, 0.2, 0.45, 0.78][antw("groen")], st = model.stap * 0.53;
    var groen = model.opGroen.slice(0, Math.round(deel * model.opGroen.length));
    var g = '<g' + vraag("groen") + ' fill="' + KLEUR.gras + '" clip-path="url(#p3-perceel)">';   // binnen de perceelrand
    groen.forEach(function (v, n) {
      g += '<polygon' + anim("c" + model.opGroen.indexOf(v), "plop", 1.1 + Math.min(n, 40) * 0.012) + ' points="' + [[v.x - st, v.y - st], [v.x + st, v.y - st], [v.x + st, v.y + st], [v.x - st, v.y + st]].map(function (p) { return pt(P(p[0], p[1], 0)); }).join(" ") + '"/>';
    });
    plat.push(g + "</g>");

    // planten: bloemetjes op het groen
    var nBloem = [0, 0.25, 0.6][antw("planten")];
    if (nBloem && groen.length) {
      var b2 = "<g" + vraag("planten") + ">";
      groen.forEach(function (v, n) {
        if (v.r > nBloem) return;
        var q = P(v.x + (ruis(n + 3) - 0.5) * model.stap, v.y + (ruis(n + 7) - 0.5) * model.stap, 0.25);
        b2 += '<circle' + anim("b" + n, "plop", 1.5 + (n % 12) * 0.03) + ' cx="' + q[0].toFixed(2) + '" cy="' + q[1].toFixed(2) + '" r="0.28" fill="' + KLEUR.bloem[n % 4] + '"/>';
      });
      plat.push(b2 + "</g>");
    }

    // water
    if (antw("water") && model.vijver) {
      var vw = model.vijver, rx = antw("water") === 2 ? 2.4 : 1.3, ry = rx * 0.7, wp = [];
      for (var w = 0; w < 18; w++) { var t = w / 18 * Math.PI * 2, rr = 1 + (antw("water") === 2 ? 0.15 * Math.sin(t * 3) : 0); wp.push([vw.x + Math.cos(t) * rx * rr, vw.y + Math.sin(t) * ry * rr, 0.02]); }
      var wt = "<g" + vraag("water") + "><g" + anim("w" + antw("water"), "plop", 1.5) + ">" + vlak(wp, KLEUR.waterRand) +
        vlak(wp.map(function (p) { return [vw.x + (p[0] - vw.x) * 0.82, vw.y + (p[1] - vw.y) * 0.82, 0.03]; }), KLEUR.water) + "</g>";
      if (!rustig) wt += rimpels(vw.x, vw.y, rx * 0.8);
      if (antw("water") === 2) {   // riet langs de oever
        for (var r2 = 0; r2 < 7; r2++) {
          var hk = r2 / 7 * Math.PI * 2 + 0.3, voet = P(vw.x + Math.cos(hk) * rx, vw.y + Math.sin(hk) * ry, 0), top = P(vw.x + Math.cos(hk) * rx, vw.y + Math.sin(hk) * ry, 1.1);
          wt += '<line x1="' + voet[0].toFixed(2) + '" y1="' + voet[1].toFixed(2) + '" x2="' + (top[0] + 0.2).toFixed(2) + '" y2="' + top[1].toFixed(2) + '" stroke="' + KLEUR.boom[0] + '" stroke-width="0.14" stroke-linecap="round"/>';
        }
      }
      plat.push(wt + "</g>");
    }

    // beheer: bladhoop (en takkenril) laten liggen
    if (antw("beheer") && model.bergplek) {
      var bp = model.bergplek, hp = P(bp.x, bp.y, 0), bh = "<g" + vraag("beheer") + ">";
      for (var lb = 0; lb < 14; lb++) {
        bh += '<ellipse cx="' + (hp[0] + (ruis(lb) - 0.5) * 1.6).toFixed(2) + '" cy="' + (hp[1] - ruis(lb + 20) * 0.6).toFixed(2) + '" rx="0.32" ry="0.18" fill="' + ["#E5A27E", "#C9452A", "#EDB592"][lb % 3] + '"/>';
      }
      if (antw("beheer") === 2) {
        for (var tk = 0; tk < 5; tk++) {
          var ta = P(bp.x + 1.4, bp.y - 0.6 + tk * 0.3, 0.1 + tk * 0.12), tb = P(bp.x + 3.2, bp.y - 0.4 + tk * 0.25, 0.1 + tk * 0.1);
          bh += '<line x1="' + ta[0].toFixed(2) + '" y1="' + ta[1].toFixed(2) + '" x2="' + tb[0].toFixed(2) + '" y2="' + tb[1].toFixed(2) + '" stroke="#9A6B4B" stroke-width="0.16" stroke-linecap="round"/>';
        }
      }
      plat.push(bh + "</g>");
    }

    // pand
    if (model.gebouw) {
      var gb = model.gebouw;
      plat.push('<polygon points="' + gb.ring.map(function (p) { var q = P(p[0], p[1], 0); return pt([q[0] + 1.1, q[1] + 0.8]); }).join(" ") + '" fill="' + KLEUR.schaduw + '"/>');
      var mx = 0, my = 0;
      gb.ring.forEach(function (p) { mx += p[0]; my += p[1]; });
      dingen.push({ d: diepte(mx / gb.ring.length, my / gb.ring.length), svg: "<g" + anim("pand", "pand", 0.35) + ">" + tekenPand(gb) + "</g>" });
    }

    // bomen
    var nb = [0, 1, 2, 4][antw("bomen")];
    model.bomen.slice(0, nb).forEach(function (v, n) {
      var k = antw("bomen") === 1 ? 0.65 : (n === 0 ? 1.25 : 0.95 + v.r * 0.25);
      var inheems = antw("bomen") === 3 && n % 2 === 1;
      dingen.push({ d: diepte(v.x, v.y), svg: "<g" + anim("t" + n, "plop", 1.3 + n * 0.12) + ">" + tekenBoom(v.x, v.y, k, inheems, n) + "</g>" });
    });

    // struiken langs de rand (lagen)
    var ns = [0, 4, 9][antw("lagen")];
    var gekozen = [];
    model.struiken.some(function (v) {
      if (gekozen.every(function (g2) { return Math.hypot(g2.x - v.x, g2.y - v.y) > 2.2; })) gekozen.push(v);
      return gekozen.length >= ns;
    });
    gekozen.forEach(function (v, n) { dingen.push({ d: diepte(v.x, v.y), svg: "<g" + anim("s" + n, "plop", 1.4 + n * 0.06) + ">" + tekenStruik(v.x, v.y, 0.75 + v.r * 0.4, n) + "</g>" }); });

    // erfgrens: schutting of haag
    var haag = antw("grens") === 1;
    model.grens.forEach(function (seg) {
      var p = seg[0], q = seg[1];
      // aan de kant van de kijker half doorzichtig, anders verdwijnt de tuin erachter
      var voor = !!naarKijker(p, q, model.perceel);
      dingen.push({ d: diepte((p[0] + q[0]) / 2, (p[1] + q[1]) / 2) - 0.3, svg: tekenGrens(p, q, haag, voor) });
    });

    // lamp
    if (model.lamp) dingen.push({ d: diepte(model.lamp.x, model.lamp.y), svg: tekenLamp(model.lamp.x, model.lamp.y, antw("licht") === 1) });

    dingen.sort(function (a, b) { return a.d - b.d; });
    svg.innerHTML = '<defs><clipPath id="p3-perceel"><polygon points="' + ring.map(function (p) { return pt(P(p[0], p[1], 0)); }).join(" ") + '"/></clipPath><pattern id="p3-stip" width="0.35" height="0.35" patternUnits="userSpaceOnUse"><circle cx="0.17" cy="0.17" r="0.07" fill="#FBF9F4"/></pattern></defs>' +
      plat.join("") + dingen.map(function (d) { return d.svg; }).join("") + (rustig ? "" : levend());

    vorigGetekend = getekend;

    var p = R.perceel(s.antwoorden);
    laag.querySelector(".p3-score").innerHTML = "<span>" + NPI_T("perceelScore") + "</span><b>" + Math.round(p.score) + "</b><small>/100</small>";
    var gb = model.gebouw;
    laag.querySelector(".p3-hint").textContent = NPI_T("p3Hint") + " " + (gb && gb.gemeten ? NPI_T("p3Gemeten") : NPI_T("p3Hoogte")) +
      (gb && gb.lagenBekend ? " " + NPI_T("p3Lagen").replace("{n}", s.perceel.lagen) : "");
    var dv = laag.querySelector(".p3-dakvorm");
    dv.hidden = !gb;
    if (gb) {
      var nu = dakVorm || (gb.zadel ? "schuin" : "plat");
      dv.setAttribute("aria-label", NPI_T("p3Dakvorm"));
      dv.querySelectorAll("[data-dakvorm]").forEach(function (b) {
        var v = b.getAttribute("data-dakvorm");
        b.querySelector("span").textContent = NPI_T(v === "plat" ? "p3Plat" : "p3Schuin");
        b.classList.toggle("aan", v === nu);
        b.setAttribute("aria-pressed", String(v === nu));
      });
    }
    laag.querySelector('[data-draai="-1"]').setAttribute("aria-label", NPI_T("draaiLinks"));
    laag.querySelector('[data-draai="1"]').setAttribute("aria-label", NPI_T("draaiRechts"));
  }

  // wand (a→b) van de ring zichtbaar vanaf de kijker?
  function naarKijker(a, b, ring) {
    var dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, nx = dy / l, ny = -dx / l;
    var mx = (a[0] + b[0]) / 2 + nx * 0.05, my = (a[1] + b[1]) / 2 + ny * 0.05;
    if (inRing(mx, my, ring)) { nx = -nx; ny = -ny; }
    var r = richting(nx, ny);
    return r[0] + r[1] > 0.02 ? { nx: nx, ny: ny, r: r } : null;
  }

  function tekenPand(gb) {
    var dak = antw("dak"), vorm = dakVorm || (gb.zadel ? "schuin" : "plat");
    var zadel = vorm === "schuin" && !!gb.rh && dak !== 3;     // een daktuin kan alleen op een plat dak
    var h = zadel ? gb.h : gb.hPlat, verdiepingen = zadel ? gb.lagenZadel : gb.lagenPlat;
    if (zadel && !gb.zadel) gb = Object.assign({}, gb, { nok: Math.min(4.5, gb.rh.W * 0.9) });
    var wanden = [], achterDak = "", voorDak = "";
    if (zadel) {
      var rh = gb.rh, o = rh.midden, u = rh.u, v = rh.v, L = rh.L, W = rh.W, nok = gb.nok;
      function hoekpunt(su, sv) { return [o[0] + su * L * u[0] + sv * W * v[0], o[1] + su * L * u[1] + sv * W * v[1]]; }
      var c1 = hoekpunt(-1, -1), c2 = hoekpunt(1, -1), c3 = hoekpunt(1, 1), c4 = hoekpunt(-1, 1);
      var n1 = hoekpunt(-1, 0), n2 = hoekpunt(1, 0), vierkant = [c1, c2, c3, c4];
      [[c1, c2, null], [c2, c3, n2], [c3, c4, null], [c4, c1, n1]].forEach(function (w) {
        var z = naarKijker(w[0], w[1], vierkant);
        if (z) wanden.push({ a: w[0], b: w[1], nok: w[2], z: z });
      });
      // dakvlakken: het vlak dat naar de kijker kijkt komt voor de wanden
      var vlakPlus = [[c4[0], c4[1], h], [c3[0], c3[1], h], [n2[0], n2[1], h + nok], [n1[0], n1[1], h + nok]];
      var vlakMin = [[c1[0], c1[1], h], [c2[0], c2[1], h], [n2[0], n2[1], h + nok], [n1[0], n1[1], h + nok]];
      var rv = richting(v[0], v[1]), plusVoor = rv[0] + rv[1] > 0;
      var kl = dakKleur(dak);
      achterDak = dakVlak(plusVoor ? vlakMin : vlakPlus, kl[1], dak, false);
      voorDak = dakVlak(plusVoor ? vlakPlus : vlakMin, kl[0], dak, false);
    } else {
      for (var i = 0; i < gb.ring.length; i++) {
        var a = gb.ring[i], b = gb.ring[(i + 1) % gb.ring.length], z = naarKijker(a, b, gb.ring);
        if (z && Math.hypot(b[0] - a[0], b[1] - a[1]) > 0.2) wanden.push({ a: a, b: b, nok: null, z: z });
      }
      voorDak = dakVlak(gb.ring.map(function (p) { return [p[0], p[1], h]; }), dakKleur(dak)[0], dak, true, gb.ring);
    }
    wanden.sort(function (x, y) { return diepte((x.a[0] + x.b[0]) / 2, (x.a[1] + x.b[1]) / 2) - diepte((y.a[0] + y.b[0]) / 2, (y.a[1] + y.b[1]) / 2); });

    // grootste zichtbare wand krijgt de nestkasten
    // gevel tegen een buurpand (tussenwoning): blinde muur, zonder ramen, gevelgroen of nestkasten
    wanden.forEach(function (w) {
      w.blind = tegenBuur(w.a, w.b, model.buren);
    });
    var open = wanden.filter(function (w) { return !w.blind; });
    var grootste = open.slice().sort(function (x, y) { return Math.hypot(y.b[0] - y.a[0], y.b[1] - y.a[1]) - Math.hypot(x.b[0] - x.a[0], x.b[1] - x.a[1]); });
    var out = "<g" + anim("dakA", "dak", 0.85) + ">" + achterDak + "</g><g" + vraag("gevel") + ">";
    wanden.forEach(function (w) {
      var t = (w.z.r[0] - w.z.r[1]) / Math.SQRT2;            // -1 links (licht), 1 rechts (schaduw)
      var kleur = mix(KLEUR.wandLicht, KLEUR.wandDonker, (t + 1) / 2);
      var pts = [[w.a[0], w.a[1], 0], [w.b[0], w.b[1], 0], [w.b[0], w.b[1], h]];
      if (w.nok) pts.push([w.nok[0], w.nok[1], h + gb.nok]);
      pts.push([w.a[0], w.a[1], h]);
      out += vlak(pts, kleur, ' stroke="' + kleur + '" stroke-width="0.04"');
    });
    out += "</g>";
    // ramen (glas) en gevelgroen
    var ramen = "<g" + vraag("glas") + ">", groen = "", glas = antw("glas") === 1;
    open.forEach(function (w) {
      var dx = w.b[0] - w.a[0], dy = w.b[1] - w.a[1], l = Math.hypot(dx, dy), ux = dx / l, uy = dy / l;
      var ox = w.z.nx * 0.03, oy = w.z.ny * 0.03, per = Math.floor(l / 2.6), fh = h / verdiepingen;
      function raam(m, z0, rh2, br) {
        var p1 = [w.a[0] + ux * (m - br) + ox, w.a[1] + uy * (m - br) + oy], p2 = [w.a[0] + ux * (m + br) + ox, w.a[1] + uy * (m + br) + oy];
        var rp = [[p1[0], p1[1], z0], [p2[0], p2[1], z0], [p2[0], p2[1], z0 + rh2], [p1[0], p1[1], z0 + rh2]];
        ramen += vlak(rp, glas ? KLEUR.raamGlas : KLEUR.raam);
        if (glas) ramen += vlak(rp, "url(#p3-stip)");
      }
      for (var verd = 0; verd < verdiepingen; verd++) {
        for (var k = 0; k < per; k++) raam((k + 0.5) * l / per, verd * fh + fh * 0.3, Math.min(1.4, fh * 0.45), 0.5);
      }
      if (w.nok && gb.zolder && gb.nok > 1.8) raam(l / 2, h + 0.3, Math.min(1.1, gb.nok * 0.35), 0.4);   // zolderraam in de kopgevel
      var gv = antw("gevel");
      if (gv) {
        var van = gv === 2 ? 0.08 : 0.12, tot = gv === 2 ? 0.92 : 0.42, hoog = gv === 2 ? 0.85 : 0.55;
        if (gv === 1 && w !== grootste[0]) return;
        var gp = [[w.a[0] + dx * van + ox * 2, w.a[1] + dy * van + oy * 2, 0]];
        for (var s2 = 0; s2 <= 8; s2++) {
          var f = van + (tot - van) * s2 / 8, zz = h * hoog * (0.75 + 0.25 * Math.sin(s2 * 1.7 + l));
          gp.push([w.a[0] + dx * f + ox * 2, w.a[1] + dy * f + oy * 2, zz]);
        }
        gp.push([w.a[0] + dx * tot + ox * 2, w.a[1] + dy * tot + oy * 2, 0]);
        groen += vlak(gp, KLEUR.kruiden[1]);
        for (var bl = 0; bl < 10; bl++) {
          var ff = van + (tot - van) * ruis(bl + l), zb = h * hoog * ruis(bl * 3 + l) * 0.85, q = P(w.a[0] + dx * ff + ox * 3, w.a[1] + dy * ff + oy * 3, zb);
          groen += '<circle cx="' + q[0].toFixed(2) + '" cy="' + q[1].toFixed(2) + '" r="0.32" fill="' + KLEUR.boom[bl % 2] + '"/>';
        }
      }
    });
    out += ramen + "</g>" + (groen ? "<g" + vraag("gevel") + ">" + groen + "</g>" : "");
    // nestkasten
    var nest = antw("nest");
    if (nest && grootste[0]) {
      var w = grootste[0], dx = w.b[0] - w.a[0], dy = w.b[1] - w.a[1], ox = w.z.nx * 0.06, oy = w.z.ny * 0.06, nk = "<g" + vraag("nest") + ">";
      [0.2, 0.55, 0.8].slice(0, nest === 2 ? 3 : 1).forEach(function (f, n) {
        var l = Math.hypot(dx, dy), b = 0.35 / l, z0 = h - 1.1;
        var p1 = [w.a[0] + dx * (f - b) + ox, w.a[1] + dy * (f - b) + oy], p2 = [w.a[0] + dx * (f + b) + ox, w.a[1] + dy * (f + b) + oy];
        nk += vlak([[p1[0], p1[1], z0], [p2[0], p2[1], z0], [p2[0], p2[1], z0 + 0.75], [p1[0], p1[1], z0 + 0.75]], n === 1 ? "#9A6B4B" : "#B5734E");
        var gat = P(w.a[0] + dx * f + ox * 2, w.a[1] + dy * f + oy * 2, z0 + 0.42);
        nk += '<circle cx="' + gat[0].toFixed(2) + '" cy="' + gat[1].toFixed(2) + '" r="0.13" fill="#1A1A1A"/>';
      });
      out += nk + "</g>";
    }
    return out + "<g" + anim("dak", "dak", 0.85) + ">" + voorDak + "</g>";
  }

  function dakKleur(dak) { return dak === 1 ? KLEUR.sedum : dak >= 2 ? KLEUR.kruiden : KLEUR.dak; }
  function dakVlak(pts, kleur, dak, plat, ring) {
    var out = "<g" + vraag("dak") + ">" + vlak(pts, kleur, ' stroke="' + kleur + '" stroke-width="0.04"');
    if (dak >= 1) {
      // stippen: sedum rood, kruidendak bloemen, daktuin struikjes
      var n = 0, z0 = pts[0][2];
      for (var a = 0.08; a < 1; a += 0.14) {
        for (var b = 0.1; b < 1; b += 0.16) {
          n++;
          var x, y, z;
          if (plat) {
            var xs = ring.map(function (p) { return p[0]; }), ys = ring.map(function (p) { return p[1]; });
            x = Math.min.apply(null, xs) + (Math.max.apply(null, xs) - Math.min.apply(null, xs)) * (a + ruis(n) * 0.06);
            y = Math.min.apply(null, ys) + (Math.max.apply(null, ys) - Math.min.apply(null, ys)) * (b + ruis(n + 9) * 0.06);
            if (!inRing(x, y, ring) || afstandTotRand(x, y, ring) < 0.6) continue;
            z = z0;
          } else {
            var p0 = pts[0], p1 = pts[1], p3 = pts[3];
            x = p0[0] + (p1[0] - p0[0]) * a + (p3[0] - p0[0]) * b; y = p0[1] + (p1[1] - p0[1]) * a + (p3[1] - p0[1]) * b; z = p0[2] + (p3[2] - p0[2]) * b;
          }
          if (ruis(n * 5) > (dak === 1 ? 0.55 : 0.75)) continue;
          var q = P(x, y, z);
          if (dak === 3) out += '<circle cx="' + q[0].toFixed(2) + '" cy="' + (q[1] - 0.5).toFixed(2) + '" r="' + (0.6 + ruis(n) * 0.4).toFixed(2) + '" fill="' + KLEUR.struik[n % 2] + '"/>';
          else out += '<circle cx="' + q[0].toFixed(2) + '" cy="' + q[1].toFixed(2) + '" r="0.22" fill="' + (dak === 1 ? "#C9452A" : KLEUR.bloem[n % 3]) + '"/>';
        }
      }
    }
    return out + "</g>";
  }

  function tekenBoom(x, y, k, inheems, n) {
    var voet = P(x, y, 0), top = P(x, y, 2.6 * k);
    var wieg = rustig ? "" : '<animateTransform attributeName="transform" type="rotate" values="-2 ' + pt(voet) + ";2.5 " + pt(voet) + ";-2 " + pt(voet) +
      '" dur="' + (3.2 + (n || 0) * 0.4).toFixed(1) + 's" begin="-' + ((n || 0) * 0.9).toFixed(1) + 's" repeatCount="indefinite" calcMode="spline" keySplines=".45 0 .55 1;.45 0 .55 1"/>';
    var kl = inheems ? [KLEUR.boom[2], KLEUR.boom[0]] : [KLEUR.boom[0], KLEUR.boom[1]];
    return "<g" + vraag("bomen") + ">" +
      '<ellipse cx="' + (voet[0] + 1.4 * k).toFixed(2) + '" cy="' + (voet[1] + 0.5 * k).toFixed(2) + '" rx="' + (2.2 * k).toFixed(2) + '" ry="' + (1.1 * k).toFixed(2) + '" fill="' + KLEUR.schaduw + '"/>' +
      '<line x1="' + voet[0].toFixed(2) + '" y1="' + voet[1].toFixed(2) + '" x2="' + top[0].toFixed(2) + '" y2="' + top[1].toFixed(2) + '" stroke="#7A4A2A" stroke-width="' + (0.35 * k).toFixed(2) + '" stroke-linecap="round"/>' +
      '<g>' + wieg + '<circle cx="' + top[0].toFixed(2) + '" cy="' + (top[1] - 1.3 * k).toFixed(2) + '" r="' + (2.3 * k).toFixed(2) + '" fill="' + kl[1] + '"/>' +
      '<circle cx="' + (top[0] - 0.6 * k).toFixed(2) + '" cy="' + (top[1] - 1.9 * k).toFixed(2) + '" r="' + (1.6 * k).toFixed(2) + '" fill="' + kl[0] + '"/></g>' +
      "</g>";
  }
  // vijver: twee kringen die uitdijen (een cirkel op de grond is in isometrie een liggende ellips)
  function rimpels(x, y, r) {
    var m = P(x, y, 0.05), out = "";
    [0, 1.3].forEach(function (b) {
      out += '<ellipse cx="' + m[0].toFixed(2) + '" cy="' + m[1].toFixed(2) + '" fill="none" stroke="#FFFFFF" stroke-width="0.07" pointer-events="none">' +
        '<animate attributeName="rx" values="' + (r * 0.15).toFixed(2) + ";" + (r * 1.1).toFixed(2) + '" dur="2.6s" begin="-' + b + 's" repeatCount="indefinite"/>' +
        '<animate attributeName="ry" values="' + (r * 0.09).toFixed(2) + ";" + (r * 0.63).toFixed(2) + '" dur="2.6s" begin="-' + b + 's" repeatCount="indefinite"/>' +
        '<animate attributeName="opacity" values="0.9;0" dur="2.6s" begin="-' + b + 's" repeatCount="indefinite"/></ellipse>';
    });
    return out;
  }
  // wolkschaduw en de origami-bij boven het perceel
  function levend() {
    var vb = model.viewBox, x0 = vb[0], y0 = vb[1], b = vb[2], hg = vb[3], out = "";
    out += '<ellipse cy="' + (y0 + hg * 0.55).toFixed(2) + '" rx="' + (b * 0.16).toFixed(2) + '" ry="' + (b * 0.06).toFixed(2) + '" fill="#9A5A3A" opacity="0.08" pointer-events="none">' +
      '<animate attributeName="cx" values="' + (x0 - b * 0.2).toFixed(2) + ";" + (x0 + b * 1.2).toFixed(2) + '" dur="16s" repeatCount="indefinite"/></ellipse>';
    // vliegroute: een lus rond het midden, op ongeveer 6 m hoogte
    var rr = Math.min(model.straal || 10, 14) * 0.7, route = [];
    for (var i = 0; i <= 48; i++) {
      var t = i / 48 * Math.PI * 2;
      route.push(pt(P(md[0] + Math.cos(t) * rr, md[1] + Math.sin(t) * rr * 0.75, 6 + Math.sin(t * 3) * 0.8)));
    }
    out += '<g pointer-events="none"><animateMotion dur="11s" repeatCount="indefinite" path="M' + route.join("L") + 'Z"/>' +
      '<g transform="scale(0.35)">' +
      '<ellipse cx="0" cy="0" rx="1.3" ry="0.85" fill="#F2C14E" stroke="#1A1A1A" stroke-width="0.18"/>' +
      '<path d="M-0.35,-0.8v1.6M0.35,-0.8v1.6" stroke="#1A1A1A" stroke-width="0.28"/>' +
      '<path d="M0,-0.5 L-0.9,-2.2 L0.8,-0.7Z" fill="#FBF9F4" stroke="#1A1A1A" stroke-width="0.1"><animateTransform attributeName="transform" type="scale" values="1 1;1 0.25;1 1" dur="0.12s" repeatCount="indefinite"/></path>' +
      "</g></g>";
    return out;
  }
  function tekenStruik(x, y, k, n) {
    var q = P(x, y, 0.55 * k);
    return "<g" + vraag("lagen") + ">" +
      '<circle cx="' + q[0].toFixed(2) + '" cy="' + q[1].toFixed(2) + '" r="' + (0.85 * k).toFixed(2) + '" fill="' + KLEUR.struik[(n + 1) % 2] + '"/>' +
      '<circle cx="' + (q[0] - 0.25 * k).toFixed(2) + '" cy="' + (q[1] - 0.3 * k).toFixed(2) + '" r="' + (0.55 * k).toFixed(2) + '" fill="' + KLEUR.struik[n % 2] + '"/>' +
      "</g>";
  }
  function tekenGrens(p, q, haag, voor) {
    var h = haag ? 1.3 : 1.8, doorzicht = voor ? ' opacity="0.45"' : "";
    if (haag) {
      return "<g" + vraag("grens") + doorzicht + ">" + vlak([[p[0], p[1], 0], [q[0], q[1], 0], [q[0], q[1], h], [p[0], p[1], h]], KLEUR.boom[0]) +
        (function () { var a = P(p[0], p[1], h), b = P(q[0], q[1], h); return '<line x1="' + a[0].toFixed(2) + '" y1="' + a[1].toFixed(2) + '" x2="' + b[0].toFixed(2) + '" y2="' + b[1].toFixed(2) + '" stroke="' + KLEUR.struik[0] + '" stroke-width="0.6" stroke-linecap="round"/>'; })() + "</g>";
    }
    return "<g" + vraag("grens") + doorzicht + ">" + vlak([[p[0], p[1], 0], [q[0], q[1], 0], [q[0], q[1], h], [p[0], p[1], h]], KLEUR.schutting, ' stroke="' + KLEUR.schuttingLijn + '" stroke-width="0.06"') + "</g>";
  }
  function tekenLamp(x, y, warm) {
    var voet = P(x, y, 0), top = P(x, y, 2.4), out = "<g" + vraag("licht") + ">";
    if (warm) out += '<polygon points="' + pt([top[0] - 0.25, top[1] + 0.1]) + " " + pt([top[0] + 0.25, top[1] + 0.1]) + " " + pt([top[0] + 1, voet[1] - 0.1]) + " " + pt([top[0] - 1, voet[1] - 0.1]) + '" fill="rgba(229, 162, 126, 0.35)"/>';
    else out += '<circle cx="' + top[0].toFixed(2) + '" cy="' + top[1].toFixed(2) + '" r="1.6" fill="rgba(255, 255, 255, 0.55)"/><circle cx="' + top[0].toFixed(2) + '" cy="' + top[1].toFixed(2) + '" r="0.9" fill="rgba(255, 255, 255, 0.8)"/>';
    out += '<line x1="' + voet[0].toFixed(2) + '" y1="' + voet[1].toFixed(2) + '" x2="' + top[0].toFixed(2) + '" y2="' + top[1].toFixed(2) + '" stroke="#3A3A3A" stroke-width="0.14"/>';
    out += '<rect x="' + (top[0] - 0.3).toFixed(2) + '" y="' + (top[1] - 0.3).toFixed(2) + '" width="0.6" height="0.35" rx="0.08" fill="#3A3A3A"/>';
    out += '<circle cx="' + top[0].toFixed(2) + '" cy="' + (top[1] + 0.08).toFixed(2) + '" r="0.18" fill="' + (warm ? "#E5A27E" : "#FFFFFF") + '"/>';
    return out + "</g>";
  }

  // ---------- kenmerken en keuze ----------
  function tekenKenmerken() {
    laag.querySelector(".p3-kenmerken").innerHTML = M.perceel.map(function (v) {
      var a = antw(v.id), max = v.opties.length - 1;
      var niveau = a === 0 ? "nul" : a === max ? "vol" : "half";
      return '<button type="button" class="p3-kenmerk ' + niveau + '" data-kenmerk="' + v.id + '" title="' + NPI_L(v.vraag).replace(/"/g, "&quot;") + '">' + NPI_L(v.kort) + "</button>";
    }).join("");
  }

  function openKeuze(id, x, y) {
    var v = VRAAG[id];
    if (!v) return;
    var gekozen = antw(id);
    keuze.innerHTML = '<p class="p3-vraag">' + NPI_L(v.vraag) + '</p><div class="opties">' +
      v.opties.map(function (o, i) {
        return '<button type="button" class="optie' + (gekozen === i ? " aan" : "") + '" data-p3-optie="' + i + '" aria-pressed="' + (gekozen === i) + '">' + NPI_L(o.label) + "</button>";
      }).join("") + '</div><p class="zacht klein">' + NPI_L(v.tip) + "</p>";
    keuze.setAttribute("data-vraag-id", id);
    keuze.hidden = false;
    var r = laag.getBoundingClientRect(), bw = keuze.offsetWidth, bh = keuze.offsetHeight;
    keuze.style.left = Math.max(10, Math.min(r.width - bw - 10, x - r.left - bw / 2)) + "px";
    keuze.style.top = Math.max(10, Math.min(r.height - bh - 10, y - r.top - bh - 14)) + "px";
  }
  function sluitKeuze() { keuze.hidden = true; }

  keuze.addEventListener("click", function (e) {
    var b = e.target.closest("[data-p3-optie]");
    if (!b) return;
    var id = keuze.getAttribute("data-vraag-id");
    s.antwoorden[id] = +b.getAttribute("data-p3-optie");
    var bx = keuze.getBoundingClientRect();
    NPI.tekenPaneel();
    openKeuze(id, bx.left + bx.width / 2, bx.bottom + 14);   // open laten op dezelfde plek
  });
  laag.querySelector(".p3-kenmerken").addEventListener("click", function (e) {
    var b = e.target.closest("[data-kenmerk]");
    if (!b) return;
    var r = b.getBoundingClientRect();
    openKeuze(b.getAttribute("data-kenmerk"), r.left + r.width / 2, r.top);
  });

  // klikken en slepen op de maquette
  var sleep = null;
  svg.addEventListener("pointerdown", function (e) { sleep = { x: e.clientX, hoek: hoek, bewogen: false }; });
  window.addEventListener("pointermove", function (e) {
    if (!sleep) return;
    var dx = e.clientX - sleep.x;
    if (Math.abs(dx) > 4) sleep.bewogen = true;
    if (sleep.bewogen) { hoek = sleep.hoek + dx * 0.01; sluitKeuze(); planTeken(); }
  });
  window.addEventListener("pointerup", function () { setTimeout(function () { sleep = null; }, 0); });
  svg.addEventListener("click", function (e) {
    if (sleep && sleep.bewogen) return;
    var el = e.target.closest("[data-vraag]");
    if (el) openKeuze(el.getAttribute("data-vraag"), e.clientX, e.clientY);
    else sluitKeuze();
  });
  svg.addEventListener("mouseover", function (e) {
    var el = e.target.closest("[data-vraag]"), id = el ? el.getAttribute("data-vraag") : null;
    svg.querySelectorAll(".p3-licht").forEach(function (x) { x.classList.remove("p3-licht"); });
    if (id) svg.querySelectorAll('[data-vraag="' + id + '"]').forEach(function (x) { x.classList.add("p3-licht"); });
  });
  laag.querySelector(".p3-draai").addEventListener("click", function (e) {
    var b = e.target.closest("[data-draai]");
    if (!b) return;
    hoek += +b.getAttribute("data-draai") * Math.PI / 8;
    sluitKeuze();
    teken();
  });
  laag.querySelector(".p3-dakvorm").addEventListener("click", function (e) {
    var b = e.target.closest("[data-dakvorm]");
    if (!b) return;
    dakVorm = b.getAttribute("data-dakvorm");
    if (dakVorm === "schuin" && antw("dak") === 3) { s.antwoorden.dak = 2; NPI.tekenPaneel(); return; }  // geen daktuin op een schuin dak
    teken();
  });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape") sluitKeuze(); });
  // buiten de maquette klikken sluit de keuze (een net vervangen knop hoort er niet meer bij, die telt niet)
  document.addEventListener("click", function (e) { if (!keuze.hidden && e.target.isConnected && !laag.contains(e.target)) sluitKeuze(); });

  var gepland = false;
  function planTeken() {
    if (gepland) return;
    gepland = true;
    requestAnimationFrame(function () { gepland = false; teken(); });
  }

  // meetekenen met het paneel (antwoord gewijzigd, perceel geladen, taal)
  var tekenPaneel = NPI.tekenPaneel;
  NPI.tekenPaneel = function () { tekenPaneel(); teken(); };
})();
