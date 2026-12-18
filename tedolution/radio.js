import { voices } from './voice-index.js';
export const lines = {
  found: ['Lara|Ein Depot. Das Siegel ist noch unversehrt.', 'Martin|Ich halte euch den Rücken frei.'],
  recovered: ['Diana|Die Leitung steht. Ich sehe die Markierungen wieder.', 'Ted|Dann führ uns durch.'],
  flanked: ['Martin|Sie kommen über beide Seiten!', 'Lara|Ich nehme die rechte. Dreh dich nicht um.'],
  rally: ['Diana|Ted, siehst du mich?', 'Ted|Ich sehe dich. Bleib bei meiner Schulter.'],
  brokenWall: ['Martin|Die Deckung bricht weg!', 'Diana|Ich wechsle die Seite.'],
  roof: ['Lara|Oben im Seitengang liegt noch Ausrüstung.'],
  landing: [
    'Lara|Aurelis ruft die Flotte. Hört uns da oben noch jemand?',
    'Martin|Flak auf neun Uhr. Wir verlieren den zweiten Transporter.',
    'Ted|Wir übernehmen die Geschütze von unten. Alle an die Rampe.',
    'Diana|Noch vier Sekunden. Köpfe runter.',
  ],
  beacon: [
    'Lara|Der Rauch ist zu dicht für eine Sichtlandung.',
    'Ted|Leitfeuer setzen. Gebt den Piloten eine Schneise.',
  ],
  rescue: ['Martin|Ein Lazarettzug sitzt hinter den Wracks fest.', 'Diana|Ich mache die Strasse frei.'],
  evac: [
    'Lara|Zwei Fähren im Anflug. Wir müssen die Markierung halten.',
    'Ted|Keiner geht vor den Verwundeten an Bord.',
  ],
  evacHalf: ['Martin|Die erste Fähre ist voll. Die zweite setzt auf.'],
  door: ['Diana|Der letzte Verwundete ist draussen.', 'Ted|Durch das Schott. Die Garnison wartet.'],
  stepsHalf: ['Martin|Die Tragen sind durch. Es fehlen noch die Sanitäter.'],
  iron: [
    'Martin|Das sind Maschinen der Eisenhorde. Sie schiessen auf die Brut.',
    'Lara|Sie haben unsere eigenen Verkehrspanzer zerlegt.',
    'Ted|Lasst sie kämpfen. Wir gehen am Rand entlang.',
  ],
  barricade: [
    'Diana|Die Sperre liegt auf der alten Gasleitung.',
    'Ted|Fernzünder scharf. Zurück hinter die Pfeiler.',
  ],
  convoy: [
    'Lara|Drei schwere Signaturen. Die letzte bewegt sich auf sechs Beinen.',
    'Martin|Ihre Mechaniker schweissen sogar unter Beschuss.',
    'Ted|Nehmt die Werkzeuge zuerst raus.',
  ],
  gromm: [
    'Lara|Gromm. Der Eisenfürst hat die Brückenfreigabe.',
    'Martin|Sein linker Antrieb läuft heiss. Nach dem Sturm auf die Leitungen!',
  ],
  phase24_2: [
    'Diana|Aussenhaut gerissen. Ich sehe den Kern.',
    'Ted|Konzentriertes Feuer auf die offenen Module.',
  ],
  grommDead: [
    'Martin|Ich habe den Brückenschlüssel. Er war angeschweisst.',
    'Ted|Dann bringen wir ihn zum Schloss.',
  ],
  bridge: [
    'Lara|Bewegung auf der Brücke. Mehrere hundert Kontakte.',
    'Martin|Wie viele hat die Aufklärung gemeldet?',
    'Diana|Zwölf.',
    'Ted|Dann sind wenigstens alle gekommen.',
  ],
  anchor: [
    'Martin|Die Tragseile verlieren Spannung.',
    'Lara|Magnetanker links. Er hält noch einen Lastwechsel.',
  ],
  swarm: ['Diana|Sie kommen über beide Brüstungen.', 'Ted|Martin an die Mitte. Lara, hol sie aus der Luft.'],
  swarmHalf: ['Lara|Die unteren Gleise sind weg. Etwas bewegt sich im Rauch.', 'Martin|Das ist kein Zug.'],
  vorax: [
    'Lara|Vorax. Die Belagerungsbrut hat uns eingeholt.',
    'Diana|Ihre Bauchplatten öffnen sich nach jedem Stoss.',
  ],
  phase25_2: ['Martin|Neue Brut unter der Brücke!', 'Ted|Haltet die Flanken frei. Ich nehme den Kopf.'],
  voraxDead: [
    'Martin|Kommandant, unsere Rückzugslinie ist zusammengebrochen.',
    'Ted|Wir hatten keine Rückzugslinie.',
  ],
  ash: [
    'Lara|Ordensfrequenz im Dom. Aber das Signal läuft rückwärts.',
    'Ted|Die Aschenlegion. Bleibt aus den freien Sichtachsen.',
    'Diana|Ich höre ihre Gebete sogar bei abgeschaltetem Funk.',
  ],
  power1: [
    'Martin|Die Zuleitung ist trocken. Zuerst muss das Kühlmittel rein.',
    'Ted|Verteiler West. Öffnet die Schieber.',
  ],
  coil: [
    'Lara|Die Spule baut ein Feld auf. Die Legion ortet uns.',
    'Diana|Umso besser. Dann wissen wir, wo sie hinwollen.',
  ],
  coilHalf: ['Martin|Kühlung stabil. Die Spule ist halb geladen.'],
  power2: [
    'Martin|Das Schwungrad läuft. Zündkreis im Osten freigegeben.',
    'Ted|Schaltet die zweite Leitung zu.',
  ],
  resonance: [
    'Lara|Die Priester koppeln ihre Schutzfelder an unser Netz.',
    'Ted|Trennt den Chor. Einer nach dem anderen.',
  ],
  power3: [
    'Diana|Der letzte Verteiler liegt hinter dem Wartungsschacht.',
    'Martin|Wenn wir den umlegen, brennt die ganze Stadt wieder hell.',
  ],
  powerOn: ['Lara|Alle drei Kreise synchron. Die Bastion meldet sich.', 'Ted|Öffnet die Drucktür.'],
  bastion: [
    'Martin|Eigene Infanterie am Wall. Links die Horde, rechts die Legion.',
    'Diana|Und dazwischen die Brut.',
    'Ted|Wir brauchen nur die Plattform. Haltet sie zusammen.',
  ],
  link: [
    'Lara|Das Visier der Orbitalkanonen hängt am lokalen Relais.',
    'Ted|Gebt mir die manuelle Kopplung.',
  ],
  sync: [
    'Ted|Martin, Westflanke. Diana, vor den Wall. Lara, halte das Dach frei.',
    'Martin|Bestätigt. Das Relais hat Deckung.',
  ],
  syncHalf: ['Lara|Der Leitstrahl steht. Die Flotte beginnt zu drehen.', 'Diana|Noch ein Anflug von Osten.'],
  outage: [
    'Martin|Treffer im Verteilerkasten. Die Sicherung ist durch.',
    'Ted|Wir speisen direkt vom Panzerbus ein.',
  ],
  last: ['Lara|Ein letzter Abgleich bis zur Freigabe.', 'Ted|Alles auf die innere Linie zurücknehmen.'],
  lastHalf: ['Martin|Wir verlieren die äussere Mauer.', 'Diana|Die innere steht noch.'],
  elevator: [
    'Lara|Kontrollzentrum entsiegelt. Der Lastenaufzug fährt wieder.',
    'Ted|Trupp Sieben, aufwärts.',
  ],
  reactor: [
    'Lara|Die Temperatur steigt. Jemand hat alle Sicherheitskreise entfernt.',
    'Diana|Wie viel Zeit bleibt uns?',
    'Ted|Genug. Vorwärts.',
  ],
  seal1: [
    'Martin|Die erste Klammer hält den Ring mechanisch fest.',
    'Ted|Notentriegelung auf mein Zeichen. Jetzt.',
  ],
  order: [
    'Diana|Das ist die Leibgarde des Regenten.',
    'Ted|Sie kennt unsere Doktrin. Wechselt beim Angriff die Seiten.',
  ],
  seal2: [
    'Lara|Zweite Klammer rechts. Der Kern hat bereits Druck.',
    'Martin|Danach steht nichts mehr zwischen uns und dem Regenten.',
  ],
  malachor: [
    'Lara|Malachor hält den Feuerbefehl in einer Endlosschleife.',
    'Ted|Regent. Gebt das Netz frei.',
    'Malachor|Der Himmel gehört längst der Asche.',
  ],
  phase26_2: [
    'Diana|Die Hülle bricht. Er ruft Verstärkung!',
    'Lara|Er springt zwischen den Spulen. Achtet auf das Licht.',
  ],
  phase26_3: ['Martin|Sein Kern überlädt!', 'Ted|Raus aus dem Feld. Wenn es fällt, schlagen wir zu.'],
  generator: [
    'Lara|Die Kanonen antworten. Es fehlt noch die Autorisierung.',
    'Ted|General Ted. Ich übernehme den Feuerkreis.',
  ],
  victory: [
    'Ted|Alle Batterien. Feuer.',
    'Lara|Die Schiffe drehen ab. Der Korridor ist offen.',
    'Martin|Aurelis, hört ihr uns?',
    'Garnison|Laut und klar, General. Hier unten wird es hell.',
  ],
  horde: ['Lara|Neue Signaturen an der Peripherie.', 'Ted|Positionen halten. Niemand bleibt allein.'],
  broken: ['Martin|Deine letzte Platte ist durch, General. Zu mir!'],
  critical: ['Lara|Vitalwerte kritisch. Medikit, jetzt!'],
  ammo: ['Diana|Fast trocken. Wechsel auf die Pistole.'],
  mark: ['Lara|Schwere Einheit markiert. Freie Schussbahn.'],
  revive: ['Ted|Wieder auf die Beine. Wir ziehen gemeinsam weiter.'],
  martinDown: ['Lara|Martin liegt. Das Deckungsfeuer fällt aus!'],
  dianaDown: ['Martin|Diana ist gefallen! Ich sichere ihre Position.'],
  laraDown: ['Diana|Lara antwortet nicht. Wir müssen zu ihr.'],
  checkpoint: ['Lara|Letzte gesicherte Koordinaten übernommen.'],
  parry: ['Diana|Seine Deckung ist offen!'],
  evade: ['Lara|Er muss neu ansetzen. Jetzt!'],
  finisher: ['Martin|Deine Platten sind wieder im Netz.'],
  pulse: ['Ted|Schutzfeld steht. An mir sammeln.'],
  church: [
    'Lara|Die Vorhut ist am Portal eingeschlossen.',
    'Ted|Wir holen sie raus. Martin, die linke Flanke.',
  ],
  west: ['Diana|Die Brut kommt aus dem Westschacht.', 'Ted|Ich schliesse die Schleuse. Deckt mich.'],
  steps: ['Martin|Die Sanitäter sind noch auf der Treppe.', 'Ted|Wir halten, bis der letzte Mann durch ist.'],
  portal: ['Lara|Die Bestie hat den Torbogen durchbrochen.', 'Diana|An die Gelenke. Ich binde die Kleinen.'],
  supply: [
    'Martin|Die Waffenstation hat noch Strom.',
    'Ted|Munition fassen. In zwei Minuten rücken wir aus.',
  ],
  avenue: ['Lara|Auf der Avenue nimmt jemand den Schwarm unter Feuer.'],
};
export function radio(node, sound) {
  const queue = [],
    heard = new Set();
  let life = 0;
  return {
    say(id, force = false) {
      if (!lines[id] || heard.has(id)) return;
      if (force) {
        queue.length = 0;
        life = 0;
      }
      if (!force && queue.length > 2) return;
      heard.add(id);
      queue.push(...lines[id]);
    },
    clear() {
      sound.stopVoice();
      queue.length = 0;
      life = 0;
      node.textContent = '';
      heard.clear();
    },
    tick(dt, on) {
      life -= dt;
      if (life <= 0) {
        node.textContent = '';
        if (queue.length) {
          const line = queue.shift(),
            [speaker, text] = line.split('|');
          life = Math.max(2.32, text.length * 0.044 + 0.79, (voices[line]?.[2] || 0) + 0.28);
          sound.speak(line, voices[line]);
          const b = document.createElement('b');
          b.textContent = speaker;
          node.append(b, text);
          sound.event({ type: 'radio' });
        }
      }
      node.hidden = !on;
      return life > 0;
    },
  };
}
