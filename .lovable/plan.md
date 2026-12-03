# Phase 0 – Fundament für die größere Welt

## Ziel
Die bestehende Welt bekommt eine gemeinsame Geländeauskunft und ein zentrales Völker-Verzeichnis. Karte, Aussehen, Bewegung und Spielstände bleiben unverändert. Meer, Inseln und neue Bewohner kommen erst in späteren Phasen.

## Bereits erledigt
- Das gelieferte Yamar-Erbe steht im Wenja-Notizbuch, inklusive Abstammungsfakt.
- Beim Betreten Oshkoras wird das Volk ohne Gespräch auf „Gesehen“ freigeschaltet; das bleibt nach Neuladen erhalten.
- Beide Änderungen im laufenden Spiel geprüft; 553 Tests bestehen.

## Umsetzung in drei kleinen Schritten

### 1. Bestehende Welt absichern
- Referenzpunkte für Lager, alle Dörfer, Biomgrenzen, Flussfurten, Bergbäche, Aruun-Seeränder und tiefe Seekerne erfassen.
- Bisherige Höhen, Trinkbereiche und Kollisionsgrenzen vergleichen. Sichtbar gezeichnetes Wasser und tatsächlich blockierende Flächen getrennt berücksichtigen.
- Bestehende Dorfnummern, Personen-IDs und Spielstände unverändert übernehmen.

### 2. Gemeinsame Geländeauskunft
- Eine engine-freie `terrainAt(x, y)`-Fassade liefert vorhandenes Biom, Höhenstufe, Wasserart und Gelände-Begehbarkeit.
- Sie nutzt zunächst die bestehenden Weltregeln statt einer neuen Kartengenerierung. Bäche bleiben durchquerbar, bestehende Furten und Seeränder bleiben offen.
- Gelände-Begehbarkeit ersetzt nicht Hindernisse wie Bäume, Hütten, Zäune oder Spielerbauten; deren Kollisionen bleiben separat.
- Temperatur, Wetter, Tageszeit und dynamischer Schatten bleiben in ihren bestehenden Systemen. Die Geländeauskunft liefert nur die statischen Grundlagen.
- Anschließend ausgewählte Verbraucher schrittweise umstellen und jeweils mit der bisherigen Auskunft vergleichen; kein großer Umbau von `world.ts`.

### 3. Zentrales Völker-Verzeichnis
- Die fünf vorhandenen Völker mit stabiler ID, Anzeigename, Notizbuch-Zuordnung und ihren bestehenden Heimat-/Dorfzuordnungen erfassen.
- Völker und Biome nicht gleichsetzen: Wenja haben zwei historische Biomschlüssel, Oshkora gehört zum Trockenland und Aruun zum östlichen Wald.
- Bestehende Zuordnungen etwa für Notizbuch und Dörfer daraus ableiten, ohne Figuren, Familien oder Speicherkennungen zu ändern.
- Aussehen und Vererbung bleiben in ihren Fachmodulen; keine neuen Standardmerkmale oder Geburtsregeln einführen.
- Velka und weitere geplante Völker bleiben vorerst im Ausbauplan, nicht als aktive Registereinträge, Notizbuch-Reiter oder Bewohner.

## Technische Grenzen
- `terrain.ts` enthält bereits Drachen-Terrassen, Höhen und Pässe. Diese Regeln bleiben dort; die neue Fassade kommt in ein separates Modul, etwa `world-terrain.ts`.
- Die Fassade hängt von bestehenden Geografie-Modulen ab, nicht umgekehrt; keine zyklischen Importe.
- `tribe-registry.ts` bleibt browser- und engine-unabhängig. Lore-Texte bleiben in `lore.ts`, Figuren und Haushalte in ihren vorhandenen Modulen.
- Keine riesigen Geländeraster vorab erzeugen; vorhandene mathematische Abfragen weiterverwenden.
- Keine Save-Version ändern, kein neues Speicherformat und keine Koordinatenverschiebung.

## Abnahme
- Alle vorhandenen Tests plus konkrete Vergleichstests für Gelände- und Dorfzuordnungen bestehen.
- Einen alten Spielstand laden und Lager, Oshkora, Aruun-Wasser und Drachenpässe im Spiel prüfen.
- Hoch- und Querformat auf Mobilgeräten prüfen; keine zusätzliche flächige Kartentextur und kein verändertes Ladeverhalten.

## Bewusst später
Meer und Schwimmen, neue Gebirgsbarrieren, Inseln, neue Völker, Boote, Speicherformat-Migration und eine umfassende Aufteilung von `world.ts` gehören nicht zu Phase 0. Velka-Standort und Megalith-Insel müssen erst vor ihrem tatsächlichen Ausbau entschieden werden.