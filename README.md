# Plan kopanja

Preprosta spletna aplikacija za vodenje oseb po hodnikih in samodejno sestavo mesečnega razporeda kopanja.

## Zagon

Dvoklik na `index.html` (odpre se v brskalniku, deluje brez strežnika in brez interneta).
Podatki se shranjujejo v brskalnik (`localStorage`) – **redno izvozite varnostno kopijo** (zavihek *Varnostna kopija*).

## Uporaba

1. **Hodniki** – z gumbom **+ Nov hodnik** (ali »Uredi« v tabeli) odprete pojavno okno; vnesite ime in največje število oseb na dan: od ponedeljka do petka (privzeto 3),
   ob sobotah (privzeto 1) ter ob nedeljah in praznikih (privzeto 0). 0 pomeni, da se ta dan ne kopa.
   Za posamezne dneve lahko nastavite izjeme (npr. `24.12.2026 = 0` ali `26.12.2026 = 2`) – v obrazcu
   hodnika ali neposredno v koledarju z gumbom ✎.
2. **Osebe** – izberite hodnik in z gumbom **+ Nova oseba** dodajte osebe: soba, opomba, na koliko dni se kopa (privzeto 10) in
   dovoljeni dnevi v tednu (nič izbranega = vsi). Pri osebi, ki se kopa samo en dan v tednu (npr. samo ob torkih),
   se interval samodejno predlaga na 7 dni. V razdelku **Se ne more kopati** vnesete obdobje od–do (npr. bolnišnica,
   obisk; prazen »Do« = en dan, največ 366 dni); seznam pokaže vse omejitve osebe, združene v obdobja (pretekla sivo),
   `×` obdobje odstrani. Spremembe veljajo ob shranjevanju. Omejitve, starejše od 400 dni, se samodejno izbrišejo.
   Osebe s prihodnjimi omejitvami imajo v tabeli ob imenu `⊘`.
   Pri urejanju osebe (če je hodnikov več) lahko izberete drug **Hodnik** in osebo premestite: zgodovina kopanj se
   ohrani, termini od danes naprej na starem hodniku se odstranijo, pretekli ostanejo (posivljeni). Na novem hodniku
   nato kliknite **Sestavi**.
   **Shrani in dodaj novo** shrani osebo in pusti okno odprto za naslednji vnos.
   **Uvozi seznam** doda več oseb naenkrat: prilepite vrstice `soba,ime` (npr. iz Excela ali CSV z glavo
   `Soba,Priimek in ime`; ločilo je lahko vejica, podpičje ali tabulator, ločena stolpca `Priimek` in `Ime` se združita).
   Osebe, ki na hodniku že obstajajo, se preskočijo; predogled pokaže število novih oseb in prvo med njimi.
   Klik na glavo stolpca tabelo razvrsti (ponovni klik obrne vrstni red), polja pod glavo jo filtrirajo
   (iskanje ne loči velikih črk in šumnikov, npr. `zupancic` najde »ŽUPANČIČ«).
