import { richtungen } from '../../streuung.js'
import { vec } from '../../space.js'
import { guardPlane, shieldImpact } from '../../dienst-technik.js'
import { einsatzweite } from './arsenal-lager.js'

const T = globalThis.THREE
const druck = {
  rocket: 6,
  quad: 5,
  gl: 5,
  werfer: 4,
  piat: 5,
  sticky: 4,
  mortar: 7,
  xm25: 5,
  gm94: 5,
  sechser: 5,
  tvrocket: 6,
  javelin: 7,
  billard: 4,
  hornisse: 5,
  alpenblick: 10,
}
const antiPanzer = new Set(['rocket', 'piat', 'quad', 'tvrocket', 'javelin'])
const position = (a, h = 0) => new T.Vector3(a.x, a.y + h, a.z)

export function wirkung(ctx, s) {
  const wolken = [],
    anflug = []
  s.haft120 = []
  const auge = () => position(ctx.player, ctx.player.eyeHeight ?? 1.68)
  const blick = () => position(vec(ctx.player.yaw, ctx.player.pitch))

  function blocked(from) {
    if (!from || ctx.phase !== 'foot' || s.w.slots[s.w.slot].id !== 'shield') return false
    const oben = auge(),
      rumpf = oben.clone()
    rumpf.y -= 0.55
    const d = rumpf.sub(from),
      weg = d.length()
    const t = guardPlane(s, from, d.normalize(), weg, oben)
    if (t == null) return false
    shieldImpact(s, position(from).addScaledVector(d, t), () => {})
    return true
  }

  // Für Sicht und Darstellung gilt genau dasselbe Rauchvolumen.
  function obscured(a, b) {
    if (!wolken.length) return false
    const l = new T.Line3(position(a), position(b)),
      p = new T.Vector3()
    for (const q of wolken)
      if (q.rauch && q.bis > ctx.time && l.closestPointToPoint(q.p, true, p).distanceTo(q.p) < q.r)
        return true
    return false
  }

  let kugel
  function kugelfeld(p, r, dauer, farbe, rauch = false) {
    const q = { p, r, rauch, bis: ctx.time + dauer, dauer }
    if (ctx.scene) {
      kugel ??= new T.IcosahedronGeometry(1, 2)
      const m = (q.mesh = new T.Mesh(
        kugel,
        new T.MeshBasicMaterial({
          color: farbe,
          transparent: true,
          opacity: rauch ? 0.88 : 0.82,
          depthWrite: false,
          depthTest: rauch,
          side: T.DoubleSide,
          fog: rauch,
        }),
      ))
      m.position.copy(p)
      m.scale.setScalar(r)
      ctx.scene.add(m)
    }
    wolken.push(q)
    return q
  }
  function zuenden() {
    delete s.w.zuenden120
    for (const q of s.haft120) {
      q.zeichen.bis = ctx.time
      ctx.shoot(q.p, q.d, q.treffer)
    }
    s.haft120 = []
  }
  let wurf
  function beil() {
    const p = ctx.shoot(auge(), blick(), { id: 'tomahawk', damage: 125, range: 32, silent: true })
    if (!p) return
    wurf = kugelfeld(position(p, 0.1), 0.12, 21, 0xff9f58)
  }
  function update() {
    if (wurf && (wurf.bis <= ctx.time || wurf.p.distanceTo(ctx.player) < 2.2)) {
      const g = s.w.slots.find((a) => a.id === 'tomahawk')
      if (g) g.beil136 = true
      delete s.beil136
      wurf.bis = ctx.time
      wurf = null
    }
    for (const q of s.haft120)
      if (q.fahrzeug) {
        q.p.copy(q.fahrzeug).add(q.relativ)
        q.zeichen.mesh?.position.copy(q.p)
      }
    for (let i = wolken.length - 1; i >= 0; i--) {
      const q = wolken[i],
        rest = q.bis - ctx.time
      if (rest <= 0) {
        q.mesh?.removeFromParent()
        q.mesh?.material.dispose()
        wolken.splice(i, 1)
      } else if (q.mesh) {
        const faktor = Math.min(1, rest * 3, (q.dauer - rest) * 3)
        q.mesh.material.opacity = faktor * (q.rauch ? 0.87 : 0.75)
        q.mesh.scale.setScalar(q.r * (q.rauch ? 0.7 + 0.3 * faktor : 1 + 0.2 * Math.sin(rest * 8)))
      }
    }
    for (let i = anflug.length - 1; i >= 0; i--) {
      const q = anflug[i]
      if (ctx.time < q.ab) continue
      anflug.splice(i, 1)
      const d = q.ziel.clone().sub(q.von)
      const p = ctx.shoot(q.von, d.normalize(), q.treffer)
      if (p) effekt(q.e, p)
    }
  }

  function umkreis(at, dist, liste, fn) {
    for (const a of liste ?? []) {
      if (a.hp <= 0 || Math.hypot(at.x - a.x, at.y - a.y - 1, at.z - a.z) > dist) continue
      const p = position(a, 1)
      if (at.distanceTo(p) > 1.6 && !ctx.visible(p, at)) continue
      fn(a)
    }
  }
  function effekt(e, p) {
    const { id, load: k } = e
    if (k === 'emp') {
      umkreis(p, 8, ctx.vehicles?.list, (v) => {
        v.stunnedUntil = ctx.time + 4
      })
      kugelfeld(p, 1.2, 0.65, 0x55ffff)
    }
    if (
      k === 'flash' ||
      k === 'gas' ||
      (id === 'flare' && !e.alt && k === 'normal') ||
      id === 'taser' ||
      id === 'gletscher' ||
      k === 'soft'
    ) {
      const dist = id === 'taser' || id === 'gletscher' || k === 'soft' ? 1.4 : 6
      const dauer = id === 'taser' ? 7 : id === 'gletscher' ? 0.65 : k === 'soft' ? 1.25 : 3
      umkreis(p, dist, ctx.infantry?.units, (u) => {
        u.stunnedUntil = Math.max(u.stunnedUntil || 0, ctx.time + dauer)
      })
      if (dist === 6) kugelfeld(p, 2, 0.46, 0xffffdd)
    }
    if (k === 'smoke' || k === 'gas') {
      kugelfeld(position(p, 1), 4.2, 5, k === 'gas' ? 0xa4b995 : 0x9da8ac, true)
    }
    if (
      k === 'signal' ||
      k === 'marker' ||
      k === 'buoy' ||
      k === 'decoy' ||
      (id === 'flare' && e.alt) ||
      (id === 'hornisse' && s.w.spion136)
    ) {
      kugelfeld(position(p, 0.5), 0.46, 7, 0xffaf69)
      umkreis(p, 15, ctx.infantry?.units, (u) => kugelfeld(position(u, 2), 0.18, 7, 0xff7245))
    }
  }

  function suchkopf(von, d, range) {
    let winkel = 0.994,
      treffer
    const pruefen = (a) => {
      const p = position(a, 1.15),
        r = p.clone().sub(von)
      if (r.length() > range) return
      const score = r.normalize().dot(d)
      if (score > winkel && ctx.visible(von, p)) {
        winkel = score
        treffer = r
      }
    }
    for (const v of ctx.vehicles?.list ?? []) if (v.hp > 0 && v.hostile) pruefen(v)
    if (!treffer) for (const u of ctx.infantry?.units ?? []) if (u.hp > 0) pruefen(u)
    return treffer ?? d
  }

  // Chronos setzt eine Serie aus echten Abzügen zusammen. Die Prüfung
  // aller markierten Ziele erfolgt erneut zum Zeitpunkt ihres Schusses.
  function markieren(i, g) {
    const w = s.w
    if (i.alt) {
      i.alt = false
      w.chronos = w.chronos ? null : { ziele: [], serie: false }
      ctx.toast(w.chronos ? 'Feuer halten zum Markieren' : 'Einzelfeuer')
    }
    const q = w.chronos
    if (!q) return
    if (i.reload || i.inspect || w.reload || w.outgoing || g.handwahl) {
      delete w.chronos
      return
    }
    const n = g.mag + (g.akimbo ? g.left : 0)
    if (i.fire && !q.serie) {
      const von = auge(),
        d = blick(),
        ziel = ctx.infantry?.raycast(von, d, 90)?.target
      if (
        ziel &&
        q.ziele.length < Math.min(5, n) &&
        !q.ziele.includes(ziel) &&
        ctx.visible(von, position(ziel, 1.2))
      ) {
        q.ziele.push(ziel)
        kugelfeld(position(ziel, 2), 0.14, 3, 0xffae60)
        ctx.toast('Chronos · ' + q.ziele.length + ' / 5 markiert')
      }
      i.fire = i.pressed = false
      return
    }
    q.serie = q.ziele.length > 0
    if (!q.serie) return
    if (!n) {
      delete w.chronos
      return
    }
    i.fire = i.pressed = !w.held && s.t >= Math.max(w.ready, g.fireAt, g.leftFireAt)
  }

  function schuss(e, silent = true) {
    const { id, load: k } = e
    if (id === 'gaemse') {
      ctx.seil?.aktion(false)
      return
    }
    const von = auge()
    if (e.type === 'melee') {
      ctx.shoot(von, blick(), { range: 2, damage: 68, silent: true })
      return
    }
    const range = einsatzweite(id, e.range)
    const spion = id === 'hornisse' && s.w.spion136
    const spreng = k === 'explosive'
    const brand = k === 'fire' || k === 'dragon' || id === 'flamer' || id === 'flamme'
    const blind = spion || ['signal', 'marker', 'emp', 'gas', 'smoke', 'flash', 'decoy', 'buoy'].includes(k)
    const radius = blind ? 0 : (druck[id] ?? (spreng ? 1.8 : brand ? 0.85 : 0))
    const schaden =
      id === 'alpenblick'
        ? 460
        : blind
          ? 0
          : Math.max(brand ? 15 : 0, e.damage) *
            (antiPanzer.has(id) ? 2 : 1) *
            (k === 'armor' ? 1.55 : spreng ? 1.4 : brand ? 1.42 : 1)
    const treffer = { damage: schaden, range, radius, silent, id, load: k }
    // Die native Streuung liefert pro Korn eine normierte Richtung.
    // Huttwil prüft Deckung ab der Kamera. Der Lauf kann so keine
    // Wand überspringen, vor der der Spieler unmittelbar steht.
    const dirs = id === 'mortar' || id === 'alpenblick' ? [blick()] : richtungen(e)
    let erster
    for (const dir of dirs) {
      let d = position(dir)
      if (id === 'chronos' && s.w.chronos?.serie) {
        const ziel = s.w.chronos.ziele.shift()
        if (ziel) d = position(ziel, 1.15).sub(von).normalize()
      }
      if ((id === 'javelin' && ctx.aim) || (id === 'quad' && s.w.zielsuche)) d = suchkopf(von, d, range)
      if (id === 'sticky') {
        const p = ctx.shoot(von, d, { id, range, damage: 0, silent: true }).clone().addScaledVector(d, -0.12)
        const hit = ctx.vehicles?.raycast(von, d, von.distanceTo(p) + 0.24)
        const fahrzeug = hit?.target
        const zeichen = kugelfeld(p, 0.105, 86400, 0xff7545)
        s.haft120.push({
          p,
          d,
          zeichen,
          fahrzeug,
          relativ: fahrzeug ? p.clone().sub(fahrzeug) : null,
          treffer: { ...treffer, range: 0.22 },
        })
        ctx.toast('Haftladungen · ' + s.haft120.length + ' / 6 · B zum Zünden')
        continue
      }
      if (id === 'alpenblick' || id === 'mortar' || (id === 'javelin' && !s.w.flach136)) {
        const weg = entfernung(von, d, range)
        const ziel = von.clone().addScaledVector(d, weg)
        if (weg >= range - 0.05) ziel.y = ctx.height(ziel.x, ziel.z)
        const flach = id === 'mortar' && !s.w.hoch120
        const start = position(ziel, flach ? 21 : 60)
        anflug.push({
          ab: ctx.time + (id === 'alpenblick' ? 2 : flach ? 0.68 : 1.25),
          von: start,
          ziel,
          e,
          treffer: { ...treffer, range: flach ? 33 : 72 },
        })
        if (id === 'alpenblick') ctx.toast('Alpenblick · Einschlag in 2 s')
        kugelfeld(position(ziel, 0.45), 0.35, 1.3, 0xff875d)
        continue
      }
      const p = ctx.shoot(von, d, treffer)
      if (!erster && p) erster = p
    }
    if (erster) effekt(e, erster)
  }
  function entfernung(von, d, range) {
    let weg = ctx.trace(von, d, range)
    for (const gruppe of [ctx.infantry, ctx.vehicles]) {
      const hit = gruppe?.raycast(von, d, weg)
      if (hit) weg = Math.min(weg, hit.distance)
    }
    return weg
  }
  function messen() {
    const weg = entfernung(auge(), blick(), 940)
    ctx.toast(weg < 940 ? 'Distanz · ' + Math.round(weg) + ' m' : 'Ausser Reichweite')
  }
  return { schuss, blocked, obscured, update, messen, zuenden, markieren, beil }
}
