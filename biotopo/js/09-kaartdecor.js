// Papieren versiering op de kaart, zoals op het startscherm: zon en wolkjes in de hoek en een origami-bij
// die rondzweeft. Alleen versiering: klikt niet mee (pointer-events: none) en verdwijnt op de luchtfoto.
(function () {
  var B = window.NPI_BIJ;
  var NS = "http://www.w3.org/2000/svg";
  var vak = document.querySelector(".kaart-vak");
  var rustig = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  function el(naam, attrs, ouder) {
    var e = document.createElementNS(NS, naam);
    for (var k in attrs) e.setAttribute(k, attrs[k]);
    if (ouder) ouder.appendChild(e);
    return e;
  }

  var svg = el("svg", { "class": "kaart-decor", "aria-hidden": "true" });
  vak.appendChild(svg);
  var hoek = el("g", {}, svg);   // alles rechtsboven; wordt bij elk beeld naar de rechterrand geschoven

  // zon die half achter de rand vandaan komt
  el("circle", { cx: -46, cy: 18, r: 64, fill: "#F7C9A9", "class": "decor-papier" }, hoek);
  // wolkjes (zelfde vorm als op het startscherm)
  [[-250, 46, 0.62, 30], [-120, 92, 0.5, 24]].forEach(function (w) {
    var g = el("g", { "class": "wolk decor-papier", style: "--duur:" + w[3] + "s" }, hoek);
    var s = w[2];
    [[0, 0, 34], [36, -14, 40], [78, 0, 30], [40, 10, 34]].forEach(function (c) {
      el("circle", { cx: w[0] + c[0] * s, cy: w[1] + c[1] * s, r: c[2] * s, fill: "#FBF9F4" }, g);
    });
    el("rect", { x: w[0] - 10 * s, y: w[1], width: 110 * s, height: 30 * s, rx: 14 * s, fill: "#FBF9F4" }, g);
  });

  // ---------- de bij ----------
  var buiten = el("g", {}, svg);
  var spiegel = el("g", {}, el("g", { transform: "scale(0.85)" }, buiten));
  function vleugel(v) {
    var houder = el("g", {}, spiegel);
    var vaag = el("polygon", { points: v.punten, fill: "#FFFFFF", opacity: 0.28 }, houder);
    var g = el("g", {}, houder);
    el("polygon", { points: v.punten, fill: "#FFFFFF", opacity: v.dekking }, g);
    el("polyline", { points: v.vouw, fill: "none", stroke: "#F7C9A9", "stroke-width": 1 }, g);
    return { g: g, vaag: vaag, anker: v.punten.split(" ")[0].split(",").map(Number) };
  }
  var vleugels = [vleugel(B.vleugels[0])];
  B.lijf.forEach(function (f) { el("polygon", { points: f[0], fill: f[1] }, spiegel); });
  B.voelsprieten.forEach(function (d) { el("path", { d: d, fill: "none", stroke: "#1A1A1A", "stroke-width": 1.4, "stroke-linecap": "round" }, spiegel); });
  B.pootjes.forEach(function (p) {
    el("line", { x1: p[0], y1: p[1], x2: p[2], y2: p[3], stroke: "#1A1A1A", "stroke-width": 1.4, "stroke-linecap": "round" }, spiegel);
  });
  vleugels.push(vleugel(B.vleugels[1]));

  function r(n) { return Math.round(n * 10) / 10; }
  var vorigeY = null, kant = -1;
  function plaats(t) {
    var w = vak.clientWidth;
    hoek.setAttribute("transform", "translate(" + w + " 0)");
    // zweeft in een liggende acht rond een punt onder de wolkjes
    var x = w - 190 + Math.sin(t * 0.45) * 80;
    var y = 170 + Math.sin(t * 0.9) * 26 + Math.sin(t * 7) * 3;
    var vx = Math.cos(t * 0.45);
    if (vx > 0.15) kant = 1; else if (vx < -0.15) kant = -1;
    var kanteling = vorigeY === null ? 0 : Math.max(-14, Math.min(14, (y - vorigeY) * 6)) * kant;
    vorigeY = y;
    var slag = t * B.vleugelslagPerSeconde * Math.PI * 2;
    var s = rustig ? [1, 1] : [0.15 + 0.85 * Math.abs(Math.sin(slag)), 0.15 + 0.85 * Math.abs(Math.sin(slag + 0.5))];
    buiten.setAttribute("transform", "translate(" + r(x) + " " + r(y) + ") rotate(" + r(kanteling) + ")");
    spiegel.setAttribute("transform", "scale(" + kant + " 1)");
    vleugels.forEach(function (v, i) {
      var a = v.anker;
      v.g.setAttribute("transform", "translate(" + a[0] + " " + a[1] + ") scale(1 " + r(s[i]) + ") translate(" + -a[0] + " " + -a[1] + ")");
      v.vaag.setAttribute("transform", "translate(" + a[0] + " " + a[1] + ") scale(1 " + r(-s[i] * 0.5 + 0.35) + ") translate(" + -a[0] + " " + -a[1] + ")");
    });
  }

  if (rustig) { plaats(0); window.addEventListener("resize", function () { plaats(0); }); return; }
  (function beeld(nu) {
    if (!vak.classList.contains("op-luchtfoto")) plaats(nu / 1000);
    requestAnimationFrame(beeld);
  })(performance.now());
})();
