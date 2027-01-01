// node fehldruck/tests/huttwil-flugabwehr.mjs
import assert from 'node:assert/strict'
import './swiss-three.mjs'
const { flugabwehr } = await import('../huttwil/einsatz/flugabwehr.js')
const { createCombat } = await import('../huttwil/einsatz/gefecht.js')
const { createStations, installStation } = await import('../huttwil/einsatz/fahrzeuge-bord.js')
const { vehicleDamage } = await import('../huttwil/einsatz/fahrzeuge-schaden.js')
const { createAir } = await import('../huttwil/einsatz/luft.js')
const noop = () => {}
const V = THREE.Vector3
const rechts = new V(1, 0, 0)
const oben = (q) => new V(q.x, q.y + 1.56, q.z)
const links = (q) => oben(q).addScaledVector(rechts, -24)
const pen = new Proxy({}, { get: () => () => pen })
globalThis.document = { createElement: () => ({ getContext: () => pen }) }
globalThis.matchMedia = () => ({ matches: true })

function welt(saved) {
  const siege = [],
    meldungen = [],
    ton = []
  const ctx = {
    camera: new THREE.PerspectiveCamera(65, 19 / 9, 0.1, 1800),
    scene: new THREE.Scene(),
    time: 0,
    mobile: true,
    phase: 'foot',
    player: { x: 0, y: 0, z: 0, hp: 100 },
    move: { x: 0, y: 0 },
    haken: {},
    missions: {},
    model: {},
    height: () => 0,
    netz: { sichtbar: () => true, flaeche: noop },
    infantry: { units: [], insideVisible: noop, raycast: noop },
    vehicles: { list: [], current: null, raycast: noop, damage: vehicleDamage },
    airSound: { enemy: (id) => ton.push(id), shot: noop, cue: noop, impact: noop, silence: noop },
    fov(n) {
      ctx.camera.fov = n
      ctx.camera.updateProjectionMatrix()
    },
    toast: (text) => meldungen.push(text),
    dirty: noop,
  }
  Object.assign(ctx, createCombat(ctx))
  const aa = (ctx.flugabwehr = flugabwehr(ctx, saved, (q) => siege.push(q.id)))
  function schritte(n, aktiv = true) {
    for (let i = 0; i < n; i++) {
      ctx.time += 1 / 30
      aa.update(1 / 30, aktiv)
      ctx.flight?.update(1 / 30)
      ctx.effects(1 / 30)
    }
  }
  return { ctx, aa, siege, meldungen, ton, schritte }
}

{
  const { ctx, aa, siege, schritte } = welt()
  const [q, f] = aa.list
  const gruppe = ctx.scene.getObjectByName(q.name).parent
  assert.equal(aa.list.length, 4)
  assert.equal(new Set(aa.list.map((q) => q.postId)).size, 4)
  for (const a of aa.list)
    for (const b of aa.list) if (a !== b) assert.ok(oben(a).distanceTo(oben(b)) > a.range + b.range)
  assert(!gruppe.visible && !aa.contains(q.x, q.z))
  const schuss = () => ctx.shoot(links(q), rechts, { damage: 30, range: 30 })
  schuss()
  assert.equal(q.hp, q.maxHp)
  aa.update(0, true)
  assert(gruppe.visible && aa.contains(q.x, q.z))
  const treffer = ctx.ordnance(links(q), rechts, 30)
  assert.equal(treffer.system, aa)
  assert.equal(treffer.target, q)
  assert.equal(ctx.ordnance(links(q), rechts, 10), null)
  assert.equal(ctx.ordnance(links(q).setY(9), rechts, 30), null)
  const soldat = { hp: 10 }
  ctx.infantry.raycast = () => ({ target: soldat, distance: 15 })
  assert.equal(ctx.ordnance(links(q), rechts, 30).target, soldat)
  ctx.vehicles.raycast = () => ({ target: {}, distance: 8 })
  assert.equal(ctx.ordnance(links(q), rechts, 30).system, ctx.vehicles)
  ctx.vehicles.raycast = ctx.infantry.raycast = noop
  // Wand zwischen Mündung bzw. Druckzentrum und Stellung.
  ctx.netz.sichtbar = (_, b) => b.x < q.x - 4
  schuss()
  const welle = () => ctx.impact(oben(q).addScaledVector(rechts, -6), rechts, { damage: 100, radius: 12 })
  welle()
  assert.equal(q.hp, q.maxHp)
  ctx.netz.sichtbar = () => true
  welle()
  assert(q.hp < q.maxHp && q.hp > q.maxHp - 100)
  schuss()
  const rest = q.hp
  aa.update(0, false)
  assert(!gruppe.visible && !aa.contains(q.x, q.z) && !aa.raycast(links(q), rechts))
  ctx.impact(treffer.point, rechts, { damage: 100 }, treffer)
  welle()
  aa.damage(q, 500)
  assert.equal(q.hp, rest)
  const stand = JSON.parse(JSON.stringify(aa.save()))
  aa.update(0, true)
  ctx.vehicleIR = true
  schritte(1)
  assert(gruppe.children[0].material.isShaderMaterial)
  for (let i = 0; i < 14; i++) schuss()
  assert.equal(q.hp, 0)
  assert.equal(aa.raycast(links(q), rechts), null)
  assert.deepEqual(siege, [q.id])
  ctx.vehicleIR = false
  schritte(1)
  assert.notEqual(gruppe.children[0].material, gruppe.children[1].material)
  aa.damage(f, 39)
  const neu = welt(JSON.parse(JSON.stringify(aa.save())))
  assert.equal(neu.aa.list[0].hp, 0)
  assert.equal(neu.aa.list[1].hp, f.maxHp - 39)
  assert.equal(stand[q.id], rest)
  assert.deepEqual(neu.siege, [])
  const ressourcen = new Set()
  gruppe.traverse((m) => {
    if (m.isMesh) {
      ressourcen.add(m.geometry)
      ressourcen.add(m.material)
    }
  })
  for (const m of ressourcen) m.addEventListener('dispose', () => ressourcen.delete(m))
  aa.dispose()
  aa.update(1, true)
  assert(!aa.active && !gruppe.parent)
  assert.equal(ressourcen.size, 0)
}

