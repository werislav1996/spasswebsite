import { soldier } from './crew.js'
import { gehen } from './rettungswege.js'
import { dist, oben } from './soldatenwelt.js'

const T = globalThis.THREE
const { clamp } = T.MathUtils

// Die Wachen stehen absichtlich nicht in infantry.units. So bleiben Zielhilfe,
// Thermalsicht, Minikarte, Treffer und die Eroberungsprüfung auf Gegner beschränkt.
function uniform(root, schnitte) {
  const rig = soldier(root)
  const ton = new T.Color()
  rig.node.traverse((teil) => {
    if (!teil.isMesh) return
    teil.castShadow = false
    const original = teil.geometry
    if (!schnitte.has(original)) {
      // Ein eigener Farbsatz pro Körperteil, gemeinsam für alle Posten.
      // Geometrie und Material der Gegner und Fahrzeugbesatzungen bleiben intakt.
      const farben = new Map([
        [0x47533d, new T.Color(teil === rig.head ? 0x299dff : 0x355372)],
        [0x333b2e, new T.Color(teil === rig.head ? 0x114da8 : 0x1e354f)],
        [0x747256, new T.Color(0x537c9c)],
        [0xb94a33, new T.Color(0x54ebff)],
      ])
      const farbe = original.attributes.color
      let schnitt = original
      for (let i = 0; i < farbe.count; i++) {
        const ersatz = farben.get(ton.fromBufferAttribute(farbe, i).getHex())
        if (!ersatz) continue
        if (schnitt === original) schnitt = original.clone()
        schnitt.attributes.color.setXYZ(i, ersatz.r, ersatz.g, ersatz.b)
      }
      schnitte.set(original, schnitt)
    }
    teil.geometry = schnitte.get(original)
  })
  return rig
}

// Die Tür bleibt frei. Auf jeder Seite führt die Streife vom Eingang ein
// Stück entlang der Fassade oder schräg auf den Vorplatz hinaus.
function streife(ctx, post, seite) {
  const winkel = ctx.innen.raeume.find((r) => r.key === post.id)?.yaw ?? 0
  const s = Math.sin(winkel),
    c = Math.cos(winkel)
  const ort = (quer, vor) => ({
    x: post.x + seite * c * quer - s * vor,
    z: post.z + seite * s * quer + c * vor,
  })
  let stand
  for (const vor of [0.6, 2.1, 3.9, 6.2]) {
    for (const quer of [2.4, 1.5, 3.8, 5.2]) {
      const a = ort(quer, vor)
      if (!ctx.floor.frei(a.x, a.z) || ctx.vehicles.contains(a.x, a.z, 0.42) || dist(a, ctx.player) < 1)
        continue
      a.y = ctx.height(a.x, a.z)
      stand ??= a
      for (const [q, v] of [
        [4.5, 0.6],
        [2.6, 3],
        [0, 3.5],
        [2, 0],
      ]) {
        const b = gehen(ctx, a, ort(quer + q, vor + v))
        if (b) return [a, b]
      }
    }
  }
  return stand && [stand]
}

