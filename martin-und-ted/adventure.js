;(() => {
  const { worlds, lines, jokes, skills, specials, course, distance: D, point, inside, hints, finale } = MT
  const clamp = (x, a, b) => Math.max(a, Math.min(b, x))
  const fresh = () => ({
    version: 1,
    time: 0,
    world: 0,
    visited: [0],
    records: worlds.map(() => ({})),
    badges: [],
    trained: [],
    ending: false,
  })
  const count = (r, k) => Object.keys(r).filter((key) => key.startsWith(k)).length
  const total = (s, k) => s.records.slice(1).reduce((n, r) => n + count(r, k), 0)
  const percent = (s) =>
    Math.floor((100 * ['fish', 'cat', 'relic', 'can', 'secret'].reduce((n, k) => n + total(s, k), 0)) / 960)
  const maxWorld = (s) => Math.max(...s.visited)
  const open = (s, i) => total(s, 'can') >= worlds[i].cost
  const hero = (q, cat = false) => ({
    ...point(q.x, q.z, q.y),
    cat,
    vx: 0,
    vz: 0,
    vy: 0,
    yaw: Math.PI,
    ground: true,
    stride: 0,
    moving: 0,
    sprint: 0,
    idle: 0,
    jumps: 0,
    coyote: 0.11,
    spin: 0,
    roll: 0,
    cheer: 0,
    hit: 0,
    boost: 0,
    hidden: false,
    steer: boardingStride(),
  })
  const canNames = [
    'Fundauftrag',
    'Gipfelsprung',
    'Lichterrätsel',
    'Spürnase',
    'Alle fünf Katzen',
    '70 Fischlis',
    'Erstes Budenspiel',
    'Zweites Budenspiel',
    'Teamprüfung',
    'Wächter',
  ]
  class Adventure {
    constructor(save, notify = () => {}) {
      this.save = save
      this.emit = notify
      this.special = 2
      this.clock = 0
      this.enter(save.world)
    }
    get p() {
      return this.activeTed ? this.ted : this.martin
    }
    get record() {
      return this.save.records[this.id]
    }
    has(i) {
      return skills[i][3] <= maxWorld(this.save)
    }
    event(type, ...args) {
      this.emit(type, ...args)
    }
    say(...xs) {
      this.event('dialog', xs)
    }
    hint(t) {
      this.event('toast', t)
    }
    sound(k) {
      this.event('sound', k)
    }
    enter(id, room = false, exit = false) {
      if (!worlds[id] || !open(this.save, id)) return false
      this.id = this.save.world = id
      this.map = room ? MT.room(id) : course(id)
      if (exit) {
        const door = this.map.spots.find((q) => q.type === 'inside')
        this.map.spawn = point(door.x, door.z + 1.6)
      }
      this.rings = 0
      this.boss = null
      this.maxHp = id === 8 || this.save.visited.includes(8) ? 6 : 5
      this.hp = this.maxHp
      this.martin = hero(this.map.spawn)
      this.ted = null
      this.activeTed = false
      this.radar = 0
      this.inv = 0
      this.switches = 0
      this.timeHere = 0
      this.lever = false
      this.carry = false
      this.follow = false
      this.look = 0
      this.crate = this.map.crate && { ...this.map.crate }
      this.seenArea = -1
      this.wait = 0
      this.returning = false
      this.trialTip = false
      this.ride = null
      const first = !this.save.visited.includes(id)
      if (first) this.save.visited.push(id)
      this.event('enter', id, first)
      this.event('save')
      return true
    }
    award(k, n) {
      const key = k + n
      if (this.record[key]) return false
      this.record[key] = true
      this.event('collect', k, n)
      this.event('save')
      if (k === 'can') {
        this.hp = this.maxHp
        this.p.cheer = 0.8
        this.hint('Goldene Dose · ' + canNames[n])
      }
      if (k === 'cat' && count(this.record, 'cat') === 5) this.award('can', 4)
      if (k === 'fish' && count(this.record, 'fish') === 70) this.award('can', 5)
      if (k === 'relic') this.hint(worlds[this.id].relics[n] + ' gefunden!')
      return true
    }
    winMini(n, game) {
      if (!this.save.badges.includes(game)) this.save.badges.push(game)
      if (this.id && n >= 0 && worlds[this.id].games[n] === game) this.award('can', 6 + n)
      this.event('save')
    }
    cycle() {
      do {
        this.special = specials[(specials.indexOf(this.special) + 1) % specials.length]
      } while (!this.has(this.special))
      this.hint('Ted · ' + skills[this.special][0])
    }
    use(i) {
      if (!this.has(i)) return false
      this.sound('skill' + i)
      if (!this.save.trained.includes(i)) this.save.trained.push(i)
      this.event('learned', i)
      return true
    }
    act(key) {
      let p = this.p
      if (key === 'next') {
        this.cycle()
        return
      }
      if (key === 'ted')
        key = {
          2: 'attack',
          4: 'radar',
          5: 'stomp',
          6: 'dash',
          7: 'rope',
          8: 'box',
          9: 'glide',
          10: 'split',
          11: 'split',
        }[this.special]
      if (key === 'use') {
        this.interact()
        return
      }
      if (this.ride) {
        if (key === 'jump') {
          this.ride = null
          p.vy = 8
          p.ground = false
        }
        return
      }
      if (key === 'split' && this.has(10)) {
        if (!this.ted) {
          this.ted = hero(this.martin, true)
          this.ted.yaw = p.yaw
          this.ted.ground = p.ground
          this.ted.vy = p.vy
          p.hidden = false
          this.hint('T wechselt · G ruft Ted · H folgt')
        }
        this.activeTed = !this.activeTed
        this.follow = this.returning = false
        this.use(this.activeTed ? 10 : 11)
        return
      }
      if (key === 'follow' && this.ted) {
        this.follow = !this.follow
        this.hint(this.follow ? 'Partner folgt' : 'Partner wartet')
        return
      }
      if (key === 'join' && this.ted) {
        if (this.carry) this.drop()
        this.activeTed = false
        this.follow = true
        this.returning = true
        this.hint('Ted läuft zurück …')
        return
      }
      if (this.map.room === 'reef' && ['jump', 'crouch', 'stomp'].includes(key)) {
        p.vy = key === 'jump' ? 4 : -4
        this.sound('water')
        return
      }
      if (key === 'jump') {
        p.hidden = false
        if (p.ground || p.coyote > 0 || p.swim) {
          p.vy = p.swim ? 10 : 10.7
          p.jumps = 1
          p.ground = false
          p.coyote = 0
          p.swim = false
          this.use(0)
        } else if (p.jumps < 2 && this.has(1) && !this.ted && !p.stamp) {
          p.vy = 10
          p.jumps = 2
          this.use(1)
        }
      }
      if (key === 'attack') {
        if (this.carry) {
          this.drop(true)
          return
        }
        if (this.ted && !p.cat) {
          p.roll = 0.52
          return
        }
        p.spin = 0.43
        this.use(2)
      }
      if (key === 'crouch' && p.ground && p.moving > 0.4) {
        p.roll = 0.5
        this.sound('roll')
      }
      if ((key === 'crouch' || key === 'stomp') && !p.ground && !p.cat && this.use(5)) {
        p.stamp = true
        p.vy = -22
      }
      if (key === 'radar' && this.has(4) && (!this.ted || p.cat)) {
        this.radar = 5
        this.use(4)
        for (const q of this.map.spots)
          if (q.type === 'secret' && D(p, q) < 4) {
            this.award('secret', q.n)
            if (!q.n) this.award('can', 3)
            else this.hint('Geheimgang geöffnet · E zum Eingang')
          }
        if (!this.id) this.hint('Ted sucht Spuren. In den Welten zeigt der Pfeil zum nächsten Fund.')
      }
      if (key === 'dash' && (!this.ted || p.cat) && this.use(6)) {
        p.boost = 1
        p.hidden = false
      }
      if (key === 'box' && this.use(8)) p.hidden = !p.hidden
      if (key === 'rope' && this.map.hook && D(p, this.map.hook) < 7 && this.use(7)) {
        p.swing = 0.01
        p.from = p.x <= this.map.hook.x ? -1 : 1
        p.ropeStart = point(p.x, p.z, p.y)
      }
      if (key === 'glide' && this.has(9) && !p.ground) p.autoGlide = true
    }
    drop(thrown = false) {
      this.carry = false
      const p = this.martin,
        q = this.crate
      Object.assign(q, point(p.x, p.z, p.y + 0.25), { vx: 0, vz: 0, vy: 0 })
      if (thrown) {
        q.vx = Math.sin(p.yaw) * 12
        q.vz = Math.cos(p.yaw) * 12
        q.vy = 5
        q.y += 1
        this.sound('roll')
      }
    }
    nearest() {
      const p = this.p
      let best = null,
        dist = 3.1
      for (const q of this.map.spots) {
        if (q.type === 'secret' && !this.record['secret' + q.n] && this.radar <= 0) continue
        if (q.type === 'boss' && (this.boss || this.record.can9)) continue
        const d = D(p, q)
        if (d < dist && Math.abs(p.y - q.y) < (q.type === 'photo' ? 0.6 : 3.7)) {
          best = q
          dist = d
        }
      }
      if (this.crate && !p.cat && (this.carry || D(p, this.crate) < 2.1))
        return { type: 'crate', label: this.carry ? 'Ablegen · F wirft' : 'Kiste tragen · Martin solo' }
      return best
    }
    interact() {
      if (this.ride) {
        this.ride = null
        this.p.ground = false
        return
      }
      const q = this.nearest(),
        id = this.id,
        r = this.record,
        w = worlds[id],
        l = lines[id],
        npc = w.npc
      if (
        this.has(3) &&
        this.map.pads.some(
          (tile) => tile.kind === 'climb' && inside(this.p, tile, 0.9) && this.p.y < tile.y,
        ) &&
        q?.type !== 'tower'
      )
        return
      if (!q) {
        if (!this.wait) {
          this.wait = 2
          this.say(...jokes[Math.floor(this.clock / 3) % jokes.length])
        }
        return
      }
      const n = q.n
      switch (q.type) {
        case 'inside':
          if (this.boss) this.hint('Erst die Arena verlassen.')
          else if (this.ted) this.hint('Mit G vereinen, dann gemeinsam hinein.')
          else this.enter(id, true)
          break
        case 'outside':
          this.enter(id, false, true)
          break
        case 'bonus':
          if (this.rings < 3) {
            this.hint('Folge zuerst den drei leuchtenden Ringen.')
            break
          }
          r.souvenir = true
          this.event('photo')
          this.say([
            'Ted',
            id === 2
              ? 'Ein Seepferdchen! Ich nenne es Fischfrikadelle.'
              : 'Der Lichtschalter! Ich wusste, dass es hier auch nachts hell ist.',
          ])
          break
        case 'crate':
          if (this.carry) this.drop()
          else if (!this.ted) this.hint('Zweimal T für Martin solo.')
          else {
            this.carry = true
            this.use(11)
          }
          break
        case 'switch':
          if (r.can2) {
            this.hint('Alle Lichter brennen.')
            break
          }
          this.switches = n === this.switches ? n + 1 : n === 0 ? 1 : 0
          this.sound('light')
          this.hint(this.switches ? 'Lichter · ' + this.switches + ' / 3' : 'Reihenfolge 1 → 2 → 3')
          if (this.switches === 3) this.award('can', 2)
          break
        case 'lever':
          if (this.p.cat && D(this.martin, this.map.plate) < 1.9 && this.martin.ground) {
            this.lever = true
            this.hint('Lift aktiv! G zum Vereinen, dann auf die grüne Plattform.')
            this.sound('light')
          } else this.hint('Martin auf den roten Knopf stellen und mit T zu Ted wechseln.')
          break
        case 'npc':
          if (r.can0) this.say([npc, l[3]])
          else if (r.relic0) {
            this.award('can', 0)
            this.say([npc, l[2]])
          } else this.say([npc, l[0]], [npc, l[1]], ['Ted', l[11]])
          break
        case 'friend':
          this.say([q.label, l[4]], [q.label, l[5]], [q.label, l[6]], ['Martin', l[10]])
          break
        case 'guide':
          this.say(['Ted', q.label])
          break
        case 'ride':
          if (this.ted) {
            this.hint('G zum Vereinen vor der Fahrt.')
            break
          }
          this.ride = { start: this.clock, from: point(this.p.x, this.p.z, this.p.y), ...this.map.rides[0] }
          this.hint('E zum Aussteigen · Leertaste zum Abspringen')
          this.sound('light')
          break
        case 'photo':
          this.event('photo')
          break
        case 'mini':
          this.event('mini', w.games[n], n)
          break
        case 'boss':
          if (this.ted) {
            this.hint('Vor dem Kampf G zum Vereinen.')
            break
          }
          this.boss = {
            ...this.map.stops[2],
            hp: 3,
            t: 0,
            phase: 'Zielen',
            shots: [],
            ox: this.map.stops[2].x,
            oz: this.map.stops[2].z,
          }
          if (id === 7) this.crate = point(q.x + 2, q.z)
          this.say([w.boss, l[7]], ['Ted', hints[id]])
          break
        case 'secret':
          if (r['secret' + n]) this.enter(id)
          else this.hint('R zum Schnuppern.')
          break
        case 'back':
          this.enter(0)
          break
        case 'portal':
          if (!this.enter(n)) this.hint(worlds[n].cost + ' Dosen zum Öffnen')
          break
        case 'lara':
          if (r.key) this.say(['Lara', l[3]], ...jokes[1])
          else if (total(this.save, 'fish') >= 10) {
            r.key = true
            this.event('save')
            this.say(['Lara', l[2]], ['Lara', l[3]])
          } else this.say(['Lara', l[0]], ['Lara', l[1]])
          break
        case 'diana':
          if (this.save.records.slice(1).every((a) => a.can9)) {
            this.save.ending = true
            this.event('save')
            this.event('finale', finale)
          } else
            this.say(
              ['Diana', 'Besiegt meine acht Wächter. Dann reden wir über eure Dose.'],
              ['Ted', 'Gibt es wenigstens ein Pausenbrot?'],
            )
          break
        case 'cave':
        case 'tower':
          if (r.key) this.enter(worlds.filter((w) => open(this.save, w.id)).at(-1).id)
          else this.hint('Lara hat den Schlüssel für den Schnellweg.')
          break
        case 'fish':
          this.event('mini', 1, -1)
          break
        case 'arcade':
          this.event('album', 4)
          break
        case 'gallery':
          this.event('album', 1)
          break
        case 'home':
          this.event('home')
          break
        case 'train':
          this.event('album', 2)
          break
      }
    }
    move(p, dt, u) {
      const held = p === this.p ? u : {},
        map = this.map
      for (const k of ['spin', 'roll', 'boost', 'hit', 'cheer']) p[k] = Math.max(0, p[k] - dt)
      let x = held.x || 0,
        z = held.z || 0
      if (p !== this.p && this.follow) {
        const d = D(p, this.p)
        if (d > 1) {
          x = (this.p.x - p.x) / d
          z = (this.p.z - p.z) / d
        }
        if (this.p.y > p.y + 0.65 && p.ground) {
          // Ted can scramble up to his partner on high ledges.
          p.vy = Math.sqrt(2 * (this.id === 8 ? 12 : 25) * (this.p.y - p.y + 1))
          p.ground = false
        }
        const gate = map.door
        if (gate && (p.x - gate.x) * (this.p.x - gate.x) < 0 && Math.abs(p.x - gate.x) < 2) {
          const lane = p.cat ? gate.z : gate.z + Math.sign(p.z - gate.z || 1) * 5
          if (Math.abs(lane - p.z) > 0.56) {
            z = Math.sign(lane - p.z)
            x = 0
          } else z = 0
        }
      }
      p.duck = held.crouch && p.ground
      const running = held.run || p !== this.p
      const speed = p.hidden
        ? 2.8
        : p.boost
          ? 15
          : p.roll
            ? 10
            : p.swim
              ? 4
              : p.duck
                ? 2.4
                : running
                  ? 9
                  : 5.8
      if ((p.boost && !x && !z) || p.roll) {
        x = Math.sin(p.yaw)
        z = Math.cos(p.yaw)
      }
      const norm = Math.max(1, Math.hypot(x, z))
      x /= norm
      z /= norm
      const ox = p.x,
        oz = p.z,
        oy = p.y
      p.steer.steer(p, p.ice ? dt * 0.21 : dt, x * speed, z * speed, running)
      if (x || z)
        p.yaw +=
          Math.atan2(Math.sin(Math.atan2(x, z) - p.yaw), Math.cos(Math.atan2(x, z) - p.yaw)) *
          Math.min(1, dt * 19)
      p.x = clamp(p.x + p.vx * dt, -39, 39)
      p.z = clamp(p.z + p.vz * dt, -39, 39)
      if (map.room) {
        p.x = clamp(p.x, -9, 9)
        p.z = clamp(p.z, -15, 15)
        if (map.room === 'reef') {
          p.swim = true
          p.dive = false
          p.ground = false
          const goal = held.jump ? 4.8 : held.crouch ? -4.8 : 0
          p.vy += (goal - p.vy) * Math.min(1, dt * 7)
          p.y = clamp(p.y + p.vy * dt, 0.65, 9)
          p.steer.track(p, dt, Math.hypot(p.x - ox, p.z - oz), false)
          p.stride += dt * 4
          return
        }
      }
      if (p.y < 2.7)
        for (const obstacle of map.obstacles) {
          const d = D(p, obstacle)
          if (d >= obstacle.radius) continue
          const angle = d > 0.001 ? Math.atan2(p.z - obstacle.z, p.x - obstacle.x) : 0
          const steer = p !== this.p ? dt * 3 : 0
          p.x = obstacle.x + Math.cos(angle + steer) * obstacle.radius
          p.z = obstacle.z + Math.sin(angle + steer) * obstacle.radius
        }
      for (const wall of map.walls)
        if (inside(p, wall, 0.28) && p.y < wall.y && !(wall.flap && p.cat && Math.abs(p.z - wall.z) < 1.4)) {
          p.x = ox
          if (inside(p, wall, 0.28)) p.z = oz
        }
      let floor = 0,
        under = null
      p.climb = false
      p.swim = map.water.some((q) => inside(p, q)) && p.y < 0.05
      for (const q of map.pads) {
        if (q.kind === 'lift' && !this.lever && !this.record.can8) continue
        if (q.kind === 'climb' && inside(p, q, 0.9) && p.y < q.y && held.use && this.has(3)) {
          p.climb = true
          p.vy = 5
          if (!p.climbing) this.use(3)
          if (q.y - p.y < 0.13) {
            p.x = q.x
            p.z = q.z
            p.y = q.y
            p.vy = 0
          }
        }
        if (inside(p, q, 0.18) && q.y <= p.y + 0.075 && q.y > floor) {
          floor = q.y
          under = q
        }
      }
      p.climbing = p.climb
      p.glide = !!((held.jump || p.autoGlide) && p.vy < 0 && this.has(9) && !p.cat && !p.stamp && !p.ground)
      if (p.glide && !p.wasGlide) this.use(9)
      p.wasGlide = p.glide
      if (p.swing) {
        const h = map.hook
        p.swing += dt * 2.4
        const angle = Math.cos(p.swing) * 1.02
        const ease = Math.min(1, p.swing / 0.93)
        p.x = p.ropeStart.x * (1 - ease) + (h.x + p.from * Math.sin(angle) * 6) * ease
        p.z = p.ropeStart.z * (1 - ease) + h.z * ease
        p.y = p.ropeStart.y * (1 - ease) + (h.y - Math.cos(angle) * 6) * ease
        p.vy = 0
        if (p.swing > Math.PI || (!held.rope && p.swing > 0.3)) {
          p.swing = 0
          p.vy = 6
          p.vx = -p.from * 9
        }
      } else {
        if (!p.climb) p.vy -= dt * (this.id === 8 ? 12 : 25)
        if (p.glide) p.vy = Math.max(p.vy, -2.15)
        p.y += p.vy * dt
      }
      p.landedStamp = false
      if (p.y <= floor + 0.001 && p.vy <= 0) {
        if (!p.ground && p.vy < -5) this.sound(p.stamp ? 'boom' : 'land')
        p.landedStamp = !!p.stamp
        p.y = floor
        p.ground = true
        p.jumps = 0
        p.stamp = p.autoGlide = false
        p.vy = 0
        p.coyote = 0.11
        if (under?.kind === 'spring') {
          p.vy = 16
          p.ground = false
          this.sound('skill0')
        }
        if (under?.kind === 'belt') p.x += dt * 2.5
      } else {
        p.ground = false
        p.coyote = Math.max(0, p.coyote - dt)
      }
      p.balance = under?.kind === 'beam' && p.ground
      p.ice = under?.kind === 'ice' && p.ground
      p.tired = this.hp === 1 && p.ground
      p.dive = !!(p.swim && held.crouch)
      const delta = Math.hypot(ox - p.x, oz - p.z)
      p.steer.track(p, dt, delta, running)
      p.idle = delta > 0.002 || Math.abs(oy - p.y) > 0.01 ? 0 : p.idle + dt
      const step = Math.floor(p.stride / Math.PI)
      p.stride += delta * 2
      if (p === this.p && step !== Math.floor(p.stride / Math.PI) && p.ground)
        this.sound(p.swim ? 'water' : 'step')
    }
    hurt() {
      if (this.inv) return
      this.inv = 1.6
      this.p.hit = 0.55
      this.sound('hurt')
      if (--this.hp <= 0) {
        this.enter(this.id)
        this.hint('Durchatmen! Alle Funde sind gesichert.')
      }
    }
    fight(dt) {
      const b = this.boss,
        p = this.p,
        id = this.id,
        round = 3 - b.hp,
        home = { x: b.ox, z: b.oz }
      if (D(p, home) > 16) {
        this.boss = null
        this.hint('Kampf verlassen. Der Wächter wartet.')
        return
      }
      b.t += dt
      const wind = 1.5 - round * 0.2,
        start = wind + 1.1,
        end = start + 4.5 - round * 0.3
      if (b.t <= wind) {
        b.phase = 'Zielen'
        b.tx = p.x
        b.tz = p.z
        b.x += (b.ox - b.x) * dt * 4
        b.z += (b.oz - b.z) * dt * 4
      } else if (b.t < start) {
        if (b.phase === 'Zielen') {
          this.sound('boom')
          b.phase = [
            '',
            'Ansturm',
            'Salve',
            'Schneering',
            'Froststrahl',
            'Feuerwelle',
            'Steinblick',
            'Presse',
            'Sternenregen',
          ][id]
          const a = Math.atan2(b.tx - b.x, b.tz - b.z)
          if ([2, 4, 8].includes(id))
            for (let j = -1 - round; j <= 1 + round; j++) {
              const k = a + j * (id === 4 ? 0.12 : 0.34)
              b.shots.push({ x: b.x, z: b.z, vx: Math.sin(k) * 9, vz: Math.cos(k) * 9 })
            }
        }
        if (id === 1) {
          b.x += (b.tx - b.x) * dt * 4
          b.z += (b.tz - b.z) * dt * 4
        }
        b.r = (b.t - wind) * 10
        if (
          !p.hidden &&
          p.y < 1.1 &&
          ((id === 1 && D(b, p) < 2) ||
            ([3, 5, 7].includes(id) && Math.abs(D(p, b) - b.r) < 0.65) ||
            (id === 6 && D(p, b) < 6))
        )
          this.hurt()
      } else {
        b.phase = 'Angreifen!'
        b.r = 0
        const near = D(b, p) < 3.3
        const good = [
          false,
          p.spin,
          p.landedStamp,
          p.boost,
          p.jumps === 2 && p.spin,
          p.glide && p.spin,
          p.hidden,
          this.crate && D(b, this.crate) < 2.4 && Math.hypot(this.crate.vx || 0, this.crate.vz || 0) > 1,
          p.landedStamp,
        ][id]
        if (good && (near || id === 7)) {
          b.hp--
          b.t = 0
          b.shots = []
          b.phase = 'Zielen'
          this.sound('hit')
          this.inv = 1
          if (id === 7) {
            this.carry = false
            this.crate = point(b.ox + 2, b.oz + 4)
          }
          if (!b.hp) {
            this.boss = null
            this.award('can', 9)
            const won = this.save.records.slice(1).every((a) => a.can9)
            this.say(
              [worlds[id].boss, lines[id][9]],
              [
                'Ted',
                won ? 'Ab zu Diana in die Garage von TEDLAND!' : 'Eine Dose mehr. Die riecht nach Abenteuer!',
              ],
            )
          } else this.hint(lines[id][8])
        } else if (b.t > end) b.t = 0
      }
      b.shots = b.shots.filter((q) => {
        q.x += q.vx * dt
        q.z += q.vz * dt
        if (D(q, p) < 0.9 && p.y < 1.3) {
          this.hurt()
          return false
        }
        return D(q, home) < 17
      })
    }
    tick(dt, u = {}) {
      this.clock += dt
      this.save.time += dt
      this.timeHere += dt
      this.inv = Math.max(0, this.inv - dt)
      this.wait = Math.max(0, this.wait - dt)
      this.radar = Math.max(0, this.radar - dt)
      if (this.ride) {
        const ride = this.ride,
          t = this.clock - ride.start,
          wheel = ride.kind === 'wheel'
        const k = Math.min(1, t / 1.1),
          x = ride.x + (wheel ? 3.57 * Math.sin(this.clock * 0.28) : 3.5 * Math.sin(this.clock * 0.71))
        const y = wheel ? 5.11 - 3.57 * Math.cos(this.clock * 0.28) : 4.94
        this.p.x = ride.from.x * (1 - k) + x * k
        this.p.y = ride.from.y * (1 - k) + y * k
        this.p.z = ride.from.z * (1 - k) + (ride.z + (wheel ? 1.51 : 0.91)) * k
        this.p.vy = this.p.vx = this.p.vz = 0
        return
      }
      this.move(this.martin, dt, u)
      if (this.ted) {
        this.move(this.ted, dt, u)
        if (this.returning && D(this.ted, this.martin) < 1.45 && Math.abs(this.ted.y - this.martin.y) < 2) {
          this.returning = this.follow = this.activeTed = false
          this.ted = null
          this.sound('mew')
          this.hint('Wieder vereint!')
        }
      }
      const p = this.p,
        map = this.map,
        r = this.record
      const q = this.crate
      if (q) {
        if (this.carry) Object.assign(q, point(this.martin.x, this.martin.z, this.martin.y + 2.2))
        else if (q.y > 0 || q.vy > 0) {
          q.x = clamp(q.x + (q.vx || 0) * dt, -38, 38)
          q.z = clamp(q.z + (q.vz || 0) * dt, -38, 38)
          q.vy = (q.vy || 0) - 18 * dt
          q.y += q.vy * dt
          if (q.y <= 0) {
            q.y = q.vy = q.vx = q.vz = 0
          }
        }
      }
      if (!this.id) return
      if (map.room) {
        const ring = map.rings[this.rings]
        if (ring && D(p, ring) < 1.65 && Math.abs(p.y - ring.y) < 1.5) {
          this.rings++
          this.sound('light')
          this.hint(this.rings === 3 ? 'Alle Ringe! E an der Fotokiste.' : this.rings + ' / 3 Ringe')
        }
        return
      }
      const d = map.stops[3]
      if (!r.can8 && D(p, d) < 7.8 && !this.trialTip) {
        this.trialTip = true
        this.hint(MT.trials[this.id])
      } else if (D(p, d) > 10) this.trialTip = false
      if (!r.can8) {
        const near = D(p, d) < 2.35
        if (
          [
            false,
            near && p.landedStamp,
            near && p.boost,
            near && p.y >= 5.95 && p.climb,
            near && p.swing,
            near && p.glide && p.y > 2,
            near && p.hidden,
            this.lever && !this.ted && p.y >= 3 && D(p, { x: d.x, z: d.z - 6 }) < 2,
            !this.carry && q && D(q, d) < 2 && q.y === 0,
          ][this.id]
        )
          this.award('can', 8)
      }
      for (const item of map.items) {
        if (r[item.key] || D(p, item) > 1.32 || Math.abs(p.y - item.y) > 1.65) continue
        if (item.type === 'summit') {
          if (p.ground && p.y > 7) this.award('can', 1)
        } else this.award(item.type, item.n)
      }
      for (const s of map.stops)
        if (D(p, s) < 6 && !r['zone' + s.i]) {
          r['zone' + s.i] = true
          this.seenArea = s.i
          this.look = 1.3
          this.event('area', s)
        }
      this.look = Math.max(0, this.look - dt)
      for (const f of map.foes) {
        f.stun = Math.max(0, f.stun - dt)
        if (f.stun) continue
        const dist = D(f, p)
        if (dist < 2.6 && (p.spin || p.landedStamp || p.roll || p.boost)) {
          f.stun = 12
          this.sound('hit')
          this.hp = Math.min(this.maxHp, this.hp + 1)
          continue
        }
        const goal = dist < 6 && !p.hidden && !this.boss ? p : { x: f.ox + Math.cos(this.clock) * 2, z: f.oz }
        const k = dt * Math.min(2, 2.1 / Math.max(0.1, D(f, goal)))
        f.x += (goal.x - f.x) * k
        f.z += (goal.z - f.z) * k
        if (dist < 1.05 && p.y < 1 && !p.hidden && !this.boss) this.hurt()
      }
      if (this.boss) this.fight(dt)
    }
    target() {
      return [
        ...this.map.spots.filter((q) => q.type === 'secret' && !this.record['secret' + q.n]),
        ...this.map.items.filter((q) => q.type !== 'fish' && q.type !== 'summit' && !this.record[q.key]),
      ].sort((a, b) => D(this.p, a) - D(this.p, b))[0]
    }
  }
  Object.assign(MT, { Adventure, fresh, count, total, percent, open, maxWorld, canNames, clamp })
})()
