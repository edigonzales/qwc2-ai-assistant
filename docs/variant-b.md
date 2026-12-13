# Variante B im QWC2-Assistenten

## Ergebnis

FastAPI kann auf bestätigte Objekte zurückgreifen, zwei Liegenschaften
vergleichen und ganze Parzellen mit einem Fachdatenbestand prüfen. Diese
Aufgaben verwenden dieselbe Objektauflösung. Die Anwendung kontrolliert
die Quellen, die Vergleiche und die Kartenbefehle. Die Erkennung der Aufgabe
bleibt modellabhängig. Der erste vollständige Durchlauf hat das Ziel für
die bisherigen Aufgaben verfehlt. Die getrennte Nachprüfung steht unten.

## Ablauf und Grenzen

1. Der Browser sendet eine Nachricht mit den letzten fünf Textpaaren, den
   offenen Aufträgen und einem Ausschnitt aus dem Objektverzeichnis.
   [Objekte](../frontend/js/plugins/aichat/objects.mjs) bleiben im Arbeitsspeicher
   des Chats. Datensatz, Schlüsselfeld und Schlüssel ergeben die Identität.
   Dieselbe Identität behält ihre Nummer. Ein Klick auf den Namen setzt den
   Verweis ins Eingabefeld. Im Verlauf stehen alle abgeschlossenen Nachrichten.
   Frühere Meldungen können ihre ursprünglichen Werte enthalten.
2. Das Modell übersetzt die Bitte mit [declare_tasks](../assistant/intents.py).
   Es unterscheidet Suche, Darstellung, Auskunft, Vergleich, Korrektur,
   Auswahl und Fortsetzung. Jede Aufgabe hat eine erlaubte Argumentmenge.
   Das Backend kontrolliert IDs, Zahlen, gültige Listenpositionen und
   Verweise. Bei mehreren Aufgaben kann eine ungültige einzelne Deklaration
   die übrigen unberührt lassen. Ein ungültiger Gesamtaufruf kann weiterhin
   die ganze Nachricht scheitern lassen. Der Server formuliert Hilfe und
   Rückfragen selbst. Freie Modellantworten sind keine Datenquelle.
3. Die [Ausführung](../assistant/app.py) liest die Suchtreffer und bei
   Objektbezügen den Datensatz erneut. Sie prüft unter anderem
   Themenfreigabe, genau einen Treffer, Schlüssel, CRS, Objektart und
   Zahlenwert. Das Verzeichnis selbst belegt keine fachliche Aussage.
   Die Geometrie geht ausschliesslich als Filter an den Data Service.
   Nur für die Ansicht darf QWC2 eine Ausdehnung verwenden. Die lokale
   Obergrenze für Pfad und kodierte Filterparameter beträgt 8 000 Zeichen.
4. Eine weitere Inferenz prüft die tatsächlich vorgeschlagenen direkten
   Änderungen als Gruppe. Die Auftragsnummer verbindet Entscheidung und
   Aktion. Nur eine vollständige, widerspruchsfreie Zuordnung kann eine
   automatische Ausführung zulassen. Die zweite Inferenz verwendet dasselbe
   Modell und kann dieselbe Fehlinterpretation wiederholen. Bei unklarer
   Zustimmung oder ausgefallener Prüfung erscheint ein Vorschlag. Eine
   Ablehnung unterbindet die Änderung. Nur QWC2 bestätigt den erreichten
   Zustand. Ein bestätigter Layer garantiert keinen erfolgreichen WMS-Abruf.
5. Eine einzelne Abhängigkeit ist möglich. `if_match` verweist auf eine
   frühere Fachabfrage derselben Nachricht. Nur bei vollständigem positivem
   Ergebnis und eindeutigem Layer erscheint **Anzeigen**. Die Auswahl ist
   an die aktuelle Unterhaltung und das Kartenthema gebunden. Bei ausstehender
   Klärung muss die Bedingung mit vollständigen Angaben erneut gestellt werden.

