# UniFi Protect Card

Een Lovelace-kaart (dashboard-plugin, geen add-on) voor Home Assistant. Je bladert ermee door de gebeurtenissen en opnames van UniFi Protect zoals in de Frigate-kaart: liveweergave, een strook met miniaturen van gebeurtenissen, een galerij met filters en een tijdlijn voor al je camera's waarop je kunt zoomen.

De kaart gebruikt alleen wat de ingebouwde **UniFi Protect-integratie** al aanbiedt: de mediabron en de video- en snapshot-endpoints. Je hebt geen extra integratie, add-on of backend nodig.

## Functies

**Nieuw in 0.3.2:** veel snellere miniaturen. Persoon/voertuig/dier/pakket en deurbel worden apart opgevraagd (eigen limiet per soort), dus die hebben ook op drukke dagen een echte Protect-thumbnail. Alles wat ooit geladen is, wordt in de browser bewaard (IndexedDB) en laadt daarna direct.

**Nieuw in 0.3.1:** databesparing — streams, snapshots en opnames worden ontkoppeld zodra ze buiten beeld zijn (of de app/tab op de achtergrond staat) en verbinden weer als je terugscrolt. Op 4G/databesparing start live automatisch in SD.

**Nieuw in 0.3.0:** losse camerakaart (`custom:unifi-protect-camera-card`) met detectie-overlay, HD/MD/SD-schakelaar (automatisch via de High/Medium/Low-kanalen), knoppen voor volledig scherm/opslaan/PiP/geluid, en per camera instelbare streams in de visuele editor.

**Nieuw in 0.2.0:** tijdlijn rechts naast de video, overzicht met alle camera's live, eigen go2rtc-streams (WebRTC met MSE als fallback), lopende events, events voorbij de limiet van 1000 per dag, grotere miniaturen en een begrensde hoogte.

- **Live**: liveweergave van de gekozen camera, met pijltjes om van camera te wisselen. Gebruikt standaard de eigen stream van HA (WebRTC/HLS); per camera kun je een eigen go2rtc-stream instellen
- **Overzicht**: alle camera's tegelijk live in een raster. Camera's met een lopende detectie krijgen een rode rand
- **Gebeurtenissenstrook**: miniaturen onder de video, nieuwste eerst, met iconen (persoon, voertuig, kenteken, dier, pakket, deurbel, geluid, beweging). Bij het scrollen worden oudere dagen automatisch geladen
- **Galerij**: raster per dag, filters op camera en type detectie, oneindig scrollen
- **Clips**: speelt een gebeurtenis af met een paar seconden marge, met vorige/volgende en een scrubber die werkt
- **Tijdlijn** (rechts naast de video, op mobiel eronder): verticaal met de nieuwste bovenaan, zoals in de Protect-app. Events staan erin als kaartjes met miniatuur; als het druk is worden ze gestapeld (+N, klik om in te zoomen). Scrollen of slepen om door de tijd te gaan, Ctrl+scroll of knijpen om te zoomen, **Nu** om terug naar live te springen. Met het kolom-icoon wissel je tussen één camera en alle camera's naast elkaar
  - klik op een blokje → de clip speelt af
  - klik op een lege plek → doorlopende opname vanaf dat moment (speelt door naar het volgende segment)
  - hover → voorbeeldsnapshot van dat moment
- **Opnames**: afspelen/pauzeren, −30 s / +30 s, scrubbalk, snelheid 1×/2×/4×/8×
- **Lopende events**: verschijnen meteen (rood, "Bezig") via de detectiesensoren van de integratie. Klik je erop, dan speelt de opname vanaf het begin en gaat hij daarna over naar live
- Downloadknop voor de huidige clip of opname, volledig scherm
- Nederlandse en Engelse interface (volgt de taal van HA), plus een visuele editor

## Losse camerakaart

