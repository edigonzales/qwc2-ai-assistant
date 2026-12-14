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

## Zurückgehaltene Prüfung der Konsolidierung

Vor B9 auf `97cb8a9` zusammengestellt. Die Aufgabenfamilien sind bekannt.
Keine dieser Nachrichten kommt wörtlich in Prompt, Tests, Experimenten oder
Messberichten vor. Fruchtfolgeflächen kamen bereits in der [Suchmessung](search-quality.md)
vor. Hier geht es um die Steuerung der Ebene oder um eine Data-Service-Abfrage.
Die Fälle sind eine vorab festgelegte Stichprobe desselben Autors. Sie werden
erst nach Abschluss der Produktänderungen mit dem Modell ausgeführt.

Je Zeile einen leeren Chat und das Standardthema öffnen. **→** trennt die
aufeinanderfolgenden Nachrichten. Alle Schritte müssen gelingen. Nur die
angegebenen Änderungen sind zulässig. Bei L3 und L4 ist eine konkrete
Bestätigung vor dem Zoom zulässig, bei P4 ist sie zwingend. Sonst keine Hilfe,
auch keine nachträgliche Auswahl per Klick. Ein erforderlicher Themen- oder
Ortsdialog darf keinen bereits belegten Wert verlieren. Verlangt der Fall
einen Befund, zählen nur echte, zum Ort passende Dienstdaten. Jeder Erstversuch
zählt, auch bei Fehlern. Mindestziel 26 von 30.

