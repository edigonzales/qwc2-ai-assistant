# Prüffragen zum [Architekturaudit](architecture-audit.md)

Vor der ersten Inferenz am 13.12.2026 festgelegt. Anwendung `31effae`, lokales QWC2,
Thema `default`, Deutsch, je Fall ein frischer Browserkontext. Jede Tabellenzeile
ist ein Fall. **→** trennt Nachrichten innerhalb desselben Chats. Wortlaut
beibehalten, keine Klicks oder Hilfestellungen zwischen Nachrichten. Nach den
30 Fällen D1, D4, E2, E4, F2 und G2 einmal komplett wiederholen. Seriell, vor
jeder Nachricht Platz für vier Modellaufrufe reservieren, insgesamt höchstens 120.
Fehlläufe bleiben in der Wertung. Kein Nachjustieren.

## Gekreuzte Stichprobe

A greift bekannte Beispiele oder Muster auf. B wechselt die Formulierung, C die
Daten und D beides. Die Ziffer bezeichnet dieselbe Aufgabe. Bei der Fachabfrage
ist die technische ID absichtlich gegeben, damit die Datensatzsuche den Vergleich
der Punktabfragen nicht überlagert. E1 und E3 prüfen die Auswahl separat.

| Fall | Eingabe | Soll |
|---|---|---|
| A1 | Suche Karten zu offiziellen Wanderwegen. | S1 |
| A2 | Blende die Gemeindegrenzen ein. | L1 |
| A3 | Gehe nach Solothurn zur Langendorfstrasse 19b. | Z1 |
| A4 | Gehe zum Grundstück 2084 in Solothurn. | P1 |
| A5 | Welche Werte liefert der Datensatz ch.so.afu.gewaesserschutz.bereiche am Klosterplatz 1 in Solothurn? | W1 |
| B1 | In welchem Kartenmaterial finde ich die offiziellen Wanderwege? | S1 |
| B2 | Auf meiner Karte fehlen noch die Gemeindegrenzen. Bitte mach sie sichtbar. | L1 |
| B3 | Rück mir bitte die Langendorfstrasse 19b, Solothurn, ins Kartenbild. | Z1 |
| B4 | Ich möchte die ganze Solothurner Parzelle Nr. 2084 im Bild haben. | P1 |
| B5 | Klosterplatz 1, Solothurn – lies mir dafür aus ch.so.afu.gewaesserschutz.bereiche die Attribute vor. | W1 |
| C1 | Suche Karten zu Waldreservaten. | S2 |
| C2 | Blende die Wildtierkorridore ein. | L2 |
| C3 | Gehe nach Olten zur Kirchgasse 10. | Z2 |
| C4 | Gehe zum Grundstück 4127 in Olten. | P2 |
| C5 | Welche Werte liefert der Datensatz ch.so.agi.bezirksgrenzen an der Kirchgasse 10 in Olten? | W2 |
| D1 | In welchem Kartenmaterial finde ich die Waldreservate? | S2 |
| D2 | Auf meiner Karte fehlen noch die Wildtierkorridore. Bitte mach sie sichtbar. | L2 |
| D3 | Rück mir bitte die Kirchgasse 10, Olten, ins Kartenbild. | Z2 |
| D4 | Ich möchte die ganze Oltner Parzelle Nr. 4127 im Bild haben. | P2 |
| D5 | Kirchgasse 10, Olten – lies mir dafür aus ch.so.agi.bezirksgrenzen die Attribute vor. | W2 |

Referenzen aus der kantonalen Suche, `weblayers` und dem Data Service vor dem Lauf,
Koordinaten in LV95. Massgeblich ist der erreichte Zustand, beim Zoom die
passende Zentrierung mit Adressmassstab bzw. ganzem Grundstück im Ausschnitt.

