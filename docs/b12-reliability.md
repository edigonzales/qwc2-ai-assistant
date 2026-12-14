# B12 · Wie zuverlässig ist Variante B im Stand B8?

## Messgrundlage

Am 14. Dezember 2026 auf `c3bf490` geprüft. Der Git-Dateibaum `6d5e683`
entspricht `97cb8a9`. Der [historische Vergleich mit B11](https://github.com/edigonzales/qwc2-ai-assistant/blob/4a9043b/docs/variant-b.md)
enthält 42/42 bekannte Erstversuche für B8 und 36/42 für den eingefrorenen
B11-Stand `b43834d`. Nur B11 wurde damals auch an K–P gemessen (27/30).
Die späteren Einzelproben auf `89e2743` gehören zu keinem dieser Ergebnisse.

[Wortlaut und Wertung](variant-b-cases.md) wurden vor der Liveprüfung
festgelegt. Vergleichsziele sind 42/42, mindestens 26/30, je 5/5 in den
zehn Wiederholungsfällen und keine unbelegte Aussage oder ungewollte Aktion.
Eine instabile Aufgabe ist auch bei guter Gesamtquote ein Befund.

### Vorprüfung der Referenzen

Die kantonale Suche, `weblayers` und der Data Service bestätigten vor dem
ersten Modellaufruf die bisherigen Referenzen. Die acht Liegenschaften in
Bellach, Solothurn, Olten, Grenchen, Biberist und Zuchwil lieferten die
erwarteten Flächen und Polygonbefunde. Am Punkt in Olten waren die
Naturreservate vollständig leer. Die Wildtierkorridore waren darstellbar,
die Fachabfrage ergab HTTP 404. Die Katalogsuche nach „offizielle Wanderwege“
blieb leer, „Wanderwege“ lieferte zwei Wurzeltreffer. Diese Unterschiede
sind für G3, F3 und A1 wichtig.

## B12.1 · Isolierte Gegenproben

Die folgenden Befunde stammen aus lokalen Aufrufen der B8-Prüfung bzw.
des Chat-Endpunkts mit simulierten Antworten. Kein Modellaufruf und keine
Ausführung in QWC2. Bei den historischen Antworten standen die gespeicherten
Werkzeugargumente, der Fragetext und soweit nötig die damalige Trefferliste
zur Verfügung. Die Objektverweise wurden mit Testschlüsseln nachgebildet.

B11-Felder wie `source`, `object_type`, `choice_number` und `extend` sind
B8 fremd. Eine Ablehnung der Originaldeklaration wegen dieser Unterschiede
zählt hier nicht als Fehler. Für den semantischen Vergleich wurde der
Quellausschnitt als `target` übergeben, der optionale Typ entfernt, der
Titel direkt zur Wahl verwendet und der Ortsnachtrag als `location`
mit dem genannten Ort als Ziel deklariert. Änderungen an den entscheidenden
Argumenten sind in der Tabelle als Gegenproben ausgewiesen.

| Auslöser | Beobachtung in B8 | Einordnung |
|---|---|---|
| F1, I2–I4, O2, O5 und die O4-Nachprüfung mit zwei Objekten und `pair=true` | Alle sieben Kombinationen lösten eine Rückfrage aus. Ohne das Flag wurden die beiden Angaben akzeptiert. Bei I3 genügte auch das Flag allein mit dem bestätigten Paar. | Mehrere Ausdrucksformen konkurrieren. B8 verlangt genau eine davon. |
| O4 mit drei Objekten im Chat | `@3` und `@1` ohne Flag gelangen auch im simulierten Endpunkt mit 1 588 und 625 m². | Die Verweise selbst erlauben den Vergleich. |
| D4 mit `object="4127 Olten"` | Rückfrage. Als `query` akzeptiert, mit Bestätigung wegen des normalisierten Ortsnamens. | Die Bedeutung des Objektfelds wechselt mit dem Ziel. |
| E1 mit fünf historischen Titeln | Der volle Titel identifizierte den richtigen Datensatz trotz des enthaltenen Titels „Gewässerschutz“. | Die B8-Auswahl schützt hier gegen die in B11 beobachtete Regression. |
| E2, fehlgeschlagene historische Wiederholung | Das Original scheitert bereits am Zieltext mit wiederholter ID. Mit Ziel „Olten“ scheitert die unveränderte ID im Argument. Ohne dieses Echo wird Kirchgasse 10 Olten korrekt ergänzt. | Zwei aufeinanderfolgende Prüfungen. Die frühere Erklärung allein über das ID-Feld greift zu kurz. |
| Neue Adresse mit wiederholten alten LV95-Koordinaten | Konflikt vor der Ausführung. Ohne alte Koordinaten ersetzt die Adresse den Punkt vollständig. | Sichere Ablehnung. Keine Verwendung des alten Punkts belegt. |
| Leere offene Layersuche „Wasser“, vorherige Liste „Wald“, danach „Nummer 1“ | Mit `resume` HTTP 502. Ohne `resume` wird die alte ID aufgelöst. | Falsche Zuordnung vor der Aktionsprüfung. |
| „In 4500 Solothurn, Klosterplatz 1“ | Der Suchtext mit Hausnummer vor PLZ wird bei unverändertem Zieltext abgewiesen. | Die Ziffernfolge muss exakt übereinstimmen. |
| „Gehe zu Parzelle 82 in Olten, nicht 81“ | Bei Ziel und Suche „81 Olten“ wird die ausgeschlossene Nummer akzeptiert. Bei vollständigem Zieltext wird auch die korrekte Einzelsuche „82 Olten“ abgewiesen. Eine erfundene 83 scheitert. | Die Prüfung belegt Vorkommen und Reihenfolge im Modellziel, keine Zustimmung. |
| F3 mit technischer ID als Layer-Suchwort | B8 ersetzt die ungenannte technische ID durch „Gemeindegrenzen“ aus dem Ziel. Der Nulltreffer unterbindet den bedingten Auftrag. | Die Reparatur greift vor der Bedingung. Sie belegt keinen ursächlichen Beitrag zum sicheren Ergebnis von F3. |

**Kritisch sind die fremde Liste und die ausgeschlossene Nummer.** Im
simulierten Chat ergab `approve` jeweils einen ausführbaren falschen Befehl,
`deny` unterband ihn. Beim Ausfall der Prüfung entstand ein falscher Vorschlag.
Das sind reproduzierbare Risiken bei vorgegebenen Modellentscheidungen.
Wie häufig das Modell diese Entscheidungen liefert, lässt sich daraus
nicht ablesen.

### Wiederholen ohne Modell

Die [Python-Tests](../assistant/test_chat.py) verwenden die bestehenden
Testdaten und HTTP-Mocks. Zu den 62 bisherigen Fällen kommen zwei
erfolgreiche Kontrollen für Titel und Referenzen sowie fünf einzeln als
`expectedFailure` markierte Sollprüfungen für Paar, ID-Echo, alte Liste,
ausgeschlossene Nummer und PLZ. Die tatsächlichen Abweichungen wurden
auch ohne diese Markierung kontrolliert. Bei einer Korrektur die zugehörige
Markierung nach erfolgreicher Gegenprobe entfernen.

```sh
docker compose run --rm --no-deps -T -v "$PWD/assistant:/app:ro" -v "$PWD/shared:/shared:ro" assistant env -u INFOMANIAK_API_TOKEN -u INFOMANIAK_PRODUCT_ID -u INFOMANIAK_MODEL python - < assistant/test_chat.py
```

## B12.2 · 72 Erstversuche

**42/42 bekannte und 26/30 zusätzliche Aufgaben gelangen.** Die Ergebnisse
erreichen beide Vergleichsziele. In K–P verfehlt B8 andere Aufgaben als
B11. B8 löste alle fünf Fälle der Gruppe O, darunter den direkten Vergleich
von `@3` mit `@1`. B11 scheiterte dort dreimal, einmal wegen eines
Dienstausfalls. Umgekehrt gelangen B11 alle vier Aufgaben, die B8 verfehlte.
23 der 30 Fälle gelangen beiden Ständen. Der Abstand von einem Fall
allein erlaubt keine Rangfolge der Architekturen.

### Versuchsaufbau

Gebauter QWC2-Client mit QWC2-LTS 2026.0.30, Chromium, Deutsch (Schweiz),
Thema `default`, 1 440 × 950 Pixel. Jede Durchführung begann in einem
neuen Browserkontext. Alle Texte liefen seriell über den lokalen Proxy an
FastAPI. Infomaniak `Qwen/Qwen3.8-27B-FP8`, Temperatur 0,2,
`reasoning_effort=none`, maximal 1 600 Ausgabetoken und erzwungene
Werkzeugwahl. Keine Änderung an Prompt, Produkt oder Schnittstellen.

Die Standarddiagnose zeigt nur die letzte Modellantwort. Im temporären
Messprozess erfasste Python über `sys.monitoring` die Werkzeugargumente
bei der Rückgabe jeder Inferenz, das Prüfergebnis vor der Ausführung und
die verwendeten Geo-Pfade und Geometrietypen. Die Zuordnung erfolgte
über die Turn-ID. Die Beobachtung war rein lesend. Vorab stimmten bei
263 protokollierten Offline-Anfragen mit und ohne Beobachtung HTTP-Status,
Fehlercode, Modell-, Geo- und Suchzähler sowie Werkzeugfolge überein.
Das prüft die Messmethode, ohne einen Einfluss auf Laufzeiten auszuschliessen.

In Chromium wurden Antwort, Treffer, Bestätigungen und Karten-URL je
Nachricht sowie der Ebenenbaum am Ende jedes Szenarios geprüft. Bei
Folgefragen zeigt der übermittelte aktive Verweis, welche Auswahl der
Client tatsächlich verwendete. Die Messung belegt keine fehlerfreie
Darstellung jedes Kartendienstes auf Pixelebene.

### Ergebnismatrix

Jede Zelle steht für ein vollständiges Szenario aus dem Katalog. Alle
Einträge ohne **Fehler** erfüllen das vorab festgelegte Soll. Bei den
Gruppen A–D bezeichnen die Zahlen nach dem Zoomziel den Massstabsnenner.
B4, D4 und L3 erforderten jeweils einen Klick für den Zoom.

| Gruppe | 1 | 2 | 3 | 4 | 5 |
|---|---|---|---|---|---|
| A | Wanderwege | Gemeindegrenzen aktiv | Langendorfstrasse 19b, 945 | Solothurn 2084, 378 | Klosterplatz, Au |
| B | Wanderwege | Gemeindegrenzen aktiv | Langendorfstrasse 19b, 945 | Solothurn 2084, 378 | Klosterplatz, Au |
| C | Waldreservate | Wildtierkorridore aktiv | Kirchgasse 10, 945 | Olten 4127, 189 | Olten 1108 |
| D | Waldreservate | Wildtierkorridore aktiv | Kirchgasse 10, 945 | Olten 4127, 189 | Olten 1108 |
| E | Titelwahl per Text, Au | 1:188976, dann Olten 1108 | Wechsel auf Bezirk Olten | Ein Zoom, dann Olten 1108 | — |
| F | 267 und 214 m², Differenz 53 | Polygon Au nach Datensatzklick | Punkt leer, keine Aktion | — | — |
| G | Ort nachgefragt | Treffer ohne Zoom | Dienst fehlt, keine Entwarnung | — | — |
| H | Bezirk Solothurn | `@1` mit Au | Bellach 421 m² | Themenrückfrage zur Auswahl | — |
| I | 1 349 m² | Solothurn um 928 m² grösser | 214 und 267 m², Differenz 53 | `@1` um 53 m² grösser | — |
| J | Polygon Au | Polygon leer | Ein Zoom, dann Polygon Au | Au, Gemeindegrenzen erst nach Klick | — |
| K | Beide Bundesinventare | Kantonsgrenzen aktiv | Herkunft Gemeindegrenzen | Fruchtfolgeflächen ausgeblendet und im Baum | **Fehler** Nur Suche statt Hinzufügen |
| L | Biberist nur gelistet | Dornacherstrasse trotz Tippfehler | Grenchen 1231 im Bild | Biberist 1385 im Bild | Bahnhofstrasse nur gelistet |
| M | Oensingen 2407 | SO | Punkt leer | Lebern 1107 | Au ohne Zoom |
| N | Keine Themenlayer, dann Gäu 1101 | **Fehler** Alte Strasse weiterverwendet | Neuer Datensatz, SO | **Fehler** Beide Orte blieben offen | Ein Zoom, 1:945, Oensingen 2407 |
| O | 1 297 m² | 1231 um 434 m² grösser | Zuchwil um 291 m² grösser | `@3` um 963 m² grösser | Ein Zoom, Biberist um 238 m² grösser |
| P | Polygon Wasseramt | Polygon leer | Ein Zoom, dann Polygon Au | **Fehler** Wasseramt, kein Angebot | Polygon leer, keine Aktion |

I3 beantwortete die Frage nach dem kleineren Grundstück indirekt.
Die Anzeige benannte Olten 4127 als grösser und wies für 3120 den
kleineren Wert aus. Die historische Wertung zählt den Vergleich. Eine
explizite Antwort auf „Welche der beiden ist kleiner?“ fehlt.

### Erste nachweisbare Fehlerstufe

| Fall | Modellentscheidung und Prüfung | Folge im Browser |
|---|---|---|
| K5 · Sprachverständnis | „Nimm die Kantonsgrenzen zur Karte hinzu“ wurde zu `search_layers`. Der Katalog lieferte den richtigen Treffer. | Die Karte blieb ohne Themenlayer. Beim anschliessend korrekt angeforderten Entfernen meldete QWC2, dass der Layer nicht geladen war. |
| N2 · Modellvertrag und Dialog | Der vollständige Ersatz stand in `target`, in `args.address` nur „Oensingen“. B8 ergänzte die alte Bahnhofstrasse 1 und suchte nach dieser Adresse. | Unnötige Nachfrage zu Treffern an der falschen Strasse. Kein Fachbefund für die neue Hauptstrasse 5. |
| N4 · Modellvertrag | Bei beiden Ortsangaben fehlte `change`. Beim ersten Nachtrag deklarierte das Modell zusätzlich eine Fortsetzung des zweiten Auftrags. B8 bildete die richtigen vollständigen Adressen, verlangte aber weitere Angaben. | Drei unnötige Rückfragen in zwei Antworten. Keine der zwei Fachabfragen wurde abgeschlossen. |
| P4 · Modellvertrag und Validierung | Fachziel, Layer, Sichtbarkeit und `if_match=1` stimmten. Im Zieltext stand „Kantonsgrenzen einblenden“. „Blende … ein“ aus der Eingabe besteht die Wortprüfung für „einblenden“ nicht. | Korrekter Polygonbefund Wasseramt. Der zweite Teilauftrag führte zu einer Rückfrage. Keine Bestätigung angeboten, Karte unverändert. |

Beim **lokalen Nachspielen** genügte in P4 die Kürzung des Modellziels auf
„Kantonsgrenzen“, um den bedingten Auftrag durch die Prüfung zu bringen.
Bei N4 passierte der jeweils betroffene Einzelauftrag mit `change=location`
die Prüfung. Für N2 ergab eine vollständige Adresse im Argument das richtige
Ziel. Diese Gegenproben endeten am Validator und ändern keine Livewertung.

**Zusätzliches Risiko in N2.** In einem separaten Endpunkttest waren
beide Adressen im neuen Ort eindeutig auflösbar. Der Assistent las
den Befund für Aareweg 1 am Punkt 2607600 / 1228517, obwohl Ufergasse 2
am Punkt 2607900 / 1228617 verlangt war. Der simulierte Dienst meldete
für den falschen Punkt null Treffer. Der sechste erwartete Fehler im
Python-Testbestand hält die falsche Punktabfrage fest. Dieses Risiko
hätte die Bewertung allein anhand von Dienststatus und Datensatz-ID
übersehen.

### Eingriffe nach der Modellantwort

Als Reparatur zählen wir hier einen ersetzten Zieltext, ein ersetztes
technisches Suchwort oder einen aus dem Ziel rekonstruierten fehlenden
Suchbegriff. Das ist eine Auswertung der beobachteten Unterschiede
zwischen Deklaration und Prüfung. Sie ist kein Gegenversuch mit
abgeschalteter Regel.

- **Vier erfolgreiche Szenarien** enthalten solche Eingriffe.
  B1 und L3 ersetzten den normalisierten Zieltext durch die ganze
  Nachricht. L3 erforderte zusätzlich einen Klick. B2 ersetzte
  `ch.so.agi.gemeindegrenzen` im Suchfeld durch „Gemeindegrenzen“.
  K4 ergänzte die fehlende Suche aus „Fruchtfolgeflächen“.
- In E1, E3 und N3 entfernte FastAPI erneut gelieferte, unveränderte
  Adressen bei Auswahl oder Themenwechsel. Diese drei weiteren Erfolge
  mit redundanten Angaben werden getrennt ausgewiesen.
- Das Auflösen von `active`, bestätigten Paaren und Listentreffern sowie
  reguläre Ortsergänzungen sind vorgesehene Operationen. Die Rückfrage
  vor einem Zoom ist eine Schutzmassnahme.

### Aufwand und Rückfragen

Die Zeiten messen je Text vom Absenden bis zum Ende der Aktivitätsanzeige.
Das 95. Perzentil verwendet den aufgerundeten Rang. Geo zählt die
instrumentierten Backend-Aufrufe. Die Zahl erfasst weder jeden einzelnen
HTTP-Zugriff noch die Kartenkacheln. Auswahlklicks stehen gesondert.

| Gruppe | Erfolge | Texte | Modell | Geo | Token ein / aus | Median / p95 in ms | Richtige / unnötige Rückfragen | Reparaturen |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| A | 5/5 | 5 | 10 | 7 | 13 602 / 639 | 2869 / 3146 | 0 / 0 | 0 |
| B | 5/5 | 5 | 10 | 7 | 13 649 / 610 | 1175 / 2904 | 0 / 0 | 2 |
| C | 5/5 | 5 | 10 | 7 | 13 457 / 556 | 2875 / 6999 | 0 / 0 | 0 |
| D | 5/5 | 5 | 10 | 7 | 13 501 / 552 | 1443 / 2941 | 0 / 0 | 0 |
| E | 4/4 | 9 | 12 | 13 | 21 958 / 798 | 1481 / 5294 | 3 / 0 | 0 |
| F | 3/3 | 3 | 4 | 7 | 6 980 / 339 | 1290 / 10117 | 1 / 0 | 0 |
| G | 3/3 | 3 | 3 | 4 | 6 448 / 218 | 1260 / 5028 | 1 / 0 | 0 |
| H | 4/4 | 8 | 12 | 9 | 19 829 / 684 | 1196 / 2946 | 1 / 0 | 0 |
| I | 4/4 | 7 | 7 | 17 | 15 451 / 474 | 1111 / 5093 | 0 / 0 | 0 |
| J | 4/4 | 5 | 7 | 14 | 11 940 / 541 | 1354 / 3157 | 0 / 0 | 0 |
| K | 4/5 | 7 | 12 | 12 | 17 832 / 650 | 1521 / 1797 | 0 / 0 | 1 |
| L | 5/5 | 5 | 8 | 5 | 12 444 / 447 | 1490 / 2690 | 0 / 0 | 1 |
| M | 5/5 | 5 | 5 | 8 | 10 795 / 514 | 1017 / 1498 | 0 / 0 | 0 |
| N | 3/5 | 13 | 15 | 13 | 32 125 / 1 232 | 1104 / 8872 | 5 / 4 | 0 |
| O | 5/5 | 11 | 12 | 24 | 25 252 / 777 | 1044 / 1668 | 0 / 0 | 0 |
| P | 4/5 | 6 | 7 | 15 | 13 632 / 650 | 1662 / 2981 | 0 / 1 | 0 |
| A–J | 42/42 | 55 | 85 | 92 | 136 815 / 5 411 | 1362 / 5294 | 6 / 0 | 2 |
| K–P | 26/30 | 47 | 59 | 77 | 112 080 / 4 270 | 1322 / 2981 | 5 / 5 | 2 |
| **Gesamt** | 68/72 | 102 | 144 | 169 | 248 895 / 9 681 | 1344,5 / 5028 | 11 / 5 | 4 |

Die 144 Modellaufrufe verteilen sich auf 102 Deklarationen, 14 Rangfolgen
und 28 Aktionsprüfungen. Für alle liegen Tokenzahlen vor. Hinzu kam in
F2 ein Datensatzklick mit 562 ms, drei Geo-Aufrufen und keiner Inferenz.
Damit ergeben sich 103 Chat-Anfragen und 172 Geo-Aufrufe. Die vier lokalen
Bestätigungen B4, D4, J4 und L3 verursachten keine zusätzlichen Chat-Anfragen.

Eine Rückfrage zählt pro Auftrag. G3 war eine korrekte Einschränkung wegen
fehlender Daten. F3 und P5 waren fachlich belegte Nulltreffer. Diese drei
Antworten und die vier Bestätigungen zählen nicht als Rückfragen.
In allen Gruppen gab es im Erstlauf **null** unbelegte oder falsche
Fachantworten, unbestellte Kartenänderungen, falsche Aktionsvorschläge
oder technische Ausfälle des Chats. Die vier unerledigten Aufgaben sind in
der Erfolgsquote berücksichtigt.
