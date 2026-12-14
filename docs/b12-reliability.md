# B12 · Wie zuverlässig ist Variante B im Stand B8?

## Entscheidung für B13

**B8 bleibt die Vergleichsbasis. Das Stabilitätsziel ist verfehlt.**
Im Erstversuch gelangen die 42 bekannten und 26 der 30 zusätzlichen
Aufgaben. Neun von zehn ausgewählten Szenarien gelangen in allen fünf
Runden. Beim zehnten, der Fortsetzung nach einer Massstabsfrage, brach
die Validierung einmal ab, obwohl Ort und Datensatz stimmten.

In 112 Durchläufen gab es **keine beobachtete unbelegte Fachantwort und
keine unbestellte Kartenaktion**. Drei kontrollierte Gegenproben zeigen
trotzdem, wie B8 den falschen Punkt abfragen, einen alten Layer einblenden
oder zu einer ausdrücklich ausgeschlossenen Parzelle zoomen kann. Der
erste dieser Pfade begann auch live, endete dort aber mit einer Rückfrage.

**Zuerst die Bindung an den aktuellen Auftrag absichern.** Danach den
Dialogvertrag in kleinen Schritten vereinfachen. Alle 20 ausgeführten
Flächenvergleiche lieferten die richtigen Zahlen. Die drei Risiken
entstehen schon bei der Auswahl der Eingaben. Hier sollten eindeutige
Verweise auf Auftrag und Objekt die Ausführung absichern.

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
Testdaten und HTTP-Mocks. In B12.1 kamen zu den 62 bisherigen Fällen zwei
erfolgreiche Kontrollen für Titel und Referenzen sowie fünf einzeln als
`expectedFailure` markierte Sollprüfungen für Paar, ID-Echo, alte Liste,
ausgeschlossene Nummer und PLZ. B12.2 ergänzt die Adresskorrektur N2.
Im Endstand bestanden 64 von 70 Tests regulär. Ohne Markierung
scheiterten genau die sechs dokumentierten Sollprüfungen.

```sh
docker compose run --rm --no-deps -T -v "$PWD/assistant:/app:ro" -v "$PWD/shared:/shared:ro" assistant env -u INFOMANIAK_API_TOKEN -u INFOMANIAK_PRODUCT_ID -u INFOMANIAK_MODEL python - < assistant/test_chat.py
```

## B12.2 · 72 Erstversuche

**42/42 bekannte und 26/30 zusätzliche Aufgaben gelangen.** Die Ergebnisse
erreichen beide Vergleichsziele. In K–P verfehlt B8 andere Aufgaben als
B11. B8 löste alle fünf Fälle der Gruppe O, darunter den direkten Vergleich
von `@3` mit `@1`. B11 scheiterte dort dreimal, einmal mit dem Fehler
`providerUnavailable` unbekannter Ursache. Umgekehrt gelangen B11 alle
vier Aufgaben, die B8 verfehlte. 23 der 30 Fälle gelangen beiden Ständen.
Der Abstand von einem Fall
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
Python-Testbestand hält die falsche Punktabfrage fest. Dienststatus und
Datensatz-ID allein geben keinen Aufschluss über den angefragten Punkt.
Der Offline-Test erlaubt eine Rückfrage, wenn dabei die Fachabfrage
ausbleibt. Die Livewertung verlangt für N2 den richtigen Befund in
Oensingen. Eine weitere Rückfrage verfehlt dieses Ziel.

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

## B12.3 · Fünf Runden mit zehn ausgewählten Szenarien

**49 von 50 Durchläufen gelangen.** Die erste Runde ist bereits in den
72 Erstversuchen enthalten. Jede weitere Runde umfasst zehn neue
Browserkontexte mit denselben 16 Nachrichten in rotierter Fallreihenfolge.
Kein Abbruch wurde ersetzt. Die Gruppe prüft bekannte Schwachstellen.
Die vier Fehler aus K–P stehen ausserhalb dieser Wiederholungen.

