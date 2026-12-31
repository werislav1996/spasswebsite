// node fehldruck/tests/huttwil-arsenal-spezial.mjs
import assert from 'node:assert/strict'
import './swiss-three.mjs'
const { createArsenal } = await import('../huttwil/einsatz/arsenal.js')
const { ausruesten, profil } = await import('../huttwil/einsatz/arsenal-lager.js')
const T = globalThis.THREE
globalThis.document = { createElement: () => ({ getContext: () => ({ fillText() {}, drawImage() {} }) }) }
const v = (p) => new T.Vector3().copy(p)
function stand(
  id,
  { wand = -80, ziel = false, fahrzeug = false, load = 'normal', zweite = 'pistol', höhe = 180 } = {},
) {
  const a = profil(ausruesten(id, { load }))
  const player = { x: -2, y: höhe, z: -5, yaw: 0, pitch: 0, hp: 100 }
  const meldungen = [],
    treffer = [],
    spuren = [],
    hud = []
  const unit = { ...player, id: 'post/1', z: -24, kind: 'schuetze', spotted: 0 }
  const auto = { ...player, id: 'mobil/1', z: -46, kind: 'BTR80', hp: 800, hostile: true }
  const g = new Proxy(
    {},
    {
      get(o, k) {
        if (k === 'fillText')
          return (t) => {
            assert.ok(!/NaN|undefined/.test(t), t)
            hud.push(t)
          }
        if (k in o) return o[k]
        return (...args) =>
          args.forEach((a) => {
            if (typeof a === 'number') assert.ok(Number.isFinite(a), k)
          })
      },
    },
  )
  function raycast(o, h, r, from, d, range) {
    const center = v(o)
    center.y += h
    const p = new T.Ray(from, d).intersectSphere(new T.Sphere(center, r), new T.Vector3())
    if (!p || p.distanceTo(from) >= range) return null
    return { distance: p.distanceTo(from), point: p, target: o }
  }
  const ctx = {
    phase: 'foot',
    time: 0,
    player,
    saved: { arsenal: { profile: { [id]: a }, slots: [{ id }, { id: zweite }] } },
    scene: new T.Scene(),
    camera: new T.PerspectiveCamera(70, 1.5, 0.02, 1000),
    held: new Set(),
    move: { x: 0, y: 0 },
    floor: { inside: () => true, stand: () => höhe, valid: () => true },
    infantry: {
      units: ziel ? [unit] : [],
      raycast: (...args) => (ziel ? raycast(unit, 1.2, 0.57, ...args) : null),
    },
    vehicles: {
      list: fahrzeug ? [auto] : [],
      raycast: (...args) => (fahrzeug ? raycast(auto, 1.4, 1.66, ...args) : null),
    },
    dirty() {},
    toast(msg) {
      meldungen.push(msg)
    },
    height: () => höhe,
    fov(angle) {
      assert.ok(Number.isFinite(angle) && angle > 0)
      this.camera.fov = angle
    },
    fx(from, to, type) {
      assert.ok(Number.isFinite(from.distanceTo(to)))
      spuren.push({ from: v(from), to: v(to), type })
    },
    trace(p, d, r) {
      const boden = d.y < 0 ? (höhe - p.y) / d.y : r
      const wandabstand = d.z < 0 ? (wand - p.z) / d.z : r
      return Math.min(r, boden >= 0 ? boden : r, wandabstand >= 0 ? wandabstand : r)
    },
    visible(from, to) {
      const d = v(to).sub(from),
        r = d.length()
      return this.trace(from, d.normalize(), r) >= r - 0.02
    },
    ordnance(p, d, r) {
      assert.ok(Number.isFinite(p.x + p.y + p.z + d.x + d.y + d.z + r), id + ' Flugbahn')
      let limit = this.trace(p, d, r)
      const us = this.infantry.raycast(p, d, limit),
        car = this.vehicles.raycast(p, d, us?.distance ?? limit)
      if (us || car) return { ...(car || us), system: car ? this.vehicles : this.infantry }
      return limit < r ? { distance: limit, point: v(p).addScaledVector(d, limit) } : null
    },
    impact(p, d, o, hit) {
      assert.ok(Number.isFinite(p.x + p.y + p.z + d.x + d.y + d.z + o.damage + o.radius), id + ' Wirkung')
      treffer.push({ ...o, p: v(p), d: v(d), target: hit?.target })
    },
  }
  const arsenal = createArsenal(ctx)
  function tick(n = 1) {
    for (let i = 0; i < n; i++) {
      ctx.time += 1 / 60
      arsenal.update(1 / 60)
      ctx.camera.updateMatrixWorld()
      if (i === n - 1 || i % 10 === 0) {
        assert.ok(Number.isFinite(ctx.camera.position.length()), id + ' Kameraposition')
        arsenal.drawHud(g, 1200, 800)
        assert.ok(!/NaN|undefined/.test(arsenal.status.hint))
        for (const o of ctx.scene.children) {
          if (o.isInstancedMesh && o.count)
            assert.ok(o.instanceMatrix.array.slice(0, o.count * 16).every(Number.isFinite), id + ' Modell')
        }
      }
    }
  }
  function tap() {
    ctx.fire = true
    tick()
    ctx.fire = false
    tick()
  }
  tick(4)
  return { a: arsenal, ctx, unit, auto, treffer, spuren, meldungen, tick, tap, hud }
}
{
  const { a, ctx, tick, tap, treffer } = stand('tvrocket')
  tap()
  assert.ok(a.remote)
  a.look(100, 0)
  tick(23)
  assert.ok(ctx.camera.position.x > 0)
  assert.equal(treffer.length, 0)
  assert.ok(a.command('KeyF'))
  assert.ok(!a.remote)
  tick(134)
  assert.equal(treffer.length, 1)
  assert.ok(treffer[0].p.x > 10)
}
{
  const { a, ctx, tick, tap, treffer } = stand('hornisse')
  tap()
  ctx.move.y = 1
  ctx.held.add('Space')
  tick(57)
  assert.ok(ctx.camera.position.y > 184)
  assert.ok(ctx.camera.position.z < -8)
  assert.ok(a.remote)
  tap()
  assert.ok(!a.remote)
  assert.ok(treffer[0].radius > 0)
}
{
  const { a, ctx, tick, tap, unit } = stand('hornisse', { ziel: true, zweite: 'mortar' })
  a.alt()
  tick(20)
  tap()
  ctx.move.y = 1
  tick(48)
  ctx.move.y = 0
  assert.ok(a.command('KeyB'))
  tick()
  assert.ok(unit.spotted > ctx.time)
  a.command('KeyX')
  tick(12)
  assert.match(a.status.remoteLabel, /Kreisflug/)
  a.command('KeyR')
  tick(90)
  assert.ok(!a.remote)
  assert.equal(a.status.ammo, 1)
  a.toggle(1)
  tick(48)
  assert.match(a.status.hint, /übernehmen/)
  a.under()
  tick()
  assert.match(a.status.hint, /lösen/)
}
{
  const { a, ctx, tick, tap, treffer, meldungen } = stand('murmeltier', { wand: -25 })
  tap()
  assert.ok(a.remote, meldungen.join('/'))
  ctx.move.y = 1
  tick(70)
  ctx.move.y = 0
  assert.ok(ctx.camera.position.z < -8)
  a.command('KeyB')
  tick()
  assert.ok(a.status.night)
  a.command('KeyB')
  tick()
  assert.ok(a.status.thermal)
  tap()
  assert.ok(treffer.length)
  a.command('KeyX')
  tick()
  assert.ok(!a.remote)
  a.under()
  tick()
  assert.match(a.status.hint, /Folgen/)
  a.under()
  tick()
  assert.ok(a.remote)
  a.command('KeyR')
  tick(120)
  assert.ok(!a.remote)
  assert.equal(a.status.ammo, 1, meldungen.join('/'))
}
{
  const { a, ctx, tick, unit, treffer, meldungen } = stand('steinwaechter', { ziel: true })
  a.under()
  tick(90)
  assert.ok(
    treffer.some((t) => t.target === unit),
    meldungen.join('/'),
  )
  assert.ok(ctx.scene.children.some((q) => q.turm))
  a.alt()
  tick()
  assert.ok(a.remote)
  a.look(100, 0)
  ctx.fire = true
  tick(20)
  ctx.fire = false
  assert.ok(treffer.some((t) => !t.target))
  a.command('KeyF')
  tick(30)
  a.under()
  tick(50)
  assert.match(a.status.hint, /aufstellen/)
}
{
  const { a, ctx, auto, tick, tap, treffer, hud, meldungen } = stand('javelin', { fahrzeug: true })
  ctx.aim = true
  tick(120)
  assert.ok(hud.includes('STABIL'), hud.join('/'))
  tap()
  a.alt()
  tick(12)
  assert.ok(a.remote, meldungen.join('/'))
  assert.ok(ctx.camera.position.y > 182)
  auto.x += 1
  tick(180)
  assert.ok(!a.remote)
  assert.ok(treffer.some((t) => t.target === auto))
}
{
  const { a, ctx, tick, tap, treffer, spuren } = stand('billard', { wand: -13 })
  ctx.aim = true
  tick(30)
  tap()
  tick(70)
  assert.ok(spuren.some((q) => q.to.z > q.from.z))
  assert.equal(treffer.length, 1)
  const direkt = stand('billard', { wand: -13 })
  direkt.a.alt()
  direkt.tick(21)
  direkt.tap()
  direkt.tick(35)
  assert.equal(direkt.treffer.length, 1)
  assert.ok(direkt.spuren.every((q) => q.to.z <= q.from.z))
}
{
  const { a, ctx, tick, tap, treffer, spuren } = stand('mortar', { wand: -150 })
  a.alt()
  tick(18)
  ctx.aim = true
  ctx.player.pitch = -0.07
  tick(24)
  tap()
  tick(300)
  assert.ok(spuren.some((q) => q.from.y > 190))
  assert.equal(treffer.length, 1)
  assert.ok(Math.abs(treffer[0].p.y - 180) < 0.01)
}
{
  const { a, ctx, tick, treffer, meldungen } = stand('alpenblick')
  ctx.player.pitch = -0.07
  ctx.fire = true
  tick(75)
  assert.equal(treffer.length, 0)
  ctx.fire = false
  tick(20)
  assert.ok(a.remote, meldungen.join('/'))
  tick(140)
  assert.equal(treffer.length, 1)
  assert.ok(!a.remote)
}

