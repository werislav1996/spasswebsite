'use strict';
(() => {
  const lines = {
    start: [
      'Ihr habt mein Nassfutter geklaut. Das war euer letzter Fehler.',
      'Ich wollte eigentlich nur frühstücken.',
      'Wer hat den Wecker auf Invasion gestellt?',
      'General Ted meldet sich widerwillig zum Dienst.',
      'Kein Kaffee. Keine Dose. Keine Gnade.',
      'Mein Mittagsschlaf war gerade an der besten Stelle.',
      'Martin, halte mir den Karton frei.',
      'Ich rieche eine internationale Futterkrise.',
    ],
    green: [
      'Wer hat die Gurken bewaffnet?',
      'Salat ist keine Beilage mehr.',
      'Ich hatte das ohne Grünzeug bestellt.',
      'Essig rein, Deckel drauf.',
      'Gewürzgurke ausser Dienst.',
      'Das kommt davon, wenn man Gemüse laufen lässt.',
      'Grün ist heute keine Tarnfarbe.',
      'Ich nenne das betreutes Einlegen.',
    ],
    burger: [
      'Zum Mitnehmen, bitte!',
      'Jetzt ist er wirklich durch.',
      'Martin, dein Essen haut ab!',
      'Die Pommes haben sich ergeben.',
      'Extra Käse. Weniger Beine.',
      'Das zählt als Lieferdienst.',
      'Einer mit allem. Besonders mit Einschusslöchern.',
      'Der hat seinen letzten Sesam gesehen.',
    ],
    kill: [
      'Das ist eine völlig angemessene Reaktion.',
      'Auf die Pfoten, fertig, weg.',
      'Reklamation bearbeitet.',
      'Das war meine gute Futterdose.',
      'Bitte hinten anstellen!',
      'Das Fell sitzt.',
      'Ich war gar nicht hier.',
      'Und jetzt alle ganz leise.',
      'Noch jemand ohne Rückfahrkarte?',
      'Den Fleck kriegt Martin raus.',
    ],
    heal: [
      'Meine neun Leben reichen locker.',
      'Ist das mit Huhn?',
      'Wie neu. Nur flauschiger.',
      'Für den kleinen Hunger zwischendurch.',
      'Das schmeckt nach Tierarzt.',
      'Der nächste Kratzer geht aufs Haus.',
      'Vielleicht doch noch ein Leben übrig.',
      'Wundversorgung mit Lachs.',
    ],
    pickup: [
      'Passt noch in die Weste.',
      'Dafür habe ich Taschen.',
      'Beute ist ein Menschenwort. Das ist meins.',
      'Geschenke? Für mich?',
      'Heute ist wohl Dosentag.',
      'Taktisch wertvoll. Riecht komisch.',
      'Die Quittung brauche ich nicht.',
      'Einmal Nachschlag.',
      'Lara, das blinkt schon wieder.',
      'Hat jemand meinen Einkaufswagen gesehen?',
    ],
    combo: [
      'Noch jemand Trockenfutter?',
      'So viele und kein einziger Dosenöffner.',
      'Ich habe einen Termin beim Tierarzt. Macht schnell.',
      'Das Schnurren kommt vom Lauf.',
      'Diana, hast du mitgezählt?',
      'Zehn von zehn. Würde wieder fauchen.',
      'Die fallen ja wie Dominodosen.',
      'Das gibt Überstunden.',
      'Bitte weitergehen, hier gibt es viel zu sehen.',
      'Ich hätte Bowlingprofi werden sollen.',
      'Wer wischt nachher durch?',
    ],
    weapon: [
      'Darf ich die behalten?',
      'Endlich Besteck in meiner Grösse.',
      'Die passt unter mein Körbchen.',
      'Lara, wo ist der leise Knopf?',
      'Ich liebe den Geruch von Waffenöl vor dem Frühstück.',
      'Ganz schön schwer für ein Katzenspielzeug.',
      'Ich nenne sie Schnurrli.',
      'Das ist die richtige Kragenweite.',
    ],
    empty: [
      'Martin, ich brauche mehr Munition.',
      'Schon leer? Genau wie mein Napf.',
      'Klick ist mein unbeliebtestes Geräusch.',
      'Plan B hat zwei Läufe.',
      'Eine Kiste Patronen, bitte express.',
      'Die Finanzen sind erschöpft.',
      'Zeit für die kleinen Freunde.',
      'Das Magazin macht Mittag.',
    ],
    hurt: [
      'Nicht ins Gesicht!',
      'Meine Versicherung deckt das nicht.',
      'Das gibt einen Eintrag im Kratzbaum.',
      'Ich fauche nur zur Warnung.',
      'Noch so einer und ich werde ungemütlich.',
      'Kann bitte jemand das rote Licht ausmachen?',
      'Das heilt beim Schlafen.',
      'Wer war das mit dem Laserpointer?',
    ],
    secret: [
      'Ein Karton mit Aussicht!',
      'Gut versteckt. Für Menschen.',
      'Ich passe durch jede Tür, die ich will.',
      'Das tragen wir nicht ins Inventar ein.',
      'Kein Wort zu Martin.',
      'Ich war nur zufällig neugierig.',
      'Der geheime Geheimgang. Klassiker.',
      'Hier könnte man hervorragend schlafen.',
    ],
    boss: [
      'Ein bisschen gross für den Napf.',
      'Ich hätte die grössere Pfanne nehmen sollen.',
      'Den hast du doch aufgeblasen, Martin.',
      'Alles klar. Erst die Knie.',
      'Wo ist bei dem der Ausschalter?',
      'Du machst mir gerade die Sonne weg.',
      'Mal sehen, ob der auch schnurrt.',
      'Warum höre ich plötzlich Gitarren?',
    ],
    victory: [
      'Martin, ich glaube, deine Versicherung zahlt das nicht.',
      'Der Chef ist im Feierabend.',
      'Grösse ist überbewertet.',
      'Ich habe gewonnen. Wo ist mein Leckerli?',
      'Den stellen wir nicht ins Wohnzimmer.',
      'Eine Sorge weniger. Ein Krater mehr.',
      'Das war die Kurzfassung.',
      'Bitte bewerten Sie unseren Service.',
      'So. Jetzt aber Mittag.',
    ],
    clear: [
      'Das war erst die Vorspeise.',
      'Funkstille. Herrlich.',
      'Die Luft ist rein. Der Boden weniger.',
      'Martin, mach den nächsten Weg frei.',
      'Ich höre Dosen klappern.',
      'Weiter, bevor jemand den Napf spült.',
      'Dafür verlange ich zwei Portionen.',
      'Hat einer meinen Schatten gesehen?',
      'Gute Arbeit, ich.',
    ],
  };
  const replies = [
    ['martin', 'Sektor sauber. Ich habe übrigens den Dosenöffner gerettet.'],
    ['diana', 'Luftkorridor frei. Das nächste Ziel leuchtet golden.'],
    ['lara', 'Ich habe ihre Verschlüsselung geknackt. Das Passwort war «Miau».'],
    ['martin', 'Nachschub auf der Brücke. Das Sandwich gehört mir.'],
    ['diana', 'Ich komme gleich noch mal drüber. Diesmal mit Konfetti.'],
    ['lara', 'Die Wandfugen mit den Pfotenabdrücken sehen verdächtig aus.'],
  ];
  function communications(g) {
    let next = 0;
    g.log = [];
    g.pending = [];
    g.radio = (who, text) => {
      g.message = { who, text };
      g.log.push(g.message);
      if (g.log.length > 28) g.log.shift();
      g.talk = 3.6;
      next = g.time + 4.6;
      g.emit('radio', who);
    };
    g.say = (kind, force = false) => {
      if (!force && g.time < next) return;
      const group = lines[kind];
      const recent = g.log.slice(-7);
      const fresh = group.filter((s) => !recent.some((l) => l.text === s));
      const options = fresh.length ? fresh : group;
      g.radio('ted', options[Math.floor(g.rand() * options.length)]);
    };
    g.dialogue = () => {
      g.radio(...replies[(g.id * 2 + g.area + g.round) % replies.length]);
      g.pending.push({ when: g.time + 3.7, kind: 'clear' });
    };
  }
  Object.assign(ST, { communications, lines });
})();
