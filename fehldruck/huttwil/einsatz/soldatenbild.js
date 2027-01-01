import { restwaerme, waermePerson } from '../../swiss-waerme.js'
import { dienstfigur } from '../../actors.js'
import { jobs, soldierActor } from './soldatentreffer.js'
import { soldier } from './crew.js'
import { fernbild } from './soldaten-fernbild.js'
import { nebelgrenze } from './flugsicht.js'
const T = globalThis.THREE
const box = new T.BoxGeometry(),
  farben = new Map()
function gear(parent, c, x, y, z, w, h, t) {
  if (!farben.has(c)) farben.set(c, new T.MeshStandardMaterial({ color: c, roughness: 0.8 }))
  const mesh = new T.Mesh(box, farben.get(c))
  mesh.scale.set(w, h, t)
  mesh.position.set(x, y, z)
  parent.add(mesh)
  return mesh
}
function equip(scene, kind) {
  const rig = soldier(scene),
    { body, rifle, head } = rig
  switch (kind) {
    case 'mg':
      gear(rifle, 0x30382f, 0, -0.1, -0.22, 0.15, 0.16, 0.16)
      gear(rifle, 0x181d20, 0, 0, -0.64, 0.044, 0.044, 0.34)
      gear(body, 0x6d764b, 0, 0.28, 0.27, 0.4, 0.43, 0.22)
      break
    case 'sniper': {
      gear(rifle, 0x1f2922, 0, 0.094, -0.18, 0.065, 0.073, 0.33)
      gear(rifle, 0x222724, 0, 0, -0.63, 0.04, 0.04, 0.28)
      gear(head, 0x5b6241, 0, 0.18, 0, 0.37, 0.19, 0.36)
      rig.glint = new T.Mesh(box, new T.MeshBasicMaterial({ color: 0xfff5ca }))
      rig.glint.position.set(0, 0.094, -0.35)
      rifle.add(rig.glint)
      break
    }
    case 'sani':
      gear(body, 0x385543, 0, 0.32, 0.28, 0.42, 0.36, 0.18)
      for (const f of [1, -1]) {
        const x = 0.145 * f
        gear(body, 0xfaf5e1, x, 0.37, -0.17, 0.083, 0.118, 0.03)
        gear(body, 0x379573, x, 0.37, -0.187, 0.068, 0.025, 0.02)
      }
      gear(body, 0xf0f0dc, 0, 0.32, 0.375, 0.22, 0.055, 0.012)
      gear(body, 0xf0f0dc, 0, 0.32, 0.375, 0.055, 0.22, 0.012)
      break
    case 'funker':
      gear(body, 0x282f2b, 0.08, 0.29, 0.29, 0.26, 0.38, 0.18)
      gear(body, 0x242927, 0.184, 0.73, 0.28, 0.014, 0.65, 0.014)
      gear(head, 0xb69e56, 0, 0.14, 0, 0.298, 0.048, 0.315)
      break
    case 'sturm':
      gear(body, 0x2d3437, 0, 0.35, -0.16, 0.4, 0.25, 0.081)
      gear(head, 0x252c31, 0, 0.1, -0.126, 0.28, 0.111, 0.12)
      break
  }
  return rig
}