export function besatzung(ctx) {
  const root = new T.Group(),
    schnitte = new Map(),
    reserve = [],
    wachen = []
  root.name = 'Huttwil · Postenwache'
  root.matrixAutoUpdate = false
  ctx.scene.add(root)
  const staerke = (post) => (post?.captured ? 2 : 0)
  let verteidigt = null,
    einsatz = null,
    naechsteWahl = 0

  function sichtbar(rig, an) {
    rig.node.visible = an
    // Die Szene räumt auch beim WebGL-Neustart die gepoolten Figuren auf.
    rig.node.traverse((o) => {
      o.matrixAutoUpdate = an
    })
  }
  function abziehen(i) {
    const [w] = wachen.splice(i, 1)
    sichtbar(w.rig, false)
    reserve.push(w.rig)
  }
  function stop() {
    while (wachen.length) abziehen(wachen.length - 1)
    verteidigt = null
    einsatz = null
    naechsteWahl = 0
  }
  function besetzen(post, seite) {
    const weg = streife(ctx, post, seite)
    if (!weg) return
    const rig = reserve.pop() ?? uniform(root, schnitte)
    sichtbar(rig, true)
    const { x, y, z } = weg[0]
    rig.node.rotation.y = Math.atan2(post.x - x, post.z - z)
    wachen.push({
      x,
      y,
      z,
      rig,
      post,
      seite,
      weg,
      index: 0,
      pause: seite > 0 ? 3.7 : 0.7,
      schritt: 0,
      visier: 0,
      schuss: -1,
      bereit: 0,
      blick: 0,
      pose: 0,
    })
  }
  function verteilen() {
    const mobil = ctx.mobile || ctx.options?.low
    const nahe = []
    for (const post of ctx.infantry.posts) {
      if (!staerke(post)) continue
      const d = Math.hypot(post.x - ctx.player.x, post.y - ctx.player.y, post.z - ctx.player.z)
      const besetzt = wachen.some((w) => w.post === post)
      if (d > (mobil ? 86 : 132) + (besetzt ? 9 : 0)) continue
      nahe.push({ post, rang: post === verteidigt ? -100 : d - (besetzt ? 7 : 0) })
    }
    const posten = nahe.sort((a, b) => a.rang - b.rang).slice(0, mobil ? 1 : 2)
    for (let i = wachen.length - 1; i >= 0; i--) {
      if (!posten.some((p) => p.post === wachen[i].post)) abziehen(i)
    }
    for (const { post } of posten) {
      for (const seite of [-1, 1]) {
        if (!wachen.some((w) => w.post === post && w.seite === seite)) besetzen(post, seite)
      }
    }
  }
  function schwenken(w, ziel, dt) {
    const r = w.rig.node.rotation
    const d = Math.atan2(Math.sin(ziel - r.y), Math.cos(ziel - r.y))
    r.y += clamp(d, -dt * 4, dt * 4)
    return Math.abs(d)
  }
  function gehenOderWachen(w, dt) {
    w.pause -= dt
    if (w.pause > 0 || w.weg.length < 2) {
      const blick = Math.atan2(w.post.x - w.x, w.post.z - w.z)
      schwenken(w, blick + 0.68 * Math.sin(ctx.time * 0.9 + w.seite), dt)
      return 0
    }
    const ziel = w.weg[1 - w.index]
    const d = dist(w, ziel)
    if (d < 0.04) {
      w.index = 1 - w.index
      w.pause = 2.8 + w.seite * 0.65
      return 0
    }
    if (schwenken(w, Math.atan2(w.x - ziel.x, w.z - ziel.z), dt) > 0.29) return 0
    const schritt = Math.min(1.14 * dt, d)
    const weiter = gehen(ctx, w, {
      x: w.x + ((ziel.x - w.x) * schritt) / d,
      z: w.z + ((ziel.z - w.z) * schritt) / d,
    })
    if (!weiter || dist(weiter, ctx.player) < 0.85) {
      w.index = 1 - w.index
      w.pause = 1.1
      return 0
    }
    Object.assign(w, weiter)
    w.schritt += schritt * 5.9
    return 0.66
  }

  const richtung = new T.Vector3(),
    zumSpieler = new T.Vector3()
  function freieBahn(von, nach) {
    if (!ctx.visible(von, nach)) return false
    richtung.subVectors(nach, von)
    const d = richtung.length()
    richtung.normalize()
    // Das selbst gefahrene Fahrzeug ist vom Fahrzeug-Raycaster ausgenommen.
    zumSpieler.set(ctx.player.x, ctx.player.y + 1.1, ctx.player.z).sub(von)
    const t = zumSpieler.dot(richtung)
    if (t > 0 && t < d && zumSpieler.lengthSq() - t * t < (ctx.vehicles.current ? 6.25 : 0.56)) return false
    return !ctx.vehicles.raycast(von, richtung, d)
  }
  const brusthoehe = (u) => 1.22 - 0.49 * (u.crouch || 0)
  function feind(w, gegner) {
    const von = oben(w, 1.43)
    let ziel,
      best = 48
    for (const u of gegner) {
      if (!(u.hp > 0)) continue
      const d = dist(w, u)
      if (d < best && freieBahn(von, oben(u, brusthoehe(u)))) {
        ziel = u
        best = d
      }
    }
    return ziel
  }
  function wachdienst(w, dt, gegner) {
    const t = ctx.time
    if (!gegner || !einsatz.wache) w.ziel = null
    else if (t >= w.blick) {
      w.ziel = feind(w, gegner)
      w.blick = t + 0.38
    }
    if (w.ziel && (w.ziel.hp <= 0 || !gegner.includes(w.ziel) || dist(w, w.ziel) > 48)) w.ziel = null
    const u = w.ziel
    w.visier = clamp(w.visier + (u ? 4 : -3) * dt, 0, 1)
    let gang = 0,
      pitch = 0,
      bereit = false
    if (u) {
      const d = schwenken(w, Math.atan2(w.x - u.x, w.z - u.z), dt)
      pitch = Math.atan2(u.y + brusthoehe(u) - w.y - 1.43, dist(w, u))
      bereit = d < 0.07 && w.visier === 1 && t >= w.bereit
    } else gang = gehenOderWachen(w, dt)
    const { rig } = w
    rig.node.position.copy(w)
    if (bereit || t >= w.pose) {
      const kick = Math.max(0, 1 - 7 * (t - w.schuss))
      rig.pose(w.schritt, gang, 0, 0, 0, t, false, { lift: w.visier, kick, pitch, hit: 0, fall: 0 })
      w.pose = t + (dist(ctx.player, w) < 28 || u ? 1 / 25 : 1 / 9)
    }
    if (!bereit) return
    const von = rig.muzzle(),
      nach = oben(u, brusthoehe(u))
    if (!freieBahn(oben(w, 1.43), nach) || !freieBahn(von, nach)) {
      w.bereit = t + 0.25
      return
    }
    einsatz.wache--
    w.schuss = t
    w.bereit = t + 3.9 + w.seite * 0.4
    w.pose = 0
    const klang = ctx.airSound?.enemy?.('carbine', von)
    ctx.fx(von, nach, 'rifle', !!klang)
    // Den regulären Brusttreffer auswerten, ohne dem Spieler einen Kill
    // gutzuschreiben oder seine persönliche Treffer-Rückblende auszulösen.
    ctx.infantry.damage(u, 10, null, {
      source: von,
      owner: 'ally',
      dir: richtung.clone(),
      id: 'carbine',
      direct: true,
      environment: false,
    })
  }
  function update(dt, angriff) {
    if (ctx.missions?.story || ctx.missions?.current || !['foot', 'vehicle', 'support'].includes(ctx.phase))
      return stop()
    if (!(dt > 0)) return
    const post = angriff?.post?.captured ? angriff.post : null
    if (post !== verteidigt) {
      verteidigt = post
      // Die Abwehr bindet die ersten Angreifer. Die restlichen Schüsse
      // gehören zum Angriff und bleiben bei Aufträgen und im Spielstand erhalten.
      einsatz = angriff?.einsatz ?? {}
      einsatz.wache ??= 16
      naechsteWahl = 0
    }
    if (ctx.time >= naechsteWahl || wachen.some((w) => !w.post.captured)) {
      verteilen()
      naechsteWahl = ctx.time + 0.35
    }
    for (const w of wachen) wachdienst(w, dt, w.post === verteidigt ? angriff.gegner : null)
  }
  return { update, stop, staerke, wachen }
}
