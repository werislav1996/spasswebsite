/* Die Mondpost hat eine eigene, endliche Karte. Alle Höhen einschliesslich
   der Blickpunkte sind Weltkoordinaten. Eine Zeile ist [x, y, Breite, Typ,
   Eigenschaften]. Die Nummer eines Abstechers ist die negative Zeilennummer. */
((host) => {
  'use strict';
  const { Game, makeFoe, names, jump } = host ? host.JumpGame : require('./model.js');
  const sections = [
    {
      name: names[0], y: 0, goal: 'centres', target: 3, stamp: 'Drei neue Mitten treffen',
      sights: [{ kind: 'martin', x: 305, y: 176 }],
      rows: [
        [200, 0, 178, 'home'],
        [206, 78, 148, 'soft'],
        [158, 163, 144, 'soft'],
        [96, 244, 128, 'soft'],
        [151, 327, 120, 'soft'],
        [226, 407, 126, 'soft'],
        [294, 495, 112, 'soft'],
        [231, 577, 126, 'soft'],
        [165, 656, 112, 'soft'],
        [117, 749, 120, 'soft'],
        [185, 834, 114, 'soft'],
        [237, 917, 108, 'soft'],
        [286, 997, 122, 'soft'],
      ],
    },
    {
      name: names[1], y: 1080, goal: 'seam', target: 1, stamp: 'Von Topf zu Topf über den Rand',
      sights: [{ kind: 'can', x: 284, y: 1995 }],
      rows: [
        [228, 1080, 144, 'board'],
        [164, 1163, 130, 'plant'],
        [105, 1244, 116, 'plant', { amp: 12, rate: 1.4, phase: 0 }],
        [162, 1327, 124, 'board'],
        [217, 1408, 104, 'plant'],
        [257, 1493, 112, 'plant'],
        [215, 1573, 100, 'board'],
        [184, 1654, 106, 'board'],
        [129, 1743, 107, 'plant'],
        [182, 1825, 107, 'board'],
        [130, 1908, 112, 'plant', { amp: 14, rate: 1.6, phase: 1.1 }],
        [113, 1994, 116, 'plant'],
        [169, 2079, 118, 'board'],
      ],
      branches: {
        18: [46, 1493, 156, 'board'], // Auffangbrett für einen zweiten Randwechsel
        19: [342, 1573, 60, 'plant', { mark: 'start', amp: 10, rate: 1.8, phase: 0 }],
        20: [57, 1654, 60, 'plant', { mark: 'goal', amp: 10, rate: 1.8, phase: Math.PI }],
      },
    },
    {
      name: names[2], y: 2160, goal: 'boxes', target: 3, stamp: 'Drei Postkartons in Folge',
      sights: [{ kind: 'line', x: 92, y: 2260 }],
      rows: [
        [225, 2160, 136, 'basket'],
        [172, 2240, 118, 'basket'],
        [127, 2323, 106, 'basket'],
        [183, 2407, 118, 'soft'],
        [237, 2490, 110, 'basket'],
        [266, 2573, 104, 'basket', { amp: 11, rate: 1.5, phase: 0.4 }],
        [220, 2655, 106, 'basket', { amp: 10, rate: 1.5, phase: 2.8 }],
        [275, 2736, 100, 'basket', { amp: 12, rate: 1.5, phase: 4.2 }],
        [207, 2823, 118, 'basket'],
        [155, 2901, 110, 'basket'],
        [114, 2987, 107, 'basket', { amp: 15, rate: 1.3, phase: 2 }],
        [160, 3066, 116, 'soft'],
      ],
      branches: {
        28: [245, 2309, 80, 'box'], // Unmarkierter Probekarton
        31: [132, 2559, 78, 'box', { mark: 'box' }],
        32: [94, 2641, 74, 'box', { mark: 'box' }],
        33: [145, 2722, 72, 'box', { mark: 'box' }],
      },
    },
    {
      name: names[3], y: 3154, goal: 'updraft', target: 1, stamp: 'Vom Aufwind zur Dachmarke',
      sights: [{ kind: 'vane', x: 90, y: 3280 }, { kind: 'antenna', x: 307, y: 4200 }],
      rows: [
        [215, 3154, 124, 'board'],
        [264, 3240, 136, 'board'],
        [214, 3322, 122, 'board', { wind: -1 }],
        [139, 3406, 120, 'board'],
        [188, 3488, 114, 'board', { mark: 'chimney' }],
        [232, 3572, 112, 'board'],
        [173, 3651, 104, 'board'],
        [123, 3737, 108, 'board'],
        [159, 3819, 104, 'board'],
        [116, 3904, 106, 'board'],
        [194, 3988, 112, 'board'],
        [258, 4071, 110, 'board', { wind: 1 }],
        [210, 4154, 112, 'board'],
        [154, 4235, 116, 'board'],
      ],
      // Der einzelne Kamin trägt 144 × 1.3² = 243.36 hoch. Die Dachkante
      // liegt 224 darüber und die nächste Hauptablage erst bei +253.
      branches: {
        41: [266, 3406, 84, 'vent', { short: true }],
        44: [299, 3651, 74, 'vent', { mark: 'vent' }],
        46: [286, 3875, 80, 'board', { mark: 'roof' }],
      },
    },
    {
      name: names[4], y: 4320, goal: 'cream', target: 1, stamp: 'Miau, dann auf die Schaumkrone',
      sights: [{ kind: 'spoon', x: 307, y: 4475 }],
      rows: [
        [207, 4320, 144, 'soft'],
        [146, 4401, 124, 'board'],
        [96, 4485, 116, 'soft'],
        [153, 4568, 125, 'board'],
        [221, 4654, 111, 'soft'],
        [166, 4735, 112, 'board'],
        [130, 4818, 114, 'board'],
        [195, 4902, 114, 'soft'],
        [252, 4981, 111, 'board'],
        [195, 5068, 116, 'soft'],
        [140, 5149, 104, 'board'],
        [193, 5235, 121, 'soft'],
        [243, 5318, 110, 'board'],
      ],
      branches: { 54: [230, 4485, 70, 'foam'] },
      // Die gestoppte Krone trägt sechs Einheiten über ihrem Ursprung.
      crowns: [{ row: 58, x: 277, y: 4812 }, { row: 62, x: 278, y: 5143 }],
    },
    {
      name: names[5], y: 5400, goal: 'stars', target: 3, stamp: 'Drei Sterne und zum Tisch',
      sights: [{ kind: 'picnic', x: 200, y: 6480 }],
      rows: [
        [189, 5400, 136, 'soft'],
        [139, 5480, 108, 'soft'],
        [86, 5563, 108, 'soft'],
        [139, 5647, 115, 'soft'],
        [209, 5733, 107, 'soft'],
        [267, 5814, 108, 'soft'],
        [224, 5895, 116, 'soft'],
        [151, 5977, 103, 'soft'],
        [117, 6062, 110, 'soft'],
        [189, 6144, 126, 'soft'],
        [143, 6225, 103, 'soft', { fork: 75, leg: 1 }],
        [165, 6308, 100, 'soft', { fork: 75, leg: 2 }],
        [112, 6390, 110, 'soft', { fork: 75, leg: 3 }],
        [200, 6480, 186, 'board', { join: 75, mark: 'table' }],
      ],
      branches: {
        75: [275, 6225, 64, 'soft', { fork: 75, leg: 1, next: -76 }],
        76: [288, 6308, 62, 'soft', { fork: 75, leg: 2, next: -77 }],
        77: [237, 6390, 60, 'soft', { fork: 75, leg: 3, next: 78 }],
      },
    },
  ];

  class MoonGame extends Game {
    constructor(section = 0, stamps = 0) {
      super(0);
      this.moon = true;
      this.sections = sections;
      this.stamps = stamps & 63;
      this.complete = false;
      this.enter(Number.isInteger(section) && sections[section] ? section : 0);
      this.stage = this.section;
      this.pads = [];
      const add = (id, zone, [x, y, w, kind, features]) => {
        const p = this.pad(id, x, y, w, kind, 0);
        this.pads.push(Object.assign(p, { zone, phase: 0, rate: 0, bonus: id < 0 }, features));
      };
      let id = 0;
      sections.forEach((room, zone) => {
        if (zone < this.section) {
          id += room.rows.length;
          return;
        }
        for (const row of room.rows) {
          add(id, zone, row);
          if (room.branches?.[id]) add(-id, zone, room.branches[id]);
          id++;
        }
        for (const { x, y, row } of room.crowns || [])
          this.foes.push(Object.assign(makeFoe('cream', x, y), { row }));
      });
      const start = this.pads[0];
      start.used = true;
      this.highestPad = start.id;
      this.x = start.x;
      this.y = this.top = this.from = start.y;
      this.camera = this.y - 145;
      this.last = this.pads.at(-1);
    }
    extend() {} // Feste Karte, keine Zufallszeilen aus dem Endloslauf.
    zoneAt(y) {
      let room = 0;
      while (room + 1 < sections.length && y >= sections[room + 1].y) room++;
      return room;
    }
    roomAt() {
      // Erst eine Landung aktiviert den nächsten Rücksetzpunkt.
      return this.section;
    }
    enter(section) {
      this.section = section;
      this.stampProgress = this.stamps & (1 << section) ? sections[section].target : 0;
      this.launch = '';
      this.crossed = false;
    }
    stamp() {
      const section = this.section;
      if (this.stamps & (1 << section)) return;
      this.stamps |= 1 << section;
      this.stampProgress = sections[section].target;
      this.emit('stamp', { section });
    }
    emit(type, props) {
      super.emit(type, props);
      if (type === 'wrap' && this.launch === 'start') this.crossed = true;
      if (type === 'stomp' && props.kind === 'cream' && sections[this.section].goal === 'cream')
        this.stamp(); // Nur eine mit Miau gestoppte Krone trägt.
      if (type === 'net' || type === 'stomp') {
        this.trail = null;
        this.launch = '';
        this.crossed = false;
        if (['boxes', 'stars'].includes(sections[this.section].goal) && !(this.stamps & (1 << this.section)))
          this.stampProgress = 0;
      }
    }
    bounce(p, contact) {
      const first = !p.used;
      super.bounce(p, contact);
      if (p.zone < this.section) {
        this.enter(this.section);
        return;
      }
      if (p.zone > this.section) this.enter(p.zone);
      const { goal, target } = sections[this.section];
      if (!(this.stamps & (1 << this.section))) {
        switch (goal) {
          case 'centres':
            if (first && this.contact.mid) this.stampProgress++;
            if (this.stampProgress === target) this.stamp();
            break;
          case 'seam':
            if (this.launch === 'start' && this.crossed && p.mark === 'goal') this.stamp();
            break;
          case 'boxes':
            this.stampProgress = first && p.mark === 'box' ? this.stampProgress + 1 : 0;
            if (this.stampProgress === target) this.stamp();
            break;
          case 'updraft':
            if (this.launch === 'vent' && p.mark === 'roof') this.stamp();
            break;
          case 'stars':
            if (p.join && this.trailsFinished) this.stamp();
            else this.stampProgress = this.trail?.stars || 0;
            break;
        }
      }
      this.launch = p.mark === 'vent' && this.force > jump ? 'vent' : p.mark === 'start' && p.amp ? 'start' : '';
      this.crossed = false;
      if (p.mark === 'table') {
        this.complete = this.gone = true;
        this.emit('over', { complete: true });
      }
    }
  }
  const api = { MoonGame, sections };
  if (typeof module !== 'undefined') module.exports = api;
  if (host) host.JumpMoon = api;
})(typeof window === 'undefined' ? null : window);
