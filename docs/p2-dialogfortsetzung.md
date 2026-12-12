# P2 · Offene GIS-Aufträge fortsetzen

## Fortsetzungsvertrag

FastAPI gibt in jeder erfolgreichen Chatantwort die vollständige offene Liste
in `pending` zurück. Ein Eintrag enthält eine stabile ID, den Auftragstyp, den
ursprünglichen Bezug, geprüfte Argumentformen und die erwartete Ergänzung.
Die Kennung einer angebotenen Liste bindet ihre Reihenfolge und Kandidaten an
diesen Auftrag. Der Browser zeichnet die Listen aus `pending` im Trefferbereich.

Text bleibt bei einer Intentdeklaration pro Nachricht. `resume` verweist darin
auf die Position des Auftrags in der mitgesendeten Liste. FastAPI gleicht Titel
und Nummern mit der zugehörigen Liste ab. Bei **Auswählen** gehen Listenkennung
und Kandidaten-ID direkt über denselben Chatendpunkt. Beide Wege verwenden den
P1-Adressresolver und den Data Service. Ein Datensatz mit null Treffern kann
eine Fachabfrage genauso abschliessen wie ein Resultat mit Attributen.

Neue Angaben ergänzen die gespeicherten Argumente. Bei einer Adresskorrektur
verwirft FastAPI den bisherigen Koordinatensatz und prüft die neue Adresse.
Die frühere Rekonstruktion der Fachfrage aus Zieltext und History entfällt.
Ein unabhängiger Turn übernimmt die offenen Aufträge. Für die Fortsetzung
eines Kartenauftrags prüft der Browser die QWC2-Ausführung, bevor er dessen ID
aus der offenen Liste entfernt. **Details** verwendet weiter den Geoendpunkt.

Abbrechen und Schliessen der Sidebar erhalten die zuvor offenen Aufgaben.
Verlauf löschen und Wechsel des Kartenthemas verwerfen die Aufgaben und
deren Listen. Der Client verwirft verspätete Antworten abgebrochener Vorgänge.
Der Chat hält höchstens acht offene Aufträge. Neue Rückfragen über der Grenze
erhalten eine sichtbare Meldung für den betreffenden Auftrag. Die bestehenden
Antwort-, Request-, Such- und Modellgrenzen gelten weiter.

## Kontrollierte Prüfungen

| Abnahme | Geprüfter Ablauf |
| --- | --- |
| 1–4 | Titel, Nummer und Auswahlreferenz liefern dieselbe Datensatz-ID und denselben gespeicherten Ort. Adresse, Koordinaten sowie ausdrückliche Korrekturen laufen durch den bestehenden Fachpfad. Auswahl und Ort lassen sich in beiden Reihenfolgen ergänzen. |
| 5–7 | Kartenstand, allgemeine Frage, fremde Layersuche und sieben Zwischen-Turns erhalten Kandidaten und Auftrag. Zwei Aufträge mit gemeinsamer Kandidaten-ID behalten ihre Ortszuordnung. Mehrdeutige Nummern und Titel führen zur Rückfrage. |
| 8–10 | Die Fortsetzung erzeugt nur die Befehle für ausdrücklich neue Kartenaufträge. Einmal `ADD_THEME_SUBLAYER` und ein kontrolliert fehlgeschlagenes `REMOVE_LAYER` mit erfolgreichem «nochmals» wurden im QWC2-Client beobachtet. Fachfehler behalten den Auftrag für die Wiederholung. Ungültige Referenzen bewirken keine Abfrage. Bei voller Liste bleiben bestehende Aufträge erhalten. |
| 11 | Im gebauten Chromium-Client kamen verzögerte Antworten nach Abbrechen, Sidebar schliessen, Verlauf löschen und einem Themenwechsel mit Rückwechsel an. Die vorbereiteten Zoombefehle wurden verworfen. Die nächste Anfrage bestätigte den erwarteten offenen Zustand. `SET_THEME_LAYERS_LIST` im selben Thema erhielt den Auftrag. |
| 12 | Bestehende Backend- und Node-Suiten prüfen P1-Auswahl, Fehler- und Leerdarstellung, Layerbefehle samt Bestätigung und die Verarbeitung bisheriger Java-Antworten. |

## Drei Live-Dialoge

Gebauter QWC2-Client in Chromium, lokaler FastAPI-Server mit der vorhandenen
Infomaniak-Konfiguration und echte Solothurner Dienste. Je Texteingabe und
Auswahlklick ging ein Chat-POST ein. Alle drei Abfragen lieferten
`ch.so.afu.gewaesserschutz.bereiche` am Klosterplatz 1, 4500 Solothurn,
LV95 `2607600 / 1228517`, mit einem Treffer `typ = Au`.

| Dialog | Modellaufrufe und Solothurner Zugriffe |
| --- | --- |
| «Liegt Klosterplatz 1 in Solothurn in einem Gewässerschutzbereich?» → «Gewässerschutzbereiche (Gewässerschutz)» | 2 + 1 Modellaufrufe. Die erste Antwort verwendet die Volltext-Katalogsuche und zeigt zwei echte Kandidaten. Die Fortsetzung löst die Adresse auf und liest den Data Service. |
| «Welche Werte liefert der Datensatz ch.so.afu.gewaesserschutz.bereiche für einen Punkt?» → «Welcher Massstab ist eingestellt?» → «Klosterplatz 1 in Solothurn» | 1 + 1 + 1 Modellaufrufe. Der Lesebefehl zeigt QWC2-Massstab 1:188976. Erst die Ergänzung ruft Adresssuche und Data Service auf. |
| Erste Fachfrage → **Details** → **Auswählen** beim selben Titel | 2 Modellaufrufe und eine Katalogsuche für die erste Frage. **Details** liest `weblayers` per Geo-POST. Der Auswahlklick braucht 0 Modellaufrufe und liest Adresse und Data Service. Gemeindegrenzen und Hintergrund blieben geladen. Redux und URL bestätigten denselben Mittelpunkt, Zoom und Ausschnitt. |

