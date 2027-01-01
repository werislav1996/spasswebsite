// Zusammenwirken der Weltregeln mit der echten Auftragsverwaltung.
// Kollisionskarte, Fahrzeuge, Waffen und Wachen laufen in eigenen Prüfungen.
import assert from 'node:assert/strict'
import { createMissions } from '../huttwil/einsatz/auftraege.js'
import { feldzug } from '../huttwil/einsatz/welt.js'

function probe(anzahl, alt = {}) {
  const posts = Array.from({ length: 20 }, (_, i) => ({
    id: 'p' + i,
    name: 'Posten ' + i,
    x: i * 80,
    y: 0,
    z: 0,
    radius: 25,
    captured: i < anzahl,
  }))
  const gruppe = (feld) => ({
    [feld]: [],
    storyAlive(tag) {
      return this[feld].filter((u) => u.story === tag && u.hp > 0)
    },
    storyClear(tag) {
      this[feld] = this[feld].filter((u) => u.story !== tag)
    },
  })
  const ctx = {
    saved: {},
    phase: 'foot',
    player: { x: 82, y: 0, z: 0 },
    toast(s) {
      this.meldung = s
    },
    height: () => 0,
    dirty() {},
    ui: { captured() {} },
    infantry: {
      ...gruppe('units'),
      posts,
      alarm: 0,
      postAt: () => posts[1],
      reserve: (u) => ({ ...u }),
      deploy(x, y, z, postId, kind, source, story, reserve) {
        const u = { x, y, z, postId, kind, story, hp: 100, yaw: 1, ...reserve }
        this.units.push(u)
        return u
      },
    },
    vehicles: {
      ...gruppe('list'),
      verstaerkung(post, kind, story, rope) {
        const v = {
          x: post.x + 10,
          z: post.z,
          y: 0,
          postId: post.id,
          kind,
          name: kind,
          story,
          rope,
          hostile: true,
          hp: 200,
        }
        this.list.push(v)
        return v
      },
      fortsetzen(v) {
        this.list.push(v)
      },
    },
    versorgung: {
      start() {
        this.aktiv = { wagen: 'test', nach: 'p5' }
      },
      ziel() {
        return this.aktiv && { x: this.x, z: 0, y: 0, name: 'Nachschub' }
      },
      update() {
        if (!this.ende) return
        this.aktiv = null
        return { art: this.ende, nach: 'p5' }
      },
      streife() {},
      streifenziel() {},
      pause() {},
      resume() {},
      save() {
        return {}
      },
    },
    flugabwehr: {
      list: Array.from({ length: 4 }, (_, i) => ({
        id: i,
        name: 'Flak',
        hp: 300,
        maxHp: 300,
        x: 0,
        z: 0,
        range: 270,
      })),
      update(dt, aktiv) {
        this.aktiv = aktiv
      },
      save() {
        return {}
      },
      dispose() {},
    },
    besatzung: {
      stop() {
        this.zuletzt = null
      },
      update(dt, q) {
        this.zuletzt = q
      },
    },
  }
  const m = (ctx.missions = createMissions(ctx))
  const w = (ctx.welt = feldzug(ctx, structuredClone(alt)))
  return { ctx, m, w, posts, a: ctx.infantry, v: ctx.vehicles, l: ctx.versorgung }
}

{
  const { ctx, m, w, posts, l } = probe(0)
  w.update(200)
  assert.equal(w.save().angriffIn, 120)
  assert.equal(w.ziele().length, 0)
  assert.ok(!ctx.flugabwehr.aktiv)
  posts[1].captured = true
  m.capture(posts[1])
  w.update(500)
  assert.equal(w.lage().hauptposten, 'p1')
  assert.equal(w.lage().angriff, null)
  assert.equal(w.lage().ziel, 5)
  assert.ok(ctx.flugabwehr.aktiv)
  assert.equal(w.ziele().length, 5)
  l.x = 300
  m.waypoint(w.ziele()[0])
  assert.equal(m.objective().x, 300)
  l.x = 500
  assert.equal(m.objective().x, 500)
  l.ende = 'abgefangen'
  w.update(0.1)
  assert.equal(w.lage().abgefangen, 1)
  assert.equal(w.save().angriffIn, 175)
  assert.ok(!m.objective())
  m.waypoint(w.ziele()[0])
  ctx.flugabwehr.list[0].hp = 0
  assert.ok(!m.objective())
  assert.equal(w.lage().flak, 1)
  posts[0].captured = true
  m.capture(posts[0])
  w.update(175)
  assert.equal(w.lage().angriff, posts[0])
}