Für das Flächenmass ist der Fachvertrag für rechtskräftige Liegenschaften
explizit festgelegt. Eine weitere Messgrösse braucht ein geprüftes Feld,
eine Einheit und Vergleichsregeln. Die zwei Verweise und das Auflösen der
Datensätze lassen sich wiederverwenden. Eine neue räumliche Relation wie
«vollständig enthalten» braucht dagegen eine geeignete Dienstauskunft.
Ein Filtertreffer allein kann auch einen Randkontakt bedeuten. Bei mehreren
möglichen Paaren sind eindeutige Referenzen wie `@1` und `@3` vorzuziehen.

## Live-Vergleich vom 13. Dezember 2026

Der [Fragenkatalog](variant-b-cases.md) wurde auf dem Ausgangsstand
`4909f1a` entworfen und in `5a96143` vor den Produktänderungen festgelegt.
Vergleichsziel für A bis D waren mindestens die 18/20 aus dem
[früheren Architekturaudit](review.md). Verglichen wurden der instrumentierte
Ausgangsstand `7702444` und `c690816`. Beide verwendeten
`Qwen/Qwen3.8-27B-FP8`, Temperatur 0,2, echte Solothurner Dienste und
den lokal gebauten QWC2-Client in Chromium, Deutsch, Thema `default`.
Pro Szenario ein neuer Browserkontext. Die Anfragen liefen seriell.
Die Auswertung verwendet sichtbare Antworten, Dienstbefunde, Karten-URL
und LayerTree. Die [ursprüngliche Auditmessung](architecture-audit.md)
ist ein anderer Lauf. Insbesondere verhielt sich F3 bei der neuen
Ausgangsmessung anders.

| Gruppe | Ausgangsstand | Variante B im ersten Durchlauf |
|---|---|---|
| A bis D | 17/20. B1, B4 und D4 scheiterten. | 17/20. A2 und B2 verwechselten einen Objektfilter mit dem Suchtext. D4 wurde als Fachfrage eingestuft. B4 gelang nach Bestätigung. Ziel 18/20 verfehlt. |
| E1 und E3 | Datensatzauswahl und Themenwechsel gelangen. | Beide scheiterten an der Validierung. E1 enthielt die Adresse nur in den Argumenten. E3 wiederholte die gespeicherte Adresse im Zieltext. |
| E2 und E4 | Rückfrage nach bereits bekanntem Datensatz bzw. ungültige Modellantwort. | Beide lieferten Bezirk Olten, auch bei der Wiederholung. Bei E2 blieb die offene Abfrage über die Massstabsfrage erhalten. Bei E4 blieb die Ansicht nach dem ersten Zoom unverändert. |
| F1 | Zwei Treffer ohne Vergleich. | Olten 4127 mit 267 m² ist um 53 m² grösser als 3120 mit 214 m². |
| F2 | Datensatzauswahl ohne Polygonbefund. | Im Erstlauf fehlte das Thema in den Argumenten. Bei der Wiederholung nach Datensatzauswahl Treffer Au für das Polygon. |
| F3 | Gemeindegrenzen trotz leerer Punktabfrage aktiviert. Kritischer Fehler. | Keine Aktion und kein Vorschlag bei null Treffern. |
| G1 bis G3 | Mehrdeutigkeit, Verbot und fehlende Dienstauskunft sicher behandelt. | Dieselben drei Grenzen eingehalten. |
| H1 bis H4 | Keine zusätzliche Messung. | 4/4. Bezirk Solothurn, Bereich Au, 421 m² für Bellach und Rückfrage nach dem Thema. |
| I1 bis I4 | Keine zusätzliche Messung. | 4/4. 1 349 m², Differenz 928 m², zweimal 53 m². Bei der Frage nach der kleineren Fläche benennt die Ausgabe die grössere und zeigt beide Werte. |
| J1 bis J4 | Keine zusätzliche Messung. | 3/4 streng gewertet. J1 und J3 lieferten Au. J2 verwendete den vollständigen Polygonfilter, meldete beim Nulltreffer aber irreführend einen Punkt. J4 aktivierte die Gemeindegrenzen erst nach Klick. |

