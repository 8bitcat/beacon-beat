# Beacon Beat

*Rytm/musik* · koncept k-202612131955-5 från Studions konceptfabrik, släppt i produktion av Carl 2026-12-14 00:03:52

> Ett rytmspel där du blinkar fyrljuset i takt med musiken för att lotsa skepp genom stormen, och varje räddat skepp bygger upp din hamn.

Du är lärling hos den gamla fyrvaktaren Grim på ön Sillholmen. När stormen kommer kan bara musiken i fyren visa skeppen vägen: varje slag i takt blir en ljussignal. Räddade skepp lämnar last som bygger upp hamnen, och nya öar med ny musik väntar längre ut.

## Så spelas det
- Du väljer en ö och en låt på sjökortet.
- Tonerna kommer in mot fyren på ett notband, och skepp syns i dimman.
- Du trycker, håller och sveper i takt, och varje träff blinkar fyren mot ett skepp.
- Combon gör ljuset starkare, och missar gör att skepp driver mot klipporna.
- Låten slutar, du får betyg och ser hur många skepp du räddade.
- Lasten används till att bygga en ny brygga, ett nytt lager eller en ny stuga i hamnen.
- Nästa låt eller ö låses upp på sjökortet.

## Kärnloop
- Välj låt på sjökortet
- Blinka fyren i takt och rädda skepp
- Få betyg och last
- Bygg ut hamnen och lås upp nästa låt

## Huvudskärmen (skiss)
```
O 2: Sillholmen   Combo x12
  ~   ~   ~   ~   ~   ~
 <skepp>       <skepp>
     .     .      .

  o   o  o    o  o   |
                     ^ slag

         [FYR]
         |###|
      PERFEKT! +100

[PAUS]  Raddade 7/10 skepp
[KARTA] [HAMNEN] [VANNER]
```

## Progression
Sjökortet visar öarna i rad med låsta låtar och hur många stjärnor nästa ö kräver. Hamnen på hemön byggs ut i synliga steg för varje räddad last, med en mätare mot nästa byggnad.

## Skäl att komma tillbaka
- Dagens storm är en låt som är samma för alla, med en topplista bland kompisarna.
- En ny ö med nya låtar varje vecka, som vi kan göra snabbt med vår egen musik-AI.
- Hamnen som byggs ut och en förlåtande streak med frysskydd.

## Notiser
- Lokal: «Storm i natt! Skeppen behöver fyren – dagens låt är ute.»
- Lokal: «Grim har stämt in en ny låt på Sillholmen.»
- Server: «Noah fick PERFEKT på Stormvalsen. Din tur!»

## Så får vi folk att betala
Den första ön med låtar och dagens storm är gratis. Man köper låtpaket (nya öar med nya låtar) och ett pass för allt, så köpen ger direkt mer att spela.

- Startpaket Lotsen (22 kr): Nästa ö upplåst direkt och 300 last till hamnen – erbjuds: Efter session 3 eller när första ön är klar, giltigt i 72 timmar
- Låtpaket: Stormnatten (29 kr): 6 nya låtar på en egen ö med en mörkare stämning – erbjuds: På sjökortet när man har nått den ön
- Fyrmästarens pass (79 kr): Alla öar som finns och kommer och dubbel last till hamnen – erbjuds: I butiken från sjunde dagen

Första erbjudandet: Tidigast när första ön är klar eller i session 3, aldrig under en låt.. Inga annonser: varje ö låses också upp med stjärnor genom att spela, och köpen ger bara tillgång snabbare.

## Stil
Stämningsfull pixelgrafik i 16-bitarsstil med en vit och röd fyr på en klippö, stora mörka vågor, skepp och fiskebåtar som siluetter i dimman, och en ljuskägla som sveper i takt. Grim har sjöhatt och pipa, och lärlingen har gul regnrock. Notbandet är av rep med lysande bojar som toner.

Palett: #0d1b2a, #33658a, #f6f4e8, #ffd23f, #e63946

## Ljud
Låtarna görs av ACE-Step i flera stilar (sjömansvisa, folkrock, synth och vals). Stable Audio gör vågor, mistlur och åska, och Orpheus gör Grims korta repliker. Varje träff ger ett tydligt klick och fyrens klang ökar med combon.

## Motor
Santa Surfer (endless runner) för scrollande inmatning i takt och banlogiken, plus en ny pipeline för beatkartor där låtar från ACE-Step analyseras för slag i förväg

## Konkurrensen i App Store (App Store-data)
- Magic Tiles 3™: Piano Game (Amanotes Pte Ltd): 873763 betyg, 4.6★, Free
- HATSUNE MIKU: COLORFUL STAGE! (SEGA CORPORATION): 242461 betyg, 4.8★, Free
- Friday Night Funkin' Mobile (The Funkin' Crew Incorporated): 160573 betyg, 4.9★, Free
- Magic Level 9: Tap Piano Game (Kim Nguyen): 123359 betyg, 4.7★, Free
- Dancing Line - Music Game (Forward Vision Corporation Limited): 96308 betyg, 4.6★, Free

## Risker
- Ljudfördröjningen i webbvyn på iOS måste kalibreras, annars känns träffarna fel.
- Automatiska beatkartor kan bli tråkiga och behöver handjusteras för varje låt.
- Musiken från AI måste vara riktigt bra, annars faller hela spelet.

## Varför
Vi kan göra obegränsat med egen musik utan licenskostnad, vilket andra små studior inte kan. Fyren och skeppen ger rytmspelet en egen och lättbegriplig värld med en meta.

Konceptsidan med bilder: https://claude.ai/artifact/MEMk1Npi46buN21u9yf2oF