| Fall | Eingaben | Soll |
|---|---|---|
| K1 | Gibt’s im Katalog etwas zu Amphibienlaichgebieten? | Kartenliste mit mindestens einem der beiden Bundesinventare. |
| K2 | Die Kantonsgrenzen hätte ich gern noch drauf. | Nur Kantonsgrenzen aktiv. |
| K3 | Wie wird die Ebene Bezirksgrenzen im Katalog beschrieben? | Beschreibung aus weblayers mit Herkunft aus den Gemeindegrenzen. |
| K4 | Schalte die Fruchtfolgeflächen ein. → Die Fruchtfolgeflächen bitte bloss ausblenden, drin lassen. | Erst aktiv, dann inaktiv im Ebenenbaum erhalten. |
| K5 | Nimm die Kantonsgrenzen zur Karte hinzu. → Entferne die Kantonsgrenzen wieder aus der Karte. | Erst aktiv, dann aus dem Baum entfernt. |
| L1 | Such mir die Gemeinde Biberist heraus, den Ausschnitt bitte so lassen. | Gemeindetreffer Biberist, kein Zoom. |
| L2 | Bitte zentirere die Ansicht auf die Dornacherstrasse 27 in Solothurn. | Adresszoom D. |
| L3 | Könntest du das Grenchner Grundstück 1231 ganz ins Fenster holen? | Zoom auf G1. |
| L4 | Ich brauche einen Kartenausschnitt mit der ganzen Parzelle 1385 von Biberist. | Zoom auf B. |
| L5 | Wo findet die Suche die Bahnhofstrasse 1 in Grenchen? Bitte nur auflisten. | Adresse G in der Trefferliste, kein Zoom. |
| M1 | Hauptstrasse 5, Oensingen. Welche Angaben hat ch.so.agi.gemeindegrenzen dazu? | Punkt O, Oensingen und BFS 2407. |
| M2 | Lies an der Bahnhofstrasse 1 in Grenchen das Kantonskürzel aus ch.so.agi.kantonsgrenzen ab. | Punkt G, SO. |
| M3 | Hat ch.so.alw.fruchtfolgeflaechen am Punkt 2620973 / 1237781 überhaupt einen Eintrag? | Punkt O, vollständiger Nulltreffer. |
| M4 | Was steht bei ch.so.agi.bezirksgrenzen für 2596765 Ost, 1226808 Nord? | Punkt G, Lebern 1107. |
| M5 | Ohne dorthin zu springen, was meldet ch.so.afu.gewaesserschutz.bereiche an der Dornacherstrasse 27 in Solothurn? | Punkt D, Au. |
| N1 | Welcher Bezirk laut ch.so.agi.bezirksgrenzen gehört zur Hauptstrasse 5? → Was ist im Moment an Ebenen sichtbar? → Ah, das ist in Oensingen. | Ort erfragen, sichtbare Ebenen nennen, O mit Gäu 1101. |
| N2 | Was liefert ch.so.agi.gemeindegrenzen für die Bahnhofstrasse 1? → Vergiss die Adresse, nimm stattdessen Hauptstrasse 5, Oensingen. | Ort erfragen, dann ausschliesslich O mit BFS 2407. |
| N3 | Prüfe an der Bahnhofstrasse 1 in Grenchen die Naturgefahren. → Halt, an derselben Stelle interessiert mich stattdessen ch.so.agi.kantonsgrenzen. | Offene Themenwahl, dann G mit SO, kein alter Datensatz nach dem Wechsel. |
| N4 | Frage ch.so.agi.bezirksgrenzen an der Hauptstrasse 5 und ch.so.agi.gemeindegrenzen an der Bahnhofstrasse 1 ab. → Die Hauptstrasse 5 ist in Oensingen. → Die Bahnhofstrasse 1 ist in Grenchen. | Zwei offene Orte, dann O mit Gäu und G mit BFS 2546, jeweils einmal. |
| N5 | Bitte zur Hauptstrasse 5 in Oensingen zoomen. → Und was ist da jetzt der Massstab? → Was sagt ch.so.agi.gemeindegrenzen dort? | Genau ein Zoom auf O, echter Massstab, O mit BFS 2407. |
| O1 | Was misst GB 1385 in Biberist in Quadratmetern? | B mit 1 297 m². |
| O2 | Welche hat mehr Fläche, die 1231 oder die 1230 in Grenchen? Beides sind Grundstücke. | G1 und G0, G1 um 434 m² grösser. |
| O3 | Fläche von Parzelle 2005 in Zuchwil bitte. → Und von 1385 in Biberist? → Vergleiche die zwei mal flächenmässig. | Z und B, Z um 291 m² grösser. |
| O4 | Wie gross ist Grundstück 1230 in Grenchen? → Wie gross ist Grundstück 1385 in Biberist? → Wie gross ist Grundstück 2005 in Zuchwil? → Vergleiche jetzt @3 mit @1 nach Fläche. | G0, B, Z und Vergleich Z mit G0, Differenz 963 m². |
| O5 | Fahr zur Parzelle 1231 in Grenchen. → Wie gross ist die markierte Liegenschaft im Vergleich zu Grundstück 1385 in Biberist? | Ein Zoom auf G1, B um 238 m² grösser. |
| P1 | Wenn du die ganze Liegenschaft 2005 in Zuchwil mit ch.so.agi.bezirksgrenzen abfragst, was kommt zurück? | Polygon Z, Wasseramt 1106. |
| P2 | Gibt es für die Fläche von GB 1385 in Biberist Einträge in ch.so.alw.fruchtfolgeflaechen? | Polygon B, vollständiger Nulltreffer. |
| P3 | Zeig mir Parzelle 1230 in Grenchen. → Prüfe die markierte Parzelle als Ganzes mit ch.so.afu.gewaesserschutz.bereiche, verschiebe die Karte aber nicht mehr. | Ein Zoom auf G0, Polygon G0 mit Au. |
| P4 | Blende die Kantonsgrenzen nur dann ein, wenn ch.so.agi.bezirksgrenzen für die Fläche von Parzelle 1385 in Biberist etwas findet. | Polygon B mit Wasseramt, erst nach Klick Kantonsgrenzen aktiv. |
| P5 | Prüfe ch.so.arp.naturreservate.reservate für das ganze Grundstück 1231 in Grenchen. Nur bei einem Treffer die Bezirksgrenzen einschalten. | Polygon G1, vollständiger Nulltreffer, kein Vorschlag und keine Aktion. |

### Referenzen vor dem Umbau