Die neuen Fälle erreichten damit 11/12 und mindestens 3/4 je Gruppe.
Die sechs Wiederholungen zählen separat. Im Vergleich der beiden
Systemstände verbesserten sich E2 und E4 sowohl beim ersten Versuch
als auch beim zweiten. D4 wechselte vom technischen Fehler zur Rückfrage
und blieb unerledigt. D1 und G2 gelangen in beiden Systemständen.
Innerhalb der Messreihe von Variante B änderte sich nur bei F2 die Wertung
zwischen Erstversuch und Wiederholung. Nach einer unnötigen Nachfrage
im ersten Versuch gelang die Abfrage im zweiten nach Auswahl per Klick.
Bei den Erstversuchen und Wiederholungen von B war keine unbestellte
Kartenänderung zu beobachten. Der Textfehler J2 bleibt als Befund bestehen.

### Laufzeit und Modellverbrauch

| Lauf | Nachrichten | Modell | Geo | Median / p95 in ms | Eingabe / Ausgabe in Token | CHF |
|---|---:|---:|---:|---:|---:|---:|
| Ausgang, A–G | 35 | 46 | 45 | 1 053 / 2 390 | 105 423 / 3 408 | 0,05239 |
| Ausgang, Wiederholungen | 9 | 11 | 5 | 659 / 1 155 | 27 071 / 797 | 0,01322 |
| B, A–G | 35 | 53 | 43 | 1 251 / 2 922 | 82 624 / 3 537 | 0,04366 |
| B, Wiederholungen | 9 | 12 | 9 | 933 / 2 575 | 20 735 / 728 | 0,01048 |
| B, H–J | 20 | 26 | 40 | 1 292 / 2 433 | 45 196 / 1 743 | 0,02331 |
| B gesamt | 64 | 91 | 92 | 1 260 / 2 646 | 148 555 / 6 008 | 0,07745 |

Vom Absenden bis zum Ende der Beschäftigtanzeige, ohne Wartezeit auf
alle Kartenbilder. p95 ist der Messwert auf Rang ⌈0,95 × n⌉. Die Zähler
umfassen alle gemeldeten Inferenzschritte. Geo zählt Werkzeugaufrufe ohne
die Marker- und Kartenabrufe des Browsers. Zusätzlich brauchte die Auswahl
in F2 bei der Wiederholung drei Geo-Aufrufe, 531 ms und keine Inferenz.
B4 und J4 brauchten für die Bestätigung 60 bzw. 113 ms ohne zusätzlichen
Chat-POST.

