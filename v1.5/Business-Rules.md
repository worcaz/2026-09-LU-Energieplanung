# Energieplanung Kanton Luzern – Business Rules (Version 1.5)

Stand: 2026-11-30 · Gilt für den Prototyp in `v1.5/` (reines Frontend, Mock-Daten, kein Backend).

Dieses Dokument beschreibt die fachlichen Regeln, die das System durchsetzen muss. Es ist die Grundlage für die Umsetzung durch Entwickler/innen. Wo der Prototyp eine Regel nur teilweise oder gar nicht durchsetzt, steht das unter **Hinweis / Lücke**.

Verweise auf den Code (`app.js`) nennen die Funktion, damit sich die Regel nachschlagen lässt.

> **Pflege:** Dieses Dokument wird bei jeder Änderung an einer fachlichen Regel mitgeführt (siehe `CLAUDE.md`). Der Änderungsverlauf steht am Ende.

---

## 1. Begriffe und Datenmodell

| Begriff | Bedeutung |
|---|---|
| **Energieplanung** (EP) | Eine Planung einer Gemeinde (kommunal) oder mehrerer Gemeinden (regional). ID `EP-<Nr>`. |
| **EPA-Beratung** | Beratungsprozess des Kantons zur Energieplanung (Teil einer EP). |
| **Massnahme** | Einzelne Massnahme innerhalb einer EP. ID `M-<Nr>`. |
| **Nachführung** | Wiederkehrende Überprüfung von Verantwortlichen Personen, Zielen und Massnahmen nach Abschluss der Beratung. |
| **Kontakt** | Person (Gemeinde oder externe Fachperson), die als Verantwortliche/r oder Berater/in zugewiesen werden kann. |
| **Gesuch** | Fördergesuch an den Kanton, inkl. Kontoinformationen für den Förderbeitrag. |