3. **Razpored** – izberite hodnik in mesec (‹ › premakneta za en mesec) ter kliknite **Sestavi**.
   - Polje »od« ob **Sestavi**: sestavi se le od izbranega dne naprej, dnevi pred njim (tudi ročni popravki) ostanejo,
     roki se izračunajo tudi iz njih. Če je izbran tekoči mesec, je privzeto jutri (npr. nova oseba sredi meseca),
     sicer prvi dan meseca; prvi dan ali prazno polje = cel mesec.
   - Ročni popravki: klik na ime ga izbere (obarvajo se tudi vsi ostali termini te osebe v mesecu), klik na drug dan ga premakne; `×` odstrani; `+` doda osebo.
     `🔒` na imenu (viden ob premiku miške ali na izbrani ploščici) termin zaklene: ob **Sestavi** ostane na mestu,
     ostali termini se razporedijo okoli njega. Zaklep se premakne skupaj s terminom, ne natisne se.
     **Razveljavi** (ali Ctrl+Z) prekliče zadnje spremembe v koledarju (do 20); pri tem se prikaže hodnik in mesec razveljavljene spremembe.
   - `✎` na dnevu nastavi izjemo (največ oseb ta dan); »Privzeto« izjemo odstrani. Dnevi z izjemo imajo črtkan rob.
   - `−` v spodnjem desnem kotu dneva odpre izbirnik (kot `+`): izbrana oseba se ta dan ne more kopati (npr. pregled,
     obisk) in dobi v celici rdečo ploščico `⊘ Ime`; `×` na ploščici omejitev odstrani. Spremembe se shranijo takoj,
     ploščice omejitev se ne natisnejo. Omejitve so vidne in urejene tudi v obrazcu osebe.
     Po spremembi izjem ali omejitev kliknite **Sestavi**, da se razpored ponovno sestavi.
   - Opombe oseb so ob imenu označene s številko, besedilo opomb je pod koledarjem (tudi na natisu).
   - Pod koledarjem so opozorila (presežena kapaciteta, zamude, nedovoljeni dnevi …) in povzetek po osebah;
     klik na opozorilo označi osebo oz. dan v koledarju.
     Povzetek kaže razmike med kopanji; prvi, v oklepaju, je od zadnjega kopanja v prejšnjem mesecu. Razmiki,
     daljši od intervala, so oranžni, zelo kratki pa sivi.
   - Mesece sestavljajte po vrsti. Če razpored prejšnjega meseca manjka, aplikacija pred sestavo vpraša za
     potrditev. Ko razpored meseca spremenite (sestava, ročni popravek, brisanje), dobijo kasnejši meseci
     istega hodnika opozorilo, da so morda zastareli; opozorilo izgine, ko jih znova sestavite.
   - **Natisni** natisne koledar na list A4 (ležeče). Če je vsebine preveč, se koledar samodejno pomanjša, da
     gre na eno stran.
4. **Varnostna kopija** – izvoz/uvoz vseh podatkov v datoteko JSON. Če varnostna kopija še ni bila izvožena ali je
   od zadnjega izvoza minilo vsaj 7 dni, se v glavi aplikacije pokaže opomnik (klik nanj odpre ta zavihek).
5. **Pravila razporejanja** – podroben opis pravil sestavljanja koledarja. Pri vsakem pravilu je navedeno, od kdaj
   velja; z izbiro datuma se prikažejo pravila, ki so veljala tisti dan, pravila, ki ne veljajo več, pa so spodaj
   z obdobjem veljavnosti.

## Kako deluje razporejanje

Na kratko: rok osebe je zadnje kopanje + interval (zadnje kopanje iz razporeda prejšnjih mesecev, zato razporede
sestavljajte po vrsti); dan za dnem se do kapacitete izberejo osebe, ki jim je rok potekel – tudi dan prej, če bi bil
naslednji možni dan preveč po roku, in nekoliko prej, če se v naslednjih dneh obeta gneča. Opozorila se vedno
izračunajo iz dejanskega (tudi ročno popravljenega) razporeda.

Podrobna pravila z obdobji veljavnosti so v zavihku **Pravila razporejanja** (vir: `js/rules.js`).

## Testi

```
node tests/scheduler.test.js
```

ali odprite `tests/scheduler.test.html` v brskalniku.

## Struktura

- `index.html`, `css/style.css` – vmesnik in tiskanje
- `js/holidays.js` – slovenski dela prosti dnevi (vključno z veliko nočjo)
- `js/scheduler.js` – algoritem razporejanja in analiza opozoril (brez DOM)
- `js/storage.js` – localStorage, izvoz/uvoz JSON
- `js/csv.js` – razčlenjevanje prilepljenega seznama oseb
- `js/rules.js` – besedilo pravil razporejanja z obdobji veljavnosti (zavihek »Pravila razporejanja«)
- `js/app.js` – uporabniški vmesnik
