// Taalwissel NL/EN. De keuze blijft bewaard in localStorage.
// window.NPI_T(sleutel) geeft een tekst in de huidige taal; window.NPI_TAAL() de taal zelf.
// Bij een wissel volgt het event "npi-taal", zodat kaart en paneel opnieuw tekenen.
(function () {
  var teksten = window.NPI_TEKSTEN;
  var knop = document.getElementById("taalknop");
  var taal = "nl";
  try { taal = localStorage.getItem("npi-taal") || "nl"; } catch (e) {}
  // ?taal=en of ?taal=nl in de link gaat voor (bijvoorbeeld vanaf het Engelstalige stanbox.nl) en wordt onthouden
  var uitLink = (location.search.match(/[?&]taal=(nl|en)\b/) || [])[1];
  if (uitLink) { taal = uitLink; try { localStorage.setItem("npi-taal", taal); } catch (e) {} }
  if (!teksten[taal]) taal = "nl";

  window.NPI_TAAL = function () { return taal; };
  window.NPI_T = function (sleutel) {
    var t = teksten[taal][sleutel];
    return t === undefined ? sleutel : t;
  };
  // Tekst uit een object { nl: ..., en: ... }
  window.NPI_L = function (obj) { return obj ? (obj[taal] || obj.nl) : ""; };

  function zetTaal(nieuw) {
    taal = nieuw;
    var t = teksten[taal];
    document.documentElement.lang = taal;
    document.querySelectorAll("[data-tekst]").forEach(function (el) {
      var sleutel = el.getAttribute("data-tekst");
      if (t[sleutel] !== undefined) el.textContent = t[sleutel];
    });
    document.querySelectorAll("[data-tekst-title]").forEach(function (el) {
      el.title = t[el.getAttribute("data-tekst-title")] || "";
    });
    document.querySelectorAll("[data-tekst-placeholder]").forEach(function (el) {
      el.placeholder = t[el.getAttribute("data-tekst-placeholder")] || "";
      el.setAttribute("aria-label", el.placeholder);
    });
    knop.querySelector(".taal-naam").textContent = t.taalknop;   // de andere taal, voluit
    knop.setAttribute("aria-label", t.taalknopLabel);
    var logo = document.querySelector(".logo");
    logo.setAttribute("aria-label", t[logo.getAttribute("data-label") || "logoLabel"]);
    document.title = t.naam;
    try { localStorage.setItem("npi-taal", taal); } catch (e) {}
    document.dispatchEvent(new CustomEvent("npi-taal"));
  }

  knop.addEventListener("click", function () { zetTaal(taal === "nl" ? "en" : "nl"); });
  zetTaal(taal);
})();
