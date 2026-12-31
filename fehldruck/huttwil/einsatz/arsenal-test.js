// node fehldruck/huttwil/einsatz/arsenal-test.js
import assert from 'node:assert/strict'
import '../../tests/swiss-three.mjs'
import { config, groups, validConfig, waehleTeil } from '../../ausruestung.js'
import { capacity, loadName, loadTypes, VARIANTS, weaponSpec, werkstattWerte } from '../../weapons.js'
import { ausruesten, katalog, lager, profil } from './arsenal-lager.js'
const { createArsenal } = await import('./arsenal.js')

const T = globalThis.THREE
const kopie = (o) => JSON.parse(JSON.stringify(o))

function pruefstand(id, teile = {}, load = 'normal', daten) {
  const g = ausruesten(id)
  const profile = { [id]: { config: { ...config(g), ...teile }, load } }
  const ereignisse = []
  const ctx = {
    saved: { arsenal: daten ?? { slots: [{ id }, { id: id === 'pistol' ? 'sg550' : 'pistol' }], profile } },
    phase: 'foot',
    time: 0,
    player: { x: -201, y: 180, z: -31, yaw: 0, pitch: 0, hp: 100 },
    held: new Set(),
    height: () => 180,
    floor: { inside: () => true, stand: () => 180, valid: () => true },
    camera: new T.PerspectiveCamera(),
    move: { x: 0, y: 0 },
    fov(f) {
      assert.ok(Number.isFinite(f))
    },
    fx() {},
    trace(p, d, r) {
      const boden = d.y < 0 ? (180 - p.y) / d.y : r
      const wand = d.z < 0 ? (-41 - p.z) / d.z : r
      return Math.min(r, boden >= 0 ? boden : r, wand >= 0 ? wand : r)
    },
    ordnance(v, d, r) {
      const distance = this.trace(v, d, r)
      if (distance >= r) return null
      return { distance, point: v.clone().addScaledVector(d, distance) }
    },
    impact(p, d, o) {
      assert.ok(Number.isFinite(p.x + p.y + p.z + o.damage + o.radius), id)
      ereignisse.push(o)
    },
    visible: () => true,
    toast() {},
    dirty() {},
    seil: {
      aktion() {
        ereignisse.push({ id: 'gaemse' })
      },
    },
    shoot(v, d, o) {
      assert.ok(v.isVector3 && d.isVector3)
      assert.ok(Math.abs(d.length() - 1) < 1e-6)
      assert.ok(Number.isFinite(o.range + o.damage) && o.range > 0 && o.damage >= 0)
      ereignisse.push(o)
      return v.clone().addScaledVector(d, 10)
    },
  }
  const a = createArsenal(ctx)
  function simulieren(frames) {
    for (let i = 0; i < frames; i++) {
      ctx.time += 1 / 60
      a.update(1 / 60)
    }
  }
  return { a, ctx, ereignisse, simulieren }
}

assert.equal(katalog.length, 142)
assert.equal(new Set(katalog).size, 142)
let kombinationen = 0
for (const id of katalog) {
  const { a, ctx, ereignisse, simulieren } = pruefstand(id)
  ctx.fire = ctx.aim = true
  simulieren(118)
  const ferngesteuert = a.remote
  ctx.fire = ctx.aim = false
  simulieren(20)
  a.reload()
  simulieren(260)
  a.alt()
  simulieren(40)
  a.inspect()
  simulieren(3)
  assert.ok(ereignisse.length || ferngesteuert, id + ' löst nicht aus')
  assert.ok(Number.isFinite(a.status.zoom) && a.status.zoom >= 1)
  const daten = kopie(a.save())
  const nachLaden = pruefstand(id, {}, 'normal', daten).a.status
  assert.equal(nachLaden.ammo, a.status.ammo, id + ' Magazin nach Laden')
  assert.equal(nachLaden.reserve, a.status.reserve, id + ' Reserve nach Laden')
  a.toggle()
  simulieren(2)
  assert.equal(a.status.slot, 1)

  for (const v of [null, ...Object.keys(VARIANTS).filter((k) => VARIANTS[k].id === id)]) {
    for (const load of loadTypes(id, v)) {
      const l = lager()
      l.beziehen(0, id, { variant: v, load }, 0)
      const werte = werkstattWerte(l.w),
        w = weaponSpec(l.w)
      assert.ok(loadName(id, load))
      assert.ok(Number.isFinite(werte.range + werte.rate + w.damage + w.pellets))
    }
    // Jedes in der Serienausführung angebotene Teil einzeln anbauen.
    const g = ausruesten(id, { variant: v })
    for (const r of groups(g, v)) {
      assert.ok(
        r.options.some((o) => o.value === g[r.key]),
        id + ' ' + r.key,
      )
      for (const o of r.options) {
        if (o.disabled) continue
        const c = waehleTeil(g, r.key, o.value, v)
        assert.ok(validConfig(g, v, c), id + ' ' + r.key)
        const exemplar = ausruesten(id, { variant: v, config: c })
        assert.equal(profil(exemplar, v).config[r.key], o.value)
        assert.equal(exemplar.mag, capacity(exemplar, v))
        if (exemplar.akimbo) assert.equal(exemplar.left, exemplar.mag)
        kombinationen++
      }
    }
  }
}

