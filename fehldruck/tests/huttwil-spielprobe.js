// Nur im Browser-Test. Eine Eingabefolge pro Spielschritt läuft vor der
// unveränderten Steuerung. Weder Leben noch Treffer oder Missionsziele setzen.
() => {
  const c = huttwilTest,
    { player: p, missions: m, vehicles: v, infantry: a, flight: fl } = c
  const { abs, hypot, sin, cos, atan2, min, max, round } = Math
  const basis = m.get('brocki'),
    br = c.innen.raeume.find((q) => q.key === 'brocki')
  const dist = (q, u = p) => hypot(q.x - u.x, q.z - u.z)
  const angle = (x) => atan2(sin(x), cos(x))
  const clamp = (x, d = 1) => max(-d, min(x, d))
  const yaw = (q, u = p) => atan2(q.x - u.x, u.z - q.z)
  const ort = (q, d = 0) => ({ x: q.x, y: q.y + d, z: q.z })
  const leben = () => [p.hp, p.armor, v.current?.hp]
  const art = (u) => (u.hostile ? u.name : u.kind)
  const live = () => [...a.units.filter((u) => u.hp > 0), ...v.list.filter((u) => u.hp > 0 && u.hostile)]
  const feinde = () =>
    live()
      .filter((u) => u.story)
      .sort((a, b) => dist(a) - dist(b))
  const ziel = (u) => ort(u, u.hostile ? u.h * 0.5 : 1.35 - (u.crouch || 0) * 0.5)
  const kurz = (q) => q && [art(q), q.hp, round(dist(q)), q.layer || q.mode, q.story ?? '']
  const pos = (q) => [q.x, q.y, q.z].map((x) => round(x * 10) / 10)
  const jetzt = () => [
    c.phase,
    round(c.time * 10) / 10,
    leben(),
    pos(p),
    m.story?.status() ?? m.bases().length,
    c.arsenal.status.ammo,
    feinde().map(kurz).slice(0, 6),
  ]
  // Die eigentliche Tastenbelegung und der Touch-Controller bleiben aktiv.
  const merge = (window.altPad ??= c.pad.merge.bind(c.pad))
  let input
  c.pad.merge = (...args) => {
    const signal = merge(...args)
    if (input) Object.assign(signal, input)
    return signal
  }
  function tick(i = {}, dt = 0.05) {
    if (!c.paused) {
      input = i
      stepper(dt)
      input = null
    }
  }
  function lauf(dauer, steuerung = () => ({}), ende = () => false, dt = 0.05) {
    for (let j = 0; j < round(dauer / dt) && !c.paused && !ende(); j++) tick(steuerung(j), dt)
    draw0()
    return jetzt()
  }
  const sehen = (u, o = ort(p, p.eye ?? 1.65)) => c.visible(o, ziel(u))
  const fussZiel = (u, d = 1.35) => {
    const w = atan2(u.y + d - (p.y + (p.eye ?? 1.65)), dist(u))
    return { dx: clamp(angle(yaw(u) - p.yaw), 0.28), dy: clamp(w - p.pitch, 0.2) }
  }
  function schutz(kandidaten = live().filter((u) => !u.hostile && dist(u) < 45)) {
    const s = c.arsenal.status
    if (!s.ammo) return { reload: !s.reload }
    const u = kandidaten.filter((u) => u.hp > 0 && sehen(u)).sort((a, b) => dist(a) - dist(b))[0]
    if (!u) return {}
    const i = fussZiel(u, ziel(u).y - u.y)
    i.aim = true
    i.fire = abs(i.dx) < 0.09 && abs(i.dy) < 0.09
    return i
  }
  function fall() {
    const h = yaw(basis)
    const d = dist(basis)
    return { dx: angle(h - p.yaw), z: clamp(d / 12, 1) - 0.22 }
  }
  const indoor = () =>
    a
      .enemies(basis)
      .map((u) => [u.kind, u.layer, u.hp, br.lokal(u.x, u.z).map((x) => round(x * 10) / 10), sehen(u)])

  // Wie ein Ziel auf der Tabletkarte. Bei Bewegung die letzte Strecke
  // zum Vorhalten nutzen. Waffentakt und Treffer macht der normale Client.
  function angriff(q, t = 3) {
    let vorher = ort(q)
    return lauf(
      t,
      (j) => {
        const y = ziel(q)
        if (j) for (let k of ['x', 'y', 'z']) y[k] += ((q[k] - vorher[k]) * 0.76) / 0.075
        vorher = ort(q)
        fl.focus(y)
        return { fire: j % 4 === 0, pressed: j % 4 === 0 }
      },
      () => !q.hp || !fl.air(),
      0.075,
    )
  }
  function luftkampf(liste, t = 15) {
    const start = c.time
    while (fl.air() && !c.paused && c.time - start < t && liste().length) {
      const q = liste()[0]
      if (fl.index !== 1) fl.next(1)
      angriff(q, 1.5)
      if (!q.hp || !fl.air() || c.paused) continue
      if (fl.state.bord.schwer.mag && !fl.state.bord.schwer.takt) {
        fl.next(2)
        angriff(q, 1.55)
      }
    }
    return jetzt()
  }
  // A* für die Testeingaben. Jeder Schritt muss auch mit Spieler- und
  // Fahrzeugkollision im konkreten Stockwerk möglich sein.
  function weg(q, s = 0.38, r = 0.65, limit = 7200) {
    const h = []
    const seen = new Map()
    function add(o) {
      let j = h.length
      while (j > 0 && h[(j - 1) >> 1].f > o.f) {
        h[j] = h[(j - 1) >> 1]
        j = (j - 1) >> 1
      }
      h[j] = o
    }
    function pop() {
      const t = h[0],
        o = h.pop()
      if (h.length) {
        let j = 0,
          k
        while ((k = j * 2 + 1) < h.length) {
          if (h[k + 1] && h[k + 1].f < h[k].f) k++
          if (h[k].f >= o.f) break
          h[j] = h[k]
          j = k
        }
        h[j] = o
      }
      return t
    }
    const start = { x: p.x, z: p.z, y: p.y, ebene: p.ebene, i: 0, j: 0, g: 0, f: 0 }
    add(start)
    let best = start
    const diff = (u) => dist(q, u) + abs(u.y - q.y)
    const key = (u) => u.i * 500000 + u.j * 200 + round(u.y * 2)
    for (let l = 0; l < limit && h.length; l++) {
      const u = pop()
      if (seen.get(key(u)) < u.g) continue
      if (diff(u) < diff(best)) best = u
      if (dist(q, u) < r && abs(q.y - u.y) < 1.3) {
        best = u
        break
      }
      for (let i = -1; i < 2; i++)
        for (let j = -1; j < 2; j++) {
          if (!i && !j) continue
          const next = {
            i: u.i + i,
            j: u.j + j,
            g: u.g + s * (i && j ? 1.414 : 1),
            x: u.x,
            z: u.z,
            y: u.y,
            ebene: u.ebene,
            prev: u,
          }
          if (seen.get(key(next)) <= next.g) continue
          c.floor.walk(next, i * s, j * s)
          if (
            hypot(next.x - u.x - i * s, next.z - u.z - j * s) > 0.001 ||
            (v.contains(next.x, next.z, 0.31) && !v.contains(u.x, u.z, 0.31))
          )
            continue
          next.y = c.floor.stand(next)
          if (seen.get(key(next)) <= next.g) continue
          seen.set(key(next), next.g)
          next.f = next.g + 1.38 * diff(next)
          add(next)
        }
    }
    const path = []
    for (let u = best; u.prev; u = u.prev) path.push(ort(u))
    return path.reverse()
  }
  function gehe(q, tempo = 1, schuss = true) {
    const i = schuss ? schutz() : {}
    if (i.aim || i.reload) return i
    const diff = angle(yaw(q) - p.yaw)
    i.dx = clamp(diff, 0.3)
    i.dy = clamp(-0.06 - p.pitch, 0.15)
    i.sprint = tempo > 1
    const f = min(1, dist(q) / (i.sprint ? 0.291 : 0.1725))
    i.z = cos(diff - i.dx) * f
    i.x = sin(diff - i.dx) * f
    return i
  }
  function marsch(q, s = 0.38, r = 0.56, tempo = 1, secs = 45, ende = () => false) {
    const start = c.time
    let liste = [],
      stau = 0,
      n = 0
    while (
      !c.paused &&
      c.phase === 'foot' &&
      c.time - start < secs &&
      !ende() &&
      (dist(q) > r || abs(q.y - p.y) > 1.35)
    ) {
      if (!liste.length || stau > 4) {
        if (n++ > 7) break
        stau = 0
        liste = weg(q, s, r)
        if (!liste.length) break
      }
      const u = liste[0],
        d = dist(u)
      if (d < 0.062) {
        liste.shift()
        continue
      }
      const i = gehe(u, tempo)
      tick(i)
      if (!i.aim && !i.reload) stau = dist(u) > d - 0.03 ? stau + 1 : 0
    }
    draw0()
    return jetzt()
  }

  // Die Kamera des Turms folgt dem Ziel mit Verzögerung.
  function turm() {
    const o = c.camera.position,
      wagen = v.current,
      st = c.turret?.status()
    const q = feinde()
      .filter((u) => sehen(u, o))
      .sort(
        (a, b) => (a.hostile === true ? -100 : 0) + dist(a) - (b.hostile === true ? -100 : 0) - dist(b),
      )[0]
    if (!q) return {}
    if (st && (st.hot || st.reload || !st.ammo)) return { alt: true }
    const z = ziel(q),
      d = dist(z, o),
      geschwindigkeit = st?.index === 1 ? 78 : 810
    const t = d / geschwindigkeit
    if (q.hostile && q.speed) {
      z.x += sin(q.yaw) * q.speed * t
      z.z -= cos(q.yaw) * q.speed * t
    }
    const w = yaw(z, o),
      neigung = atan2(z.y - o.y + (st?.index === 1 ? 4.9 * t * t : 0), d)
    const dir = c.camera.getWorldDirection(new THREE.Vector3())
    const x = angle(w - atan2(dir.x, -dir.z)),
      y = neigung - atan2(dir.y, hypot(dir.x, dir.z))
    const i = {
      dx: clamp(x - angle(p.yaw - wagen.aim), 0.21),
      dy: clamp(y - p.pitch + wagen.elevation, 0.13),
    }
    i.fire = hypot(x, y) < max(0.013, (q.hostile ? 1 : 0.55) / d)
    return i
  }
  function nahkampf(ziele = () => a.enemies(basis), lim = 40) {
    const start = c.time
    let alt = 0,
      zahl = 0
    while (!c.paused && c.time - start < lim && ziele().length && zahl++ < 14) {
      const u = ziele().sort((a, b) => dist(a) - dist(b))[0]
      if (!sehen(u)) marsch(u, 0.32, 0.68, 1, 7, () => !u.hp)
      if (c.paused) break
      lauf(
        2,
        () => schutz(),
        () => !u.hp,
      )
      if (c.time === alt) break
      alt = c.time
    }
    return jetzt()
  }

  const best = () => v.list.filter((q) => q.stock && q.hp && !q.hostile).at(-1)
  async function landeplatz(q) {
    const { fuhrpark } = await import('/fehldruck/huttwil/einsatz/fahrzeuge-modelle.js')
    return v.space.landing(q, fuhrpark.UH60)
  }
  // Vorgegebener Anflug über die normalen Achsen. Die Bremsstrecke
  // hängt vom aktuellen Tempo ab, die Mindesthöhe vom Gelände.
  function fliege(q, hoch = 85, zeit = 160) {
    let boden = false
    return lauf(
      zeit,
      () => {
        const h = v.current,
          d = dist(q, h),
          diff = angle(yaw(q, h) - h.yaw)
        const frei = min(1, max(0, (h.y - c.height(h.x, h.z) - 12) / 22))
        if (d < 3.8 && abs(h.speed) < 2) boden = true
        const rest = clamp((d - 1) / 6, 1)
        const ziel = max(q.y + hoch, c.height(h.x, h.z) + 55)
        const sinken = boden || d < 4 || h.y > ziel + 3
        const steigen = !boden && d > 6 && h.y < ziel - 2
        const bremsen = (h.speed * h.speed) / 16.8 + max(1, h.speed * 0.22)
        return {
          x: boden || d < 2 ? 0 : clamp(diff * 2.2, 0.93),
          z: !boden && d > bremsen && abs(diff) < 0.34 ? min(1, d / 40 + 0.08, rest) * frei : 0,
          steigen,
          sinken,
        }
      },
      () =>
        c.phase !== 'vehicle' ||
        !v.current ||
        (boden && abs(v.current.y - q.y) < 0.28 && abs(v.current.lift) < 0.3),
      0.1,
    )
  }

  function luftwache(
    dauer,
    ziele = () => feinde().sort((a, b) => Number(!!b.hostile) - Number(!!a.hostile)),
    ende = () => false,
  ) {
    const start = c.time
    while (!c.paused && fl.air() && c.time - start < dauer && !ende()) {
      if (ziele().length) luftkampf(ziele, 1.5)
      else
        lauf(
          0.6,
          () => ({}),
          () => ende() || ziele().length > 0,
          0.1,
        )
    }
    return jetzt()
  }

  // Schrittweise dem gekrümmten Gleis folgen und am jeweiligen Handgriff anhalten.
  function lok(rueckweg = false, zeit = 32) {
    return lauf(
      zeit,
      () => {
        const z = c.zug,
          w = z.wagen(z.stand.s),
          zurueck = rueckweg ? -1 : 1
        const i = schutz(feinde().filter((q) => !q.hostile && dist(q) < 22))
        if (i.aim || i.reload) return i
        const a = angle(w.yaw - p.yaw)
        return {
          dx: clamp(a, 0.36),
          dy: clamp(-0.05 - p.pitch, 0.12),
          z: abs(a) < 0.38 ? zurueck : 0,
          sprint: true,
        }
      },
      () =>
        !!m.story.prompt() || (!rueckweg && m.current.checkpoint === 1 && feinde().some((q) => q.hostile)),
      0.05,
    )
  }
  const probe = {
    c,
    p,
    v,
    a,
    m,
    fl,
    basis,
    br,
    dist,
    angle,
    clamp,
    yaw,
    live,
    feinde,
    jetzt,
    lauf,
    schutz,
    fall,
    indoor,
    lok,
    luftwache,
    best,
    landeplatz,
    fliege,
    turm,
    nahkampf,
    luftkampf,
    marsch,
  }
  Object.assign(window, probe)
  return jetzt()
}
