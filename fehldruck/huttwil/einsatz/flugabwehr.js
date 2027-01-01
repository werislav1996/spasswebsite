import { waermePerson } from '../../swiss-waerme.js'

// Vier feste Freiflächen ausserhalb der Eroberungsradien, Strassen und Dächer.
// Die Posten dienen nur der Orientierung. Keine Abhängigkeit vom Besitzer.
const standorte = [
  ['west', 'Flak West', 'landi', -1340, 325],
  ['nord', 'Flak Nord', 'brocki', -590, -365],
  ['sued', 'Flak Süd', 'dornacker', 360, 175],
  ['ost', 'Flak Ost', 'woodwork', 1090, -60],
]
const T = globalThis.THREE
const { sin, cos, PI, atan2, hypot, abs } = Math
const { clamp } = T.MathUtils
const maxHp = 330
const achse = 2.08
const muendung = 3.95

// Ein gemeinsamer Geometriesatz für alle Stellungen. Ein Draw Call je beweglichem
// Teil, keine Texturen, Lichter oder eigenen Shader beim ersten Überflug.
function modell() {
  const kasten = new T.BoxGeometry().toNonIndexed().attributes.position
  const rund = new T.CylinderGeometry(0.5, 0.5, 1, 12).toNonIndexed().attributes.position
  const v = new T.Vector3(),
    rot = new T.Euler()
  function teil(bauen) {
    const punkte = [],
      farben = []
    const form =
      (g) =>
      (x, y, z, w, h, d, farbe, rx = 0, ry = 0, rz = 0) => {
        const c = new T.Color(farbe)
        rot.set(rx, ry, rz, 'YXZ')
        for (let i = 0; i < g.count; i++) {
          v.set(w * g.getX(i), h * g.getY(i), d * g.getZ(i)).applyEuler(rot)
          punkte.push(v.x + x, v.y + y, v.z + z)
          farben.push(c.r, c.g, c.b)
        }
      }
    bauen(form(kasten), form(rund))
    const g = new T.BufferGeometry()
    g.setAttribute('position', new T.Float32BufferAttribute(punkte, 3))
    g.setAttribute('color', new T.Float32BufferAttribute(farben, 3))
    g.computeVertexNormals()
    g.computeBoundingSphere()
    return g
  }
  const dunkel = 0x1d2527,
    stahl = 0x505a55,
    oliv = 0x717753,
    weiss = 0xeee6cf,
    signal = 0xff9f21
  const sockel = teil((b, c) => {
    c(0, 0.06, 0, 4.7, 0.86, 4.7, stahl)
    c(0, 0.53, 0, 4.8, 0.18, 4.8, dunkel)
    c(0, 0.69, 0, 3.64, 0.18, 3.64, oliv)
    c(0, 0.89, 0, 3.22, 0.27, 3.22, dunkel)
    for (let i = 0; i < 12; i++) {
      const a = ((i + 0.5) * PI) / 6
      b(sin(a) * 2.32, 0.53, cos(a) * 2.32, 0.82, 0.195, 0.13, signal, 0, a)
      b(sin(a) * 2.04, 0.629, cos(a) * 2.04, 0.69, 0.025, 0.35, signal, 0, a)
    }
  })
  const turm = teil((b, c) => {
    b(0, 1.55, 0, 2.72, 1.12, 2.02, oliv)
    b(0, 2.16, 0.22, 1.7, 0.44, 1.41, stahl)
    b(0, 1.84, -1.025, 2.52, 0.19, 0.06, weiss)
    b(0, 1.82, 1.025, 2.52, 0.19, 0.06, weiss)
    c(0, 2.49, 0.7, 0.55, 0.56, 0.55, dunkel)
    for (const d of [-1, 1]) {
      b(d * 1.34, 1.62, 0, 0.14, 0.2, 1.94, weiss)
      b(d * 1.34, 1.88, 0, 0.15, 0.27, 1.96, signal)
      for (let i = 0; i < 5; i++) b(d * 1.38, 1.29, (i - 2) * 0.27, 0.06, 0.31, 0.12, dunkel, 0.23)
    }
  })
  const rohre = teil((b, c) => {
    for (const d of [-1, 1]) {
      const x = d * 1.08
      b(x, 0, 0, 0.69, 0.68, 1.66, dunkel)
      b(x, 0.34, 0, 0.66, 0.07, 1.46, oliv)
      c(x, 0, -1.16, 0.46, 1.1, 0.46, stahl, PI / 2)
      c(x, 0, -2.54, 0.24, 2.43, 0.24, dunkel, PI / 2)
      for (const z of [-1.64, -1.41, -3.54]) c(x, 0, z, 0.47, 0.14, 0.47, signal, PI / 2)
      c(x, 0, -3.78, 0.42, 0.32, 0.42, stahl, PI / 2)
      c(x, 0, -muendung, 0.29, 0.025, 0.29, 0x090a09, PI / 2)
    }
  })
  const radar = teil((b, c) => {
    c(0, 0, 0, 0.22, 0.68, 0.22, stahl)
    b(0, 0.7, 0, 2.04, 1.03, 0.19, weiss, 0.22)
    b(0, 0.73, -0.1, 1.87, 0.89, 0.04, dunkel, 0.22)
    for (let i = -3; i <= 3; i++) b(i * 0.26, 0.74, -0.13, 0.052, 0.81, 0.04, 0xb8c6b5, 0.22)
    b(0, 0.68, 0.11, 2.05, 0.23, 0.05, signal, 0.22)
    c(0, 1.34, 0.15, 0.21, 0.32, 0.21, 0xf63019)
  })
  return { sockel, turm, rohre, radar }
}

