# Probeaufgabe: Zählerstand-Widget

Willkommen und danke für dein Interesse!

In dieser Aufgabe entwickelst du ein kleines, bestehendes Feature weiter: ein **Vue-Widget**, mit dem
Kund\*innen ihren Zählerstand melden können, und die **FirstSpirit-Absatzvorlage**, über die die
Redaktion das Widget in Seiten einbaut.

Der Code in diesem Repository ist **bewusst nicht in gutem Zustand**: Es gibt Fehler, Lint-Fehler
und Stellen, die man besser machen kann. Das Finden und Beheben gehört zur Aufgabe.

---

## Rahmen

- **Zeit:** Plane etwa **4 Stunden** ein und bleib dabei. Du musst nicht alles schaffen –
  **wie du priorisierst**, ist Teil der Aufgabe. Schreib im README auf, was du weggelassen hast und warum.
- **Umfang:** Bearbeite so viel, wie du kannst. Wenn am Ende nicht alles abgearbeitet ist, ist das kein Problem. Viel wichtiger und interessanter ist die Vorgehensweise.
- **Hilfsmittel:** Doku, Suchmaschinen und KI-Assistenten sind erlaubt. Gib im README kurz an,
  wofür du KI genutzt hast. In der Nachbesprechung solltest du jede Zeile erklären können.
- **Abgabe:** als Link zu einem Git-Repository oder als Zip **inklusive `.git`-Ordner**.
  Wir schauen uns auch deine Commits an – kleine, nachvollziehbare Commits sind gern gesehen.
- **Nachbesprechung:** ca. 45 Minuten. Du stellst deine Lösung vor.

## Voraussetzungen und Start

- Node.js **22** oder neuer
- Für Teil C: .NET 8+ (`dotnet` im `PATH`)

```bash
npm install
npm start            # startet Mock-API (3001), Backend-Proxy (3002) und Vite (5173)
```

Dann <http://localhost:5173> öffnen.

| Befehl                                                 | Zweck                                                  |
| ------------------------------------------------------ | ------------------------------------------------------ |
| `npm start`                                            | Mock-API und Dev-Server zusammen starten               |
| `npm run mock-api` / `npm run backend` / `npm run dev` | einzeln starten                                        |
| `npm run mock-api:reset`                               | Mock-Daten auf den Ausgangszustand zurücksetzen        |
| `npm test`                                             | Unit-Tests (Vitest)                                    |
| `npm run lint`                                         | ESLint                                                 |
| `npm run typecheck`                                    | TypeScript-Prüfung (vue-tsc)                           |
| `npm run check:xml`                                    | Prüft die XML-Dateien unter `cms/` auf Wohlgeformtheit |

## Was ist drin?

```
src/                    Vue-3-Widget (TypeScript)
mock-api/               Mock-REST-API (json-server) + openapi.yaml
cms/                    FirstSpirit-Absatzvorlage (Formular, Regeln, HTML-Ausgabe) + Anforderungen
backend/                .NET-8-Proxy für Teil C
.github/workflows/      CI für Lint, Typecheck, Tests und XML-Prüfung
index.html              simuliert eine vom CMS erzeugte Seite mit zwei Widget-Absätzen
```

Die Endpunkte der API und ihr (teils absichtlich unfreundliches) Verhalten sind in
[`mock-api/openapi.yaml`](mock-api/openapi.yaml) beschrieben.

---

## Die Aufgaben

### Teil A – Vue-Widget überarbeiten

Nutzer*innen und Tester*innen haben unter anderem Folgendes gemeldet:

- „Wenn ich einen anderen Zähler auswähle, ändert sich nichts.“
- „Als letzter Stand wird ein alter Wert angezeigt.“
- „Ich habe `11900,5` eingegeben, es kam ‚Danke!‘ – aber gespeichert wurde nichts.“
- „Beim Stromzähler steht m³.“
- „Manchmal passiert einfach gar nichts, und ich weiß nicht, ob es lädt oder kaputt ist.“
- „Auf der Seite mit zwei Widgets funktioniert nur eins.“

1. **Behebe die gemeldeten Fehler.** Du findest bestimmt noch weitere – nimm mit, was dir sinnvoll erscheint.
2. **Nutzerführung:** Lade-, Fehler- und Erfolgszustände im Widget statt `alert()`, verständliche
   Fehlermeldungen, bedienbar per Tastatur, Formularfelder mit Beschriftung.
3. **Validierung:** Der neue Stand darf nicht kleiner als der letzte Stand sein. Deutsche Eingaben mit
   Komma sollen funktionieren. Lagere die Validierung so aus, dass sie ohne Komponente testbar ist.
4. **Code-Qualität:** Typen statt `any`, `npm run lint` und `npm run typecheck` ohne Fehler,
   eine Struktur, die du im Team gern weiterentwickeln würdest.

