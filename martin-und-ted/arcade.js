;(() => {
  const { clamp, distance: D, rand } = MT
  const tips = [
    'Links und rechts durch sechs blaue Tore fahren.',
    'Warte, bis der Schwimmer abtaucht. Dann dreimal rechtzeitig den Fang einholen!',
    'Stapele fünf Zutaten. Löse über dem Brötchen aus.',
    'Springe über sechs Hürden. Die Pfoten laufen von selbst.',
    'Steuere mit den Pfeilen fünf Bojen an. Die Strömung zieht nach rechts.',
    'Wirf drei Bälle ins rote Ziel. Rechne die Flugzeit mit ein!',
    'Springe fünfmal auf die nächste schwebende Plattform, wenn sie unter dem Pfeil ist.',
    'Decke vier Paare auf. Karten antippen oder mit den Pfeilen auswählen.',
    'Grabe auf dem Raster. Die Zahl gibt an, wie viele Felder der Schatz entfernt ist.',
    'Ram­me den roten Wagen fünfmal mit Anlauf.',
    'Fange fünf ausgebüxte Hühner. Sie flüchten vor dir!',
    'Beantworte die drei Kontrollfragen von Diana.',
  ]
  const questions = [
    ['Wer trägt den Rucksack?', 'Diana', 'Martin', 'Lara', 1],
    ['Was sucht Ted?', 'Eine goldene Dose', 'Die Steuererklärung', 'Einen Parkplatz', 0],
    ['Was gehört ins Fundbüro?', 'Ein Dienstag', 'Warme Luft', 'Ein Fundstück', 2],
  ]
  const goals = [6, 3, 5, 6, 5, 3, 5, 4, 1, 5, 5, 3]
  // Small painted tokens. No platform-dependent font glyphs on the playfield.
  function piece(c, kind, x, z, t) {
    c.save()
    c.translate(x, z)
    const ink = '#30233f',
      paper = '#fff8e4',
      orange = '#ff9439',
      red = '#ea4034',
      blue = '#197ab1'
    function oval(color, x, y, w, h = w) {
      c.fillStyle = color
      c.beginPath()
      c.ellipse(x, y, w, h, 0, 0, Math.PI * 2)
      c.fill()
    }
    function poly(color, ...xy) {
      c.beginPath()
      c.fillStyle = color
      c.moveTo(xy[0], xy[1])
      for (let i = 2; i < xy.length; i += 2) c.lineTo(xy[i], xy[i + 1])
      c.closePath()
      c.fill()
    }
    function band(color, x, y, w, h) {
      c.fillStyle = color
      c.fillRect(x, y, w, h)
    }
    oval('#26354533', 0, 17, 23, 5)
    if (kind === 'cat' || kind === 'sled') {
      if (kind === 'sled') {
        band(ink, -19, 11, 38, 5)
        band(red, -22, 5, 44, 7)
        c.translate(0, -8)
      }
      for (const k of [-1, 1]) poly(ink, k * 19, -1, k * 17, -24, k * 3, -14)
      oval(ink, 0, 0, 21, 17)
      oval('#77859b', 0, -1, 19, 15)
      for (const k of [-1, 1]) {
        oval('#ffd545', k * 8, -3, 5, 6)
        oval(ink, k * 8, -3, 2.5, 5)
        oval('#d5d2cf', k * 4, 5, 6, 4)
      }
      oval(ink, 0, 2, 3, 2)
    } else if (kind === 'fish') {
      poly(red, -11, 0, -26, -14, -26, 13)
      oval(orange, 0, 0, 19, 12)
      oval(ink, 10, -3, 3)
    } else if (kind === 'bird') {
      c.rotate(0.14 * Math.sin(t * 14 + x))
      oval(red, 0, -15, 7, 8)
      oval(paper, 0, 3, 15, 16)
      oval(paper, 1, -6, 11)
      poly(orange, -7, 0, 7, 0, 0, 7)
      for (const k of [-1, 1]) oval(ink, k * 5, -5, 2.5)
    } else if (kind === 'buoy') {
      oval(red, 0, 0, 19)
      oval(paper, 0, 0, 15)
      oval(blue, 0, 0, 10)
      for (const k of [-1, 1]) band(red, -4, k * 14 - 4, 8, 8)
    } else if (kind === 'boat') {
      poly(red, -23, 5, 23, 5, 14, 17, -12, 17)
      band(ink, -2, -22, 4, 30)
      poly(paper, 1, -21, 19, 1, 1, 1)
      poly('#ffe050', -3, -14, -16, 1, -3, 1)
    } else if (kind === 'rival' || kind === 'car') {
      oval(ink, 0, 4, 23, 17)
      oval(kind === 'car' ? blue : red, 0, 0, 21, 16)
      oval('#98eff9', 0, -4, 12, 8)
      for (const k of [-1, 1]) oval(paper, k * 12, 6, 4)
    } else if (kind === 'burger') {
      oval(orange, 0, 0, 23, 18)
      band('#803625', -23, -3, 46, 8)
      band('#75b133', -24, -7, 48, 5)
    } else if (kind === 'cheese') {
      poly('#f8bd21', -21, -5, 20, -18, 20, 16, -21, 16)
      for (const k of [-1, 1]) oval('#d88125', k * 8, 4, 4)
    } else {
      oval(red, 0, 0, 16)
      oval(paper, 0, -2, 13)
      oval(red, 0, -2, 6)
    }
    c.restore()
  }
  class Mini {
    constructor(id, world = 0) {
      this.world = world
      this.id = id
      this.time = 0
      this.left = id === 7 ? 65 : 45
      this.score = 0
      this.p = { x: 300, z: 247, v: 0, w: 0 }
      this.cursor = 0
      this.done = false
      this.won = false
      this.wait = 0
      this.targets = Array.from({ length: 6 }, (_, i) => ({
        x: 75 + rand(i + 33) * 450,
        z: 64 + rand(i + 22) * 154,
      }))
      this.stack = [300]
      this.holes = {}
      this.secret = Math.floor(Math.random() * 25)
      this.deck = [0, 1, 2, 3, 0, 1, 2, 3]
      for (let i = 7; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1))
        ;[this.deck[i], this.deck[j]] = [this.deck[j], this.deck[i]]
      }
      this.pairs = []
      this.bias = 0
    }
    get instruction() {
      if (this.world === 4 && this.id === 2)
        return 'Das Tablett schaukelt! Lass fünf Zutaten genau über dem Stapel fallen.'
      if (this.world === 7 && this.id === 5)
        return 'Wirf drei Nieten durch die offene Presse. Bei rotem Balken prallt die Niete ab.'
      return tips[this.id]
    }
    get tray() {
      return this.world === 4 ? Math.sin(this.time * 1.87) * 48 : 0
    }
    get shutter() {
      return this.world === 7 && this.time % 2.8 > 1.83
    }
    get goal() {
      return goals[this.id]
    }
    get sweep() {
      return 300 + Math.sin(this.time * 2.52) * 199
    }
    get bite() {
      return this.time % 2.6 > 1.59
    }
    add() {
      if (++this.score >= this.goal) this.won = this.done = true
    }
    press(key) {
      if (this.done || this.wait > 0) return
      const i = this.id
      if ([7, 8, 11].includes(i)) {
        const cols = i === 7 ? 4 : i === 8 ? 5 : 1,
          n = i === 7 ? 8 : i === 8 ? 25 : 3
        if (key !== 'ok') {
          this.cursor = (this.cursor + ({ left: -1, right: 1, up: -cols, down: cols }[key] || 0) + n) % n
          return
        }
        if (i === 7) {
          if (this.pairs.includes(this.cursor) || this.first === this.cursor) return
          if (this.first == null) this.first = this.cursor
          else if (this.deck[this.first] === this.deck[this.cursor]) {
            this.pairs.push(this.cursor, this.first)
            this.first = null
            this.add()
          } else {
            this.second = this.cursor
            this.wait = 0.69
          }
        } else if (i === 8) {
          const d =
            Math.abs((this.secret % 5) - (this.cursor % 5)) +
            Math.abs(Math.floor(this.secret / 5) - Math.floor(this.cursor / 5))
          this.holes[this.cursor] = d
          if (!d) this.add()
          else this.left -= 1.7
        } else if (questions[this.score][4] === this.cursor) {
          this.add()
          this.cursor = 0
        } else {
          this.left -= 5
          this.wait = 0.32
        }
        return
      }
      if (key !== 'ok') return
      if (i === 1) {
        if (this.bite) {
          this.add()
          this.time = 0
        } else this.left -= 2
      }
      if (i === 2) {
        if (Math.abs(this.sweep - this.tray - this.stack.at(-1)) < 67) {
          this.stack.push(this.sweep - this.tray)
          this.add()
        } else this.left -= 2
      }
      if (i === 3 && this.p.z >= 246) this.p.v = -448
      if (i === 5 && !this.ball) this.ball = { x: 300, z: 257 }
      if (i === 6 && !this.jump) {
        this.jump = 0.57
        this.good = Math.abs(this.sweep - 300) < 72
      }
    }
    tap(x, z) {
      if (this.id === 7) this.cursor = clamp(Math.floor((x - 42) / 129), 0, 3) + 4 * (z > 153 ? 1 : 0)
      if (this.id === 8)
        this.cursor = clamp(Math.floor((x - 155) / 58), 0, 4) + 5 * clamp(Math.floor((z - 9) / 58), 0, 4)
      if (this.id === 11) this.cursor = clamp(Math.floor((z - 72) / 70), 0, 2)
      this.press('ok')
    }
    tick(dt, x = 0, z = 0) {
      if (this.done) return
      this.time += dt
      this.left -= dt
      if (this.wait > 0 && (this.wait -= dt) <= 0) this.first = this.second = null
      const i = this.id,
        p = this.p,
        q = this.targets[0]
      if (i === 0) {
        p.x = clamp(p.x + x * 331 * dt, 26, 574)
        this.bias += dt * 155
        if (this.bias >= 247) {
          if (Math.abs(p.x - q.x) < 73) this.add()
          this.bias = 0
          this.targets.push(this.targets.shift())
        }
      }
      if (i === 3) {
        p.x = 121
        p.v += dt * 1030
        p.z = Math.min(247, p.z + p.v * dt)
        this.bias += dt * 286
        if (this.bias >= 468) {
          if (p.z < 206) this.add()
          else this.left -= 1.2
          this.bias = 0
        }
      }
      if (i === 5 && this.ball) {
        this.ball.z -= dt * 482
        if (this.ball.z < 72) {
          if (!this.shutter && Math.abs(this.sweep - 300) < 55) this.add()
          this.ball = null
        }
      }
      if (i === 6 && this.jump > 0) {
        this.jump = Math.max(0, this.jump - dt)
        if (!this.jump) {
          if (this.good) this.add()
          else this.left -= 2
        }
      }
      if ([4, 9, 10].includes(i)) {
        const speed = i === 9 ? 379 : 240,
          lag = i === 9 ? 4 : 15
        p.v += (x * speed - p.v) * dt * lag
        p.w += (z * speed - p.w) * dt * lag
        p.x = clamp(p.x + dt * (p.v + (i === 4 ? 55 : 0)), 15, 585)
        p.z = clamp(p.z + p.w * dt, 15, 285)
        if (i === 9) {
          q.x += Math.cos(this.time * 3) * dt * 98
          q.z += Math.sin(this.time * 3) * dt * 83
        }
        if (i === 10) {
          for (const o of this.targets) {
            const d = D(o, p)
            if (d < 105 && d > 0) {
              o.x = clamp(o.x + ((o.x - p.x) / d) * dt * 79, 16, 584)
              o.z = clamp(o.z + ((o.z - p.z) / d) * dt * 79, 16, 284)
            }
          }
        }
        const target = i === 10 ? this.targets.find((o) => D(p, o) < 34) : q
        if (target && D(target, p) < 38 && (i !== 9 || Math.hypot(p.v, p.w) > 125)) {
          this.add()
          this.targets.splice(this.targets.indexOf(target), 1)
        }
      }
      if (this.left <= 0) this.done = true
    }
    draw(c) {
      const i = this.id,
        q = this.targets[0],
        p = this.p
      const rect = (x, z, w, h, color, r = 9) => {
        c.fillStyle = color
        c.beginPath()
        c.roundRect(x - w / 2, z - h / 2, w, h, r)
        c.fill()
      }
      const txt = (t, x, z, n = 28, color = '#173750') => {
        c.fillStyle = color
        c.font = n + 'px Lilita, sans-serif'
        c.textAlign = 'center'
        c.textBaseline = 'middle'
        c.fillText(t, x, z)
      }
      const token = (kind, x, z) => piece(c, kind, x, z, this.time)
      c.textAlign = 'center'
      c.textBaseline = 'middle'
      rect(300, 150, 600, 300, [1, 4].includes(i) ? '#61cee5' : i === 0 ? '#e7f7ff' : '#8dd4a1', 0)
      for (let j = 0; j < 16; j++)
        rect(rand(j) * 600, (rand(j + 17) * 300 + this.time * 25) % 300, 39, 5, '#ffffff4f')
      if (i === 0) {
        for (let j of [-1, 1]) {
          rect(q.x + j * 73, this.bias, 9, 64, '#2756b8')
          rect(q.x + j * 59, this.bias - 24, 32, 16, '#398ef5')
        }
        token('sled', p.x, 247)
      }
      if (i === 1) {
        rect(300, 196, 390, 13, '#c6fff5')
        rect(300, this.bite ? 226 : 176, 22, 53, '#ff5135')
        txt(this.bite ? 'JETZT!' : '…', 300, 78, 51)
        token('fish', 240 + Math.cos(this.time * 2) * 70, 247)
      }
      if (i === 2)
        this.stack
          .map((x) => x + this.tray)
          .concat(this.sweep)
          .forEach((x, j) =>
            rect(
              x,
              j === this.stack.length ? 46 : 256 - j * 29,
              162,
              30,
              ['#e88f28', '#509329', '#ffb51d', '#733426', '#ee4d2d', '#e88f28'][j],
              16,
            ),
          )
      if (i === 3) {
        rect(300, 277, 600, 46, '#cb8d4c')
        rect(589 - this.bias, 234, 24, 58, '#bc482f')
        token('cat', 121, p.z - 12)
      }
      if ([4, 9, 10].includes(i)) {
        for (const o of i === 10 ? this.targets : [q])
          token(i === 4 ? 'buoy' : i === 9 ? 'rival' : 'bird', o.x, o.z)
        token(i === 4 ? 'boat' : i === 9 ? 'car' : 'cat', p.x, p.z)
      }
      if (i === 5) {
        for (let j = 0; j < 3; j++)
          rect(this.sweep, 72, 110 - j * 36, 110 - j * 36, j === 1 ? 'white' : '#df3544', 55 - j * 18)
        if (this.shutter) rect(this.sweep, 72, 131, 46, '#98262d')
        token('ball', 300, this.ball?.z || 257)
      }
      if (i === 6) {
        rect(this.sweep, 159, 144, 23, '#8f5021')
        txt('▼', 300, 109)
        rect(300, 272, 134, 24, '#ab5329')
        token('cat', 300, 235 - 127 * Math.sin((this.jump || 0) * 5))
      }
      if (i === 7 || i === 8) {
        const grid = i === 7 ? 4 : 5
        for (let j = 0; j < (i === 7 ? 8 : 25); j++) {
          const x = (i === 7 ? 106 : 184) + (j % grid) * (i === 7 ? 129 : 58),
            z = (i === 7 ? 87 : 38) + Math.floor(j / grid) * (i === 7 ? 129 : 58)
          rect(x, z, i === 7 ? 116 : 52, i === 7 ? 116 : 52, this.cursor === j ? '#ffc42d' : '#fff4c9')
          if (i === 7 && [...this.pairs, this.first, this.second].includes(j))
            token(['burger', 'cat', 'fish', 'cheese'][this.deck[j]], x, z)
          else txt(this.holes[j] ?? '?', x, z)
        }
      }
      if (i === 11) {
        const ask = questions[this.score] || questions[2]
        txt(ask[0], 300, 39)
        for (let j = 0; j < 3; j++) {
          rect(300, 101 + j * 70, 476, 55, this.cursor === j ? '#ffbb31' : '#fff5cc')
          txt(ask[j + 1], 300, 101 + j * 70, 24)
        }
      }
    }
  }
  Object.assign(MT, { Mini, tips })
})()
