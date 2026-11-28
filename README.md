# UniFi Protect Card

Een Lovelace-kaart (dashboard-plugin, geen add-on) voor Home Assistant. Je bladert ermee door de gebeurtenissen en opnames van UniFi Protect zoals in de Frigate-kaart: liveweergave, een strook met miniaturen van gebeurtenissen, een galerij met filters en een tijdlijn voor al je camera's waarop je kunt zoomen.

De kaart gebruikt alleen wat de ingebouwde **UniFi Protect-integratie** al aanbiedt: de mediabron en de video- en snapshot-endpoints. Je hebt geen extra integratie, add-on of backend nodig.

## Functies

- **Live**: liveweergave van de gekozen camera, met pijltjes om van camera te wisselen
- **Gebeurtenissenstrook**: miniaturen onder de video, nieuwste eerst, met iconen (persoon, voertuig, kenteken, dier, pakket, deurbel, geluid, beweging). Bij het scrollen worden oudere dagen automatisch geladen
- **Galerij**: raster per dag, filters op camera en type detectie, oneindig scrollen
- **Clips**: speelt een gebeurtenis af met een paar seconden marge, met vorige/volgende en een scrubber die werkt
- **Tijdlijn**: één rij per camera, gekleurde blokjes per gebeurtenis. Slepen om te verschuiven, scrollen of knijpen om te zoomen
  - klik op een blokje → de clip speelt af
  - klik op een lege plek → doorlopende opname vanaf dat moment (speelt door naar het volgende segment)
  - hover → voorbeeldsnapshot van dat moment
- **Opnames**: afspelen/pauzeren, −30 s / +30 s, scrubbalk, snelheid 1×/2×/4×/8×
- Downloadknop voor de huidige clip of opname, volledig scherm
- Nederlandse en Engelse interface (volgt de taal van HA), plus een visuele editor

## Vereisten

- Home Assistant 2025.1 of nieuwer met de **UniFi Protect**-integratie
- De integratie moet zijn ingesteld met een **lokale UniFi OS-gebruiker** (gebruikersnaam en wachtwoord). Een koppeling die alleen een API-sleutel gebruikt heeft geen media van gebeurtenissen, dus dan kan de kaart niets tonen.
- Voor het onderdeel *Opnames* (klikken op een lege plek in de tijdlijn) moeten de camera's in Protect **continu opnemen**. Gebeurtenissen werken altijd.

## Installatie

### HACS (aanbevolen)

1. Zet deze map in een GitHub-repository.
2. HACS → ⋮ → **Custom repositories** → vul de URL van de repo in, type **Dashboard**.
3. Installeer **UniFi Protect Card** en herlaad je browser (Ctrl+F5).

### Handmatig

1. Kopieer `dist/unifi-protect-card.js` naar `/config/www/unifi-protect-card.js`.
2. Instellingen → Dashboards → ⋮ → **Bronnen** → *Bron toevoegen*:
   - URL: `/local/unifi-protect-card.js`
   - Type: **JavaScript-module**
3. Herlaad de browser.

## Configuratie

Voeg de kaart toe via de kaartkiezer ("UniFi Protect Card") of in YAML:

```yaml
type: custom:unifi-protect-card
cameras:
  - camera.voordeur_high
  - camera.oprit_high
  - entity: camera.tuin_high
    name: Achtertuin
view: live            # live | gallery | timeline
```

| Optie | Standaard | Omschrijving |
|---|---|---|
| `cameras` | — | Lijst met camera-entiteiten van UniFi Protect (tekst of `{entity, name}`) |
| `view` | `live` | Startweergave: `live`, `gallery` of `timeline` |
| `title` | cameranaam | Vaste titel in het menu |
| `aspect_ratio` | `16:9` | Beeldverhouding van het videovlak |
| `show_carousel` | `true` | Toon de strook met miniaturen onder de video |
| `show_timeline` | `true` | Toon de mini-tijdlijn onder de video |
| `timeline_hours` | `3` | Beginbereik van de tijdlijn (uren) |
| `recording_window` | `10` | Lengte van één opnamesegment (minuten) |
| `clip_padding` | `3` | Seconden extra beeld voor en na een gebeurtenis |
| `clip_download_limit` | `300` | Clips tot dit aantal seconden worden eerst helemaal gedownload, zodat de scrubber werkt (zie hieronder) |
| `max_days` | `30` | Hoeveel dagen de galerij maximaal terug mag scrollen |
| `refresh_interval` | `30` | Seconden tussen controles op nieuwe gebeurtenissen (`0` = uit) |
| `default_filters` | `[]` | Startfilters, bijvoorbeeld `[person, vehicle]` |

Detectietypes voor `default_filters`: `person`, `vehicle`, `plate`, `animal`, `package`, `face`, `ring`, `audio`, `motion`.

## Goed om te weten

- **Scrubben.** HA streamt de video van Protect zonder ondersteuning voor HTTP-ranges, dus een browser kan er niet in zoeken. Daarom downloadt de kaart korte clips eerst helemaal (met een voortgangsbalk). Daarna werkt de scrubber volledig, net als bij Frigate. Bij opnames vraagt elke sprong (tijdlijn, ±30 s, scrubbalk) een nieuw segment aan Protect, beginnend op dat moment.
- **Limiet op gebeurtenissen.** De integratie haalt standaard maximaal 1000 gebeurtenissen per dag op. Heb je er meer, verhoog dan **"Maximum number of events to load"** in de opties van de integratie. De kaart toont een waarschuwing als die limiet bereikt is.
- **Lopende gebeurtenissen** verschijnen pas als ze afgelopen zijn; dat is een beperking van de integratie. Nieuwe gebeurtenissen verschijnen vanzelf na `refresh_interval`.
- **Camera's koppelen.** De kaart koppelt elke camera-entiteit in HA via het apparaat aan de juiste Protect-camera. Lukt dat niet (bijvoorbeeld als een camera bij het opstarten offline is), dan gebruikt de kaart de naam.

## Ontwikkelen

```bash
npm install
npm run build      # → dist/unifi-protect-card.js
npm run watch
npm run typecheck
```