Formate: Datum `dd.MM.yyyy`. Datumsfelder haben einen **eigenen deutschen Datepicker** (Monatsnamen auf Deutsch, Woche ab Montag, «Heute»/«Löschen»), weil der native Kalender des Browsers sonst in der Browsersprache erscheint. Geldbeträge als ganze Franken, Anzeige mit Apostroph als Tausendertrenner, z. B. `12'500 CHF`. Fehlende Werte werden intern als `-` gespeichert und in der Ansicht als «Noch nicht erfasst» angezeigt. **Eingabe von Beträgen (Nice-to-have, keine verbindliche Anforderung):** In Feldern mit Franken-Beträgen (Budget einer Massnahme, Auszahlungsbetrag) wird beim Tippen automatisch der Tausendertrenner eingefügt (1000 wird zu 1'000). Eingegeben werden dürfen nur Ziffern. Ein eingegebener Trenner wird akzeptiert und beim Speichern entfernt, der Wert wird als ganze Zahl gespeichert.

**Markieren und Kopieren:** Alle angezeigten Werte (Tabellenzellen, Felder in Ansichten, Karten, Texte) müssen sich mit der Maus markieren und mit Copy-Paste kopieren lassen. Ein Markieren darf keine Aktion der Zeile auslösen (z. B. Planung oder Massnahme öffnen, Tab wechseln, Ansicht neu zeichnen). Nur Bedienelemente (Knöpfe, Spaltenüberschriften zum Sortieren, Ein-/Ausklapp-Kopfzeilen) sind nicht markierbar. Im bisherigen System war das nicht möglich, im neuen ist es Pflicht.

---

## 2. Energieplanung

### 2.1 Anlegen
- Typ ist Pflicht: **Kommunal** (genau 1 Gemeinde) oder **Regional** (mindestens 2 Gemeinden).
- **Typ ist nach dem Erfassen unveränderlich:** Sobald eine EP erfasst ist, kann der Planungstyp von niemandem mehr geändert werden, auch nicht von Admin. Er wird nur im Dialog «Neue Energieplanung» gewählt, dort steht der Hinweis «kann nach dem Erfassen nicht mehr geändert werden». Ein falsch erfasster Typ lässt sich nur korrigieren, indem die EP gelöscht (sofern noch erlaubt, siehe 2.5) und neu erfasst wird.
- Pro Gemeinde und Typ darf es nur **eine** Energieplanung geben. Existiert für mindestens eine der gewählten Gemeinden bereits eine EP desselben Typs, wird das Anlegen abgelehnt. Die Meldung verlinkt auf die bestehende EP.
- Eine neue EP startet im Status **Entwurf**. Die ID wird fortlaufend vergeben.
- Name: `<Typ> <Gemeinde(n)>`, wird beim Anlegen vergeben. Name, Planungstyp und Gemeinde(n) sind im Tab «Personen» nicht mehr bearbeitbar (der Titel der Planung zeigt sie), die Gemeinde(n) auch nicht in der Ansicht.

### 2.2 Status (Prozessstatus) und Stepper
Reihenfolge: **Entwurf → Verabschiedung → Fördergesuch → Abschluss**.

- Der Status kann über den Stepper oder das Statusfeld im Bearbeiten-Formular gesetzt werden, auch rückwärts.
- Ein Statuswechsel ist nur möglich, wenn die **Pflichtfelder des Zielstatus** gefüllt sind (siehe 2.3). Fehlen Felder, öffnet das System das Bearbeiten-Formular und markiert die fehlenden Felder. Der Status wird erst beim erfolgreichen Speichern gesetzt.

### 2.3 Pflichtfelder je Status
| Feld | Pflicht ab |
|---|---|
| Planungstyp, Gemeinde(n) | werden beim Anlegen gewählt und sind danach nicht mehr bearbeitbar (kein Pflichtfeld im Formular) |
| Beratungsperson | Fördergesuch |
| Datum Beratungsbeginn | Fördergesuch |
| Bedarf eines Energierichtplans? (Ja/Nein) | Fördergesuch |
| Bedarf einer Koordination mit weiteren Gemeinden? (Ja/Nein) | Fördergesuch |
| Gebiete mit Koordinationsbedarf vorhanden? (Ja/Nein) | Fördergesuch |
| Kontoinhaber/in, Adresse, IBAN | Fördergesuch |

«Fördergesuch» gilt auch für den Status **Abschluss** (er schliesst alle Pflichten von Fördergesuch ein). Ein Wert gilt als leer, wenn er leer oder `-` ist. Die Beraterperson ist auf **externe Fachpersonen** beschränkt (keine Gemeindekontakte).

### 2.4 Prozessschritte (Tabs) und Aktionen
Die Detailansicht führt durch 5 Schritte. Der aktuelle Schritt ergibt sich aus Status und Daten:

| Schritt | Tab | Bedingung | Aktion am Ende des Schritts |
|---|---|---|---|
| 1 | Personen | Status Entwurf, Beratung noch nicht gestartet (kein Beratungsbeginn) | «EPA Beratung starten» → setzt Datum Beratungsbeginn auf heute |
| 2 | EPA Beratung | Status Entwurf, Beratung gestartet | «EPA Beratung abschliessen» → Status **Verabschiedung** |
| 3 | Massnahmen | Status Verabschiedung | «Weiter zum Gesuch» → Status **Fördergesuch** (prüft die Pflichtfelder von «Verabschiedung») |
| 4 | Gesuch | Status Fördergesuch | «Fördergesuch eingereicht» → setzt Gesuchseingang auf heute und vergibt die Gesuchs-Nr. (siehe 2.6); danach «Beratung abschliessen» → Status **Abschluss** (prüft die Pflichtfelder von «Abschluss») |
| 5 | Nachführung | Status Abschluss | siehe Abschnitt 4 |

Schlägt die Pflichtfeldprüfung einer Aktion fehl, öffnet sich der Tab mit dem ersten fehlenden Feld im Bearbeiten-Modus.

### 2.5 Bearbeiten und Löschen
- Bearbeiten gibt es in den Formular-Tabs (Personen, EPA Beratung, Gesuch). Massnahmen und Nachführung sind direkt änderbar. Nach abgeschlossener Beratung gilt für die Tabs 1–4 der Schreibschutz (siehe unten).
- Beim Speichern werden die Pflichtfelder des gewählten Status geprüft.
- **Löschen** einer EP dürfen **nur Admin**. Alle anderen Rollen sehen weder den Löschen-Link noch den Hinweis. Es ist nur im Tab Personen möglich, erfordert eine Bestätigung und ist **nur solange erlaubt, wie die EPA Beratung noch nicht gestartet wurde** (Prozessschritt «Personen»). Sobald die Beratung läuft oder die EP in einem späteren Schritt steht (EPA Beratung, Massnahmen, Gesuch, Nachführung), kann sie nicht mehr gelöscht werden. Der Löschen-Link wird dann durch einen Hinweis ersetzt. Beim erlaubten Löschen werden die vorhandenen Massnahmen mit gelöscht.
- **Geplanter Start EPA-Beratung:** Das Feld ist nur eine **Jahresplanung** (Auswahl eines Jahres, kein Datum). Nur **Admin** können es bearbeiten, alle anderen Rollen sehen es schreibgeschützt. Bestehende Datumswerte werden auf das Jahr gekürzt angezeigt. **Annahme (Offene Frage):** Ein geplanter Start gilt als überfällig, sobald das Jahr vorbei ist (ab 1. Januar des Folgejahrs). In den Dummy-Daten ist das Jahr bei jeder Planung gesetzt. Offen ist, ob es ein Pflichtfeld sein soll (beim Anlegen oder ab einem Status), heute ist es keines.
- **Inhalt des Tabs «Personen»:** Verantwortlichkeit Gemeinde und Berater/in Energieplanung (mit Hinweis-Icon, siehe 4.4). Name, Planungstyp und Gemeinde(n) werden hier nicht mehr angezeigt oder bearbeitet.
- **Schreibschutz in der Nachführung:** Sobald die Beratung abgeschlossen ist (Status «Abschluss», Meilenstein «Beratung abgeschlossen», Prozessschritt «Nachführung»), sind die **Tabs 1–4 (Personen, EPA Beratung, Massnahmen, Gesuch) für alle ausser Admin schreibgeschützt**. Nur **Admin** können dort noch ändern.
  - Für Nicht-Admins entfallen: «Bearbeiten», neue Massnahme, Massnahme bearbeiten, löschen, verwerfen, wieder aufnehmen, Status der Massnahme setzen, Geodaten, Massenbearbeitung und CSV-Import.
  - Erlaubt bleiben: Ansehen, Suchen, Filtern, Sortieren, CSV-Export und das Drucken des Förderabschlussformulars.
  - Die Tabs zeigen dezent (grau, über dem Inhalt) den Hinweis «Nur Ansicht · Beratung abgeschlossen, Änderungen nur durch Admin».
  - Ein offenes Bearbeiten-Formular wird verworfen, wenn die angemeldete Person nicht (mehr) bearbeiten darf.
  - Der Tab **5 «Nachführung»** ist nicht betroffen: Dort bleiben Verantwortliche Personen, Ziele und Massnahmen für alle Rollen mit Zugriff nach Abschnitt 4 bearbeitbar. Diese Änderungen betreffen dieselben Daten wie die Tabs 1–3.
  - **Offene Frage:** Dazu gehört auch Berater/in Energieplanung. Soll diese im Tab «Nachführung» ebenfalls nur durch Admin änderbar sein? (Früher galt für die beratende Person eine eigene Sperre in Tab 1 und 2, sie ist in dieser Regel aufgegangen.)
- **«Zuletzt geändert» (Tabs 1–4 und 4.1):** Jeder dieser Tabs zeigt «Zuletzt geändert: dd.MM.yyyy», ohne bisherige Änderung «Noch keine Änderung».
  - Das Datum wird je Tab geführt und nur gesetzt, wenn sich Daten des Tabs **tatsächlich** ändern. Speichern ohne Änderung zählt nicht.
  - Es zählt jede Quelle: Formular, Prozessaktion (z. B. «EPA Beratung starten»), Massenbearbeitung, CSV-Import und Änderungen im Tab Nachführung. Das reine Bestätigen in der Nachführung ändert das Datum nicht.
  - Zuordnung: **Personen:** Verantwortlichkeit Gemeinde, Berater/in Energieplanung. **EPA Beratung:** alle Felder der Beratung inkl. Meilensteine und Ziele. **Massnahmen:** alle Massnahmen. **Gesuch:** Kontoinformationen, Gesuchseingang, Abschluss der Beratung. **Kontrolle:** Gesuchseingang, Gesuchs-Nr., Auszahlungsbetrag, Kommentar.
  - **Annahme (Prototyp):** Die Ausgangswerte der Dummy-Daten sind aus den Meilensteinen abgeleitet. Ein reiner Statuswechsel ohne Datenänderung in einem Tab zählt nicht. Wer geändert hat, wird nicht angezeigt.

### 2.6 Gesuch und Kontrolle
- Kontoinformationen: Kontoinhaber/in, Adresse, IBAN (Pflicht, siehe 2.3), Bankname (optional). Das Konto lautet immer auf die Gemeinde.
- **Förderabschlussformular** (druckbar/PDF): erst verfügbar, wenn Kontoinhaber/in, Adresse und IBAN erfasst sind. Es muss von Berater/in und Gemeinderat unterschrieben werden. Ein Textfeld «Förderabschlussformular» (Stand des Formulars) in der EPA Beratung gibt es nicht mehr.
- **Gesuchs-Nr.**: Beim Erfassen des Gesuchseingangs wird eine eindeutige Nr. vorgeschlagen: `<Jahr><Nr der EP>` (z. B. EP-712 → 2026712). Ist sie bereits vergeben, wird eine Ziffer angehängt (`…2`, `…3`). Ohne Gesuchseingang bleibt das Feld auch im Bearbeitungsmodus leer. Eine vorgeschlagene Nr. gilt erst nach dem Speichern; vorher zeigt die Ansicht «-».
- Tab **Kontrolle** liegt als Zwischenschritt **4.1** zwischen Gesuch (4) und Nachführung (5) und ist nur für Admin sichtbar. Er gehört nicht zum Prozessablauf (kein Weiter-Button, keine Aktion). Inhalt: Gesuchseingang, Gesuchs-Nr., Auszahlungsbetrag in CHF und interner Kommentar, nur für **Admin** sichtbar und bearbeitbar. Beim Wechsel auf eine andere Rolle fällt die Ansicht auf Personen zurück.
- **Hinweis / Lücke:** Gesuchseingang im Kontrolle-Tab ist ein freies Textfeld ohne Datumsprüfung. Die Gesuchs-Nr. wird nicht auf Eindeutigkeit geprüft, wenn sie von Hand geändert wird.

### 2.7 Ja/Nein-Felder
Ja/Nein-Fragen sind ein Umschalter mit drei Zuständen: **Ja**, **Nein**, **Keine Angabe**. Ein Klick auf die aktive Stellung hebt die Auswahl auf («Keine Angabe»). Ist ein Ja/Nein-Feld Pflicht, gilt «Keine Angabe» als nicht ausgefüllt.

---

## 3. Massnahmen

### 3.1 Felder
| Feld | Pflicht | Regel |
|---|---|---|
| Name | ja | Freitext |
| ES-Nr. | nein | Freitext, z. B. `1.2.1` |
| Beschreibung | ja | Freitext |
| Massnahme aus EPA | ja | Ja/Nein-Umschalter (muss gewählt sein) |
| Handlungsfeld | ja | Auswahl: Übergeordnete Massnahmen / Strategien, Wärme- und Kälteversorgung, Energieeffizienz, Ausbaupfad erneuerbare Energien, andere |
| Aktivitätsbereich | ja | Auswahl: Strategie / Planung, Information, Beratung, Förderung, Vorschrift, Vollzug, Vorbildfunktion |
| Priorität | nein | Umschalter Hoch, Mittel, Tief (erneuter Klick hebt die Auswahl auf) |
| Startdatum | ja | Datum `dd.MM.yyyy`, Eingabe von Hand oder per Datepicker |
| Fälligkeitsdatum | ja | Datum, muss **nach** dem Startdatum liegen |
| Umsetzungszeitraum | – | berechnet, nicht editierbar (siehe 3.3) |
| Budget in CHF | nein | optional, nur ganze Zahlen (siehe 3.4) |
| Verantwortlichkeit | nein | Auswahl aus den Kontakten |
| Bemerkungen / aktueller Stand | nein | Freitext |

Zusätzlich: die **geografische Markierung** (siehe 3.1a). Energieträger werden bei Massnahmen **nicht** erfasst (die frühere Tabelle «Energieträger» gibt es nicht mehr).

### 3.1a Geografische Markierung (Geodaten)
- Eine Massnahme kann **Punkte und/oder Linien und/oder Flächen** haben, beliebig kombiniert und je beliebig viele (z. B. «2 Punkte, 1 Fläche»). Die Markierung ist optional.
- Bearbeitet wird sie im **Bearbeiten-Modus** der Massnahme (Tab 3) und in der **Prüfkarte der aktiven Nachführung** (Tab 5, siehe 4.3), jeweils im Feld «Geografische Markierung» mit dem Knopf **«Geodaten editieren»**. In der Ansicht wird sie nur angezeigt (Text, z. B. «3 Punkte · Emmen», und in der Karte).
- Im Editor: **neue Objekte einzeichnen** («＋ Punkt», «＋ Linie», «＋ Fläche», Linie bzw. Fläche Stützpunkt für Stützpunkt), **bestehende ändern** (verschieben, Stützpunkte ziehen, einfügen, entfernen) und **Objekte löschen**. Die anderen Massnahmen bleiben abgeschwächt sichtbar. Ist nur die Datenansicht offen, wechselt die Ansicht auf Karte und Daten.
- Flächen dürfen sich nicht selbst schneiden.
- **Speichern der Geodaten:** Im Editor gibt es **«Geodaten speichern»** und **«Verwerfen»**. Bei einer bestehenden Massnahme speichert «Geodaten speichern» sofort, ein späteres «Abbrechen» des Formulars macht das nicht rückgängig. Bei einer **neuen** Massnahme heisst der Knopf **«Übernehmen»**, gespeichert wird erst mit «Speichern» der Massnahme. «Verwerfen» stellt den Stand vor dem Öffnen des Editors wieder her. Es gibt bewusst **kein automatisches Speichern** nach jeder Änderung (kein Rückgängig, keine halbfertigen Geometrien). Werden alle Objekte gelöscht und gespeichert, hat die Massnahme keine Markierung mehr.
- **Rückfrage beim Verlassen:** Sind Geodaten geändert und nicht gespeichert und man verlässt das Formular (andere Massnahme, neue Massnahme, anderer Tab, Zurück-Link, «Abbrechen», Benutzerwechsel u. a.), fragt das System: «Geodaten speichern», «Verwerfen» oder «Weiter bearbeiten». Bei einer neuen Massnahme (nur solange der Editor offen ist) gibt es nur «Verwerfen» und «Weiter bearbeiten». Beim Schliessen oder Neuladen der Seite warnt der Browser.
- **Hinweis / Lücke:** Die «Zurück»-Taste des Browsers löst keine Rückfrage aus.
- **In der Nachführung** gilt derselbe Editor, auch für eine dort neu erfasste Massnahme («Geodaten speichern» speichert sofort). Gespeicherte Geodaten setzen die Massnahme wie jede Änderung auf **«noch nicht bestätigt»**; eine beendete Massnahme wird dadurch prüfpflichtig. Die Rückfrage erscheint beim Wechsel der Massnahme oder des Bereichs, beim Bestätigen, Abschliessen, Importieren und beim Verlassen des Tabs. Solange der Editor offen ist, wählt ein Klick auf eine andere Massnahme in der Karte diese nicht an (Hinweis). In der ruhenden Übersicht sind Geodaten nicht bearbeitbar.
- **Ungespeicherte Änderungen im Formular:** Sind im Formular «Massnahme bearbeiten/neu» Felder geändert (inkl. Status und Geodaten) und nicht gespeichert und man verlässt das Formular (gleiche Auslöser wie oben, auch «Abbrechen»), fragt das System: «Speichern», «Verwerfen» oder «Weiter bearbeiten». «Speichern» prüft wie der normale Speichern-Knopf; bei Fehlern bleibt man im Formular. Diese Rückfrage ersetzt dann die reine Geodaten-Rückfrage. Ohne Änderung gibt es keine Rückfrage. Beim Schliessen oder Neuladen der Seite warnt der Browser.
- Solange das Formular offen ist, führt ein Klick auf eine Massnahme in der Karte nicht weg (Hinweis «Bitte die Massnahme zuerst speichern oder abbrechen»).
- Die Gemeinde der Markierung wird aus der Lage des ersten Objekts bestimmt (sonst bleibt die bisherige bzw. die erste Gemeinde der Planung).
- Altdaten der Art «Kurve» werden wie eine Linie bearbeitet und behalten die Bezeichnung «Kurve», solange die Massnahme nur Linien hat.
- Der Filter «Massnahmen (Punkte/Linien/Flächen)» im Karteninhalt wirkt je Objekt.
- **Offene Fragen:** Muss die Markierung innerhalb der Gemeinde(n) der Planung liegen (heute keine Prüfung)? Soll der gespeicherte Stand einer Nachführung auch die Geodaten enthalten (heute nicht, deshalb auch kein Hinweis «geändert seit …»)?

### 3.2 Validierung beim Speichern
- Alle Pflichtfelder werden geprüft. Fehler erscheinen direkt unter dem Feld (rot) mit einer Meldung. Der Cursor springt ins erste fehlerhafte Feld. Die Fehlermarkierung verschwindet, sobald das Feld geändert wird.
- Datum: Format `dd.MM.yyyy`, nur existierende Kalendertage (31.02.2027 ist ungültig). Kurzformen wie `1.3.2027` werden zu `01.03.2027` ergänzt.
- **Fälligkeitsdatum > Startdatum** (gleiches Datum ist ungültig). Im Datepicker sind für das Fälligkeitsdatum Tage bis und mit Startdatum gesperrt.

### 3.3 Umsetzungszeitraum (berechnet)
Wird immer aus Start- und Fälligkeitsdatum berechnet, nie von Hand gepflegt:
- gleiches Jahr → `2026`
- verschiedene Jahre → `2025–2028` (Halbgeviertstrich `–`, Startjahr bis Fälligkeitsjahr)

Er wird beim Speichern neu berechnet. Im Formular aktualisiert er sich live.
**Hinweis / Lücke:** Die Massenbearbeitung (3.6) erlaubt, den Umsetzungszeitraum direkt zu setzen. Das widerspricht dieser Regel und gehört in der Umsetzung unterbunden.

### 3.4 Budget
- Das Budget ist **kein Pflichtfeld** (seit 2026-12-07). Ein leeres Budget wird als «-» gespeichert und als «Noch nicht erfasst» angezeigt. Es gilt in der Nachführung nicht als fehlende Pflichtangabe. Massnahmen ohne Budget erscheinen nicht im Reporting «hohes Budget».
- Nur **ganze Zahlen** (Integer, Franken). Buchstaben, Punkt, Komma und Sonderzeichen werden beim Tippen entfernt und mit einer Fehlermeldung quittiert.
- Gespeichert/angezeigt als `12'500 CHF`.
- Reporting «hohes Budget»: Budget **über 100'000 CHF** (strikt grösser).

### 3.5 Status der Massnahme
**Geplant → Umsetzung → Abschluss**, zusätzlich **Verworfen**.

**Status nur im Bearbeiten-Modus ändern (Tab 3 «Massnahmen»):** In der Ansicht einer Massnahme steht der Status nur als farbige Markierung neben dem Namen. Erst nach «Bearbeiten» gibt es das Feld **«Status»** (direkt nach dem Namen): ein Umschalter mit Geplant, Umsetzung, Abschluss und abgesetzt **Verworfen**. Jeder Wert ist frei wählbar (auch rückwärts, ohne weitere Bedingung). Verwerfen heisst «Verworfen» wählen, wieder aufnehmen heisst einen anderen Status wählen. Eine eigene Bestätigung gibt es nicht. Die Änderung wird wie die übrigen Felder erst mit **«Speichern»** übernommen, «Abbrechen» verwirft sie. Beim Erfassen einer neuen Massnahme gibt es das Feld nicht (Status «Geplant»).
- Ausnahmen: die Massenbearbeitung (3.6) und die Prüfkarte in der Nachführung (4.3), die selbst ein Bearbeitungskontext ist. **Offene Frage:** Soll die Massenbearbeitung des Status ebenfalls eingeschränkt werden?

 Eine verworfene Massnahme bleibt in der Liste und im Protokoll erhalten. In den Dropdowns (z. B. Prüfkarte der Nachführung, Massenbearbeitung, Filter) ist «Verworfen» ebenfalls wählbar. Eine neue Massnahme startet immer als **Geplant**.

**«Beendet»** heisst Abschluss oder Verworfen. Beendete Massnahmen werden nicht auf überfällige Fälligkeit überwacht (Report «Überfällige Massnahmen», Warnungen) und sind in der Nachführung nur prüfpflichtig, wenn sie neu oder geändert sind. Ein Fälligkeitsdatum in der Vergangenheit ist bei ihnen erlaubt.

### 3.6 Massenbearbeitung
Mehrere Massnahmen können markiert und gemeinsam geändert werden: Prozessstatus, Priorität oder Umsetzungszeitraum. Es braucht einen nicht leeren Wert und eine Bestätigung. Es gibt keine weitere Validierung (siehe Lücke in 3.3).

### 3.7 Löschen
Eine einzelne Massnahme wird nach Bestätigung gelöscht. Es gibt keine Abhängigkeitsprüfung.

### 3.7a Karte und Liste (Hover)
Fährt man in der Massnahmenliste über eine Massnahme, wird sie auf der Karte hervorgehoben (dickerer, dunkler Rand bzw. grösserer Punkt). Es gibt dabei **keine Auswahl und keinen Zoom**. Liegt die Massnahme ausserhalb des sichtbaren Ausschnitts, wird die Karte nur verschoben (mit kurzer Verzögerung). Umgekehrt hebt ein Hover über eine Massnahme auf der Karte die Zeile in der Liste hervor. Erst ein **Klick** wählt die Massnahme aus und zoomt auf ihre Gemeinde.

### 3.8 CSV-Export
Exportiert werden **alle Massnahmen** der Planung (auch abgeschlossene und verworfene, unabhängig von Suche und Filter). Spalten: ID, ES-Nr., Massnahme, Beschreibung, Massnahme aus EPA, Handlungsfeld, Aktivitätsbereich, Priorität, Status, Startdatum, Fälligkeitsdatum, Umsetzungszeitraum, Budget, Verantwortlichkeit, Bemerkung. Trennzeichen `;`, UTF-8 mit BOM, leere Werte als leere Zelle. Die Datei kann bearbeitet und wieder importiert werden (4.5). Die geografische Markierung ist nicht enthalten.

Der Export ist im Tab Massnahmen und im Tab Nachführung möglich («CSV exportieren» im Bereich Massnahmen, bei aktiver Nachführung wie auch in der Übersicht).

---

## 4. Nachführung

### 4.1 Voraussetzungen
- Gibt es nur bei Status **Abschluss**.
- Der Tab ist **gesperrt**, solange Kontoinhaber/in, Adresse und IBAN nicht erfasst sind. Beim Versuch leitet das System zum Gesuch-Tab um und nennt die fehlenden Angaben.

### 4.2 Fristberechnung
1. **Erste Frist** = Datum Beratungsbeginn + 4 Jahre.
2. Nach jeder Nachführung (Datum `d`, Frist `F`) gilt:
   - `d` ≤ `F` (rechtzeitig oder vorzeitig): nächste Frist = `d` + 4 Jahre.
   - `d` > `F` (zu spät): die Fristenreihe verschiebt sich nicht. Nächste Frist = `F` + 4 Jahre (die ursprüngliche Frist plus 4 Jahre).
3. Die Prüfpflicht endet: Läge die nächste Frist im Jahr **2050 oder später**, besteht keine weitere Nachführung.
4. Alte Daten ohne Protokoll: Die früheren Nachführungen werden als im regulären Turnus erfolgt angenommen. Nur die letzte, mit bekanntem Datum, zählt nach der obigen Regel.

Beispiele (Beratungsbeginn 01.03.2023, erste Frist 01.03.2027):
- Nachführung am 01.09.2026 (vorzeitig) → nächste Frist 01.09.2030.
- Nachführung am 01.09.2027 (zu spät) → nächste Frist 01.03.2031.

**Offene Frage zur Fachlogik:** Bei einer verspäteten Nachführung ist «ursprüngliche Frist + 4 Jahre» umgesetzt. Sollte stattdessen gemeint sein, dass die nächste Frist die ursprüngliche Frist selbst ist, wäre das eine andere Regel und muss bestätigt werden.

Code: `nfFristen`, `nfNaechsteFrist`, `naechstePruefungFor`.

### 4.2a Zeitleiste und Meilensteine der Beratung
**Seit 2026-12-03 gibt es im Tab Nachführung keinen Abschnitt «Verlauf anzeigen» mehr** (kein Zeitstrahl, keine Tabelle). Die Nachführungen stehen im Akkordeon (4.3). Die Meilensteindaten stehen in den Tabs EPA Beratung und Gesuch. Der kleine Zeitstrahl im Termin-Hinweis (vor Abschluss der Beratung) bleibt wie unten beschrieben.

Die Zeitleiste im Tab Nachführung zeigt nummerierte Punkte. Der Name und das Datum erscheinen beim Darüberfahren (Hover) mit der Maus. Die Liste aller Daten ist standardmässig **zugeklappt** (Pfeil unten links, ohne Text). Der Zeitraum zwischen einer überschrittenen Frist und heute ist auf der Zeitleiste als Verzug rot markiert. Das Datum der nächsten Frist steht als «Frist <Datum>» unter ihrem Marker. Inhalt:
1. **Beratungsbeginn** (Datum Beratungsbeginn, gesetzt mit «EPA Beratung starten»)
2. **EPA Beratung abgeschlossen** (Datum, gesetzt mit «EPA Beratung abschliessen», Übergang zu Verabschiedung)
3. **Fördergesuch eingereicht** (Gesuchseingang)
4. **Beratung abgeschlossen** (Datum, gesetzt mit «Beratung abschliessen», Übergang zu Abschluss)
5. die erledigten Nachführungen (grüne Punkte) und die **nächste Frist**. Hat noch keine Nachführung stattgefunden, heisst der Eintrag «Erste Nachführung fällig» (Beratungsbeginn + 4 Jahre), sonst «Nächste Nachführung fällig».

Für **bereits erledigte Nachführungen** zeigt die Datenliste zusätzlich die Fälligkeit und das Datum der Durchführung («1. Nachführung fällig 01.03.2027, erledigt 01.09.2027 (zu spät)»; Zusatz «zu spät» bzw. «vorzeitig», wenn das Durchführungsdatum nach bzw. vor der Fälligkeit liegt). Ist die nächste Frist bereits überschritten, ist sie als überfällig markiert.

Der Titel im Tab lautet «Erste Nachführung am …», solange noch keine Nachführung stattgefunden hat, danach «Nächste Nachführung am …». Rücken Meilenstein-Punkte in der Zeitleiste zu nah zusammen, werden sie nur zur besseren Lesbarkeit leicht auseinandergeschoben (Datum im Tooltip und in der Legende bleibt exakt).

Die Meilensteindaten 2 und 4 werden vom System bei der jeweiligen Aktion auf das aktuelle Datum gesetzt und sind nicht von Hand editierbar. Ein Meilenstein ohne Datum (z. B. bei älteren Daten) fehlt in der Zeitleiste. Das Datum von 2 steht zusätzlich in der Ansicht des Tabs EPA Beratung, das von 4 im Tab Gesuch.

### 4.3 Phasen
| Phase | Bedingung | Wirkung |
|---|---|---|
| vorab | Status nicht beendet (weder Abschluss noch Verworfen) | keine Nachführung |
| ruhend | nächste Frist in mehr als 12 Monaten | kein Prüfformular, vorzeitiger Start möglich |
| offen | nächste Frist innerhalb der nächsten 12 Monate | Banner «Nachführung steht an», Prüfformular aktiv |
| fällig | Frist erreicht oder überschritten | Warnhinweis (Pill, Banner, Liste «⚠ seit N Tagen») |
| keine | Prüfpflicht beendet (siehe 4.2 Punkt 3) | keine Nachführung |

Solange die Beratung noch nicht abgeschlossen ist, zeigt der Tab Nachführung nur den Termin der ersten Nachführung (Beratungsbeginn + 4 Jahre) und einen **Link zum aktuellen Prozessschritt** (z. B. «Zum aktuellen Schritt: 3 Massnahmen →»), damit klar ist, wo es weitergeht.

Wenn gerade nichts zu tun ist (Phase «ruhend» oder «keine»), zeigt der Tab Nachführung:
- eine **Statuszeile** («Alles in Ordnung · Nächste Nachführung am …» mit Rest-Zeit und dem Knopf «Vorzeitig nachführen»). Bei «keine»: «Keine weitere Nachführung erforderlich»,
- eine **schreibgeschützte Übersicht als drei Kacheln**: Verantwortliche Personen (Namen), Ziele (Anzahl erfasst), Massnahmen (Anzahl, abgeschlossen, überfällig). Ein Klick öffnet genau einen Bereich darunter. Bei den Massnahmen sind standardmässig nur die nicht abgeschlossenen sichtbar («Alle anzeigen»), ein Klick auf eine Zeile klappt die Details auf und markiert die Massnahme auf der Karte,

Bearbeiten und Bestätigen ist erst in der Phase «offen»/«fällig» oder bei einer vorzeitigen Nachführung möglich.

**Akkordeon (seit 2026-12-03):** Unter der Statuszeile stehen die Nachführungen als auf- und zuklappbare Einträge mit **gleichem Layout**: Kopf mit Nummer, Datum, Frist, Person und Status, darin drei Kacheln (Verantwortliche Personen, Ziele, Massnahmen), ein Klick auf eine Kachel öffnet genau einen Bereich darunter. Zuoberst die **aktuelle Nachführung** («2. Nachführung (aktuell)», in Phase «ruhend»/«keine»: «Aktueller Stand»), standardmässig offen und wie bisher bearbeitbar. Darunter **«Vergangene Nachführungen»**, neueste zuerst, standardmässig zugeklappt und nur lesen. Der Auf-/Zu-Zustand bleibt erhalten, solange man in derselben Planung ist.

**Frühere Nachführungen ansehen («Vergangene Nachführungen», früher «Bisherige Nachführungen»):** Jede abgeschlossene Nachführung speichert den **Stand** (Verantwortliche Personen, Ziele sowie Status und alle Angaben jeder Massnahme: Name, ES-Nr., Beschreibung, Handlungsfeld, Aktivitätsbereich, Priorität, Start, Fälligkeit, Budget, Verantwortlichkeit, Bemerkungen). Der Kopf zeigt pro Nachführung die Nummer («3. Nachführung»), das Datum, die Frist, die Person, die sie abgeschlossen hat, und den Status (fristgerecht, zu spät, vorzeitig). Klappt man eine Nachführung auf, zeigen die Kacheln ihren klappt ihr **damaligen Stand** (nur lesen):
- Verantwortliche Personen (Kontakt Gemeinde, Berater/in Energieplanung),
- Ziele (Netto-null, Energieeffizienz, Stromproduktion),
- Massnahmen, wie sie damals erfasst waren, nach ID sortiert, mit Status und Fälligkeit. Ein Klick auf eine Massnahme zeigt ihre damaligen Angaben. Damals vorhandene, später gelöschte Massnahmen erscheinen ebenfalls.

**Kein Änderungsvergleich (Entscheid Product Owner, 2026-11-23):** Es wird bewusst **nicht** angezeigt, was sich zwischen zwei Nachführungen geändert hat (kein «vorher/neu», keine Liste neuer oder entfernter Massnahmen, keine Anzahl Änderungen, auch nicht in der Zeitleiste und nicht als Zusammenfassung «Seit der letzten Nachführung»). Man sieht nur den jeweiligen Stand. Der dezente Hinweis «geändert seit … · früheren Stand anzeigen» an einzelnen Feldern beim Bearbeiten bleibt bestehen (4.4).

Bei Altdaten ohne gespeicherten Stand steht «Zu dieser Nachführung sind keine Details gespeichert». Bei Ständen, die ohne Massnahmenangaben gespeichert wurden, sind die Massnahmen nur mit ID, Name und Status sichtbar. Der Umsetzungszeitraum wird nicht gespeichert, weil er sich aus Start und Fälligkeit berechnet.

**Aktive Nachführung (Phase «offen», «fällig» oder vorzeitig gestartet):** gleiches Layout wie oben, aber zum Bearbeiten:
- Statuszeile: «Nachführung fällig seit …» (Warnfarbe), «Nachführung fällig am …» oder «Vorzeitige Nachführung» (mit Knopf «Vorzeitige Nachführung abbrechen»). Darunter das Akkordeon mit der aktuellen und den vergangenen Nachführungen (ohne Zusammenfassung der Änderungen).
- Drei Kacheln mit **Bestätigungsstand** («✓ Bestätigt» bzw. «Zu prüfen»): Verantwortliche Personen, Ziele, Massnahmen (x von y bestätigt, überfällige in Rot). Darunter ist immer genau ein Bereich offen. Vorbelegt ist der erste noch nicht bestätigte Bereich. Nach dem Bestätigen eines Bereichs springt die Auswahl automatisch zum nächsten offenen. Ein Klick auf die offene Kachel schliesst sie.
- Die Regeln zum Prüfen und Bestätigen sowie zum Abschliessen bleiben wie in 4.4. «Nachführung abschliessen» (Fusszeile) ist erst aktiv, wenn alle drei Bereiche bestätigt sind.

**Prüfung der Massnahmen in der aktiven Nachführung:** Die Prüfkarte enthält auch die geografische Markierung, die dort editiert werden kann (3.1a). Der Benutzer muss jede zu prüfende Massnahme mit **allen Feldern** ansehen und **ausdrücklich bestätigen**. Das Frontend stellt das so sicher:
- Die Kachel «Massnahmen» zeigt eine kompakte Liste (Markierung ✓ bestätigt, ! Fälligkeit überfällig, leer = noch zu prüfen) und darunter eine **Prüfkarte** der gewählten Massnahme mit allen Feldern auf einmal: Name, ES-Nr., Massnahme aus EPA, Beschreibung, Handlungsfeld, Aktivitätsbereich, Priorität, Prozessstatus, Start, Fälligkeit, Umsetzungszeitraum (berechnet), Budget, Verantwortlichkeit, Bemerkungen. Es gibt kein Aufklappen mehr. Mit «Vorherige/Nächste» oder per Klick auf die Liste wechselt man die Massnahme (die Seite scrollt zur Prüfkarte). Die Liste ist nach ID, Name, Prozessstatus und Fälligkeit sortierbar (Klick auf die Spaltenüberschrift wechselt auf-/absteigend, leere Fälligkeiten stehen am Schluss); «Vorherige/Nächste» und «Bestätigen und weiter» folgen der gewählten Sortierung. Der Zähler «überfällig» an der Kachel gilt nach derselben Regel wie die rote Markierung (Fälligkeit vor heute, Status nicht beendet).
- Eine Massnahme gilt nur nach Klick auf «Geprüft, bestätigen» als bestätigt. Es gibt **keine** automatische Bestätigung durch Anklicken, Ändern, CSV-Import oder «Alle bestätigen» (entfernt). Nach dem Bestätigen springt die Ansicht zur nächsten noch offenen Massnahme.
- Beim Bestätigen werden die Angaben geprüft wie im Massnahmenformular: Pflichtfelder (Name, Beschreibung, Massnahme aus EPA, Handlungsfeld, Aktivitätsbereich, Start, Fälligkeit), gültige Daten, Fälligkeit nach dem Start, Budget (falls erfasst) als ganze Zahl. Fehler werden am Feld angezeigt, und die Massnahme bleibt offen.
- **Fälligkeit in der Vergangenheit:** Liegt sie vor heute und ist der Status nicht «Abschluss», zeigt die Karte eine rote Warnung, und die Massnahme kann nicht bestätigt werden. Der Benutzer muss das Datum anpassen oder den Status auf «Abschluss» setzen. Das gilt lückenlos: Eine Massnahme zählt nur dann als bestätigt, solange ihre Fälligkeit nicht in der Vergangenheit liegt. Wird eine bestätigte Massnahme später überfällig oder ihr Datum in die Vergangenheit geändert, ist sie wieder «zu prüfen» und «Nachführung abschliessen» bleibt gesperrt. Entsprechend gilt für Dummydaten: Nicht abgeschlossene Massnahmen einer bereits nachgeführten Planung haben nie eine Fälligkeit vor dem Datum der letzten Nachführung.
- Änderungen werden sofort gespeichert. Jede Änderung setzt die Massnahme wieder auf «noch nicht bestätigt».
- **Neue Massnahmen** können direkt in der Nachführung erfasst werden («Neue Massnahme» über der Liste), ohne den Tab zu verlassen. Es erscheint eine leere Prüfkarte (Status «Geplant»). Alle Pflichtangaben wie im Massnahmenformular müssen ausgefüllt und die Massnahme bestätigt werden, sonst lässt sich die Nachführung nicht abschliessen. Eine in dieser Nachführung erfasste Massnahme kann bis zum Abschluss wieder verworfen (gelöscht) werden. Nach dem Abschluss ist sie Teil des gespeicherten Stands dieser Nachführung.
- Beendete (abgeschlossene oder verworfene), unveränderte Massnahmen müssen nicht bestätigt werden (in der Liste mit «–» markiert, nur über «Alle anzeigen» sichtbar; in den Kacheln als «beendet» gezählt). Eine Änderung macht sie wieder prüfpflichtig.
- «Nachführung abschliessen» wird erst aktiv, wenn alle zu prüfenden Massnahmen so bestätigt sind (zusätzlich zu Personen und Zielen).

**Regel «Im Tab bleiben»:** Wer sich im Tab Nachführung befindet, bleibt dort. Ein Klick auf eine Massnahme (in der Übersicht, in der Prüfliste oder auf der Karte) öffnet deren Details innerhalb der Nachführung und wechselt **nicht** in den Tab Massnahmen. Gewechselt wird nur über die Tabs oben.

Eine **vorzeitige Nachführung** ist in der Phase «ruhend» jederzeit startbar.

### 4.4 Ablauf und Abschluss
Zu bestätigen sind:
1. **Verantwortliche Personen** (Kontakt Gemeinde, Berater/in Energieplanung),
2. **Ziele** (Netto-null, Energieeffizienz, Stromproduktion),
3. **Massnahmen** (jede zu prüfende Massnahme).

«Nachführung abschliessen» ist nur aktiv, wenn alles bestätigt ist.

Zu prüfen sind Massnahmen, die (a) noch nicht abgeschlossen sind, (b) seit der letzten Nachführung neu oder im Status geändert wurden oder (c) in dieser Nachführung bereits geändert/importiert wurden. Unveränderte, abgeschlossene Massnahmen müssen nicht bestätigt werden. Die Bestätigung einer Massnahme erfolgt ausschliesslich ausdrücklich in der Prüfkarte (siehe Abschnitt 4.3).

Änderungen an Massnahmen werden **sofort gespeichert**. Bei den **Verantwortlichen Personen** und den **Zielen** werden Eingaben erst mit **«Bestätigen»** gespeichert; **«Abbrechen»** verwirft sie und lässt den Bestätigungsstand unverändert. Wer den Bereich ohne eines von beiden verlässt, findet die ungespeicherten Eingaben beim Zurückkehren wieder, solange er in derselben Planung bleibt. Eine Änderung an einer Massnahme bestätigt sie **nicht**, sie setzt sie auf «noch nicht bestätigt». Hat sich ein Wert seit der letzten Nachführung geändert, erscheint darunter nur ein dezenter Hinweis «geändert seit <Datum> · früheren Stand anzeigen». Der frühere Wert (durchgestrichen) ist erst nach einem Klick sichtbar. Eine Person unter «Verantwortliche Personen», die nicht mehr in den Kontakten existiert, wird mit Warnung markiert.

Beim Abschluss wird ein Protokolleintrag geschrieben: Datum, Benutzer, Anzahl Massnahmen, Momentaufnahme des Stands (Grundlage für die Ansicht früherer Nachführungen, für die Prüfpflicht «neu oder im Status geändert» und für den Hinweis «geändert seit …»). Die Anzahl geänderter Personen/Ziele wird weiterhin gespeichert, aber nicht mehr angezeigt. Danach beginnt ein neuer, ungeprüfter Zyklus und die nächste Frist wird nach 4.2 berechnet.

**Berater/in Energieplanung:** Statt einer externen Fachperson kann der Wert **«Aktuell keine externe Begleitung»** gewählt werden. Er steht zuoberst in der Auswahl und ist hervorgehoben. Das gilt überall, wo dieses Feld bearbeitet wird (Nachführung und Personen). Der Wert wird nicht als «Person nicht mehr in den Kontakten» gewarnt und gibt keinen Zugriff (Abschnitt 6). Sobald dieses Auswahlfeld den Sonderwert anbietet, kann man es nicht mehr auf «leer» zurücksetzen. Man wählt eine Person oder «Aktuell keine externe Begleitung». Das Feld «Kontakt Gemeinde» ist das Feld «Verantwortlichkeit Gemeinde» der Personen, nur in der Nachführung anders beschriftet. **Hinweis-Icon (i):** Neben «Verantwortlichkeit Gemeinde» bzw. «Kontakt Gemeinde» (Tab Personen, Ansicht und Formular, sowie Nachführung) steht ein Icon mit dem Text «Neue User bei uwe / Clara Bucher bestellen.» (Hover oder Fokus). Es erklärt, wie eine Person erhalten wird, die in der Auswahl fehlt.

**Nachführung wird nicht abgeschlossen (vom Fachbereich geklärt, 2026-11-19):** Es gibt keinen Abbruch mit Zurücksetzen. Änderungen und Bestätigungen bleiben auch ohne Abschluss gespeichert und sind für alle sichtbar.
- Gespeicherte Änderungen an Personen, Zielen und Massnahmen (Personen und Ziele: nach «Bestätigen») sind im Datenbestand (Massnahmenliste, Reports, Exporte) sichtbar. Der Abschluss ist dafür nicht nötig.
- Die Nachführung bleibt offen («fällig seit …»), die Frist läuft weiter. Ein Protokolleintrag und eine Momentaufnahme entstehen erst bei «Nachführung abschliessen». Die Prüfpflicht und der Hinweis «geändert seit …» beziehen sich weiter auf den Stand der letzten abgeschlossenen Nachführung.
- «Vorzeitige Nachführung abbrechen» schliesst nur die Ansicht. Änderungen und Bestätigungen bleiben erhalten und sind beim erneuten Start einer vorzeitigen Nachführung wieder da.
- **Hinweis «in Bearbeitung»:** Sobald in einer laufenden Nachführung etwas geändert oder bestätigt wurde, steht im Tab Nachführung in der Statuszeile «In Bearbeitung seit <Datum> (begonnen von <Person>)». Der Hinweis verschwindet beim Abschluss. In der Liste der Energieplanungen zeigt das Badge in der Spalte «Status» einen blauen Punkt (siehe 7).
- **Parallele Bearbeitung** ist erlaubt, es gibt **keine Sperre**. Hat zuletzt eine andere Person als die angemeldete daran gearbeitet, erscheint im Tab der Hinweis «<Person> hat zuletzt am <Datum> daran gearbeitet». Bei exakt gleichzeitigem Speichern gilt der zuletzt gespeicherte Wert (Annahme, im Prototyp nicht prüfbar).


### 4.5 CSV-Import der Massnahmen
Dreistufig: **Datei → Zuordnung → Zusammenfassung**.

- Gleiches Format wie der Export (3.8): ID, ES-Nr., Massnahme, Beschreibung, Massnahme aus EPA, Handlungsfeld, Aktivitätsbereich, Priorität, Status, Startdatum, Fälligkeitsdatum, Umsetzungszeitraum, Budget, Verantwortlichkeit, Bemerkung. Pflicht ist nur «Massnahme», alle anderen Spalten können fehlen. Als Titel gelten auch «Name», «Prozessstatus», «Fälligkeit», «Budget in CHF», «Bemerkungen». Trennzeichen `;` oder `,` (automatisch erkannt), Zeichensatz UTF-8 oder Windows-1252 (Excel). Zeilen ohne Massnahmenname werden ignoriert.
- Die Spalte «Umsetzungszeitraum» wird nicht eingelesen. Er wird aus Start und Fälligkeit berechnet, sobald sich eines der Daten ändert und beide vorhanden sind.
- Statuswerte: `geplant`, `umsetzung`/`in umsetzung`, `abschluss`/`abgeschlossen`/`erledigt`, `verworfen` (Gross-/Kleinschreibung egal).
- **Prüfung der Werte:** Massnahme aus EPA (Ja/Nein), Handlungsfeld, Aktivitätsbereich, Priorität und Status müssen aus der jeweiligen Liste stammen; Daten im Format dd.MM.yyyy; Fälligkeit nach dem Start (wenn beide in der Zeile stehen); Budget als ganze Zahl (optional mit «CHF» und Tausenderzeichen); Verantwortlichkeit muss einem Kontakt (Anzeigename) oder einem bereits bei den Massnahmen der Planung eingetragenen Wert entsprechen. Ungültige Werte werden **nicht übernommen**, der Rest der Zeile schon. Die Zuordnung zeigt pro Zeile «Wird nicht übernommen: …». ES-Nr., Name, Beschreibung und Bemerkung werden nicht geprüft.
- **Automatische Zuordnung** zu einer bestehenden Massnahme: zuerst über die ID, dann über die ES-Nr., sonst über den Namen (ohne Gross-/Kleinschreibung). Trifft dies für mehrere Zeilen dieselbe Massnahme, wird nur die erste zugeordnet, die weiteren sind als neue Massnahme vorbelegt. Jede Zeile kann manuell neu zugeordnet werden (in der Auswahl stehen zuerst die offenen Massnahmen, abgeschlossene und verworfene getrennt am Ende und mit Markierung «✓ Abgeschlossen» bzw. «✕ Verworfen»): *Neue Massnahme anlegen*, *Nicht importieren* oder *Bestehende Massnahme aktualisieren*.
- **Aktualisieren:** Alle Angaben aus der Datei werden übernommen, die ID der bestehenden Massnahme bleibt. **Leere Felder in der Datei lassen den bisherigen Wert unverändert** (ein Wert kann per Import also nicht gelöscht werden). Zeilen ohne Abweichung gelten als unverändert.
- **Neue Massnahmen** erhalten eine neue ID und die Angaben aus der Datei. Ohne Angabe gilt: Status Geplant, «Massnahme aus EPA» = Nein, alle übrigen Felder leer (`-`).
- **Nicht in der Datei enthaltene, noch nicht abgeschlossene Massnahmen** bekommen eine Aktion pro Massnahme:
  - *Unverändert lassen* (Standard),
  - *Als abgeschlossen markieren* (Status Abschluss),
  - *Verworfen* (der Status wird auf «Verworfen» gesetzt, die Massnahme bleibt erhalten).
- Jede neu angelegte oder tatsächlich geänderte Massnahme gilt in der Nachführung als **zu prüfen** und muss in der Prüfkarte bestätigt werden (fehlende Pflichtangaben sind dabei zu ergänzen). Unveränderte Zeilen lassen den Prüfstand stehen.
- In der Nachführung ist der Import nur bei aktiver Nachführung möglich (4.3), der Export jederzeit nach Abschluss der Beratung.

---

## 5. Kontakte
- Pflicht: Vorname, Nachname, E-Mail. Organisation ist optional. Im Kontaktformular gibt es **keine** Prüfung des E-Mail-Formats und keine Eindeutigkeitsprüfung (anders als beim Erfassen aus einer Auswahl, siehe unten).
- **Neue Person direkt in der Auswahl erfassen (nur Admin):** In jedem Personen-Auswahlfeld (Verantwortlichkeit der Massnahme, Beratungsperson, Kontakt Gemeinde, Berater/in Energieplanung, Verantwortlichkeit in der Nachführung) steht für Admins zuoberst «＋ Neue Person erfassen …». Der Dialog verlangt Vorname, Nachname und E-Mail (das Format wird geprüft). Eine Person mit gleichem Namen und gleicher Organisation wird abgelehnt. Je nach Feld gilt eine Einschränkung: bei **Kontakt Gemeinde** ist die Organisation eine der Gemeinden der Planung (vorgegebene Auswahl), bei **Beratungsperson** und **Berater/in Energieplanung** ist eine externe Organisation Pflicht (keine «Gemeinde …»). Im Dialog werden gleich die **Rollen** (Zugriff) gesetzt, mehrere sind möglich. Vorbelegt ist bei «Kontakt Gemeinde» die Rolle Gemeinde und bei den Berater-Feldern Energieberater/in, sonst keine Rolle. Die Rolle Gemeinde gilt für die Gemeinde der Organisation (die Organisation muss dazu eine Gemeinde des Kantons sein, «Gemeinde Adligenswil» oder nur «Adligenswil», sie wird dann als «Gemeinde …» gespeichert), die Rolle Energieberater/in für die Gemeinden der aktuellen Planung. Der Zugriff wird sofort gespeichert und nicht erst später automatisch berechnet. Die Person wird sofort in den Kontakten angelegt und im Feld gewählt. Bei den Feldern für externe Fachpersonen (Beratungsperson, Berater/in Energieplanung) ist die Rolle Gemeinde nicht wählbar. Andere Rollen sehen die Option nicht.
- **Löschen** (einzeln oder mehrere) nach Bestätigung, aber **nur, wenn der Kontakt nirgends mehr eingetragen ist**. Geprüft werden: Kontakt Gemeinde und Berater/in Energieplanung (Personen), Beratungsperson (EPA Beratung) und Verantwortlichkeit jeder Massnahme. Ein bestehender **Zugriff** (Rollen in der Zugriffsverwaltung) ist **kein** Löschgrund: er wird beim Löschen des Kontakts mit entfernt. War die gelöschte Person die angemeldete, wechselt die Ansicht zu Admin. Ist der Kontakt noch eingetragen, wird **nichts gelöscht** und es erscheint ein Hinweis mit der Liste aller Stellen, jeweils mit **Link**, der direkt dorthin führt (Planung im passenden Tab bzw. Massnahme); bei vielen Treffern werden die ersten 12 gezeigt. Beim Löschen mehrerer Kontakte wird gar nichts gelöscht, solange einer der ausgewählten verwendet wird. Einträge im Änderungsprotokoll früherer Nachführungen (Name der Person) zählen nicht als Verwendung.
- Auswahllisten für Personen sind nach Gemeinde-Kontakten und externen Fachpersonen gruppiert. Die Verantwortliche Person der Gemeinde ist auf Kontakte der betreffenden Gemeinde(n) beschränkt, Berater/innen auf externe Fachpersonen. **Suche:** Jede Personen-Auswahl hat eine eingebaute Suchzeile (Teil von Vor- oder Nachname bzw. Organisation, ohne Gross-/Kleinschreibung und Akzente). Sie filtert die Liste beim Tippen, Pfeiltasten und Enter wählen, Escape schliesst. «＋ Neue Person erfassen …» und «Aktuell keine externe Begleitung» bleiben beim Filtern sichtbar.

---

## 6. Rollen und Zugriff

Eine Person kann **mehrere Rollen gleichzeitig** haben (z. B. Admin + Gemeinde oder Gemeinde + Energieberater/in). Ohne Rolle hat die Person keinen Zugriff.

| Rolle | Sieht | Besonderheiten |
|---|---|---|
| **Admin** (Kanton) | alle Energieplanungen | Tab «Kontrolle», Tab «Zugriffsverwaltung», Energieplanung löschen (2.5), geplanter Start EPA-Beratung (2.5), Tabs 1–4 nach abgeschlossener Beratung bearbeiten (2.5) |
| **Energieberater/in** | Energieplanungen der ihr freigeschalteten Gemeinden | kein Kontrolle-, kein Zugriffsverwaltung-Tab; nach abgeschlossener Beratung Tabs 1–4 nur lesen (2.5) |
| **Gemeinde** | Energieplanung der eigenen Gemeinde(n) | wie Energieberater/in |
| *(keine Rolle)* = Kein Zugriff | nichts | Person kann sich nicht anmelden bzw. sieht keine EP |

- **Kombination von Rollen:** Die Rechte werden vereinigt. Sobald die Person **Admin** ist, sieht sie alle Energieplanungen und hat Kontrolle- und Zugriffsverwaltung-Tab, unabhängig von den anderen Rollen. Die Gemeindeliste einer Person gilt gemeinsam für ihre Rollen Gemeinde und Energieberater/in (es gibt keine Gemeindeliste pro Rolle).
- Eine regionale EP ist sichtbar, wenn mindestens eine ihrer Gemeinden freigeschaltet ist.
- **Karte:** Die geografischen Markierungen der Massnahmen sieht man nur in der Detailansicht einer Planung, die man sehen darf. Eine nicht berechtigte Planung lässt sich auch über einen Link (URL) nicht öffnen, die Ansicht fällt auf die Liste zurück.
  - Die **Fachlayer** (Indikatoren, Massnahmengebiete, Gebiete mit Koordinationsbedarf, Gas- und thermische Netze) sind kantonale Grundlagen und **für alle sichtbar**, ohne Einschränkung (Entscheid Fachbereich, 2026-11-30).
  - «Planungsstand» und «Planungsebene regional/kommunal» zeigen wie bisher die Gemeinden der sichtbaren Planungen und werden nach einem Benutzerwechsel neu aufgebaut.
- **Standardzuweisung** (aus der Kontaktliste, jeweils genau eine Rolle): `@lu.ch`-Kontakte ohne Gemeindebezug = Admin. Gemeindekontakte = Gemeinde für ihre Gemeinde. Externe Fachpersonen = Energieberater/in für alle Gemeinden, in denen sie als Beratungsperson oder Berater/in eingetragen sind, sonst keine Rolle.
- **Zugriffsverwaltung** (nur Admin): Rollen per Kontrollkästchen (mehrere möglich) und Gemeinden pro Person. Ist **Energieberater/in** oder **Gemeinde** gewählt, ist mindestens **eine** Gemeinde Pflicht. Nur Admin: keine Gemeindeliste. Keine Rolle gewählt = Kein Zugriff.
- Liste sortierbar nach Person, Organisation, Rolle und Gemeinden (Klick auf die Spaltenüberschrift wechselt auf-/absteigend). Standard: **Person A–Z** (nach «Vorname Nachname»). Leere Werte stehen immer am Schluss.
- Filter in der Liste: «Mit Zugriff» (mindestens eine Rolle), je Rolle (Personen mit dieser Rolle, auch wenn sie weitere haben), «Kein Zugriff», «Alle Personen».
- Wechselt man zu einem Benutzer, für den die geöffnete EP nicht sichtbar ist, geht es zurück zur Liste.
- **Hinweis:** Die Rollenprüfung ist im Prototyp nur im Frontend umgesetzt. Produktiv muss sie serverseitig erzwungen werden.
- **Hinweis:** Die Rolle wird in der Oberfläche «Energieberater/in» geschrieben. Der interne Rollenwert heisst im Prototyp weiter `Energieberater`.

---

## 7. Liste der Energieplanungen
- **Titel:** Admin sehen «Übersicht Energieplanungen», alle anderen Rollen «Meine Energieplanungen». Sieht (verantwortet) eine Person nur **eine** Energieplanung, heisst es im Singular «Meine Energieplanung». Das gilt auch für den Zurück-Link in der Detailansicht und die Gruppe im Karteninhalt (dort bleibt es bei Admin immer «Meine Energieplanungen»).
- **Suche** über ID, Name, Jahr, Gemeinde und Regionsname.
- **Filter** nach Prozessschritt (Personen, EPA Beratung, Massnahmen, Gesuch, Nachführung).
- **Sortierung:** Gemeinde, Jahr, Status (in Prozessreihenfolge) und Termin (Fälligkeit).
- **Hover Liste und Karte:** Fährt man in der Übersicht über eine Zeile, wird auf der Karte nur die **Grenze** der Gemeinde (bei regionalen Planungen aller Gemeinden der Region) hervorgehoben. Die Flächenfarbe (Prozessstand) ändert sich dabei nicht. Fährt man auf der Karte über eine Gemeinde, wird die zugehörige Zeile in der Liste hervorgehoben.
- **Status-Spalte:** Zeigt nur den Prozessschritt (z. B. «Gesuch», «Massnahmen») mit dem Fortschrittsbalken, ohne Zusatztext. Im Schritt Nachführung steht, die wievielte Nachführung ansteht bzw. läuft («1. Nachführung», «4. Nachführung», …; = Anzahl erledigter Nachführungen + 1). Ist keine weitere Nachführung mehr nötig, steht nur «Nachführung». Eine fällige Nachführung wird über die Farbe des Badges (Warnfarbe) und die Termin-Spalte kenntlich gemacht. Läuft die Nachführung bereits (es wurde etwas geändert oder bestätigt, aber noch nicht abgeschlossen), hat das Badge oben rechts einen **blauen Punkt** (Tooltip «Nachführung in Bearbeitung seit <Datum>», siehe 4.4). Die Spalte «Nächster Schritt» gibt es nicht mehr.
- **Markierung auf der Übersichtskarte:** Gemeinden mit fälliger Nachführung sind orange eingefärbt, haben einen dunkelorangen Rand und über dem Gemeindenamen einen orangen «!»-Marker. Ist im Schritt «Personen» der *geplante Start* der EPA-Beratung überfällig (geplantes Startjahr vorbei, Beratung noch nicht gestartet), steht der «!»-Marker in **Grau**, die Fläche bleibt grau (Prozessstand «Personen»). Bei regionalen Planungen erhält jede betroffene Gemeinde einen Marker. In der Detailansicht einer Planung erscheinen die Marker nur bei deren Gemeinden. Offene Frage (Fachbereich): Soll ein überfälliger geplanter Start auf der Karte überhaupt markiert werden und in welcher Form?
- **Termin-Spalte:** bei noch nicht gestarteter Beratung das *geplante Startjahr* (nur Jahr, kein Datum). Überfällig ist es, sobald das Jahr vorbei ist (ab 1. Januar des Folgejahrs), Anzeige «⚠ geplant <Jahr>». Sonst die *nächste Nachführungsfrist* (bei fälligen mit Warnsymbol).

---

## 8. Reporting
| Report | Regel |
|---|---|
| Alle Energieplanungen | Übersicht mit Gemeinde, Status, Anzahl Massnahmen |
| EPA Masterplan | Stand der EPA-Beratung je Gemeinde (Daten aus der Masterplan-Datei) |
| Überfällige Massnahmen | Fälligkeitsdatum **vor heute** und Status nicht beendet (weder Abschluss noch Verworfen) |
| Massnahmen mit hohem Budget | Budget **über 100'000 CHF** |
| Nicht zugeordnete Kontakte | Kontakte, die weder bei einer EP (Verantwortlichkeit) noch bei einer Massnahme als Verantwortliche eingetragen sind (Vergleich über «Vorname Nachname») |

---

## 9. Offene Punkte / bekannte Lücken (Zusammenfassung)
1. Die Massenbearbeitung kann den berechneten Umsetzungszeitraum umgehen (3.3).
3. Fachlogik der Nachführungsfrist bei Verspätung bestätigen (4.2).
4. Keine Abhängigkeitsprüfungen beim Löschen von EP und Massnahmen (2.5, 3.7). Beim Löschen von Kontakten gibt es sie (5).
5. Keine Format-/Eindeutigkeitsprüfung bei E-Mail (Kontakte) und Gesuchs-Nr. von Hand (2.6, 5).
6. Rollenprüfung nur im Frontend (6).
7. Geografische Markierung: keine Prüfung, ob sie innerhalb der Gemeinde(n) der Planung liegt. Geodaten sind nicht Teil des gespeicherten Stands einer Nachführung (3.1a).
8. Parallele Bearbeitung der Nachführung: nur Hinweis auf die zuletzt bearbeitende Person, keine Konflikterkennung. Produktiv klären, wie bei exakt gleichzeitigem Speichern vorzugehen ist (4.4).
9. Geplanter Start der EPA-Beratung (nur Jahr): ob Pflichtfeld und ab wann «überfällig» gilt, fachlich bestätigen (2.5).
10. Nach abgeschlossener Beratung sind die Tabs 1–4 für Nicht-Admins gesperrt, der Tab Nachführung nicht. Klären, ob Berater/in Energieplanung auch dort nur durch Admin änderbar sein soll (2.5, 4.4).
11. Massenbearbeitung kann den Status von Massnahmen ohne Bearbeiten-Modus ändern. Klären, ob das so bleiben soll (3.5, 3.6).

---

## Änderungsverlauf
| Datum | Änderung |
|---|---|
| 2026-12-07 | Nachführung, Ziele: ebenfalls Speichern erst mit «Bestätigen» und Knopf «Abbrechen» (Abschnitt 4.4). |
| 2026-12-07 | Nachführung, Verantwortliche Personen: Speichern erst mit «Bestätigen», neuer Knopf «Abbrechen» (Abschnitt 4.4). |
| 2026-12-07 | CSV: ein gemeinsames Format mit allen Feldern für Export und Import, Export auch in der Nachführung, Werteprüfung beim Import, Zuordnung über ID, unveränderte Zeilen bleiben unberührt (Abschnitte 3.3, 3.8, 4.5, 9). |
| 2026-12-07 | Fehler behoben: Die Gesuchs-Nr. wird im Tab Kontrolle erst vorgeschlagen, wenn ein Gesuchseingang erfasst ist (Abschnitt 2.6). |
| 2026-12-07 | Massnahme: Budget ist kein Pflichtfeld mehr (Formular, Prüfung in der Nachführung, Abschnitte 3.1, 3.4, 4.3). |
| 2026-12-03 | Statuszeile der Nachführung ohne «zuletzt am …» (Datum steht im Akkordeon) (Abschnitt 4.3). |
| 2026-12-03 | Abschnitt «Verlauf anzeigen» im Tab Nachführung ganz entfernt (Zeitstrahl), Nachführungen nur noch im Akkordeon (Abschnitte 4.2a, 4.3). |
| 2026-12-03 | Verlaufstabelle wieder entfernt: Verlauf zeigt nur den Zeitstrahl (Hover), Details im Akkordeon (Abschnitt 4.2a). |
| 2026-12-03 | Nachführungen als Akkordeon: aktuelle zuoberst (offen), vergangene darunter (zu), gleiches Layout mit drei Kacheln (Abschnitte 4.2a, 4.3). |
| 2026-12-03 | Verlauf der Nachführung: Zeitstrahl mit Jahresmarken und nummerierten Punkten plus Tabelle (Status fristgerecht/zu spät/vorzeitig/überfällig/in Bearbeitung, Nachführungen aufklappbar); ersetzt Legende und «Bisherige Nachführungen» (Abschnitte 4.2a, 4.3). |
| 2026-12-03 | Massnahmen-Formular: Rückfrage beim Verlassen mit ungespeicherten Änderungen (Abschnitt 3.1a). Priorität als Umschalter (keine fachliche Änderung). |
| 2026-11-30 | Nachführung: Geodaten der Massnahmen in der Prüfkarte editierbar; Speichern setzt auf «noch nicht bestätigt» (Abschnitte 3.1a, 4.3, 9). |
| 2026-11-30 | Geodaten: Knöpfe «Geodaten speichern» bzw. «Übernehmen» und «Verwerfen» statt «Fertig», Rückfrage beim Verlassen mit ungespeicherten Geodaten, kein Autosave (Abschnitt 3.1a). |
| 2026-11-30 | Rollen/Karte: Massnahmen-Markierungen nur in berechtigten Planungen, nicht berechtigte Planung auch per URL nicht aufrufbar. Fachlayer bleiben für alle sichtbar (Entscheid Fachbereich) (Abschnitt 6). |
| 2026-11-30 | Geodaten: «Fertig» speichert die Geodaten einer bestehenden Massnahme sofort; Klick auf eine Massnahme in der Karte verlässt das Formular nicht mehr (Abschnitt 3.1a). |
| 2026-11-30 | Massnahmen: Geodaten-Editor im Bearbeiten-Modus (einzeichnen, ändern, löschen; Punkte, Linien und Flächen kombinierbar; Übernahme mit «Speichern»). Knopf «Geodaten» in der Ansicht entfernt (Abschnitte 3.1, 3.1a, 9). |
| 2026-11-30 | Massnahmen: Stepper, «Massnahme verwerfen» und «Wieder aufnehmen» ersetzt durch das Feld «Status» im Bearbeiten-Modus (Umschalter inkl. «Verworfen», ohne eigene Bestätigung). In der Ansicht Status als Markierung neben dem Namen (Abschnitt 3.5). |
| 2026-11-30 | Massnahmen: Status (Stepper), «Verwerfen» und «Wieder aufnehmen» nur noch im Bearbeiten-Modus, Übernahme mit «Speichern» (Abschnitt 3.5, Offene Punkte Nr. 11). |
| 2026-11-30 | Nach abgeschlossener Beratung sind die Tabs 1–4 für alle ausser Admin schreibgeschützt (ersetzt die Sperre nur der beratenden Person). Tabs 1–4.1 zeigen «Zuletzt geändert» (Abschnitte 2.5, 6, 9). |
| 2026-11-23 | Bisherige Nachführungen: Statt des Änderungsvergleichs wird pro Nachführung der damalige Stand (Personen, Ziele, Massnahmen) angezeigt. Zusammenfassung «Seit der letzten Nachführung» und Änderungszahlen (Liste, Zeitleiste) entfernt, Entscheid Product Owner (Abschnitte 4.3, 4.4). |
| 2026-11-23 | Planungstyp ist nach dem Erfassen unveränderlich (auch für Admin), Hinweis im Dialog «Neue Energieplanung» (Abschnitt 2.1). |
| 2026-11-23 | Nach abgeschlossener Beratung dürfen nur Admin die beratende Person ändern (Tab Personen: Berater/in Energieplanung, Tab EPA Beratung: Beratungsperson). Löschen einer EP nur durch Admin in der Rollentabelle ergänzt. Offener Punkt Nr. 10 (Abschnitte 2.5, 6, 9). |
| 2026-11-19 | Beträge in CHF (Budget, Auszahlungsbetrag): automatischer Tausendertrenner bei der Eingabe, als Nice-to-have gekennzeichnet (Abschnitt 1, Formate). |
| 2026-11-19 | Liste: Spalte «Nächster Schritt» entfernt (auch aus der Sortierung). «In Bearbeitung» wird als blauer Punkt am Status-Badge gezeigt (Abschnitte 4.4, 7). |
| 2026-11-19 | «In Bearbeitung» wird nur im Tab Nachführung angezeigt (Statuszeile), nicht in der Liste der Energieplanungen (Abschnitte 4.4, 7). |
| 2026-11-19 | Dokumentation zum Stand dieser Änderungsrunde vervollständigt: Inhalt Tab Personen, Förderabschlussformular-Textfeld entfernt, Annahmen und offener Punkt Nr. 9 zum geplanten Start (Abschnitte 2.5, 2.6, 9). |
| 2026-11-19 | Neue Regel: Werte müssen markier- und kopierbar sein, Markieren löst keine Zeilen-Aktion aus (Abschnitt 1, Formate). |
| 2026-11-19 | Sektion «Energieträger» in der Massnahme entfernt (Abschnitt 3.1). |
| 2026-11-19 | Textfeld «Förderabschlussformular» (Stand) in der EPA Beratung entfernt. Das druckbare Formular im Tab Gesuch bleibt (Abschnitt 2.6). |
| 2026-11-19 | EPA Beratung: «Geplanter Start» ist nur noch eine Jahresplanung (Jahresauswahl statt Datum), nur durch Admin bearbeitbar, für andere Rollen schreibgeschützt. Überfällig erst nach Ablauf des Jahres (Abschnitte 2.5, 7). |
| 2026-11-19 | Personen-Auswahlfelder mit eingebauter Suche (Abschnitt 5). |
| 2026-11-19 | Hinweis-Icon bei «Verantwortlichkeit Gemeinde» / «Kontakt Gemeinde»: neue User bei uwe / Clara Bucher bestellen (Abschnitt 4.4). |
| 2026-11-19 | Energieplanung löschen nur noch für Admin (Abschnitt 2.5). |
| 2026-11-19 | Tab «Grunddaten» heisst neu «Personen» (interner Schlüssel bleibt `grunddaten`). Name, Planungstyp und Gemeinde(n) entfallen im Tab, sie werden nur noch beim Anlegen gesetzt (Abschnitte 2.1, 2.3, 2.5, 7). |
| 2026-11-19 | Nachführung ohne Abschluss: Antworten des Fachbereichs übernommen (kein Zurücksetzen, Änderungen für alle sichtbar, Hinweis «in Bearbeitung seit …» in Liste und Tab, parallele Bearbeitung ohne Sperre) (Abschnitte 4.4, 7, Offene Punkte Nr. 8). |
| 2026-11-16 | Übersichtskarte: fällige Nachführung mit oranger Fläche, Rand und «!»-Marker; überfälliger geplanter Start (Grunddaten) mit grauem «!»-Marker (Abschnitt 7). |
| 2026-11-16 | Offene Fragen zur nicht abgeschlossenen Nachführung festgehalten (Abschnitt 4.4, Offene Punkte Nr. 8). |
| 2026-11-16 | Nachführung: Massnahmenliste sortierbar; Klick auf Zeile scrollt zur Prüfkarte; Zähler «überfällig» an der Kachel zählt nur nicht beendete Massnahmen mit Fälligkeit vor heute (Abschnitt 4.3). |
| 2026-11-12 | Umbenennung: Massnahmenfeld «Weitere Bemerkungen» heisst «Bemerkungen / aktueller Stand» (Abschnitt 3.1). |
| 2026-11-12 | Neuer Massnahmenstatus «Verworfen» (Abschnitte 3.5, 4.5, 8). Importer: «Verworfen» setzt den Status statt zu löschen. |
| 2026-11-12 | Nachführung: Fälligkeit in der Vergangenheit macht eine Massnahme wieder «zu prüfen» (lückenlos). Dummydaten: Fälligkeiten nicht abgeschlossener Massnahmen liegen nach der letzten Nachführung (Abschnitt 4.3). |
| 2026-11-12 | Dummydaten: Alle Massnahmen haben ein Budget (alle Pflichtfelder gefüllt, wie das Massnahmenformular es verlangt). |
| 2026-11-12 | Datepicker: eigener deutscher Kalender statt des nativen Browser-Kalenders (Abschnitt 1). |
| 2026-11-12 | Nachführung: Massnahmen werden mit allen Feldern in einer Prüfkarte geprüft und ausdrücklich bestätigt. Fälligkeit in der Vergangenheit muss angepasst werden. Keine automatische Bestätigung mehr (Abschnitte 4.3, 4.4, 4.5). |
| 2026-11-12 | Umbenennung: «Zeitverlauf anzeigen» heisst «Verlauf anzeigen» (Abschnitt 4.3). |
| 2026-11-12 | Liste: Status-Spalte zeigt «n. Nachführung» im Schritt Nachführung (Abschnitt 7). |
| 2026-11-12 | Änderungsprotokoll deckt jetzt auch Massnahmenangaben (Termine, Budget, Beschreibung u. a.) ab. Dummydaten: Planungen mit 3 bzw. 4 erledigten Nachführungen (Abschnitt 4.3). |
| 2026-11-12 | Energieplanung nur löschbar, solange die EPA Beratung nicht gestartet ist (Abschnitt 2.5). |
| 2026-11-12 | Kontakt löschen: Zugriff in der Zugriffsverwaltung ist kein Löschgrund mehr, er wird mit entfernt (Abschnitt 5). |
| 2026-11-12 | Kontakte löschen nur, wenn nirgends eingetragen oder aktiv; sonst Hinweis mit Links zu den Verwendungen (Abschnitt 5). |
| 2026-11-12 | Titel im Singular «Meine Energieplanung», wenn nur eine Energieplanung sichtbar ist (Abschnitt 7). |
| 2026-11-12 | Titel der Planungsübersicht: «Meine Energieplanungen» für alle ausser Admin (Abschnitt 7). |
| 2026-11-12 | Importer: «überschreiben» heisst «aktualisieren»; in der Zuordnungsliste stehen abgeschlossene und verworfene Massnahmen am Ende und sind markiert (Abschnitt 4.5). |
| 2026-11-12 | «Bisherige Nachführungen»: vollständiges Änderungsprotokoll pro Nachführung inkl. laufendem Stand (Abschnitt 4.3). |
| 2026-11-12 | «Bisherige Nachführungen» in den Verlauf verschoben (Abschnitt 4.3). |
| 2026-11-12 | Früherer Stand (durchgestrichener Text) bei geänderten Personen/Zielen nur noch auf Klick sichtbar (Abschnitt 4.4). |
| 2026-11-12 | «Seit der letzten Nachführung» in den zugeklappten Verlauf verschoben (Abschnitt 4.3). |
| 2026-11-12 | Aktive Nachführung im gleichen Layout wie «ruhend»: Statuszeile, Verlauf zugeklappt, drei Kacheln mit Bestätigungsstand, ein Bereich offen (Abschnitt 4.3). |
| 2026-11-12 | Nachführung (ruhend): Statuszeile, Verlauf zugeklappt, Kacheln statt langer Abschnitte; Regel «Im Tab Nachführung bleiben» bei Klick auf Massnahmen (Abschnitt 4.3). |
| 2026-11-12 | Nachführung: schreibgeschützte Übersicht der Daten auch in der Phase «ruhend»/«keine» (Abschnitt 4.3). |
| 2026-11-12 | Übersicht: Hover Tabelle hebt nur die Gemeindegrenze hervor, Hover Karte hebt die Tabellenzeile hervor (Abschnitt 7). |
| 2026-11-12 | Massnahmen: Hover-Hervorhebung zwischen Liste und Karte, ohne Zoom (Abschnitt 3.7a). |
| 2026-11-12 | Liste: Status-Spalte zeigt nur den Prozessschritt, ohne Zusatztext (Abschnitt 7). |
| 2026-11-12 | Tab Nachführung vor Abschluss der Beratung: Link zum aktuellen Prozessschritt (Abschnitt 4.3). |
| 2026-11-12 | Kontakte: beim Erfassen aus der Auswahl werden gleich die Rollen gesetzt (Abschnitt 5). |
| 2026-11-12 | Kontakte: Admin kann in den Personen-Auswahlfeldern direkt eine neue Person erfassen (Abschnitt 5). |
| 2026-11-12 | Zeitleiste: Verzug rot markiert, Beschriftung «Frist <Datum>», Aufklapp-Pfeil grösser ohne Text, Meilenstein-Punkte mit mehr Abstand (Abschnitt 4.2a). |
| 2026-11-12 | Zeitleiste: Infos per Hover, Datenliste standardmässig zugeklappt (Abschnitt 4.2a). |
| 2026-11-12 | Tab «Kontrolle» (nur Admin) als Schritt 4.1 zwischen Gesuch und Nachführung (Abschnitt 2.6). |
| 2026-11-12 | Nachführung: «Angaben» heisst «Verantwortliche Personen», «Verantwortliche Person der Gemeinde» heisst «Kontakt Gemeinde», neuer Wert «Aktuell keine externe Begleitung» bei Berater/in Energieplanung (Abschnitt 4.4). |
| 2026-11-12 | Zeitleiste: Titel «Erste/Nächste Nachführung», Punkte bei engen Abständen entzerrt (Abschnitt 4.2a). |
| 2026-11-12 | Zeitleiste: Fälligkeit und Durchführungsdatum früherer Nachführungen dargestellt (Abschnitt 4.2a). |
| 2026-11-12 | Zeitleiste der Nachführung: Meilensteine (EPA Beratung abgeschlossen, Beratung abgeschlossen) und Fälligkeit der ersten Nachführung ergänzt (Abschnitt 4.2a). |
| 2026-11-12 | Zugriffsverwaltung: Spalten sortierbar, Standardsortierung Person A–Z (Abschnitt 6). |
| 2026-11-12 | Rollen: Mehrfachrollen pro Person (Rechte werden vereinigt), «Energieberater» heisst «Energieberater/in», «Kein Zugriff» = keine Rolle (Abschnitt 6). |
| 2026-11-12 | Erstfassung, enthält: Massnahmenformular (Pflichtfelder, Datepicker, Fälligkeit nach Start, Budget nur ganze Zahlen, Umsetzungszeitraum berechnet), Nachführungsfrist (4 Jahre ab letzter Nachführung, bei Verspätung ab ursprünglicher Frist), Importer-Option «Verworfen». |
