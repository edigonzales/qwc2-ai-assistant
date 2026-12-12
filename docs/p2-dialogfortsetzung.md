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

Abbrechen und Schliessen der Sidebar zeigen bereits bestätigte Teilaktionen
und schliessen ihre Aufgaben ab. Unbestätigte Aufträge bleiben offen.
Verlauf löschen und Wechsel des Kartenthemas verwerfen Aufgaben und Listen.
Die jeweils aktuelle Anfrage bestimmt, welche Antwort angezeigt wird.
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

Die erste P2-Abgabe war zur Übernahme empfohlen.

P2 gilt für FastAPI und den laufenden Browserchat. Bei mehrdeutigem Bezug
braucht die Auswahl eine Bezeichnung des Auftrags oder einen Klick. Der
Java-Kompatibilitätstest verwendet das bisherige Antwortformat.

## Abschluss der drei Fortsetzungsfehler

Verifizierte Basis `d9543e1739f10bd754b67abbb9c721b8bd196eb0`.

| Ablauf | Reproduktion und korrigierter Pfad |
| --- | --- |
| Themenkorrektur mit neuem Ort | Die Baseline fragte den Grundwasser-Datensatz an der neuen Adresse ab. FastAPI klärt jetzt den neuen Datensatz und speichert die neue Adresse im selben Auftrag. Bei einem widersprüchlichen Suchbegriff fragt es gezielt nach. Eine reine Ortsergänzung behält den gewählten Datensatz. |
| Teiladresse und Ortsantwort | Die Baseline ersetzte «Hauptstrasse 1» durch «Solothurn» oder lehnte die zusammengesetzte Adresse ab. Beide Modellformen führen jetzt über den P1-Resolver zu «Hauptstrasse 1 Solothurn». Die Herkunftsprüfung verwendet nur den aktuell gebundenen Auftrag und die neue Eingabe. Eine ausdrücklich neue vollständige Adresse ersetzt die alte Adresse samt Koordinaten. |
| Abbruch nach bestätigter Kartenaktion | Auf der Baseline entfernte QWC2 Gemeindegrenzen, doch die Bestätigung fehlte und beide Aufträge blieben offen. Der Cancel-Handler veröffentlicht jetzt die bereits geprüften Outcomes synchron. Der nächste Request enthält nur den unbestätigten Auftrag. Löschen und Themenwechsel invalidieren die alte Antwort. |

Die kontrollierten Browserprüfungen liefen im gebauten QWC2-Client über die
normalen Submit- und Auswahlhandler. Die Themenänderung auf Bauzonen leitete
eine Katalogsuche ein. Der Klick fragte am gespeicherten Punkt
`2607900 / 1228617` den Fixture-Datensatz `fixture.fach.bauzonen` mit
null Modellaufrufen ab. Die Ortsantwort behielt `fixture.fach.a` an
`2607000 / 1228000`. Abbruch, Sidebar-Schliessen, Normalabschluss,
Verlauf löschen, Themenwechsel mit Rückwechsel und rascher Folgeturn
wurden mit einer verzögerten QWC2-Layerdefinition geprüft.

Im separaten Live-Dialog fragte der Benutzer nach
`ch.so.afu.gewaesserschutz.bereiche` am Klosterplatz 1 und ergänzte
«Solothurn». Infomaniak benötigte je einen Modellaufruf. Der kantonale
Resolver bestätigte LV95 `2607600 / 1228517`. Der Data Service lieferte
für denselben Datensatz `typ = Au`.
«Solothurn» ergab den Treffer auch auf dem letzten Funktionsstand. Auf
einem Nachprüfungsstand wurde ein Versuch mit «Ja, Solothurn» als
`invalidModelResponse` ohne Geoabruf verworfen. Die Wiederholung ergab
denselben Treffer. Die kontrollierte Variante mit «Ja, Solothurn» bestand
auf dem letzten Funktionsstand ebenfalls.

