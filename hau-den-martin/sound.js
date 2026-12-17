'use strict';

const Lines = {
  martin: [
    'Mein Burger!',
    'Ich habe doch gar nichts gemacht!',
    'Kann ich wenigstens fertig essen?',
    'Das war die letzte Gurke!',
    'Ich war nur kurz unten.',
    'Mein Ketchup fliegt noch!',
    'Ich kündige die Mittagspause.',
    'Wer hat die Feder gespannt?',
    'Ich bestelle ab jetzt online.',
    'Mein Helm liegt im Auto.',
    'Die Pommes waren unschuldig.',
    'Das geht auf die Spesen!',
    'Ich bin schon wieder da!',
    'Kann man hier auch sitzen?',
    'Mein Friseur weint.',
  ],
  diana: [
    'Jetzt hast du Glück gehabt.',
    'Den Finger hast du übersehen!',
    'Schön langsam, bitte.',
    'Anzeige ist raus!',
    'Ich war schneller. Fast.',
    'Das gibt einen Strafzettel.',
    'Du kommst mir noch in die Finger.',
    'Wie frech!',
    'Ich nehme die Ausfahrt.',
    'Der Blinker war gesetzt!',
    'Das üben wir noch.',
    'Nächstes Mal fahre ich.',
  ],
  lara: [
    'Sehr erwachsen.',
    'Dafür haben wir kein Budget.',
    'Ich war im Feierabend.',
    'Das kommt ins Protokoll.',
    'Hast du sonst keine Hobbys?',
    'Wie originell.',
    'Ich hätte im Kino bleiben sollen.',
    'Diese Sitzung ist beendet.',
    'Ich hole den Schirm.',
    'Ich sperre den Kalender.',
    'Dafür bin ich zu nüchtern.',
    'Schon wieder Überstunden?',
  ],
  ted: [
    'KÜNDIGUNG.',
    'Das war der Geschäftsführer.',
    'Die Personalabteilung wurde informiert.',
    'Fristlos. Und hungrig.',
    'Mein Anwalt schnurrt schon.',
    'Bring zwei Dosen. Sofort.',
    'Du hast den Chef geweckt.',
    'Dein Stuhl gehört jetzt mir.',
    'Kein Weihnachtsgeld!',
    'Der Napf ist immer noch leer.',
    'Das wird teuer, Mensch.',
    'Dein Zeugnis wird spannend.',
    'Meine Krallen sind nachgeladen.',
    'Drei Tage Katzenklo!',
    'Ich widerrufe deine Streichellizenz.',
  ],
  miss: [
    'Daneben!',
    "Versuch's doch noch mal.",
    'Das Loch hat schon genug gelitten.',
    'Knapp daneben ist auch vorbei.',
    'Der Boden gibt keine Punkte.',
    'Bitte die Brille putzen.',
    'Die Luft hat aufgegeben.',
    'Hat jemand den Hammer gesehen?',
    'Ein Volltreffer ins Leere.',
    'Hier unten ist niemand!',
    'Da war ich gestern.',
    'Der Automat hat Gefühle.',
  ],
  shield: [
    'Schirm schlägt Hammer!',
    'Heute bleibt die Frisur trocken.',
    'Abgeblockt. Natürlich.',
    'Es regnet Gummihämmer.',
  ],
  gold: ['Tausend Punkte und extra Käse!', 'Goldig, dieser Martin.', 'Den Burger zahlt die Firma!'],
  wrong: ['Nur Martin, bitte!', 'Falsche Abteilung.', 'Das war kein Martin.'],
  escape: ['Einer ist entwischt!', 'Ein Leben weniger.', 'Zu langsam!'],
  combo: [
    'Ted schaut beeindruckt.',
    'Die Feder glüht!',
    'Gummihammer mit Diplom!',
    'Das gibt eine Beförderung.',
  ],
};
const line = (category) => Lines[category][Math.floor(Math.random() * Lines[category].length)];

