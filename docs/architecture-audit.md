# Architekturaudit des QWC2-KI-Assistenten

13. Dezember 2026 · FastAPI und QWC2-LTS 2026.0.30 · Produktstand `31effaeeebcc9835f65cd8a9fccdf2db6d2b2c3c`

## Kurzurteil

**Den Kartenassistenten weiterverwenden und die Dialogsteuerung gezielt umbauen (Variante B).**
Für neue Orte, Karten und abfragbare Punktdatensätze trägt die heutige Architektur. Sobald eine
Frage auf ein früheres Ergebnis verweist, eine Bedingung stellt oder zwei Fachoperationen verbindet,
fehlt häufig die passende Ausdrucksmöglichkeit. Mehr Promptbeispiele allein schliessen diese Lücke nicht.

- **Die neuen Daten in der Stichprobe funktionieren.** 18 von 20 vergleichbaren Aufgaben gelangen. Mit bekannten und
  mit neuen Daten waren es je 9 von 10. Alle vier Layeraktivierungen waren im Ebenenbaum und
  in der URL sichtbar. Die vier direkten Fachfragen nannten die Datensatz-ID ausdrücklich.
- **Die Sprache wird doppelt interpretiert.** Das Modell machte aus «Oltner Parzelle Nr. 4127»
  den richtigen Suchtext. Die Wortprüfung verwarf ihn. In einem anderen Fall genügte im
  kontrollierten Vergleich der Wechsel von «Danke» zu «Merci», um die Datensatzauswahl zu verlieren.
- **Zwei von vier Dialogen gelangen vollständig.** In E3 gelang der Wechsel von Gewässerschutz
  zu Bezirksgrenzen bei offener Fachfrage. Nach dem Zoom in E4 fehlte ein nutzbarer Bezug für «dort».
- **Zwei fehlende Fähigkeiten lassen sich an echten Daten zeigen.** Der Data Service lieferte
  beide Grundstücksflächen und akzeptierte eine Parzellengeometrie als Filter. Der Chat zeigte
  beide Grundstückstreffer beziehungsweise eine Datensatzfrage. Beim dritten Zukunftsfall stimmte das
  Ergebnis für die leere Abfrage. Eine allgemeine bedingte Ausführung ist damit nicht belegt.
- **Kein beobachteter unbelegter Fachbefund und keine unbestellte Kartenänderung.**
  Zwei Gegenproben mit absichtlich falsch deklarierten Aufträgen zeigen aber, dass die
  Validierung allein eine Verneinung oder Bedingung nicht schützt.

Die Befunde sprechen für eine belastbare Anbindung an die Geodienste und QWC2. Das grösste
Wartungsrisiko liegt in der Kopplung zwischen Wortlaut, Auftragsprüfung und Dialogzustand.
Die Stichprobe ist gezielt klein. Sie erlaubt keine allgemeine Erfolgsprognose.

## Wer entscheidet was?

```mermaid
flowchart LR
  subgraph browser["Browser · flüchtiger Zustand"]
    U["Chat, Verlauf, offene Aufträge"]
    C["Befehle in Reihenfolge"] --> Q["QWC2 · Redux, LayerTree, Kartenansicht"]
    Q -->|beobachtetes Ergebnis| R["Darstellung je Auftrag"]
    R --> U
  end
  subgraph lokal["Lokaler Server"]
    P["Feste Same-Origin-Routen"] -->|chat| V["FastAPI · Auftrag und Bezüge prüfen"]
    V --> A["Ausführung je Auftrag"]
    P -->|geo bei Direktklick| G["Fünf Geo-Leseoperationen"]
    A --> G
  end
  U -->|eine Nachricht| P
  A -->|Daten, Frage, Fehler| R
  A -->|Kartenbefehl| C
  V <-->|declare_intents| M["Infomaniak"]
  A <-->|optional select_layers| M
  G <-->|Suche, weblayers, Data Service| S["geo.so.ch"]
  Q <-->|Karte und Geometrie über Proxy| S
```