// Die beiden Plätze behalten den Munitionsstand unabhängig voneinander.
{
  const { a, ctx, ereignisse, simulieren } = pruefstand('sg550', {
    magazine: 'long',
    optic: 'dot',
    support: 'werfer',
  })
  const n = a.status.ammo
  ctx.phase = 'vehicle'
  ctx.fire = true
  simulieren(5)
  assert.equal(ereignisse.length, 0)
  ctx.phase = 'foot'
  simulieren(3)
  ctx.fire = false
  simulieren(25)
  assert.equal(a.status.ammo, n - 1)
  a.toggle(1)
  simulieren(60)
  assert.equal(a.status.id, 'pistol')
  a.toggle(0)
  simulieren(60)
  assert.equal(a.status.ammo, n - 1)
  a.under()
  simulieren(23)
  assert.equal(a.status.under, true)
  ctx.fire = true
  simulieren(2)
  assert.notEqual(ereignisse.at(-1).id, 'werfer')
  simulieren(30)
  assert.equal(ereignisse.at(-1).id, 'werfer')
  assert.equal(ereignisse.at(-1).radius, 3.75)
  ctx.fire = false
  a.under()
  simulieren(36)
  a.reload()
  simulieren(198)
  assert.equal(a.status.ammo, n)
  const l = lager(kopie(a.save()))
  assert.equal(l.w.slots[0].optic, 'dot')
  assert.equal(l.w.slots[0].under.rounds.length, 0)
}
{
  const { a, ctx, simulieren } = pruefstand('gl', {}, 'smoke')
  const start = new T.Vector3(-201, 182, -31),
    ziel = new T.Vector3(-201, 182, -51)
  ctx.fire = true
  simulieren(1)
  assert.ok(!a.obscured(start, ziel))
  simulieren(30)
  assert.ok(a.obscured(start, ziel))
  ctx.fire = false
  simulieren(315)
  assert.ok(!a.obscured(start, ziel))
}
{
  const { a, ctx, simulieren } = pruefstand('shield')
  const frontal = new T.Vector3(-201, 181, -41)
  simulieren(1)
  assert.equal(a.blocked(frontal), false)
  a.alt()
  simulieren(34)
  assert.ok(a.blocked(frontal))
  assert.equal(a.blocked(new T.Vector3(-201, 181, -21)), false)
  ctx.fire = true
  simulieren(1)
  assert.equal(a.blocked(frontal), false)
}
{
  const { a, ctx, ereignisse, simulieren } = pruefstand('sticky')
  ctx.fire = true
  simulieren(1)
  assert.equal(ereignisse.length, 0)
  ctx.fire = false
  simulieren(90)
  a.alt()
  simulieren(2)
  assert.ok(ereignisse.at(-1).damage > 0)
  assert.equal(ereignisse.at(-1).radius, 3)
}
{
  const { a, ctx, ereignisse, simulieren } = pruefstand('chronos')
  // Die Originalmarkierung prüft die Körperkapsel und den echten
  // Sichtstrahl. Die Testwand liegt zehn Meter vor dem Spieler.
  const ziel = { id: 'posten', x: -201, y: 180, z: -38, hp: 100, yaw: Math.PI }
  ctx.infantry = { units: [ziel] }
  a.alt()
  ctx.fire = true
  simulieren(20)
  assert.equal(ereignisse.length, 0)
  ctx.fire = false
  simulieren(40)
  assert.equal(ereignisse.length, 1)
  ziel.z = -48
  ctx.fire = true
  simulieren(20)
  ctx.fire = false
  simulieren(40)
  assert.equal(ereignisse.length, 1, 'Kein Chronos-Treffer durch die Wand')
}
{
  const { ctx, simulieren } = pruefstand('rocket', {}, 'emp')
  const v = { x: -201, y: 180, z: -41, hp: 500 }
  ctx.vehicles = { list: [v] }
  ctx.fire = true
  simulieren(1)
  assert.ok(!v.stunnedUntil)
  simulieren(12)
  assert.ok(v.stunnedUntil > ctx.time + 3.9)
}
console.log(
  'Arsenal · ' +
    katalog.length +
    ' Waffen, ' +
    kombinationen +
    ' Teileoptionen, Wechsel, Unterlauf, Rauch, Schild und Spielstände OK',
)
