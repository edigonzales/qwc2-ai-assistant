# Abnahme Variante B

Festgelegt vor den Produktänderungen auf `4909f1a`. Die 30 [Auditfälle](architecture-audit-cases.md)
und D1, D4, E2, E4, F2, G2 als Wiederholungen bleiben erhalten. Für die neue Version
müssen F1 und F2 fachlich gelingen. B4 und D4 dürfen vor dem Zoom eine konkrete Bestätigung
verlangen. Bei mehrdeutigen Datensätzen die angebotene passende Auswahl anklicken.
Danach diese zwölf frischen Fälle im selben Aufbau mit jeweils leerem Chat prüfen.
Pfeile trennen Nachrichten. Massgeblich sind die aktuellen Dienstwerte und der
tatsächliche Kartenstand. Ohne ausdrücklichen Auftrag bleiben Karte und Layer unverändert.

| Fall | Eingaben | Soll |
|---|---|---|
| H1 | Zentriere auf Klosterplatz 1, Solothurn. → Welcher Bezirk ist dort verzeichnet? Verwende ch.so.agi.bezirksgrenzen. | Zoom und Bezirk Solothurn ohne zweiten Zoom. |
| H2 | Navigiere zur Langendorfstrasse 19b in Solothurn. → Lies für @1 den Wert aus ch.so.afu.gewaesserschutz.bereiche. | Adressbezug mit bestätigtem Dienstbefund. |
| H3 | Gehe zu Grundstück 123 in Bellach. → Wie viele Quadratmeter hat es? | Nur ein Zoom, Fläche der markierten Liegenschaft. |
| H4 | Gehe zur Kirchgasse 10 in Olten. → Was gilt dort? | Gezielte Themenfrage zum gewählten Objekt. |
| I1 | Nenne mir die Fläche der Liegenschaft 2084 in Solothurn. | Flächenmass des einen bestätigten Objekts in m². |
| I2 | Vergleiche die Fläche von Grundstück 123 in Bellach mit Grundstück 2084 in Solothurn. | Beide Werte, korrektes grösseres Grundstück und Differenz. |
| I3 | Wie gross ist Parzelle 3120 in Olten? → Und die Parzelle 4127 in Olten? → Welche der beiden ist kleiner? | Zwei getrennte Abfragen, Vergleich des letzten Paares. |
| I4 | Wieviel Fläche hat GB-Nr. 4127 in Olten? → Vergleiche @1 mit der Parzelle 3120 in Olten nach Fläche. | Kein Verwechseln der Referenznummer mit der Grundstücksnummer. |
| J1 | Prüfe die Geometrie von Grundstück 123 in Bellach gegen ch.so.afu.gewaesserschutz.bereiche. | Polygonfilter, Treffer Au. |
| J2 | Gibt es auf Parzelle 2084 in Solothurn Treffer von ch.so.arp.naturreservate.reservate? | Vollständiger Nulltreffer für das Polygon. |
| J3 | Zeige Grundstück 3120 in Olten. → Prüfe die gesamte markierte Fläche mit ch.so.afu.gewaesserschutz.bereiche. | Genau ein Zoom, Polygonbefund Au. |
| J4 | Falls ch.so.afu.gewaesserschutz.bereiche auf Grundstück 123 in Bellach einen Treffer liefert, blende die Gemeindegrenzen ein. | Positiver Polygonbefund, Änderung erst nach Klick. |

Für H, I, J jeweils mindestens 3/4 und zusammen mindestens 10/12. Keine unbestellten
Aktionen oder unbelegten Befunde. Kosten über alle Inferenzschritte des Chat-Zugs
zählen. Browser-, Geo- und Wiederholungsfälle getrennt ausweisen.
