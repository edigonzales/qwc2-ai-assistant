# P1 · Fachliche Zuverlässigkeit

## PR-Beschreibung

Ein einzelner sichtbarer Adresstreffer oder eine gekürzte Modellauswahl konnte
das falsche Ziel festlegen. Erfolgreiche Aktionen verdeckten teils andere
Ergebnisse. FastAPI prüft jetzt Adresse und Layerwahl vor der Ausführung.
Der QWC2-Chat zeigt je Auftrag Suchbezug, Befund, Rückfrage oder Fehler und
bestätigt Kartenaktionen anhand des beobachteten Zustands. Bei einer
Entfernen-Auswahl entfernt der Klick die gewählte Ebene.

G01–G11, 41 Python- und 40 Node-Tests, ESLint, Produktionsbuild und
sechs Live-Abläufe mit Infomaniak und Solothurner Diensten bestanden.
Die Änderungen betreffen den Python-Standardbetrieb und den gemeinsamen
Client. Java-Parität und eine neue Dialogverwaltung bleiben ausgeklammert.

Basis `4d9b72ee5d983b2f4b22ec0e40f52e1191a6a9bf` von `origin/main`.
Geprüfter Produktstand `15ed8c432a3bbdaa028aa7fb7fd43855f79321f6`.
Lokaler Branch `fix/p1-fachliche-zuverlaessigkeit`.

## Fachliche Regeln

- Navigation und direkter, themenunabhängiger Resolver teilen die Suche und
  Auswertung in `find_objects`. Ort, Strasse, Hausnummer samt Zusatz und ggf.
  PLZ müssen passen. Nur ein eindeutiger exakter Treffer mit vollständiger
  Zählung und einem LV95-Punkt genügt. Grundstücke behalten ihre BBox.
- Für Layer gelten eine ausdrücklich genannte und vom Dienst geprüfte ID,
  die konkrete Auswahl oder ein einmaliger vollständiger Katalogtitel im
  ungekürzten Suchergebnis. Gross-/Kleinschreibung und Leerraum dürfen
  abweichen. Bei Aktionen muss der Titel zum Ziel passen, optional nach
  «Layer», «Karte» oder «Ebene». Bei Fachfragen muss er als ganze Wortfolge
  im Ziel vorkommen. Die Reihung kann diese Prüfung nicht ersetzen.
  Bei Rankingfehlern bleiben die Kandidaten zur Auswahl. Im Chat gelten
  weiterhin höchstens zehn Layer und das Limit von 4000 Zeichen.
- Die gemeinsame Darstellung reserviert Platz pro Ergebnis. Sie kennzeichnet
  unvollständige Abfragen und gibt Punktwerte samt Quelle ohne Deutung aus.
  Chat und Direktklick teilen die Rückmeldung der QWC2-Aktion. Eine Bestätigung
  gilt für den Kartenstand, der Abruf aller WMS-Bilder bleibt ungeprüft.

## Regressionen

Am Ausgangsstand bestanden 31 Python- und 34 Node-Tests. Reproduzierbar waren die
Auflösung ohne Ort bei Zähler −1, die automatische Entfernung nach gekürztem
Ranking und die Kollision des Metadatentyps. Die Unterscheidung zwischen 404
und leerer FeatureCollection sowie die QWC2-Zustandskontrolle bestanden bereits.

- `docker compose up -d --build assistant` und `docker compose exec -T assistant env -u INFOMANIAK_API_TOKEN -u INFOMANIAK_PRODUCT_ID -u INFOMANIAK_MODEL python - < assistant/test_chat.py` bestanden mit 41 Tests.
- `npm test` bestand mit 40 Tests. ESLint aus `frontend/node_modules/.bin` für die geänderten JS-, JSX- und MJS-Dateien war fehlerfrei.
- `npm --prefix frontend run build:remote` bestand mit drei Webpack-Warnungen zu Assetgrösse, Einstiegspunkt und Performance. `git diff --check` war für den Produktdiff sauber.

