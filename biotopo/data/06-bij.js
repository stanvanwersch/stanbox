// Vorm van de origami-bij (startscherm en kaart). Lijf in facetten (licht en schaduw), kijkt naar rechts;
// oorsprong midden op het lijf. Gebruikt door js/02-landschap.js en js/09-kaartdecor.js.
window.NPI_BIJ = {
  lijf: [
    ["28,-9 38,-3 30,1", "#1A1A1A"], ["30,1 38,-3 37,6 27,9", "#3A3A3A"],
    ["8,-12 22,-10 28,-9 30,1 18,0", "#F7C9A9"], ["18,0 30,1 27,9 10,12", "#EDB592"],
    ["-4,-14 8,-12 18,0 -2,0", "#1A1A1A"], ["-2,0 18,0 10,12 -4,13", "#3A3A3A"],
    ["-15,-12 -4,-14 -2,0 -14,0", "#E5603F"], ["-14,0 -2,0 -4,13 -14,11", "#C9452A"],
    ["-25,-7 -15,-12 -14,0 -27,1", "#1A1A1A"], ["-27,1 -14,0 -14,11 -24,8", "#3A3A3A"],
    ["-27,1 -36,3 -24,8", "#1A1A1A"]
  ],
  voelsprieten: ["M32 -6 Q 36 -18 44 -20", "M34 -5 Q 40 -14 48 -13"],
  pootjes: [[2, 12, -2, 20], [12, 11, 10, 19], [20, 8, 22, 16]],
  // achterste en voorste vleugel; het eerste punt is het scharnier
  vleugels: [
    { punten: "10,-11 -8,-44 4,-52 20,-16", vouw: "10,-11 0,-46", dekking: 0.75 },
    { punten: "14,-11 14,-48 30,-46 24,-14", vouw: "14,-11 22,-44", dekking: 0.92 }
  ],
  vleugelslagPerSeconde: 22
};
