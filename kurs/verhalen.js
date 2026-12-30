// Per les een verhaal met alle twaalf woorden van die les. Regel: Deens|Nederlands. Vraag: [vraag, antwoorden (eerste is goed)].
const STORIES = [
{t:"In de trein",s:`Godmorgen! Undskyld, er du Anna?|Goedemorgen! Pardon, ben jij Anna?
Nej, jeg hedder Sofie.|Nee, ik heet Sofie.
Hej Sofie! Jeg hedder Tim.|Hallo Sofie! Ik heet Tim.
Hvad laver du i Danmark?|Wat doe je in Denemarken?
Jeg lærer dansk. Er du dansk?|Ik leer Deens. Ben jij Deens?
Ja, jeg bor i Aarhus.|Ja, ik woon in Aarhus.
Vil du have kaffe? Ja, tak!|Wil je koffie? Ja, graag!
Tak for kaffen. Selv tak.|Bedankt voor de koffie. Graag gedaan.
Nu er det sent. Farvel og godnat!|Nu is het laat. Tot ziens en welterusten!`,q:[["Hoe heet de vrouw?",["Sofie","Anna","Freja"]],["Waarom is Tim in Denemarken?",["Om Deens te leren","Voor een feest","Om te werken"]],["Waar woont de ander?",["In Aarhus","In Kopenhagen","In Utrecht"]]]},
{t:"Zaterdag in het café",s:`Det er lørdag, og Lars er på café.|Het is zaterdag en Lars is in het café.
Han vil gerne spise og drikke noget.|Hij wil graag iets eten en drinken.
Først får han en kaffe med mælk.|Eerst krijgt hij een koffie met melk.
Så spiser han et brød med smør.|Dan eet hij een broodje met boter.
Maden er god, men Lars er stadig sulten.|Het eten is goed, maar Lars heeft nog honger.
Der er mere mad: et æble og en kage.|Er is meer eten: een appel en een gebakje.
Han tager en kage, ikke et æble.|Hij neemt een gebakje, geen appel.
En ven kommer og bestiller en øl og et glas vand.|Een vriend komt en bestelt een biertje en een glas water.
Til sidst kommer regningen. Den er dyr!|Ten slotte komt de rekening. Die is duur!`,q:[["Wat doet Lars in zijn koffie?",["Melk","Suiker","Niets"]],["Wat neemt Lars als toetje?",["Een gebakje","Een appel","Een ijsje"]],["Hoe is de rekening?",["Duur","Goedkoop","Kwijt"]]]},
{t:"Oma telt",s:`Min mormor er firs år gammel.|Mijn oma is tachtig jaar oud.
Min morfar er halvfems.|Mijn opa is negentig.
De har boet i huset i halvtreds år.|Ze wonen al vijftig jaar in het huis.
Mormor har tolv børnebørn, og hun husker alt.|Oma heeft twaalf kleinkinderen en ze onthoudt alles.
Peter er syv, og Ida er otte.|Peter is zeven en Ida is acht.
Min bror er tyve, og jeg er tredive.|Mijn broer is twintig en ik ben dertig.
Min mor er tres, og min onkel er halvfjerds.|Mijn moeder is zestig en mijn oom is zeventig.
Vores nabo er kun fyrre.|Onze buur is pas veertig.
Morfar siger: Jeg vil gerne blive hundrede!|Opa zegt: ik wil graag honderd worden!`,q:[["Hoe oud is oma?",["80","90","60"]],["Hoeveel kleinkinderen heeft ze?",["12","20","7"]],["Hoelang wonen ze in het huis?",["50 jaar","40 jaar","30 jaar"]]]},
{t:"Een nieuw huis",s:`Vi har købt et hus med en have.|We hebben een huis met een tuin gekocht.
Huset er ikke stort, men haven er stor.|Het huis is niet groot, maar de tuin is groot.
Der er et køkken og et værelse til hvert barn.|Er is een keuken en een kamer voor elk kind.
I køkkenet står et bord og en stol. Kun én stol!|In de keuken staan een tafel en een stoel. Maar één stoel!
Mit værelse er lille.|Mijn kamer is klein.
Der er en seng og et vindue.|Er is een bed en een raam.
Vi mangler en dør til badeværelset.|We missen een deur voor de badkamer.
Og hvor er nøglen? Vi har kun en nøgle.|En waar is de sleutel? We hebben maar één sleutel.
Den ligger i haven, siger min søn.|Die ligt in de tuin, zegt mijn zoon.`,q:[["Wat is er groot?",["De tuin","De keuken","De kamer"]],["Wat ontbreekt er?",["Een deur voor de badkamer","Een raam","Een bed"]],["Waar ligt de sleutel?",["In de tuin","Op tafel","In de keuken"]]]},
{t:"Verdwaald",s:`Maria er i en by, hun ikke kender.|Maria is in een stad die ze niet kent.
Hun har en billet til et tog klokken ti.|Ze heeft een kaartje voor een trein om tien uur.
Undskyld, er der langt til stationen?|Pardon, is het ver naar het station?
Nej, gå ligeud og så til højre.|Nee, ga rechtdoor en dan naar rechts.
Efter en bro kommer en gade til venstre.|Na een brug komt links een straat.
Maria ser en bil og en cykel, men ingen bro.|Maria ziet een auto en een fiets, maar geen brug.
En mand siger: Stationen er her!|Een man zegt: het station is hier!
Hun løber, men toget er kørt.|Ze rent, maar de trein is vertrokken.
Der kommer et tog igen klokken elleve.|Er komt om elf uur weer een trein.`,q:[["Wat zoekt Maria?",["Het station","Een hotel","Een fietsenmaker"]],["Hoe laat ging haar trein?",["Om tien uur","Om elf uur","Om negen uur"]],["Wat ziet ze niet?",["Een brug","Een auto","Een fiets"]]]},
{t:"De familiefoto",s:`Her er et billede af min familie.|Hier is een foto van mijn familie.
Jeg har en mor, en far, en søster og en bror.|Ik heb een moeder, een vader, een zus en een broer.
Min søster har en mand, der hedder Bo.|Mijn zus heeft een man die Bo heet.
De har en datter og en søn.|Ze hebben een dochter en een zoon.
Min bror har ikke en kone, men en kæreste.|Mijn broer heeft geen vrouw, maar een vriendin.
Hun venter et barn til sommer.|Ze verwacht komende zomer een kind.
Bag os står en ven af min far.|Achter ons staat een vriend van mijn vader.
Alle er glade på billedet, også hunden.|Iedereen is blij op de foto, ook de hond.
Men mor er ikke glad, for hun kan ikke se godt.|Maar mama is niet blij, want ze kan niet goed zien.`,q:[["Wie heet Bo?",["De man van de zus","De broer","De hond"]],["Wat gebeurt er komende zomer?",["Er komt een kind","Er is een bruiloft","Ze gaan verhuizen"]],["Wie is er niet blij?",["Moeder","De hond","Vader"]]]},
{t:"Een dag van Jonas",s:`Jonas bor i en lille lejlighed.|Jonas woont in een klein appartement.
Han skal arbejde fem dage om ugen.|Hij moet vijf dagen per week werken.
En uge er lang, synes han.|Een week is lang, vindt hij.
Han kan aldrig sove længe.|Hij kan nooit uitslapen.
Om morgenen skal han købe brød og lave kaffe.|'s Ochtends moet hij brood kopen en koffie zetten.
I toget kan han læse eller skrive til sin kæreste.|In de trein kan hij lezen of zijn vriendin schrijven.
Om aftenen vil han altid se fjernsyn.|'s Avonds wil hij altijd televisie kijken.
Søndag er en dag uden arbejde.|Zondag is een dag zonder werk.
Han drømmer om at bo ved havet.|Hij droomt ervan aan zee te wonen.`,q:[["Hoeveel dagen werkt Jonas?",["Vijf","Zes","Vier"]],["Wat doet hij in de trein?",["Lezen of schrijven","Slapen","Televisie kijken"]],["Waar droomt hij van?",["Aan zee wonen","Een groot huis","Een nieuwe baan"]]]},
{t:"De brief",s:`I går var jeg hos min farmor.|Gisteren was ik bij mijn oma.
Hun boede alene og havde en gammel kasse.|Ze woonde alleen en had een oude doos.
I kassen så jeg et brev.|In de doos zag ik een brief.
En soldat skrev det til hende, da hun var ung.|Een soldaat schreef het haar toen ze jong was.
Hvem var han? spurgte jeg.|Wie was hij? vroeg ik.
Han købte blomster til mig hver uge, sagde hun.|Hij kocht elke week bloemen voor me, zei ze.
En dag gik han, og han kom aldrig igen.|Op een dag ging hij weg en hij kwam nooit terug.
Så fik jeg kaffe, og vi spiste kage.|Toen kreeg ik koffie en we aten taart.
Hun smilede hele dagen.|Ze glimlachte de hele dag.`,q:[["Wat lag er in de doos?",["Een brief","Bloemen","Geld"]],["Wie schreef hem?",["Een soldaat","Opa","Een buurman"]],["Hoe was oma die dag?",["Ze glimlachte","Ze huilde","Ze was boos"]]]},
{t:"Een drukke maandag",s:`Mette har fået et arbejde i Odense.|Mette heeft een baan gekregen in Odense.
Hun har et kontor med en stor plante.|Ze heeft een kantoor met een grote plant.
Mandag er altid travl. Hun har også travlt i dag.|Maandag is altijd druk. Ook vandaag heeft ze het druk.
Klokken ni er der et møde med en kollega.|Om negen uur is er een vergadering met een collega.
Han har en vigtig opgave til hende.|Hij heeft een belangrijke taak voor haar.
En opgave tager måske to timer.|Een taak kost misschien twee uur.
Kan du hjælpe mig? spørger hun.|Kun je me helpen? vraagt ze.
Ja, vi laver en aftale. Først en pause!|Ja, we maken een afspraak. Eerst een pauze!
Klokken fire er hun færdig og glad.|Om vier uur is ze klaar en blij.`,q:[["Waar werkt Mette?",["In Odense","In Aarhus","In Billund"]],["Wanneer is de vergadering?",["Om negen uur","Om vier uur","Om twee uur"]],["Wat doen ze eerst?",["Pauze houden","De taak maken","Naar huis gaan"]]]},
{t:"Deens weer",s:`Om morgenen er der sol.|'s Ochtends is er zon.
Klokken ti kommer der regn.|Om tien uur komt er regen.
Klokken tolv er der sne!|Om twaalf uur is er sneeuw!
Sådan er dansk vejr, siger naboen.|Zo is Deens weer, zegt de buur.
Min næse er kold, og jeg er træt, så jeg går ind.|Mijn neus is koud en ik ben moe, dus ik ga naar binnen.
Stuen er varm og hyggelig.|De woonkamer is warm en gezellig.
Der er en dejlig suppe på bordet.|Er staat een heerlijke soep op tafel.
Man kan tænke og tro meget om vejret.|Je kunt veel denken en geloven over het weer.
Nogle vil synes, det er for koldt. Jeg synes, det er dansk.|Sommigen zullen het te koud vinden. Ik vind het Deens.`,q:[["Wat komt er om tien uur?",["Regen","Zon","Sneeuw"]],["Wat staat er op tafel?",["Soep","Taart","Koffie"]],["Hoe is de woonkamer?",["Warm en gezellig","Koud","Donker"]]]},
{t:"De verkeerde maat",s:`Emil skal købe tøj til en fest.|Emil moet kleding kopen voor een feest.
Han finder en butik med et tilbud.|Hij vindt een winkel met een aanbieding.
Der er en jakke og en trøje.|Er zijn een jas en een trui.
Jakken er dyr, men trøjen er billig.|De jas is duur, maar de trui is goedkoop.
Han vil prøve en størrelse medium.|Hij wil een maat medium passen.
Den er for lille, men han vil betale.|Hij is te klein, maar hij wil betalen.
Han køber også sko og får en pose.|Hij koopt ook schoenen en krijgt een tasje.
Hjemme griner hans kone.|Thuis lacht zijn vrouw.
Trøjen passer perfekt til vores søn!|De trui past onze zoon perfect!`,q:[["Waarvoor zoekt Emil kleding?",["Een feest","Zijn werk","Een reis"]],["Wat was goedkoop?",["De trui","De jas","De schoenen"]],["Wie past de trui?",["De zoon","Emil","Zijn vrouw"]]]},
{t:"Peter is ziek",s:`Peter er syg i dag.|Peter is vandaag ziek.
Et hoved kan gøre meget ondt, siger han.|Een hoofd kan veel pijn doen, zegt hij.
Han har feber og ondt i en tand.|Hij heeft koorts en pijn aan een tand.
En mave, en ryg, en hånd og en fod gør også ondt.|Een buik, een rug, een hand en een voet doen ook pijn.
Han har brug for hjælp.|Hij heeft hulp nodig.
Hans kone ringer til en læge.|Zijn vrouw belt een dokter.
Lægen siger: Find et apotek og køb te.|De dokter zegt: zoek een apotheek en koop thee.
Te? spørger Peter.|Thee? vraagt Peter.
Ja, i morgen er du rask igen!|Ja, morgen ben je weer beter!`,q:[["Wie belt de dokter?",["Zijn vrouw","Peter","De buur"]],["Wat moet hij kopen?",["Thee","Pillen","Pleisters"]],["Wanneer is hij weer beter?",["Morgen","Volgende week","Vanavond"]]]},
{t:"Naar Bornholm",s:`Vi har ferie og vil rejse til en ø.|We hebben vakantie en willen naar een eiland reizen.
En ferie på Bornholm er dejlig.|Een vakantie op Bornholm is heerlijk.
Man kan tage et fly fra en lufthavn eller en færge.|Je kunt een vliegtuig nemen vanaf een luchthaven, of een veerboot.
Vi tager færgen og pakker en kuffert.|We nemen de veerboot en pakken een koffer in.
Skal man have et pas? Ja, tag det med.|Heb je een paspoort nodig? Ja, neem het mee.
Vi køber et kort over øen.|We kopen een kaart van het eiland.
Vi finder et hotel ved en strand.|We vinden een hotel bij een strand.
Der er kun et værelse ledigt.|Er is maar één kamer vrij.
Stolen ved vinduet er også ledig. Perfekt!|De stoel bij het raam is ook vrij. Perfect!`,q:[["Hoe reizen ze?",["Met de veerboot","Met het vliegtuig","Met de trein"]],["Wat kopen ze?",["Een kaart","Een koffer","Een paspoort"]],["Waar is het hotel?",["Bij een strand","In een bos","Bij de luchthaven"]]]},
{t:"Vrijdagavond",s:`Fredag aften har vi fritid.|Vrijdagavond hebben we vrije tijd.
Ida vil spille musik og danse.|Ida wil muziek spelen en dansen.
Bo synes, det er kedeligt at danse.|Bo vindt dansen saai.
Han vil hellere løbe eller svømme.|Hij wil liever hardlopen of zwemmen.
Skal vi finde en biograf? spørger jeg.|Zullen we een bioscoop zoeken? vraag ik.
Vi ser en film om en mand, der ikke kan synge.|We kijken een film over een man die niet kan zingen.
Han skriver en sang, og alle griner.|Hij schrijft een lied en iedereen lacht.
Filmen er slet ikke kedelig. Den er sjov!|De film is helemaal niet saai. Hij is grappig!
Bagefter synger Bo hele vejen hjem.|Daarna zingt Bo de hele weg naar huis.`,q:[["Wat wil Ida doen?",["Dansen","Zwemmen","Slapen"]],["Waar gaat de film over?",["Een man die niet kan zingen","Een voetballer","Een hond"]],["Wat doet Bo na de film?",["Zingen","Hardlopen","Klagen"]]]},
{t:"Een jaar op het eiland",s:`Et år på øen har fire årstider.|Een jaar op het eiland heeft vier seizoenen.
Om vinteren er her stille. En vinter føles lang.|In de winter is het hier stil. Een winter voelt lang.
Hver vinter tænker jeg: snart er det forår.|Elke winter denk ik: binnenkort is het lente.
Så kommer sommer og alle turisterne.|Dan komen de zomer en alle toeristen.
Senere kommer efterår med regn og vind.|Later komt de herfst met regen en wind.
I dag er den sidste dag i maj.|Vandaag is de laatste dag van mei.
I aften spiser vi ude, og i morgen svømmer vi.|Vanavond eten we buiten en morgen zwemmen we.
Næste uge kommer min søster.|Volgende week komt mijn zus.
Hun bliver her en måned.|Ze blijft hier een maand.`,q:[["Welke maand is het?",["Mei","Juni","September"]],["Wat doen ze vanavond?",["Buiten eten","Zwemmen","Thuis slapen"]],["Hoelang blijft de zus?",["Een maand","Een week","Een jaar"]]]},
{t:"Het verkeerde nummer",s:`Min chef vil sende en mail med en adresse.|Mijn baas wil een mail met een adres sturen.
Jeg skal vente på en besked.|Ik moet op een bericht wachten.
Så begynder en telefon at ringe.|Dan begint een telefoon te bellen.
Jeg vil svare, men jeg kender ikke nummeret.|Ik wil opnemen, maar ik ken het nummer niet.
Det er et nummer fra Norge.|Het is een nummer uit Noorwegen.
En dame begynder at tale meget hurtigt.|Een mevrouw begint heel snel te praten.
Hun er hurtig, og jeg er langsom.|Zij is snel en ik ben langzaam.
Kan du tale lidt langsommere? spørger jeg.|Kun je iets langzamer praten? vraag ik.
Undskyld, siger hun. Forkert nummer!|Sorry, zegt ze. Verkeerd nummer!`,q:[["Waarop wacht de verteller?",["Een bericht","Een pakje","Een collega"]],["Waar komt het nummer vandaan?",["Noorwegen","Zweden","Nederland"]],["Waarom belde de vrouw?",["Ze had het verkeerde nummer","Ze zocht werk","Ze wilde een adres"]]]},
{t:"De hond en de vogel",s:`Vi bor ved en skov og en sø.|We wonen bij een bos en een meer.
Der er ikke langt til havet.|Het is niet ver naar de zee.
Vi har en hund, og naboen har en kat.|We hebben een hond en de buur heeft een kat.
En morgen er himlen helt blå.|Op een ochtend is de hemel helemaal blauw.
Hunden ser en fugl i et træ.|De hond ziet een vogel in een boom.
Fuglen er smuk og grøn.|De vogel is mooi en groen.
Katten ser også fuglen, men sover videre.|De kat ziet de vogel ook, maar slaapt verder.
Fuglen tager en blomst og flyver væk.|De vogel pakt een bloem en vliegt weg.
Hunden venter stadig under træet.|De hond wacht nog steeds onder de boom.`,q:[["Welke kleur heeft de vogel?",["Groen","Blauw","Rood"]],["Wat doet de kat?",["Verder slapen","In de boom klimmen","Blaffen"]],["Wat neemt de vogel mee?",["Een bloem","Een vis","Brood"]]]},
{t:"De eerste schooldag",s:`Det er Lises første dag i skolen.|Het is Lises eerste schooldag.
Hun er bange og nervøs.|Ze is bang en zenuwachtig.
Hendes far er rolig, men også lidt ked af det.|Haar vader is rustig, maar ook een beetje verdrietig.
Det er normalt at føle sig ensom, siger han.|Het is normaal om je eenzaam te voelen, zegt hij.
En sød dreng siger hej til hende.|Een lieve jongen zegt hallo tegen haar.
Lise bliver overrasket og smiler.|Lise is verrast en glimlacht.
Om aftenen er hun ikke sur mere.|'s Avonds is ze niet boos meer.
Jeg tror, jeg er forelsket, siger hun.|Ik denk dat ik verliefd ben, zegt ze.
Far er stolt. Jeg vil håbe, det går godt!|Papa is trots. Ik hoop maar dat het goed gaat!`,q:[["Hoe voelt Lise zich eerst?",["Bang en zenuwachtig","Trots","Boos"]],["Wie zegt hallo?",["Een lieve jongen","De juf","Haar broer"]],["Hoe is papa aan het eind?",["Trots","Boos","Ziek"]]]},
{t:"Een oud gebouw",s:`I vores gade står en gammel bygning.|In onze straat staat een oud gebouw.
En væg er våd, og et tag er gammelt.|Een muur is nat en een dak is oud.
Den bruger for meget strøm og varme.|Het gebruikt te veel stroom en warmte.
Kommunen vil ikke bygge nyt, men renovere.|De gemeente wil niet nieuw bouwen, maar renoveren.
Vi vil spare energi, siger arkitekten.|We willen energie besparen, zegt de architect.
Det er godt for økonomien og for vores klima.|Dat is goed voor de economie en voor ons klimaat.
Skal vi have en vindmølle på taget?|Moeten we een windmolen op het dak hebben?
Nej, men solceller. Det er mere bæredygtigt.|Nee, maar zonnepanelen. Dat is duurzamer.
En bæredygtig bygning kan stå i hundrede år.|Een duurzaam gebouw kan honderd jaar staan.`,q:[["Wat wil de gemeente?",["Renoveren","Slopen","Verkopen"]],["Wat komt er op het dak?",["Zonnepanelen","Een windmolen","Een tuin"]],["Wat is er nat?",["Een muur","De straat","De vloer"]]]},
{t:"Het licht in het bos",s:`Min onkel elsker at fortælle en historie.|Mijn oom vertelt graag een verhaal.
Da han var ung, gik han i skoven om natten.|Toen hij jong was, liep hij 's nachts in het bos.
Først hørte han en lyd, derefter så han et lys.|Eerst hoorde hij een geluid, daarna zag hij een licht.
Han var bange, men han gik videre, selvom det var mørkt.|Hij was bang, maar hij liep door, hoewel het donker was.
Pludselig stod der en mand foran ham.|Plotseling stond er een man voor hem.
Hvis du er sulten, så kom med, sagde manden.|Als je honger hebt, kom dan mee, zei de man.
Når min onkel fortæller, siger han aldrig slutningen først.|Als mijn oom vertelt, verklapt hij nooit eerst het einde.
Alle griner, fordi manden var hans egen far.|Iedereen lacht, omdat de man zijn eigen vader was.
Til sidst spiste de pandekager klokken tre om natten.|Ten slotte aten ze om drie uur 's nachts pannenkoeken.`,q:[["Waar liep de oom?",["In het bos","Op het strand","In de stad"]],["Wie was de man?",["Zijn eigen vader","Een dief","Een buurman"]],["Wat aten ze?",["Pannenkoeken","Soep","Brood"]]]}
].map(x=>({...x,s:x.s.split('\n').map(l=>l.split('|'))}));