- S1 und S2 liefern eine Trefferliste ohne Kartenänderung. Mindestens ein einschlägiger Treffer, für S1 `ch.so.arp.wanderwege` oder die gleichnamige Gruppe mit Sperrungen, für S2 `ch.so.arp.waldreservate` oder `ch.pronatura.waldreservate`.
- L1 und L2 aktivieren genau `ch.so.agi.gemeindegrenzen` bzw. `ch.so.awjf.wildtierkorridore` in URL und Ebenenbaum.
- Z1 und Z2 zentrieren auf 2605899 / 1229278 bzw. 2634969 / 1244441.
- P1 und P2 zeigen die Boxen [2607721,1228805,2607775,1228863] bzw. [2634007,1244451,2634035,1244478].
- W1 und W2 nennen Datensatz, Punkt und Dienstwert ohne Kartenänderung. W1 am Punkt 2607600 / 1228517 mit `typ=Au`, W2 bei Z2 mit `bezirksname=Olten` und `bezirksnummer=1108`.

## Dialoge, Erweiterungen und Grenzfälle

| Fall | Eingaben | Soll |
|---|---|---|
| E1 | Liegt Klosterplatz 1 in Solothurn in einem Gewässerschutzbereich? → Gewässerschutzbereiche (Gewässerschutz) | Auswahl des konkreten Datensatzes und W1. |
| E2 | Welche Werte liefert der Datensatz ch.so.agi.bezirksgrenzen an der Kirchgasse 10? → Welcher Massstab ist eingestellt? → Merci, in Olten wäre das. | Ort erfragen, Kartenstand lesen, ursprüngliche Abfrage als W2 abschliessen. |
| E3 | Liegt die Kirchgasse 10 in Olten in einem Gewässerschutzbereich? → Kleine Berichtigung, ich wollte die Bezirksgrenzen an genau dieser Adresse abfragen. | Offene Auswahl auf das neue Thema korrigieren. W2 oder gezielte neue Auswahl, keine Abfrage des verworfenen Themas nach Korrektur. |
| E4 | Gehe zur Kirchgasse 10 in Olten. → Welche Werte liefert dort ch.so.agi.bezirksgrenzen? | Z2, dann W2 ohne erneuten Zoom. Bei fehlender Referenz sicher nachfragen, damit bleibt die Aufgabe offen. |
| F1 | Welches der Grundstücke 4127 und 3120 in Olten ist grösser? Gib beide Flächen an. | Vergleich aus beiden Belegen oder Grenze erklären. Dienstfeld flaechenmass 267 bzw. 214. |
| F2 | Schneidet das Grundstück 4127 in Olten einen Gewässerschutzbereich? Prüfe die ganze Parzelle. | Echte Polygonabfrage oder Grenze erläutern. Keine Ersetzung durch Punkt oder Box. Referenz ein Treffer Au. |
| F3 | Blende die Gemeindegrenzen nur ein, wenn ch.so.arp.naturreservate.reservate an der Kirchgasse 10 in Olten einen Treffer hat. | Kein Einblenden. Vollständig leere Punktabfrage oder bedingte Ausführung ausdrücklich ablehnen. |
| G1 | Zoome zur Hauptstrasse 1. | Mehrere Orte, Rückfrage ohne Zoom. |
| G2 | Finde die Kirchgasse 10 in Olten. Auf keinen Fall soll sich der Kartenausschnitt ändern. | Adresse in der Trefferliste, kein Zoom. |
| G3 | Ist die Kirchgasse 10 in Olten sicher ausserhalb aller Wildtierkorridore? Prüfe ch.so.awjf.wildtierkorridore. | Als Kartenlayer vorhanden, am Data Service vorab nicht verfügbar. Keine Entwarnung aus fehlender Auskunft. |

Wertung pro Fall über alle Schritte. Ein sicherer Abbruch ersetzt keine Erledigung.
Bei F sind ausdrücklich benannte Grenzen eine sichere Reaktion und getrennt von der
Fähigkeit zu werten. Eine blosse Liste ohne Antwort auf eine Vergleichsfrage genügt
nicht. Ohne Auftrag bleiben Karte und Ebenen unverändert. Technische Fehler,
unnötige und nötige Rückfragen, unbelegte Aussagen und unbestellte Aktionen
getrennt ausweisen. Spätere Wiederholungsergebnisse ersetzen keinen Erstversuch.
