# Sopivaines

Puhelimella käytettävä verkkosovellus (PWA), jolla skannataan elintarvikkeen viivakoodi ja nähdään heti tuotteen
allergeenit sekä sopivuus eri ruokavalioihin.

- Kaikki 14 EU:ssa ilmoitettavaa allergeenia, ”saattaa sisältää” ‑merkinnät erikseen
- Ruokavaliot: vegaaninen, kasvis, gluteeniton, laktoositon, maidoton, pähkinätön, kananmunaton, palmuöljytön
- Profiilit: tee enintään kymmenen profiilia, esimerkiksi yksi jokaiselle perheenjäsenelle, ja valitse kenelle
  skannattu tuote tarkistetaan. Tulos näkyy ylimpänä jokaiselle valitulle profiilille.
- Skannaushistoria, joka toimii myös ilman verkkoyhteyttä
- Ilmoitus uudesta versiosta: sovellus kertoo, kun päivitys on ladattu, ja vaihtaa siihen painikkeesta
- Vaalea ja tumma teema: oletuksena puhelimen asetuksen mukaan, vaihdettavissa Profiilit-välilehdeltä
- Ei palvelinta, käyttäjätilejä eikä seurantaa: profiilit ja historia ovat vain omassa laitteessa

## Tietolähde ja vastuu

Tuotetiedot haetaan avoimesta [Open Food Facts](https://world.openfoodfacts.org) ‑tietokannasta
([ODbL](https://opendatacommons.org/licenses/odbl/1-0/)). Tiedot ovat käyttäjien ylläpitämiä ja voivat olla
puutteellisia tai vanhentuneita. Siksi puuttuva tieto näytetään aina tilana ”ei tietoa”, ei koskaan ”sopii”.
**Sovellus ei korvaa pakkausmerkintöjä.**

Allergeenien ja ruokavalioiden tunnuksissa käytetään [Lucide](https://lucide.dev)-kirjaston kuvakkeita (ISC-lisenssi).
Maapähkinän, sellerin, sinapin ja seesamin kuvakkeet on piirretty samaan tyyliin tiedostossa
`src/components/Emblem.tsx`.

Sovelluksen nimi on ladottu [Caveat](https://fonts.google.com/specimen/Caveat)-fontilla (SIL Open Font License 1.1). Fontti
on paketoitu sovellukseen, joten sitä ei ladata ulkopuolisesta palvelusta ja se toimii myös ilman verkkoa.

Sopivuuden tulkinnat:

| Tila | Merkitys |
| --- | --- |
| Sopii | Tuotteessa on ruokavalion merkintä, tai ainesosaluettelo on saatavilla eikä sopimatonta ainetta mainita |
| Varauksin | Tuote saattaa sisältää jäämiä (”saattaa sisältää”) |
| Ei sovi | Tuote sisältää sopimatonta ainetta |
| Ei tietoa | Ainesosatiedot puuttuvat tai ovat ristiriitaiset |

Pähkinätön tarkoittaa, ettei tuotteessa ole pähkinöitä eikä maapähkinöitä. Laktoositon näytetään sopivana vain, jos
tuotteessa on laktoositon-merkintä tai siinä ei ole maitoa.

## Kehitys

Tarvitset [Node.js](https://nodejs.org):n (versio 22 tai uudempi).

```
npm install
npm run dev      # kehityspalvelin
npm test         # yksikkötestit
npm run build    # tuotantoversio kansioon dist
npm run preview  # tuotantoversion esikatselu
```

Kamera toimii selaimessa vain suojatulla yhteydellä (https) tai osoitteessa `localhost`. Viivakoodin voi aina syöttää
myös käsin.

Sovelluksen ikonit luodaan tiedostosta `public/logo.svg` komennolla `npm run generate-icons`. Sama logo on piirretty
yläpalkkia varten tiedostossa `src/components/Logo.tsx`, joten muuta molempia, jos muutat logoa. Aja ikonien luonti ennen
käännöstä, ei sen aikana.

## Julkaisu

Jokainen `main`-haaraan viety muutos testataan, käännetään ja julkaistaan GitHub Pagesiin työnkululla
[deploy.yml](.github/workflows/deploy.yml). Ota Pages käyttöön repon asetuksista: **Settings → Pages → Source:
GitHub Actions**.

Puhelimeen sovellus asennetaan avaamalla julkaistu osoite selaimessa ja valitsemalla Androidissa **Asenna sovellus**
tai iPhonen Safarissa **Jaa → Lisää Koti-valikkoon**.