Eén camera, live zoals de WebRTC-kaart, plus:
- **rode rand + icoontjes** zolang de camera iets detecteert (persoon, voertuig, dier, pakket, deurbel, geluid, beweging)
- **"Persoon · 4 min"**: laatste detectie rechtsonder
- knoppen: volledig scherm, opslaan (screenshot), picture-in-picture, geluid aan/uit, **HD / MD / SD**

```yaml
type: custom:unifi-protect-camera-card
entity: camera.voordeur_camera_high
live_provider: webrtc          # go2rtc add-on + WebRTC Camera-integratie
default_quality: hd
```

Alles is in te stellen via de visuele editor (kaart toevoegen → "UniFi Protect Camera").

## HD / MD / SD

De UniFi Protect-integratie maakt per camera een entiteit per kanaal: *High*, *Medium* en *Low resolution channel*. De kaart vindt die zelf → HD/MD/SD werkt zonder RTSP-URL's.

> Medium en Low staan in HA standaard **uitgeschakeld**. Zet ze aan via Instellingen → Apparaten → je camera → entiteiten → "Medium/Low resolution channel" → Inschakelen. (En in Protect moet RTSP voor die kwaliteit aan staan.)

Wil je zelf bepalen wat HD/MD/SD is, vul dan per camera in (editor: uitklapblok van de camera → *Streams*):

```yaml
streams:
  hd: rtsps://192.168.1.1:7441/AbCdEf?enableSrtp   # rtsp(s)-URL
  md: camera.voordeur_camera_medium_resolution_channel   # of een entiteit
  sd: voordeur_sub                                  # of een go2rtc-streamnaam
default_quality: hd      # live
grid_quality: sd         # in het overzicht
```

Leeg laten = automatisch. RTSP-URL's en streamnamen gaan via go2rtc (WebRTC Camera-integratie of je losse go2rtc).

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
view: live            # live | overview | gallery
```

### Live via de WebRTC Camera-integratie (go2rtc add-on) — makkelijkst

Heb je de **go2rtc add-on** + **WebRTC Camera**-integratie (AlexxIT) al draaien? Dan heb je geen URL nodig:

```yaml
type: custom:unifi-protect-card
live_provider: webrtc
cameras:
  - camera.voordeur_high                 # go2rtc haalt zelf de stream van deze entiteit
  - entity: camera.oprit_high
    stream: oprit                        # of: een stream-naam uit je go2rtc-config
```

De kaart verbindt via Home Assistant (`/api/webrtc/ws`, ondertekend), dus het werkt ook van buitenaf via https. WebRTC eerst, MSE als fallback.

### Eigen live-streams (losse go2rtc, WebRTC → MSE)

Standaard gebruikt de kaart de stream van de camera-entiteit via HA zelf. Wil je zelf bepalen welke stream er komt, geef dan go2rtc-streams op. De kaart probeert eerst **WebRTC** en valt terug op **MSE** (volgorde instelbaar met `live_modes`). Werkt geen van beide, dan zie je een foutmelding in beeld.

```yaml
type: custom:unifi-protect-card
go2rtc_url: http://192.168.1.10:1984       # je go2rtc-server
live_modes: [webrtc, mse]
cameras:
  - entity: camera.voordeur_high
    stream: voordeur                         # naam van de stream in go2rtc
    grid_stream: voordeur_sub                # lichtere stream voor het overzicht
  - entity: camera.oprit_high
    live_url: wss://go2rtc.example.nl/api/ws?src=oprit   # volledige URL, overschrijft go2rtc_url
  - entity: camera.tuin_high
    live_url: /api/webrtc/ws?url=tuin        # via HA (bijv. de WebRTC Camera-integratie); de kaart ondertekent dit pad zelf
  - entity: camera.achterdeur_high           # geen stream opgegeven → HA's eigen stream
    grid_entity: camera.achterdeur_low       # lagere resolutie in het overzicht
