# Phasenreviews

## S0 · Arbeitsgrundlagen

Basis `494da48a7ff1f99c5947a6df89cf8cece0c5a0dc`, geprüft `58f375729da1a72f1528eccb89ac17ae22b450d2`. **PASS** mit OpenCode 2.0.28 und `deepseek/deepseek-flash` im sauberen detached Worktree. Diff, Frontmatter und Auffindbarkeit der drei Skills, Links und `.env`-Ignore geprüft. Der Reviewer empfahl diesen Eintrag und konkrete Proxy-Freigaben samt Versionspin bei der Implementierung. Laufzeittests sind für den reinen Dokumentationscommit nicht anwendbar.

## S1 · Solothurner Live-Karte und Katalog

Basis `58f375729da1a72f1528eccb89ac17ae22b450d2`, Erstprüfung `b77c47d77009020c7d80b71e97eed1ec70af6392` mit OpenCode 2.0.28 und `deepseek/deepseek-flash`: **FAIL**. Das Review bestätigte einen Zugriff auf die alte statische Konfiguration über kodierte Pfade und einen Rasterexport, dessen POST der Nur-Lese-Proxy blockiert. Die Korrektur entfernt die alte Konfiguration, URL-basierte Konfigurationswechsel, Tenant-Header und den Rasterexport aus dem anonymen Client. Der Proxy verwendet die kanonischen Live-Konfigurationspfade. Nachprüfung von `165a0f5ec11a95fe39c5f4617b9979e47b3d3fe7`: **PASS** mit derselben OpenCode-Version und demselben Modell. Der Reviewer führte 25 Tests, Compose-Konfigurationsprüfung, Diff und Gegenproben am Proxy aus. Lokal geprüft: npm-Setup, Host- und Compose-Build/Start, Compose-Neustart, Dienst-Health, reale Katalogsuche, Detail, HEAD und 404, Chromium mit URL-Layer, LayerTree, WMTS-Wechsel, Standardsuche, Feature-Info und Legende. Toolbar-Einträge für deaktivierte Tools und doppelte Schrägstriche bei hypothetischen statischen Konfigurationsdateien blieben als nicht blockierende Hinweise. Das XTF bleibt bytegleich. Der Audit des übernommenen Produktions-Lockfiles meldet 14 Abhängigkeitsbefunde.

## S2 · Karten- und Katalogtools

Basis `165a0f5ec11a95fe39c5f4617b9979e47b3d3fe7`, geprüft `f0364849dd798034df03acfce2ab1f55162e95f4`: **PASS** mit OpenCode 2.0.28 und `deepseek/deepseek-flash`. Reviewer: 31 Tests, Diff, Syntax und QWC-LTS-Actions. Lokal zusätzlich ESLint, Compose-Build und temporärer Chromium-Test mit realem Redux, Quarkus-Suche, Details, unbekannter ID, Gemeindegrenzen, Grundwassergruppe, Bundes-WMS (200), LV95 und verzögerter Layerdefinition beim Themenwechsel. Die Tool-Fabrik gilt pro Nachricht oder Direktklick. Gruppen laden ihre aktuelle Zusammensetzung nach, damit auch einzeln entfernte Unterlayer wiederhergestellt werden können. Die Korrektur behandelt Abbruch beim Lesen, einzelne fehlerhafte Treffer und den kurzzeitig veralteten Extent nach Zoom. Nachprüfung von `44eac18cf3ce839b67dd6f9ffed4a6e819ac1336`: **PASS**, 33 unabhängige Tests und sauberer Diff. Der Chromium-Test und ESLint wurden lokal wiederholt. Die spätere UI muss die Fabrik je Nachricht und Klick aufrufen.

## S3 · FastAPI und Infomaniak

Basis `44eac18cf3ce839b67dd6f9ffed4a6e819ac1336`, geprüft `887c036f45b5beca4bde694876f5d709340b2550`: **PASS** mit OpenCode 2.0.28 und `deepseek/deepseek-flash`. Reviewer: 37 Node-Tests, 10 isolierte SDK-Tests, Compose-Konfigurationsprüfung und Protokoll-Gegenproben. Lokal zusätzlich beide Proxy-Betriebsarten, Modellliste, echter Text und ein echter korrelierter Function-Calling-Rundlauf mit `Qwen/Qwen3.8-27B-FP8` und dem Browser-Kartenzustand EPSG:2056. Der erste HTTP 403 war eine lokal falsch konfigurierte Produkt-ID. Nach Freigabe wurde die gitignorierte Einstellung korrigiert. Die Nachbesserung behandelt nicht konforme Provider-Antworten als `502 invalidModelResponse`. Die Gesamtlänge bleibt zusätzlich zu den Feldgrenzen auf 128 KiB begrenzt. Nachprüfung von `66f7b13e3fa695bf86b21768bcb8a28507d5f73b`: **PASS**, 11 isolierte SDK-Tests. Eine echte Textantwort über den Compose-Proxy wurde zusätzlich nach der Korrektur wiederholt.

## S4 · Nativer Chat und Suchmessung

Phasenbasis `66f7b13e3fa695bf86b21768bcb8a28507d5f73b`. Jede Prüfung lief in einem separaten detached Worktree mit OpenCode 2.0.28 und `deepseek/deepseek-flash`.

| Geprüfter Commit | Urteil | Befunde und Korrekturen |
|---|---|---|
| `cebdf4bf9ad1b708e60e293df6c82840efc4eb39` | FAIL | Metadatenfragen konnten Layer aktivieren. Ordinale waren zu eng erkannt und QWC-Namen wurden mit Katalog-IDs gleichgesetzt. Die Korrektur trennt Lesebefehle und Kartenaktionen, teilt das Muster für Trefferpositionen und löst QWC-Namen über den Katalog auf. |
| `48ff5873d050a7ca638ce7e01959e8db1ceabf43` | PASS | Verifizierte Suchtreffer und ein Synonymversuch bei leeren Lucene-Antworten waren bestätigt. Die Anzeige eines abgelehnten Modellvorschlags konnte eine nachfolgend erfolgreiche Aktion verdecken. |
| `602dbe4d869938e41f4bc16778abad0889477414` | FAIL | Der Versuch, den Fehler auszublenden, konnte einen echten Teilerfolg als vollen Erfolg zeigen. Offene Layerfragen konnten Kartenwerkzeuge erhalten. Die Korrektur zeigt bestätigte Aktionen und Fehlermeldungen separat und gibt Kartenwerkzeuge nur bei erkannten Befehlen frei. |
| `13e967c177b7a449dc29065370505a477183976e` | FAIL | Mehrdeutige Layerübersichten konnten eine Aktion freigeben. Die Korrektur bindet Befehlsverb und Ziel, trennt Layerübersicht und Themensuche und erkennt typografische Anführungszeichen. |
| `6c62d88f81928d7ccdbffaf11221e56d3d1ad88d` | FAIL | Zwei explizite Entfernungsvarianten gingen verloren. «Zeige die Layer auf der Karte» konnte sich noch auf ältere Angaben stützen. Bei parameterlosen Modellaufrufen konnten zusätzliche Felder ausserhalb erzwungener Aufrufe die Verarbeitung abbrechen. |
| `ce32b7f0dde9a999d986a6479cba211c08a35f39` | **PASS** | Beide Entfernungsvarianten und die frische Layerübersicht bestätigt. Parameterlose Modellaufrufe werden vor der Validierung auf `{}` gesetzt, wenn der Provider ein JSON-Objekt geliefert hat. |