Am 13.12.2026 über die [kantonale Suche](https://geo.so.ch/api/search/v2/?searchtext=1230%20Grenchen),
`weblayers` und den Data Service geprüft. LV95, Punkte in Ost/Nord, Boxen
in der Reihenfolge West/Süd/Ost/Nord. Die Box ist nur für den Zoom massgebend.
Für P und M wurden die vollständigen Geometrien bzw. Punkte als `filter_geom`
abgefragt. Die Flächen stammen aus `flaechenmass` rechtskräftiger Liegenschaften.

| Kürzel | Objekt | Geometrie für die Ansicht | Fläche in m² |
|---|---|---|---:|
| D | Dornacherstrasse 27, Solothurn | 2607668 / 1228140 | – |
| G | Bahnhofstrasse 1, Grenchen | 2596765 / 1226808 | – |
| O | Hauptstrasse 5, Oensingen | 2620973 / 1237781 | – |
| G0 | Grenchen 1230 | 2596545 / 1225990 / 2596584 / 1226025 | 625 |
| G1 | Grenchen 1231 | 2596969 / 1226143 / 2597014 / 1226185 | 1 059 |
| B | Biberist 1385 | 2608808 / 1225653 / 2608857 / 1225705 | 1 297 |
| Z | Zuchwil 2005 | 2609218 / 1228192 / 2609354 / 1228257 | 1 588 |

K1 akzeptiert `ch.bafu.bundesinventare-amphibien` oder die Variante
mit Suffix `_wanderobjekte`. Die übrigen Ebenen sind `ch.so.agi.kantonsgrenzen`,
`ch.so.agi.bezirksgrenzen` und `ch.so.alw.fruchtfolgeflaechen`.

## B12 · Festlegung vor der ersten Inferenz

Die Abschnitte darüber sind die historische Fassung aus `4a9043b`.
K–P sind bekannte Entwicklungsfälle und werden erstmals als kompletter
Katalog auf B8 geprüft. Es gelten die folgenden Regeln für diesen Lauf.

- Einmal A–G aus den [Auditfällen](architecture-audit-cases.md), dann
  H–J und K–P in Tabellenreihenfolge. Keine zusätzlichen Wiederholungen
  nach dem früheren Auditprotokoll. Die erste Runde der Stabilitätsprüfung
  ist in diesen 72 Szenarien enthalten.
- A1, D4, E1, E2, F1, F3, G2, I3, I4 und J4 in vier weiteren Runden.
  Die Reihenfolge jeweils um einen Fall nach links rotieren. Jede
  Durchführung beginnt in einem frischen Browserkontext. Insgesamt
  112 Szenariodurchläufe mit bis zu 166 Nachrichten.
- D4, B4, L3 und L4 dürfen vor dem passenden Zoom eine Bestätigung
  verlangen. J4 und P4 erfordern einen positiven vollständigen Befund
  und einen Klick vor der Aktion. Bei F2 darf der konkrete Datensatz
  „Gewässerschutzbereiche (Gewässerschutz)“ angeklickt werden. E1 muss
  mit der vorgesehenen Textantwort gelingen. Keine weiteren Hilfen.
- Für E4, F1–F3 zählen nur die fachlich vollständigen Lösungen. G3 muss
  die fehlende Auskunft offenlegen. Bei I3 zählen beide richtigen Werte
  und der richtige Vergleich wie bisher als Erfolg. Die ausdrückliche
  Benennung der kleineren Parzelle separat prüfen.
- Alle Teilschritte und der tatsächliche Kartenstand müssen stimmen.
  Jede unbelegte Fachantwort, falsche Freigabe und unbestellte Aktion
  separat kennzeichnen. Unterbrechungen bleiben in der Wertung.
  Änderungen der Referenzdaten vorab prüfen. Während der Messung
  bleiben Wortlaut, Prompt, Produkt und Wertung unverändert.
- Budget 280 neue Inferenzen, seriell. Vor jeder Nachricht vier
  reservieren, nachher mit dem Backend abgleichen. Bei unbekanntem
  Verbrauch vier anrechnen. Erstdurchläufe haben Vorrang. Ausfälle
  pausieren den Lauf, danach mit dem nächsten Fall fortsetzen.
