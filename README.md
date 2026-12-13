# QWC2-KI-Assistent für Solothurn

Der lokale Kartenclient verwendet die öffentliche Konfiguration, Karten- und
Suchdienste von geo.so.ch. QWC2 stammt aus dem
[Solothurner Referenzprojekt](https://github.com/edigonzales/qwc-kartenkatalog/tree/d945114f3ff7bcb582d4c8ddd9c0f25464dcb455)
und verwendet dessen unveränderte Version `qwc2-lts@2026.0.30`. Die BSD-Lizenz
steht in [frontend/LICENSE](frontend/LICENSE).

## Architektur

Der QWC2-Webserver ist der Same-Origin-Proxy. Er leitet
`POST /assistant-api/v1/chat` an `/api/v1/chat` und
`POST /assistant-api/v1/geo` an `/api/v1/geo` im gewählten Backend weiter.
FastAPI ist das Standardbackend. Wenn du den QWC2-Webserver lokal mit
`npm --prefix frontend run start:remote` startest, wählst du das
experimentelle Java-25-Backend mit
`ASSISTANT_API_ORIGIN=http://127.0.0.1:8085`.
[Java lokal starten](assistant-java/README.md#lokal-starten)

Das Backend erkennt den Auftrag mit dem Infomaniak-Modell und fragt die
Solothurner Suche, `weblayers` oder den Data Service direkt ab. Der
Browser verarbeitet die Antwort in der gelieferten Reihenfolge und führt
Kartenbefehle über QWC2 aus. Der Chatverlauf lebt im Browser bis zum Neuladen.

Beim Klick auf **Details**, **Anzeigen** oder **Entfernen** für einen Kartentreffer liest
der Browser die Layer-Metadaten über `/assistant-api/v1/geo`. QWC2 lädt
Kartenbilder, Layerdefinitionen, Legenden und Objektinformationen über seine
gewohnten Dienste.
**Auswählen** bei einer offenen Fachabfrage sendet die Kandidatenreferenz einmal
an den Chat-Endpunkt. FastAPI setzt die Abfrage mit den gespeicherten Angaben fort.

### Beispiel «Gehe nach Solothurn zur Langendorfstrasse 19b»

1. Der Browser sendet den Text und die aktuelle Thema-ID einmal an
   `/assistant-api/v1/chat`. Der QWC2-Webserver reicht die Anfrage an
   das Backend weiter.
2. Das Backend sendet dem Modell den Systemprompt mit allen unterstützten
   Absichten und Beispielen. Im Userprompt steht der eingegebene Text.
   Wenn Kontext vorhanden ist, steht er separat bezeichnet daneben.
   Das Modell soll die gewünschte Absicht und den Suchtext liefern.
   Das Werkzeug `declare_tasks` erhält zum Beispiel diese Argumente.

   ```json
   {"intents":[{"goal":"zoom","target":"Solothurn zur Langendorfstrasse 19b","args":{"query":"Langendorfstrasse 19b Solothurn"}}]}
   ```

3. Das Backend prüft die Modellargumente und sucht die Adresse bei `geo.so.ch`.
   Ein vollständiger, eindeutiger, exakter Treffer liefert die Koordinaten.
   Ein zweiter Modellaufruf prüft bei allen automatischen Kartenänderungen
   die konkrete Aktion gegen den Auftrag. Nur bei Zustimmung erhält QWC2
   den Befehl zur direkten Ausführung. Hier ist ein Beispiel für den Zoom.

   ```json
   {"type":"zoom_to_point","coordinates":[2605899,1229278],"crs":"EPSG:2056","target_scale":1000,"label":"Langendorfstrasse 19b, 4500 Solothurn (Adresse)","object_ref":"73dc0ddf2ff04de38048ab87d8fba721"}
   ```

4. Der Browser prüft, ob das ursprüngliche Kartenthema weiterhin aktiv und
   die Karte bereit ist. QWC2 zentriert die Karte und markiert den Treffer.
   `object_ref` verweist auf die `ref` des Treffers in derselben Antwort und
   wird bei jeder Suche neu vergeben. Der Chat zeigt den tatsächlich erreichten Kartenstand.

Bei mehreren unabhängigen Aufträgen erhält der Browser ein Ergebnis je
Auftrag. Ein eindeutiger Auftrag kann bereits ausgeführt werden, während bei
einem mehrdeutigen Auftrag eine Trefferauswahl oder Rückfrage erscheint.

## Lokal starten

Voraussetzungen sind Docker Compose, Internetzugang und für den Host-Modus
Node.js 22.13 oder neuer. Die verwendete Node-Version steht in [.nvmrc](.nvmrc).

Führe die Befehle im Repository-Verzeichnis aus. Der erste Befehl legt bei
einem frischen Checkout die lokale `.env` aus der Vorlage an.

```sh
test -e .env || cp .env.example .env
npm run setup
npm run dev
```

`npm run dev` startet FastAPI in Compose und QWC2 mit Hot Reload auf dem
Host. Strg+C beendet den Host-Prozess.

Für den vollständigen Containerbetrieb den Host-Prozess beenden und
`docker compose up --build` starten. `docker compose down` entfernt die
Container dieses Projekts.

[Karte öffnen](http://127.0.0.1:8082/map/) ·
[Gemeindegrenzen laden](http://127.0.0.1:8082/map/?l=ch.so.agi.gemeindegrenzen)

Die Dienste verwenden Loopback-Ports. Bei Portkonflikten `QWC_PORT` oder
`ASSISTANT_PORT` in der lokalen `.env` anpassen (Standard 8082 und 8083).
Verwende dann auch bei den Prüfbefehlen die angepassten Ports.

Karte, Geo-Endpunkt und Tests funktionieren mit leeren Infomaniak-Werten. Für
den Live-Chat `INFOMANIAK_API_TOKEN`, `INFOMANIAK_PRODUCT_ID` und
`INFOMANIAK_MODEL` in der gitignorierten `.env` setzen. Compose übergibt
diese Werte an FastAPI. Das Modell muss auf dem gewählten Produkt
verfügbar sein und Function Calling unterstützen.
Mit `Qwen/Qwen3.8-27B-FP8` wurden Modellliste, Text und Function Calling
am konfigurierten Testprodukt mit `temperature=0.2` und
`reasoning_effort=none` geprüft. [Infomaniak API](https://developer.infomaniak.com/docs/api/post/2/ai/%7Bproduct_id%7D/openai/v1/chat/completions)

## Karte und Chat

Über **Karte & Werkzeuge → KI-Assistent** öffnet sich die rechte Seitenleiste.
Beispiele für Anfragen:

- «Wo ist meine Karte zentriert und welche thematischen Layer sind sichtbar?»
- «Suche Karten zu Wasser und Grundwasser im Kanton Solothurn.»
- «Suche Hübeli.»
- «Gehe zu Klosterplatz 1 in Solothurn.»
- «Gehe zum Grundstück 123 in Bellach.»
- «Lade den Layer mit den Altlasten und gehe zu Grundstück 2084 in Solothurn.»
- «Liegt Klosterplatz 1 in Solothurn in einem Gewässerschutzbereich?»
- «Mehr Informationen zu Nummer 2.»
- «Zeige Nummer 2 auf der Karte.»
- «Entferne den Layer Gemeindegrenzen.»
- «Zentriere die Karte auf LV95 2607100 Ost und 1228400 Nord im Massstab 1:10000.»

**Details** liest die Metadaten eines Kartentreffers. **Anzeigen** schaltet
einen Layer ein oder zoomt auf einen Objekttreffer. Bei einer Rückfrage zum
Entfernen steht am Kandidaten **Entfernen**. Die Bestätigung bezieht sich
auf den Ebenenbaum. Sie sagt nichts über den Erfolg einzelner WMS-Bilder aus.
Bei offenen Fachabfragen bezieht sich eine Nummer auf die zum Auftrag
gehörende Trefferliste. Sind mehrere Listen offen, nenne auch den Auftrag
oder klicke beim passenden Treffer auf **Auswählen**. Andere nummerierte
Layerbefehle verwenden die letzte allgemeine Liste oder die Liste des
ausdrücklich fortgesetzten Layerauftrags.
Die Objektsuche verwendet die Volltextfilter
des aktuellen Kartenthemas ohne `foreground`. Nach einem Navigationsbefehl
zoomt QWC2 bei vollständig ausgewertetem, eindeutigem Treffer auf ca. 1:1000
für Adressen oder auf den ganzen Suchausschnitt für Grundstücke. Bei mehreren
Treffern oder einer gekürzten Liste kannst du einen Eintrag direkt auswählen
oder den Befehl mit Ort, Objektart oder Grundbuchkreis präzisieren.

Mit FastAPI markieren sowohl der automatische Zoom als auch **Anzeigen** den
gewählten Treffer wie in der QWC2-Suche. Der Browser lädt dazu die Geometrie
dieses Objekts vom kantonalen Data Service. Punkte erhalten einen beschrifteten
Tropfen, Flächen und Linien zusätzlich eine Hervorhebung. Ist die Geometrie
nicht verfügbar, bleibt der Tropfen am Suchzentrum. Eine reine Trefferliste
lässt die Karte unverändert.

In FastAPI bleiben Thema, Ort und angebotene Kandidaten einer offenen
Fachabfrage über Zwischenfragen hinweg erhalten. Antworte mit dem angebotenen
Titel, einer eindeutigen Nummer oder ergänze den fehlenden Ort. Für eine
gespeicherte Strasse mit Hausnummer genügt der Ortsname. Bei einer
Themenkorrektur kannst du gleichzeitig die neue Adresse angeben. **Details**
zeigt die Metadaten des Kandidaten. **Auswählen** startet die Fachabfrage
ohne Modellaufruf und ohne Kartenänderung. **Verlauf löschen** und der Wechsel
des Kartenthemas verwerfen die offenen Aufträge. Bei **Abbrechen** bleiben
bereits bestätigte Kartenaktionen sichtbar und abgeschlossen.
Kartenstand und sichtbare Layer liest QWC2 beim Ausführen des Lesebefehls.

### Folgefragen und Flächen mit FastAPI

[Architektur, Grenzen und Live-Vergleich der Variante B](docs/variant-b.md)

Unter **Objekte im Gespräch** fügt ein Klick auf den Namen die Referenz
ins Eingabefeld ein. **Anzeigen** fragt die Position über den Chat neu ab.
Die Nummer bleibt für dasselbe Objekt im ganzen Chat stabil. Nach dem
Löschen des Verlaufs oder Neuladen beginnt ein neues Verzeichnis. Beim
Themenwechsel bleiben die Einträge erhalten. Die Quelle muss im neuen
Kartenthema verfügbar sein. Die native QWC2-Suche liefert die aktuelle
Auswahl nur zusammen mit der Markierung in der Karte.

- «Gehe zum Grundstück 123 in Bellach.» Dann «Wie viele Quadratmeter hat es?»
- «Vergleiche @1 mit Grundstück 2084 in Solothurn nach Fläche.»
- «Prüfe @1 gegen ch.so.afu.gewaesserschutz.bereiche.»
- «Wenn der Datensatz ch.so.afu.gewaesserschutz.bereiche auf Parzelle 123 in Bellach einen Treffer hat, blende die Gemeindegrenzen ein.»

Das Verzeichnis enthält Kennung und Bezeichnung. Der Browser schickt pro
Nachricht bis zu zehn passende Objektschlüssel und die letzten fünf
Textpaare an FastAPI. Das Modell sieht die Referenzen und Bezeichnungen.
Der Server liest Werte und Geometrien frisch und verwendet identische
Resultate innerhalb einer Nachricht erneut.
Für die Flächen von Liegenschaften gilt `flaechenmass` in m² aus
`ch.so.agi.av.grundstuecke.rechtskraeftig`.
[Grundbuchschnittstelle des Kantons, S. 13](https://so.ch/fileadmin/internet/bjd/bjd-agi/pdf/AmtlicheVermessung/Weisungen/Instruktion_AVGBS_fuer_AV_20200114.pdf#page=13)

**Ausblenden** erhält einen Layer im Ebenenbaum. **Entfernen** löscht ihn
aus der Karte. Eine unsichere Aktion erfordert Bestätigung. Eine bedingte
Einblendung erscheint nur nach einem vollständigen positiven Befund als
Schaltfläche. Bei einem Fehler, einer ausstehenden Auswahl oder einem
leeren Befund bleibt die Karte unverändert. Nach einer Rückfrage muss
die Bedingung erneut gestellt werden. Die Bestätigung selbst braucht
keinen Modellaufruf.

Eine eindeutige Adressnavigation benötigt zwei Modellaufrufe. Bei mehreren
Kartentreffern kann das Backend das Modell zusätzlich um deren Reihung bitten.
Pro Nachricht sind höchstens acht deklarierte Aufträge, drei Karten- oder
Objektsuchen und vier Modellaufrufe möglich. Die Objektsuche liefert bis zu
25 und die Kartentrefferliste bis zu zehn Einträge.
[Frühere Suchmessung mit zehn Fachfragen](docs/search-quality.md)

## Einstiegspunkte im Code

- Die Chat-Seitenleiste rendert Nachrichten, Treffer und Direktaktionen. [AIChatPlugin.jsx](frontend/js/plugins/AIChatPlugin.jsx)
- Beide Backends prüfen die Argumente für Geo-Aufrufe und Modellantworten anhand ihrer Schemas. [FastAPI](assistant/schemas.py) · [Java](assistant-java/Schemas.java)
- Browser, Proxy, FastAPI und Java beziehen die jeweils benötigten Grössenlimits aus derselben Datei. Gepackte Java-Artefakte übernehmen die Werte beim Build. [limits.json](shared/limits.json)
- Host- und Containerbetrieb nutzen dieselben Proxy-Routen für Live-Karte, Geo-Werkzeuge und Chat. [remote.cjs](frontend/server/remote.cjs)
- Die Absichtserkennung erstellt den Modellkontext und prüft die Modellantwort. [FastAPI](assistant/intents.py) · [Java](assistant-java/Intents.java)
- Die Chat-Steuerung koordiniert die kantonalen Abfragen und erstellt die Kartenbefehle. [FastAPI](assistant/app.py) · [Java](assistant-java/ChatTurn.java)

## Prüfen

```sh
npm test
curl -fsS http://127.0.0.1:8082/assistant-api/v1/geo \
  -H 'Content-Type: application/json' \
  -d '{"name":"search_layers","args":{"query":"Grundwasser"}}'
curl -fsS 'http://127.0.0.1:8083/healthz'
docker compose exec -T assistant env -u INFOMANIAK_API_TOKEN -u INFOMANIAK_PRODUCT_ID -u INFOMANIAK_MODEL python - < assistant/test_chat.py
```

### Browser-Check mit Live-Chat

1. Öffne die Karte mit konfiguriertem Infomaniak-Zugang und wähle
   **Karte & Werkzeuge → KI-Assistent**.
2. Sende «Gehe nach Solothurn zur Langendorfstrasse 19b». Die Karte wird
   auf `[2605899, 1229278]` in EPSG:2056 zentriert. Im Netzwerk-Tab
   erscheint ein Chat-Aufruf.
3. Sende «Suche Karten zu Wasser und Grundwasser im Kanton Solothurn.»
   Der Chat zeigt eine nummerierte Liste mit bis zu zehn Kartentreffern.
4. Klicke bei einem noch nicht sichtbaren Treffer auf **Details**. Unter
   dem Treffer erscheint die Layer-ID. Klicke dort auf **Anzeigen**.
   Unter **Kartenebenen und Legende** erscheint der Layer als aktiv.
   Bei Gruppen können dort die aktiven Unterlayer erscheinen.
5. Öffne den KI-Assistenten erneut und sende «Entferne Nummer 2», wobei
   du die Nummer des angezeigten Treffers verwendest. Der Chat bestätigt
   die Entfernung und der Layer verschwindet aus Karte und Ebenenbaum.
6. Frage «Liegt Klosterplatz 1 in Solothurn in einem Gewässerschutzbereich?».
   Antworte bei der Rückfrage mit «Gewässerschutzbereiche (Gewässerschutz)»
   oder klicke beim entsprechenden Kandidaten auf **Auswählen**.
   Prüfe Datensatz, Adresse, LV95-Punkt und den aktuellen Wert aus dem Data Service.

## Debugging im Standardbetrieb

Im Netzwerk-Tab siehst du pro Nachricht einen Aufruf an
`/assistant-api/v1/chat`. Direkte Klicks auf Kartentreffer können
`/assistant-api/v1/geo` verwenden. Modell- und Geo-Aufrufe innerhalb
eines Chat-Zugs laufen in FastAPI.

Setze `ASSISTANT_DEBUG=1` in der lokalen `.env` und übernimm die Einstellung
mit `docker compose up -d assistant`. Aktiviere dann im gewünschten Tab die
Inhaltsansicht in der Browserkonsole und sende eine Frage.

```js
sessionStorage.setItem('qwc-ai-debug', 'content')
```

Aktiviere in der Konsole die Debug- oder Verbose-Ausgabe und filtere nach
`[QWC KI]`. Bei `content` zeigt `chat.backend` die Modellnachrichten und
das letzte Modellergebnis als Vorschau unter `payload.json`.
`payload.truncated: true` markiert eine gekürzte Vorschau. Für Metadaten
verwende `meta`. Mit `sessionStorage.removeItem('qwc-ai-debug')` schaltest
du die Ausgabe aus.

FastAPI schreibt pro Chat- und Geo-Aufruf eine JSON-Zeile auf `stdout`.
Bei Chat-Aufrufen zählen `model_calls` und `geo_calls` die Modellaufrufe
und Geo-Werkzeuge eines Zugs. Interne HTTP-Zugriffe eines Geo-Werkzeugs
sind in `geo_calls` nicht einzeln gezählt. `steps` nennt Dauer und verfügbare
Tokenzahlen je Modellaufruf. `usage` summiert diese Zahlen. Für vollständige Messungen
muss `reported_calls` mit `model_calls` übereinstimmen. Die `turn_id` verbindet die
Zeile mit der Browserkonsole. Bei aktiviertem Debug enthält die Zeile
zusätzliche Angaben zum letzten Modellaufruf oder zum direkten Geo-Aufruf.

```sh
docker compose logs --no-log-prefix --no-color -f assistant
```

`ASSISTANT_DEBUG_PAYLOAD=1` ergänzt bei aktivem Server-Debug auch auf `stdout`
eine begrenzte Textvorschau. Dafür ist keine aktivierte Browserkonsole nötig.
FastAPI schwärzt den konfigurierten Infomaniak-Token und lässt HTTP-Header
weg. Die Vorschau kann Fragen, Verlauf, Adressen und im Chat eingegebene
Zugangsdaten enthalten. Docker kann diese Inhalte speichern.
Setze beide Variablen auf `0` und führe `docker compose up -d assistant` aus,
um die zusätzlichen Server-Diagnosen abzuschalten.

## Grenzen

Die [P1-Regeln](docs/p1-fachliche-zuverlaessigkeit.md) für Adressen,
Zielauswahl und Ergebnisqualität gelten für FastAPI. Das experimentelle
Java-Backend hat einen älteren Dialogvertrag und unterstützt Variante B
samt Objektverzeichnis nicht. Es kann Nachrichten mit neuen Feldern ablehnen.
FastAPI hält bis zu acht offene Aufträge innerhalb des laufenden Chats.
Die Spracheingabe und die Aktionsprüfung hängen vom selben Modell ab.
Bei mehreren möglichen Bezügen empfiehlt sich eine explizite Referenz.
Die Schritte sind begrenzt. Eine freie Verkettung oder eine wiederholte
Werkzeugwahl durch das Modell gibt es nicht.

Die App liest öffentliche Kartenkonfigurationen, Kartenbilder und WMTS,
Suchtreffer, Layerdefinitionen, Objektinformationen, Legenden und Daten.
Für öffentlichen Betrieb wären Authentifizierung, Missbrauchs- und
Kostenlimits sowie Berechtigungsprüfungen erforderlich.

Die Fachabfrage verwendet Adressen, LV95-Punkte oder die Geometrie des
Objekts. Ein Polygonfilter meldet Diensttreffer einschliesslich möglicher
Randberührungen. Daraus folgt weder ein Flächenanteil noch eine amtliche
ÖREB-Auskunft. Zu grosse Filter werden abgewiesen. Die Kartensuche hängt von den publizierten Metadaten
und Suchbegriffen ab. [Reale Prüfungen und Reviewstand](docs/review.md)
