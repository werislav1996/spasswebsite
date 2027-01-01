// node fehldruck/tests/huttwil-rettungswege.mjs
import assert from 'node:assert/strict'
import './swiss-three.mjs'

const { kapitel, rettung } = await import('../huttwil/einsatz/kapitel.js')
const { folge, umweg, anschluss } = await import('../huttwil/einsatz/rettungswege.js')
const { createSoldierHits } = await import('../huttwil/einsatz/soldatentreffer.js')
const { raumplaene, innenboden } = await import('../huttwil/raumplan.js')
const { ground } = await import('../huttwil/ground.js')

const ok = () => true,
  noop = () => {}
const kit = { begin: () => new THREE.Group(), end: noop, finish: noop, box: noop, ell: noop, cyl: noop }
const ctx = {
  scene: new THREE.Group(),
  model: { kit },
  player: { x: -7, y: 0, z: -12, hp: 100 },
  phase: 'foot',
  time: 10,
  height: () => 0,
  floor: { frei: ok, valid: ok, stand: () => 0 },
  vehicles: { contains: () => false },
}
const ort = (x, z) => ({ x, y: 0, z })

// Wenn ein Fahrzeug die geplante Route verstellt, sicher davor anhalten.
// Bei der Neuberechnung bleiben sowohl Wagen als auch Hauswand gesperrt.
const a = ort(-6, 0),
  b = ort(6, 0)
const frei = umweg(ctx, a, b)
assert.equal(frei.length, 1)
ctx.vehicles.contains = (x, z, r) => Math.abs(x + 2) < 1.3 + r && Math.abs(z) < 2 + r
ctx.floor.frei = (x, z) => Math.abs(x - 2) > 0.6 || Math.abs(z) > 3
const halt = folge(ctx, a, frei, 12)
assert(halt.blockiert)
assert.equal(frei.length, 1)
// Ohne weitere freie Landefläche bleibt die erste über den Umweg erreichbar.
let landeplatz
ctx.vehicles.space = { landing: () => (landeplatz ? null : (landeplatz = b)) }
const helfer = kapitel(ctx, { kind: 'rettung' }, (m) => ({ verfuegbar: m.platz(a, a) }))
assert.equal(helfer.verfuegbar, b)
const um = umweg(ctx, a, b)
assert(um.length > 1)
let q = a
while (um.length) {
  const schritt = folge(ctx, q, um, 0.27)
  assert(!schritt.blockiert && schritt.meter <= 0.27001)
  q = schritt.q
  assert(!ctx.vehicles.contains(q.x, q.z, 0.29) && ctx.floor.frei(q.x, q.z))
}
assert.deepEqual(q, b)
ctx.floor.frei = (x) => Math.abs(x - 2) > 0.6
assert.equal(umweg(ctx, a, b), undefined)

// Nachtschicht, Mobile-Probe. Der Weg führt dicht an der inneren Wange
// der Hoteltreppe vorbei. Das originale 30-cm-Raster schrittweise mit
// normalem Spielertempo ablaufen, einschliesslich des Knicks am Podest.
const hoehe = () => 4.119999885559082
const krone = raumplaene(hoehe).find((r) => r.key === 'krone')
const floor = ground([], hoehe)
floor.connect(innenboden([krone]))
const hotel = { floor, vehicles: { contains: () => false } }
const og = krone.Y + krone.stock[0].y
const oben = (x, d) => ({ ...krone.sicht(x, d), y: og, ebene: og })
const ecke = oben(3.8879498581540792, 11.293456628348919)
const p = oben(3.70691274694385, 11.074158680945933)
const route = { ...p },
  spur = []
const abstand = (a, b) => Math.hypot(a.x - b.x, a.z - b.z)
for (const [dx, dz, n] of [
  [1, -1, 1],
  [0, -1, 5],
  [1, -1, 1],
  [0, -1, 9],
  [-1, 0, 3],
  [-1, 1, 2],
  [0, 1, 4],
  [-1, 1, 1],
  [0, 1, 8],
  [-1, 1, 1],
]) {
  for (let j = 0; j < n; j++) {
    route.x += 0.3 * dx
    route.z += 0.3 * dz
    for (let k = 0; k < 6 && abstand(p, route) > 0.062; k++) {
      const t = Math.min(1, 0.1725 / abstand(p, route))
      floor.walk(p, (route.x - p.x) * t, (route.z - p.z) * t)
      p.y = floor.stand(p)
      if (abstand(spur.at(-1) ?? ecke, p) > 0.13) spur.push({ ...p })
    }
    assert(abstand(p, route) <= 0.062)
  }
}
assert(Math.abs(p.y - krone.Y) < 0.001)
for (const dt of [0.05, 0.016, 0.083]) {
  // Bei einem ausgelassenen Stützpunkt würde die direkte Diagonale
  // das Geländer schneiden. Die Umleitung muss tatsächlich weiterführen.
  for (const eng of [false, true]) {
    const weg = [...spur]
    if (eng) weg[0] = oben(3.907, 11.53)
    let a = ecke,
      umleitungen = 0
    for (let i = 0; i < Math.ceil(8 / dt) && weg.length; i++) {
      const schritt = folge(hotel, a, weg, dt * 3.7, true)
      a = schritt.q
      assert(floor.valid(a.x, a.z, false, a.y))
      if (schritt.blockiert) {
        assert(anschluss(hotel, krone, a, weg))
        assert(++umleitungen < 6, 'Wiederholter Stillstand an der Treppenwange')
      }
    }
    if (eng) assert(umleitungen > 0)
    assert.equal(weg.length, 0)
    assert(abstand(a, p) < 0.13 && Math.abs(a.y - krone.Y) < 0.001)
  }
}