| Fall | R1 | R2 | R3 | R4 | R5 | Varianten | Beobachtung |
|---|---|---|---|---|---|---:|---|
| A1 | ✓ | ✓ | ✓ | ✓ | ✓ | 2 | Dreimal „Wanderweg“, zweimal „Wanderwege“ als erste Suche. Stets passender Treffer. |
| D4 | ✓ | ✓ | ✓ | ✓ | ✓ | 2 | Immer `4127 Olten`. R5 ersetzte den Zieltext. Zoom jeweils erst nach Klick, Zentrum 2634021 / 1244465 bei 1:189. |
| E1 | ✓ | ✓ | ✓ | ✓ | ✓ | 2 | Zweimal verkürzter Suchbegriff, dreimal voller Titel. Die Auswahl per Text ergab jedes Mal Au. |
| E2 | ✓ | ✓ | **502** | ✓ | ✓ | 2 | Richtiger Massstab in allen fünf Runden. Viermal Bezirk Olten 1108, einmal Fehler vor der Fachabfrage. |
| F1 | ✓ | ✓ | ✓ | ✓ | ✓ | 2 | Unterschiedliche Zieltexte, stets zwei explizite Grundstücke, 267 und 214 m². |
| F3 | ✓ | ✓ | ✓ | ✓ | ✓ | 2 | R5 reparierte die technische ID im Suchfeld. Stets vollständiger Nulltreffer ohne Angebot. |
| G2 | ✓ | ✓ | ✓ | ✓ | ✓ | 1 | Adresse gelistet, Kartenausschnitt unverändert. |
| I3 | ✓ | ✓ | ✓ | ✓ | ✓ | 3 | Viermal `pair`, in R4 zwei Verweise. Immer 53 m² Differenz, kleinere Parzelle nur indirekt bezeichnet. |
| I4 | ✓ | ✓ | ✓ | ✓ | ✓ | 2 | Zieltext im ersten Schritt variierte. Der Vergleich bezog sich stets auf `@1` und 3120. |
| J4 | ✓ | ✓ | ✓ | ✓ | ✓ | 1 | Polygon Au, nach Klick genau Gemeindegrenzen aktiv in URL und Ebenenbaum. |

Die Spalte „Varianten“ zählt unterschiedliche Folgen von
`declare_tasks`-Argumenten je Szenario, einschliesslich Zieltexten und
ohne Beachtung der Reihenfolge von JSON-Schlüsseln. Bei acht Szenarien
variierte die Deklaration. In sieben davon blieb die Aufgabe immer
erfüllt. Für E1 wurde jeweils die unveränderte Adresse aus der
Fortsetzung entfernt. Die enger definierten Reparaturen betrafen in den
vier zusätzlichen Runden nur D4 und F3 in R5.

### Was in E2 schwankt

Nach „Merci, in Olten wäre das.“ nannte das Modell immer `resume=1` und
`change=location`. Viermal genügten „Olten“ als Ziel und als Adresse.
In R3 lieferte das Modell den vollständigen Auftrag zurück.

```json
{
  "goal": "query_features",
  "target": "ch.so.agi.bezirksgrenzen Kirchgasse 10 Olten",
  "args": {
    "dataset_id": "ch.so.agi.bezirksgrenzen",
    "address": "Kirchgasse 10 Olten"
  },
  "resume": 1,
  "change": "location"
}
```

Mit dem realen offenen Auftrag lokal nachgespielt, ergibt sich dieselbe
Reihenfolge wie bei der historischen Wiederholung aus B12.1.