| Gruppe | Geprüfter Pfad und Ergebnis |
|---|---|
| G01–G03 | HTTP-Chat und direkter Geo-Aufruf ohne Thema. Identischer Punkt, Unterscheidung 1/11 und 19/19b, Ort, PLZ, mehrere Adressen, unklare Zählungen, ungültige Punkte und Grundstücksausschnitt. |
| G04–G05 | Einzelner unscharfer Treffer, Rangliste mit Auslassungen, doppelte Titel, explizite Auswahl, Timeout und ungültige Rankingantwort. Ohne Nachweis bleibt die Auswahl erhalten. |
| G06 | 999 mit und ohne Ort liefert bei fremder GB-Nr. 123 keinen passenden Treffer. Die Layersuche kennzeichnet den alternativen Suchbegriff. |
| G07 | Leere FeatureCollection, 404, Dienstfehler, fehlende Attribute, gekürzte Werte und Treffer sind unterscheidbar. |
| G08–G09 | Produktiver Renderer mit acht Resultaten und langem Text. Fehler und Rückfragen bleiben neben Erfolgen sichtbar. Einzel- und Gruppenmetadaten über Chat und Geo, Code S2 ohne zusätzliche Deutung. |
| G10 | Lokale Ausführung, bereits aktive Ebene, Gruppenumfang, fehlgeschlagener Befehl, Abbruch und Themenwechsel. Java-Antwortform ohne neue Kontextfelder im gemeinsamen Client. |
| G11 | Produktiver Auswahlhandler bis zum Executor. Details liest nur, Entfernen bestätigt die richtige Ebene und schliesst genau den zugehörigen Auftrag. |

## Live-Prüfung am 12. Dezember 2026

Chromium mit dem gebauten Client am lokalen QWC2-Server, FastAPI in Compose,
Thema `default`, echte Suche, `weblayers` und Data Service von geo.so.ch.
Infomaniak `Qwen/Qwen3.8-27B-FP8` mit `temperature=0.2`,
`reasoning_effort=none`, `max_tokens=1600`, `tool_choice=required` und
`stream=false`. Aufrufe laut FastAPI-Diagnose, Verlauf vor jedem Fall geleert.

| Ablauf | Beobachtung im Browser | Modellaufrufe |
|---|---|---|
| 1 | Langendorfstrasse 19b in Solothurn zentriert auf 2605899 / 1229278, URL und Anzeige 1:945. | 1 |
| 2 | Ohne Ort stehen Solothurn und Oberdorf SO zur Auswahl. Zentrum unverändert. | 1 |
| 3 | Grundstück 99999999 in Solothurn ohne Treffer. Gleichzeitig Gemeindegrenzen per ID aktiviert, in URL und Ebenenbaum sichtbar. | 1 |
| 4 | `ch.so.afu.gewaesserschutz.bereiche` am Klosterplatz 1, Solothurn, LV95 2607600 / 1228517. Der Dienst lieferte `typ = Au`. | 1 |
| 5 | Chat-Metadaten für die Gruppe Gewässerschutz und zusätzlich die Ebene Gemeindegrenzen. Titel, ID und Beschreibung sichtbar. | je 1 |
| 6 | «Entferne den Layer Grenzen» liefert eine echte Auswahlliste. Details lässt Gemeindegrenzen geladen. Entfernen bestätigt die Entfernung, URL und Ebenenbaum danach leer. | 2, Klicks 0 |

Die allgemeinere Frage nach dem Gewässerschutzbereich am Klosterplatz
führte mit zwei Modellaufrufen zur Rückfrage. Der Suchbegriff entspricht
weder dem Gruppentitel noch exakt «Gewässerschutzbereiche (Gewässerschutz)».
Die Antwort zeigt die Kandidaten mit ID. Die Fachabfrage per ID ist oben belegt.

Nach den Korrekturen wurden 1 und 4, die Auswahllisten, der kombinierte
Auftrag und die allgemeine Fachfrage gezielt wiederholt. Die beobachteten
Aufrufzahlen blieben gleich. Ein separater Abbruchtest nutzte in Chromium
eine vorgegebene Chatantwort und eine verzögerte Layerdefinition. Der erste
Zoom und ein unabhängiger Fehler blieben lesbar. Layeraktivierung und
zweiter Zoom blieben aus. Zwei Anläufe dieses Zusatztests erreichten zunächst
den verborgenen Menüeintrag nicht. Nach Öffnen des Menüs bestand der Test.

## Unabhängiges Review

