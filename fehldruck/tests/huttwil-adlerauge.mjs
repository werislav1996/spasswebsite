// node fehldruck/tests/huttwil-adlerauge.mjs
import assert from 'node:assert/strict'
import './swiss-three.mjs'
import { readFile } from 'node:fs/promises'
import { setImmediate } from 'node:timers/promises'
import { loadWays, sidewalks } from '../huttwil/ways.js'
import { gleisplan } from '../huttwil/gleisplan.js'
import { loadTerrain } from '../huttwil/terrain.js'
import { loadBuildings } from '../huttwil/buildings.js'
import { ground } from '../huttwil/ground.js'
import { dachnetz, dachformen } from '../huttwil/dachnetz.js'
import { druckbogen } from '../druckbogen.js'
import { fahrnina } from '../huttwil/nina.js'
import { landmarks } from '../huttwil/landmarks.js'
const pen = new Proxy(
  { measureText: (t) => ({ width: t.length * 24 }) },
  { get: (o, k) => o[k] ?? (() => pen) },
)
globalThis.document = { createElement: () => ({ getContext: () => pen }) }
globalThis.matchMedia = () => ({ matches: false })
globalThis.fetch = async (url) => new Response(await readFile(url))
const [ways, terrain, buildings] = await Promise.all([loadWays(), loadTerrain(), loadBuildings()])
const { gleise } = gleisplan(ways)
const paths = sidewalks(ways, terrain.height),
  height = paths.height
const floor = ground(buildings, height, paths.passable)
const root = new THREE.Group(),
  kit = druckbogen(root, () => '')
const model = {
  ways,
  root,
  kit,
  ground: floor,
  material: () => new THREE.MeshBasicMaterial(),
  height,
  buildings,
  THREE,
}
const station = gleise[0].bei(-319.2)

const { createEagle } = await import('../huttwil/einsatz/adlerauge.js')
const { createCombat } = await import('../huttwil/einsatz/gefecht.js')
const { createInfantry } = await import('../huttwil/einsatz/posten.js')
const { soldatendenkmal } = await import('../huttwil/soldatendenkmal.js')
const { dist } = await import('../huttwil/einsatz/auftraege.js')
const { stopLine } = await import('../huttwil/einsatz/adlerauge-zug.js')
globalThis.Path2D = class {}
pen.getImageData = () => ({ data: new Uint8ClampedArray(0) })
paths.draw(model)
const monument = soldatendenkmal(model)
model.dachformen = dachformen()
landmarks(model)
kit.finish()
root.updateMatrixWorld(true)
const netz = dachnetz(model)
const camera = new THREE.PerspectiveCamera(),
  scene = new THREE.Scene()
scene.add(root)
const calls = [],
  cars = [],
  results = [],
  failures = []