```

Per camera:

| Optie | Omschrijving |
|---|---|
| `entity` | De camera-entiteit van UniFi Protect (verplicht, nodig voor events en opnames) |
| `streams` | `{hd, md, sd}`: entiteit, rtsp(s)-URL of go2rtc-streamnaam per kwaliteit (leeg = automatisch) |
| `default_quality` / `grid_quality` | Startkwaliteit live (standaard `hd`) en in het overzicht (standaard `sd`) |
| `name` | Eigen weergavenaam |
| `stream` | Naam van de go2rtc-stream (werkt samen met `go2rtc_url`) |
| `live_url` | Volledige go2rtc-websocket-URL (`ws://`, `wss://`, `http(s)://` of een HA-pad dat met `/api/` begint) |
| `grid_stream` / `grid_live_url` | Aparte (lichtere) stream voor het overzicht |
| `grid_entity` | Andere HA-camera-entiteit voor het overzicht, bijvoorbeeld de `_low`-variant |
| `live_provider` | `auto` (standaard), `webrtc` (WebRTC Camera-integratie), `ha` (altijd de stream van HA) of `go2rtc` |

> Draait HA op **https**, dan blokkeert de browser een `ws://`-verbinding naar go2rtc (mixed content). Gebruik dan `wss://` (go2rtc achter je reverse proxy) of een HA-pad zoals `/api/webrtc/ws?...` van de WebRTC Camera-integratie.

