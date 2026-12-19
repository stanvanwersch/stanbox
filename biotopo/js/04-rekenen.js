// Rekenregels: indicatorscore, omgevingsscore, potentie, perceelscore en totaal.
// Alle doelen en gewichten staan in data/03-methode.js.
window.NPI_REKEN = (function () {
  var M = window.NPI_METHODE;

  function indicator(ind, v) {
    if (v === null || v === undefined) return null;
    var s = (v - ind.slecht) / (ind.doel - ind.slecht);
    return Math.max(0, Math.min(1, s)) * 100;
  }

  // Score 0-100 en potentie in punten, voor een set indicatoren van een gebied
  function omgeving(i) {
    if (!i) return { score: null, potentie: null };
    var som = 0, gew = 0, winst = 0;
    M.omgeving.forEach(function (ind) {
      var s = indicator(ind, i[ind.id]);
      if (s === null) return;
      som += s * ind.gewicht;
      gew += ind.gewicht;
      if (ind.veranderbaar) winst += (100 - s) * ind.gewicht;
    });
    if (!gew) return { score: null, potentie: null };
    return { score: som / gew, potentie: winst / gew };
  }

  function klasse(waarde, lijst) {
    if (waarde === null || waarde === undefined) return null;
    for (var k = 0; k < lijst.length; k++) if (waarde < lijst[k].tot) return lijst[k];
    return lijst[lijst.length - 1];
  }

  function maxPerceel() {
    return M.perceel.reduce(function (s, v) {
      return s + Math.max.apply(null, v.opties.map(function (o) { return o.punten; }));
    }, 0);
  }

  // antwoorden: { vraagId: optie-index }
  function perceel(antwoorden) {
    var punten = 0, max = maxPerceel();
    var winsten = M.perceel.map(function (v) {
      var top = Math.max.apply(null, v.opties.map(function (o) { return o.punten; }));
      var idx = antwoorden[v.id];
      var nu = idx === undefined || idx === null ? 0 : v.opties[idx].punten;
      punten += nu;
      return { vraag: v, winst: (top - nu) / max * 100 };
    });
    var score = punten / max * 100;
    return {
      score: score,
      potentie: 100 - score,
      maatregelen: winsten.filter(function (w) { return w.winst > 0.01; })
        .sort(function (a, b) { return b.winst - a.winst; })
    };
  }

  function totaal(omgevingScore, perceelScore) {
    var w = M.weging;
    if (omgevingScore === null) return perceelScore;
    return (omgevingScore * w.omgeving + perceelScore * w.perceel) / (w.omgeving + w.perceel);
  }

  // Schatting van de eerste vraag (groen op het perceel) uit het groen in tuinen van de buurt
  function schatGroen(tuin) {
    if (tuin === null || tuin === undefined) return null;
    return tuin < 10 ? 0 : tuin < 30 ? 1 : tuin < 60 ? 2 : 3;
  }

  return { indicator: indicator, omgeving: omgeving, klasse: klasse, perceel: perceel, totaal: totaal, schatGroen: schatGroen };
})();