Lokal bestanden 49 Python- und 46 Node-Tests, ESLint, der Produktionsbuild
mit drei bekannten Webpack-Grössenwarnungen und `git diff --check` für den
funktionalen Diff.

Die erste unabhängige Prüfung von `08feed4c1e3a295e150884bdb766794c048ca0d4`
reproduzierte A und B auf der Basis und prüfte den tatsächlichen Cancel-Pfad.
Das Urteil lautete **FAIL**. Wenn nur die alte Datensatz-ID gespeichert war
und das Modell bei einer klaren Themenkorrektur bloss die Adresse lieferte,
konnte der alte Datensatz noch abgefragt werden. Die Korrektur hält in diesem
Fall den neuen Punkt für die Datensatzklärung fest. Der neue Regressionstest
stellt sicher, dass dabei kein Geoabruf erfolgt.
[Originalausgabe der ersten Abschlussprüfung](reviews/p2-abschluss-08feed4.txt)

Das Startskript des Erstreviews endete nach dem vollständigen Urteil mit
Exit 2. Die Bearbeitung des Skripts für die Nachprüfung unterbrach die
Erfassung des CLI-Exit-Status der ersten Sitzung.

Die gezielte Nachprüfung von `8c19d5de4ff38852415e9e8f936708bd57e60004`
endete mit **FAIL**, Exit 0. Bei «Stattdessen Bauzonen an der Ufergasse 2»
reichte eine reine Adressdeklaration des Modells noch aus, um den alten
Datensatz abzurufen. FastAPI vergleicht die Nutzerwörter jetzt mit den
gebundenen Punktangaben und dem bekannten Thema. Ungeklärte zusätzliche
Themenangaben führen zur Datensatzklärung. Neue Varianten prüfen den
fehlenden Modell-Suchbegriff sowie die reine Adresskorrektur.
[Originalausgabe der zweiten Abschlussprüfung](reviews/p2-abschluss-8c19d5d.txt)

Die Nachprüfung von `a36c9b0d1febccefbb7ab265b59cb2faf29c2a3b` ergab
**FAIL**, Exit 0. Die Zwischenlösung behandelte bei «Ja, Solothurn» und
bei einer Ortskorrektur mit eigenständigem Kartenauftrag gewöhnliche
Begleitwörter als neues Thema. Die Korrektur prüft zusätzliche Wörter
bei einer ausdrücklichen Änderung im Teilauftrag, zu dem sie gehören.
Die Regressionen decken die kurze Höflichkeitsform, die ausdrücklich
ersetzende Adresse und den unabhängigen Kartenlesebefehl ab.
[Originalausgabe der dritten Abschlussprüfung](reviews/p2-abschluss-a36c9b0.txt)

Die Nachprüfung von `240bf744477ec89954a1fc4abe9f3a194ece770d` ergab
**FAIL**, Exit 0. Beim Satz «Bauzonen an der Ufergasse 2 in Testort» konnte
das gesprochene Thema noch verloren gehen, falls das Modell nur die Adresse
deklarierte. Die Prüfung zusätzlicher Themenwörter greift auch bei einem
Punktwechsel ohne ausdrückliches Korrekturwort. Die Regressionen für diesen
Satz und für die kurzen, höflichen Ortsantworten laufen gemeinsam.
[Originalausgabe der vierten Abschlussprüfung](reviews/p2-abschluss-240bf74.txt)

Eine Kurzantwort bei bereits vollständiger alter Adresse führt jetzt bei
unklarem Bezug zu einer gezielten Rückfrage. Eine im aktuellen Text vollständig
angegebene Ersatzadresse erreicht den Resolver auch dann allein, wenn das
Modell ihr versehentlich die alte Strasse und Hausnummer voranstellt.
Erfundene Ortsangaben bleiben ungültig. Beim Cancel entscheidet die Reihenfolge
über die Veröffentlichung. Beim Verwerfen wird der Controller vor dem
Abort-Signal vom aktiven Turn getrennt. Beim gewöhnlichen Abbruch bleibt er
während der Veröffentlichung zugeordnet. Die Freigabe danach betrifft nur
diesen Controller.

