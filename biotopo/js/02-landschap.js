// Openingsbeeld: tekent het papieren landschap in de SVG en laat de bijen vliegen.
(function () {
  var D = window.NPI_LANDSCHAP;
  var K = D.kleuren;
  var NS = "http://www.w3.org/2000/svg";
  var svg = document.getElementById("landschap");
  var rustig = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var BASIS = 760;

  // Vaste toevalsreeks, zodat het beeld bij elke keer laden hetzelfde is
  var zaad = 20261210;
  function toeval() {
    zaad |= 0; zaad = zaad + 0x6D2B79F5 | 0;
    var t = Math.imul(zaad ^ zaad >>> 15, 1 | zaad);
    t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
  }
  function tussen(a, b) { return a + (b - a) * toeval(); }
  function kies(lijst) { return lijst[Math.floor(toeval() * lijst.length)]; }

  function el(naam, attrs, ouder) {
    var e = document.createElementNS(NS, naam);
    for (var k in attrs) e.setAttribute(k, attrs[k]);
    if (ouder) ouder.appendChild(e);
    return e;
  }
  function r(n) { return Math.round(n * 10) / 10; }

  // ---------- lucht ----------
  el("rect", { x: -200, y: -200, width: 2000, height: 1200, fill: K.lucht }, svg);
  el("circle", { cx: 1180, cy: 170, r: 92, fill: K.zon }, svg);

  var lagen = {};
  function laag(naam) { lagen[naam] = el("g", { "class": "laag-" + naam }, svg); return lagen[naam]; }

  // losse wolkjes
  var lucht = laag("lucht");
  [[300, 130, 0.9, 34], [760, 80, 0.7, 26], [1460, 120, 1.0, 40]].forEach(function (w) {
    var g = el("g", { "class": "wolk", style: "--duur:" + w[3] + "s" }, lucht);
    var s = w[2];
    [[0, 0, 34], [36, -14, 40], [78, 0, 30], [40, 10, 34]].forEach(function (c) {
      el("circle", { cx: w[0] + c[0] * s, cy: w[1] + c[1] * s, r: c[2] * s, fill: K.wolk }, g);
    });
    el("rect", { x: w[0] - 10 * s, y: w[1], width: 110 * s, height: 30 * s, rx: 14 * s, fill: K.wolk }, g);
  });

  // ---------- bloemen ----------
  var bloemkoppen = []; // posities voor de bijen

  function bloemblad(lengte, breedte) {
    var L = lengte, W = breedte;
    return "M0 0 C " + r(W) + " " + r(-L * 0.3) + ", " + r(W * 0.95) + " " + r(-L * 0.85) + ", " + r(W * 0.32) + " " + r(-L) +
      " L 0 " + r(-L * 0.92) + " L " + r(-W * 0.32) + " " + r(-L) +
      " C " + r(-W * 0.95) + " " + r(-L * 0.85) + ", " + r(-W) + " " + r(-L * 0.3) + ", 0 0 Z";
  }

  function bloem(ouder, x, hoogte, maat, kleur, dikte, groeiVertraging, metBlad) {
    var buig = tussen(-0.12, 0.12) * hoogte;
    var tx = buig, ty = -hoogte;
    var g = el("g", { "class": "bloem", transform: "translate(" + r(x) + " " + BASIS + ")" }, ouder);
    var wieg = el("g", {
      "class": "wieg",
      style: "--duur:" + r(tussen(4, 8)) + "s;--vertraging:" + r(-tussen(0, 8)) + "s;--uitslag:" + r(tussen(1, 2.6)) + "deg"
    }, g);
    g.style.setProperty("--groei", r(groeiVertraging) + "s");

    el("path", {
      "class": "stengel",
      d: "M0 0 Q " + r(buig * 0.2) + " " + r(-hoogte * 0.55) + " " + r(tx) + " " + r(ty),
      fill: "none", stroke: K.stengel, "stroke-width": dikte, "stroke-linecap": "round", pathLength: 1
    }, wieg);

    if (metBlad) {
      var t = tussen(0.3, 0.55);
      var bx = buig * 0.2 * 2 * t * (1 - t) + tx * t * t;
      var by = -hoogte * 0.55 * 2 * t * (1 - t) + ty * t * t;
      var kant = toeval() < 0.5 ? -1 : 1;
      var bladMaat = maat * tussen(1.1, 1.6);
      var houder = el("g", { transform: "translate(" + r(bx) + " " + r(by) + ") rotate(" + r(kant * tussen(30, 60) - 90) + ") scale(" + kant + " 1)" }, wieg);
      var blad = el("g", { "class": "blad" }, houder);
      el("path", { d: "M0 0 C " + r(bladMaat * 0.4) + " " + r(-bladMaat * 0.35) + ", " + r(bladMaat * 0.8) + " " + r(-bladMaat * 0.3) + ", " + r(bladMaat * 1.2) + " " + r(-bladMaat * 0.6) + " C " + r(bladMaat * 0.75) + " " + r(bladMaat * 0.1) + ", " + r(bladMaat * 0.3) + " " + r(bladMaat * 0.12) + ", 0 0 Z", fill: K.blad }, blad);
      el("path", { d: "M0 0 C " + r(bladMaat * 0.4) + " " + r(-bladMaat * 0.12) + ", " + r(bladMaat * 0.8) + " " + r(-bladMaat * 0.25) + ", " + r(bladMaat * 1.2) + " " + r(-bladMaat * 0.6) + " C " + r(bladMaat * 0.75) + " " + r(bladMaat * 0.1) + ", " + r(bladMaat * 0.3) + " " + r(bladMaat * 0.12) + ", 0 0 Z", fill: K.stengel, opacity: 0.35 }, blad);
    }

    var kopHouder = el("g", { transform: "translate(" + r(tx) + " " + r(ty) + ") rotate(" + r(tussen(-25, 25)) + ") scale(1 " + r(tussen(0.55, 0.8)) + ")" }, wieg);
    var kop = el("g", { "class": "kop" }, kopHouder);
    var n = 8;
    var draai = tussen(0, 45);
    for (var i = 0; i < n; i++) {
      el("path", { d: bloemblad(maat * tussen(0.95, 1.1), maat * 0.42), fill: kleur[1], transform: "rotate(" + r(draai + i * 45 + 22.5) + ")" }, kop);
    }
    for (var j = 0; j < n; j++) {
      el("path", { d: bloemblad(maat * tussen(0.85, 1.0), maat * 0.4), fill: kleur[0], transform: "rotate(" + r(draai + j * 45 + tussen(-6, 6)) + ")" }, kop);
    }
    el("circle", { r: r(maat * 0.2), fill: K.hart }, kop);
    el("circle", { r: r(maat * 0.09), cx: r(-maat * 0.05), cy: r(-maat * 0.05), fill: K.stengel }, kop);

    return { x: x + tx, y: BASIS + ty, maat: maat };
  }

  function bloemlaag(spec, ouder) {
    var stap = 1700 / spec.aantal;
    for (var i = 0; i < spec.aantal; i++) {
      var x = -50 + stap * i + tussen(0, stap * 0.9);
      var h = tussen(spec.hoogte[0], spec.hoogte[1]);
      if (x < D.tekstvlak.totX && spec.naam !== "achter") h *= D.tekstvlak.factor;
      var groei = 0.2 + (x / 1600) * 0.9 + tussen(0, 0.4) + (spec.naam === "achter" ? 0 : spec.naam === "midden" ? 0.3 : 0.6);
      var kop = bloem(ouder, x, h, tussen(spec.maat[0], spec.maat[1]), kies(spec.bladen), spec.dikte, groei, spec.naam !== "achter" && toeval() < 0.6);
      if (spec.naam !== "achter") bloemkoppen.push(kop);
    }
  }

  // ---------- heuvels (papieren wolkenrand) ----------
  function heuvel(ouder, yMidden, rMin, rMax, kleur, schaduw) {
    var g = el("g", {}, ouder);
    var x = -80;
    while (x < 1700) {
      var straal = tussen(rMin, rMax);
      if (schaduw) el("circle", { cx: r(x + 6), cy: r(yMidden - tussen(-10, 20) + 6), r: r(straal), fill: schaduw }, g);
      el("circle", { cx: r(x), cy: r(yMidden - tussen(-10, 20)), r: r(straal), fill: kleur }, g);
      x += straal * tussen(0.9, 1.4);
    }
    el("rect", { x: -100, y: yMidden, width: 1800, height: 300, fill: kleur }, g);
  }

  // ---------- gebouwen ----------
  function ramen(g, x, y, b, h, kolommen, rijen, marge) {
    var rb = (b - marge * 2) / kolommen, rh = (h - marge * 2) / rijen;
    for (var i = 0; i < kolommen; i++) {
      for (var j = 0; j < rijen; j++) {
        var rx = x + marge + i * rb + rb * 0.22, ry = y + marge + j * rh + rh * 0.2;
        el("rect", { x: r(rx), y: r(ry), width: r(rb * 0.56), height: r(rh * 0.55), fill: K.raam, opacity: 0.82 }, g);
        if (toeval() < 0.18) {
          el("rect", { "class": "raam-licht", style: "--vertraging:" + r(-tussen(0, 7)) + "s", x: r(rx), y: r(ry), width: r(rb * 0.56), height: r(rh * 0.55), fill: K.raamLicht }, g);
        }
      }
    }
  }

  function groendak(g, x, y, b) {
    var stap = 9;
    for (var px = x + 4; px < x + b - 4; px += stap * tussen(0.7, 1.2)) {
      el("circle", { cx: r(px), cy: r(y - 1), r: r(tussen(4, 8)), fill: toeval() < 0.7 ? K.blad : K.bladLicht }, g);
    }
    // een paar boompjes op het dak
    for (var t = 0; t < Math.max(1, Math.round(b / 90)); t++) {
      var bx = x + tussen(18, b - 18);
      el("rect", { x: r(bx - 1.5), y: r(y - 22), width: 3, height: 18, fill: K.stengel }, g);
      el("circle", { cx: r(bx), cy: r(y - 26), r: r(tussen(9, 13)), fill: K.blad }, g);
    }
  }

  function gevelgroen(g, x, y, b, h, kant) {
    var gx = kant === "rechts" ? x + b : x;
    for (var py = y + 6; py < y + h; py += tussen(7, 11)) {
      var uit = tussen(2, 12) * (py - y < h * 0.15 ? 0.5 : 1);
      el("circle", { cx: r(gx + (kant === "rechts" ? uit * 0.3 : -uit * 0.3)), cy: r(py), r: r(tussen(5, 9)), fill: toeval() < 0.65 ? K.blad : K.bladLicht }, g);
    }
  }

  function gebouw(ouder, spec, vertraging) {
    var voet = 730;
    var g = el("g", { "class": "gebouw", style: "--groei:" + r(vertraging) + "s" }, ouder);
    var x = spec.x, b = spec.breedte, h = spec.hoogte, y = voet - h;
    var diepte = 14;

    if (spec.soort === "huizen") {
      var n = 3, hb = b / n;
      for (var i = 0; i < n; i++) {
        var hx = x + i * hb;
        el("polygon", { points: [hx, y, hx + hb / 2, y - hb * 0.55, hx + hb, y, hx + hb, voet, hx, voet].map(r).join(" "), fill: i % 2 ? spec.zijkant : spec.gevel }, g);
        el("polygon", { points: [hx - 3, y + 2, hx + hb / 2, y - hb * 0.55 - 2, hx + hb + 3, y + 2, hx + hb + 3, y + 8, hx + hb / 2, y - hb * 0.55 + 6, hx - 3, y + 8].map(r).join(" "), fill: K.raamLicht }, g);
        ramen(g, hx, y + 8, hb, h - 30, 2, 2, 6);
        el("rect", { x: r(hx + hb * 0.4), y: r(voet - 26), width: r(hb * 0.2), height: 26, fill: K.stengel }, g);
      }
      return;
    }

    // zijkant voor een beetje diepte, als gevouwen papier
    el("polygon", { points: [x + b, y, x + b + diepte, y + diepte * 0.6, x + b + diepte, voet, x + b, voet].map(r).join(" "), fill: spec.zijkant }, g);
    el("rect", { x: x, y: y, width: b, height: h, fill: spec.gevel }, g);

    if (spec.soort === "school") {
      ramen(g, x, y + 10, b, h - 34, 6, 2, 8);
      el("rect", { x: r(x + b / 2 - 14), y: r(voet - 32), width: 28, height: 32, fill: K.stengel }, g);
    } else if (spec.soort === "toren") {
      ramen(g, x, y + 8, b, h - 16, 3, 9, 6);
      if (spec.balkons) {
        for (var bj = 1; bj < 9; bj += 2) {
          var by = y + 8 + bj * ((h - 16) / 9) + 22;
          el("rect", { x: r(x - 6), y: r(by), width: r(b * 0.45), height: 5, fill: K.stengel }, g);
          for (var p = 0; p < 4; p++) el("circle", { cx: r(x - 2 + p * 10), cy: r(by - 2), r: r(tussen(3.5, 6)), fill: toeval() < 0.6 ? K.blad : K.bladLicht }, g);
        }
      }
    } else {
      ramen(g, x, y + 6, b, h - 24, 4, Math.round(h / 34), 6);
      el("rect", { x: r(x + b / 2 - 12), y: r(voet - 28), width: 24, height: 28, fill: K.stengel }, g);
    }
    if (spec.groendak) groendak(g, x, y, b);
    if (spec.gevelgroen) gevelgroen(g, x, y, b, h, spec.gevelgroen);
  }

  // ---------- opbouw in lagen, van achter naar voor ----------
  bloemlaag(D.lagen[0], laag("achter"));
  var heuvelAchter = laag("heuvel");
  heuvel(heuvelAchter, 680, 60, 120, K.heuvel, K.heuvelSchaduw);
  var gebouwLaag = laag("gebouwen");
  D.gebouwen.forEach(function (s, i) { gebouw(gebouwLaag, s, 0.4 + i * 0.18); });
  var heuvelVoor = laag("heuvel-voor");
  heuvel(heuvelVoor, 742, 24, 52, K.heuvel, K.heuvelSchaduw);
  bloemlaag(D.lagen[1], laag("midden"));
  var voor = laag("voor");
  bloemlaag(D.lagen[2], voor);
  var bv = D.blikvanger;
  bloemkoppen.push(bloem(voor, bv.x, bv.hoogte, bv.maat, bv.bladen, 5, 1.6, true));
  var bijenLaag = laag("bijen");

  // ---------- origami-bijen ----------
  var B = window.NPI_BIJ;   // vorm van de bij, zie data/06-bij.js

  function maakBij(spec) {
    var buiten = el("g", {}, bijenLaag);
    var schaal = el("g", { transform: "scale(" + spec.maat + ")" }, buiten);
    var spiegel = el("g", {}, schaal);
    var vleugels = [];
    // achterste vleugel achter het lijf
    vleugels.push(vleugel(spiegel, B.vleugels[0], B.vleugels[0].dekking));
    B.lijf.forEach(function (f) { el("polygon", { points: f[0], fill: f[1] }, spiegel); });
    B.voelsprieten.forEach(function (d) { el("path", { d: d, fill: "none", stroke: "#1A1A1A", "stroke-width": 1.4, "stroke-linecap": "round" }, spiegel); });
    B.pootjes.forEach(function (p) {
      el("line", { x1: p[0], y1: p[1], x2: p[2], y2: p[3], stroke: "#1A1A1A", "stroke-width": 1.4, "stroke-linecap": "round" }, spiegel);
    });
    vleugels.push(vleugel(spiegel, B.vleugels[1], B.vleugels[1].dekking));
    return { spec: spec, buiten: buiten, spiegel: spiegel, vleugels: vleugels, x: spec.start ? spec.start[0] : spec.punt[0], y: spec.start ? spec.start[1] : spec.punt[1], fase: toeval() * 10, richting: 1 };
  }

  function vleugel(ouder, v, dekking) {
    var houder = el("g", {}, ouder);
    // vage tweede vleugel voor de bewegingsonscherpte
    var vaag = el("polygon", { points: v.punten, fill: "#FFFFFF", opacity: 0.28 }, houder);
    var g = el("g", {}, houder);
    el("polygon", { points: v.punten, fill: "#FFFFFF", opacity: dekking }, g);
    el("polyline", { points: v.vouw, fill: "none", stroke: "#F7C9A9", "stroke-width": 1 }, g);
    var anker = v.punten.split(" ")[0].split(",").map(Number);
    return { g: g, vaag: vaag, anker: anker };
  }

  var bijen = D.bijen.map(maakBij);
  var koppenBezet = {};

  function nieuwDoel(bij) {
    var keuze, poging = 0;
    do { keuze = Math.floor(Math.random() * bloemkoppen.length); poging++; }
    while ((koppenBezet[keuze] || bloemkoppen[keuze].x < 0 || bloemkoppen[keuze].x > 1600) && poging < 20);
    if (bij.doelIndex !== undefined) delete koppenBezet[bij.doelIndex];
    koppenBezet[keuze] = true;
    var k = bloemkoppen[keuze];
    bij.doelIndex = keuze;
    bij.vanX = bij.x; bij.vanY = bij.y;
    bij.naarX = k.x + (Math.random() - 0.5) * 10;
    bij.naarY = k.y - k.maat * 0.6 - 14 * bij.spec.maat;
    var afstand = Math.hypot(bij.naarX - bij.vanX, bij.naarY - bij.vanY);
    bij.vliegtijd = Math.max(1.2, afstand / 260);
    bij.vliegStart = performance.now() / 1000;
    bij.rust = 1.6 + Math.random() * 2.2;
  }

  function zachtjes(t) { return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; }

  function plaatsBij(bij, x, y, hoek, vleugelSchaal) {
    var kant = bij.richting;
    bij.buiten.setAttribute("transform", "translate(" + r(x) + " " + r(y) + ") rotate(" + r(hoek) + ")");
    bij.spiegel.setAttribute("transform", "scale(" + kant + " 1)");
    bij.vleugels.forEach(function (v, i) {
      var s = vleugelSchaal[i];
      var a = v.anker;
      v.g.setAttribute("transform", "translate(" + a[0] + " " + a[1] + ") scale(1 " + r(s) + ") translate(" + -a[0] + " " + -a[1] + ")");
      v.vaag.setAttribute("transform", "translate(" + a[0] + " " + a[1] + ") scale(1 " + r(-s * 0.5 + 0.35) + ") translate(" + -a[0] + " " + -a[1] + ")");
    });
  }

  if (rustig) {
    bijen.forEach(function (bij) { plaatsBij(bij, bij.x, bij.y, 0, [1, 1]); });
    return;
  }

  // muis: lagen schuiven een beetje mee (diepte)
  var muisX = 0, muisY = 0, zachtX = 0, zachtY = 0;
  window.addEventListener("pointermove", function (e) {
    muisX = (e.clientX / window.innerWidth - 0.5) * 2;
    muisY = (e.clientY / window.innerHeight - 0.5) * 2;
  });
  var diepten = { lucht: 3, achter: 5, heuvel: 7, gebouwen: 9, "heuvel-voor": 11, midden: 13, voor: 18, bijen: 22 };

  var startTijd = performance.now() / 1000;
  bijen.forEach(function (bij) { if (bij.spec.gedrag === "bloemen") { bij.wachtTot = startTijd + 2.2 + Math.random(); bij.rust = 0; } });

  function frame(nu) {
    var t = nu / 1000;
    zachtX += (muisX - zachtX) * 0.05;
    zachtY += (muisY - zachtY) * 0.05;
    for (var naam in diepten) {
      lagen[naam].setAttribute("transform", "translate(" + r(-zachtX * diepten[naam]) + " " + r(-zachtY * diepten[naam] * 0.4) + ")");
    }

    bijen.forEach(function (bij) {
      var x, y, vx;
      var slag = t * D.vleugelslagPerSeconde * Math.PI * 2 + bij.fase;
      var dobber = Math.sin(t * 7 + bij.fase) * 3;
      if (bij.spec.gedrag === "zweven") {
        var u = bij.spec.uitslag;
        x = bij.spec.punt[0] + Math.sin(t * 0.45 + bij.fase) * u[0];
        y = bij.spec.punt[1] + Math.sin(t * 0.9 + bij.fase * 2) * u[1] + dobber;
        vx = Math.cos(t * 0.45 + bij.fase);
      } else {
        if (bij.vliegStart === undefined) {
          x = bij.x; y = bij.y + dobber; vx = 0;
          if (t > bij.wachtTot) nieuwDoel(bij);
        } else {
          var f = Math.min(1, (t - bij.vliegStart) / bij.vliegtijd);
          var e = zachtjes(f);
          var boog = Math.sin(f * Math.PI) * -60;
          x = bij.vanX + (bij.naarX - bij.vanX) * e + Math.sin(f * Math.PI * 3 + bij.fase) * 14 * Math.sin(f * Math.PI);
          y = bij.vanY + (bij.naarY - bij.vanY) * e + boog + dobber;
          vx = bij.naarX - bij.vanX;
          if (f >= 1) {
            x = bij.naarX + Math.sin(t * 2 + bij.fase) * 4;
            vx = 0;
            if (t > bij.vliegStart + bij.vliegtijd + bij.rust) { bij.x = bij.naarX; bij.y = bij.naarY; nieuwDoel(bij); }
          }
        }
      }
      if (vx > 0.15) bij.richting = 1; else if (vx < -0.15) bij.richting = -1;
      var hoek = Math.max(-14, Math.min(14, ((bij.vorigeY !== undefined ? y - bij.vorigeY : 0)) * 6)) * bij.richting;
      bij.vorigeY = y;
      var s1 = 0.15 + 0.85 * Math.abs(Math.sin(slag));
      var s2 = 0.15 + 0.85 * Math.abs(Math.sin(slag + 0.5));
      plaatsBij(bij, x, y, hoek, [s1, s2]);
    });
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
})();
