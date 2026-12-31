// node fehldruck/tests/huttwil-fuss.mjs
import assert from 'node:assert/strict'
import './swiss-three.mjs'
const { newGame } = await import('../mission.js')
const { bodenwaffen142 } = await import('../actors.js')
const { blickfeld } = await import('../blick.js')
const { FOKUS, focusLeft } = await import('../fokus.js')
const { slotIndex } = await import('../ausruestung.js')
const { weaponChoices } = await import('../controls.js')
const { createArsenal } = await import('../huttwil/einsatz/arsenal.js')
const { katalog } = await import('../huttwil/einsatz/arsenal-lager.js')
const { createFoot } = await import('../huttwil/einsatz/fuss.js')
const T = globalThis.THREE

function welt(saved, hoehe = 127) {
  const p = { x: -83, y: hoehe, z: 55, pitch: 0, yaw: 0, hp: 100, armor: 10 }
  const s = newGame()
  Object.assign(s, { huttwil: {}, op: 'huttwil', enemies: [] })
  const hits = []
  const ctx = {
    state: s,
    scene: new T.Scene(),
    options: { fov: 67, motion: true },
    camera: new T.PerspectiveCamera(),
    player: p,
    phase: 'foot',
    held: new Set(),
    move: { x: 0, y: 0 },
    saved: { arsenal: saved },
    time: 0,
    dirty() {},
    height: () => hoehe,
    haken: {},
    netz: { stand() {} },
    infantry: { units: [] },
    vehicles: {
      list: [],
      contains() {
        return false
      },
    },
    floor: {
      stand: (q) => q.dachY ?? hoehe,
      valid: () => true,
      inside: () => true,
      walk(a, dx, dz) {
        a.x += dx
        a.z += dz
      },
    },
    visible: () => true,
    fov(v) {
      this.camera.fov = v
    },
    toast() {},
    fx() {},
    seil: {
      aktion() {
        hits.push('haken')
      },
    },
    trace(p, v, r) {
      const l = v.y < 0 ? (hoehe - p.y) / v.y : r
      return l >= 0 && l < r ? l : r
    },
    ordnance(p, v, r) {
      const l = this.trace(p, v, r)
      if (l < r) return { point: p.clone().addScaledVector(v, l), distance: l }
    },
    impact(p, v, e) {
      hits.push(e.id)
    },
    shoot(p, v, e) {
      hits.push(e.id)
    },
  }
  const a = (ctx.arsenal = createArsenal(ctx))
  const foot = (ctx.foot = createFoot(ctx))
  const step = (i = {}, n = 1) => {
    for (let k = 0; k < n; k++) {
      const dt = a.timeScale / 120
      ctx.time += dt
      ctx.fire = !!i.fire
      ctx.aim = !!i.aim
      a.input(i)
      foot.move(i, dt)
      a.update(dt)
      foot.camera(dt)
    }
  }
  foot.reset()
  return { s, ctx, a, p, step, hits }
}
{
  const { ctx, p, s, a, step } = welt()
  assert.equal(p, s.p)
  assert.equal(s, a.state)
  assert.deepEqual(
    weaponChoices(s).map((q) => q.id),
    ['sg550', 'gaemse', 'pistol', 'hornisse'],
  )
  step({ dx: 0.4, dy: 0.12 })
  assert.equal(p.yaw, 0.4)
  assert.equal(p.pitch, 0.12)
  step({ aim: true }, 90)
  assert.equal(ctx.camera.fov, blickfeld(s.w, 1, 67))
  assert.ok(ctx.camera.fov < 67)
  ctx.camera.aspect = 0.58
  ctx.options.fov = 72
  step({ aim: true })
  assert.equal(ctx.camera.fov, blickfeld(s.w, 0.58, 72))
  step({ lean: 1 }, 65)
  assert.ok(p.lean > 0.46)
  assert.ok(ctx.camera.position.x > p.x + 0.35)
  step({ jump: true })
  step({}, 27)
  assert.ok(!p.ground && p.y > 127.5)
  step({}, 97)
  assert.ok(p.ground)
  step({ sprint: true, z: 1 }, 75)
  assert.ok(p.sprinting && p.speed > 5.8)
  step({ sprint: true, z: 1, crouch: true })
  assert.equal(p.motion?.kind, 'slide')
  step({}, 135)
  step({ crouch: true })
  step({ x: 1, jump: true, sprint: true })
  assert.equal(p.motion?.kind, 'dive')
  step({}, 108)
  assert.ok(!p.motion)
  step({ slowPress: true })
  assert.ok(focusLeft(s) > 2.9)
  assert.equal(a.timeScale, FOKUS.rate)
  assert.equal(s.energy, 100)
  a.creditKill(true)
  assert.equal(s.energy, 150)
  step({}, 360)
  assert.equal(a.timeScale, 1)
  step({ slot: slotIndex(3) })
  assert.equal(a.status.id, 'pistol')
  const saved = structuredClone(a.save())
  const again = welt(saved)
  assert.equal(again.a.status.id, 'pistol')
  assert.equal(again.s.energy, 150)
}
{
  const { s, p, ctx, a, step, hits } = welt({
    slots: [
      { id: 'm82', mag: 2 },
      { id: 'compact', mag: 4 },
    ],
    slot: 1,
  })
  assert.equal(a.status.id, 'compact')
  assert.equal(a.status.ammo, 4)
  assert.equal(s.w.slots[1].id, 'm82')
  assert.equal(s.w.slots[1].mag, 2)
  ctx.infantry.units.push({ id: 'unit', x: p.x, y: p.y, z: p.z - 1, hp: 100 })
  step({ melee: true })
  assert.equal(s.pose.id, 'punch')
  step({}, 56)
  assert.ok(hits.includes('punch'))
  step({ grenade: true })
  assert.equal(s.w.grenades, 1)
  step({}, 38)
  assert.equal(s.projectiles[0]?.item, 'grenade')
  const speed = Math.hypot(s.projectiles[0].vx, s.projectiles[0].vz)
  assert.ok(speed > 12)
  step({}, 271)
  assert.equal(hits.filter((k) => k === 'grenade').length, 1)
  assert.equal(s.projectiles.length, 0)
  step({ grenade: true, aim: true })
  step({}, 38)
  assert.ok(Math.hypot(s.projectiles[0].vx, s.projectiles[0].vz) < 8)
  assert.equal(a.save().grenades, 0)
}
{
  const { ctx, a, step, s } = welt()
  step({ slot: 3 })
  step({}, 90)
  step({ fire: true, pressed: true })
  step({}, 5)
  assert.ok(a.remote)
  const y = s.drohne136.y
  step({ jump: true }, 22)
  assert.ok(s.drohne136.y > y)
  step({ crouch: true }, 27)
  assert.ok(s.drohne136.y < y)
  a.command('KeyF')
  step()
  assert.ok(!a.remote)
}