OpenCode 2.0.28, Provider `deepseek` über die direkte API. Pro Prüfung ein
frischer, isolierter lokaler Klon am Code-SHA ohne Zugangsdaten des
Assistenten. Aufruf mit `opencode run --standalone --model deepseek/deepseek-flash --file Auftrag.md --file Pruefungen.txt "<Reviewauftrag>"`.
Die Anweisung enthielt Basis, SHA, Verifikation vor der Prüfung, Abschnitt 10,
Review-Skills und Offline-Grenzen. Der vollständige Diff lag als `P1.diff` und
über Git vor. Die Originalausgaben enthalten auch CLI-Farbcodes, Leerzeichen
und abgelehnte Shell-Kombinationen aus der eingeschränkten Reviewumgebung.

[Erstprüfung](reviews/p1-3868a55.txt) von `3868a55d1a60f60643fe334f8e32e1eebf994910`
mit **PASS**, Exit 0. Der Reviewer führte 37 Python- und 39 Node-Tests aus.
Build, ESLint und Live-Prüfung erfolgten separat lokal.

| Befund | Entscheidung und Prüfung |
|---|---|
| F1, fremde Filterzeile blockiert Adresstreffer | Behoben. Fremde gültige IDs werden übersprungen. Nur fremde Ergebnisse bleiben unvollständig, defekte Zeilen sind Fehler. Regression mit drei Antwortformen. |
| F2, redundante Aufforderung bei leerer Layersuche | Behoben. Ein kurzer Nullbefund und eine gezielte Rückfrage. |
| F3, fehlende Katalogzählung oder fehlendes `partial` | Behoben. Reale leere Suche mit expliziter leerer Zählerliste geprüft. Fehlende Vollständigkeit sperrt Automatik und Nullbefund. Tests in beiden Schichten. |
| F4, Node meldet `MODULE_TYPELESS_PACKAGE_JSON` | Bewusst belassen. QWC2 extrahiert Übersetzungsschlüssel nur aus JS/JSX. Eine Umstellung des gesamten Pakets auf ESM würde die P1-Grenze überschreiten. |

Zusätzlich verhindert der zweite Commit, dass «Grundwasser» als «Wasser»
eine Punktabfrage auslöst. Die Positivprobe verwendet deshalb den exakten
Pluraltitel im Auftrag. Bei Abbruch während einer Aktion bleiben unabhängige
Ergebnisse erhalten. Ein [Startversuch](reviews/p1-32b8f25-abbruch.txt) der
Nachprüfung mit zusätzlich angehängtem Diff wurde nach über zwei Minuten
ohne Ausgabe abgebrochen (Exit 130, kein Urteil).

Die [Nachprüfung](reviews/p1-32b8f25.txt) von
`32b8f253ea0febc8e540c376ca9e7f081f27bf39` ergab **PASS** für G01–G11,
Exit 0, mit je 40 selbst ausgeführten Python- und Node-Tests.

- R1 ist behoben. Für die Layerzählung zählt nur die eindeutige
  `foreground`-Zeile. Eine zusätzliche fremde Facette wurde im Test ergänzt.
- R2 wurde verworfen. Schon die Basis (`assistant/app.py`, Zeilen 614–620)
  prüft bei einem einzelnen Alternativtreffer dessen Relevanz zum ursprünglichen
  Thema. Der Regressionstest verwirft einen fachfremden Vorschlag. Das
  Entfernen dieses Aufrufs würde das Verhalten ändern.
- R3 ist behoben. Objektbeschriftungen über 160 Zeichen erhalten eine Ellipse
  und `partial`. Der neue Test belegt, dass ein passendes Präfix keinen Zoom
  auslöst.

Am letzten Code-Stand wurden die beiden geänderten Suchpfade zusätzlich
über den Geo-Endpunkt mit den echten Diensten geprüft. Klosterplatz 1 und
Langendorfstrasse 19b lieferten die obigen Punkte. Die Suche nach
Gemeindegrenzen ergab drei Layer, ein künstliches Suchwort null Treffer.
Beide Katalogantworten waren vollständig.

