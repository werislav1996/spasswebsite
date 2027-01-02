;(() => {
  const { worlds, lines, jokes, skills, specials, course, distance: D, point, inside, hints, finale } = MT
  const clamp = (x, a, b) => Math.max(a, Math.min(b, x))
  const fresh = () => ({
    version: 2,
    time: 0,
    world: 0,
    visited: [0],
    records: worlds.map(() => ({})),
    badges: [],
    trained: [],
    ending: false,
  })
  const limits = {
    can: 13,
    fish: 100,
    cat: 5,
    relic: 3,
    secret: 3,
    portrait: 3,
    heart: 1,
    pack: 1,
    post: 1,
  }
  const categories = Object.keys(limits)
  const quota = (id, k) => (!id ? 0 : k === 'heart' ? id % 2 : k === 'pack' ? 1 - (id % 2) : limits[k])
  const goals = Object.fromEntries(
    categories.map((k) => [k, worlds.reduce((n, w) => n + quota(w.id, k), 0)]),
  )
  const full = Object.values(goals).reduce((n, x) => n + x, 0)
  const count = (r, k) => {
    let n = 0
    for (let i = 0; i < limits[k]; i++) if (r[k + i] === true) n++
    return n
  }
  const total = (s, k) =>
    s.records.slice(1).reduce((n, r, i) => n + Math.min(quota(i + 1, k), count(r, k)), 0)
  const found = (s) => categories.reduce((n, k) => n + total(s, k), 0)
  const percent = (s) => Math.floor((100 * found(s)) / full)
  function restore(data) {
    if (!data || !Array.isArray(data.records) || ![1, 2].includes(data.version)) return null
    const s = { ...fresh(), ...data, version: 2 }
    s.records = worlds.map(({ id }) => {
      const r = data.records[id]
      return r && typeof r === 'object' && !Array.isArray(r) ? { ...r } : {}
    })
    for (const [k, max] of [
      ['visited', worlds.length],
      ['trained', skills.length],
      ['badges', MT.games.length],
    ]) {
      s[k] = [
        ...new Set(
          (Array.isArray(s[k]) ? s[k] : []).filter((n) => Number.isInteger(n) && n >= 0 && n < max),
        ),
      ]
    }
    if (!s.visited.includes(0)) s.visited.unshift(0)
    if (!Number.isFinite(s.time) || s.time < 0) s.time = 0
    if (!Number.isInteger(s.world) || !worlds[s.world] || !open(s, s.world)) s.world = 0
    return s
  }
  const maxWorld = (s) => Math.max(...s.visited)
  const open = (s, i) => total(s, 'can') >= worlds[i].cost
  const swingTrial = { start: 2.75, goal: 1.25, height: 0.55 }
  const smooth = (t) => t * t * (3 - 2 * t)
  function stopCoast(p) {
    if (!p.coast) return
    p.coast = false
    p.vx = p.vz = 0
  }
  function landingSound(p, q) {
    if (p.swim) return 'splash'
    if (p.stamp) return 'boom'
    if (['mill', 'pier', 'shelf'].includes(q?.scenery) || ['raft', 'island'].includes(q?.kind)) return 'wood'
    if (['fair', 'shaft'].includes(q?.scenery) || ['belt', 'duct', 'lift'].includes(q?.kind)) return 'metal'
    return 'land'
  }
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
    swing: null,
    coast: false,
    footing: false,
    land: 0,
    ledge: 0,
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
    'Weltauftrag',
    'Hausprüfung',
    'Verborgener Bewohner',
  ]
  class Adventure {
    constructor(save, notify = () => {}) {
      this.save = save
      this.emit = notify
      this.special = 2
      this.clock = 0
      this.enter(save.world, false, false, true)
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
    enter(id, room = false, exit = false, resume = false) {
      if (!worlds[id] || !open(this.save, id)) return false
      const past = this.map
      this.id = this.save.world = id
      this.map = room === 'arena' ? MT.arena(id) : room ? MT.room(id, room) : course(id)
      for (const q of this.map.spots) {
        if (['npc', 'friend', 'guest'].includes(q.type)) this.map.obstacles.push({ ...q, radius: 1.08 })
      }
      if (exit && past) {
        const door = this.map.spots.find((q) =>
          past.arena
            ? q.type === 'boss'
            : past.vault
              ? q.type === 'seal'
              : q.type === 'inside' && (q.room || 'house') === past.entrance,
        )
        if (door) this.map.spawn = point(door.x, door.z + 1.55, door.y)
      } else if (resume && this.save.checkpoint?.id === id) {
        const flag = this.map.spots.find((q) => q.type === 'flag' && q.n === this.save.checkpoint.n)
        if (flag) this.map.spawn = point(flag.x, flag.z)
      }
      this.rings = 0
      this.boss = null
      this.booth = this.lastLedge = null
      this.retryTime = 0
      this.timer = this.route = this.cooldown = this.tide = this.recall = 0
      this.flying = this.flight = null
      this.driving = this.pushed = this.sealTip = this.tideTip = this.tiny = false
      if (this.map.block && !room && this.record.can10) this.map.block.z = this.map.block.to
      this.maxHp =
        (id === 8 || this.save.visited.includes(8) ? 6 : 5) + Math.floor(total(this.save, 'heart') / 2)
      this.hp = this.maxHp
      this.martin = hero(this.map.spawn)
      this.ted = null
      this.activeTed = false
      this.radar = 0
      this.inv = 0
      this.switches = id === 7 ? MT.shiftCount(this.record) : 0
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
      if (this.map.vault) this.award('secret', 2)
      this.event('save')
      return true
    }
    heartHint() {
      if (total(this.save, 'heart') % 2 === 0) return 'Herzpaar komplett · mehr Lebensenergie!'
      const missing = this.save.visited.filter(id => quota(id, 'heart') && !this.save.records[id].heart0)
      return missing.length
        ? 'Passendes Herz · ' + missing.map(id => worlds[id].title).join(' oder ')
        : 'Ein halbes Herz · such in einer neuen Welt weiter!'
    }
    award(k, n) {
      if (!Number.isInteger(n) || n < 0 || !(n < quota(this.id, k))) return false
      const key = k + n
      if (this.record[key]) return false
      this.record[key] = true
      if (k === 'heart') {
        if (total(this.save, 'heart') % 2 === 0) {
          this.maxHp++
          this.hp = this.maxHp
        }
        this.hint(this.heartHint())
      }
      this.event('collect', k, n)
      this.event('save')
      if (k === 'can') {
        this.hp = this.maxHp
        this.p.cheer = 0.8
        this.hint('Goldene Dose · ' + this.taskName(n))
      }
      if (k === 'cat' && count(this.record, 'cat') === 5) this.award('can', 4)
      if (k === 'fish' && count(this.record, 'fish') === 70) this.award('can', 5)
      if (k === 'relic') this.hint(worlds[this.id].relics[n] + ' gefunden!')
      return true
    }
    taskName(n) {
      const j = MT.journeys[this.id]
      if (n === 0) return worlds[this.id].relics[0] + ' zurückbringen'
      if (n === 2) return j.lights[0]
      return [j.job, j.building, j.guest][n - 10] || canNames[n]
    }
    winMini(n, game) {
      if (
        !Number.isInteger(game) ||
        !MT.games[game] ||
        (n !== -1 &&
          (this.booth !== n ||
            !(n === 0 || n === 1) ||
            !this.id ||
            this.map.room ||
            worlds[this.id].games[n] !== game))
      )
        return
      if (!this.save.badges.includes(game)) this.save.badges.push(game)
      if (this.id && n >= 0) {
        this.award('can', 6 + n)
        this.booth = null
      }
      this.event('save')
    }
    cycle() {
      do {
        this.special = specials[(specials.indexOf(this.special) + 1) % specials.length]
      } while (!this.has(this.special))
      this.hint('Ted · ' + skills[this.special][0])
    }
    use(i, cue = 'skill' + i) {
      if (!this.has(i)) return false
      if (cue) this.sound(cue)
      if (!this.save.trained.includes(i)) this.save.trained.push(i)
      this.event('learned', i)
      return true
    }
    grab(p) {
      const h = this.map.hook
      if (!h || p.swing || this.carry || this.returning || D(p, h) >= 7 || !this.use(7, null)) return
      const dx = p.x - h.x, dz = p.z - h.z, radius = Math.hypot(dx, dz)
      // Swing in the vertical plane through the actual catch, including diagonal approaches.
      p.swing = {
        start: point(p.x, p.z, p.y),
        dip: p.dive ? 1.61 : p.swim ? 0.525 : 0,
        from: Math.sign(dx),
        nx: radius ? dx / radius : 0,
        nz: radius ? dz / radius : 0,
        amplitude: Math.asin(Math.min(0.86, radius / 6)),
        time: 0, pull: 0, vx: 0, vy: 0, vz: 0,
        eligible: Math.abs(dx) >= swingTrial.start,
        crossed: false,
      }
      p.ground = p.swim = p.dive = p.footing = p.coast = p.hidden = false
      p.climb = p.glide = p.autoGlide = p.stamp = p.landedStamp = p.duck = false
      p.support = p.takeoff = p.climbPad = null
      p.spin = p.roll = p.boost = p.land = p.ledge = p.idle = p.coyote = 0
      p.vx = p.vy = p.vz = 0
      p.jumps = Math.max(1, p.jumps)
    }
    release(p) {
      const s = p.swing
      if (!s) return
      const scale = 16 / Math.max(16, Math.hypot(s.vx, s.vy, s.vz))
      p.vx = s.vx * scale
      p.vy = s.vy * scale
      p.vz = s.vz * scale
      p.swing = null
      p.coast = true
      this.sound('release')
    }
    pendulum(p, dt, held) {
      const s = p.swing, h = this.map.hook
      s.time += dt
      const phase = Math.min(Math.PI, 2.7 * s.time)
      const angle = s.amplitude * Math.cos(phase)
      const radius = 6 * Math.sin(angle), drop = 6 * Math.cos(angle)
      const pull = smooth(Math.min(1, s.time / 0.28))
      if (s.pull < 1 && pull === 1) this.sound('tension')
      s.pull = pull
      p.x = s.start.x + (h.x + s.nx * radius - s.start.x) * pull
      p.z = s.start.z + (h.z + s.nz * radius - s.start.z) * pull
      p.y = s.start.y + (h.y - drop - s.start.y) * pull
      // Only angular motion contributes momentum. Never launch with the take-up of the thread.
      const rate = phase === Math.PI ? 0 : -2.7 * s.amplitude * Math.sin(phase) * pull
      p.vx = s.vx = s.nx * drop * rate
      p.vz = s.vz = s.nz * drop * rate
      p.vy = s.vy = radius * rate
      if (s.nx || s.nz) {
        const turn = Math.atan2(-s.nx, -s.nz) - p.yaw
        p.yaw += Math.atan2(Math.sin(turn), Math.cos(turn)) * (1 - Math.exp(-dt * 12))
      }
      p.steer.track(p, dt, 0, false)
      if (s.eligible && s.from * (p.x - h.x) <= 0) s.crossed = true
      if (!held || phase === Math.PI) this.release(p)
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
          12: 'throw',
        }[this.special]
      if (
        key === 'retry' &&
        this.retryTime > 0 &&
        this.lastLedge &&
        !this.ted &&
        !this.ride &&
        !this.driving &&
        !this.flight &&
        !this.boss
      ) {
        this.martin = hero(this.lastLedge)
        this.martin.support = this.lastLedge
        this.retryTime = 0
        this.sound('light')
        return
      }
      if (this.flight) return
      if (p.swing && key !== 'split' && key !== 'join') return
      if (this.driving) {
        if (key === 'use' || key === 'jump') {
          this.driving = false
          this.sound('land')
        }
        return
      }
      if (key === 'throw' && !this.cooldown && (!this.ted || p.cat) && this.use(12)) {
        const improved = this.save.records[2].pack0
        this.cooldown = improved ? 0.2 : 0.46
        this.flying = {
          x: p.x,
          y: p.y + 1.18,
          z: p.z,
          vx: Math.sin(p.yaw) * 19,
          vz: Math.cos(p.yaw) * 19,
          life: improved ? 1.5 : 0.94,
        }
        p.toss = 0.32
      }
      if (key === 'use') {
        this.interact()
        if (this.ride || this.flight) stopCoast(p)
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
      if (key === 'split' && (this.tiny || (this.boss && this.id !== 7)))
        return this.hint('Hier bleibt das Duo zusammen.')
      if (key === 'split' && this.has(10)) {
        this.release(p)
        this.retryTime = 0
        if (!this.ted) {
          this.ted = hero(this.martin, true)
          this.ted.yaw = p.yaw
          this.ted.ground = p.ground
          this.ted.vy = p.vy
          if (p.coast) Object.assign(this.ted, { coast: true, vx: p.vx, vz: p.vz, coyote: 0 })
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
        this.release(p)
        if (this.carry) this.drop()
        this.activeTed = false
        this.follow = true
        this.recall = 0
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
        this.radar = this.save.records[6].pack0 ? 10 : 5
        this.use(4)
        for (const q of this.map.spots)
          if (q.type === 'secret' && D(p, q) < 4) {
            this.award('secret', q.n)
            if (!q.n) this.award('can', 3)
            else this.hint(MT.sealHint(this))
          }
        if (!this.id) this.hint('Ted sucht Spuren. In den Welten zeigt der Pfeil zum nächsten Fund.')
      }
      if (key === 'dash' && (!this.ted || p.cat) && this.use(6)) {
        p.boost = this.save.records[8].pack0 ? 1.28 : 1
        p.hidden = false
      }
      if (key === 'box' && !this.ted && this.use(8)) p.hidden = !p.hidden
      if (key === 'rope') this.grab(p)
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
        if (q.type === 'secret' && q.n === 1) continue
        if (q.type === 'seal' && !this.record.secret1 && !this.radar) continue
        if (q.type === 'guest' && !this.lever) continue
        if (q.type === 'shortcut' && !this.lever) continue
        if (q.type === 'secret' && !this.record['secret' + q.n] && this.radar <= 0) continue
        if (q.type === 'boss' && (this.boss || this.record.can9)) continue
        if (this.lever && ['shrink', 'latch'].includes(q.type)) continue
        const d = D(p, q)
        if (d < dist && Math.abs(p.y - q.y) < (['photo', 'prize', 'bonus'].includes(q.type) ? 0.9 : 3.7)) {
          best = q
          dist = d
        }
      }
      if (
        this.map.block &&
        this.p.y < 2 &&
        D(p, this.map.block) < 2.5 &&
        this.map.block.z > this.map.block.to
      )
        return { type: 'push', label: 'halten · Gemeinsam schieben' }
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
      if (
        this.map.block &&
        this.map.block.z > this.map.block.to &&
        this.p.y < 2 &&
        D(this.p, this.map.block) < 3
      ) {
        this.hint('E halten und gemeinsam zur Pfote schieben.')
        return
      }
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
        case 'cannon':
          if (q.type === 'cannon' && this.p.y >= q.y - 0.5) {
            MT.interactRoute(this, q)
            break
          }
          if (q.y > 0 && this.p.y < q.y - 0.5) return this.hint('Zuerst an Deck springen.')
          if (this.boss) this.hint('Erst die Arena verlassen.')
          else if (this.ted) this.hint('Mit G vereinen, dann gemeinsam hinein.')
          else this.enter(id, q.room || 'house')
          break
        case 'outside':
          this.enter(id, false, true)
          break
        case 'prize':
        case 'rune':
        case 'shrink':
        case 'latch':
          MT.roomAction(this, q)
          break
        case 'bonus':
          if (this.rings < 3) {
            this.hint('Folge zuerst den drei leuchtenden Ringen.')
            break
          }
          if (this.map.room === 'fridge') this.award('can', 11)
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
          if (MT.journeys[id].lights[2](this, n)) MT.switchLight(this, n)
          else this.hint(MT.journeys[id].lights[1])
          break
        case 'lever':
          if (this.p.cat && D(this.martin, this.map.plate) < 1.9 && this.martin.ground) {
            this.lever = true
            this.hint('Lift aktiv! G zum Vereinen, dann auf die grüne Plattform.')
            this.sound('light')
          } else this.hint('Martin auf den roten Knopf stellen und mit T zu Ted wechseln.')
          break
        case 'npc': {
          this.award('portrait', 0)
          const from = id === 1 ? 8 : id - 1
          if (this.save.records[from].can10 && !r.post0) {
            this.award('post', 0)
            const returned = r.relic0 && this.award('can', 0)
            this.say(
              ...(returned ? [[npc, l[2]]] : []),
              [npc, MT.journeys[from].mail + '! Genau das hat mir noch gefehlt.'],
              ['Martin', 'Versandkosten?'],
              ['Ted', 'Eine Unterschrift. Und ein Sandwich.'],
            )
            break
          }
          if (r.can0) {
            const j = MT.journeys[id]
            if (!r.can10)
              this.say(
                [npc, l[3]],
                [npc, j.task],
                [
                  'Ted',
                  id === 1
                    ? 'Ich fahre. Du machst das Motorengeräusch.'
                    : 'Martin, dein Feierabend rückt in weite Ferne.',
                ],
              )
            else if (!r.can11)
              this.say(
                [npc, j.building + ' · ' + j.indoor],
                ['Martin', 'Gibt es anschliessend Mittagessen?'],
                ['Ted', 'Für einen von uns.'],
              )
            else this.say([npc, l[3]])
          } else if (r.relic0) {
            this.award('can', 0)
            this.say([npc, l[2]])
          } else this.say([npc, l[0]], [npc, l[1]], ['Ted', l[11]])
          break
        }
        case 'friend': {
          this.award('portrait', 1)
          const j = MT.journeys[id]
          if (r.can10) {
            this.say(
              [q.label, j.after],
              [
                q.label,
                'Bringt das nach ' + worlds[j.to].entry + ' zu ' + worlds[j.to].npc + '. ' + j.mail + '!',
              ],
            )
            break
          }
          this.say(
            [q.label, l[4]],
            [q.label, l[5]],
            [q.label, l[6]],
            ['Martin', l[10]],
            [q.label, j.before],
            [q.label, j.task],
          )
          break
        }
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
          this.booth = n
          this.event('mini', w.games[n], n)
          break
        case 'boss':
          if (this.ted) {
            this.hint('Vor dem Kampf G zum Vereinen.')
            break
          }
          this.enter(id, 'arena')
          this.boss = MT.startBoss(this)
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
        default:
          MT.interactRoute(this, q)
      }
    }
    move(p, dt, u) {
      const held = p === this.p ? u : {},
        map = this.map
      for (const k of ['spin', 'roll', 'boost', 'hit', 'cheer', 'toss'])
        p[k] = Math.max(0, (p[k] || 0) - dt)
      if (p.swing) {
        this.pendulum(p, dt, held.rope)
        return
      }
      if (p.land) {
        p.landTime = Math.max(0, p.landTime - dt)
        p.land = p.ground ? p.impact * smooth(p.landTime / p.landDuration) : 0
      }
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
      const speed = this.driving
        ? 12
        : p.balance && !running
          ? 4.2
          : p.hidden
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
      if (p.coast) {
        // In flight, input can turn the velocity gradually. An idle stick does not brake.
        if (x || z) {
          const dx = x * speed - p.vx, dz = z * speed - p.vz
          const amount = Math.min(1, (dt * 15 * Math.hypot(x, z)) / Math.max(0.001, Math.hypot(dx, dz)))
          p.vx += dx * amount
          p.vz += dz * amount
        }
      } else p.steer.steer(p, p.ice ? dt * 0.21 : dt, x * speed, z * speed, running)
      if (x || z)
        p.yaw +=
          Math.atan2(Math.sin(Math.atan2(x, z) - p.yaw), Math.cos(Math.atan2(x, z) - p.yaw)) *
          Math.min(1, dt * 19)
      p.x = clamp(p.x + p.vx * dt, -39, 39)
      p.z = clamp(p.z + p.vz * dt, -39, 39)
      if (Math.abs(p.x) === 39 || Math.abs(p.z) === 39) stopCoast(p)
      if (map.arena) {
        p.x = clamp(p.x, -11.5, 11.5)
        p.z = clamp(p.z, -11.5, 11.5)
      } else if (map.room) {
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
      if (map.block) {
        const before = p.z
        MT.push(this, p, dt, held, oz)
        if (p.z !== before) stopCoast(p)
      }
      if (p.y < 2.7)
        for (const obstacle of map.obstacles) {
          const d = D(p, obstacle)
          if (d >= obstacle.radius) continue
          stopCoast(p)
          const angle = d > 0.001 ? Math.atan2(p.z - obstacle.z, p.x - obstacle.x) : 0
          const steer = p !== this.p ? dt * 3 : 0
          p.x = obstacle.x + Math.cos(angle + steer) * obstacle.radius
          p.z = obstacle.z + Math.sin(angle + steer) * obstacle.radius
        }
      for (const wall of map.walls)
        if (
          inside(p, wall, 0.28) &&
          p.y < wall.y &&
          !(wall.flap && (p.cat || this.tiny) && Math.abs(p.z - wall.z) < 1.4 && p.y < 0.75)
        ) {
          p.x = ox
          if (inside(p, wall, 0.28)) p.z = oz
          stopCoast(p)
        }
      let floor = 0,
        under = null
      const priorClimb = p.climbPad
      p.climbPad = null
      p.climb = false
      p.ledge = 0
      const wet = map.water.some((q) => inside(p, q))
      if (wet) floor = this.tide
      p.swim = wet && p.y <= floor + 0.05
      if (map.ramp && inside(p, map.ramp)) {
        const ramp = map.ramp,
          y = (0.5 - (p.z - ramp.z) / ramp.d) * ramp.h
        if (p.boost || p.y >= y - 0.015) floor = Math.max(floor, y)
        else if (p.ground && z < 0) {
          p.z = oz
          p.vz = 0
        }
      }
      // Hay bales have moved both feet before ox/oz were taken. Count only
      // additional displacement applied during this step as ground transport.
      let carriedX = 0, carriedZ = 0
      if (map.arena) {
        const before = p.z
        MT.conveyor(this, p, dt)
        carriedZ = p.z - before
      }
      for (const q of map.pads) {
        if (q.off || (q.kind === 'lift' && !this.lever && (map.room || !this.record.can8))) continue
        if (q.kind === 'climb' && inside(p, q, 0.9) && p.y < q.y && held.use && this.has(3)) {
          stopCoast(p)
          if (priorClimb !== q) {
            this.use(3, null)
            p.stride = 0
          }
          p.climb = true
          p.climbPad = q
          p.vx = p.vz = 0
          p.yaw = Math.PI
          p.y = Math.min(q.y, oy + dt * 5)
          if (q.y - p.y < 1e-8) p.y = q.y
          p.vy = p.y === q.y ? 0 : 5
          p.ledge = clamp(1 - (q.y - p.y), 0, 1)
          const reach = 1 - Math.exp(-dt * 24)
          p.x += (q.x - p.x) * reach
          const face = q.z + q.d / 2 + 0.52
          p.z += (face - p.z) * reach
          if (p.ledge) p.z = face - 1.3 * smooth(p.ledge)
        }
        if (inside(p, q, 0.18) && q.y <= p.y + 0.075 && q.y > floor) {
          floor = q.y
          under = q
          p.swim = false
        }
      }
      p.glide = !!((held.jump || p.autoGlide) && p.vy < 0 && this.has(9) && !p.cat && !p.stamp && !p.ground)
      if (p.glide && !p.wasGlide) this.use(9)
      p.wasGlide = p.glide
      if (!p.climb) {
        p.vy -= dt * (this.boss?.gravity || (this.id === 8 ? 12 : 25))
        if (p.glide) p.vy = Math.max(p.vy, this.save.records[4].pack0 ? -1.55 : -2.15)
        if (
          p.glide &&
          this.id === 5 &&
          !map.room &&
          Math.abs(p.x + 21) < 3 &&
          p.z > 7 &&
          p.z < 24 &&
          p.y < 4
        )
          p.vy = -0.38
        p.y += p.vy * dt
      }
      p.landedStamp = false
      const wasGrounded = p.ground
      if (p.y <= floor + 0.001 && p.vy <= 0) {
        stopCoast(p)
        p.swim = wet && !under && floor === this.tide
        if (!wasGrounded && !p.climb && p.vy < -1 && under?.kind !== 'spring') {
          p.land = p.impact = clamp(-p.vy / 16, 0.16, 1)
          p.landTime = p.landDuration = 0.08 + 0.07 * p.impact
          this.sound(landingSound(p, under))
        }
        p.landedStamp = !!p.stamp
        p.y = floor
        p.ground = true
        p.jumps = 0
        p.stamp = p.autoGlide = false
        p.vy = 0
        p.coyote = 0.11
        p.takeoff = under
        if (under?.kind === 'spring') {
          p.vy = 16
          p.ground = false
          this.sound('skill0')
        }
        if (under?.kind === 'belt') {
          const before = p.x
          p.x = clamp(p.x + dt * under.beltSpeed, -39, 39)
          carriedX = p.x - before
        }
      } else {
        p.ground = false
        p.coyote = Math.max(0, p.coyote - dt)
      }
      if (!this.ted && !map.arena && p === this.p && p.ground) {
        if (under && under.y >= 2 && !['spring', 'belt', 'lift'].includes(under.kind)) {
          this.lastLedge = under
          this.retryTime = 0
        } else if (!under && this.lastLedge && oy > floor && p.y <= floor && !this.driving && !this.carry) {
          this.retryTime = 4
          this.hint('Ted · Die Landung üben wir noch. Zurück mit Z oder im Album.')
        }
      }
      p.support = p.ground ? under : null
      p.balance = under?.kind === 'beam' && p.ground
      p.ice = (under?.kind === 'ice' || (map.arena && this.boss?.slip)) && p.ground
      p.tired = this.hp === 1 && p.ground
      p.dive = !!(p.swim && held.crouch)
      const delta = Math.hypot(p.x - ox - carriedX, p.z - oz - carriedZ)
      p.footing = wasGrounded && p.ground && !p.climb && delta > 0.00001
      p.steer.track(p, dt, p.footing ? delta : 0, running)
      p.idle = p.footing || !p.ground || p.climb ? 0 : p.idle + dt
      // Hand contact is at maximum reach, half a phase before the next diagonal.
      const offset = p.climb ? 0.5 : 0
      const step = Math.floor(p.stride / Math.PI + offset + 1e-8)
      if (p.climb) p.stride += (p.y - oy) * Math.PI
      else if (p.footing) p.stride += delta * 2
      if (p === this.p && step !== Math.floor(p.stride / Math.PI + offset + 1e-8))
        this.sound(p.climb ? 'grip' : p.swim ? 'water' : 'step')
    }
    hurt() {
      if (this.inv) return
      this.inv = 1.6
      this.p.hit = 0.55
      this.sound('hurt')
      if (--this.hp <= 0) {
        const id = this.id,
          arena = this.map.arena
        this.enter(id, false, !!arena, !arena)
        this.hint('Ted · Beim nächsten Mal trage ich dich. Vielleicht.')
      } else if (!this.wait && !this.boss) {
        this.wait = 6
        this.hint(this.hp % 2 ? 'Ted · Der Boden hat angefangen!' : 'Ted · Meine Notration hat eine Delle.')
      }
    }
    fight(dt) {
      MT.fightBoss(this, dt)
    }
    tick(dt, u = {}) {
      this.clock += dt
      this.save.time += dt
      this.timeHere += dt
      this.inv = Math.max(0, this.inv - dt)
      this.retryTime = Math.max(0, this.retryTime - dt)
      if (!this.retryTime && this.martin.ground && this.martin.y < 0.1) this.lastLedge = null
      this.wait = Math.max(0, this.wait - dt)
      this.radar = Math.max(0, this.radar - dt)
      if (this.flight) {
        const f = this.flight,
          t = Math.min(1, (f.t += dt / 2.4))
        this.p.x = f.from.x * (1 - t) + f.to.x * t
        this.p.z = f.from.z * (1 - t) + f.to.z * t
        this.p.y = f.from.y * (1 - t) + f.to.y * t + f.height * Math.sin(t * Math.PI)
        this.p.ground = false
        this.p.vx = this.p.vz = this.p.vy = 0
        if (t === 1) {
          this.flight = null
          this.sound(this.id === 2 ? 'water' : 'land')
        }
        return
      }
      if (this.id === 2 && !this.map.room) this.tide = 0.42 + 0.39 * Math.sin(this.clock * 0.78)
      for (const q of this.map.pads)
        if (q.motion) {
          const x = q.motion.x + q.motion.range * Math.sin(this.clock * 1.3 + q.z)
          for (const p of [this.martin, this.ted]) if (p?.support === q) p.x += x - q.x
          q.x = x
        }
      MT.projectile(this, dt)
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
        if (this.returning && (this.recall += dt) > 4.5 && (!this.map.vault || this.lever)) {
          Object.assign(this.ted, point(this.martin.x, this.martin.z, this.martin.y))
        }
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
      if (map.arena) {
        this.fight(dt)
        return
      }
      if (map.room) {
        if (MT.roomTick(this, dt)) return
        const ring = map.rings[this.rings]
        if (ring && D(p, ring) < 1.65 && Math.abs(p.y - ring.y) < 1.5) {
          this.rings++
          this.sound('light')
          this.hint(this.rings === 3 ? 'Alle Ringe! E an der Kiste.' : this.rings + ' / 3 Ringe')
        }
        return
      }
      MT.fieldTick(this, dt)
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
            p.swing?.crossed && !this.ted && p.y > swingTrial.height &&
              (map.hook.x - p.x) * p.swing.from >= swingTrial.goal,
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
        const goal =
          dist < 6 && !p.hidden && !this.boss ? p : { x: f.ox + Math.cos(this.clock) * 2, z: f.oz }
        const k = dt * Math.min(2, 2.1 / Math.max(0.1, D(f, goal)))
        const next = point(f.x + (goal.x - f.x) * k, f.z + (goal.z - f.z) * k)
        if (
          !map.obstacles.some((q) => D(q, next) < q.radius) &&
          !map.walls.some((q) => inside(next, q, 0.4))
        ) {
          f.x = next.x
          f.z = next.z
        }
        if (dist < 1.05 && p.y < 1 && !p.hidden && !this.boss) {
          this.hurt()
          if (this.map !== map) return
        }
      }
    }
    target() {
      return [
        ...this.map.spots.filter((q) => q.type === 'secret' && !this.record['secret' + q.n]),
        ...this.map.items.filter((q) => q.type !== 'fish' && q.type !== 'summit' && !this.record[q.key]),
      ].sort((a, b) => D(this.p, a) - D(this.p, b))[0]
    }
  }
  Object.assign(MT, {
    swingTrial,
    restore,
    limits,
    quota,
    categories,
    goals,
    found,
    full,
    Adventure,
    fresh,
    count,
    total,
    percent,
    open,
    maxWorld,
    canNames,
    clamp,
  })
})()
