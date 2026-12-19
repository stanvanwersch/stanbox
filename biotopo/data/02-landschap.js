// Opbouw van het openingsbeeld: kleuren, bloemlagen, gebouwen en bijen.
// Coördinaten in het viewBox van 1600 bij 760; de onderrand ligt op y = 760.
window.NPI_LANDSCHAP = {
  kleuren: {
    lucht: "#FBE3D2",       // perzik-licht
    zon: "#F7C9A9",         // perzik
    wolk: "#FBF9F4",        // room uit CKI Studio
    heuvel: "#FBF9F4",
    heuvelSchaduw: "#F3EADF",
    stengel: "#2F5E54",     // donkergroen uit CKI Studio
    blad: "#448072",        // groen uit CKI Studio
    bladLicht: "#6E9D90",
    hart: "#1A1A1A",
    raam: "#1A1A1A",
    raamLicht: "#E5603F"
  },

  // Bloembladkleuren per laag: [voorkant, achterkant van het blad]
  lagen: [
    { naam: "achter", aantal: 46, hoogte: [140, 250], maat: [9, 15],  dikte: 2,   diepte: 4,
      bladen: [["#F7C9A9", "#EDB592"], ["#8FB3A8", "#6E9D90"], ["#F7C9A9", "#EDB592"]] },
    { naam: "midden", aantal: 24, hoogte: [110, 250], maat: [16, 26], dikte: 3,   diepte: 9,
      bladen: [["#E5603F", "#C9452A"], ["#F7C9A9", "#E5A27E"], ["#448072", "#2F5E54"], ["#E5603F", "#C9452A"]] },
    { naam: "voor",   aantal: 9,  hoogte: [150, 300], maat: [26, 40], dikte: 4.5, diepte: 16,
      bladen: [["#C9452A", "#9E3620"], ["#E5603F", "#C9452A"], ["#448072", "#2F5E54"]] }
  ],

  // Links staat de tekst: daar blijven de bloemen lager (fractie van de hoogte)
  tekstvlak: { totX: 900, factor: 0.62 },

  // De grote bloem rechts, zoals de blikvanger in het voorbeeld
  blikvanger: { x: 1330, hoogte: 440, maat: 66, bladen: ["#E5603F", "#C9452A"] },

  // Papieren gebouwen; basis op y = 730, achter de voorste heuvel
  gebouwen: [
    { soort: "huizen",  x: 150,  breedte: 220, hoogte: 95,  gevel: "#FBF9F4", zijkant: "#F3EADF" },
    { soort: "school",  x: 520,  breedte: 230, hoogte: 120, gevel: "#F7C9A9", zijkant: "#EDB592", groendak: true },
    { soort: "kantoor", x: 860,  breedte: 150, hoogte: 250, gevel: "#FBF9F4", zijkant: "#F3EADF", groendak: true, gevelgroen: "rechts" },
    { soort: "toren",   x: 1080, breedte: 105, hoogte: 340, gevel: "#F7C9A9", zijkant: "#EDB592", balkons: true },
    { soort: "kantoor", x: 1440, breedte: 140, hoogte: 190, gevel: "#FBF9F4", zijkant: "#F3EADF", gevelgroen: "links", groendak: true }
  ],

  // Origami-bijen. "bloemen": vliegt van bloem naar bloem; anders zweeft hij rond een punt.
  bijen: [
    { gedrag: "bloemen", maat: 1.6, start: [1240, 280] },
    { gedrag: "bloemen", maat: 1.3,  start: [700, 420] },
    { gedrag: "zweven",  maat: 1.05, punt: [1150, 210], uitslag: [70, 30] },
    { gedrag: "zweven",  maat: 0.8,  punt: [1500, 330], uitslag: [50, 40] }
  ],
  vleugelslagPerSeconde: 22
};
