// node fehldruck/tests/huttwil-soldatenwege.mjs
import assert from 'node:assert/strict'
import './swiss-three.mjs'
const { raumplaene } = await import('../huttwil/raumplan.js')
const { treppenweg, stufenSchritt } = await import('../huttwil/einsatz/soldatenwege.js')
const rooms = raumplaene(() => 8)
let count = 0
for (const room of rooms) {
  for (const level of room.laeufe) {
    const { l, mitte, v, fuss } = level.stiege
    const [x, y, z] = room.p((l + mitte) / 2, fuss, v - 0.67)
    let u = { x, y, z }
    const top = room.Y + level.y
    for (const h of [top, y]) {
      const name = room.key + '/' + level.nr + '/' + h
      const route = treppenweg(room, u, { y: h })
      assert(route?.length >= 4, name)
      for (const q of route) {
        const y = stufenSchritt(room, u, q.x, q.z)
        assert(Number.isFinite(y), name)
        u = { x: q.x, y, z: q.z }
      }
      assert(Math.abs(u.y - h) < 0.01, name)
      count++
    }
  }
}
assert(count >= 42)
console.log(
  'Huttwil · Soldaten auf ' + count + ' Treppenwegen über die Stockwerke und in den Keller geprüft.',
)