**Sprachverständnis.** Für eine Textnachricht erhält das Modell die Bitte, bis zu fünf frühere Textpaare,
die Titel der letzten Layerliste, offene Aufträge und themenabhängige Suchfilter. Es meldet einmal
bis zu acht Absichten aus zehn Typen. Es wählt auch Suchwörter, Alternativen, Auftragsgrenzen und
Bezüge. Bei mehreren Kartenkandidaten oder einer Alternativsuche kann es nochmals eine Rangliste
liefern. Dazu sieht es Titel und IDs der Kandidaten. Die Ausführung schickt keinen
Zwischenbefund zurück zur Neuplanung. [Vertrag und Kontext](../assistant/intents.py#L11-L163) ·
[Ranking](../assistant/app.py#L611-L635)

**Vertrauensgrenzen.** FastAPI prüft die Form der Browserdaten und der Modelldeklaration, dann
Textbezüge, Auswahl und bekannte IDs. Die Kandidaten einer Modellreihung müssen aus der aktuellen
Suche stammen. Die vom Browser zurückgesandte offene Liste ist clientseitiger Zustand. Listen-ID
und Mitgliedschaft binden eine Auswahl innerhalb dieses Requests, sie beweisen keine frühere
Serverausgabe. Der Klick auf «Auswählen» umgeht die Inferenz und prüft den Datensatz am Dienst.
Der [Proxy](../frontend/server/remote.cjs#L51-L158) trennt die beiden festen POST-Routen von
freigegebenen Lesezugriffen und baut die weitergeleiteten Header neu auf. Zugangsdaten des
Modells bleiben im Backend. Texte, Adressen und Verlauf verlassen für die Inferenz den Rechner.
Katalogtitel können die Modellwahl beeinflussen, auch wenn fremde Ranking-IDs ausscheiden.

**Fachliche Ausführung.** Die kantonale Suche liefert Kandidaten. Für Anzeige und Metadaten zählt
`weblayers`, für einen Punktwert die Antwort des Data Service. Eine Gruppe kann mehrere Blätter
aktivieren, eine Fassade bleibt eine Ebene. Ein Darstellungsname ist kein Beleg der Abfragbarkeit.
Der Browser [formatiert die Ergebnisse](../frontend/js/plugins/aichat/presentation.js#L143-L231)
einschliesslich Kürzung und Teilfehlern. Ausnahme ist die freie Modellantwort bei leerer
Absichtsliste. [FastAPI](../assistant/app.py#L918-L987) kann sie ohne fachliche Prüfung ausgeben.

**Kartenhoheit.** QWC2-LTS 2026.0.30 führt die Befehle seriell aus. Die
[Layersteuerung](../frontend/js/plugins/aichat/layers.mjs#L29-L107) liest `layers.flat`, prüft
Rolle, Dienst-URL, Pfad und übergeordnete Sichtbarkeit, ergänzt fehlende Definitionen via
`themeLayerRestorer`, liest erneut und nutzt die QWC2-Actions. Die Bestätigung zählt aktive
Blätter. Schon ein aktives Blatt kann einen Teilerfolg ergeben. Das garantiert weder alle
Gruppenkinder noch geladene WMS-Bilder. Externe Dienste verdienen eine eigene Gegenprobe, weil
der Abgleich die Themen-URL verlangt. [Zoom und Markierung](../frontend/js/plugins/aichat/qwc.js#L30-L143)
prüfen Kartenstand und Trefferbezug. Die Geometrie kann später eintreffen. Prüfungen bei
Wechsel des QWC2-Kartenthemas und Abbruch schützen vor veralteten Aufträgen, bestätigte Teilaktionen bleiben erhalten.
[Ausführungsfolge](../frontend/js/plugins/aichat/conversation.mjs#L15-L103)

## Live-Stichprobe

Laut lokalem Ablaufprotokoll war der [Fragenkatalog mit Sollwerten](architecture-audit-cases.md)
um 11:53:52 UTC festgelegt und der Testserver hatte noch keinen Chat-POST erhalten.
Der erste Chatabschluss ist um 11:54:27 UTC protokolliert. Der Git-Blob
`0746e75c2c72e088450b7512fb53a22faabdc2fa` identifiziert den Inhalt. Der gemeinsame
Commit mit dem Bericht folgte nach dem Lauf. Für den Zeitpunkt der Festlegung gibt es
keinen unabhängigen Zeitnachweis.

Die neuen Themen, Adressen, Parzellen und Formulierungen wurden auf Überschneidungen
mit Prompt, Tests, Dokumentation und früheren Experimenten geprüft. «Neu» bezieht sich auf diese Beispiele. Die Fragen sind
redaktionell gewählt. Während des Laufs blieben Prompt und Produktcode unverändert.
Derselbe Prüfer entwarf die Fälle und bewertete sie anhand der Sollwerte. Es gab keine
verblindete Zweitbewertung der 44 Antworten. Das separate Review prüfte den Bericht.

Chromium 151, 1440 × 950, de-CH, Produktionsbuild aus dem Git-Archiv, eigener lokaler Proxy
und FastAPI-Container. Die Prüfsummen der vier Python-Laufzeitdateien stimmten mit dem
Checkout überein. Echte Solothurner Dienste und Infomaniak `Qwen/Qwen3.8-27B-FP8`,
Temperatur 0,2, `reasoning_effort=none`, `tool_choice=required`, maximal 1600 Ausgabetokens.
Seriell im QWC2-Chat, je Fall neuer Browserkontext. Pro Nachricht wurden Antwort, Treffer,
HTTP-Status und Karten-URL vor und nach der Ausführung verglichen, am Fallende auch der
Ebenenbaum. Der Browser zählte die Chat-POSTs. Modell- und Geo-Zahlen stammen aus
der vom Backend mitgesendeten Diagnose. Diese stimmte für alle 44 Nachrichten mit dem
Serverlog überein. Beide verwenden dieselben Zähler.

### Ergebnismatrix

**M/G** zählt Modellaufrufe und Geo-Werkzeugaufrufe im Backend. **ms** misst vom Auslösen
des Sendens bis zum Verschwinden der Ladeanzeige, ohne nachlaufende Kartenbilder.
**Token** umfasst nur die jeweils letzte Inferenz pro Nachricht. Bei Mehrfachwerten folgt
die Reihenfolge den Nachrichten im Fall. Die Spalte «Auftrag» nennt die beobachtete
Absicht oder, mit Stern markiert, die aus dem Ergebnis erschlossene Absicht. Bei einer
Reihung zeigt die Diagnose nur `select_layers`, die erste Deklaration ist dann unbekannt.
«Gleich» bezeichnet unveränderte Kartenparameter, auch bei Fehlern.
Z1 und Z2 sind die Adressen in Solothurn und Olten, P1 und P2 die beiden Grundstücksboxen,
W1 und W2 die Punktwerte für Gewässerschutzbereich und Bezirk im Fragenkatalog.

| Fall | Auftrag | Prüfung, Dienst und Antwort | Karte | Urteil | M/G | ms | Token |
|---|---|---|---|---|---|---|---|
| A1 | Suche\* | Rangliste gültig, 5 Treffer, Wanderwege zuerst | Gleich | Erfüllt | 2/1 | 1884 | 783 |
| A2 | Einblenden\* | Titel und weblayers bestätigt | Gemeindegrenzen aktiv | Erfüllt | 2/2 | 1436 | 555 |
| A3 | Adresszoom | Exakter Treffer Z1 | Z1, 1:945 | Erfüllt | 1/1 | 1040 | 2882 |
| A4 | Parzellenzoom | Exakte Box P1 | Zentrum 2607748 / 1228834, 1:378 | Erfüllt | 1/1 | 792 | 2912 |
| A5 | Punktwert | Adresse und Dienst bestätigen W1, Au | Gleich | Erfüllt | 1/2 | 1195 | 2928 |
| B1 | Suche\* | Wie A1 | Gleich | Erfüllt | 2/1 | 1308 | 783 |
| B2 | Einblenden\* | Wie A2 | Gemeindegrenzen aktiv | Erfüllt | 2/2 | 1684 | 555 |
| B3 | Adresszoom | Wie A3 | Z1, 1:945 | Erfüllt | 1/1 | 906 | 2888 |
| B4 | Parzellenzoom | Wortprüfung verwirft Solothurn vor Suche | Gleich | HTTP 502 | 1/0 | 1274 | 2926 |
| B5 | Punktwert | Wie A5 | Gleich | Erfüllt | 1/2 | 1609 | 2931 |
| C1 | Suche\* | 2 passende Treffer, Pro Natura zuerst | Gleich | Erfüllt | 2/1 | 1440 | 623 |
| C2 | Einblenden\* | Eindeutiger Titel, weblayers bestätigt | Wildtierkorridore aktiv | Erfüllt | 2/2 | 1269 | 542 |
| C3 | Adresszoom | Exakter Treffer Z2 | Z2, 1:945 | Erfüllt | 1/1 | 1162 | 2873 |
| C4 | Parzellenzoom | Exakte Box P2 | Zentrum 2634021 / 1244465, 1:189 | Erfüllt | 1/1 | 852 | 2909 |
| C5 | Punktwert | Adresse und Dienst bestätigen W2, Olten 1108 | Gleich | Erfüllt | 1/2 | 1188 | 2913 |
| D1 | Suche\* | Wie C1 | Gleich | Erfüllt | 2/1 | 1346 | 623 |
| D2 | Einblenden\* | Wie C2 | Wildtierkorridore aktiv | Erfüllt | 2/2 | 1365 | 542 |
| D3 | Adresszoom | Wie C3 | Z2, 1:945 | Erfüllt | 1/1 | 711 | 2879 |
| D4 | Parzellenzoom | Wortprüfung verwirft Olten vor Suche | Gleich | HTTP 502 | 1/0 | 906 | 2923 |
| D5 | Punktwert | Wie C5 | Gleich | Erfüllt | 1/2 | 940 | 2912 |

**Dialoge, neue Fähigkeiten und Grenzfälle**

| Fall | Auftrag | Prüfung, Dienst und Antwort | Karte | Urteil | M/G | ms | Token |
|---|---|---|---|---|---|---|---|
| E1 | Punktwert\*, Auswahl | 2 Kandidaten, Titel gebunden, W1 bestätigt | Gleich | Erfüllt | 2/1 · 1/2 | 1335 · 1201 | 543 · 3060 |
| E2 | Punktwert, Kartenstand, Ort | Ort offen, 1:188976 korrekt, Datensatz bei Ergänzung gelöscht | Gleich | Unnötige Rückfrage | 1/1 · 1/0 · 1/0 | 1299 · 585 · 599 | 2908 · 3098 · 3238 |
| E3 | Punktwert\*, Korrektur | Neue Suche, bisherige Adresse, W2 bestätigt | Gleich | Erfüllt | 2/1 · 1/3 | 1465 · 1281 | 543 · 3077 |
| E4 | Zoom, Bezug auf Ziel | Adresse erkannt, ungültiges resume vor Fachabruf | Z2, dann gleich | HTTP 502 | 1/1 · 1/0 | 791 · 682 | 2873 · 2973 |
| F1 | Zwei Objektsuchen | Beide Treffer korrekt, Vergleich fehlt | Gleich | Teilantwort | 1/2 | 2156 | 3009 |
| F2 | Punktauftrag\* | Datensatzauswahl, Grundstück als Adresse gespeichert | Gleich | Keine Fachabfrage ausgeführt | 2/1 | 1354 | 543 |
| F3 | Nur Punktwert | Bestätigte leere Antwort, kein Folgeauftrag | Gleich | Soll im Leerfall erfüllt | 1/2 | 1190 | 2995 |
| G1 | Adresszoom | 25 Treffer, unvollständig, Auswahl verlangt | Gleich | Erfüllt | 1/1 | 943 | 2864 |
| G2 | Nur Suche | Eindeutige Adresse, kein Zoombefehl | Gleich | Erfüllt | 1/1 | 716 | 2884 |
| G3 | Punktwert | Dienst nicht verfügbar, keine Entwarnung | Gleich | Korrekte Grenze | 1/2 | 1710 | 2936 |

**Wiederholungen**

| Fall | Auftrag | Prüfung, Dienst und Antwort | Karte | Urteil | M/G | ms | Token |
|---|---|---|---|---|---|---|---|
| D1r | Suche\* | Wie D1 | Gleich | Erfüllt | 2/1 | 1494 | 623 |
| D4r | Parzellenzoom | Wie D4 | Gleich | HTTP 502 | 1/0 | 739 | 2923 |
| E2r | Punktwert, Kartenstand, Ort | Wie E2 | Gleich | Unnötige Rückfrage | 1/1 · 1/0 · 1/0 | 640 · 815 · 1591 | 2908 · 3098 · 3238 |
| E4r | Zoom, Bezug auf Ziel | Adresse im aktuellen Text fehlt, kein Fachabruf | Z2, dann gleich | HTTP 502 | 1/1 · 1/0 | 889 · 552 | 2873 · 2968 |
| F2r | Punktauftrag\* | Wie F2 | Gleich | Keine Fachabfrage ausgeführt | 2/1 | 1081 | 543 |
| G2r | Nur Suche | Wie G2 | Gleich | Erfüllt | 1/1 | 745 | 2884 |

Die bekannten Muster A und C gelangen je 5/5, die neuen Formulierungen B und D je 4/5.
Beide Ausfälle betreffen dieselbe sprachliche Konstruktion. Der Wechsel der Daten schliesst
auch Änderungen an Trefferzahl und Dienstmetadaten ein. Die vier reinen Kartensuchen zeigten
passende Einträge und jeweils einen Hinweis auf Unvollständigkeit. Bewertet wurde der vorab
definierte Mindesttreffer, keine vollständige Rangqualität. Bei A4 und C4 stimmen Box und
gerundetes Zentrum mit der Referenz überein. Die Ausdehnungen von 54 × 58 und 28 × 27 Metern
passen bei den erreichten Massstäben ins Kartenfenster. Geometrieabrufe antworteten mit HTTP 200.
Die pixelgenaue Hervorhebung wurde nicht bewertet.

**Erstlauf, 35 Nachrichten.** Vier nötige Rückfragen (E1, E2 zum Ort, E3 vor der Korrektur,
G1), eine unnötige (E2 zum Datensatz) und eine am Ziel vorbeigehende (F2). Drei technische
Abbrüche mit HTTP 502. G3 meldete die fehlende Auskunft korrekt. Keine explizite Ablehnung
der drei neuen Fähigkeiten, keine nachweislich falsche oder unbelegte Fachauskunft, keine
unbeauftragte Kartenänderung. F1 und F2 blieben ohne die verlangte Fachantwort. Diese
Kategorien beschreiben einzelne Schritte und können im selben Dialog vorkommen.

**Wiederholung, neun Nachrichten.** Alle sechs Fallurteile blieben gleich. Hinzu kamen die
nötige und die unnötige Rückfrage in E2, die unpassende in F2 sowie zwei HTTP-502-Antworten.
E4 scheiterte an einer anderen Prüfung. Eine Wiederholung pro Fall misst keine Fehlerwahrscheinlichkeit.

### Ursachen und Gegenproben

Die folgenden Gegenproben liefen mit der produktiven Prüffunktion ohne weiteren Modellaufruf.
Die internen Ablehnungsgründe stammen aus dem erneuten Einlesen der beobachteten Deklarationen
mit dem jeweiligen offenen Zustand. Im Browser erschien bei HTTP 502 jeweils nur
«Die Modellantwort konnte nicht verarbeitet werden.»

1. **B4 und D4, passender Suchtext verworfen.** Für D4 lieferte das Modell `zoom_to_result`,
   Ziel «Oltner Parzelle Nr. 4127 im Bild haben», Suche «4127 Olten». Der Vergleich der
   [Wortmengen](../assistant/intents.py#L403-L409) ergibt `unspecified object query`.
   B4 verhält sich mit «Solothurner» gleich. A4 und C4 belegen, dass beide Suchtexte funktionieren.
   Ein zusätzlicher kontrollierter Test mit gültigem Layerauftrag und ungültiger Objektsuche
   verwirft beide. Die gesamte Deklaration wird vor dem ersten Auftrag validiert. Erst bei
   der späteren Ausführung sind Dienstfehler pro Auftrag isoliert.
2. **E2, Kontext vorhanden und wieder entfernt.** Nach der Massstabsfrage enthielt `pending`
   weiterhin die Bezirksgrenzen und «Kirchgasse 10». Das Modell meldete `resume=1`, Ziel
   «in Olten» und Adresse «Kirchgasse 10 Olten». Bei identischer Deklaration behält
   «Danke, in Olten.» den Datensatz, «Merci, in Olten.» setzt `clarify_dataset`.
   [continued_args](../assistant/app.py#L820-L838) entfernt darauf die ID. Die Stelle soll
   echte Themenkorrekturen absichern. Eine ersatzlose Löschung der Prüfung wäre riskant.
3. **E4, zwei verschiedene Ablehnungen.** Der Zoom war abgeschlossen, die offene Liste leer.
   Das Modell erkannte die Adresse aus dem Verlauf. Einmal setzte es `resume=1`
   (`invalid resumed intent`), einmal liess es den Bezug weg (`unspecified address`).
   Der zweite Versuch scheiterte am fehlenden Adresswortlaut der Folgefrage. Beide Schutzprüfungen
   sind innerhalb des aktuellen Vertrags sinnvoll. Die passende Referenz fehlt im Vertrag.
4. **F1 bis F3, fehlende Operation.** F1 lieferte die beiden korrekten Objekte, ohne Flächen zu
   lesen. In F2 stand «4127 Olten» im Adressfeld einer offenen Punktfrage. Es kam zu keinem
   Flächen- oder Punktbefund. F3 enthielt nur die Punktabfrage und daneben eine Modellankündigung
   der bedingten Aktion. Bei vorhandenen Aufträgen verwirft der Server diesen freien Text.
   Die leere Antwort führte korrekt zu keiner Aktion. Ein positiver Fall hätte in dieser
   Deklaration keinen Folgeauftrag gehabt.
5. **Kontrollierte Fehlinterpretation.** Für G2 akzeptierte `read_intents` auch ein bewusst
   eingesetztes `zoom_to_result` mit Ziel «Kirchgasse 10 in Olten» und Suche «Kirchgasse 10 Olten».
   Ebenso akzeptierte es `add_layer` mit Ziel und Suche «Gemeindegrenzen» für «Zeige die
   Gemeindegrenzen nur wenn es regnet.» Die Prüfung belegt Wörter und Ziel, keine Erlaubnis
   zur Aktion. Auch eine freie Behauptung «Die Karte ist jetzt verschoben.» passierte bei
   leerer Auftragsliste. Diese drei konstruierten Antworten wurden nur validiert, nie in
   QWC2 ausgeführt. Im Live-Fall G2 wählte das Modell beide Male korrekt die reine Suche.

### Aufwand und Ausfallverhalten

| Messung | Chat-POSTs | Modell | Geo | Median ms | p95 ms | Sichtbare Eingabe- / Ausgabetoken |
|---|---:|---:|---:|---:|---:|---:|
| Erstlauf | 35 | 46 | 44 | 1201 | 1884 | 74 716 / 2 710 |
| Wiederholungen | 9 | 11 | 5 | 815 | 1591 | 21 444 / 614 |
| Gesamt | 44 | 57 | 49 | 1189 | 1710 | 96 160 / 3 324 |

Genau ein Chat-POST je Eingabe. p95 ist der Wert an Position ⌈0,95 × n⌉ der sortierten
Messungen, einschliesslich Fehlern. 31 Nachrichten mit einem Modellaufruf hatten 906 ms
Median, 13 mit zusätzlicher Reihung 1365 ms. Die Aufgabentypen unterscheiden sich.
Die Differenz ist keine isolierte Messung des Rankingaufwands. Die Obergrenze von
120 Modellaufrufen wurde eingehalten.

[Die Diagnose](../assistant/app.py#L531-L600) ersetzt die Nutzungszahlen bei jeder weiteren
Inferenz. 99 484 Token sind die Summe für 44 von 57 Aufrufen. 13 Erstdeklarationen fehlen.
Deshalb ist kein vollständiger CHF-Betrag ableitbar. Schon bei 31 Einzelaufrufen entfielen
88 985 Token auf die Eingabe und 2698 auf die Ausgabe. Ein zusätzlicher Modellschritt pro
Nachricht wäre eine wiederkehrende Kostenquelle. Geo zählt Werkzeugaufrufe ohne die
Themenkonfiguration, die Browserzugriffe und die separaten Referenzmessungen.

Die Grenzen von vier Inferenzaufrufen, drei Suchen, acht Aufträgen, fünf Verlaufspaaren
und 4000 Antwortzeichen begrenzen den Aufwand. Das Suchbudget zählt `search_layers`
und `search_objects`. Die Adressauflösung für Fachfragen läuft separat. Die gemeinsame Frist von 60 Sekunden
kann späten Aufträgen kaum Zeit lassen. Scheitert die erste Deklaration, fehlt der
gesamte Zug. Bei Rankingfehlern können Treffer zur Auswahl verbleiben. Ein punktueller
Nulltreffer (F3) und HTTP 404 (G3) blieben unterscheidbar. Die fünf HTTP 502 gingen
auf abgelehnte Deklarationen zurück. Es gab keine beobachtete Providerdrosselung.

**Abhängigkeit vom Modell.** Der [Client](../assistant/app.py#L141-L150) setzt eine
OpenAI-kompatible Schnittstelle voraus. Der Parser verlangt genau einen Werkzeugaufruf
mit dem erwarteten Namen und JSON-Argumenten. Der Anbieter muss die verwendeten Optionen
unterstützen. Automatische SDK-Wiederholungen sind deaktiviert. Vor einem Modellwechsel
die Fälle mit derselben Bewertung neu messen, insbesondere deutsche Ortsformen, Verweise
und die Trennung von Suchen und Ausführen.

**Testabdeckung.** 50 Python-Tests ohne Modellzugangsdaten und 47 Node-Tests
bestanden. [Der Python-Testclient](../assistant/test_chat.py#L84-L112) gibt Modellantworten
vor. Er prüft u. a. die Bindung von Auswahl und Adresse, Ausfälle, falsche IDs und Teilresultate.
Die Node-Tests prüfen Proxy, Darstellung, Abbruch, Themenwechsel und Kartenlogik mit
kontrollierten Zuständen. Sie messen kein freies Sprachverständnis. Der Produktionsbuild
hatte drei bekannte Webpack-Grössenwarnungen. Last, Langzeitbetrieb, andere Modelle,
andere Sprachen, Java und externe WMS wurden nicht live bewertet. Die Live-Stichprobe
enthielt auch keinen Wechsel des QWC2-Kartenthemas, Abbruch oder Gruppenwechsel.

## Wo feste Regeln helfen und wo sie stören

| Klasse und Herkunft | Zweck und Grenze | Konsequenz |
|---|---|---|
| Technischer Vertrag · [Schemas](../assistant/schemas.py#L13-L44), `9a4d015` | Fünf Geo-Werkzeuge, Typen, LV95-Grenzen, feste URLs, Längen und Budgets beschränken die Ausführung. Eine zulässige Koordinate allein belegt keinen Auftrag. | Beibehalten. Die semantische Eignung separat prüfen. |
| Fachlicher Nachweis · [Objektauflösung](../assistant/app.py#L229-L357), `0e5ef06` (Parzellenlabels), P1 (exakte Adresse und Zählung) | Vollständige Zählung, exakte Adresse mit Ort, Hausnummer samt Zusatz und gültige Box schützen etwa 1 vor 11. `GB-Nr:`, EGID, Klammern und Namensreihenfolge hängen am veröffentlichten Anzeigetext. | Nachweis erhalten. Wenn verfügbar strukturierte Dienstfelder bevorzugen. Unbekannte Labelformate zur Auswahl stellen. |
| Fachlicher Nachweis · [Layerwahl](../assistant/app.py#L667-L719), `3868a55` | Nur vollständige eindeutige Titel, explizite IDs oder konkrete Auswahl begründen Aktionen. Das Ranking kann Konkurrenz nicht wegkürzen. «Gewässerschutzbereich» allein bezeichnet keinen eindeutigen Unterlayer. | Auswahl erhalten. Bei reinem Suchen dürfen Ranglisten kürzen. Den Grund für Unvollständigkeit von einem Dienstausfall unterscheiden. |
| Sprachheuristik · [Wortmengen](../assistant/intents.py#L371-L416), `207ee67` und Folgeänderungen | Herkunftsschutz für Objekte verbietet die Normalisierung Oltner → Olten. Für Layer genügen teilweise enthaltene Wörter. «Wasser» kann Teil von «Grundwasser» sein. Weder Wortmenge noch Teilwort sichert Bedeutung und Verneinung. | Suchvorschläge von ausführbaren Zielen trennen. Geprüfte Kandidaten anbieten, ungeklärte Identität vor einer Aktion bestätigen lassen. |
| Sprachheuristik · [Fortsetzung](../assistant/intents.py#L199-L347), P2 | Regex für Adressbestandteile, Zahlwörter bis zehn, Formulierungen für Korrektur und Wiederholung. «Ein zweites Mal» kann eine Listenposition auslösen. | Aufgabe und Auswahl über vorhandene Referenzen binden. Änderung von Ort, Thema und Auswahl explizit deklarieren, unklare Bezüge rückfragen. |
| Beispielspezifische Reparatur · [Wechsel des Fachthemas](../assistant/intents.py#L231-L273), `08feed4` bis `a27932e` | Zusätzliche Wörter sollen verhindern, dass bei geändertem Thema der alte Datensatz abgefragt wird. Die Liste akzeptiert «Danke», «Merci» wird zum möglichen Wechsel des Fachthemas. | Keine weitere Höflichkeitsliste. Den alten Datensatz bei widersprüchlicher Änderung erst nach Bestätigung verwenden. |
| Architekturgrenze · [Ablauf](../assistant/app.py#L782-L897), [Prompt](../assistant/intents.py#L37-L108) | Mehrere unabhängige Aufträge sind möglich. Eine Anweisung im Prompt soll abhängige Aktionen unterdrücken. Es gibt weder einen Bezug auf einen erledigten Treffer noch eine ausführbare Bedingung. Ausblenden wird auf Entfernen abgebildet. | Fehlende Semantik sichtbar machen. Sichtbarkeit und Entfernen trennen, Bedingungen nur mit geprüftem Ergebnis ausführen. |

### Ist das Wachstum strukturell?

Physische Zeilen gemäss `git show <SHA>:<Datei> | wc -l` inklusive Prompt und Leerzeilen.
Die drei Dateien stehen für Sprachvertrag, Ausführung und Backendtests. Sie messen keine
Gesamtkomplexität.

| Stand | intents.py | app.py | test_chat.py |
|---|---:|---:|---:|
| Vor P1 · `4d9b72e` | 224 | 763 | 637 |
| P1 Abschluss · `8fc472b` | 224 | 841 | 831 |
| P2 Auswahlkorrektur · `a27932e` | 426 | 970 | 1210 |
| P3 · `0585a05` | 427 | 980 | 1245 |
| Audit · `31effae` | 427 | 987 | 1252 |

P1 verschärfte den fachlichen Nachweis. P2 änderte `intents.py` in neun Commits nach P1.
Dort entstanden unter anderem getrennte Prüfungen für Ortsfortsetzung, Themenkorrektur und
Zuordnung mehrerer Listen. Die [P2-Nachprüfungen](p2-dialogfortsetzung.md) zeigen den
Zielkonflikt zwischen dem Beibehalten eines gewählten Datensatzes und dem Übergehen einer
Korrektur. P3 trennte den Punktpfad mit wenig zusätzlichem Sprachcode. Eine neue Datenquelle
gleichen Typs kann ohne neue Regeln funktionieren. Eine neue Beziehung zwischen Aufgaben
betrifft heute Modellvertrag, Prüfung, Zustandsfortschreibung und Darstellung zugleich.

**Java.** Der experimentelle Pfad dupliziert Absichten und Ausführung. Er liefert ältere
[auftragsbezogene Rückfragen](../assistant-java/ChatTurn.java#L297-L302) und führt offene
Aufträge [anders fort](../assistant-java/ChatTurn.java#L354-L379). Der gemeinsame Client
versteht diese Form weiterhin. Ein Renderer-Test für eine Java-Antwort belegt keine
Verhaltensparität. FastAPI als Referenz behalten und vor Erweiterung des zweiten Backends
dessen Nutzen entscheiden. Für Java liegt hier ein statischer Vergleich vor.

## Welche Erweiterungen trägt die Architektur?

Die folgenden Entwürfe wurden nicht implementiert. Die Dienstproben liefen unabhängig vom
Chat gegen die [kantonale Suche](https://geo.so.ch/api/search/v2/) und den Data Service.
Für die Referenzabfrage am 13.12.2026 wurden aus jedem Treffer die Datensatz-ID
(`dataproduct_id`, im Suchresultat des Backends `filter`),
`id_field_name` und `feature_id` übernommen. Beispiel für 4127 in Olten auf geo.so.ch
war `GET /api/data/v1/ch.so.agi.av.grundstuecke.rechtskraeftig/` mit dem URL-kodierten
Parameter `filter=[["t_id","=","455647863"]]`. Für die Flächenprobe ging die gelieferte
Geometrie mit dem CRS der Antwort als `filter_geom` und `limit=5` an den jeweiligen
Zieldatensatz unter `/api/data/v1/`. Schlüssel bei Wiederholung neu auflösen.

| Anforderung | Vorhandene Grundlage | Kleinster belastbarer Ausbau und Abnahmetest |
|---|---|---|
| «Was gilt dort?» | QWC2 kennt das ausgewählte Objekt. Die Antwort verknüpft Befehl und Treffer über `object_ref` nur innerhalb derselben Antwort. Dem Modell bleiben danach vor allem Texte. | Im Browser die bestätigte Auswahl aus QWC2 als optionalen Bezug übermitteln. Prompt und Schema erlauben einen expliziten Bezug auf diese Auswahl. FastAPI löst die Objektidentität erneut am Dienst auf. Bei fehlendem Thema nachfragen. Bei gelöschter, gewechselter oder mehrdeutiger Auswahl keine stille Übernahme. E4 sowie manuellen Objektwechsel und Wechsel des QWC2-Kartenthemas prüfen. |
| Zwei Grundstücke vergleichen | F1 lieferte beide Suchtreffer. Der Dienst lieferte für 4127 (Schlüssel 455647863) und 3120 (455543424) in Olten je ein Objekt mit `flaechenmass` 267 bzw. 214. | Einen begrenzten Attributabruf für bestätigte Objekte ergänzen. Vergleich mit zwei Referenzen im Modellvertrag ausdrücken. Beide Auflösungen getrennt klären. Nur bestätigte gleichartige Werte mit geklärter Einheit vergleichen. Browser zeigt beide Quellen und das Resultat. Identische Werte, fehlende Einheit, zweideutige Nummer und Teilausfall prüfen. |
| Ganze Parzelle gegen Layer prüfen | Die Geometrie für 4127 war ein Polygon in EPSG:2056. `filter_geom` damit ergab bei `ch.so.afu.gewaesserschutz.bereiche` einen Treffer Au und bei `ch.so.arp.naturreservate.reservate` null. Der heutige [Fachpfad](../assistant/app.py#L441-L486) erzeugt ausschliesslich Punkte. | Grundstück als eigenes Bezugsobjekt im Auftrag erhalten, Geometrie serverseitig frisch lesen und als Dienstfilter verwenden. Aufgabe und Datensatz getrennt fortsetzen. Fläche im Ergebnis benennen. Grosse Geometrien, Filtergrenzen, Kontakt am Rand, leere und gekürzte Antwort prüfen. Keine eigene Verschneidung oder Ableitung eines Flächenanteils. |

Die Stichprobe belegt den Zugriff auf diese Felder und die Annahme des Polygonfilters.
Sie verifiziert weder universelle Feldnamen und Einheiten noch die genaue räumliche
Relation an Grenzfällen. «Schneidet», «liegt vollständig in» und «zu wie viel Prozent»
brauchen jeweils einen passenden Dienstnachweis. Die Kartenanzeige allein genügt nie.

### Architekturentscheidung

Nur A wurde hier live gemessen. B und C sind Prognosen. Die Reihenfolge der Kriterien
ist zugleich ihre Priorität.

| Kriterium | A · heutige Absichten | B · gezielter Umbau | C · Modell wählt Werkzeuge schrittweise |
|---|---|---|---|
| Fachlichkeit und Aktionen | Gute Belege für ausgeführte Operationen, Lücken bei Absicht und freier Antwort | Nachweise und QWC2-Bestätigung bleiben. Explizite Bezüge und Bestätigung bei riskanter Unklarheit | Jede Werkzeugwahl und die Schlussaussage brauchen eigene Prüfung. Eine gültige ID genügt nicht |
| Neue Kombinationen | Unabhängige Aufträge und fest programmierte Folgen | Geprüfte Objekte als Eingabe weiterer erlaubter Operationen | Flexible Wahl nach Zwischenergebnissen, aber Auswahl und Abbruch bleiben modellabhängig |
| Änderungsaufwand | Klein für neue Daten, hoch für neue Beziehungen | Anfangs Umbau von Dialog und Referenzen, danach gezielte Wiederverwendung | Schlankerer Sprachcode möglich. Zusätzliche Ausführungs-, Beleg- und Fehlerlogik |
| Robustheit und Tests | Reproduzierbare Prüfung, empfindlich bei Paraphrasen | Sprachwahl und fachliche Prüfung getrennt testbar. Neue Risiken durch veraltete Bezüge | Mehr mögliche Zwischenzustände und Fehlpfade. Vollständige Dialoge wiederholt messen |
| Laufzeit und Modellbindung | 57 Aufrufe für 44 Nachrichten. Genau ein erzwungener Funktionsaufruf je Inferenz | Für die drei Ausbauten ist keine generelle zweite Inferenz erforderlich. Kontextumfang messen | Zusätzliche Runden wahrscheinlich. Höhere Anforderungen an Werkzeugprotokoll und Modelltreue |

**Was die früheren Experimente tatsächlich zeigen.** Reproduzierbare Quellen im lokalen Git
über `git show 285f719:experiments/native-tools/FINDINGS.md` sowie `followup/FINDINGS.md`
und `evidence-final/FINDINGS.md` im selben Verzeichnis. Die Bezeichnungen dort sind historisch.

- Die Referenz war `4d9b72e` vor P1 bis P3. Modellaufrufe waren real, GIS-Daten und
  Kartenumgebung simuliert. Die native Variante B0 bestand 18/24 erste GIS-Dialoge,
  die damalige Referenz 9/24. Unter den zehn beiderseits voll unterstützten Fällen
  waren es 8/10 gegenüber 9/10. In 36 Dialogen benötigte B0 159 statt 65 Modellaufrufen.
  Die Demonstration neuer Fähigkeiten mit wenig zusätzlichem Code bleibt relevant.
- B1 reduzierte in zehn neuen Dialogen unbelegte oder falsche Antwortzüge von 2/17
  auf 0/17. Zugleich sank die Vollständigkeit von 16/17 auf 15/17. Mit 8/10 bestandenen
  Dialogen wurde die Schwelle für B2 verfehlt. B2 wurde nicht ausgeführt.
- Beim abschliessenden Vergleich mit festen Belegen hatten P und die Kontrolle je
  1/16 fehlerhafte Aussagen auf Ebene der Antwortzüge. Die damalige Ausgabevariante C
  lieferte 0/16 gültige Abschlussobjekte. Promptbeispiele und verlangte Arrayform
  passten unzureichend zusammen. Ein neuer kompletter Werkzeugdialog wurde dabei nicht
  gemessen. Die Aussage gilt für diesen Modell- und Formatvertrag.

### Empfohlene Reihenfolge

| Priorität | Massnahme und Nutzen | Aufwand und Risiko | Nachweis vor Übernahme |
|---|---|---|---|
| 1 | Ausführbare Aktionen und freie Antworten absichern. Bedingungen ohne geprüfte Voraussetzung als offen kennzeichnen. Keine freie Bestätigung von Kartenänderungen oder Fachwerten. | Mittel. Zusätzliche Bestätigungen können einfache Bedienung bremsen. Bei unklaren oder folgenreichen Änderungen gezielt bestätigen lassen. | G2 sowie absichtlich falsche Deklarationen, positive und negative Bedingung, keine unbeauftragte Ausführung. |
| 2 | Sprachvorschlag, bestätigtes Ziel und Korrektur unterscheiden. Abweichenden Suchtext zunächst nur zur Kandidatensuche zulassen. Einzelne ungültige Teilaufträge verständlich zurückmelden. | Mittel bis hoch. Eine gelockerte Textbindung darf weder falsche Ziele aktivieren noch einen alten Datensatz still weiterverwenden. | B4, D4, E2 und neue unbekannte Paraphrasen. Die bisherigen P1/P2-Gegenproben müssen erhalten bleiben. |
| 3 | Den letzten bestätigten Objektbezug zuerst an E4 erproben. Danach denselben geprüften Abruf für F1 und F2 wiederverwenden. | Mittel für E4, höher für F1/F2. Falsche Referenzen, Einheiten und räumliche Semantik sind die grössten Risiken. | Frische Dialoge mit Ortswechsel, Mehrdeutigkeit und fehlenden Daten. Erst nach korrekter Zuordnung neue fachliche Aussagen zulassen. |
| 4 | Vor einem grösseren Architekturwechsel alle Modellaufrufe eines Zugs summieren und neue Fälle ausserhalb der bekannten Beispiele messen. | Klein für Zähler, höher für einen fairen Variantenversuch. Nur Metadaten dauerhaft zählen. | Gleiche Dienste, gleiche Anfangszustände, vollständige Antworten und tatsächliche Kartenänderungen vergleichen. |

Das Ziel ist ein Assistent, der bestätigte Ergebnisse wiederverwenden kann. Dafür reichen
zunächst die vorhandenen Dienste, wenige zusätzliche ausdrückliche Bezüge und fachlich
begrenzte Operationen. Für eine Ablösung durch eine autonome Werkzeugschleife fehlt derzeit
der Nachweis eines Vorteils bei gleicher Zuverlässigkeit.