Im finalen Review bestanden 45 Node- und 23 isolierte SDK-Tests, beide Diff-Prüfungen und gezielte Gegenproben zu Tool-Freigabe, frischen Daten, Katalog-IDs und Kartenbestätigungen. Freiere Befehlsvarianten können ausserhalb der erkannten Formen liegen. Der Reviewer verwendete Offline-Tests und führte die Live-Prüfungen nicht erneut aus.

Lokal bestanden ESLint, Compose-Build und Compose-Konfigurationsprüfung. Chromium prüfte Host- und Compose-Betrieb, Desktop und Mobilgrösse, echten Kartenzustand, Hinzufügen ohne Duplikat, Entfernen, LV95-Zentrierung, Wassersuche, nummerierte Treffer, Direktklicks ohne Modellaufruf und unbekannte IDs. Die beiden korrigierten Entfernungsvarianten und der vollständige Kartenablauf wurden auf dem geprüften Produktcommit mit echtem Katalog, QWC2 und Infomaniak wiederholt. Für den gemischten 404-/Erfolgsfall steuerte eine vorgegebene Modellantwort einen echten Quarkus-404 und eine echte QWC2-Entfernung an. Abbruch während eines Katalogzugriffs, gestoppter Quarkus und die isoliert unterbrochene Infomaniak-Verbindung wurden im Browser geprüft. Danach wurden die Dienste wiederhergestellt. Die Laufzeitparameter wurden mit `Qwen/Qwen3.8-27B-FP8` geprüft. [Quarkus-Suchmessung mit zehn Fachfragen](https://github.com/edigonzales/qwc2-ai-assistant/blob/ae02592b605ad671d932c024598216afed891da9/docs/search-quality.md)

## Kantonsuche und Punktabfrage

Basis `ae02592b605ad671d932c024598216afed891da9`. OpenCode 2.0.28 mit
`deepseek/deepseek-flash` prüfte `2cf8c7058e2946732d9ac141669071576fc24b40`
und meldete **FAIL**. Allgemeine Suchaufträge und die Klosterplatz-Frage
konnten ohne Toolantwort beantwortet werden. Der Adresszusatz «in» konnte
zudem zu einer leeren Suche führen.

Die Nachprüfung von `259ff937d4f04a72154c7016a142ac73e86b9afc` mit
demselben Modell ergab **PASS**. Explizite Suchaufträge erfordern die
Kartensuche. Der erkannte Adressfall erfordert die Auflösung und bindet die
Fachabfrage an deren Punkt. Die Adresssuche normalisiert «in» vor dem Ort.
Der Erstreview prüfte 40 Node- und 26 Python-Tests, Compose-Konfiguration
und kantonale Live-Antworten. Die Nachprüfung wiederholte die 26 Python-Tests
und prüfte die korrigierte Toolauswahl und Adressnormalisierung. Die
serverseitige Erzwingung erkennt bestimmte Adressformulierungen. Die
Auswahl des fachlich passenden Datensatzes bleibt modellgesteuert.

Lokal bestanden 40 Node- und 26 Python-Tests, gezieltes ESLint, Hoststart
und Compose-Build. Im abschliessenden Compose-Lauf lieferte Chromium bei
allen zehn Suchfragen passende Treffer auf Rang 1. Beide Bundesinventare
erschienen. Die Grundwassergruppe wurde nach dem Detailabruf im Ebenenbaum
angezeigt und per Treffernummer entfernt. Klosterplatz 1 ergab in der
echten Fachabfrage `Au`. Die Geo-API bestätigte ebenfalls die normalisierte
Adresse mit «in» und unterschied einen leeren Treffer von einem nicht
verfügbaren Datensatz. Ein GetFeatureInfo-Aufruf für die Fassade
«Grundnutzung» lieferte weiterhin die Antworten der beiden Kinder.
[Suchmessung](search-quality.md)

## Browser-Debug und FastAPI-Logs

Basis `d45e55af9a36b9ac9f65317e0739a75f14c4b7b2`, geprüft
`5ef626aee460d16d063c13d8914bfb5a68ee3592`. **PASS** mit OpenCode 2.0.28
und `deepseek/deepseek-flash`. Der unabhängige Review führte 40 Node- und
28 Python-Tests aus. Er prüfte die getrennten Freigaben für Browser- und
stdout-Inhalte, die Schwärzung des konfigurierten Tokens, die Proxy-Header
und die unveränderten Standardantworten. Das README beschreibt die Grenzen
der Schwärzung und gekürzte Vorschauen ausdrücklich.

Lokal bestanden die Tests und das gezielte ESLint. Chromium prüfte die
Wassersuche mit echtem Infomaniak und Solothurner Suche, die gemeinsame
Kennung über drei Modellrunden und das Anzeigen einer Layergruppe. Ohne
Textoption standen nur Metadaten auf stdout, obwohl die Modellnachrichten
im Browser sichtbar waren. Mit Textoption erschienen Chat- und
Geo-Vorschauen auf stdout. Ein von Infomaniak abgelehnter Modellaufruf
lieferte im Browser und in den Logs denselben Fehlercode und dieselbe
Kennung. Beide Mermaid-Diagramme wurden mit draw.io gerendert, und die
relativen README-Links wurden geprüft.

## Abschluss reiner Kartensuchen

Basis `a677bd054a828974eac1443d147d9867beb82369`, geprüft
`0859bc8d1b9b875ea4bdfa7c3d23f28b0a7eb7bc`. **PASS** mit OpenCode 2.0.28
und `deepseek/deepseek-flash`. Der Review prüfte die Aufrufgrenzen und die
Validierung und führte 16 Node-Tests aus. Fehlt die vom Modell gesetzte
Abschlussmarkierung, läuft der Zug weiter. Der Review lief ohne Live-Dienste.

Im lokalen QWC2-Browser mit FastAPI in Compose lieferte «Suche Karten zu
Wasser und Grundwasser im Kanton Solothurn.» zehn Treffer. Die Browser- und
stdout-Logs zeigten für `41a5b307-da84-4926-8a5f-86b919caa76c` zwei
Infomaniak-Aufrufe. Runde 1 suchte nach beiden Themen, Runde 2 präsentierte
die validierten Treffer mit `search_only: true`.

Lokal bestanden 41 Node- und 28 Python-Tests, gezieltes ESLint und
`git diff --check`. Der gezielte Browsercode-Test deckt die erfolgreiche
Präsentation, die Fortsetzung ohne Abschlussmarkierung und eine abgelehnte
Treffer-ID ab. Die letzten beiden Fälle wurden mit vorgegebenen
Modellantworten geprüft.

## Objektinfo bei offenem Chat

Basis `9aa9475e2a2d98ce1a3677a7cdf2543ea7f519b7`, geprüft
`362710c7b8be435615c2cff3de7a876ba63cb4b9`. **PASS** mit OpenCode 2.0.28
und `deepseek/deepseek-flash`. Der Review prüfte den Eintrag in der
Plugin-Konfiguration und führte sieben Server-Tests aus.

Im Desktop-Browser öffnete ein Kartenklick im eBau-Thema die nativen
«Objektinformationen» mit einem sichtbaren Treffer. Der Solothurner
GetFeatureInfo-Aufruf lieferte HTTP 200. Der KI-Assistent und sein
Eingabeentwurf blieben sichtbar. Der Proxy lieferte `mapClickAction: 'identify'`
in beiden Gerätekonfigurationen. Der Klick wurde auf dem Desktop geprüft.

Lokal bestanden 41 Node-Tests und `git diff --check`.

## Generische Objektsuche und Navigation

Basis `f3d8e9972a5de131d1ab8dfd978901c2583f3b46`. OpenCode 2.0.28
mit `deepseek/deepseek-flash` meldete für `0e5ef06` und `5f0f3b9`
**FAIL**. Die Korrektur vereinheitlicht die Eingabenormalisierung, hält
Layer- und Punktabfragen an die bisherigen Nachweise gebunden und lässt
Treffer nach einem späteren Chatfehler sichtbar. Die Nachprüfung
`3884c29cdc59cc333dc8f48c839422a758146f7e` ergab **PASS**. Sie führte
42 Node- und 33 Python-Tests aus. Die gezielte Nachprüfung des finalen
Produktcommits `5e4bd0861cfd3a539243493b577b9956966e3112` ergab **PASS**.
Sie prüfte den Abgleich von Namen mit vorangestellter Objektart, den kalten
Konfigurationscache und die 33 Python-Tests. Beide Nachprüfungen liefen offline.

Lokal bestanden
42 Node- und 33 Python-Tests, gezieltes ESLint, Compose-Build und
Compose-Konfigurationsprüfung sowie `git diff --check`.

Chromium prüfte mit Infomaniak (`Qwen/Qwen3.8-27B-FP8`) und der
kantonalen Volltextsuche im Standardthema alle acht Objektfilter. Der Klosterplatz 1
wurde auf LV95 2607600 / 1228517 bei 1:945 zentriert. Die Karte umfasste
die BBOX von Grundstück 123 in Bellach. Für Nummer 123 in Messen erschien
eine Rückfrage. Sowohl der Klick auf Brunnenthal als auch der präzisierte
Navigationsbefehl zeigten den passenden Ausschnitt. Die breite Hübeli-Suche
liess die Karte stehen. Die gezielte Flurnamen- und Strassensuche führte
zum jeweiligen Objekt. Weitere Zoom-Prüfungen betrafen Olten, den
Geländenamen Passwang, das projektierte Grundstück 379 in Kappel und das
Gebäude mit EGID 333333. Im eBau-Thema wurde der Adresszoom wiederholt.

Die bestehende Wassersuche, das Anzeigen und Entfernen der Grundwassergruppe,
die direkte LV95-Zentrierung und die Fachantwort `Au` am Klosterplatz
wurden im Browser ebenfalls geprüft. Bei einem simulierten Modellfehler nach
der erfolgreichen Live-Suche blieben die Messen-Treffer auswählbar.
Automatischer Zoom setzt einen eindeutigen, vollständig ausgewerteten Treffer
voraus. Bei gekürzten
Suchantworten sind Eingrenzung und die direkte Auswahl eines sichtbaren
Treffers möglich. Freie Befehlsvarianten können ausserhalb der erkannten
ausdrücklichen Navigationsformen liegen.

## Modellgesteuerte GIS-Aufträge

Basis `baf2799124db95384c976eb27b71a148fbde710e`. In einem Chat-Zug kann
das Modell mehrere GIS-Aufträge deklarieren. Suchnachweise werden dem
jeweiligen Auftrag zugeordnet. Eine Rückfrage setzt den offenen Auftrag
mit neuer Suche fort.

Das Erstreview von `b1011e2e6074715d7ad2e1e9299f1e37bec0d91d` mit
OpenCode 2.0.28 und `deepseek/deepseek-flash` ergab **FAIL**. Eine
Rückfrage vor dem ersten Suchaufruf ging nach einer erfolgreichen zweiten
Aktion verloren. Die Korrektur erhält den offenen Auftrag, übernimmt
zugelassene Angaben aus der Präzisierung in die Suche und bindet die
Layer-Entfernung an die Katalog-ID.
Die Nachprüfung von `5a34137b5db456b996e4a318512ae6b91fae5b19` mit
demselben Modell ergab **PASS**. Sie bestätigte offene Kartenaufträge ohne
vorherige Suche, den Katalognachweis und die präzisierte Objektsuche.
Die gezielte Prüfung von `dac72a5f68aa0e790333e7dd0568da2d95719e71`
ergab **FAIL**, weil ein unversuchter nummerierter Auftrag beim Fortsetzen
seine Bindung an die Liste verlieren konnte. Die Prüfung des finalen
Produktcommits `7be0c9dcdd88f0a6fe61833f4a1d175314598868` ergab **PASS**.
Sie bestätigte den Fehlerfall am Vorgänger und führte 23 Python-Tests aus.
Die unabhängigen Reviews liefen ohne Live-Dienste.

Lokal bestanden 43 Node- und 23 Python-Tests, gezieltes ESLint,
Compose-Build und Compose-Konfigurationsprüfung sowie `git diff --check`.
Chromium lud mit der konfigurierten Inferenz-API und der kantonalen Suche
im selben Zug den Kataster der belasteten Standorte und zeigte die ganze
BBOX von Grundstück 2084 in Solothurn. Die freie Bitte um Navigation zum
Klosterplatz 1 führte zum bestätigten Adresspunkt bei 1:945.

Im kontrollierten Browser-Fall ersetzten zwei simulierte Grundstückstreffer
die erste Objektantwort für 2084. Der Altlasten-Layer wurde geladen, die
Karte blieb bis zur Präzisierung stehen und «Altstadt» löste nur eine neue
Grundstückssuche und den Zoom aus. Das Modell und die Altlasten-Suche liefen
dabei live. Im Browser wurden auch die Wassersuche, Layer anzeigen und
wieder entfernen, die Fachantwort `Au` sowie eine verneinte Suche und eine
hypothetische Zoomfrage ohne Kartenänderung geprüft. Ein früherer Live-Lauf
hatte beim Formulieren einer Rückfrage einen Timeout der Inferenz-API.

## Historische README-Diagramme zur Browser-Tool-Schleife

Die unabhängige Nachprüfung von `45800190fcb22912dbb74aeb5b5ab4cfffab6021`
mit OpenCode 2.0.28 und `deepseek/deepseek-flash` ergab **PASS**. Sie
bestätigte die Registrierung der Aufträge in der ersten Runde, den separaten
POST je Suchaufruf und die Anzeige der Kartenbestätigungen nach der
Tool-Schleife. Beide Mermaid-Diagramme wurden in draw.io gerendert und
visuell geprüft. `git diff --check` war erfolgreich. Die Darstellung im
GitHub-Renderer und neue Live-Tests lagen ausserhalb des Dokumentationsreviews.
Der Umbau der Chat-Orchestrierung in Commit `207ee67` ersetzte die
Mermaid-Diagramme durch die Ablaufbeschreibung in der Haupt-README.

## Chat-Orchestrierung in FastAPI

Basis `8b35a19fd05ca63d4c0d7bc9d7003a27746ed65a`.

Unabhängige Reviews mit OpenCode 2.0.28 und `deepseek/deepseek-flash`.
Der Erstreview von `207ee6773e89b47528d7fdaaa005a7f18d0e7235` ergab
**FAIL**. Die Nachprüfungen
`2ab20491f66f2e7e2773c9d2e05a0ac5c886c783` und
`5eff16c7943d0f7783663c63e858075731152892` bestätigten die begrenzte
Trefferliste und die korrigierte Adresssuche. Die Korrekturen erhalten
offene Aufträge bei vorübergehenden Fehlern, binden Treffernummern an
ihren Auftrag und begrenzen die Zahl offener Rückfragen auf acht.
Eine Suche mit einem Alternativbegriff liefert nur Treffer, die das
Modell dem ursprünglichen Thema zuordnet.
Die technische Nachprüfung von `01f42082fe4ff65822111bf267d88886c40a8eae`
ergab **PASS** mit 31 Python- und 34 Node-Tests. Die abschliessende
Prompt-Nachprüfung von `03ab2abb9c090400de4a5ed391833bb70571dc37` ergab
ebenfalls **PASS**.

Lokal bestanden 31 Python-Tests, 34 Node-Tests, gezieltes ESLint und der
Produktionsbuild. Webpack meldete Grössenwarnungen für das QWC2-Bundle.
Im Live-Test mit Chrome, Infomaniak und geo.so.ch hatte jede der folgenden
Nachrichten genau einen Browser-POST an `/assistant-api/v1/chat`.
Die Zeiten stammen aus zwei Durchläufen vom Absenden bis zur UI-Prüfung.

| Auftrag | Modellaufrufe | Geo-Werkzeuge | Browser | Ergebnis |
|---|---:|---:|---:|---|
| Langendorfstrasse 19b, Solothurn | 1 | 1 | 5,4–5,9 s | EPSG:2056 `[2605899, 1229278]`, QWC2-Massstab 1:945 |
| Grundstück 2084 suchen und Karte stehen lassen | 1 | 1 | 3,6–4,2 s | Ein auswählbarer Treffer, Mittelpunkt unverändert |
| Altlasten laden und zu Grundstück 2084 zoomen | 1 | 3 | 3,9–14,5 s | KBS aktiv, Zoom auf `[2607721, 1228805, 2607775, 1228863]` |
| Grundstück 123 in Messen | 1 | 1 | 2,6–3,6 s | Vier auswählbare Treffer und Rückfrage |
| Rückfrage mit «Brunnenthal» beantworten | 1 | 1 | 1,5–3,3 s | Erneute Suche und Zoom auf die bestätigte Grundstücksausdehnung |
| Gewässerschutzbereich am Klosterplatz 1 | 2 | 3 | 2,7–7,0 s | Data Service liefert `typ = Au` |
| Karten zu Wasser und Grundwasser suchen | 3 | 2 | 12,0–32,7 s | Im abschliessenden Durchlauf fünf Layer je Thema |

Ein separater Chrome-Test prüfte mit simulierten Chatantworten und echter
QWC2-Karte die Befehlsreihenfolge, Kartenabfragen nach einer Aktion, Zoom
ohne Massstab, Abbruch und Themenwechsel bei verspäteter Antwort.
Die direkten Aktionen **Details** und **Anzeigen** für Gemeindegrenzen
funktionierten mit je einem Geo-Aufruf.
Die Auftragsfolge «Gehe bitte zur Adresse» und danach
«Langendorfstrasse 19b in Solothurn» ergab zuerst eine Rückfrage mit null
Geo-Werkzeugen, dann den bestätigten Punkt mit einem Modellaufruf und
einem Geo-Werkzeug. In einem früheren Kontrolllauf lief der Modellaufruf
in die Provider-Zeitgrenze.
Der Kartenmassstab von 1:945 ergibt sich aus den verfügbaren Zoomstufen
für die angeforderten 1:1000. Geo-Werkzeuge werden pro Chat-Zug gezählt.
Der separate Zugriff auf die Themenkonfiguration beim Start des
Suchcaches ist darin nicht enthalten.
Die vollständige frühere Messreihe mit zehn Fachfragen wurde nicht wiederholt.

## Gemeinsame Limits und FastAPI-Schemas

Basis `928b799ae9eecc18e2ccde1bbd8edf87a6bd868e`, geprüft
`9a4d015b428ca8d27d6ff197d9b9e702ff5fc6c9`. **PASS** mit OpenCode 2.0.28
und `deepseek/deepseek-flash` im separaten Worktree. Der Review führte
31 Python- und 34 Node-Tests aus. Der lokale Vergleich mit der Basis
ergab identische JSON-Schemas für die fünf Geo-Aufrufe, beide
Modellwerkzeuge und beide API-Anfragemodelle.

Beide Docker-Images wurden gebaut und lokal gestartet. Proxy und FastAPI
gaben bei 131’073 Bytes HTTP 413 zurück. Bei 131’072 Bytes erreichte die
Anfrage jeweils die Inhaltsprüfung. Chrome bestätigte den Zoom zur
Langendorfstrasse 19b auf `[2605899, 1229278]` in EPSG:2056 mit einem
Chat-POST und einem Modellaufruf. **Details** zum Kataster der belasteten
Standorte lieferte die Layer-ID `ch.so.afu.altlasten.standorte` über einen
direkten Geo-Aufruf. Beim Ranking der Gemeindegrenzen antwortete Infomaniak
zweimal mit HTTP 503. Webpack meldete die Grössenwarnungen für das QWC2-Bundle.

## Abnahme für main

Basis `f3d8e9972a5de131d1ab8dfd978901c2583f3b46`, FastAPI-Stand
`a8bc76ac8171b8e7aae54a176e5144a3da1dfc82`. **PASS** im unabhängigen
OpenCode-Review mit Version 2.0.28 und `deepseek/deepseek-flash`. Der
Reviewer führte 31 Python- und 34 Node-Tests aus. Die strikte Prüfung
der Zielwörter kann eine vom Modell umformulierte Absicht mit
`502 invalidModelResponse` zurückweisen.

Die lokalen 31 Python- und
34 Node-Tests bestanden. Beide Docker-Images wurden gebaut und gestartet.
Bei 131’073 Bytes lieferten Proxy und FastAPI HTTP 413. Bei 131’072 Bytes
erreichte die Anfrage jeweils die Argumentprüfung.

- Die Langendorfstrasse 19b wurde mit einem Chat-POST und einem Modellaufruf
  in 8,8 Sekunden bei `[2605899, 1229278]` in EPSG:2056 zentriert.
- Der kombinierte Auftrag aktivierte das Altlasten-Kataster und zoomte
  auf die Ausdehnung von Grundstück 2084 in Solothurn. Ein Chat-POST,
  ein Modellaufruf und drei Geo-Werkzeuge dauerten zusammen 20,1 Sekunden
  bis zur UI-Prüfung.
- **Details** zum Altlasten-Kataster lieferte die verifizierte Layer-ID
  `ch.so.afu.altlasten.standorte` mit einem direkten Geo-Aufruf.
- Das Live-Ranking zu Gemeindegrenzen lieferte in diesem Lauf drei
  Katalogtreffer mit zwei Modellaufrufen. Der zuvor dokumentierte
  Provider-Fehler HTTP 503 trat in diesem Lauf nicht auf.

## Experimentelles Java-25-Backend auf der früheren Chat-Schnittstelle

Basis `8b35a19fd05ca63d4c0d7bc9d7003a27746ed65a` von
`codex/model-gis-intents`. OpenCode 2.0.28 mit
`deepseek/deepseek-flash` meldete **PASS** für
`1ac9feb0197e33a1ae2d6f68e6b11648594dcea5` mit kleineren Befunden.
`55fb6fdf1f4e390458f648e65e8e438e95b9b7ec` korrigierte den
`Host`-Abgleich und erhielt **PASS**. Danach wurden System- und Objekt-Prompt,
Diagnose-Zeitstempel und Tests für veröffentlichte Objektbezeichnungen ergänzt.
Das abschliessende Review von `670b2a0e743a2b314479f8c947674b5c0916e9fc`
ergab **PASS** ohne Produktbefunde. Es wiederholte alle 13 Java-Testgruppen
mit 76 HTTP-Vergleichen.
Beim ersten Review führte eine Portkollision einmal zu einem unbeabsichtigten
Modellaufruf über das bestehende FastAPI. Der Reviewer meldete keine Offenlegung
von Zugangsdaten.

Lokal bestanden 13 Java-Testgruppen mit 76 kontrollierten HTTP-Vergleichen,
23 Python-Tests und 43 Node-Tests. Eine zusätzliche Warteprobe mit dem
HTTP-Fixture ergab für beide Backends nach 25 Sekunden
`504 providerTimeout`. JBang, Fat-JAR, das portable JAR mit aktivem
Leyden-Cache und das macOS-arm64-Native-Image wurden gestartet.
Der Test mit den drei Exporten verifizierte Health, fünf Geo-Werkzeuge,
Intent-Ablehnung, Infomaniak-Tool-Calling und die Chat-Diagnostik.

Im Live-Browser bestätigten LayerTree und QWC-URL den Altlasten-Layer.
Der Kartenausschnitt umfasste Grundstück 2084 in Solothurn. Bei kontrolliert
mehrdeutigen Grundstücken blieb der Layer nach der Rückfrage geladen. Nur die
Objektsuche und der Zoom wurden fortgesetzt. Die Fachabfrage am Klosterplatz 1
lieferte `Au`. Der negierte Zoom-Befehl erhielt in beiden Backends
`502 invalidModelResponse` ohne Kartenänderung. Eine hypothetische
Zoomfrage änderte die Karte ebenfalls nicht.

Live geprüft wurden die genannten Kartenfälle. Lasttests und Native-Builds
auf anderen Betriebssystemen standen aus. Die dokumentierten Abweichungen
bei syntaktisch ungültiger Modellantwort und der Java-Grössenbegrenzung
galten für diesen Stand. [Startbefehle und Messwerte](../assistant-java/README.md)

## Java 25 mit serverseitiger Chat-Orchestrierung

Integrationsbasis `979283ed29f3af19a2c8ead6ddf67314c1444ac3`, FastAPI-Referenz
`abdfa1fcf6ad16219c2a080fd5aa2e3cab4efc58` auf `main`. Unabhängig geprüft
`e21f44fabdd7b6b39c2c9b686d7a5aa6d016d4cb` mit OpenCode 2.0.28 und
`deepseek/deepseek-flash`. Ergebnis **PASS** mit 16 Java-Testgruppen und
79 kontrollierten HTTP-Vergleichen. Die Anmerkungen zu zusätzlichen
Request-Feldern und Logging wurden am Python-Code abgeglichen.
FastAPI verbietet Zusatzfelder ebenfalls und protokolliert die beiden
POST-Routen.

Lokal bestanden dieselben Java-Paritätstests sowie 31 Python- und
34 Node-Tests. Der Produktionsbuild von QWC2 meldete die bekannten
Grössenwarnungen. QWC2 über den vorhandenen Proxy und Java erreichte
die Langendorfstrasse 19b in 8,2 Sekunden mit einem Browser-POST und
einem Modellaufruf. Der kombinierte Altlasten- und Grundstücksauftrag
brauchte 7,4 Sekunden mit einem Browser-POST, einem Modellaufruf und
drei Geo-Werkzeugen. **Details** für das Altlasten-Kataster lieferten
die Katalog-ID über einen direkten Geo-Aufruf.

JBang, Fat-JAR, Leyden mit aktivem AOT-Cache und macOS-arm64-Native-Image
lieferten Health, alle fünf Geo-Antworten und einen echten Adresszoom
mit Diagnosezählern. Die Messung umfasst fünf Starts je Artefaktvariante.
Java begrenzt die Providerantwort zusätzlich auf 4 MiB. Lasttests und
Native-Builds auf anderen Plattformen stehen aus.
[Startbefehle und Messwerte](../assistant-java/README.md#messung)

## Architektur-Dokumentation für FastAPI und Java

Basis `33538d975ba13d3f8cebfddd5c1194965a5c02f9`, geprüft
`d17f30f86743e0e90045c58b6313b3b0caa5be76`. **PASS** mit
OpenCode 2.0.28 und `deepseek/deepseek-flash`. Proxy-Routen,
Java-Port, Tool-Schemas, Ressourceneinbindung und historische Zuordnung
der Mermaid-Diagramme wurden mit dem Code und der Git-Historie
abgeglichen. Lokal bestanden `git diff --check` und die Prüfung von
20 lokalen Links und Markdown-Ankern. Der Diff betrifft die Dokumentation.

## P1 · Fachliche Zuverlässigkeit

Basis `4d9b72ee5d983b2f4b22ec0e40f52e1191a6a9bf`, geprüfter Code
`15ed8c432a3bbdaa028aa7fb7fd43855f79321f6`. **PASS** mit OpenCode
2.0.28 und `deepseek/deepseek-flash` nach zwei Korrekturcommits.
41 Python- und 40 Node-Tests, ESLint, Produktionsbuild und sechs reale
Infomaniak-/QWC2-Abläufe bestanden. Grenzen bleiben Java-Parität, Dialogbezüge,
getrenntes Ausblenden und Entfernen sowie die Prüfung einzelner WMS-Bilder.
[Abschlussbericht mit Befunden, Warnungen und Originalausgaben](p1-fachliche-zuverlaessigkeit.md)

### Abschluss der Darstellungskorrekturen

Basis `0640bf1b2783776abbaa1d5cf905cf27e3ef6b70`, geprüfter Code
`8fc472bf37f97631f88170ffbe8cebaae5593c26`. **PASS**, Exit 0, mit
OpenCode 2.0.28 und `deepseek/deepseek-flash` über die direkte DeepSeek API.
41 Python- und 43 Node-Tests, ESLint und Produktionsbuild bestanden.
Im gebauten Chromium-Client wurden Budgetierung und Metadatenhinweise
mit kontrollierten Antworten geprüft. Der echte Details-Aufruf für
Gemeindegrenzen war erfolgreich. Der einzige offene Reviewpunkt betraf
die Dokumentation und ist mit diesem Nachtrag erledigt.
[Abschluss und Originalausgabe](p1-fachliche-zuverlaessigkeit.md#abschluss-der-beiden-darstellungskorrekturen)

## P2 · Dialogfortsetzung

Basis `68a877acce8d64ed094afd152355cefbb711f9da`.
Erstreview von `d648f86f59cdd0527230fdeb7794d77b1c1cd2b4`
mit OpenCode 2.0.28 und `deepseek/deepseek-flash` über die direkte DeepSeek API.
**FAIL**, Exit 1. OpenCode reproduzierte den Datensatzwechsel durch eine
Ordnungszahl bei der Ortsklärung und identifizierte Zustandsverlust bei
einer QWC2-Themenkatalogaktualisierung. Die Korrektur schliesst die
Datensatzauswahl bei festgelegtem Datensatz ab und begrenzt die
Invalidierung auf einen tatsächlichen Themenwechsel.
Die Nachprüfung von `6f6232c675fdb3c6f0cad6f0b76bdd43850b3b94`
ergab **PASS**, Exit 0, und wiederholte beide Offline-Suiten. Ein weiterer
gezielter Fix schützt den gewählten Datensatz, wenn das Modell beim
Ergänzen des Orts einen Suchbegriff mitliefert.
Die abschliessende Nachprüfung von `fd2537e87f042cfaf859ef22324bc341722d0eba`
ergab **PASS**, Exit 0, mit dem Einzeltest, 47 Python-Tests und
zusätzlichen Gegenproben zum Fortsetzungsumfang. Dies war der Funktionsstand
der ersten P2-Abgabe. Danach folgten Testformatierung und Dokumentation.

Lokal bestanden 47 Python- und 45 Node-Tests, ESLint, Produktionsbuild,
`git diff --check`, die kontrollierten QWC2-Abläufe und drei echte
Infomaniak-/Solothurn-Dialoge. Der Live-Klick benötigte null Modellaufrufe
und liess Layerliste und Kartenausschnitt gleich.
[P2-Bericht und Originalausgaben](p2-dialogfortsetzung.md)

### P2-Abschluss · Thema, Adresse und Abbruch

Basis `d9543e1739f10bd754b67abbb9c721b8bd196eb0`.
OpenCode 2.0.28 mit `deepseek/deepseek-flash` über die direkte DeepSeek API
prüfte zuerst `08feed4c1e3a295e150884bdb766794c048ca0d4`. **FAIL** wegen
eines alten Fachabrufs bei einer teilweise deklarierten Themenkorrektur
nach Auswahl per Datensatz-ID. Die Korrektur erhält die neue Adresse und
fordert die fehlende Datensatzauswahl an. Der genaue Ablauf und der
Exit-Status des Startskripts stehen im Bericht.

Die Nachprüfung von `8c19d5de4ff38852415e9e8f936708bd57e60004` ergab
**FAIL**, Exit 0, für die Variante «Stattdessen Bauzonen …» mit reiner
Adressdeklaration. Die Prüfung von `a36c9b0d1febccefbb7ab265b59cb2faf29c2a3b`
ergab **FAIL**, Exit 0, wegen fehlerhafter Klärung bei einer höflichen
Ortsantwort oder einer Adresse mit einem unabhängigen Begleitauftrag.
Die Korrektur prüft die ausdrückliche Änderung am betreffenden Teilauftrag.
Die Nachprüfung von `240bf744477ec89954a1fc4abe9f3a194ece770d` ergab
**FAIL**, Exit 0, weil ein Themenwechsel ohne Korrekturwort wieder zum alten
Fachabruf führen konnte. Der zugehörige Regressionstest ist wieder enthalten.
Die kurzen Ortsantworten und die Datensatzklärung werden gemeinsam geprüft.

Die lokalen Nachweise umfassen 49 Python- und 46 Node-Tests, ESLint,
Produktionsbuild, Diff-Prüfung, kontrollierte QWC2-Clientabläufe und einen
echten Infomaniak-/Solothurn-Dialog zur Teiladresse am Klosterplatz 1.

Die letzte Nachprüfung von `062f3e12987a4ee88f42c972db3d41176f68ecf4`
ergab **PASS**, Exit 0. Alle gezielten Gegenproben, beide Testsuiten und die
Diff-Prüfung bestanden. P2 ist zur Übernahme bereit. Der niedrige Hinweis
zu weiteren Grußformeln bleibt im Abschlussnachtrag dokumentiert.
[Abschlussnachtrag und Originalausgaben](p2-dialogfortsetzung.md#abschluss-der-drei-fortsetzungsfehler)

### P2-Auswahlkorrektur nach `datasetUnavailable`

Basis `c1713668e1b51ea138d0d282cbdb255f0aa80613`, geprüfter Funktionscommit
`a27932e3260fb09b9b5fb08b855379d70c05b108`. **PASS**, CLI-Exit 0, mit
OpenCode 2.0.28 und `deepseek/deepseek-flash` über die direkte DeepSeek API.
Die Regression am Chatendpunkt scheiterte auf der Basis und bestand mit
der Korrektur. Lokal und im unabhängigen Review bestanden alle sieben
gezielten Chat-Tests, 49 Python-Tests und die Diff-Prüfung. Ein vollständig
als Korrekturziel genannter, eindeutig gebundener Kandidat wird am gespeicherten
Punkt abgefragt. P2 ist zur Übernahme bereit.
[Nachweise, Aufruf und Originalausgabe](p2-dialogfortsetzung.md#auswahlkorrektur-nach-datasetunavailable)

### P3 · Fachabfrage und Unicode

Basis `e4314a66b0af4b78c215854e2d55e72217a68b1b`, Funktionscommit
`0585a05d619da8d78656dbfc7d396c8deab888c8`. Die Punkt-Fachabfrage nutzt
einen direkten Pfad mit der bestehenden Katalogauswahl und Ortsauflösung.
NFC vereinheitlicht Adresswörter, Suchtext und den Vergleich mit Dienstlabels.

Auf der Basis scheiterten drei Unicode-Teilfälle über `/api/v1/chat`.
Gemischte Eingabe und Deklaration ergaben zweimal HTTP 502. Das zerlegte
Dienstlabel führte zur Rückfrage. Mit der Korrektur verwenden alle vier
Varianten denselben LV95-Punkt und dieselbe Datensatz-ID bei je einem Modell-
und zwei Geo-Aufrufen. Lokal bestanden 13 gezielte HTTP-Tests, alle 50
Python-Tests im Compose-Container und `git diff --check`.

Live zentrierte QWC2 mit Infomaniak `Qwen/Qwen3.8-27B-FP8` auf Klosterplatz 1
in Solothurn bei LV95 `[2607600, 1228517]` und 1:945. Nach der Katalogrückfrage
lieferte der Klick auf `ch.so.afu.gewaesserschutz.bereiche` ein Objekt mit
`typ = Au` bei null Modell- und zwei Geo-Aufrufen. Die Karten-URL mitsamt
Zentrum, Massstab und Layern war vor und nach der Fachabfrage identisch.

OpenCode 2.0.28 mit `deepseek/deepseek-flash` über die direkte DeepSeek API
ergab **PASS**, CLI-Exit 0. Aufruf
`opencode run --standalone --model deepseek/deepseek-flash --file ../Auftrag.md "$(cat ../Reviewauftrag.txt)"`
im isolierten Checkout mit beiden SHA-Werten im Reviewauftrag. Der Reviewer
reproduzierte den Basisfehler und bestätigte die gezielten Prüfungen und die
50 Python-Tests. Die zusätzliche Koordinatengegenprobe bleibt enthalten, weil
sie die geforderte Bindung einer gültigen Koordinate an den Eingabetext prüft.
Alle Pflichtprüfungen sind abgeschlossen. Die Rohdatei enthält die Leerzeichen
am Zeilenende aus der CLI-Ausgabe.
[Unveränderte OpenCode-Ausgabe](reviews/p3-0585a05.txt)

### QWC2-Suchmarkierung für Objekttreffer

Basis `370e0d86bc6e17d03f55f636b08ed61080e65fcc`, Funktionscommit
`463566786bf4a7f7df8996dbf18def348db7466c`. Unabhängiges Review im
isolierten Checkout mit OpenCode 2.0.28 und `deepseek/deepseek-flash`
über die direkte DeepSeek API ergab **PASS**, Exit 0. Lokal und im Review
bestanden 50 Python- und 47 Node-Tests sowie die Diff-Prüfung. Lokal bestanden
ESLint und der Produktionsbuild mit drei Webpack-Grössen- und Performancewarnungen.

Chromium mit Infomaniak, FastAPI und den kantonalen Diensten zeigte den
Tropfen für Langendorfstrasse 19b, die Polygone für Grundstück 2084 und
Gemeinde Solothurn sowie die Strassenachse Langendorfstrasse. Für Grundstück
123 in Messen wechselte **Anzeigen** zwischen zwei Polygonen ohne weiteren
Chat-Aufruf. Bei EGID 333333 wählte das Modell einmal den Eingangsfilter.
Mit «Gehe zu EGID 333333. Suche ohne Filter.» erschien der Gebäudeumriss.

Kontrollierte Browserläufe mit gespeicherten Chatantworten prüften die
Übereinstimmung mit dem nativen Adressmarker, verspätete Antworten,
Kartenklick, Abbruch, Wechsel zu eBau, fehlende IDs, HTTP 503 und die
unveränderten LV95- und Fachabfragewege. Die Auswahl bleibt aus der
Layerliste ausgeblendet. Alte Suchparameter werden entfernt, damit beim
Neuladen kein früherer Treffer erscheint.

Reviewhinweise ohne Blocker bleiben dokumentiert. Die Auswahlprüfung nutzt
das von QWC2-LTS ersetzte Feature-Array und wie die Layerbefehle den gesamten
Themenzustand. Bei dessen Erneuerung kann nur der Tropfen bleiben. Der Abruf
läuft unabhängig vom abgeschlossenen Chat bis zu zehn Sekunden. Der Browser
verwendet den von FastAPI geprüften Feldnamen. Der Test für verspätete
Antworten lief im Browser ausserhalb der Testsuite. Java blieb ungeprüft.

### Höhe der Chat-Eingabe

Basis `0138b337e8fdef32b3830714bcef6c6f541f60d6`, geprüft
`94af2d5c812de32f59fc71d8c0a8d7e4dbaef07c`. **PASS** im unabhängigen
OpenCode-2.0.28-Review mit `deepseek/deepseek-flash`. Lokal und im Review
bestanden 47 Node-Tests und die Diff-Prüfung.

Chromium, Firefox und WebKit bestätigten zwei bis fünf sichtbare Zeilen,
Scrollen ab Zeile sechs, automatischen Umbruch, Schrumpfen und Zurücksetzen
nach dem Senden bei breitem und schmalem Fenster. In Chromium führte die
eingefügte sechszeilige Live-Anfrage zu Grundstück 2084 in Solothurn.
Die erste Version blieb ohne `field-sizing` bei zwei Zeilen stehen.

### Chat-Eingabe ohne natives `field-sizing`

Basis `2f85a2a0351d0b6b73f1cff5b6a479457dfc036e`, geprüft
`f6ed0e30a8bbcb0a43be253f53cdedf40a727275`. Unabhängiges Review mit
OpenCode 2.0.28 und `deepseek/deepseek-flash` ergab **PASS**. Lokal und
im Review bestanden 47 Node-Tests und die Diff-Prüfung, lokal auch ESLint.

In LibreWolf 149.0.2-2 blieb die Eingabe zuvor bei 39 px. Nach der Korrektur
ergaben zwei bis fünf automatisch umgebrochene Zeilen 39, 56, 72 und 88 px.
Die sechste Zeile scrollte bei 88 px. Löschen, Breitenwechsel, erneutes
Öffnen und die Live-Anfrage zu Grundstück 2084 mit anschliessendem Rückgang
auf 39 px bestanden. Firefox 162 mit und ohne `field-sizing`, Chromium und
WebKit bestätigten die Zeilengrenzen. Diese Browserprüfungen liefen separat
von der Node-Suite. Bei alten Browsern ohne CSS-Einheit `lh` ist die
Höhenbegrenzung ungeprüft und kann entfallen.

### Architekturaudit der KI-Integration · 13.12.2026

[Bericht](architecture-audit.md) und [Fragenkatalog](architecture-audit-cases.md)
auf Produktbasis `31effaeeebcc9835f65cd8a9fccdf2db6d2b2c3c`. Keine Produktänderung.

OpenCode 2.0.28 mit `deepseek/deepseek-flash` über die direkte DeepSeek API,
jeweils frischer isolierter Klon und Standalone-Sitzung. Das unabhängige
Review von `20aaafc94552fdda056c04d2074b1d2d411f28a1` ergab **PASS**.
Sechs Hinweise betrafen den Zeitpunkt der Festlegung, Zählerherkunft,
Dienstbelege, Fachthema und Kartenthema, Fallbezeichnungen und Bewertung.
Die gezielte Nachprüfung von `2a93fc6564271375652994e5555117ad7e941e11`
gegen den Erstcommit ergab **PASS**. Alle sechs Punkte sind geklärt.
Die Nachprüfung bestätigte 36 Fallzeilen und unveränderte Messwerte.
Die Zeit der Festlegung ist lokal protokolliert. Eine verblindete
Zweitbewertung und erneute Live-Ausführung durch den Reviewer gab es nicht.
Die exakte Adressprüfung war bereits in `0e5ef06` angelegt. P1 vereinheitlichte
die Auswertung für Navigation und Fachfragen.

Lokal bestanden 50 Python-Tests ohne Modellzugangsdaten, 47 Node-Tests und
der Produktionsbuild mit drei bekannten Webpack-Grössenwarnungen. Chromium
prüfte 30 Szenarien und sechs Wiederholungen mit QWC2, Infomaniak
`Qwen/Qwen3.8-27B-FP8` und geo.so.ch. 44 Nachrichten, 57 Modell- und
49 Geo-Werkzeugaufrufe. Die 18/20 vergleichbaren Einzelaufgaben und 2/4
vollständigen Dialoge beziehen sich auf die Erstläufe. Die Stichprobe
umfasst ein Modell und ein Kartenthema. Bei 13 Nachrichten mit Ranking
fehlen die Tokenzahlen der ersten Inferenz. Java und Architekturvarianten
wurden nicht live verglichen.

## Variante B · FastAPI und QWC2

Ausgang `4909f1a`, [Fälle](variant-b-cases.md) in `5a96143`.
Unabhängige Prüfungen mit OpenCode 2.0.28 und `deepseek/deepseek-flash`
in separaten lokalen Klonen. Der Reviewer las Code, Aufrufer und Tests.
Die Ausführung der Tests und Browserabläufe erfolgte separat.

- B0 `7702444` und Nachprüfung `d586346` gegen `4909f1a` **PASS**.
  Nullwerte für Auswahlklicks ergänzt. SDK-Wiederholungen waren bereits aus.
- B1 `7c81726` und B2 `66e1f6d` gegen `d586346` **FAIL**.
  Zuordnung der Aktionsprüfung auf Auftragsnummern umgestellt. Die
  Geometrie kann fehlende Ansichtsgrenzen für den Zoom liefern.
- B3 `b293068` gegen `66e1f6d` **PASS**. B4 `05b6f35` gegen `b293068`
  und B5 `c690816` gegen `d586346` **FAIL**. Nachgebessert wurden die
  Anzeige bei fehlgeschlagenen Flächenabfragen, die Rückfrage bei
  unvollständigen Bedingungen und der Ortsnachtrag zu Grundstücksnummern.
- `395fffd` gegen `c690816` **FAIL** wegen verbleibender offener Aufträge
  bei Auswahlwechsel. Nachprüfung von
  `9a90597b7fb0271e2826b57db419012912de89b5` gegen `395fffd` **PASS**.
  Der Client verwirft zugehörige Einträge und erhält unabhängige Ergebnisse.

62 Python-Tests, 51 Node-Tests, ESLint der betroffenen Plugin-Dateien,
Compose-Konfiguration und Produktionsbuild bestanden. Drei Webpack-Warnungen
zur Bundlegrösse und Optimierung. [Live-Vergleich und Nachprüfungen](variant-b.md)
mit Infomaniak, geo.so.ch und Chromium. Im Browser zusätzlich Einblenden,
Ausblenden, Reaktivieren und Entfernen über URL und LayerTree geprüft.
Die native Auswahl wurde bei verzögerter, kontrollierter Chatantwort
aufgehoben. Keine veraltete Bestätigung oder offene Aufgabe im Folgezug.

Ein Modell und ein Kartenthema. Auf dem letzten Codecommit nur gezielte
Nachprüfungen. Java, andere Modelle und ein Live-Themenwechsel während einer
laufenden Aktion wurden in dieser Phase nicht geprüft.

Dokumentation `29f6dd9` gegen `9a90597` **FAIL** wegen unklarer
Vergleichsgruppen, Bezugspunkte und Zählweise der Auswahlklicks.
Nachprüfung von `0e3d1aea6889bfc547c83049aa3bdac39896f6df` gegen
`29f6dd9` mit den Messzusammenfassungen **PASS**. Die Nachprüfungen
ersetzen die 17/20 und 11/12 des vollständigen B-Laufs nicht.

## Konsolidierung B8–B11 · 13./14. Dezember 2026

Eigener Branch ab `97cb8a9`. Unabhängige OpenCode-2.0.28-Sitzungen mit
`deepseek/deepseek-flash` in lokalen Klonen ohne `.env`. Die Reviews lasen
Diff, Aufrufer und Tests bzw. Auszüge der Messungen. Die Laufzeitprüfungen
erfolgten separat im Hauptprojekt.

- B8 `95eeb8d` gegen `97cb8a9` **PASS**. Der Vergleich I3 nennt das
  grössere Grundstück. Die Wertung folgt dem vorab definierten Vergleichsziel.
- B9 `377d6f9` gegen `95eeb8d` **FAIL**. Die Nummernwahl bei älteren
  Layerfragen war blockiert. B10 berücksichtigt zusätzlich die tatsächliche
  Objektart vor der automatischen Auswahl. Fehlende Typen bleiben ungewiss.
- Gesamtprüfung von B9 und B10 `b8e99b6` gegen `95eeb8d` **FAIL**.
  Auftrags- und Listenkennung waren verwechselt. Zusätzliche Zahlen in der
  Nachricht konnten gültige Suchbegriffe blockieren.
- Punktkorrektur `1b492bc` gegen `b8e99b6` **FAIL**, weil bei einer
  Adresskorrektur wiederholte Koordinaten erhalten blieben. Nachprüfung
  `e139ae0` gegen `1b492bc` **PASS**. Liefert das Modell nur eine
  Koordinate, ist weiterhin eine Rückfrage möglich.
- Listenauswahl und Zahlenprüfung `0f83f06` gegen `e139ae0` **FAIL**.
  Eine erfolglose Layersuche durfte auf fremde Treffer zurückgreifen.
  Eine ausgeschlossene Nummer konnte in der Suchanfrage verbleiben.
- Für `b43834d` gegen `0f83f06` ergaben zwei Prüfungen **FAIL** und
  **PASS**. Beide sehen den Fortsetzungspfad geschützt und eine mögliche
  Auswahl aus der letzten Liste ohne `resume`. Das zweite Review wertete
  dies als eigenständige Wahl. Der Client kann diese frühere Liste
  tatsächlich mitsenden. Das lokale Nachspielen bestätigte die Übernahme
  einer fremden Layer-ID und eine unnötige Rückfrage bei umgestellter PLZ.
  Beide Befunde werden als relevant gewertet.
- Nachprüfung `89e2743` gegen `b43834d` **PASS** nach einer ersten
  Sitzung ohne Schlussurteil. Geprüft wurden die Herkunft der Nummern,
  Auswahl mit und ohne `resume`, überlappende Titel und redundante
  Paarangaben. Eine PLZ am Anfang des Modell-Suchtexts oder eine offene
  Kartenaktion neben einer Nummernwahl kann eine Rückfrage auslösen.

Lokal 62 Python-Tests in B8, 64 in B9, 71 am Messstand und 73 nach
Korrektur. Die vier zuletzt bearbeiteten Fehler scheiterten vor dem Fix.
51 Node-Tests, ESLint für die Chatdateien, Compose-Konfiguration und
Produktionsbuild bestanden. Webpack meldete drei Grössen- und
Leistungswarnungen. Geprüft mit echtem QWC2, Thema `default`, Chromium,
Infomaniak und Solothurner Diensten. Die [Messung](variant-b.md)
verfehlte die Vergleichsziele. Eine Modellanfrage in O4 brach ab.
Auf dem letzten Produktstand nur gezielte Gegenproben. Keine neue
Vollmessung, Prüfung anderer Modelle, Live-Themenwechsel oder Java-Änderung.

B11-Bericht `a7f79c1` gegen `89e2743` **PASS**. Das unabhängige Review
bestätigte die Summen einschliesslich des abgebrochenen O4-Aufrufs und
die getrennte Wertung von Erstversuchen, Wiederholungen und Gegenproben.
Es prüfte die Messauszüge ohne eigene Live-Aufrufe. Die fachlichen
Abnahmeziele bleiben verfehlt.
