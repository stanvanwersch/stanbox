// Methode van de indicatieve biodiversiteitsscore. Net als FCAB in twee stappen:
// 1 de omgeving (buurt, wijk, gemeente) uit open data, 2 het perceel zelf met een korte vragenlijst.
// Alle getallen hier zijn aannames voor een indicatieve score en kunnen worden aangepast.
window.NPI_METHODE = {
  // Score per indicator: 0 bij "slecht", 100 bij "doel", lineair daartussen
  omgeving: [
    { id: "bkb", gewicht: 25, slecht: 3, doel: 30, eenheid: "%", veranderbaar: true,
      naam: { nl: "Boomkroonbedekking", en: "Tree canopy cover" },
      uitleg: { nl: "Deel van het land onder boomkronen. Doel 30 %, uit de 3-30-300-regel.", en: "Share of land under tree canopy. Target 30 %, from the 3-30-300 rule." } },
    { id: "groen", gewicht: 20, slecht: 5, doel: 40, eenheid: "%", veranderbaar: true,
      naam: { nl: "Groen", en: "Green space" },
      uitleg: { nl: "Deel van het land met gras, struiken of bomen.", en: "Share of land covered by grass, shrubs or trees." } },
    { id: "struik", gewicht: 10, slecht: 0.5, doel: 6, eenheid: "%", veranderbaar: true,
      naam: { nl: "Struiken", en: "Shrubs" },
      uitleg: { nl: "Struiken geven beschutting en voedsel: een maat voor gelaagd groen.", en: "Shrubs offer shelter and food: a measure of layered green." } },
    { id: "tuin", gewicht: 10, slecht: 5, doel: 30, eenheid: "%", veranderbaar: true,
      naam: { nl: "Groen in tuinen en op erven", en: "Green in gardens and yards" },
      uitleg: { nl: "Deel van de particuliere grond dat groen is. Hier kunnen eigenaren zelf iets doen.", en: "Share of private land that is green. This is where owners can act themselves." } },
    { id: "verhard", gewicht: 15, slecht: 50, doel: 15, eenheid: "%", veranderbaar: true,
      naam: { nl: "Verharding", en: "Paved surface" },
      uitleg: { nl: "Deel van het land dat verhard is. Minder is beter.", en: "Share of land that is paved. Less is better." } },
    { id: "water", gewicht: 10, slecht: 0, doel: 8, eenheid: "%", veranderbaar: false,
      naam: { nl: "Open water", en: "Open water" },
      uitleg: { nl: "Sloten, vijvers en grachten: leefgebied voor andere soorten.", en: "Ditches, ponds and canals: habitat for other species." } },
    { id: "n2k", gewicht: 10, slecht: 10, doel: 1, eenheid: "km", veranderbaar: false,
      naam: { nl: "Afstand tot Natura 2000", en: "Distance to Natura 2000" },
      uitleg: { nl: "Hoe dichter bij beschermde natuur, hoe meer soorten de buurt kunnen bereiken.", en: "The closer to protected nature, the more species can reach the area." } }
  ],
  // Alleen ter informatie, telt niet mee in de score
  extra: [
    { id: "p30", eenheid: "%", naam: { nl: "Panden met 30 % boomkroon in de buurt", en: "Buildings with 30 % canopy nearby" } },
    { id: "gpi", eenheid: "m²", naam: { nl: "Groen per inwoner", en: "Green per resident" } }
  ],

  klassen: [
    { tot: 20,  kleur: "#C9452A", naam: { nl: "zeer laag", en: "very low" } },
    { tot: 40,  kleur: "#E5603F", naam: { nl: "laag", en: "low" } },
    { tot: 60,  kleur: "#F7C9A9", naam: { nl: "matig", en: "moderate" } },
    { tot: 80,  kleur: "#8FB3A8", naam: { nl: "goed", en: "good" } },
    { tot: 101, kleur: "#448072", naam: { nl: "zeer goed", en: "very good" } }
  ],
  // Potentie = punten die erbij komen als de veranderbare indicatoren hun doel halen
  potentieKlassen: [
    { tot: 10,  kleur: "#FBF9F4", naam: { nl: "klein", en: "small" } },
    { tot: 20,  kleur: "#D6E5DF", naam: { nl: "middel", en: "medium" } },
    { tot: 30,  kleur: "#8FB3A8", naam: { nl: "groot", en: "large" } },
    { tot: 101, kleur: "#2F5E54", naam: { nl: "zeer groot", en: "very large" } }
  ],

  // Stap 2: het perceel. Gebouwscore = omgeving en perceel samen.
  weging: { omgeving: 40, perceel: 60 },
  perceel: [
    { id: "groen", kort: { nl: "tuin", en: "garden" },
      vraag: { nl: "Hoeveel van de onbebouwde grond is onverhard en begroeid?", en: "How much of the unbuilt land is unpaved and planted?" },
      tip: { nl: "Tegels eruit, planten erin: de grootste stap op de meeste percelen.", en: "Remove paving, add plants: the biggest step on most plots." },
      opties: [
        { punten: 0,  label: { nl: "minder dan 10 %", en: "less than 10 %" } },
        { punten: 6,  label: { nl: "10 tot 30 %", en: "10 to 30 %" } },
        { punten: 12, label: { nl: "30 tot 60 %", en: "30 to 60 %" } },
        { punten: 18, label: { nl: "meer dan 60 %", en: "more than 60 %" } }
      ] },
    { id: "bomen", kort: { nl: "bomen", en: "trees" },
      vraag: { nl: "Staan er bomen op het perceel?", en: "Are there trees on the plot?" },
      tip: { nl: "Plant een inheemse boom, zoals een veldesdoorn, zomereik of meidoorn.", en: "Plant a native tree, such as field maple, oak or hawthorn." },
      opties: [
        { punten: 0,  label: { nl: "geen", en: "none" } },
        { punten: 4,  label: { nl: "een kleine boom", en: "one small tree" } },
        { punten: 9,  label: { nl: "een of meer grote bomen", en: "one or more large trees" } },
        { punten: 12, label: { nl: "meerdere, ook inheemse", en: "several, including native" } }
      ] },
    { id: "lagen", kort: { nl: "lagen", en: "layers" },
      vraag: { nl: "Hoeveel lagen heeft de beplanting?", en: "How many layers does the planting have?" },
      tip: { nl: "Combineer kruiden, struiken en bomen: elke laag trekt andere soorten.", en: "Combine herbs, shrubs and trees: each layer attracts different species." },
      opties: [
        { punten: 0, label: { nl: "één laag (bijvoorbeeld alleen gras)", en: "one layer (for example only grass)" } },
        { punten: 4, label: { nl: "twee lagen", en: "two layers" } },
        { punten: 8, label: { nl: "kruiden, struiken en bomen", en: "herbs, shrubs and trees" } }
      ] },
    { id: "planten", kort: { nl: "planten", en: "plants" },
      vraag: { nl: "Zijn de planten inheems en bloeien ze verspreid over het jaar?", en: "Are the plants native and flowering throughout the year?" },
      tip: { nl: "Kies inheemse soorten met bloei van maart tot oktober, voor bijen en vlinders.", en: "Choose native species flowering from March to October, for bees and butterflies." },
      opties: [
        { punten: 0, label: { nl: "nee", en: "no" } },
        { punten: 4, label: { nl: "deels", en: "partly" } },
        { punten: 8, label: { nl: "grotendeels", en: "mostly" } }
      ] },
    { id: "dak", kort: { nl: "dak", en: "roof" },
      vraag: { nl: "Heeft het gebouw een groen dak?", en: "Does the building have a green roof?" },
      tip: { nl: "Een kruidenrijk dak trekt veel meer insecten dan alleen sedum.", en: "A herb-rich roof attracts many more insects than sedum alone." },
      opties: [
        { punten: 0,  label: { nl: "nee", en: "no" } },
        { punten: 4,  label: { nl: "sedumdak", en: "sedum roof" } },
        { punten: 9,  label: { nl: "kruiden- of biodivers dak", en: "herb-rich or biodiverse roof" } },
        { punten: 12, label: { nl: "daktuin met struiken", en: "roof garden with shrubs" } }
      ] },
    { id: "gevel", kort: { nl: "gevel", en: "facade" },
      vraag: { nl: "Is er gevelgroen?", en: "Is there a green facade?" },
      tip: { nl: "Klimplanten zoals klimop of wilde wingerd: nestplek en voedsel voor vogels.", en: "Climbers such as ivy or Virginia creeper: nesting and food for birds." },
      opties: [
        { punten: 0, label: { nl: "nee", en: "no" } },
        { punten: 4, label: { nl: "enkele klimplanten", en: "a few climbers" } },
        { punten: 8, label: { nl: "een groot deel van de gevel", en: "a large part of the facade" } }
      ] },
    { id: "nest", kort: { nl: "nestplekken", en: "nesting" },
      vraag: { nl: "Zijn er nest- en verblijfplaatsen voor dieren?", en: "Are there nesting places for animals?" },
      tip: { nl: "Neststenen voor gierzwaluw en huismus en een vleermuiskast in de gevel.", en: "Nest bricks for swifts and sparrows and a bat box in the facade." },
      opties: [
        { punten: 0,  label: { nl: "geen", en: "none" } },
        { punten: 5,  label: { nl: "voor één soort", en: "for one species" } },
        { punten: 10, label: { nl: "voor meerdere soorten", en: "for several species" } }
      ] },
    { id: "water", kort: { nl: "water", en: "water" },
      vraag: { nl: "Is er water op het perceel?", en: "Is there water on the plot?" },
      tip: { nl: "Een kleine vijver of wadi met een flauwe oever is al genoeg.", en: "A small pond or swale with a gentle bank is enough." },
      opties: [
        { punten: 0, label: { nl: "nee", en: "no" } },
        { punten: 3, label: { nl: "klein (bijvoorbeeld een vijvertje)", en: "small (for example a little pond)" } },
        { punten: 6, label: { nl: "ja, met een natuurlijke oever", en: "yes, with a natural bank" } }
      ] },
    { id: "beheer", kort: { nl: "beheer", en: "management" },
      vraag: { nl: "Wordt het groen natuurvriendelijk beheerd?", en: "Is the green managed in a nature-friendly way?" },
      tip: { nl: "Gefaseerd maaien, geen gif en blad laten liggen.", en: "Phased mowing, no pesticides and leaving leaves." },
      opties: [
        { punten: 0, label: { nl: "nee", en: "no" } },
        { punten: 4, label: { nl: "deels", en: "partly" } },
        { punten: 7, label: { nl: "ja", en: "yes" } }
      ] },
    { id: "grens", kort: { nl: "erfgrens", en: "boundary" },
      vraag: { nl: "Kunnen dieren het perceel in en uit?", en: "Can animals move in and out of the plot?" },
      tip: { nl: "Een haag in plaats van een schutting, of een egelgat onderin.", en: "A hedge instead of a fence, or a hedgehog hole at the bottom." },
      opties: [
        { punten: 0, label: { nl: "nee, dichte schutting of muur", en: "no, closed fence or wall" } },
        { punten: 5, label: { nl: "ja, haag of doorgang", en: "yes, hedge or passage" } }
      ] },
    { id: "licht", kort: { nl: "verlichting", en: "lighting" },
      vraag: { nl: "Is de buitenverlichting diervriendelijk?", en: "Is the outdoor lighting wildlife-friendly?" },
      tip: { nl: "Weinig, warm en naar beneden gericht licht, 's nachts uit.", en: "Little, warm and downward light, off at night." },
      opties: [
        { punten: 0, label: { nl: "nee of onbekend", en: "no or unknown" } },
        { punten: 4, label: { nl: "ja", en: "yes" } }
      ] },
    { id: "glas", kort: { nl: "glas", en: "glass" },
      vraag: { nl: "Zijn grote glasvlakken vogelvriendelijk gemaakt?", en: "Are large glass facades bird-friendly?" },
      tip: { nl: "Markeringen op het glas voorkomen dat vogels ertegenaan vliegen.", en: "Markings on the glass prevent birds from flying into it." },
      opties: [
        { punten: 0, label: { nl: "nee", en: "no" } },
        { punten: 2, label: { nl: "ja, of geen grote glasvlakken", en: "yes, or no large glass areas" } }
      ] }
  ],

  bronnen: [
    { naam: "Klimaateffectatlas (CC BY 4.0)", url: "https://www.klimaateffectatlas.nl/nl/data-opvragen",
      wat: { nl: "boomkroon, groen, struiken, verharding, water en groen in tuinen per buurt", en: "canopy, green, shrubs, paving, water and garden green per neighbourhood" } },
    { naam: "CBS wijk- en buurtindeling 2024 via PDOK", url: "https://www.pdok.nl/",
      wat: { nl: "grenzen van gemeenten, wijken en buurten", en: "boundaries of municipalities, districts and neighbourhoods" } },
    { naam: "Natura 2000 via PDOK (RVO)", url: "https://www.pdok.nl/",
      wat: { nl: "afstand tot beschermde natuur", en: "distance to protected nature" } },
    { naam: "BAG, Kadastrale kaart en Locatieserver via PDOK", url: "https://www.pdok.nl/",
      wat: { nl: "adres, pand en perceel (live opgehaald)", en: "address, building and plot (fetched live)" } },
    { naam: "3D BAG (TU Delft, CC BY 4.0)", url: "https://3dbag.nl/",
      wat: { nl: "dakvorm en hoogte van het pand voor het 3D-perceel (live opgehaald)", en: "roof shape and height of the building for the 3D plot (fetched live)" } }
  ]
};