### Teil B – FirstSpirit-Absatzvorlage erweitern

Die Anforderungen der Redaktion und das Zielbild für das HTML stehen in
[`cms/README.md`](cms/README.md).

1. **Formular** (`form.xml`): Erweitere das Formular um alle geforderten Felder und bring die
   vorhandenen Felder in Ordnung (Namen, Beschriftungen für die Redaktion).
2. **Regeln** (`rules.xml`): Die Überschrift ist ein Pflichtfeld.
3. **Ausgabe** (`output_html.fs`): Erzeuge das Markup aus dem Zielbild mit der FirstSpirit-Vorlagensyntax.
   Nicht gepflegte Felder sollen nicht als leere Elemente ausgegeben werden.
4. Setze die Anforderungen aus der Tabelle in `cms/README.md` in Regeln bzw. Formular um
   (Pflichtfelder, Längen).
5. Sorg dafür, dass die Ausgabe auch bei **mehreren Absätzen** auf einer Seite und bei Sonderzeichen
   in Redaktionstexten (z. B. `"` in der Erfolgsmeldung) korrektes HTML ergibt.

### Teil A+B – Widget an die CMS-Konfiguration anbinden

Das Widget soll seine Konfiguration aus den `data-*`-Attributen lesen (Energieart, Verlauf anzeigen,
Erfolgsmeldung) und mit mehreren Instanzen auf einer Seite funktionieren. Pass `index.html` so an,
dass sie die Ausgabe **deiner** neuen Absatzvorlage simuliert. Nimm am besten zwei unterschiedlich
konfigurierte Absätze.

### Teil C – Backend-Proxy

Siehe [`backend/README.md`](backend/README.md). C#/.NET oder Java, eine Minimalversion reicht.

### Teil D – Continuous Integration

Leg unter `.github/workflows/` eine GitHub-Actions-Pipeline an, die bei jedem Push und Pull Request
Lint, Typecheck, Tests und `check:xml` ausführt. Wenn du Teil C gemacht hast: gern auch Build und
Tests des Backends.

### Teil E – Dokumentation

Ergänze am Ende dieser Datei einen Abschnitt **„Meine Lösung“** mit:

- Was hast du geändert und warum? (Stichpunkte reichen)
- Welche Annahmen hast du getroffen?
- Was hast du bewusst weggelassen, und was würdest du mit mehr Zeit als Nächstes tun?
- Wofür hast du KI-Werkzeuge genutzt?
- Wie würdest du Widget-Skript, CMS und Backend in Produktion zusammenbringen
  (Auslieferung, Caching, Fehlerfälle, Sicherheit)? Eine halbe Seite reicht.

---

Bei Fragen melde dich gern bei uns. Unklarheiten darfst du aber auch selbst entscheiden und im README
begründen. Viel Spaß!

## Meine Lösung

