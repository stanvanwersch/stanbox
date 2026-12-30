// De verdwenen scheepsbel: tien plaatsen. x,y = plek op de kaart. p = opdrachten [situatie, goede Deense zin, foute zinnen, uitleg].
// s = getuige (Deens|Nederlands), h = zin om te verstaan [nr, andere betekenissen], q = vragen, b = notitie om te bouwen [da,nl], c = aanwijzing.
const VERDACHT=[
 {n:"Mikkel Brandt",r:"Schipper van het museumschip",w:[[6,"Volgens Karen drinkt hij alleen zwarte koffie."],[7,"Heeft dezelfde achternaam als de schipper van De Havfrue."],[8,"Hij vroeg Otto hoe oud de bel was."]]},
 {n:"Astrid Lund",r:"Directeur van het museum",w:[[6,"Drinkt elke dag drie koppen koffie met melk."]],f:"Astrid drinkt elke dag koffie met melk. In Odense hoorde je dat de reiziger daar juist ziek van wordt."},
 {n:"Otto Krog",r:"Antiekhandelaar",w:[[8,"Schrijft met rechts. Wilde de bel kopen, maar was die maandag de hele dag in Aalborg."]],f:"Otto schrijft met rechts. In Roskilde hoorde je dat de reiziger met links schreef."},
 {n:"Signe Dahl",r:"Journalist",w:[[6,"Was dinsdagavond live op tv in Kopenhagen."]],f:"Signe was dinsdagavond op tv in Kopenhagen. De reiziger sliep toen in Ribe."}];