| Optie | Standaard | Omschrijving |
|---|---|---|
| `cameras` | — | Lijst met camera-entiteiten van UniFi Protect (tekst of `{entity, name}`) |
| `view` | `live` | Startweergave: `live`, `overview` of `gallery` |
| `title` | cameranaam | Vaste titel in het menu |
| `aspect_ratio` | `16:9` | Beeldverhouding van het videovlak (bepaalt de automatische hoogte) |
| `height` | automatisch | Vaste hoogte van de kaart, bijvoorbeeld `70vh` of `640px` |
| `max_height` | `80vh` | Maximale hoogte als `height` automatisch is |
| `show_carousel` | `true` | Toon de strook met miniaturen onder de video |
| `show_timeline` | `true` | Toon de tijdlijn (rechts, of onder de video op smalle schermen) |
| `timeline_width` | automatisch (300–460) | Breedte van de tijdlijn in px |
| `timeline_height` | `440` | Hoogte van de tijdlijn op smalle schermen (px) |
| `timeline_hours` | `2` | Beginbereik van de tijdlijn (uren) |
| `thumbnail_size` | `200` | Breedte van de miniaturen in px (de galerij schaalt mee) |
| `go2rtc_url` | — | Basis-URL van go2rtc, zie hierboven |
| `live_modes` | `[webrtc, mse]` | Volgorde waarin go2rtc-methodes geprobeerd worden |
| `live_provider` | `auto` | Standaard voor alle camera's: `auto`, `webrtc` (WebRTC Camera-integratie + go2rtc add-on), `ha` of `go2rtc` |
| `grid_live` | `false` | Overzicht: echte HA-streams i.p.v. snelle snapshots (go2rtc-camera's zijn altijd live) |
| `snapshot_interval` | `3` | Seconden tussen snapshots in het overzicht |
| `pause_offscreen` | `true` | Streams/opnames ontkoppelen als de kaart buiten beeld is of de app op de achtergrond staat (bespaart 4G-data) |
| `offscreen_delay` | `3` | Seconden buiten beeld voordat er ontkoppeld wordt (direct bij app op achtergrond) |
| `cellular_quality` | `sd` | Startkwaliteit op een mobiele verbinding of met databesparing aan (`hd`, `md`, `sd`, of `off` om niets aan te passen). Werkt waar de browser het verbindingstype doorgeeft (Chrome/HA-app op Android); iOS geeft dit niet door |
| `use_history` | `true` | Detectiesensoren en recorder-history gebruiken voor lopende events en events voorbij de limiet |
| `recording_window` | `10` | Lengte van één opnamesegment (minuten) |
| `clip_padding` | `3` | Seconden extra beeld voor en na een gebeurtenis |
| `clip_download_limit` | `300` | Clips tot dit aantal seconden worden eerst helemaal gedownload, zodat de scrubber werkt (zie hieronder) |
| `max_days` | `30` | Hoeveel dagen de galerij maximaal terug mag scrollen |
| `refresh_interval` | `60` | Seconden tussen controles op nieuwe gebeurtenissen (`0` = uit) |
| `default_filters` | `[]` | Startfilters, bijvoorbeeld `[person, vehicle]` |

Detectietypes voor `default_filters`: `person`, `vehicle`, `plate`, `animal`, `package`, `face`, `ring`, `audio`, `motion`.

## Goed om te weten

- **Databesparing.** Buiten beeld = na 3 s helemaal losgekoppeld: geen stream, geen snapshots, geen opname-download, geen verversen van events. Je ziet het laatste frame grijs met een pauze-icoon; terugscrollen verbindt meteen opnieuw. Een opname die aan het afspelen was gaat verder vanaf hetzelfde punt.

- **Overzicht en HA-streams.** Camera's zónder go2rtc-stream tonen in het overzicht standaard elke 3 s een verse snapshot, i.p.v. 4+ zware streams tegelijk. Echt live in het overzicht: geef `grid_stream` (go2rtc) op of zet `grid_live: true`. In de hoofdweergave valt de kaart na 12 s terug op snapshots (oranje label SNAPSHOT) als de HA-stream niet start.

- **Scrubben.** HA streamt de video van Protect zonder ondersteuning voor HTTP-ranges, dus een browser kan er niet in zoeken. Daarom downloadt de kaart korte clips eerst helemaal (met een voortgangsbalk). Daarna werkt de scrubber volledig, net als bij Frigate. Bij opnames vraagt elke sprong (tijdlijn, ±30 s, scrubbalk) een nieuw segment aan Protect, beginnend op dat moment.
- **Snelheid miniaturen.** Echte Protect-thumbnails laden snel; *snapshots op tijdstip* (voor events boven de limiet) laten Protect een frame uit de opname halen en zijn traag. De kaart vraagt daarom slimme detecties en deurbel apart op, laadt echte thumbnails met voorrang (8 tegelijk) en snapshots apart (3 tegelijk), en bewaart alles in de browser.
- **Limiet van 1000 events per dag.** De mediabron van de integratie haalt per dag maximaal 1000 events op, over álle camera's samen en de oudste eerst. Bij een drukke dag mis je daardoor alles vanaf een bepaald tijdstip. De kaart vult dat aan met de recorder-history van de detectiesensoren (persoon/voertuig/dier/beweging/deurbel). Die events hebben een snapshot op het moment van de detectie als miniatuur, in plaats van de echte Protect-thumbnail. Wil je overal echte thumbnails, verhoog dan **"Maximum number of events to load"** in de opties van de integratie (max. 10000). De galerij toont een melding als dit gebeurt.
- **History-bereik.** Aanvullen via sensoren werkt zo ver terug als je recorder bewaart (standaard 10 dagen). Daarvoor zie je alleen wat de mediabron levert.
- **Lopende events** komen via de live status van de detectiesensoren en verschijnen meteen. Zodra een event voorbij is, wordt het een gewoon Protect-event met echte thumbnail.
- **Camera's koppelen.** De kaart koppelt elke camera-entiteit in HA via het apparaat aan de juiste Protect-camera. Lukt dat niet (bijvoorbeeld als een camera bij het opstarten offline is), dan gebruikt de kaart de naam.

## Ontwikkelen

```bash
npm install
npm run build      # → dist/unifi-protect-card.js
npm run watch
npm run typecheck
```