export function soldiersView(ctx) {
  const group = new T.Group(),
    pool = new Map(),
    fern = fernbild(group),
    auge = new T.Vector3()
  group.name = 'Huttwil · Besatzungen'
  group.matrixAutoUpdate = false
  ctx.scene.add(group)
  // Auch unsichtbare Skelette werden von Three.js durchgerechnet. Die
  // Modelle bleiben für den Grafikneustart in der Szene. Beim Ausleihen
  // genau die zuvor beweglichen Teile wieder einschalten.
  function parken(rig) {
    rig.node.visible = false
    const gelenke = (rig.aktiveMatrizen ??= [])
    rig.node.traverse((o) => {
      if (!o.matrixAutoUpdate) return
      gelenke.push(o)
      o.matrixAutoUpdate = false
    })
  }
  function aktivieren(rig) {
    if (rig.aktiveMatrizen) {
      for (const o of rig.aktiveMatrizen) o.matrixAutoUpdate = true
      rig.aktiveMatrizen.length = 0
    }
    rig.node.visible = true
  }
  // Die erste Figur baut die Geometrie für den ganzen Trupp einschliesslich
  // der Fahrzeugbesatzungen. Das gehört ins Laden, nicht in den ersten Schwenk.
  for (const kind of Object.keys(jobs)) {
    const rig = equip(group, kind)
    parken(rig)
    pool.set(kind, [rig])
  }
  const world = {
    armory: 5,
    op: 'huttwil',
    p: ctx.player,
    hof: { wagen: [] },
    t: 0,
    huttwilBoden(e, x, z) {
      const h = ctx.height?.(x, z) ?? e.y
      return { x, z, y: Math.abs(h - e.y) < 0.2 ? h : e.y, stufe: false }
    },
  }
  function detailed(u, t) {
    const actor = soldierActor(u, t)
    const grade = u.kind === 'mg' ? 'laborVisier' : u.kind === 'sturm' ? 'laborWeste' : null
    const r = dienstfigur(group, actor, world, grade)
    if (u.kind === 'sniper') {
      r.glint = new T.Mesh(box, new T.MeshBasicMaterial({ color: 0xfff5ca }))
      r.glint.position.set(0, 0.094, 0.34)
      r.weapon.add(r.glint)
    }
    if (u.kind === 'sani') {
      for (const sign of [-1, 1]) {
        gear(r.node, 0xf0f0dc, sign * 0.293, 1.34, 0.05, 0.048, 0.154, 0.135)
        gear(r.node, 0x379573, sign * 0.32, 1.34, 0.05, 0.015, 0.036, 0.097)
        gear(r.node, 0x379573, sign * 0.32, 1.34, 0.05, 0.015, 0.097, 0.036)
      }
    }
    return r
  }
  // Die erste Nahfigur jeder vorhandenen Rolle schon beim Laden bauen.
  // Der Pool ist derselbe wie am Boden. Zusätzliche Figuren bei Gruppen
  // entstehen weiterhin nur einzeln nach dem Ende eines Schwenks.
  function vorbereiten(units, t) {
    for (const kind of Object.keys(jobs)) {
      const key = kind + '/nah'
      const u = units.find((e) => e.hp > 0 && e.kind === kind)
      if (!u || pool.has(key)) continue
      const rig = detailed(u, t)
      parken(rig)
      pool.set(key, [rig])
    }
  }
  const rooms = new Map(ctx.innen.raeume.map((r) => [r.key, r.gruppe]))
  // Die engste Optik zeigt die Dienstfiguren mit beweglichen Armen,
  // Beinen und Rollenwaffen. Die sechs Plätze folgen der Bildmitte.
  // Der übrige Trupp bleibt im gemeinsamen Zeichenaufruf sichtbar.
  const imFokus = new Set()
  const reihenfolge = []
  function nahoptik(units, camera, grenze) {
    imFokus.clear()
    if (!camera) return
    const ziele = []
    for (const u of units) {
      const d2 = camera.position.distanceToSquared(u)
      if (u.hp <= 0 || d2 >= grenze || (u.story && d2 <= 1100 ** 2)) continue
      const r = u.layer === 'room' && rooms.get(u.postId)
      if (r && (!r.visible || !r.parent.visible)) continue
      const { x, y, z } = auge.set(u.x, u.y + 0.92 - 0.42 * (u.crouch || 0), u.z).project(camera)
      if (Math.abs(x) > 1.1 || Math.abs(y) > 1.1 || Math.abs(z) > 1) continue
      // Ein kleiner Puffer vermeidet Flackern bei zwei fast gleich nahen Zielen.
      ziele.push({ u, abstand: (x * camera.aspect) ** 2 + y * y - (u.rig ? 0.1 : 0) })
    }
    ziele.sort((a, b) => a.abstand - b.abstand)
    for (let j = 0; j < Math.min(6, ziele.length); j++) imFokus.add(ziele[j].u)
  }
  function nachEntfernung(units) {
    // Ein vorbereitetes Skelett pro Rolle. Den ersten Zugriff bekommt
    // die nächste Wache am Fadenkreuz, unabhängig von der Spawnfolge.
    // Die Reihenfolge der Simulation bleibt dabei unverändert.
    reihenfolge.length = 0
    if (!imFokus.size) return units
    for (const u of imFokus) reihenfolge.push(u)
    for (const u of units) if (!imFokus.has(u)) reihenfolge.push(u)
    return reihenfolge
  }
  // Eine eigene Abzugsfigur pro Rolle verhindert, dass die Rückblende
  // ein gerade für einen anderen Trupp verwendetes Skelett verändert.
  const album = new Map()
  function foto(u, actor, t) {
    if (!album.has(u.kind)) album.set(u.kind, detailed(u, t))
    const rig = album.get(u.kind),
      live = u.rig?.node,
      visible = live?.visible
    rig.node.visible = false
    rig.stellen(actor, { ...world, t }, 2, ctx.options)
    rig.node.visible = true
    if (live) live.visible = false
    return () => {
      rig.node.visible = false
      if (live) live.visible = visible
    }
  }
  function release(u) {
    if (!u.rig) return
    if (u.rig.node.userData.ir) waermePerson(u.rig.node, false)
    parken(u.rig)
    pool.get(u.rig.key).push(u.rig)
    u.rig = null
  }
  // Der Drehpunkt des Sensors bleibt beim normalen Orbit stehen. Nur ein
  // tatsächlicher Schwenk oder Zoom hält die teuren Neuaufbauten kurz an.
  let zielX,
    zielZ,
    winkel,
    ruhigAb = 0
  function schwenk(ziel, fov, t) {
    if (!ziel) {
      zielX = undefined
      return false
    }
    if (
      zielX === undefined ||
      Math.hypot(ziel.x - zielX, ziel.z - zielZ) > 0.2 ||
      Math.abs(fov - winkel) > 0.08
    )
      ruhigAb = t + 0.06
    zielX = ziel.x
    zielZ = ziel.z
    winkel = fov
    return t < ruhigAb
  }
  function draw(units, t) {
    world.t = t
    const cam = ctx.camera?.position ?? ctx.player
    const ir = ctx.vehicleIR || ctx.flight?.infrared || (ctx.phase === 'foot' && ctx.arsenal?.status?.thermal)
    const luft = ctx.flight?.air?.() && ctx.camera?.isPerspectiveCamera
    const sensor = luft && ctx.flight.state
    const fernzoom = sensor?.fernoptik && sensor.zoom && !sensor.flug && !ctx.flight.external
    // Auch in der Übersicht und beim Wechsel zum Absprung die bereits
    // vorbereiteten Instanzpuffer und denselben Bildrandfilter nutzen.
    const absprung = ctx.phase === 'ride' || ctx.phase === 'fall' || ctx.phase === 'chute'
    // Die Frontkamera ist schon vor dem Trupptakt ausgerichtet. Auch
    // beim Helistart die Fernpuffer, Zoomgeometrie und den gepufferten
    // Bildrand nutzen. Nahfiguren und Schützen behalten ihre Skelette.
    const heli = ctx.phase === 'vehicle' && ctx.vehicles?.imHeli
    const bord = luft || ((absprung || heli) && ctx.camera?.isPerspectiveCamera)
    fern.start(bord ? ctx.camera : null, ctx.canvas?.height || 540)
    const grenze = luft ? nebelgrenze(ctx.clock?.dunst) ** 2 : 1600 ** 2
    const nah = luft && (fernzoom || (ctx.flight.active === 'ac' && ctx.camera.fov <= 3))
    nahoptik(units, nah && ctx.camera, grenze)
    let aufbau = !schwenk(bord && ctx.flight?.center, ctx.camera?.fov, t)
    for (const u of nachEntfernung(units)) {
      const r = u.layer === 'room' && rooms.get(u.postId)
      const d2 = (u.x - cam.x) ** 2 + (u.z - cam.z) ** 2 + (u.y - cam.y) ** 2
      if (
        (u.hp <= 0 &&
          !(t < u.stripUntil) &&
          (d2 > 110 ** 2 || ctx.options?.versteckt51?.has(soldierActor(u, t)))) ||
        (r && (!r.visible || !r.parent.visible)) ||
        d2 >= grenze
      ) {
        release(u)
        continue
      }
      const range = u.story ? 1100 : u.kind === 'sniper' && u.lift > 0.4 ? 265 : 110
      // Die niedrigen Helikopter kommen im Zoom bis auf wenige Meter
      // heran. Auch innerhalb der bisherigen Fernschwelle ist die volle
      // Figur im Fokus nötig. Schützen mit Sicht behalten ihren Mündungspunkt.
      const fokus = imFokus.has(u)
      const fernziel =
        bord && (d2 > 44 ** 2 || fokus) && u.hp > 0 && (!u.see || d2 > range ** 2) && !(t < u.stripUntil)
      const px = fernziel ? fern.groesse(u) : 0
      if (px < 0) {
        release(u)
        continue
      }
      const thermal = ir && !ctx.arsenal?.obscured?.(cam, auge.set(u.x, u.y + 1.4, u.z))
      if (!fokus && d2 > range ** 2 && u.hp > 0 && fern.eintragen(u, thermal, px)) {
        release(u)
        continue
      }
      // Grosse Kameraentfernung und Zoom gemeinsam betrachten. Der
      // Kontaktstreifen erzwingt dieselbe Nahfigur auch bei Lufttreffern.
      let near =
        fokus ||
        (u.hp <= 0 && d2 < 44 ** 2) ||
        t < u.stripUntil ||
        d2 < (u.rig?.stellen ? 44 : 36) ** 2 ||
        (d2 < 1100 ** 2 && ctx.camera?.fov < 12 && (u.story || u.kind === 'sniper'))
      let key = u.kind + (near ? '/nah' : '')
      // Mehrere neu sichtbare Missionsfiguren über Bilder verteilen.
      // Bis ihr Skelett bereit ist, bleiben sie als Fernfigur im Bild.
      if (fernziel && u.rig?.key !== key && !pool.get(key)?.length) {
        if (aufbau) aufbau = false
        else if (u.rig) {
          key = u.rig.key
          near = !!u.rig.stellen
        } else if (fern.eintragen(u, thermal, px)) continue
      }
      if (u.rig && u.rig.key !== key) release(u)
      if (!u.rig) {
        if (!pool.has(key)) pool.set(key, [])
        u.rig = pool.get(key).pop() ?? (near ? detailed(u, t) : equip(group, u.kind))
        u.rig.key = key
        aktivieren(u.rig)
      }
      const { node, pose, glint } = u.rig
      // Nur die Nahfigur wechselt bei der Animation ihre sichtbaren Teile.
      if (node.userData.ir && (near || !thermal)) waermePerson(node, false)
      if (near) {
        u.rig.stellen(
          soldierActor(u, t),
          world,
          (u.hp <= 0 && d2 < 44 ** 2) || t < u.stripUntil || d2 < 11 ** 2 ? 2 : d2 < 24 ** 2 ? 1 : 0,
          ctx.options || { gore: 'full', blutmenge: 1 },
        )
      } else {
        const fall = u.hp > 0 ? 0 : Math.min(1, (t - u.dead) * 1.85)
        node.position.set(u.x, u.y + fall * 0.17, u.z)
        node.rotation.set(fall * 1.55, u.yaw, fall * 0.25, 'YXZ')
        pose(u.stride, u.speed, 0, u.crouch, 0, t, false, {
          lift: u.loading > 0 ? 0 : u.lift,
          kick: Math.max(0, 1 - (t - u.shot) * 8),
          pitch: u.pitch,
          fall,
          hit: Math.max(0, 1 - (t - u.hurt) * 4),
        })
      }
      if (thermal) {
        const waerme = restwaerme(u, t)
        if (!node.userData.ir || u.rig.waerme !== waerme) waermePerson(node, true, u, t)
        u.rig.waerme = waerme
      }
      if (glint) {
        glint.visible = !thermal && u.hp > 0 && u.lift > 0.8 && u.next - t < 0.95 && u.stunnedUntil <= t
        glint.scale.setScalar(0.085 + 0.044 * Math.sin(t * 13))
      }
    }
    fern.ende()
  }
  return { draw, release, foto, vorbereiten }
}