const ZAAK=[
{by:"København",x:352,y:232,t:"De lege haak",wie:"Hanne, nachtwaker",i:"Maandagnacht is de gouden scheepsbel van De Havfrue verdwenen uit het havenmuseum. Jij bent de nieuwe assistent van inspecteur Vera Holm. Hanne had die nacht dienst.",
 p:[["Je belt aan bij Hanne. Hoe begin je?","Goddag, jeg kommer fra politiet.",["Farvel, jeg går til politiet.","Goddag, jeg har stjålet noget."],"Ik kom van de politie."],["Je wilt weten wat ze gezien heeft.","Hvad så du i mandags?",["Hvad ser du på mandag?","Hvem er du om mandagen?"],"I mandags is afgelopen maandag, så is de verleden tijd van ser."]],
 s:`Jeg arbejdede på museet mandag nat.|Ik werkte maandagnacht in het museum.
Klokken ti hørte jeg en lyd.|Om tien uur hoorde ik een geluid.
Jeg løb ned ad trappen.|Ik rende de trap af.
Døren var åben, og klokken var væk.|De deur stond open en de bel was weg.
Udenfor gik en person i en blå jakke.|Buiten liep iemand in een blauwe jas.
Personen havde en stor kuffert.|De persoon had een grote koffer.
Jeg kunne ikke se ansigtet, for det var mørkt.|Ik kon het gezicht niet zien, want het was donker.
Så kørte personen med en taxa til stationen.|Toen ging de persoon met een taxi naar het station.`,h:[5,["De persoon had een blauwe fiets.","De deur was blauw.","De persoon droeg een zwarte jas."]],
 q:[["Hoe laat hoorde Hanne iets?",["Om tien uur","Om twee uur","Om twaalf uur"]],["Waarom zag ze het gezicht niet?",["Het was donker","De persoon droeg een masker","Ze stond te ver weg"]],["Waar ging de persoon heen?",["Naar het station","Naar de haven","Naar het vliegveld"]]],
 b:["Personen havde en stor kuffert.","De persoon had een grote koffer."],c:"De dader droeg een blauwe jas en een grote koffer, en nam een taxi naar het station."},
{by:"Bornholm",id:9,x:420,y:276,t:"Het label",wie:"Svend, klokkenmaker",i:"Aan de lege haak hangt nog een label van een werkplaats in Svaneke, op Bornholm. Svend kent de bel beter dan wie ook.",
 p:[["Je stapt een werkplaats vol klokken binnen. Vraag of die van Svend is.","Er det dit værksted?",["Er det dit køkken?","Er du mit værksted?"],"Værksted is werkplaats."],["Je laat een foto van de bel zien.","Kender du den her klokke?",["Hvad er klokken nu?","Kender du klokken tre?"],"Kende is iets of iemand kennen."]],
 s:`Ja, jeg reparerede klokken sidste sommer.|Ja, ik repareerde de bel vorige zomer.
Den vejer tolv kilo.|Hij weegt twaalf kilo.
Indeni står der: Kom godt hjem.|Binnenin staat: kom goed thuis.
I sidste uge ringede telefonen.|Vorige week ging de telefoon.
En person ville vide, hvordan man flytter en klokke.|Iemand wilde weten hoe je een bel verplaatst.
Jeg sagde: Pak den ind i et tæppe.|Ik zei: wikkel hem in een deken.
Stemmen lød venlig, men lidt nervøs.|De stem klonk vriendelijk, maar een beetje nerveus.
Jeg hørte måger i baggrunden.|Ik hoorde meeuwen op de achtergrond.`,h:[5,["Iemand wilde een klok kopen.","Iemand vroeg hoe laat het was.","Iemand wilde weten hoe oud de bel is."]],
 q:[["Hoe zwaar is de bel?",["Twaalf kilo","Twee kilo","Twintig kilo"]],["Wat raadde Svend aan?",["Een deken eromheen","Een houten kist","Een grote auto"]],["Wat hoorde hij op de achtergrond?",["Meeuwen","Muziek","Een trein"]]],
 b:["Den vejer tolv kilo.","Hij weegt twaalf kilo."],c:"De dader belde vooraf op om de bel veilig te kunnen vervoeren. Op de achtergrond klonken meeuwen. In de bel staat: kom goed thuis."},
{by:"Møn",id:8,x:362,y:296,t:"Een stukje krijt",wie:"Lone, havenmeester",i:"Op de vloer van het museum ligt een brokje wit krijt met een schelpje erin. Zulk krijt komt van de kliffen van Møn. Lone is havenmeester in Klintholm Havn, vlak bij die kliffen.",
 p:[["Je vaart de haven in. Vraag waar de krijtrotsen zijn.","Undskyld, hvor ligger Møns Klint?",["Undskyld, hvad koster Møns Klint?","Undskyld, hvem er Møns Klint?"],"Bij plaatsen gebruik je ligger: waar ligt het?"],["Je laat Lone het stukje krijt zien.","Har du set det her før?",["Har du spist det her før?","Skal du se mig i morgen?"],"Het voltooid deelwoord van se is set."]],
 s:`Ja, det er kridt fra klinten.|Ja, dat is krijt van het klif.
I søndags gik en person alene på stranden.|Zondag liep iemand alleen op het strand.
Personen havde en blå jakke på.|De persoon had een blauwe jas aan.
Jeg spurgte: Er du på ferie?|Ik vroeg: ben je op vakantie?
Nej, jeg skal hente noget i København.|Nee, ik moet iets ophalen in Kopenhagen.
Så samlede personen et stykke kridt op.|Toen raapte de persoon een stukje krijt op.
Det var en gave til en gammel dame.|Het was een cadeau voor een oude dame.
Om aftenen var himlen fuld af stjerner.|'s Avonds stond de hemel vol sterren.
Næste morgen var personen rejst.|De volgende ochtend was de persoon vertrokken.`,h:[5,["Nee, ik woon al jaren in Kopenhagen.","Nee, ik heb niets gekocht in Kopenhagen.","Nee, ik ga nooit naar Kopenhagen."]],
 q:[["Wanneer was de persoon op het strand?",["Zondag","Maandag","Dinsdag"]],["Voor wie was het krijt?",["Een oude dame","Een klein kind","Het museum"]],["Hoe was de hemel 's avonds?",["Vol sterren","Vol wolken","Vol vogels"]]],
 b:["Det var en gave til en gammel dame.","Het was een cadeau voor een oude dame."],c:"De dader was zondag op Møn, moest iets ophalen in Kopenhagen en zocht een cadeau voor een oude dame."},
{by:"Roskilde",x:304,y:244,t:"Het kaartje",wie:"Bent, loketmedewerker",i:"Op de taxibon staat het station van Roskilde. Bent verkocht daar maandagavond laat nog één kaartje.",
 p:[["Je wilt Bent beleefd iets vragen.","Undskyld, må jeg stille dig et spørgsmål?",["Undskyld, jeg vil gerne have en billet.","Tak, det var hyggeligt."],"Een vraag stellen is stille et spørgsmål."],["Hij praat te snel. Wat zeg je?","Kan du tale lidt langsommere?",["Kan du tale lidt hurtigere?","Kan du køre lidt langsommere?"],"Langzamer praten: tale langsommere."]],
 s:`Ja, jeg husker rejsen til Odense.|Ja, ik herinner me de reis naar Odense.
Det var den sidste billet den aften.|Het was het laatste kaartje die avond.
Kunden betalte kontant.|De klant betaalde contant.
Jeg bad om et navn til kvitteringen.|Ik vroeg om een naam voor de bon.
Kunden skrev Hansen med venstre hånd.|De klant schreef Hansen met de linkerhand.
Det lagde jeg mærke til, for min datter gør det samme.|Dat viel me op, want mijn dochter doet hetzelfde.
Kufferten var meget tung.|De koffer was heel zwaar.
Den lavede en mærkelig lyd, som en klokke.|Hij maakte een vreemd geluid, als een bel.`,h:[5,["De klant schreef met rode pen.","De klant had pijn aan de linkerhand.","De klant heette Hansen Venstre."]],
 q:[["Waar ging het kaartje naartoe?",["Odense","Aarhus","Ribe"]],["Hoe betaalde de klant?",["Contant","Met een kaart","Met een telefoon"]],["Wat viel er op aan de koffer?",["Hij klonk als een bel","Hij was heel licht","Hij was open"]]],
 b:["Kunden skrev med venstre hånd.","De klant schreef met de linkerhand."],c:"De dader is linkshandig en reist onder de naam Hansen."},
{by:"Odense",x:246,y:252,t:"Koffie zonder",wie:"Freja, serveerster",i:"In Odense vind je een bon van een café, met de naam Hansen erop. Freja bracht dinsdagochtend de bestelling.",
 p:[["Je komt het café binnen en zoekt Freja.","Hej, er det dig, der hedder Freja?",["Hej, er det mig, der hedder Freja?","Hej, hvor er regningen?"],"Dig is jou, mig is mij."],["Je laat de bon zien. Vraag of ze de gast nog kent.","Kan du huske den her gæst?",["Kan du glemme den her gæst?","Vil du være gæst her?"],"Huske is zich herinneren."]],
 s:`Ja, gæsten sad ved vinduet.|Ja, de gast zat bij het raam.
Jeg kom med en kaffe med mælk.|Ik kwam met een koffie met melk.
Men gæsten sagde: Nej tak, jeg bliver syg af mælk.|Maar de gast zei: nee, dank je, ik word ziek van melk.
Så fik gæsten en sort kaffe i stedet for.|Toen kreeg de gast in plaats daarvan een zwarte koffie.
Gæsten så træt og ked ud af det.|De gast zag er moe en verdrietig uit.
Der lå et gammelt billede på bordet.|Er lag een oude foto op tafel.
På billedet var der et skib.|Op de foto stond een schip.
Bagefter spurgte gæsten om bussen til Ribe.|Daarna vroeg de gast naar de bus naar Ribe.`,h:[3,["Ik drink altijd melk als ik ziek ben.","De melk is op.","De melk is te koud."]],
 q:[["Wat kreeg de gast uiteindelijk?",["Zwarte koffie","Thee","Koffie met melk"]],["Wat stond er op de foto?",["Een schip","Een familie","Een kerk"]],["Hoe zag de gast eruit?",["Moe en verdrietig","Boos","Vrolijk"]]],
 b:["Gæsten bliver syg af mælk.","De gast wordt ziek van melk."],c:"De dader kan niet tegen melk en heeft een oude foto van een schip bij zich."},
{by:"Ribe",x:136,y:262,t:"Kamer zeven",wie:"Poul, hoteleigenaar",i:"Ribe is de oudste stad van Denemarken. In een klein hotel staat Hansen in het gastenboek, op dinsdagnacht.",
 p:[["Poul denkt dat je een kamer wilt. Leg het uit.","Jeg skal ikke bo her, jeg leder efter en person.",["Jeg skal bo her med en person.","Jeg leder efter et værelse med bad."],"Zoeken naar is lede efter."],["Vraag of je kamer zeven mag zien.","Må jeg se værelse syv?",["Skal jeg sove i værelse syv?","Har du syv værelser?"],"Mag ik is må jeg."]],
 s:`Gæsten kom tirsdag aften klokken otte.|De gast kwam dinsdagavond om acht uur.
Gæsten ville kun blive én nat.|De gast wilde maar één nacht blijven.
Det var en stille og venlig person.|Het was een stil en vriendelijk persoon.
Om natten talte gæsten i telefon.|'s Nachts praatte de gast aan de telefoon.
Jeg hørte ordene: Den skal hjem til Skagen.|Ik hoorde de woorden: hij moet naar huis, naar Skagen.
Det forstod jeg ikke.|Dat begreep ik niet.
Næste morgen var værelset tomt, men der lå en seddel.|De volgende ochtend was de kamer leeg, maar er lag een briefje.
Der stod: Aarhus, onsdag, spørg Karen.|Er stond: Aarhus, woensdag, vraag Karen.`,h:[5,["Ik ga nooit meer naar Skagen.","Het huis in Skagen is verkocht.","De trein naar Skagen is te laat."]],
 q:[["Wanneer sliep Hansen in Ribe?",["Dinsdagnacht","Maandagnacht","Woensdagnacht"]],["Hoeveel nachten bleef de gast?",["Eén","Twee","Zeven"]],["Wat stond er op het briefje?",["Aarhus, woensdag, vraag Karen","Skagen, dinsdag, bel Poul","Aarhus, vrijdag, koop een kaartje"]]],
 b:["Gæsten talte i telefon om natten.","De gast praatte 's nachts aan de telefoon."],c:"De dader sliep dinsdagnacht in Ribe en zei: hij moet naar huis, naar Skagen."},
{by:"Aarhus",x:208,y:168,t:"Vier namen",wie:"Karen, oud-collega",i:"Karen werkte twintig jaar in het havenmuseum. Vera Holm heeft vier verdachten, en Karen kent ze allemaal.",
 p:[["Karen vraagt: Vil du have en kop te? Je wilt graag.","Ja tak, meget gerne.",["Nej tak, meget gerne.","Selv tak, det var så lidt."],"Ja graag is ja tak."],["Vraag wie er een sleutel had.","Hvem havde en nøgle til museet?",["Hvor er nøglen til dit hus?","Hvem er museets nøgle?"],"Wie had: hvem havde."]],
 s:`Fire personer havde en nøgle.|Vier mensen hadden een sleutel.
Astrid elsker mælk i kaffen, tre kopper om dagen.|Astrid is dol op melk in de koffie, drie koppen per dag.
Mikkel drikker kun sort kaffe.|Mikkel drinkt alleen zwarte koffie.
Signe var i fjernsynet tirsdag aften.|Signe was dinsdagavond op televisie.
Det var direkte fra København, jeg så det selv.|Het was live vanuit Kopenhagen, ik heb het zelf gezien.
Otto Krog kender jeg ikke så godt.|Otto Krog ken ik niet zo goed.
Han bor i Aalborg og sælger gamle ting.|Hij woont in Aalborg en verkoopt oude spullen.
En person ringede i onsdags og spurgte om klokkens historie.|Woensdag belde iemand die naar de geschiedenis van de bel vroeg.
Jeg sagde: Tag til Ebeltoft.|Ik zei: ga naar Ebeltoft.`,h:[4,["Signe heeft een nieuwe televisie.","Signe keek dinsdag naar het nieuws.","Signe repareerde de televisie."]],
 q:[["Hoeveel mensen hadden een sleutel?",["Vier","Drie","Twee"]],["Wat weet je nu over Astrid?",["Ze drinkt koffie met melk","Ze drinkt alleen thee","Ze woont in Aalborg"]],["Waar woont Otto Krog?",["In Aalborg","In Ribe","In Ebeltoft"]]],
 b:["Mikkel drikker kun sort kaffe.","Mikkel drinkt alleen zwarte koffie."],c:"Astrid drinkt juist veel melk, en Signe was dinsdagavond in Kopenhagen op tv."},
{by:"Ebeltoft",x:238,y:160,t:"De Havfrue",wie:"Inger, scheepshistoricus",i:"In Ebeltoft ligt een beroemd oud fregat in het droogdok. Inger weet alles van verdwenen schepen, ook van De Havfrue.",
 p:[["Vraag Inger naar de bel.","Hvad ved du om klokken?",["Hvad er klokken?","Hvornår ringer klokken?"],"Let op: hvad er klokken betekent hoe laat is het."],["Je begrijpt een woord niet.","Hvad betyder det ord?",["Hvor bor det ord?","Hvem siger det ord?"],"Betekenen is betyde."]],
 s:`Klokken er fra skibet Havfruen.|De bel komt van het schip De Havfrue.
Skibet sank ved Skagen i en storm.|Het schip zonk bij Skagen in een storm.
Skipperen hed Jens Brandt.|De schipper heette Jens Brandt.
Han reddede alle om bord, men han døde selv.|Hij redde iedereen aan boord, maar stierf zelf.
Han ligger på kirkegården i Skagen.|Hij ligt op het kerkhof in Skagen.
Hans kone bad museet om at få klokken hjem.|Zijn vrouw vroeg het museum om de bel naar huis te mogen halen.
Museet sagde nej.|Het museum zei nee.
Jens havde et barnebarn, som også blev skipper.|Jens had een kleinkind, dat ook schipper werd.`,h:[4,["Hij verkocht alle spullen aan boord.","Iedereen aan boord stierf.","Hij ging niet mee aan boord."]],
 q:[["Hoe heette de schipper?",["Jens Brandt","Jens Hansen","Otto Krog"]],["Wat vroeg zijn vrouw?",["De bel terug","Geld","Een nieuw schip"]],["Wat werd zijn kleinkind?",["Schipper","Journalist","Directeur"]]],
 b:["Skibet sank i en storm.","Het schip zonk in een storm."],c:"De bel hoorde bij schipper Jens Brandt. Zijn weduwe wilde hem terug, maar het museum weigerde."},
{by:"Aalborg",x:198,y:92,t:"De handelaar",wie:"Otto Krog, antiekhandelaar",i:"Tijd voor de laatste verdachte. Otto Krog staat in zijn winkel vol oude klokken en kijkt nerveus.",
 p:[["Otto vraagt: Tror du, jeg er en tyv? Blijf beleefd.","Det siger jeg ikke. Jeg vil bare vide mere.",["Ja, og jeg er også en tyv.","Nej, jeg vil købe en tyv."],"Vide mere is meer weten."],["Vraag waar hij maandag was.","Hvor var du i mandags?",["Hvor går du på mandag?","Hvad er en mandag?"],"Afgelopen maandag: i mandags."]],
 s:`I mandags var jeg her i Aalborg hele dagen.|Maandag was ik de hele dag hier in Aalborg.
Se, jeg skriver alt ned i min bog.|Kijk, ik schrijf alles op in mijn boek.
Jeg skriver altid med højre hånd.|Ik schrijf altijd met de rechterhand.
Men Mikkel Brandt var her for to uger siden.|Maar Mikkel Brandt was hier twee weken geleden.
Han spurgte, hvor gammel klokken var.|Hij vroeg hoe oud de bel was.
Jeg ville købe den, men han blev vred.|Ik wilde hem kopen, maar hij werd boos.
Han sagde: Den er ikke til salg, den skal hjem.|Hij zei: hij is niet te koop, hij moet naar huis.
Han havde sin blå jakke på.|Hij had zijn blauwe jas aan.`,h:[3,["Ik schrijf nooit brieven.","Mijn rechterhand doet pijn.","Ik schrijf altijd met de linkerhand."]],
 q:[["Waar was Otto maandag?",["In Aalborg","In Kopenhagen","In Skagen"]],["Wanneer was Mikkel bij hem?",["Twee weken geleden","Gisteren","Twee dagen geleden"]],["Waarom werd Mikkel boos?",["Otto wilde de bel kopen","Otto was te laat","De bel was kapot"]]],
 b:["Klokken er ikke til salg.","De bel is niet te koop."],c:"Otto schrijft met rechts en was in Aalborg. Mikkel had een blauwe jas aan en zei: hij moet naar huis."},
{by:"Skagen",x:222,y:36,t:"Naar huis",wie:"Mikkel Brandt",i:"Bij Skagen komen twee zeeën samen. Naast de oude kerk zit Mikkel op een bankje, met de grote koffer naast zich. Bovenop ligt een stukje wit krijt. Hij loopt niet weg.",
 p:[["Je gaat naast hem zitten. Wat zeg je?","Må jeg sætte mig ned?",["Må jeg sætte dig ned?","Skal du rejse dig op?"],"Gaan zitten is sætte sig ned."],["Vraag rustig naar het waarom.","Hvorfor gjorde du det?",["Hvordan gør man det?","Hvornår gør du det?"],"Waarom deed je het: hvorfor gjorde du."]],
 s:`Ja, det var mig, der tog klokken.|Ja, ik was het die de bel nam.
Jens Brandt var min farfar.|Jens Brandt was mijn opa.
Min farmor ventede på den klokke hele sit liv.|Mijn oma heeft haar hele leven op die bel gewacht.
Jeg lovede hende at bringe den hjem.|Ik beloofde haar om hem thuis te brengen.
Hun bliver halvfems år på søndag.|Ze wordt zondag negentig.
Jeg ville ikke sælge den, jeg ville hænge den op i kirken.|Ik wilde hem niet verkopen, ik wilde hem in de kerk ophangen.
Jeg ved godt, at det var forkert.|Ik weet wel dat het verkeerd was.
Astrid har lige ringet.|Astrid heeft net gebeld.
Museet låner klokken ud til kirken i Skagen.|Het museum leent de bel uit aan de kerk in Skagen.
På søndag ringer den for min farmor.|Zondag luidt hij voor mijn oma.`,h:[4,["Ik heb haar niets beloofd.","Ze bracht me naar huis.","Ik vroeg haar om hulp."]],
 q:[["Wie was Jens Brandt?",["Mikkels opa","Mikkels vader","De directeur"]],["Hoe oud wordt oma zondag?",["Negentig","Tachtig","Zeventig"]],["Hoe loopt het af?",["De bel wordt uitgeleend aan de kerk","De bel wordt verkocht","De bel gaat terug de zee in"]]],
 b:["Klokken ringer på søndag.","De bel luidt zondag."],c:"Zaak gesloten. Zondag luidt de bel van De Havfrue voor het eerst in zeventig jaar in Skagen."}
].map((z,i)=>({id:i?i-2:0,...z,s:z.s.split('\n').map(l=>l.split('|'))}));
