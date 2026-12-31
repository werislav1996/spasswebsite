import { loadedSpec, breath } from '../../weapons.js'
import { focusTick } from '../../fokus.js'
import { instant } from '../../flugbahn.js'
import { richtungen } from '../../streuung.js'
import { vec, eyes } from '../../space.js'
import { verbindung53 } from '../../kampf53.js'
import { guardPlane, shieldImpact, tase } from '../../dienst-technik.js'
import { sprengprofil, pulver } from '../../ladungsprofile.js'
import { harpunenFund } from '../../arsenal-wirkung.js'
import { bolzentreffer, verbinde138 } from '../../technik138.js'
import { flashRound } from '../../wirkung.js'
import { ausloeser142, schaden142 } from '../../feld142.js'
import { pariere136 } from '../../mechanik136.js'
import { feldsysteme } from './arsenal-feld.js'
import { einsatzweite, praezision } from './arsenal-lager.js'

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
  hornisse: 5,
  alpenblick: 10,
}
// Entspricht der Kontaktenergie aus combat.js. Bei Spezialmunition ist
// der Körperwert unabhängig von der Wirkung auf Glas und Blech.
function koerperschaden(e) {
  if (e.through || e.legacy4 || e.altkorn || !['soft', 'fire', 'dragon', 'explosive'].includes(e.load))
    return e.damage
  const spec = loadedSpec(e.id, e.variant, e.load)
  if (spec.bodyDamage == null) return e.damage
  return e.id === 'gyrojet' && e.load === 'explosive'
    ? Math.round((spec.bodyDamage * e.damage) / spec.damage)
    : spec.bodyDamage
}
const position = (a, h = 0) => new T.Vector3(a.x, a.y + h, a.z)