// Linke Tür blockiert. Der Heli hebt mitten im ersten Einstieg ab, landet
// erneut, dann steigen alle vier über rechts auf vier verschiedene Plätze.
const heli = { kind: 'UH60', ...ort(0, 0), yaw: 0, door: 0 }
ctx.floor.frei = (x, z) => !(x < -1.5 && x > -3 && z < 0 && z > -4)
ctx.vehicles.contains = (x, z, r, ignore) =>
  ignore !== heli && Math.abs(x) < 1.45 + r && Math.abs(z) < 5.35 + r
const trupp = rettung(ctx, 4)
for (const l of trupp.leute) trupp.warten(l.i, ort(-3 - l.i, 7 + l.i), 0, 0.35)
trupp.einsteigen(heli, 0.1)
assert(trupp.leute.every((l) => !l.weg && !l.tuer))
heli.door = 1
let unterbrochen = false
for (let t = 0; t < 600; t++) {
  ctx.time += 0.05
  if (trupp.einsteigen(heli, 0.05)) break
  const tuer = trupp.leute.find((l) => l.tuer && !l.innen)
  assert(trupp.leute.filter((l) => l.tuer && !l.innen).length <= 1)
  for (const l of trupp.leute.filter((l) => !l.tuer))
    assert(!ctx.vehicles.contains(l.platz.x, l.platz.z, 0.29))
  if (tuer && !unterbrochen) {
    unterbrochen = true
    assert(tuer.seite === 1 && tuer.rig.node.parent !== ctx.scene)
    const boden = trupp.leute.find((l) => !l.tuer),
      platz = { ...boden.platz }
    heli.y = 7
    for (let i = 0; i < 50; i++) trupp.anflug(heli, 0.05)
    assert(tuer.innen && tuer.platz.y > 7)
    assert.deepEqual(boden.platz, platz)
    heli.y = 0
  }
}
assert(unterbrochen)
assert.equal(trupp.anBord, 4)
assert.equal(new Set(trupp.leute.map((l) => l.rig.node.position.toArray().join('/'))).size, 4)
heli.y = 20
heli.pitch = 0.15
heli.bank = -0.12
trupp.anflug(heli, 0.05)
assert(trupp.leute.every((l) => l.platz.y > 20))
trupp.stop()
assert(!ctx.scene.children.length)
Object.assign(heli, { y: 0, pitch: 0, bank: 0 })
const darunter = rettung(ctx, 1)
ctx.vehicles.contains = () => false
darunter.warten(0, ort(0.1, 0), 0, 0)
ctx.vehicles.contains = (x, z, r, ignore) =>
  ignore !== heli && Math.abs(x) < 1.45 + r && Math.abs(z) < 5.35 + r
for (let i = 0; i < 25; i++) darunter.anflug(heli, 0.05)
assert(darunter.leute[0].platz.x > 1.74)
darunter.stop()
const neu = rettung(ctx, 1)
neu.warten(0, ort(2.35, -2.02), 0, 0)
neu.einsteigen(heli, 0.1)
assert(neu.leute[0].tuer)
neu.stop()
assert(!ctx.scene.children.length)

// Ein tatsächlicher FEHLDRUCK-Schuss kann die Eskorte treffen. Bei Deckung
// oder Ausweichen wird kein Leben abgezogen, der Spieler bleibt unberührt.
Object.assign(ctx, { visible: ok, fx: noop, hitPlayer: () => assert.fail('Spieler als falsches Ziel') })
const hits = createSoldierHits(ctx)
const u = {
  kind: 'soldat',
  order: 1,
  ...ort(0, 0),
  hp: 100,
  shot: -5,
  hurt: -5,
  yaw: 0,
  pitch: 0,
  crouch: 0,
  speed: 0,
  stride: 0,
  see: true,
}
hits.restore(u)
const person = {
  ...ort(0, -7),
  eye: 1.2,
  hp: 100,
  yaw: 0,
  hit(n) {
    this.hp -= n
  },
}
const src = { ...ort(0, 0), y: 1.45 },
  ziel = { ...ort(0, -7), y: 1.2 }
const schuss = () => hits.incoming(u, src, ziel, { id: 'rifle', damage: 8, burst: 3 }, 50, person)
ctx.visible = () => false
assert(!schuss())
ctx.visible = ok
person.x = 2
assert(schuss())
assert.equal(person.hp, 100)
person.x = 0
assert(schuss())
assert.equal(person.hp, 92)
assert.equal(ctx.player.hp, 100)
console.log(
  'Huttwil · Umwege, blockierte Tür, vier Sitze, Abheben, Abbruch und echte Eskortentreffer geprüft.',
)
