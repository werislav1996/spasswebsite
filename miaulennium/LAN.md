# Unreal Tedament · LAN deaktiviert

Das Spiel läuft als Einzelspieler mit Bots. Öffne die [Spielseite](index.html) oder die [Offline-Datei](MIAULENNIUM.html). Die [Anleitung](README.md) beschreibt, wie du die Bot-Stärke änderst.

Der Browser lädt `network.js` nicht mehr. Die Startdatei und der Offline-Download enthalten weder eine Lobby noch einen Netzwerkclient. Auch der direkte Aufruf von `server.cjs` startet keinen Dienst. Die bisherigen Dateien bleiben zum Nachschlagen erhalten. Für LAN sind keine weiteren Arbeiten vorgesehen.

<details>
<summary>Historischer Stand vor der Abschaltung · Anweisungen und Tests gelten für die damalige Version</summary>

## Start

1. Für einen Test auf einem Rechner öffnest du ein Terminal im Stammverzeichnis von `spasswebsite` und startest den Dienst.

   ```powershell
   node miaulennium/server.cjs
   ```

   Öffne anschliessend [das Spiel auf diesem PC](http://127.0.0.1:8799/miaulennium/). Zwei getrennte Browserprofile können gegeneinander spielen.

2. Für mehrere Geräte beendest du den lokalen Test mit **Strg+C**. Binde den Dienst gezielt an die LAN-Adresse des Rechners. Ersetze die Beispieladresse durch die eigene Adresse.

   ```powershell
   node miaulennium/server.cjs --host=192.168.1.20 --port=8799
   ```

   Öffne auf den Geräten im gleichen Netz etwa `http://192.168.1.20:8799/miaulennium/`. Mit `--host=0.0.0.0` lauscht der Dienst auf allen IPv4-Schnittstellen. HTTP überträgt Raumcodes, Nachrichten und Sitzungsschlüssel im Klartext. Verwende den Dienst nur im vertrauten LAN und verzichte auf öffentliche Portfreigaben.

3. Wähle **Multiplayer → Privaten Raum erstellen** und teile den achtstelligen Raumcode mit den Mitspielenden. Diese wählen im selben Spiel **Multiplayer → Raum beitreten**. Das Häkchen **Als Zuschauer** reserviert einen Platz auf der Tribüne.

4. Jede Person wählt ihre Figur und für Teamspiele die Seite. Die Spielleitung bestimmt Modus, Arena, Teilnehmerzahl, Bot-Stärke und Wertungsregeln. Sind die Plätze verteilt, startet sie das Match. Bots füllen die restlichen Plätze. Nach dem Start können weitere Personen zuschauen.

5. Schreibe in der Lobby über **Funk**. Während der Partie öffnet **T** oder die Taste **Funk** den Chat. **Enter** sendet die Nachricht. Der Text erscheint bei den anderen kurz am Bildrand. Mit **Tab** siehst du die Spielerliste samt Ping. Im Netzwerk läuft die Runde auch dann weiter, wenn du das Menü öffnest.

6. Bei einem Verbindungsabbruch übernimmt ein Bot. Der Client versucht selbständig, sich wieder zu verbinden. Nach Neuladen im gleichen Tab geht das auch über **Multiplayer → Verbindung wiederherstellen**. Der Server reserviert den Platz für zwei Minuten. Wer den Raum über das Menü verlässt, gibt ihn sofort frei. Am Ende erstellt die Spielleitung bei Bedarf einen neuen Raum. **Strg+C** beendet den Dienst zusammen mit allen laufenden Partien.

## Technik und Grenzen

- [server.cjs](server.cjs) liefert die Spieldateien über eine Pfadliste. Die LAN-Lobby ist nur über diesen Server aktiv. Die [Einzeldatei](MIAULENNIUM.html) für unterwegs enthält das Offline-Spiel und die Startanleitung.
- Jede Runde verwendet [Game](game.js) mit den gleichen Klassen für Waffen, Treffer, Bewegung, Bot-KI und Wertung wie das Einzelspiel. Die Simulation läuft serverseitig in Schritten von 1/60 Sekunde. Der Client sendet Blickrichtung, Bewegungs- und Feuerbefehle sowie Waffenwahl. Die Platzzuordnung ergibt sich aus dem Sitzungsschlüssel. Der Server vergibt Lebenspunkte, Waffenbesitz, Dosen und Punkte.
- [network.js](network.js) empfängt über einen offenen HTTP-Antwortstrom bis zu 20 Zustände pro Sekunde. Andere Figuren und Projektile werden zwischen Zuständen interpoliert. Der eigene Client berechnet die Bewegung sofort und gleicht sie mit den bestätigten Befehlen ab. Die Trefferwertung verwendet den aktuellen Serverzustand. Es gibt keine rückwirkende Trefferkorrektur für hohe Netzwerklatenz.
- Pro Raum sind bis zu 16 Kämpfende und insgesamt 24 Verbindungen möglich. Bis zu acht Räume lassen sich erzeugen. Die Werte sind Softwaregrenzen. Eine Lastprüfung mit so vielen Geräten steht aus.
- Raumcodes, die letzten 24 Chatnachrichten und laufende Matches liegen im Arbeitsspeicher des Servers. Der Browser hält den Schlüssel für die Rückkehr in `sessionStorage`, sofern der Zugriff gestattet ist.

## Prüfung

Aus dem Repository-Stammverzeichnis aufrufbar.

```powershell
node --test tests/miaulennium-lan.cjs
python tests/miaulennium-lan-browser.py
```

- **Bestanden im automatisierten Umfang**. Der [Protokolltest](../tests/miaulennium-lan.cjs) hat auf Loopback eine Lobby, zwei Spielende, einen Zuschauer, Rechte der Spielleitung, Chat, Waffenbesitz, Schussauswertung, Übergabe an einen Bot, Wiederverbindung und Abmeldung geprüft. Die Figur erhielt eine reguläre Pistole und verlor beim Schuss eine Patrone. Mitgesendete Angaben für Gesundheit, Punkte und eine Waffe ausserhalb des Inventars änderten den Spielstand nicht.
- **Bestanden im automatisierten Umfang**. Der [Browserlauf](../tests/miaulennium-lan-browser.py) hat in zwei isolierten Chrome-159-Profilen mit Playwright bei 1280 × 720 Pixeln Raumbeitritt, Team, Figur, Karte, Lobbychat, Spielstart, Bestätigung der Eingaben, Chat in der Runde, Neuladen, Rückkehr und Übernahme durch einen Bot überprüft.
- **Nicht geprüft**. Zwei physische Rechner, WLAN-Ausfälle, nicht vertrauenswürdige Netze, Internet-Hosting, Serverbetrieb unter Last und echte Mobilgeräte. Die Tests starteten temporäre Dienste auf der lokalen Loopback-Adresse und beendeten sie wieder.

</details>