Die abschliessende unabhängige Nachprüfung von
`062f3e12987a4ee88f42c972db3d41176f68ecf4` gegen die festgehaltene
Basis ergab **PASS**, Exit 0. OpenCode 2.0.28 prüfte mit
`deepseek/deepseek-flash` über die direkte DeepSeek API in einer frischen
isolierten Sitzung. Aufruf `opencode run --standalone --model deepseek/deepseek-flash --file Auftrag.md --file Pruefungen.txt "<Reviewauftrag>"`.
OpenCode führte die drei gezielten Backendtests, alle 49 Python- und
46 Node-Tests, die A/B-Gegenprobe auf der Basis und die Diff-Prüfung aus.
Die Browser-, Build-, ESLint- und Live-Ergebnisse stammen aus der lokalen
Abnahme.
[Unveränderte Originalausgabe der finalen Prüfung](reviews/p2-abschluss-062f3e1.txt)

Der niedrige Hinweis zu zusätzlichen Grußformeln bleibt als Bediengrenze.
Bei einer mehrdeutigen Formulierung bleibt die Adresse für die
Datensatzklärung erhalten. Die geprüften kurzen Ortsantworten funktionieren
direkt. Die Nachprüfung bewertet diese Grenze als nicht blockierend.

P2 ist lokal geprüft und zur Übernahme bereit. Auf den geprüften
Funktionsstand folgt ein reiner Dokumentationscommit.

## Auswahlkorrektur nach `datasetUnavailable`

«Nimm stattdessen Unterirdische Gewässer» wählt dieselbe angebotene
Alternative wie der blosse Titel. Bei einer reinen Auswahl prüft FastAPI
zuerst die bestehende Kandidaten- und Auftragsbindung. Ein eindeutig
gebundener Titel, der das vollständige Ziel der Korrektur bildet, reicht
für die Auswahl am gespeicherten Punkt. Bei einem ungeklärten neuen Thema
bleibt die Rückfrage auch dann bestehen, wenn der Text einen Kandidaten erwähnt.

Auf `c1713668e1b51ea138d0d282cbdb255f0aa80613` scheiterte der neue
Teilfall über `/api/v1/chat` an der erneuten Datensatzklärung. Auf dem
korrigierten Stand bestanden alle sieben gezielten Chat-Tests und alle
49 Python-Tests im vorhandenen Container sowie `git diff --check`.
Der Regressionstest überprüft die gespeicherte Adresse am Resolver, genau
einen Fachabruf mit der alternativen ID und den bestätigten Koordinaten,
einen Modellaufruf und den Abschluss des Auftrags. Die Gegenproben prüfen
die Themenkorrektur, Adressfortsetzung und Auswahlbindung.

OpenCode 2.0.28 prüfte in einer frischen Sitzung den Funktionscommit
`a27932e3260fb09b9b5fb08b855379d70c05b108` gegen die genannte Basis mit
`deepseek/deepseek-flash` über die direkte DeepSeek API. Aufruf
`opencode run --standalone --model deepseek/deepseek-flash --file Auftrag.md --file Pruefungen.txt "<Reviewauftrag>"`.
**PASS**, CLI-Exit 0. OpenCode reproduzierte den Basisfehler und führte
die gezielten Tests einschliesslich Bindung und Themenkorrektur A, alle
49 Python-Tests und die Diff-Prüfung erneut aus. Zusätzliche Füllwörter
können wie bisher eine Rückfrage auslösen. Der Dokumentationshinweis ist
mit diesem Nachtrag erledigt. P2 ist zur Übernahme bereit.
[Unveränderte OpenCode-Ausgabe](reviews/p2-auswahlkorrektur-a27932e.txt)