{
  const { ctx, m, w, a, v, l } = probe(2)
  w.update(35)
  l.ende = 'angekommen'
  w.update(1)
  assert.equal(w.lage().geliefert, 1)
  assert.equal(w.save().angriffIn, 59)
  w.update(59)
  assert.equal(w.lage().rest, 120)
  assert.equal(a.units.length, 4)
  assert.equal(v.list[0].kind, 'Humvee')
  assert.equal(ctx.besatzung.zuletzt.gegner.length, 4)
  a.units[0].hp = 0
  a.units[1].hp = 14
  v.list[0].hp = 82
  v.list[0].drop = { elapsed: 2.8 }
  ctx.besatzung.zuletzt.einsatz.wache = 7
  w.update(44)
  assert.ok(m.start('scout'))
  w.update(800)
  assert.equal(w.lage().rest, 76)
  assert.equal(v.list.length + a.units.length, 0)
  assert.ok(!ctx.flugabwehr.aktiv)
  assert.ok(!ctx.besatzung.zuletzt)
  const geladen = probe(2, JSON.parse(JSON.stringify(w.save())))
  geladen.w.update(0.1)
  assert.deepEqual(
    geladen.a.units.map((u) => u.hp),
    [14, 100, 100],
  )
  assert.equal(geladen.v.list[0].hp, 82)
  assert.equal(geladen.v.list[0].drop.elapsed, 2.8)
  assert.equal(geladen.w.save().angriff.wache, 7)
  geladen.w.update(46)
  assert.match(geladen.ctx.meldung, /30 s/)
  geladen.w.update(30.1)
  assert.equal(geladen.w.lage().verloren, 1)
  assert.equal(geladen.m.spawn().id, 'p0')
  assert.ok(!geladen.posts[1].captured)
  assert.equal(geladen.a.units[0].hp, 14)
  assert.ok(!geladen.a.units[0].story)
  geladen.posts[1].captured = true
  geladen.m.capture(geladen.posts[1])
  assert.equal(geladen.w.lage().rueckerobert, 1)

  m.cancel()
  ctx.phase = 'support'
  w.update(0.2)
  w.update(0.2)
  assert.equal(a.units.length, 3)
  assert.equal(v.list.length, 1)
  const wagen = v.list[0]
  for (const phase of ['vehicle', 'fall', 'chute', 'foot']) {
    ctx.phase = phase
    w.update(1)
    assert.equal(v.list[0], wagen)
    assert.equal(a.units.length, 3)
  }
  assert.equal(w.lage().rest, 72)
  for (const u of [...v.list, ...a.units]) u.hp = 0
  w.update(0.1)
  assert.equal(w.lage().verteidigt, 1)
  assert.equal(w.lage().jetzt, 2)
  assert.ok(!v.list[0].story)
}

{
  const { w, posts, a, v } = probe(2)
  w.update(120)
  for (const u of a.units) u.x += 300
  v.list[0].y = 50
  w.update(120)
  assert.equal(w.lage().verteidigt, 1)
  assert.ok(posts[1].captured)
  // Zehn Sekunden vor dem Angriff darf eine Lieferung die Frist nicht verlängern.
  const kurz = probe(2, { angriffIn: 10 })
  kurz.l.start()
  kurz.l.ende = 'angekommen'
  kurz.w.update(1)
  assert.equal(kurz.w.save().angriffIn, 9)
}

for (const [stufe, typ] of [
  [2, 'Humvee'],
  [3, 'Mi8'],
  [4, 'Steinbock'],
  [5, 'Apache'],
]) {
  const { w, a, v, posts } = probe(1)
  a.alarm = stufe
  w.update(9)
  assert.ok(!v.list.length)
  a.alarm = 1
  w.update(1)
  a.alarm = stufe
  w.update(9.9)
  assert.ok(!v.list.length)
  w.update(0.1)
  assert.equal(w.lage().alarm, stufe)
  assert.equal(v.list[0].kind, typ)
  assert.equal(v.list[0].rope, stufe === 3)
  assert.equal(w.sperrt(posts[1]), 1)
  assert.equal(w.sperrt(posts[0]), 0)
  w.update(8)
  assert.equal(v.list.length, 1)
  v.list[0].mode = 'depart'
  w.update(0.1)
  assert.equal(w.sperrt(posts[1]), 0)
  assert.equal(w.lage().hilfe, null)
  w.update(70)
  assert.equal(v.list.length, 1)
}

{
  const { w, a, v, posts } = probe(4)
  for (const q of posts.slice(4)) {
    q.captured = true
    const info = w.erobert(q)
    if ([5, 10, 15].includes(w.lage().jetzt)) assert.match(info, /Etappenziel/)
    if (q === posts.at(-1)) assert.match(info, /befreit/)
  }
  assert.equal(w.save().angriffIn, 300)
  assert.ok(w.lage().befreit)
  assert.equal(w.lage().rekord, 20)
  a.alarm = 5
  w.update(900)
  assert.equal(a.units.length + v.list.length, 0)
  assert.equal(w.lage().angriff, null)
  assert.ok(probe(20, w.save()).w.lage().befreit)
}
console.log(
  'Huttwil · Hauptposten, Angriff, Reserve, Frist, Lageziele, Nachschub, vier Alarmstufen, Befreiung OK',
)