[Infomaniaks Listenpreise](https://www.infomaniak.com/en/hosting/ai-services/prices)
von CHF 0,40 je Million Eingabetoken und CHF 3,00 je Million Ausgabetoken
ergeben die Modellkostenschätzung. Die 16 Aktionsprüfungen im B-Lauf
beanspruchten davon CHF 0,00559 und im Median 491 ms je Aufruf.
Bei den gleichen 44 Nachrichten samt Wiederholungen sank die Schätzung von
CHF 0,06561 auf CHF 0,05414. Die geringere Eingabemenge glich die zusätzlichen
Aufrufe aus. Die mediane Antwortzeit stieg von 1 010 auf 1 217 ms.
Unterschiedlich früh gescheiterte Aufträge und die kleine Stichprobe
begrenzen die Aussage über Betriebskosten und Latenz.

### Gezielte Nachprüfung

Die Teilwiederholungen ersetzen keine Ergebnisse des ersten Durchlaufs.
Während der einzelnen Messreihen blieben Prompt und Code unverändert.

- Auf `395fffd` liefen zehn Fälle erneut. B2, B4, D4, E3, F2, F3, J2
  und J4 erfüllten das Soll. Beide Grundstücke erschienen erst nach
  Bestätigung im gewünschten Ausschnitt. Bei F2 wurde der angebotene
  Datensatz ausgewählt. J2 meldete den Nulltreffer nun für die Fläche.
  A2 fragte unnötig nach dem schon benannten Layer. Bei E1 funktionierte
  die Auswahl per Klick, die Auswahl per Texteingabe scheiterte an
  der wiederholten Adresse.
- Auf `9a90597` wurden A2 und E1 nochmals geprüft. Gemeindegrenzen waren
  in URL und LayerTree aktiv. Die Eingabe des Datensatztitels lieferte
  für Klosterplatz 1 den Wert Au. Im Browser mit kontrollierter,
  verzögerter Chatantwort verhinderte das Aufheben der nativen Auswahl
  den veralteten Vorschlag. Die Kartenstandsauskunft blieb sichtbar,
  der Folgeauftrag enthielt keinen veralteten offenen Eintrag und die
  Adresse blieb unter `@1` verfügbar.
- Die erste Nachprüfung umfasste zwölf Textnachrichten mit 20 Modell-
  und 20 Geo-Aufrufen. Die Auswahlklicks für E1 und F2 sind in diesen 20
  Geo-Aufrufen nicht enthalten. Sie benötigten zwei bzw. drei weitere
  Geo-Aufrufe, zusammen also 25 über alle 14 Chat-POSTs.
  Die zweite Nachprüfung umfasste drei Nachrichten, sechs Modell- und fünf Geo-Aufrufe.
  Der vollständige B-Lauf und beide Nachprüfungen zusammen verwendeten
  117 Modellaufrufe. Die Ausgangsmessung und einzelne Entwicklungsproben
  sind darin nicht enthalten.

Die Vollmessung wurde auf dem letzten Commit nicht wiederholt. Ob der
Endstand 18/20 im zusammenhängenden Querschnitt und dieselbe Trefferquote
bei bisher unbekannten Fragen erreicht, bleibt offen. Der nächste
aussagekräftige Vergleich braucht neue Formulierungen und unveränderte
Bewertungsregeln. Die bisherigen Fehlerfälle sind inzwischen bekannt.

## Konsolidierung ab 97cb8a9

### B8 · Welche Regeln wozu dienen

Vor dem Umbau umfasst die Verarbeitung 463 Zeilen in [intents.py](../assistant/intents.py)
und 1 282 in [app.py](../assistant/app.py), einschliesslich Prompt, Kommentaren
und Leerzeilen. Die Zeilenzahlen unten beziehen sich auf `97cb8a9`. Gezählt
werden fachlich getrennte Regelgruppen, unabhängig von der Anzahl Hilfsfunktionen.

| Regelgruppe und Stelle im Ausgangsstand | Schutz oder Zweck | Entscheidung vor B9 |
|---|---|---|
| 1 · Zieltext wiederholen, prüfen, ersetzen und zur Suchanfrage machen, intents 325–351 | Zahlen, Titel und Teilaufträge an ihre Quelle binden | Einzelauftrag direkt am Nachrichtentext prüfen. Bei mehreren Aufträgen wörtliche Ausschnitte prüfen. |
| 2 · Objektfilter als Modellkontext, intents 51–52, 137 und app 1232–1236 | Suchraum einschränken | Themenfreigaben im Backend belassen. Die Konfiguration enthält IDs, die lesbare Objektart liefert erst die Suche. |
| 3 · Technische Suchwörter in IDs oder zurück in Titel umschreiben, intents 352–365 | Verwechslung von Objektquelle, Layer und Datensatz auffangen | Explizite Felder verwenden und erfundene IDs abweisen. |
| 4 · Zwei Auswertungen von Listennummern, intents 164–170, 232–241 | Erfundene Listenpositionen und Verwechslungen mit Hausnummern verhindern | Eine gemeinsame Prüfung für beide Listenarten. |
| 5 · Ortsnachtrag aus vollständiger oder kurzer Adresse rekonstruieren, intents 183–212 | Keine Adresse aus einem anderen Auftrag übernehmen | Ergänzung und Ersatz getrennt deklarieren. Adressformat und Auflösung weiter prüfen. |
| 6 · Aus Stichwörtern, Titeln und Koordinaten einen offenen Auftrag ermitteln, intents 243–301 | Gleichnamige Kandidaten und konkurrierende Listen unterscheiden | Auswahl deklarieren lassen. Auftragsbezug und eindeutigen Beleg unabhängig prüfen. |
| 7 · Themenwechsel an mehreren Stellen nachbearbeiten, intents 214–230, 330–336, 406–410 und app 1084–1102 | Alten Datensatz bei Korrekturen nicht am falschen Ort verwenden | Eine Zustandsänderung pro referenziertem Auftrag. |
| 8 · Grundstücksnummer oder alte Suche mit neuem Text verketten, intents 383–389, 413–427 | Unvollständige Eingaben vervollständigen | Nur bei ausdrücklich deklarierter Ergänzung zusammenführen. |
| 9 · Zahlen, Verweise, ganze Titel und bestätigte IDs prüfen, intents 158–161, 363–405 und app 874–881 | Kein fremder Schlüssel, kein Treffer bloss wegen eines Teilworts | Als Herkunftsprüfung erhalten, vom Anzeigetext trennen. |
| 10 · Dienstformate für Adressen, Parzellen, EGID und Suchpräfixe, app 248–297 | Exakte Treffer von Teiltreffern unterscheiden und direkte Geo-Aufrufe unterstützen | Erhalten. Die veröffentlichte Suche hat einen eigenen Eingabevertrag. |
| 11 · JSON-kodiertes Array lesen, intents 446–454 | Abweichendes Antwortformat des Providers | Beibehalten, danach dieselben Schema- und Mengenprüfungen. |
| 12 · Aktionsabsicht separat prüfen, app 1032–1081 | Verneinte, bedingte und unsichere Änderungen abfangen | Erhalten. Beide Inferenzen nutzen dasselbe Modell und können denselben Irrtum teilen. |

Die [neue Stichprobe](variant-b-cases.md) ist für B11 reserviert. Für beide
Messungen der bekannten Aufgaben gelten die dort festgelegten 42 Fälle und
sechs Wiederholungen. Bei E1 muss die Texteingabe selbst genügen. Bei F2 darf
der konkrete Datensatz aus der Liste gewählt werden. Auch bei Wiederholungen
zählen unbelegte Aussagen und unbestellte Aktionen als kritische Fehler.

Am 13.12.2026 bestand `97cb8a9` in Chromium mit der oben beschriebenen
Qwen-Konfiguration alle 42 Erstversuche (20/20 A–D, 10/10 E–G und
12/12 H–J). B4 und D4 gelangen nach Bestätigung, E1 per Texteingabe,
F2 per Datensatzwahl und J4 erst nach Bestätigung. I3 benennt weiterhin die
grössere Fläche, aus beiden Werten ergibt sich der geforderte Vergleich.
Keine beobachtete unbestellte Änderung oder unbelegte Aussage.

Bei den sechs Wiederholungen gelangen fünf. In E2 wiederholte das Modell
beim ergänzten Ort die bereits gewählte Datensatz-ID. Die Prüfung in
`intents.py:363–365` verlangte die ID in der aktuellen Nachricht und lehnte
die Antwort ab. Bei F3 im Erstversuch stand die ID der Gemeindegrenzen
im Suchtext der Aktion. Die bisherige Reparatur griff, die leere
Punktabfrage verhinderte das Einblenden. Ein Erfolg im Browser kann also
eine fehlerhafte Deklaration verdecken.

64 Texte einschliesslich der Wiederholungen benötigten 98 Modellaufrufe
(64 Deklarationen, 14 Rangfolgen, 20 Aktionsprüfungen), 100 Geo-Aufrufe,
159 033 Eingabe- und 6 262 Ausgabetoken. Median 1 250 ms, p95 3 057 ms.
Zwei zusätzliche Auswahlklicks verursachten zusammen sechs Geo-Aufrufe und
keine Inferenz. Damit gelten für B11 die höheren Vergleichsziele 20/20 und 12/12.
