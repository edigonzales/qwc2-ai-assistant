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