// Im Tal darf weder die Nullhöhe noch ein Stockwerk aus einer anderen Karte
// den Laser oder die Kamera abfangen. Alle Varianten laufen bis zum Ende.
for (const [i, name] of ['Helikopter', 'AC-130', 'Predator', 'Aufklärung', 'Versorgung'].entries()) {
  const { a, ctx, tick, treffer, meldungen, unit } = stand('alpenblick', { höhe: -31, ziel: true })
  for (let k = 0; k <= i; k++) {
    a.alt()
    tick()
  }
  assert.ok(a.status.hint.includes(name), a.status.hint)
  ctx.player.pitch = -0.076
  ctx.fire = true
  tick(79)
  ctx.fire = false
  tick(16)
  if (!a.remote) {
    a.alt()
    tick()
  }
  assert.ok(a.remote, meldungen.join('/'))
  if (i === 1) ctx.fire = true
  if (i === 2) a.look(19, 8)
  tick(120)
  ctx.fire = false
  tick(698)
  assert.ok(!a.remote)
  if (i < 3) assert.ok(treffer.length, meldungen.join('/'))
  if (i === 3) assert.ok(unit.spotted > 0)
  if (i === 4)
    assert.ok(
      meldungen.some((t) => t.includes('Versorgung gelandet')),
      meldungen.join('/'),
    )
}
{
  const { a, tick, tap, meldungen } = stand('luchs', { wand: -15 })
  a.under()
  tick(18)
  tap()
  tick(85)
  a.alt()
  tick()
  assert.ok(a.remote, meldungen.join('/'))
  a.look(-80, 15)
  tick()
  assert.equal(a.command('KeyF'), true)
  assert.equal(a.remote, false)
}
{
  const { a, tick, tap, ctx, unit, treffer } = stand('sticky', { wand: -15, ziel: true })
  unit.x = 30
  a.under()
  tick(15)
  tap()
  tick(74)
  assert.equal(treffer.length, 0)
  unit.x = -2
  unit.z = -14
  tick(12)
  assert.equal(treffer.length, 1)
  assert.ok(treffer[0].radius > 0)
}
{
  const { a, tick, tap, ctx, treffer } = stand('gotthard')
  ctx.fire = true
  tick(100)
  assert.equal(treffer.length, 0)
  ctx.fire = false
  tick()
  assert.ok(treffer[0].damage > 0)
}
{
  const { a, tick, tap, ctx, unit, treffer } = stand('quad', { ziel: true })
  a.alt()
  tick(72)
  tap()
  tick(54)
  assert.equal(treffer[0]?.target, unit)
}
{
  const { a, tick, tap, ctx, unit, treffer } = stand('gl', { ziel: true, load: 'gas', wand: -21 })
  ctx.player.pitch = 0.083
  tap()
  tick(103)
  assert.equal(treffer.length, 0)
  assert.ok(unit.stunnedUntil > ctx.time)
}
console.log(
  'Huttwil · Fernoptiken, Drohnen, Wache, Luchs, Haftladungen, Javelin, TV-Rakete, Billard, Mörser und sechs Luftaufträge OK',
)