export function flugabwehr(ctx, saved, zerstoert) {
  const gruppe = new T.Group()
  gruppe.name = 'Huttwil · Flugabwehr'
  gruppe.visible = false
  ctx.scene.add(gruppe)
  const teile = modell()
  const intakt = new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.78 })
  const schrott = new T.MeshStandardMaterial({ color: 0x302d2a, roughness: 1 })
  const list = standorte.map(([id, name, postId, x, z]) => ({
    id,
    name,
    postId,
    x,
    y: ctx.height(x, z),
    z,
    h: 3.9,
    range: 270,
    maxHp,
    hp: Number.isFinite(saved?.[id]) ? clamp(saved[id], 0, maxHp) : maxHp,
  }))
  function wrack(s) {
    waermePerson(s.sockel, false)
    s.radar.visible = false
    s.turm.rotation.z = -0.25
    s.turm.position.set(0.24, -0.52, 0)
    s.rohre.rotation.x = -0.33
    for (const m of [s.sockel, s.turm, s.rohre]) m.material = schrott
  }
  const stellungen = list.map((q, i) => {
    const sockel = new T.Mesh(teile.sockel, intakt)
    const turm = new T.Mesh(teile.turm, intakt)
    const rohre = new T.Mesh(teile.rohre, intakt)
    const radar = new T.Mesh(teile.radar, intakt)
    sockel.name = q.name
    sockel.position.copy(q)
    turm.rotation.y = i * 1.47
    rohre.position.y = achse
    rohre.rotation.x = 0.46
    radar.position.set(0, 2.8, 0.7)
    turm.add(rohre, radar)
    sockel.add(turm)
    gruppe.add(sockel)
    const s = {
      q,
      sockel,
      turm,
      rohre,
      radar,
      mitte: new T.Vector3(q.x, q.y + achse, q.z),
      ziel: null,
      pruefen: 0,
      warnung: -Infinity,
    }
    if (!q.hp) wrack(s)
    return s
  })
  let active = false,
    disposed = false
  function contains(x, z, r = 0.3) {
    return active && list.some((q) => (q.x - x) ** 2 + (q.z - z) ** 2 < (2.32 + r) ** 2)
  }
  // Erst den grosszügigen Hüllradius prüfen. Nur nahe Treffer schneiden
  // die tatsächlichen bewegten Teile, einschliesslich der beiden Rohre.
  const probe = new T.Raycaster(),
    schnitte = []
  function raycast(from, dir, limit = 1600) {
    if (!active) return null
    probe.set(from, dir)
    probe.far = limit
    let target = null
    for (const s of stellungen) {
      if (
        !s.q.hp ||
        s.mitte.distanceToSquared(from) > (probe.far + 5) ** 2 ||
        probe.ray.distanceSqToPoint(s.mitte) > 25
      )
        continue
      s.sockel.updateWorldMatrix(true, true)
      schnitte.length = 0
      probe.intersectObject(s.sockel, true, schnitte)
      if (schnitte.length && schnitte[0].distance < probe.far) {
        probe.far = schnitte[0].distance
        target = s.q
      }
    }
    return target && { target, distance: probe.far }
  }
  function damage(q, amount) {
    if (!active || !q.hp || !Number.isFinite(amount) || amount <= 0) return
    q.hp = Math.max(0, q.hp - amount)
    if (!q.hp) {
      const s = stellungen.find((s) => s.q === q)
      s.ziel = null
      wrack(s)
      ctx.fx(s.mitte, s.mitte, 'explosion', false, 2.8)
      zerstoert?.(q)
    }
    ctx.dirty()
  }

  const ziel = new T.Vector3(),
    blick = new T.Vector3()
  // Die Sichtprobe umfasst Terrain, Wände, Rauch und andere Fahrzeuge.
  // Deckung bricht die Erfassung ab, auch zwischen zwei Schüssen.
  function frei(von) {
    if (!ctx.visible(von, ziel)) return false
    blick.subVectors(ziel, von)
    const d = blick.length()
    return !ctx.vehicles.raycast(von, blick.normalize(), d)
  }
  function takt(s, v, dt) {
    const { q, mitte, turm, rohre, radar } = s
    if (!q.hp) return
    radar.rotation.y += dt * 1.8
    if (!v || mitte.distanceToSquared(ziel) > q.range ** 2) {
      s.ziel = null
      rohre.rotation.x += clamp(0.46 - rohre.rotation.x, -dt, dt)
      return
    }
    if (s.ziel !== v || ctx.time >= s.pruefen) {
      if (ctx.time < s.pruefen && !s.ziel) return
      s.pruefen = ctx.time + 0.18
      if (!frei(mitte)) {
        s.ziel = null
        return
      }
      if (s.ziel !== v) {
        s.ziel = v
        s.schuss = ctx.time + 2.6
        s.salve = 0
        if (ctx.time >= s.warnung) {
          ctx.airSound?.cue?.('scopeWarn')
          ctx.toast(q.name + ' erfasst dich · Deckung suchen!')
          s.warnung = ctx.time + 8
        }
      }
    }
    const dx = ziel.x - mitte.x,
      dz = ziel.z - mitte.z
    const a = atan2(-dx, -dz) - turm.rotation.y
    const yaw = atan2(sin(a), cos(a)),
      pitch = atan2(ziel.y - mitte.y, hypot(dx, dz)) - rohre.rotation.x
    turm.rotation.y += clamp(yaw, -dt * 2.2, dt * 2.2)
    rohre.rotation.x += clamp(pitch, -dt, dt)
    if (ctx.time < s.schuss || abs(yaw) > 0.08 || abs(pitch) > 0.08) return
    const von = rohre.localToWorld(new T.Vector3(s.salve % 2 ? -1.08 : 1.08, 0, -muendung))
    if (!frei(mitte) || !frei(von)) {
      s.ziel = null
      return
    }
    const sound = ctx.airSound?.enemy?.('gatling', von)
    ctx.fx(von, ziel, 'enemy', !!sound)
    ctx.hitPlayer(9, q.name, von)
    s.salve = (s.salve + 1) % 3
    s.schuss = ctx.time + (s.salve ? 0.23 : 3.2)
  }
  function update(dt, aktiv) {
    if (disposed) return
    active = gruppe.visible = !!aktiv
    if (!active) {
      for (const s of stellungen) s.ziel = null
      return
    }
    if (dt <= 0) return
    const { current: v, imHeli } = ctx.vehicles
    const fliegt =
      ctx.phase === 'vehicle' && imHeli && v?.hp > 0 && !v.story && v.y - ctx.height(v.x, v.z) > 6
    if (fliegt) ziel.set(v.x, v.y + v.h * 0.52, v.z)
    const ir = ctx.flight?.infrared || ctx.vehicleIR || (ctx.phase === 'foot' && ctx.arsenal?.status?.thermal)
    for (const s of stellungen) {
      // Das FEHLDRUCK-Wärmebild der Netze mit Vertexfarben wiederverwenden.
      const warm = !!(ir && !ctx.arsenal?.obscured?.(ctx.camera.position, s.mitte))
      if (!!s.sockel.userData.ir !== warm) waermePerson(s.sockel, warm, s.q, ctx.time)
      takt(s, fliegt ? v : null, dt)
    }
  }
  function dispose() {
    if (disposed) return
    update(0, false)
    disposed = true
    gruppe.removeFromParent()
    for (const s of stellungen) waermePerson(s.sockel, false)
    for (const g of Object.values(teile)) g.dispose()
    intakt.dispose()
    schrott.dispose()
  }
  return {
    list,
    get active() {
      return active
    },
    contains,
    raycast,
    damage,
    update,
    save: () => Object.fromEntries(list.map((q) => [q.id, q.hp])),
    dispose,
  }
}