const player = { x: -700, y: 0, z: 100, hp: 100, eyeHeight: 1.68 }
const ctx = {
  model,
  floor,
  scene,
  player,
  monument,
  height,
  netz,
  camera,
  time: 2,
  phase: 'foot',
  innen: { raeume: [] },
  saved: {},
  dirty() {},
  toast() {},
  airSound: { cue: (x) => calls.push(x), loop() {} },
  arsenal: { status: { id: 'intervention' }, obscured: () => false },
  clearGround(q) {
    Object.assign(player, { x: q.x, y: height(q.x, q.z), z: q.z })
  },
  die(reason) {
    failures.push(reason)
    ctx.missions.story.stop('death')
  },
  missions: {
    finishStory(result) {
      results.push(result)
      ctx.missions.story.stop('success')
    },
  },
  vehicles: {
    list: cars,
    contains() {
      return false
    },
    storyAttack(pos, kind, story, opts) {
      const v = { ...pos, story, kind, hp: 100, h: 4, ...opts, mode: 'cover', name: kind }
      cars.push(v)
      return v
    },
    storyAlive: (tag) => cars.filter((v) => v.story === tag && v.hp > 0),
    storyClear(tag) {
      for (let i = cars.length - 1; i >= 0; i--) if (cars[i].story === tag) cars.splice(i, 1)
    },
  },
}
let sightLines
model.baumsicht = (p, q) => {
  sightLines = p ? q : null
}
Object.assign(ctx, createCombat(ctx))
ctx.infantry = createInfantry(ctx)
let mission
const start = (job, retry = false) => {
  mission = ctx.missions.story = createEagle(ctx, job)
  mission.start(retry)
}
const step = (n = 1) => {
  for (let i = 0; i < n; i++) {
    ctx.time += 0.05
    mission.update(0.05)
    assert(mission.progress() >= 0 && mission.progress() <= 1)
  }
}
const living = () => ctx.infantry.units.filter((u) => u.story && u.hp)
const eye = (u, h) => new THREE.Vector3(u.x, u.y + h, u.z)
const visible = (u) => ctx.visible(eye(player, 1.68), eye(u, 1.36))
const clear = () => {
  for (const u of living()) u.hp = 0
}
const test = { kind: 'adlerauge', people: 8 }
start(test)
step(60)
assert.equal(test.checkpoint, 0)
assert.equal(mission.objective(), monument)
assert.equal(living().length, 0)
ctx.clearGround({ x: monument.x - 4, z: monument.z + 3 })
step()
assert.equal(test.checkpoint, 1)
assert(sightLines.length > 40)
ctx.phase = 'support'
step()
assert.equal(sightLines, null)
ctx.phase = 'foot'
step()
assert(sightLines.length > 40)
const moving = fahrnina(model)
assert(!moving.park.gruppe.parent)
assert.equal(moving.root.parent, scene)
assert(ctx.visible(eye(player, 1.68), eye(mission.train(), 4)))
assert.equal(living().length, 3)
function sight() {
  for (const u of living()) {
    assert(visible(u), u.kind + ' bei ' + u.x + ' / ' + u.z + ' ist nicht sichtbar')
    assert(dist(player, u) < 850)
  }
}
sight()
step(100)
assert(calls.includes('scopeWarn'))
assert.match(mission.title(), /Schuss in/)
ctx.arsenal.obscured = () => true
step(160)
assert.equal(mission.train().hp, mission.train().maxHp)
ctx.arsenal.obscured = () => false
step(230)
assert(mission.train().hp < mission.train().maxHp)
// Ein echter Schuss vom Denkmal. Projektil über mehrere Takte weiterführen,
// das Gelände, der Dachrand und die Körperkapseln stammen aus dieser Karte.
{
  const {createArsenal}=await import('../huttwil/einsatz/arsenal.js')
  const saved={airSound:ctx.airSound,arsenal:ctx.arsenal}
  const target=living().find(u=>u.kind==='sniper')
  assert(target)
  const direction=eye(target,1.22).sub(eye(player,1.68))
  player.yaw=Math.atan2(direction.x,-direction.z)
  player.pitch=Math.atan2(direction.y,Math.hypot(direction.x,direction.z))
  ctx.vehicles.raycast=()=>null
  ctx.saved.arsenal={slots:[{id:'intervention'}]}
  ctx.held=new Set()
  ctx.aim=true
  ctx.arsenal=createArsenal(ctx)
  for(let n=0;n<190;n++){
    ctx.time+=1/60
    ctx.fire=n===70
    ctx.arsenal.update(1/60)
  }
  assert.equal(ctx.arsenal.status.ammo,6)
  assert.equal(target.hp,0,'Intervention · Treffer vom Denkmal')
  ctx.aim=false
  Object.assign(ctx,saved)
}
clear()
step(40)
assert.equal(test.checkpoint, 2)
sight()
clear()
assert.equal(cars[0].kind, 'Mi8')
assert(cars[0].rope)
assert.equal(cars[0].storyTarget, mission.train())
assert(moving.tuerpaare.every((d) => d.paar.every(({ o }) => Math.abs(o.position.x) > 0.8)))
const modelOne = moving.root.getObjectByName('Adlerauge · Techniker 1')
assert(modelOne.visible)
const from = modelOne.position.clone()
step(70)
assert(modelOne.position.distanceTo(from) > 1.5)
step(420)
assert.equal(test.checkpoint, 3)
sight()
assert.equal(mission.train().boarded, 8)
assert.equal(mission.train().lost, 0)
assert(moving.tuerpaare.every((d) => d.paar.every(({ o }) => o.position.x === 0)))
step(350)
assert(cars.some((v) => v.kind === 'Apache'))
assert.equal(mission.train().speed, 0)
assert.equal(mission.train().travel, stopLine)
assert(dist(station, mission.train()) > 116)
assert.match(mission.status(), /Westsignal/)
moving.root.updateMatrixWorld(true)
moving.root.traverse((o) => assert(o.matrixWorld.elements.every(Number.isFinite), o.name))
assert(floor.occupied(mission.train().x, mission.train().z))
assert(!floor.occupied(station.x, station.z))
assert.equal(results.length, 0)
clear()
step(600)
assert.equal(sightLines, null)
assert.deepEqual(results, [{ saved: 8, lost: 0 }])
assert.equal(living().length, 0)
assert.equal(cars.length, 0)
assert(!moving.root.parent)
assert.equal(moving.park.gruppe.parent, root)
assert(floor.occupied(station.x, station.z))

