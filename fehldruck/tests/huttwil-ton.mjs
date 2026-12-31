// Die echten PCM-Spuren und Synthesizer der FEHLDRUCK-Worker prüfen.
// Ein Browser mit Range-Antworten darf keine der Mechanikspuren verlieren.
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { flugton88 } from '../werkhof-flugton88.js'
const files = new Map(),
  ready = new Map(),
  names = new Set()
const requests = []
globalThis.self = {
  postMessage({ name, samples }) {
    assert(samples instanceof Float32Array)
    assert(samples.length > 0, name)
    ready.set(
      name,
      samples.some((x) => x !== 0),
    )
  },
}
globalThis.fetch = async (url, { headers }) => {
  const [a, b] = headers.Range.slice(6).split('-').map(Number)
  if (!files.has(url.href)) files.set(url.href, readFile(url))
  const data = await files.get(url.href)
  assert(a >= 44 && b < data.length)
  requests.push({ a, b })
  return {
    ok: true,
    status: 206,
    arrayBuffer: async () => data.buffer.slice(data.byteOffset + a, data.byteOffset + b + 1),
  }
}
await import('../huttwil/einsatz/arsenal-ton-worker.js')
await Promise.all(files.values())
await new Promise((resolve) => setImmediate(resolve))
for (const cue of Object.values(flugton88)) for (const [name] of cue) names.add(name)
for (const name of [
  'camera',
  'paper0',
  'rotor',
  'lmg0',
  'm820',
  'gl0',
  'rocket0',
  'gatling0',
  'gatlingMotor',
  'furnace',
  'chainLoad',
  'afterShock',
  'explode',
  'hurt',
  'death',
  'railPoints',
  'railRun',
  'coupler',
  'scopeWarn',
  'bord_treffer',
  'bord_abpraller',
  'koerperFall',
  'helmKontakt',
  'stoffSchlag',
  'raketenstart',
])
  names.add(name)
assert(requests.length > 1)
assert.deepEqual(
  [...names].filter((n) => !ready.get(n)),
  [],
)
console.log(
  'Huttwil · ' +
    names.size +
    ' benötigte Töne aus ' +
    ready.size +
    ' Spuren geprüft, ' +
    requests.length +
    ' Dateibereiche.',
)
