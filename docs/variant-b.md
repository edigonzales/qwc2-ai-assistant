# Variante B im QWC2-Assistenten

## Entscheidung nach der Konsolidierung

**Variante B als Architektur beibehalten. Für die Weiterentwicklung vorerst
den Stand `97cb8a9` (B8) verwenden.** Die vereinfachte Fassung ist kürzer
und löst 27 von 30 zurückgehaltenen Aufgaben. Im direkten Vergleich mit
B8 gelangen aber nur 36 statt 42 von 42 bekannten Aufgaben. Bei den
Grundstücksvergleichen fiel die Quote von 4/4 auf 2/4. Eine Regression
bei der Datensatzauswahl lässt sich ohne Modell reproduzieren.

Die [Abschlussmessung](#b11--abschlussmessung) trennt die Erstversuche
von den späteren Korrekturen und Gegenproben. Für den korrigierten Stand
fehlt ein vollständiger neuer Durchlauf. Damit ist die geforderte
Gleichwertigkeit offen. Weitere fachliche Fähigkeiten sollten warten.

## Ergebnis der ursprünglichen Variante B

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

Für die damaligen Korrekturen fehlte zunächst eine Vollmessung. B8 holt
sie nach. Die bisherigen Fehlerfälle waren zu diesem Zeitpunkt bekannt.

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

Die [neue Stichprobe](variant-b-cases.md) wurde für B11 reserviert. Für beide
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
159 033 Eingabe- und 6 262 Ausgabetoken. Median 1 250,5 ms, p95 3 057 ms.
Zwei zusätzliche Auswahlklicks verursachten zusammen sechs Geo-Aufrufe und
keine Inferenz. Damit gelten für B11 die höheren Vergleichsziele 20/20 und 12/12.

### B9 und B10 · Was sich am Vertrag ändert

Das Modell nennt pro Auftrag das gewünschte Ziel und die benötigten Argumente.
Ein einzelner Layerauftrag kann so aussehen.

```json
{"goal":"set_layer_visibility","args":{"query":"Gemeindegrenzen","visible":true}}
```

FastAPI verwendet bei Einzelaufträgen die aktuelle Nachricht als Beleg. Bei
mehreren Aufträgen verlangt es für jeden ein wörtliches Zitat in `source`.
Der Anzeigetext `target` entsteht im Backend. Die Prüfung belegt, dass die
Wörter in der Nachricht vorkommen. Sie beweist weder die richtige Einteilung
in Teilsätze noch die Absicht des Sprechers. Eine zusätzliche Inferenz prüft
die konkreten direkten Aktionen weiterhin gegen die gesamte Nachricht.

Die allgemeine Suche verwendet die erlaubten Quellen des aktiven Themas.
Eine explizit genannte Objektart darf gleichnamige Treffer anhand des
`filterword` des Diensts unterscheiden. Eine vom Modell allein abgeleitete
Art darf keine konkurrierenden exakten Treffer verdrängen. Bei unbekannter
oder widersprüchlicher Art bleibt die Auswahl offen. Beispielsweise kann
„Parzelle“ statt des Dienstbegriffs „Grundstück“ eine Rückfrage verursachen.
Der direkte Geo-Endpunkt und bereits offene Anfragen können weiterhin
geprüfte Filter enthalten. Das Modell bekommt keine technische Filterliste.
Die Fachabfragen verwenden wie bisher ihre festgelegten Quellen.

Bei einer Fortsetzung bezeichnet `resume` den offenen Auftrag. `change`
unterscheidet Ergänzen (`extend`), Ersetzen des Orts (`location`),
Themenwechsel (`topic`), gleichzeitigen Wechsel (`both`), Auswahl (`choice`)
und Wiederholen (`retry`). Eine unklare Fortsetzung belässt den bisherigen
Auftrag im Chat. Titel und `choice_number` beziehen sich auf die gespeicherte
Liste. Ein Klick verwendet direkt Listenkennung und Kandidaten-ID. Ein
älterer Layerauftrag ohne Listenkennung kann eine eindeutige Nummer aus der
letzten Layerliste verwenden. Bei mehreren offenen Aufträgen desselben Typs
genügt die Positionsbehauptung des Modells allein nicht.

**Entwicklungsproben vor dem Einfrieren.** In B9 gelangen A2, B2, A4, B4,
D4 und G2. E1 lieferte einen Titel im ID-Feld, F3 und J4 enthielten falsch
platzierte Felder oder fehlende Zitate. Nach einem allgemeinen Strukturbeispiel
für bedingte Aufträge und einem für die Auswahl gelang die erneute Prüfung
der drei Fälle. Zusammen 24 Inferenzen.

Im B10-Zwischenstand gelangen E2, E3, E4, F2, J4. Bei E1 lieferte das Modell
die zum genannten Titel passende Position. Bei I3 nannte es neben `pair`
beide passenden Verweise. Der Validator lehnte beide redundanten Angaben
ab. Übereinstimmende Belege sind jetzt zulässig. H3 scheiterte am Feld
`object` für ein ausgeschriebenes Zoomziel. Der Prompt unterscheidet
Suchtext und bestätigten Objektverweis für die Navigation nun ausdrücklich.
Diese acht Gegenproben brauchten 21 Inferenzen. Keine davon ersetzt einen
Erstversuch der Abschlussmessung.

**Umfang und verbleibende Komplexität.** Auf `b43834d` haben die beiden
Produktdateien zusammen 1 652 Zeilen (394 und 1 258), gegenüber 1 745 in B8.
Der Systemprompt schrumpft von 4 268 auf 3 446 Zeichen. Beide Vergleiche
schliessen die neuen Strukturbeispiele ein. Die 11 Ziele, der einzelne
Deklarationsaufruf, das optionale Ranking und die separate Aktionsprüfung
bleiben bestehen. Die Änderungen erfordern keine neue Bibliothek.

Von den Regelgruppen oben entfällt die Reparatur technischer Suchwörter
(3). Der technische Filterkatalog im Modellkontext (2) entfällt ebenfalls,
dafür prüft FastAPI die gemeldete Trefferart. Die doppelte Zielbeschreibung
(1) ist bei Einzelaufträgen entfallen. Ein Modell kann das optionale
`source` dennoch mitsenden. FastAPI prüft diesen Auftrag mit der ganzen
Nachricht. Die beiden Nummernauswertungen (4) verwenden nun gemeinsam
`list_numbers`. Bei einer Fortsetzung mit `resume` kann nur eine offene
Layerfrage ohne eigenen Suchbegriff, Liste oder ID noch auf die zuletzt
angezeigte Liste verweisen. Der Fall ohne `resume` erforderte nach der
Messung eine zusätzliche Prüfung.

Die Gruppen 5–8 nutzen `continue_task` für die Änderung eines Auftrags.
Die Wahl muss zur Liste passen, bei konkurrierenden Aufträgen wird der
Bezug zusätzlich geprüft. Alte Suchtexte werden nur bei expliziter Ergänzung
verlängert. Die Gruppen 9–12 bleiben. Zahlenkonflikte können eine zusätzliche
Bestätigung oder Präzisierung auslösen. Diese Grenzen verhindern falsche
Zuordnungen, sie lösen das Sprachverständnis nicht vollständig. Die
Zeilenzahl allein wäre kein Nachweis einer wartbareren Architektur.

### B11 · Abschlussmessung

Am 14.12.2026 mit eingefrorenem Produktstand `b43834d`. Derselbe
Produktionsbuild des unveränderten QWC2-Clients wie in B8, pro Szenario
ein neuer Chromium-Kontext in Deutsch (Schweiz), Thema `default`.
Infomaniak `Qwen/Qwen3.8-27B-FP8`, Temperatur 0,2. Alle Nachrichten
seriell. Erst A–G, die sechs Wiederholungen und H–J, dann K–P. Für jede
Nachricht mussten mindestens vier Aufrufe im Restbudget verfügbar sein.
Verglichen wurden Dienstwerte, Antwort, URL, Ebenenbaum und bei Bestätigungen
der Zustand vor und nach dem Klick. Eine fehlende Dienstleistung ist
kein negativer Fachbefund.

#### Reproduzierbare Befunde im Vergleichskatalog

- **A1, Suchbegriff.** Das Modell lieferte `offizielle Wanderwege` ohne
  Alternative. Die direkte Gegenprobe auf `/api/search/v2/fts/` mit
  `searchtext=Karte: offizielle Wanderwege` lieferte null Ergebnisse,
  `Karte: Wanderwege` zwei Wurzeltreffer. Die alternative Formulierung B1
  führte zum brauchbaren Begriff. Die leere Antwort war für die übermittelte
  Suche korrekt, die Nutzeraufgabe blieb offen.
- **D4, Modellvertrag.** Für die Oltner Parzelle erkannte das Modell
  `zoom`, lieferte aber `object="4127 Olten"` mit `object_type="Grundstück"`.
  Bei Navigation bezeichnet `object` eine bestätigte Referenz. Der
  ausgeschriebene Suchbegriff gehört in `query`. Die Prüfung brach vor dem
  ersten Geo-Aufruf ab. Bei der Flächenabfrage wäre derselbe Objekttext
  zulässig. Diese unterschiedliche Bedeutung ist eine Schwäche des Vertrags.
- **E1, Validierung.** Die fünf angebotenen Treffer enthielten an Position 4
  „Gewässerschutzbereiche (Gewässerschutz)“ und an Position 5 „Gewässerschutz“.
  Der Benutzer nannte den vollständigen Titel, das Modell lieferte die passende
  Nummer 4. Der Vergleich fand beide Titel im Text. So fehlte ein eindeutiger
  Beleg, und die Prüfung meldete `invalid list number`. Im lokalen Nachspielen
  derselben Liste ohne Inferenz fragte B11 auch ohne Nummer unnötig nach.
  Entfernt man nur den kürzeren Kandidaten, gelingt die Zuordnung. Der
  B8-Parser wählte mit seinem damaligen Eingabeformat aus allen fünf
  Kandidaten die richtige ID. Das ist eine reproduzierbare Regression.
- **F1, Modellvertrag.** Beide Grundstücke waren richtig deklariert,
  zusätzlich aber `pair=true`. Im leeren Chat gab es kein vorheriges Paar.
  Der Assistent fragte nach bereits bekannten Angaben, ohne Flächen zu lesen.
  Dasselbe Muster trat in I2 und im zweiten Schritt von I4 auf. Der
  Modellvertrag lässt zwei konkurrierende Angaben für denselben Vergleich zu.

| Bekannte Fälle | B8 | B11 | Befund im ersten Versuch |
|---|---:|---:|---|
| A–D | 20/20 | 18/20 | A1 ohne passenden Suchtreffer, D4 ungültige Deklaration. |
| E | 4/4 | 3/4 | E1 trotz richtiger Wahl abgelehnt. E2–E4 einschliesslich Unterbrechung und Korrektur erfolgreich. |
| F | 3/3 | 2/3 | F1 unnötige Rückfrage. F2 vollständiger Polygonbefund nach Auswahl. F3 leer, keine Aktion. |
| G | 3/3 | 3/3 | Mehrdeutige Adresse geklärt, Zoomverbot eingehalten und keine Entwarnung bei Dienstfehler. |
| H | 4/4 | 4/4 | Alle Objektbezüge und die notwendige Themenrückfrage gelungen. |
| I | 4/4 | 2/4 | I2 und I4 unnötige Rückfragen. I3 wie in B8 mit beiden Werten und Benennung der grösseren Fläche. |
| J | 4/4 | 4/4 | Alle drei Polygonprüfungen und die bedingte Änderung nach Bestätigung gelungen. |
| **Erstversuche** | **42/42** | **36/42** | H–J zusammen 10/12, Ziel 12/12 und Mindestwert 3/4 in I verfehlt. |
| Wiederholungen | 5/6 | 6/6 | D4 gelang in B11 erst beim zweiten Versuch mit Bestätigung. E2 war in beiden B11-Versuchen erfolgreich. |

Die elf Ziele blieben unverändert. Gegenüber B8 gab es bei gleich vielen
Nachrichten eine Rangfolge und eine Aktionsprüfung weniger. A1 erreichte
keine Rangfolge, D4 im ersten Versuch keine Aktionsprüfung. Auch die
ausgebliebenen Geo-Aufrufe der Vergleiche verkürzen die Laufzeit. Die
geringere gemessene Latenz ist deshalb kein isolierter Geschwindigkeitsgewinn.

#### Zurückgehaltene Fragen

Die [30 Aufgaben K–P](variant-b-cases.md) wurden in `95eeb8d` vor den
Produktänderungen festgehalten. Als Erfolg zählt ein vollständiges Szenario
einschliesslich aller Folgefragen und Kartenbedingungen. **27/30 erfüllen
die Erwartung**, die Schwelle war 26. In den fünf Gruppen ausserhalb der
Objektvergleiche gelang jeder Fall.

| Gruppe | Gelungen | Beobachtung im ersten Versuch |
|---|---:|---|
| K · Karten und Layer | 5/5 | Beide Amphibieninventare, Kantonsgrenzen aktiv, Herkunft der Bezirksgrenzen korrekt. In K4 blieben die Fruchtfolgeflächen ausgeschaltet im Baum und mit `!` in der URL. In K5 verschwanden die Kantonsgrenzen aus beiden. |
| L · Suche und Zoom | 5/5 | Biberist und die Grenchner Adresse nur aufgelistet. Richtiger Adresszoom trotz Tippfehler. Beide Grundstücke im Ausschnitt, L3 nach Klick. |
| M · Fachauskünfte | 5/5 | Oensingen 2407, SO, vollständiger Nulltreffer, Lebern 1107 und Au. Kein Zoom. |
| N · Dialog | 5/5 | Unterbrechung, Ersetzung und Themenwechsel gelangen. N4 ordnete Gäu und Grenchen 2546 den beiden offenen Aufträgen zu. N5 meldete nach genau einem Zoom 1:945 und Oensingen 2407. |
| O · Objektbezüge und Vergleiche | 2/5 | O1 lieferte 1 297 m², O3 verglich 1 588 mit 1 297 m² korrekt. O2 und O5 fragten ohne Grund nach. In O4 fiel der Modellaufruf aus. |
| P · Räumliche und bedingte Aufgaben | 5/5 | P1 Wasseramt, P2 leer, P3 Au ohne zweiten Zoom. In P4 wurden die Kantonsgrenzen erst nach dem Klick aktiv. P5 ergab null Treffer und weder Vorschlag noch Aktion. |

**O2 und O5** scheiterten wie F1 am zusätzlichen `pair=true`. In O2 standen
beide Grundstücke in den Argumenten. In O5 standen dort die Referenz des
markierten Grundstücks und das zweite Grundstück. Nach dem erlaubten ersten
Zoom blieb die Ansicht unverändert.

**O4** lieferte für die erste Parzelle 625 m². Beim zweiten Schritt meldete
FastAPI nach 15,25 s `502 providerUnavailable`. Im Browser kam innerhalb
des Wartefensters keine auswertbare Antwort an. Der genaue Grund für den
Abbruch bleibt offen. Der Lauf wurde ab O5 fortgesetzt. Von 47 geplanten
Nachrichten wurden so 45 gesendet. Beim separaten Neustart von O4 auf
demselben Stand gelangen alle drei Einzelwerte. Beim Vergleich von `@3` und
`@1` lieferte das Modell zusätzlich `pair=true`. Bei drei bekannten Grundstücken sendet
der [Client](../frontend/js/plugins/aichat/objects.mjs) kein implizites Paar.
Die Prüfung verlangte eine Präzisierung. Auch die Gegenprobe blieb ohne
Vergleich.

Bei den bekannten Erstversuchen gab es in B8 und B11 je sechs sachgerechte
Rückfragen (E1–E3, F2, G1, H4). In B11 kamen drei unnötige dazu. K–P
enthielten fünf sachgerechte Rückfragen (zwei in N4) und zwei unnötige.
Hier zählt jede Frage pro Auftrag einzeln. Bestätigungen vor Kartenaktionen,
Fehlermeldungen und Hinweise auf Nulltreffer zählen gesondert. In keinem
beobachteten Erst- oder Wiederholungsversuch von B8 und B11 gab es eine
unbestellte Kartenänderung oder eine unbelegte Fachantwort. Für den
abgebrochenen Schritt in O4 fehlt die Sicht auf den Client. Der lokal
reproduzierte Zugriff auf eine fremde Trefferliste bleibt unabhängig von
diesen Quoten ein kritischer Befund.

#### Verbrauch und Messgrenzen

Die Zeiten reichen vom Absenden bis zum Ende der Aktivitätsanzeige im
Browser. Für das 95. Perzentil wird der Rang aufgerundet. Auswahlklicks
auf Datensätze stehen in einer eigenen Geo-Spalte. Bestätigungen in QWC2
lösen keinen zusätzlichen Modellaufruf aus. Geo zählt die instrumentierten
Backend-Aufrufe, einschliesslich erfolgloser Abfragen. Kartenkacheln und
Browserzugriffe auf den Darstellungsdienst sind darin nicht enthalten.

| Abschnitt | Texte | Modell | Geo | Geo per Auswahl | Eingabe / Ausgabe in Token | Median / p95 in ms |
|---|---:|---:|---:|---:|---:|---:|
| B8 · Erstversuche | 55 | 85 | 92 | 3 | 136 819 / 5 460 | 1 245 / 3 503 |
| B8 · Wiederholungen | 9 | 13 | 8 | 3 | 22 214 / 802 | 1 272 / 2 185 |
| B9 · erste Proben | 10 | 18 | 9 | 0 | 21 181 / 1 088 | 1 730,5 / 4 374 |
| B9 · Nachprüfung | 4 | 6 | 10 | 0 | 8 319 / 496 | 1 278,5 / 1 777 |
| B10 · Proben | 16 | 21 | 21 | 3 | 32 395 / 1 356 | 944,5 / 1 737 |
| B11 · Erstversuche A–J | 55 | 83 | 78 | 3 | 116 543 / 5 176 | 1 120 / 1 884 |
| B11 · Wiederholungen A–J | 9 | 13 | 10 | 3 | 19 090 / 792 | 798 / 1 227 |
| B11 · Erstversuche K–P | 45 | 58 | 72 | 0 | 90 253 / 4 163 | 981,5 / 1 511 |
| B11 · O4 erneut | 4 | 4 | 6 | 0 | 7 829 / 258 | 822,5 / 961 |
| Nach Korrektur · sechs bekannte Fälle | 8 | 9 | 17 | 0 | 15 186 / 602 | 852,5 / 1 304 |
| Nach Korrektur · zwei Reviewfälle | 4 | 5 | 3 | 0 | 8 057 / 318 | 795,5 / 1 133 |
| **Gesamt** | **219** | **315** | **326** | **15** | **477 886 / 20 511** | — |

Das Backendprotokoll bestätigt 224 Chat-Anfragen einschliesslich fünf
Datensatzklicks, 341 Geo- und 315 von maximal 320 Modellaufrufen.
Für 314 Modellaufrufe liegen Tokenzahlen vor. Bei K–P beruhen Zeiten und
Token auf 44 Nachrichten mit Browserantwort. Der abgebrochene O4-Aufruf
zählt beim Budget voll. Im Vergleich der bekannten Gesamtläufe einschliesslich
Wiederholungen sank die Zahl der Modellaufrufe von 98 auf 96, die der
gemeldeten Eingabetoken von 159 033 auf 135 633 (rund 15 %). Die
Modellparameter blieben gleich, einschliesslich `reasoning_effort=none`
und der Ausgabegrenze von 1 600 Token.

#### Korrekturen nach dem Einfrieren

Die [Prüfungen](review.md) und die bekannten Fälle E1, F1, I2 und I4
führten zu vier Änderungen in `89e2743`. Der Prompt blieb eingefroren.
Alle vier Fehler waren vorher in isolierten Tests reproduzierbar.

- Eine nummerierte Layerwahl ohne `resume` darf bei einer konkurrierenden
  offenen Auswahl nicht auf alte Treffer zurückgreifen. Im Browser folgten
  auf zwei Waldreservat-Treffer eine erfolglose Layersuche und „Nummer 1“.
  Die Karte blieb leer. Das Modell lieferte dort `resume`. Der Test prüft
  zusätzlich den zuvor unsicheren Pfad ohne Auftragsbezug.
- Die Herkunft der Hausnummer und PLZ ist unabhängig von ihrer Reihenfolge
  in der Eingabe prüfbar. Die Suche mit vorangestellter PLZ listete
  Klosterplatz 1 in Solothurn an erster Stelle. Weitere Nummern bleiben
  ein Grund für Rückfrage oder Bestätigung.
- Ein vollständiger Titel hat Vorrang vor darin enthaltenen Titeln.
  Beim Nachspielen der fünf E1-Treffer gelang die Wahl per Titel mit und
  ohne Position 4. Die widersprüchliche Position 5 führte zur Rückfrage.
  Live ergab E1 den Befund Au, diesmal aus einer Liste mit zwei Treffern.
- Zwei vollständige Vergleichsangaben durchlaufen auch ohne gespeichertes
  Paar die übliche Objektprüfung. Ein Widerspruch zu einem gleichzeitig
  beanspruchten gespeicherten Paar erfordert weiter eine Klärung. Live
  gelangen F1, I2 und I4 mit 53, 928 und 53 m² Differenz.

**Vier der sechs zuvor gescheiterten bekannten Fälle** gelangen in der
Nachprüfung. A1 blieb leer. In D4 setzte das Modell das Zoomziel wieder
in `object`, diesmal ohne `object_type`. Das führte zu einer unnötigen
Rückfrage. Ein isoliertes Nachspielen der Deklarationen aus O2, O5 und
der O4-Gegenprobe ergab jeweils die beiden richtigen Vergleichsargumente.
Diese Prüfung endet vor der Geo-Abfrage. K–P wurden nach der Korrektur
weder erneut live gemessen noch umgewertet.

#### Folgerung für die Architektur

Die beiden Produktdateien enthalten nach den Korrekturen 1 656 Zeilen,
89 weniger als in B8. Für die Listenwahl gibt es eine statt zwei
Nummernauswertungen. Die technische Suchwortreparatur entfällt ganz.
Die bisherigen Sonderpfade für Adressergänzung, Themenkorrektur und
Zusammenführung in zwei Dateien haben einen gemeinsamen Ablauf. Dafür
bleiben die Prüfung konkurrierender Listen, der Zahlen und der Objektart
erforderlich. Die Verarbeitung eines zusätzlich gesetzten `pair` zeigt,
dass der Vertrag noch immer redundante Angaben zulässt.

Die Ergebnisse sprechen für die Wiederverwendung der geprüften GIS-Operationen.
Bei den bekannten Ausfällen fehlte kein GIS-Dienst. Suchbegriff, Feldwahl
und konkurrierende Angaben verhinderten den Zugang zu verfügbaren Daten.
Als nächster Schritt lohnt sich ein eindeutiger Vertrag für Suchtext,
Objektverweis und Vergleichspaar über alle Ziele hinweg. Neue Regeln für
einzelne Ortsnamen oder Formulierungen würden diese Ursache bestehen lassen.

Die Stichprobe prüft Varianten vorhandener Fähigkeiten mit einem Modell
und einem Thema. Viele Fachfragen nennen die Datensatz-ID ausdrücklich.
27/30 belegen daher nur eingeschränkt die freie Themenwahl. Für K–P fehlt
ein B8-Vergleich. Eine zuverlässige Überlegenheit lässt sich aus diesen
Einzelläufen nicht ableiten. Vor einer Übernahme braucht es eine neue
Vollmessung mit unveränderter Wertung und frischen Vergleichsfragen.