const retry = { kind: 'adlerauge', people: 4, checkpoint: 2, condition: 1 }
start(retry, true)
assert.equal(mission.train().people, 4)
assert.equal(mission.train().boarded, 0)
assert(mission.train().hp >= 0.6 * mission.train().maxHp)
cars[0].storyTarget.hit(1000)
step()
assert.equal(failures.length, 1)
assert.equal(retry.checkpoint, 2)
assert.equal(cars.length, 0)
start(JSON.parse(JSON.stringify(retry)), true)
clear()
step(480)
assert.equal(mission.train().boarded, 4)
mission.stop('cancel')
assert.equal(living().length, 0)
assert.equal(cars.length, 0)
assert.equal(moving.park.gruppe.parent, root)
start({ kind: 'adlerauge', people: 8, missing: [3], checkpoint: 3 }, true)
assert.equal(mission.train().boarded, 7)
assert.equal(mission.train().lost, 1)
mission.train().hit(90)
assert.equal(mission.train().boarded, 6)
assert.equal(mission.train().lost, 2)
clear()
step(720)
assert.deepEqual(results.at(-1), { saved: 6, lost: 2 })

// Der reale Mi-8 lädt acht Soldaten ab. Der Kampfheli folgt dem
// abfahrenden Zug und beide verschwinden beim Abbruch aus der Spielwelt.
const { createVehicles } = await import('../huttwil/einsatz/fahrzeuge.js')
const { loadModel } = await import('../huttwil/einsatz/fahrzeuge-modelle.js')
delete globalThis.document
await Promise.all(['Mi8', 'UH60'].map((id) => loadModel(id)))
ctx.saved.vehicles = { units: [] }
ctx.held = new Set()
ctx.axis = { x: 0, y: 0 }
ctx.muted = true
const vehicles = (ctx.vehicles = createVehicles(ctx))
await vehicles.ready
const evac = { kind: 'adlerauge', checkpoint: 2, people: 8 }
start(evac, true)
await setImmediate()
const mi = vehicles.list.find((v) => v.kind === 'Mi8')
assert(mi?.rope)
assert.equal(mi.storyTarget, mission.train())
assert.equal(vehicles.save().units.length, 0)
clear()
mi.waffenausfall = true
for (let i = 0; i < 790; i++) {
  vehicles.update(0.05)
  step()
}
assert.equal(mi.exited, 255)
assert(living().filter((u) => u.story === mi.story).length === 8)
const heli = vehicles.list.find((v) => v.kind === 'Apache')
assert(heli)
assert.equal(heli.storyTarget, mission.train())
assert.equal(evac.checkpoint, 3)
assert(dist(heli, mission.train()) < 155)
mission.stop('cancel')
assert(!vehicles.list.length)
assert(!living().length)
console.log('Adlerauge · Denkmal, Bahnhof, Einsteigen, Westsignal, Ausfahrt und Kontrollpunkte.')