{
  const { s, a, step } = welt({ slots: [{ id: 'murmeltier' }] })
  step({ fire: true, pressed: true })
  step({}, 42)
  assert.ok(a.remote)
  const z = s.boden138.z
  step({ z: 1 }, 48)
  assert.ok(s.boden138.z < z - 1)
  a.command('KeyF')
  step()
  assert.equal(a.remote, false)
}
{
  const { s, a, step } = welt({ slots: [{ id: 'chronos' }] })
  step({ alt: true })
  assert.ok(focusLeft(s) > 0)
  assert.equal(a.timeScale, FOKUS.rate)
  assert.equal(s.w.chronos, undefined)
  step({ fire: true, pressed: true })
  assert.deepEqual(s.w.marken136, [])
}
{
  const { s, a, step } = welt({ slots: [{ id: 'sticky' }] })
  assert.equal(a.feldbefehl('gruppe'), true)
  assert.equal(a.feldbefehl('zeit'), true)
  const g = s.w.slots[s.w.slot]
  assert.equal(g.gruppe53, 1)
  assert.ok(g.zeit53 > 0)
  step({ fire: true, pressed: true, dy: -0.32 })
  step({}, 135)
  assert.equal(s.haft120[0]?.gruppe53, 1)
  step({ alt: true })
  assert.ok(s.haft120[0].zuendzeit53 > s.t)
  step({}, g.zeit53 * 120 + 5)
  assert.equal(s.haft120.length, 0)
}
{
  const { s, ctx, a, step, hits } = welt({ slots: [{ id: 'gaemse' }] })
  step({ fire: true, pressed: true })
  assert.equal(s.w.seil136?.art, 'leer')
  step({}, 220)
  assert.ok(!s.w.seil136)
  ctx.haken.ziel = () => ({ x: 0, y: 150, z: 0 })
  step({ fire: true, pressed: true })
  assert.ok(hits.includes('haken'))
  assert.ok(!s.w.seil136)
}
{
  const { s, a, p } = welt()
  const vor = { x: p.x, y: p.y + 0.8, z: p.z },
    hinter = { ...vor, z: p.z - 4 }
  assert.equal(a.deckt(vor, hinter), false)
  s.schild138 = { ...p, z: p.z - 2 }
  assert.ok(a.deckt(vor, hinter))
  assert.equal(a.deckt({ ...vor, y: p.y + 2 }, { ...hinter, y: p.y + 2 }), false)
  delete s.schild138
  s.schaum142 = [
    {
      left: p.x - 0.35,
      right: p.x + 0.35,
      low: p.y,
      high: p.y + 1,
      front: p.z - 1,
      back: p.z - 2,
      bis: s.t + 2,
    },
  ]
  assert.ok(a.deckt(vor, hinter))
}
{
  const { s, step, ctx } = welt({ slots: [{ id: 'flamer' }] })
  step({ fire: true, pressed: true, dy: -0.3 })
  step({ fire: true }, 66)
  assert.ok(s.fireWaves.length > 0)
  assert.ok(ctx.scene.children.some((c) => c.name.startsWith('Flammenwerfer') && c.visible))
  step({}, 166)
  assert.ok(s.fireZones.length > 0)
}
// Die Beschriftung des Werkstattmodells wird im Browser auf ein Canvas gezeichnet.
globalThis.document = { createElement: () => ({ getContext: () => ({ fillText() {}, drawImage() {} }) }) }
for (const hoehe of [-34, 132]) {
  const { a, s, step } = welt(undefined, hoehe)
  assert.equal(a.aufnehmen(), false)
  const gewehr = s.w.slots[1]
  gewehr.mag = 11
  step({ ablegen: true })
  assert.equal(s.w.slots[1], null)
  assert.equal(s.w.slot, 2)
  assert.equal(a.ablage().pos.gun, gewehr)
  const stage = new T.Group()
  const draw = bodenwaffen142(stage)
  draw(s)
  const boden = stage.getObjectByName('Ablage · ' + gewehr.id)
  assert.ok(boden.visible && boden.children.length > 0)
  assert.ok(Math.abs(boden.position.y - hoehe) < 0.02)
  assert.ok(Math.abs(a.ablage().pos.y - hoehe - 0.061) < 1e-7)
  const gespeichert = structuredClone(a.save())
  assert.equal(gespeichert.slots[1], null)
  const geladen = welt(gespeichert, hoehe)
  assert.equal(geladen.s.w.slots[1], null)
  assert.equal(geladen.a.ablage().pos.gun.mag, 11)
  assert.equal(geladen.a.aufnehmen(), true)
  assert.equal(geladen.s.w.slots[1].mag, 11)
  assert.equal(geladen.a.ablage(), null)
  step({}, 100)
  assert.equal(a.aufnehmen(), true)
  assert.equal(s.w.slots[1], gewehr)
  draw(s)
  assert.equal(boden.visible, false)
  assert.equal(a.aufnehmen(), false)
  step({}, 100)
  step({ slot: 0 })
  step({}, 100)
  step({ ablegen: true })
  assert.equal(s.w.slots[0].id, 'pistol')
}
for (const hoehe of [-34, 132]) {
  const { s, a, step } = welt({ slots: [{ id: 'murmeltier' }] }, hoehe)
  step({ fire: true, pressed: true })
  step({ z: 1 }, 67)
  assert.equal(a.remote, true)
  assert.equal(s.boden138.y, hoehe)
  assert.ok(s.boden138.z < 53)
  const test = welt({ slots: [{ id: 'gletscher' }] }, hoehe)
  test.step({ dy: -0.4, fire: true, pressed: true })
  test.step({ fire: true }, 32)
  assert.ok(test.s.schaum142?.length)
  assert.equal(test.s.schaum142[0].low, hoehe)
}
{
  const { ctx, s, step, hits, p } = welt()
  // Erst nach dem Abschuss schliesst sich der Schussweg.
  let wand = p.z - 29
  ctx.ordnance = (o, d, r) => {
    const l = (wand - o.z) / d.z
    if (l > 0 && l < r) return { point: o.clone().addScaledVector(d, l), distance: l }
  }
  step({ slowPress: true })
  step({ fire: true, pressed: true })
  const q = s.projectiles[0]
  assert.equal(q.flight, 2)
  assert.equal(hits.length, 0)
  assert.ok(Math.abs(q.age - 1 / 120) < 1e-8)
  step({}, 5)
  assert.ok(Math.abs(q.age - 0.05) < 1e-8)
  wand = p.z - 11.45
  step({}, 7)
  assert.deepEqual(hits, ['sg550'])
  assert.equal(s.projectiles.length, 0)
}
for (const id of katalog) {
  const { s, ctx, a, step, p } = welt({ slots: [{ id }] })
  ctx.infantry.units.push({ id: 'posten', x: p.x, y: p.y, z: p.z - 6, hp: 100, kind: 'soldat', yaw: Math.PI })
  assert.equal(a.status.id, id)
  step({ fire: true, pressed: true })
  step({ fire: true }, 49)
  step({}, 14)
  step({ alt: true })
  assert.ok(Math.abs(ctx.time - s.t) < 1e-8, id)
  assert.ok(Number.isFinite(p.yaw + p.pitch + a.status.zoom + s.t), id)
}
console.log(
  'Huttwil · Hauptspielzustand, Waffenrad, Bewegungen, Originalzoom, Fokus, Nahkampf, Granaten, Drohnen und ' +
    katalog.length +
    ' Waffen OK',
)