- **Struktur und Lesbarkeit:** Die Templates wurden für eine bessere Übersicht in kleinere Dateien aufgeteilt. Die Vue-/TypeScript-Logik liegt in `.vue`, das HTML-Template in `.html` und die Styles in `.css`. Die Preview ist unter `src/preview/` gebündelt. Components, Services und Utilities haben jeweils eigene Ordner. Die zugehörigen Tests liegen in `__test__`-Ordnern. Diese Aufteilung macht Verantwortlichkeiten schneller auffindbar und erleichtert die Weiterentwicklung.
- **Widget:** Zähler und Zählerstände werden pro Instanz geladen. Beim Wechsel des Zählers werden die Daten neu geladen und verspätete Antworten ignoriert. Stände werden nach Datum sortiert und die Einheit wird vom ausgewählten Zähler übernommen. Lade-, Fehler- und Erfolgszustände, Retry-Möglichkeiten, Labels und Tastaturbedienung ersetzen unklare oder blockierende Alerts. Die Validierung verarbeitet deutsche Dezimalkommas und Tausenderpunkte. Nur erfolgreiche POST-Anfragen aktualisieren die Anzeige. Diese Änderungen verbessern die Nutzerführung und verhindern veraltete oder fälschlich erfolgreiche Zustände.
- **Design:** Die Oberfläche wurde an die Designvorlage der [GASAG-Kontaktseite „Zählerstand melden“](https://www.gasag.de/formulare/kontakt/zaehlerstand-melden) angelehnt. Farben, Abstände, Überschriften, Formularelemente und der Senden-Button orientieren sich am Vorbild. Ziel der Anpassung war eine bessere Wiedererkennbarkeit und eine konsistente Nutzererfahrung mit dem bestehenden GASAG-Formulardesign.
- **Services und Utilities:** Die API-Logik wurde in Meter- und Reading-Services aufgeteilt. Jeder Request enthält seinen eigenen `fetch`-, Fehler- und JSON-Code. Formatierung, Validierung und Ergebnis-Interfaces sind als separat testbare Utilities organisiert. `createReading` wurde passend zur fachlichen Aktion in `sendReading` umbenannt. Dadurch sind die Funktionsnamen eindeutiger und die einzelnen Verantwortlichkeiten kleiner.
- **CMS:** Die Absatzvorlage verwendet fünf `st_*`-Felder mit Pflichtangaben und Längenbegrenzungen. Nicht gepflegte optionale Inhalte werden nicht ausgegeben. Redaktionstexte werden über `convertEntities="QUOTE"` für HTML und Attribute konvertiert. Die Konvertierungsregel des HTML-Vorlagensatzes muss dafür entsprechend eingerichtet sein. Jede Absatzinstanz liefert eigene `data-*`-Attribute und bindet weder doppelte IDs noch mehrfach benötigte Skripte ein. `outputHtml.spec.ts` prüft zwei Beispielabsätze auf unabhängige Konfiguration, ausgelassene Felder und Escaping. Die Tests simulieren die Vorlagenausgabe, ersetzen aber keine Prüfung auf einem echten FirstSpirit-Server.
- **Backend:** Der .NET-8-Proxy leitet lesende Anfragen und validierte Meldungen an die Mock-API weiter. Er prüft die Zählerexistenz, den Wertebereich und den neuesten Stand. Fehler der Mock-API werden in definierte JSON-Fehler übersetzt. Der Proxy ist durch automatisierte Integrationstests abgedeckt. Vite leitet `/api` an den Proxy statt direkt an die Mock-API. Dadurch bleiben Validierung und Zugang zur API an einer zentralen Stelle.
- **CI:** GitHub Actions führt bei Pushes und Pull Requests Linting, Typecheck, Frontend- und Backend-Tests, Coverage, den Frontend-Build, die XML-Wohlgeformtheitsprüfung sowie den Backend-Build aus. Lokal können dieselben Schritte mit `npm run lint`, `npm run typecheck`, `npm test`, `npm run test:coverage`, `npm run test:backend`, `npm run build` und `npm run check:xml` ausgeführt werden. So werden Fehler möglichst früh vor einer Abgabe erkannt.

**Annahmen:**

- Zählerstände sind nicht negativ und höchstens 999.999.999.
- Gleiche Zählerstände sind erlaubt.
- Ein optionaler Verlauf ist ohne aktivierte Option ausgeblendet.
- Ein leerer CMS-Erfolgstext verwendet die Standardmeldung des Widgets.
- Der Einleitungstext wird bewusst unformatiert ausgegeben. Zeilenumbrüche und einfache Formatierungen erfordern eine abgestimmte FirstSpirit-DOM-Konfiguration.

**Bewusst weggelassen / als Nächstes:**

- End-to-End-Tests wurden aus Zeitgründen nicht ergänzt.
- Die FirstSpirit-Vorlage wurde nicht auf einem echten Server samt Konvertierungsregel geprüft. Die vorhandenen Tests simulieren die relevanten Ausgaberegeln.
- Der Proxy ist weiterhin ein Minimalbeispiel ohne Authentifizierung, Autorisierung und atomare Schreiboperationen. Diese Punkte sind für einen produktiven Einsatz erforderlich.

**KI-Nutzung:**

- KI-Werkzeuge wurden zur Analyse der Fehler, zur Recherche der FirstSpirit-Syntax sowie bei der Implementierung, Test-Erstellung und Dokumentation eingesetzt. Der Backend-Proxy wurde lokal gebaut und per HTTP gegen die Mock-API geprüft.

**Produktion:**

- Vite erzeugt versionierte JS-/CSS-Assets. Diese werden einmal pro CMS-Seite von einem Asset-Host mit passender Cache-Strategie und Content-Security-Policy eingebunden.
- Die FirstSpirit-Absätze liefern escaped Markup und `data-*`-Konfiguration. Jede Widget-Instanz wird unabhängig eingebunden.
- Statische Assets dürfen lange gecacht werden. Persönliche Zählerdaten und POST-Antworten dürfen dagegen nicht aus dem Cache bedient werden.
- `/api` wird am gleichen Origin über einen authentifizierten Backend-Proxy geroutet. Zugangsdaten verbleiben serverseitig und Berechtigungen werden für jeden Zähler geprüft.
- Der Proxy erzwingt Wertebereich und Plausibilität gegen den aktuellen Stand. Er gibt definierte 4xx- und 5xx-Fehler ohne interne Details weiter.
- Für parallele Meldungen sind zusätzlich eine atomare Prüfung und Speicherung im produktiven Backend erforderlich.
- Timeouts und vorübergehende 503-Fehler werden verständlich angezeigt. Eine erfolgreiche Meldung wird nicht fälschlich angezeigt und POST-Anfragen werden nicht automatisch wiederholt.