const gewaltfrei = new Set(['signal', 'marker', 'emp', 'gas', 'smoke', 'flash', 'decoy', 'buoy'])
export function wirkung(ctx, s, audio) {
  const wolken = [],
    brandherde = []
  const system = feldsysteme(ctx, s, audio, kontakt)
  s.haft120 = []
  const auge = () =>
    ctx.state ? position(eyes(ctx.player)) : position(ctx.player, ctx.player.eyeHeight ?? 1.68)
  const blick = () => position(vec(ctx.player.yaw, ctx.player.pitch))

  function blocked(from) {
    if (!from || ctx.phase !== 'foot') return false
    if (
      s.w.parade136 != null &&
      position(from).distanceTo(auge()) < 2.2 &&
      pariere136(s, { ...from }, audio.ton)
    )
      return true
    if (s.w.slots[s.w.slot].id !== 'shield') return false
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
  function zuenden(automatisch = false) {
    const paar = automatisch ? ausloeser142(s) : null
    const wahl = s.w.wahl138 > 0 ? s.haft120[s.w.wahl138 - 1] : null
    const zahl = s.haft120.length
    if (!automatisch) delete s.w.zuenden120
    s.haft120 = s.haft120.filter((q) => {
      if (automatisch) {
        const nah =
          q.scharf138 <= s.t &&
          s.enemies.some((u) => u.hp > 0 && q.p.distanceTo(u) < 2.75 && ctx.visible(q.p, position(u, 0.94)))
        if (!(q.zuendzeit53 <= s.t) && !nah && paar?.a !== q.serial && paar?.b !== q.serial) return true
      } else if (wahl && wahl !== q) return true
      q.zeichen.bis = ctx.time
      kontakt({ ...q.ladung, fern: true }, q.p, q.d, q.hit, true)
      return false
    })
    if (s.haft120.length !== zahl) {
      delete s.laserpaar142
      if (s.w.wahl138 > 0) s.w.wahl138 = 0
    }
  }
  function update() {
    for (let i = brandherde.length - 1; i >= 0; i--) {
      const q = brandherde[i]
      if (q.ziel.hp <= 0 || q.bis <= ctx.time) brandherde.splice(i, 1)
      else if (q.ab <= ctx.time) {
        const p = position(q.ziel, 0.92)
        q.ab = ctx.time + 0.35
        q.system.damage(q.ziel, q.schaden, p, { id: q.id, load: 'fire' })
        ctx.fx(p, p, 'hit', true, 0.38)
      }
    }
    for (const q of s.haft120)
      if (q.fahrzeug) {
        q.p.copy(q.fahrzeug).add(q.relativ)
        Object.assign(q, q.p)
        q.zeichen.mesh?.position.copy(q.p)
      }
    if (s.haft120.length) zuenden(true)
    for (let i = wolken.length - 1; i >= 0; i--) {
      const q = wolken[i],
        rest = q.bis - ctx.time
      if (q.gas && rest > 0) {
        const eye = auge(),
          weg = q.p.distanceTo(eye)
        if (
          weg <= q.r &&
          (weg <= 0.02 || ctx.trace(q.p, eye.clone().sub(q.p).normalize(), weg) >= weg - 0.04)
        ) {
          s.gas = ctx.time + 0.3
          s.p.gasUntil = s.t + 0.49
        }
        if (!q.naechste || ctx.time > q.naechste) {
          q.naechste = ctx.time + 0.22
          umkreis(
            q.p,
            q.r,
            ctx.infantry?.units,
            (u) => (u.stunnedUntil = Math.max(u.stunnedUntil || 0, ctx.time + 0.5)),
          )
        }
      }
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
  }

  function umkreis(at, dist, liste, fn) {
    for (const a of liste ?? []) {
      if (a.hp <= 0 || Math.hypot(at.x - a.x, at.y - a.y - 1, at.z - a.z) > dist) continue
      const p = position(a, 1)
      if (at.distanceTo(p) > 1.6 && !ctx.visible(p, at)) continue
      fn(a)
    }
  }
  function effekt(e, p, hit) {
    const { id, load: k } = e
    if (id === 'gletscher' || id === 'taser' || id === 'gotthard')
      s[id === 'gletscher' ? 'strahl142' : 'lichtbogen142'] = {
        von: e.origin ?? auge(),
        nach: p,
        bis: s.t + 0.125,
      }
    if (id === 'billard' && k === 'normal' && hit?.target && hit.system === ctx.infantry)
      hit.target.stunnedUntil = ctx.time + 2.2
    if (k === 'impulse' && hit?.target && hit.system === ctx.infantry) {
      const d = position(p).sub(e.origin).normalize()
      hit.target.impulse = { x: d.x, z: d.z, speed: 6.5 }
    }
    if (k === 'flash' && ctx.state) {
      for (const u of s.enemies) u.stun ??= 0
      flashRound(s, e, p, p, system.emit, (_, u) => u.hp > 0)
      for (const u of s.enemies)
        if (u.flashUntil > s.t) u.stunnedUntil = Math.max(u.stunnedUntil || 0, ctx.time + u.flashUntil - s.t)
      return
    }
    if (k === 'flash' && p.distanceTo(auge()) < 6 && ctx.visible(auge(), p)) s.blind = ctx.time + 1.4
    if (k === 'emp') {
      if (hit?.target && hit.system === ctx.vehicles) hit.target.stunnedUntil = ctx.time + 4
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
      const q = kugelfeld(position(p, 1), 4.2, 5, k === 'gas' ? 0xa4b995 : 0x9da8ac, true)
      q.gas = k === 'gas'
      s.clouds.push({ ...q.p, until: s.t + 5, rauch: true })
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
      umkreis(p, k === 'buoy' ? 28 : 15, ctx.infantry?.units, (u) => {
        u.spotted = Math.max(u.spotted || 0, ctx.time + 7)
        if (k === 'decoy') {
          u.target = { x: p.x, y: p.y, z: p.z }
          u.choose = ctx.time + 4
          u.alert = ctx.time + 4
        }
      })
    }
  }

  // Alle Flugbahnen enden hier. Die Art der Ladung entscheidet erst
  // am Kontaktpunkt über Splitter, Markierung oder eine zeitliche Wirkung.
  function kontakt(e, p, d, hit, silent) {
    const { id, load: k } = e
    const brand = k === 'fire' || k === 'dragon' || id === 'flamer' || id === 'flamme'
    const blind = gewaltfrei.has(k) && id !== 'luchs'
    const spreng = k === 'explosive' || druck[id]
    const profil = spreng ? sprengprofil(e) : null
    const radius = blind ? 0 : id === 'alpenblick' ? 10 : (profil?.radius ?? druck[id] ?? (spreng ? 1.8 : 0))
    const koerper = hit?.system === ctx.infantry && hit?.target
    const damage = blind ? 0 : koerper ? koerperschaden(e) : e.damage
    const treffer = {
      id,
      load: k,
      damage: damage ?? 0,
      splashDamage: profil?.fläche ?? damage ?? 0,
      radius,
      silent,
      source: e.origin,
      serial: e.serial,
    }
    if (hit && !hit.target && d && Number.isFinite(hit.distance)) {
      const start = p.clone().addScaledVector(d, -hit.distance)
      const b = system.hindernis(start, d, hit.distance + 0.05)
      if (b?.body) schaden142(s, b, e, system.emit)
    }
    if (id === 'taser' && ctx.state) {
      if (koerper) hit.target.stun ??= 0
      tase(s, koerper || null, p, e.origin ?? auge(), system.emit, null, (_, u, at, emit) => {
        verbindung53(s, u, at, emit, e.fach53 || 1)
        u.stunnedUntil = Math.max(u.stunnedUntil || 0, ctx.time + 2.5)
      })
      return
    }
    if (hit && (e.bolzen138 || e.koppel138)) {
      const daten = {
        at: p,
        side: p.clone().addScaledVector(d, -0.06),
        d: hit.distance,
        victim: hit.system === ctx.infantry && hit.target,
        body: { fahrzeug: hit.system === ctx.vehicles ? hit.target?.id : null },
      }
      if (e.koppel138 && verbinde138(s, e, daten, system.emit)) return
      if (!hit.target && bolzentreffer(s, e, daten, d, system.emit)) return
    }
    if (id === 'sticky' && !e.fern) {
      if (!hit) return
      const punkt = p.clone().addScaledVector(d, -0.06)
      const fahrzeug = hit.system === ctx.vehicles ? hit.target : null
      s.haft120.push({
        ...punkt,
        serial: e.serial,
        gruppe53: e.gruppe53,
        scharf138: e.nah138 ? s.t + 0.8 : undefined,
        p: punkt,
        d,
        hit,
        ladung: e,
        fahrzeug,
        relativ: fahrzeug ? punkt.clone().sub(fahrzeug) : null,
        zeichen: kugelfeld(punkt, 0.105, 86400, 0xff7545),
      })
      ctx.toast('Haftladungen · ' + s.haft120.length + ' / 6 · B zum Zünden')
      return
    }
    if (k === 'reel') harpunenFund(s, { body: hit && !hit.target ? {} : null, at: p }, e)
    if (brand && hit?.target && hit.target.hp > 0 && !hit.target.convoy) {
      const profil = pulver(id)
      const q = brandherde.find((a) => a.ziel === hit.target)
      const bis = ctx.time + (profil?.takte || 5) * 0.35 + 0.01
      if (q) q.bis = bis
      else
        brandherde.push({
          ziel: hit.target,
          system: hit.system,
          id,
          schaden: profil?.brand || 4,
          bis,
          ab: ctx.time + 0.35,
        })
    }
    if (!blind) ctx.impact(p, d, treffer, hit)
    if (hit?.target && id === 'billard' && k === 'normal' && hit.system === ctx.infantry) {
      hit.target.impulse = { x: d.x, z: d.z, speed: 5.6 }
    }
    effekt(e, p, hit)
    if (hit && !hit.target && (id === 'gotthard' || k === 'hard')) {
      const dist = id === 'gotthard' ? 0.65 : 0.32
      const von = p.clone().addScaledVector(d, dist)
      const rueck = ctx.trace(von, d.clone().negate(), dist)
      if (rueck > 0.01 && rueck < dist)
        ctx.shoot(von, d, { id, range: 80, damage: damage * 0.52, silent: true })
    }
  }
  function schuss(e, silent = true) {
    if (e.id === 'gaemse') {
      if (!ctx.state || ctx.haken?.ziel?.()) {
        // Der Dachanker verwaltet seinen Rücklauf selbst. Die Gämse hat
        // nach einem abgeschlossenen Seilzug wieder genau einen Haken.
        if (s.w.seil136) s.w.slots[s.w.seil136.slot].mag = 1
        delete s.w.seil136
        ctx.seil?.aktion(false)
      }
      return
    }
    if (system.start(e)) return
    const von = e.winkel ? position(e.origin) : auge()
    if (e.type === 'melee') {
      ctx.shoot(von, blick(), { id: e.id, range: 2, damage: 68, silent: true })
      return
    }
    const range = einsatzweite(e.id, e.range)
    // Die native Streuung liefert pro Korn eine normierte Richtung.
    // Bei Corner stammt der Ursprung aus dem geprüften Schwenklauf.
    const salve = focusTick(s) && instant.has(e.id) && e.id !== 'saw' ? [] : null
    for (const dir of e.id === 'mortar' ? [e.direction] : richtungen(e)) {
      const d = position(dir)
      if (praezision(e.id) && s.w.aim > 0.9 && e.ruhig && s.p.ground) {
        // Über den weiten Hang soll die aus der Originalwaffe gezogene
        // Streuung am Ende der Reichweite gleich gross bleiben wie im Hof.
        // Keine Zielhilfe, auch das leere Gelände bekommt exakt denselben Kegel.
        const faktor = e.range / range
        const atem = breath(s, false)
        const mitte = ctx.state
          ? position(e.direction)
          : position(vec(e.yaw - atem.yaw, e.pitch - atem.pitch))
        d.sub(e.direction).multiplyScalar(faktor).add(mitte).normalize()
      }

      if (salve) {
        salve.push(d)
        continue
      }
      if (system.flug.launch(e, von, d, range)) continue
      const hit = ctx.ordnance(von, d, range)
      const punkt = hit?.point ?? von.clone().addScaledVector(d, range)
      ctx.infantry?.suppress?.(von, punkt, e, hit?.target)
      if (!hit?.target) ctx.infantry?.follow?.(von, d, von.distanceTo(punkt), e)
      ctx.fx(von, punkt, e.load === 'tracer' ? 'enemy' : 'rifle', silent)
      kontakt(e, punkt, d, hit, silent)
    }
    if (salve) system.flug.salve(e, von, salve, range)
  }
  return { schuss, blocked, obscured, update, zuenden, ...system }
}