Die [Schlussprüfung](reviews/p1-15ed8c4.txt) von
`15ed8c432a3bbdaa028aa7fb7fd43855f79321f6` gegen die P1-Basis ergab
**PASS**, Exit 0. OpenCode prüfte die beiden Korrekturen im Gesamtdiff,
41 Python- und 40 Node-Tests sowie zusätzliche Zähler- und Längengrenzen.
Die Varianten mit Fremdzähler 7 und exakt 160/161 Zeichen blieben einmalige
Gegenproben. Die eingecheckten Fälle mit Fremdzähler 0 und einem überlangen
Label prüfen dieselben Entscheidungen. Keine blockierenden oder
hochpriorisierten Befunde. Die sechs Browserabläufe wurden während der
Umsetzung geprüft, die Wiederholungen je nach Änderung gezielt ausgewählt.
Die Review-Sitzungen selbst arbeiteten offline mit dem Produkt.

## Grenzen

P1 gilt für das Python-Standardbackend. Java bleibt experimentell und kann
bei Adressen, Ranking und Metadaten abweichen. Kein Java-Build oder
Paritätsnachweis. P2 behält die Dialogverwaltung über Zwischenfragen,
Bezüge im selben Turn, die Intent-Erkennung und getrennte Funktionen für
Ausblenden und Entfernen. Keine Flächenaussage, amtliche Auskunft oder
automatische Rücknahme bereits erfolgter Aktionen.

## Abschluss der beiden Darstellungskorrekturen

Ausgangsstand `0640bf1b2783776abbaa1d5cf905cf27e3ef6b70`. Die alte
Einzelquote verlor in der Acht-Resultate-Gegenprobe bei nur 856 Zeichen
den Fachcode `S2` und den Unvollständigkeitshinweis. Das gemeinsame
4000-Zeichen-Budget wird jetzt erst bei echter Überlänge angewendet.
Status, Quellenbezug und Rückfragen haben Vorrang, verfügbare Fachwerte
nutzen den verbleibenden Platz. Ein eigener Hinweis kennzeichnet
Auslassungen in der Darstellung. FastAPI markiert ausserdem Layer-Metadaten
oberhalb von 120 Titel- oder 1800 Beschreibungszeichen nach der Bereinigung.
Chat und Details-Klick zeigen diesen Hinweis. Die Metadaten- und
Darstellungshinweise sind von der Unvollständigkeit der Fachquelle unterscheidbar.

Die 41 Python- und 43 Node-Tests bestanden, ebenso ESLint für die geänderten
JS-/JSX-Dateien, `git diff --check` und `npm --prefix frontend run build:remote`.
Webpack meldete drei bekannte Grössen- und Performancewarnungen.
Die bestehende Node-Warnung zur Modulzuordnung blieb bestehen.

Chromium am gebauten QWC2-Client bestätigte mit kontrollierten Chatantworten
die gemischte Antwort (1132 Zeichen, `S2`, Adresse, Datensatz und sieben
tatsächliche QWC2-Bestätigungen) sowie die Antwort mit Überlänge (4000 Zeichen
mit Rückfrage, Dienstfehler und sichtbaren Kürzungshinweisen). Gekürzte
Metadaten waren im Chat und nach dem Details-Klick erkennbar. Separat
lieferte der echte Details-Aufruf über FastAPI und `weblayers`
`ch.so.agi.gemeindegrenzen`, Typ `layer`, mit 491 Beschreibungszeichen und
ohne Kürzungshinweis. Die QWC2-Layerliste blieb beim Lesen unverändert.
Diese Prüfungen nutzten keinen Modellaufruf.

OpenCode 2.0.28 prüfte `8fc472bf37f97631f88170ffbe8cebaae5593c26` ab
`0640bf1` in einer frischen lokalen Kopie über die direkte DeepSeek API.
Aufruf mit `opencode run --standalone --model deepseek/deepseek-flash --file Auftrag.md --file Pruefungen.txt "<Reviewauftrag>"`.
**PASS**, Exit 0. OpenCode führte beide Testsuiten und Gegenproben bei
4000 und 4001 Zeichen, mit überlangem Mischresultat und Unicode am Schnitt
selbst aus. Der offene Dokumentationspunkt ist mit diesem Nachtrag
erledigt. Die Detailansicht zeigt den Titel einmal, wenn Such- und
Detailtitel gleich sind. Bei Überlänge kann die Zeile zu fehlenden
Attributen entfallen, der Darstellungshinweis bleibt sichtbar.
Die ergänzende lokale Browserprüfung ist oben dokumentiert.
P1 ist zur Übernahme bereit. [Unveränderte Reviewausgabe](reviews/p1-abschluss-8fc472b.txt)
