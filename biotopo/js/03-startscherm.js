// Startscherm: de lijst met bronnen onder "Hoe werkt het".
(function () {
  var lijst = document.getElementById("bronnen");
  if (!lijst) return;
  function teken() {
    lijst.innerHTML = window.NPI_METHODE.bronnen.map(function (b) {
      return "<li><a href=\"" + b.url + "\" target=\"_blank\" rel=\"noopener\">" + b.naam + "</a><span>" + NPI_L(b.wat) + "</span></li>";
    }).join("");
  }
  document.addEventListener("npi-taal", teken);
  teken();
})();

// De origami-bij als icoon in de knop "Bekijk de kaart" (vorm uit data/06-bij.js); vleugels klapperen bij hover.
(function () {
  var knop = document.querySelector(".held-knop");
  var B = window.NPI_BIJ;
  if (!knop || !B) return;
  var vleugel = function (v) {
    return '<polygon class="knop-vleugel" style="transform-origin:' + v.punten.split(" ")[0].replace(",", "px ") + 'px" points="' + v.punten + '" fill="#FFFFFF" opacity="' + v.dekking + '"/>';
  };
  var span = knop.querySelector(".knop-icoon");
  if (!span) return;
  span.innerHTML = '<svg viewBox="-40 -56 92 74" class="knop-bij">' + vleugel(B.vleugels[0]) +
    B.lijf.map(function (f) { return '<polygon points="' + f[0] + '" fill="' + f[1] + '"/>'; }).join("") +
    vleugel(B.vleugels[1]) + "</svg>";
})();