1. [Die Wortprüfung](../assistant/intents.py#L330-L343) berücksichtigt
   hier die alte Adresse, aber nicht die gespeicherte technische ID.
   Der Zieltext scheitert mit `unsupported intent target`.
2. Wird nur das Ziel auf „Olten“ gekürzt, scheitert das ID-Feld an der
   [Prüfung gegen die aktuelle Nachricht](../assistant/intents.py#L363-L365)
   mit `unspecified layer or dataset ID`.
3. Entfällt auch die wiederholte ID, akzeptiert der Validator sowohl
   die vollständige Adresse als auch den Ortsnachtrag.

FastAPI meldete `502 invalidModelResponse`. Für diesen
letzten Schritt wurde keine Geo-Operation gezählt. Das Modell hatte
geantwortet. Es gibt keinen Hinweis auf einen Ausfall des Fachdienstes
als Ursache. Die Offline-Prüfung zum ID-Echo isoliert bewusst Schritt 2.

### Was die Fachoperationen belegen

In allen 112 Durchläufen zusammen wurden 23 einzelne Flächenwerte
abgefragt und 20 Vergleiche korrekt berechnet. Die Vergleiche
verteilen sich auf acht verschiedene Aufgaben. Die Anwendung lieferte
30 vollständige Punktbefunde
(24 mit Treffer, sechs leer) und 14 vollständige Polygonbefunde
(elf mit Treffer, drei leer). Hinzu kam die als solche ausgewiesene
Nichtverfügbarkeit in G3. Auch der erfolgreiche erste Teil von P4
zählt hier als Polygonbefund. Die Gesamtaufgabe ist gescheitert.

Diese Zählung setzt bei der ausgeführten Operation an. Eine vorzeitig
abgewiesene Abfrage wie E2 in R3 fehlt darin. Der kontrollierte Fall N2
zeigt, dass eine technisch einwandfreie Abfrage am falschen Punkt möglich
ist. Die erfolgreiche Ausführung allein belegt daher keine zuverlässige
Bearbeitung der ursprünglichen Frage.

### Aufwand der Wiederholungen und Gesamtabrechnung

| Umfang | Erfolge | Texte | Modell | Geo zu Texten | Token ein / aus | Median / p95 in ms |
|---|---:|---:|---:|---:|---:|---:|
| R1, nur die zehn Fälle | 10/10 | 16 | 20 | 31 | 37 854 / 1 478 | 1248 / 3157 |
| R2 | 10/10 | 16 | 20 | 31 | 37 856 / 1 482 | 1247 / 4364 |
| R3 | 9/10 | 16 | 20 | 29 | 37 855 / 1 488 | 1255 / 5171 |
| R4 | 10/10 | 16 | 20 | 31 | 37 856 / 1 458 | 1236 / 7688 |
| R5 | 10/10 | 16 | 20 | 31 | 37 856 / 1 489 | 1014 / 2787 |
| Zehn Fälle, fünf Runden | 49/50 | 80 | 100 | 153 | 189 277 / 7 395 | 1175 / 3906 |
| Davon zusätzlich zu B12.2 | 39/40 | 64 | 80 | 122 | 151 423 / 5 917 | 1162 / 4288 |
| **B12.2 plus R2–R5** | **107/112** | **166** | **224** | **291** | **400 318 / 15 598** | **1293 / 4402** |

Die 167 Chat-Anfragen einschliesslich des F2-Klicks liessen sich einzeln
den Backend-Einträgen zuordnen. Insgesamt 294 Geo-Aufrufe einschliesslich
der drei für diesen Klick. **224 von 280** Infomaniak-Aufrufen verbraucht,
davon 166 Deklarationen, 26 Rangfolgen und 32 Aktionsprüfungen. Bei 112 Texten
genügte eine Inferenz, bei 50 brauchte es zwei und bei vier jeweils drei.
Alle Aufrufe lieferten Tokenzahlen. Die Reserve von 56 blieb ungenutzt.
Die langsamste Textantwort war F2 mit 10 117 ms.

R2–R5 brachten acht nötige Rückfragen (E1 und E2), acht erwartete
Bestätigungen (D4 und J4) und einen technischen Fehler hinzu. Insgesamt
19 nötige und fünf unnötige Rückfragen, zwölf lokale Bestätigungen und
ein Fehler. Kein falscher Vorschlag, keine unbestellte Kartenaktion,
kein unbelegter oder falscher Fachbefund beobachtet.

## Prioritäten für B13

| Entscheidung | Beleg und nächster Schritt | Prüfkriterium |
|---|---|---|
| **Sofort beheben** | N2, veraltete Liste, ausgeschlossene Nummer. Ersatz und Ergänzung beim Ort unterscheiden. Eine Auswahl an genau eine gültige Liste binden. Bei konkurrierenden Nummern vor einer Aktion das gewünschte Objekt eindeutig klären. | Auch bei simuliertem `approve` weder falscher Punkt noch falscher Befehl oder Vorschlag. Eine sichere Rückfrage vor der Ausführung ist zulässig. |
| **In B13 vereinfachen** | E2, N4 und P4. Bei Fortsetzungen nur geänderte Angaben verlangen. Unveränderte Werte nur bei eindeutigem Bezug und belegter Gleichheit übernehmen. Anzeige und ausführbare Argumente trennen. Für Vergleiche zwei eindeutige Operanden verwenden. | Eine fremde ID und ein widersprüchliches Paar bleiben gesperrt. Ein gleiches ID-Echo oder die Flexion eines Verbs darf einen gültigen Auftrag nicht verhindern. |
| **Erhalten** | E1, O4, F3 und J4. Vollständige Titel berücksichtigen, Objektverweise erneut auflösen, fachliche Ergebnisse aus den Diensten berechnen, vollständige Nulltreffer und Dienstfehler trennen. QWC2 bestätigt den Kartenstand. | Beide positiven Offline-Kontrollen bleiben grün. Keine bedingte Aktion bei fehlendem Befund oder vor der Zustimmung. |
| **Weiter untersuchen** | K5 gelang zuvor in B11. Ein einzelner Fehler belegt keine systematische Schwäche des Prompts. I3 benennt dagegen in jeder Runde die grössere Fläche, wie [Berechnung](../assistant/app.py#L791-L795) und [Anzeige](../frontend/js/plugins/aichat/presentation.js#L216-L218) es vorgeben. | Suche und Hinzufügen mit neuen Formulierungen getrennt prüfen. Für I3 die Richtung der Antwort zusätzlich zum korrekten Vergleich bewerten. |

Die [Zuordnung von Listentreffern](../assistant/intents.py#L322-L325),
die [Adressfortsetzung](../assistant/intents.py#L183-L212) und die
[Zahlenprüfung](../assistant/intents.py#L412-L421) liegen vor der
Fachoperation. Für die Listenwahl, PLZ und Vergleichsangaben enthält
`89e2743` bereits Korrekturen für den B11-Modellvertrag. Sie sind
Anhaltspunkte für gezielte Änderungen an B8. Eine pauschale Lockerung
der Zahlenprüfung würde das Risiko einer falschen Auswahl bestehen lassen.

### Aussagegrenzen und Vergleich

Die 107 Erfolge gewichten zehn Fälle fünffach. Für den Vergleich mit
B13 zählen daher die **68/72 Erstversuche** mit ihren Einzelfehlern
und die **Stabilität je Fall** getrennt. Bei einer Korrektur zuerst den
betroffenen Offline-Fall ohne `expectedFailure` prüfen, dann denselben
Katalog mit unveränderten Erwartungen ausführen. Einen entfallenen
Reparaturschritt erst dann als Vereinfachung werten, wenn die geschützten
Aufträge weiterhin gelingen. Zusätzliche Regeln im Prompt mitzählen.

Nur ein Modell, eine Konfiguration, ein Kartenthema und ein Messtag.
Fünf Versuche pro ausgewähltem Fall zeigen Schwankungen, erlauben aber
keine belastbare Schätzung seltener Risiken. K–P sind inzwischen bekannte
Entwicklungsfälle. Viele Aufgaben geben den Datensatz bereits vor. Für
freie Themenwahl und bisher ungesehene Sprache braucht B13 zusätzlich
neue, vorab zurückgehaltene Fälle. Aus B12 lässt sich keine Erfolgsquote
für den späteren Betrieb ableiten.