{
  // Echte Waffenstation des Panzers und zeitversetzter Einschlag.
  const { ctx, aa, schritte, siege } = welt()
  const q = aa.list[1]
  const v = { kind: 'Steinbock', role: 'Schütze' }
  ctx.phase = 'vehicle'
  ctx.vehicles.current = v
  installStation(v)
  const guns = createStations(ctx, { update: noop, optic: () => ({ at: links(q), dir: rechts }) }, () => v)
  aa.update(0, true)
  ctx.fire = true
  guns.fire(v)
  assert.equal(q.hp, q.maxHp)
  schritte(4)
  assert.deepEqual(siege, [q.id])
}

{
  // Werkhof-Orbit, reale 105-mm-Ladung und FEHLDRUCK-Rückmeldung.
  const { ctx, aa, schritte, siege } = welt()
  const q = aa.list[2]
  const air = (ctx.flight = createAir(ctx))
  assert(air.select('ac', q))
  assert.equal(ctx.phase, 'support')
  air.next(2)
  ctx.fire = true
  schritte(1)
  assert.equal(ctx.inFlight('ac'), 1)
  assert.equal(q.hp, q.maxHp)
  ctx.fire = false
  schritte(60)
  assert.equal(ctx.inFlight('ac'), 0)
  assert.deepEqual(siege, [q.id])
  air.end()
  assert(air.select('ac', q))
}

// Auch die sechs Fernstationen können das anvisierte Modell direkt treffen.
for (const id of ['predator', 'reaper', 'apache', 'littlebird', 'blackhawk', 'a10']) {
  const { ctx, aa, schritte, siege } = welt()
  const q = aa.list[2]
  const air = (ctx.flight = createAir(ctx))
  assert(air.select(id, q))
  if (id === 'blackhawk') air.next(3)
  schritte(2)
  ctx.fire = true
  schritte(26)
  ctx.fire = false
  schritte(150)
  assert.deepEqual(siege, [q.id], id)
  air.end()
  aa.dispose()
}

{
  const { ctx, aa, schritte, ton, meldungen } = welt()
  const warnungen = []
  ctx.airSound.cue = (id) => warnungen.push(id)
  const q = aa.list[3]
  const heli = { kind: 'UH60', hp: 155, h: 3.7, x: q.x + 120, y: 35, z: q.z, yaw: 0, pitch: 0, bank: 0 }
  ctx.vehicles.current = heli
  ctx.phase = 'vehicle'
  schritte(120) // Bodenfahrzeug
  ctx.vehicles.imHeli = true
  for (const phase of ['foot', 'support', 'ride', 'fall', 'ac130']) {
    ctx.phase = phase
    schritte(120)
  }
  ctx.phase = 'vehicle'
  heli.story = true
  schritte(120)
  heli.story = false
  heli.y = 0
  schritte(120)
  heli.y = 35
  schritte(120, false)
  heli.x = q.x + q.range + 1
  schritte(120)
  heli.x = q.x + 120
  ctx.netz.sichtbar = () => false
  schritte(120)
  ctx.netz.sichtbar = () => true
  ctx.vehicles.raycast = () => ({ target: {} })
  schritte(120)
  assert.deepEqual(meldungen, [])
  ctx.vehicles.raycast = noop
  schritte(65)
  assert.equal(meldungen.length, 1)
  assert.deepEqual(warnungen, ['scopeWarn'])
  assert.equal(heli.hp, 155)
  ctx.arsenal = { obscured: () => true }
  schritte(60)
  ctx.arsenal = null
  schritte(60)
  assert.deepEqual(ton, [])
  for (let i = 0; i < 32 && !ton.length; i++) schritte(1)
  assert.equal(ton.length, 1)
  assert(heli.hp < 155)
  const hp = heli.hp
  ctx.netz.sichtbar = () => false
  schritte(80)
  ctx.netz.sichtbar = () => true
  aa.damage(q, 500)
  schritte(160)
  assert.equal(heli.hp, hp)
  assert.equal(ctx.player.hp, 100)
}
console.log('Huttwil · Flugabwehr OK')