class Sound {
  constructor(settings) {
    this.settings = settings;
    this.nextBeat = 0;
  }
  unlock() {
    if (!window.AudioContext) return;
    if (!this.ctx) {
      const ctx = (this.ctx = new AudioContext());
      this.volume = ctx.createGain();
      this.volume.connect(ctx.destination);
      this.scene = new TedScene(ctx, this.volume);
      this.sync();
    }
    if (this.ctx.state === 'suspended') this.ctx.resume().catch(() => {});
  }
  sync() {
    if (this.ctx)
      this.volume.gain.setTargetAtTime(
        this.settings.mute ? 0 : this.settings.volume / 100,
        this.ctx.currentTime,
        0.015
      );
  }
  clip(name, gain = 0.5, rate = 1) {
    this.scene?.play(name, gain, { rate, variant: 0.1, room: 0.18 });
  }
  tone(from, to, len, delay = 0, wave = 'sine', gain = 0.15) {
    if (!this.ctx || this.settings.mute) return;
    const ctx = this.ctx,
      start = ctx.currentTime + delay;
    const osc = ctx.createOscillator(),
      envelope = ctx.createGain();
    osc.type = wave;
    osc.frequency.setValueAtTime(from, start);
    osc.frequency.exponentialRampToValueAtTime(to, start + len);
    envelope.gain.setValueAtTime(0.001, start);
    envelope.gain.linearRampToValueAtTime(gain, start + 0.009);
    envelope.gain.exponentialRampToValueAtTime(0.0001, start + len);
    osc.connect(envelope).connect(this.volume);
    osc.start(start);
    osc.stop(start + len + 0.01);
  }
  melody(notes, speed = 0.09, gain = 0.17) {
    notes.forEach((f, i) => this.tone(f, f, 0.32, i * speed, 'triangle', gain));
  }
  background(arena) {
    if (!this.ctx || !this.settings.ambient || this.ctx.currentTime < this.nextBeat) return;
    this.nextBeat = this.ctx.currentTime + 2.35;
    const base = [392, 330, 262, 440, 294, 494, 311, 349][arena];
    this.melody([base, base * 1.5, base * 2, base * 1.5], 0.16, 0.035);
    this.scene.play(Arcade.arenas[arena][6], 0.12, {
      x: Math.random() - 0.5,
      room: 0.9,
      rate: 0.93 + Math.random() * 0.13,
    });
    this.scene.play('clunk', 0.07, { x: -0.2, wait: 1.4 });
  }
  play(type, kind) {
    switch (type) {
      case 'switch':
        this.clip('switch');
        break;
      case 'coin':
        this.clip('clink', 0.9);
        this.scene?.play('relay', 0.85, { wait: 0.39 });
        this.melody([987, 1319]);
        break;
      case 'tick':
        this.tone(523, 504, 0.2, 0, 'square', 0.08);
        break;
      case 'go':
        this.melody([523, 659, 784, 1047], 0.07);
        break;
      case 'spawn':
        this.tone(170, 710, 0.135, 0, 'triangle', 0.07);
        this.clip('slide', 0.1, 1.6);
        break;
      case 'miss':
        this.tone(175, 52, 0.14);
        this.clip('wood2', 0.37);
        break;
      case 'hit':
        this.tone(260, 47, 0.105, 0, 'sine', 0.42);
        this.tone(120, 380, 0.088, 0.045, 'triangle', 0.24);
        this.clip('wood', 0.36, 1.28);
        if (kind === 'ted') {
          this.clip('mew', 0.94);
          this.melody([392, 311, 196], 0.13);
        } else if (kind === 'gold') this.melody([740, 988, 1319, 1760]);
        else {
          const f = { martin: 320, diana: 920, lara: 570 }[kind];
          this.tone(f, f * 0.38, 0.21, 0.027, 'triangle', 0.16);
          this.melody([f * 1.5, f * 2], 0.062, 0.11);
        }
        break;
      case 'bonus':
        this.melody([523, 784, 988, 1047]);
        break;
      case 'lose':
        this.melody([330, 277, 165], 0.14);
        break;
      case 'finish':
        this.melody([523, 392, 330, 262], 0.15);
        break;
      case 'record':
        this.melody([523, 659, 784, 1047, 784, 1047, 1319, 1568], 0.105, 0.25);
        break;
    }
  }
}
