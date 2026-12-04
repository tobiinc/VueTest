# Backend-Proxy (Teil C)

.NET-8-Minimal-API auf `http://localhost:3002`. Das Widget verwendet `/api` über den Vite-Proxy; die Mock-API läuft auf Port 3001. Zum Starten im Projektverzeichnis `npm start` ausführen (Node.js 22+ und .NET SDK 8+ mit `dotnet` im `PATH`). Einzelstart: `npm run mock-api`, `npm run backend`, `npm run dev` in getrennten Terminals. Unter Homebrew ist `dotnet@8` keg-only; bei Bedarf `/opt/homebrew/opt/dotnet@8/bin` zum `PATH` hinzufügen.

`GET /api/meters` (optional `?energyType=gas|strom`) und `GET /api/meters/{id}/readings` werden weitergeleitet. `POST /api/meters/{id}/readings` erwartet JSON `{ "value": 11900.5 }`; gültig sind endliche Zahlen von 0 bis 999.999.999, nicht kleiner als der letzte Stand nach Datum. Der Proxy prüft vor dem Weiterleiten die Zählerexistenz. 400, 404 und 503 werden als JSON mit `error`, `message` und ggf. `field` ausgegeben. `MockApiUrl` kann über Konfiguration auf einen anderen Upstream zeigen.

Lokale Prüfung: `dotnet build backend/ZaehlerstandProxy.csproj`, dann Mock-API und Proxy starten und z. B. `curl 'http://localhost:3002/api/meters?energyType=strom'`, `curl 'http://localhost:3002/api/meters/3/readings'` (503), `curl -H 'Content-Type: application/json' -d '{"value":1}' 'http://localhost:3002/api/meters/1/readings'` (400) und mit `11900.5` (201) testen. Ein erfolgreicher POST verändert `mock-api/db.json`; vor weiteren Tests mit `npm run mock-api:reset` zurücksetzen und den dabei gestarteten Mock-Server wieder beenden.

Der Proxy ist ein Minimalbeispiel ohne Authentifizierung, Autorisierung oder atomare Sperre gegen konkurrierende Meldungen; diese müssen vor Produktion ergänzt werden.