FastAPI las die Themenkonfiguration einmal beim kalten Start. Das
Frontend erhielt für die Fachresultate keine QWC2-Befehle.

## Prüfstand und Review

- Basis `68a877acce8d64ed094afd152355cefbb711f9da` aus lokalem und
  veröffentlichtem `main`, inklusive P1.
- Lokal bestanden 47 Python- und 45 Node-Tests, das gezielte ESLint,
  der Produktionsbuild mit den drei bekannten Webpack-Grössenwarnungen
  und `git diff --check` für den funktionalen Diff.
- OpenCode 2.0.28 verwendete in frischen isolierten Sitzungen
  `deepseek/deepseek-flash` über den direkten DeepSeek-Provider. Aufruf
  `opencode run --standalone --model deepseek/deepseek-flash --file Auftrag.md --file Pruefungen.txt "<Reviewauftrag>"`.
  Jede Kopie enthielt den vollständigen Diff zur Basis und den geprüften Commit.

| Reviewbefund | Korrektur und Gegenprobe |
| --- | --- |
| Hoch · Eine Ordnungszahl bei der Ortsklärung konnte die festgelegte Datensatz-ID wechseln. | Die Datensatzauswahl endet, sobald nur der Punkt fehlt. Die alte Liste wird ungültig. Der ursprüngliche Reviewfall mit «die erste» vor der präzisierten Adresse verwendet im Data Service weiterhin Datensatz 2. Bei einem nicht abfragbaren Datensatz bleiben die angebotenen Alternativen für eine ausdrückliche Wahl verfügbar. |
| Mittel · Eine QWC2-Aktualisierung des Themen-Layerkatalogs löschte Aufgaben. | Der Client reagiert auf den Beginn eines echten Wechsels oder ein neues aktives Thema. Chromium bestätigte Erhalt bei `SET_THEME_LAYERS_LIST` und Verwerfen nach einem Wechsel mit Rückwechsel. |
| Eigene Gegenprobe · Das Modell kann bei der Objektpräzisierung den alten Suchbegriff wiederholen. | Die vorhandene P1-Ergänzung bleibt für die Objektnavigation erhalten. Die FastAPI-Gegenprobe navigiert zu Grundstück 123 im präzisierten Grundbuchkreis Brunnenthal. |
| Niedrig · Das Modell kann beim Ergänzen des Punkts den Suchbegriff wiederholen oder verändern. | Ein festgelegter Datensatz bleibt bei einer Ortsergänzung erhalten. Die Zusatzprobe über den Chatendpunkt prüft Ortsangabe und abweichenden Suchbegriff im selben Intent. |
| Niedrig · Der bestehende QWC2-Executor kann bei gleichzeitiger Aktualisierung des Themen-Layerkatalogs `themeChanged` melden. | Die strengere Prüfung stammt aus P1 und schützt die Kartenbefehle. Bei diesem Fehler bleibt der Auftrag offen und lässt sich erneut ausführen. Die P2-Invalidierung der Pending-Liste verwendet das aktive Thema. |

Der Erstreview des Commits `d648f86f59cdd0527230fdeb7794d77b1c1cd2b4`
endete mit **FAIL** und Exit 1.
[Originalausgabe des Erstreviews](reviews/p2-d648f86.txt)

Die erste Nachprüfung des Commits `6f6232c675fdb3c6f0cad6f0b76bdd43850b3b94`
endete mit **PASS** und Exit 0. OpenCode wiederholte beide Offline-Suiten.
[Originalausgabe der ersten Nachprüfung](reviews/p2-6f6232c.txt)

Die gezielte Nachprüfung des funktionalen Abschlusscommits
`fd2537e87f042cfaf859ef22324bc341722d0eba` gegen dieselbe Basis endete
mit **PASS** und Exit 0. OpenCode führte die Ortsregression einzeln,
alle 47 Python-Tests und zusätzliche kontrollierte Gegenproben aus.
Lokal bestanden die drei Live-Dialoge erneut. Nach dem Funktionscommit
folgten ein Leerzeichen-Fix in einem Node-Test und die Dokumentation.
[Originalausgabe der abschliessenden Nachprüfung](reviews/p2-fd2537e.txt)

**Übernahmeempfehlung:** P2 ist lokal geprüft und zur Übernahme bereit.

P2 gilt für FastAPI und den laufenden Browserchat. Bei mehrdeutigem Bezug
braucht die Auswahl eine Bezeichnung des Auftrags oder einen Klick. Der
Java-Kompatibilitätstest verwendet das bisherige Antwortformat. Bei
gleichzeitiger Orts- und Datensatzkorrektur kann die neue Datensatz-ID
explizit genannt werden. Ein freier neuer Suchbegriff zur Datensatzkorrektur
gehört in eine eigene Antwort.
