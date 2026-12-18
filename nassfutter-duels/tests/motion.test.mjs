import { test } from 'node:test'
import assert from 'node:assert/strict'
import { motion } from '../characters/motion.js'
import { poses } from '../characters/actors.js'
import { read } from '../core/storage.js'

test('Alle Zustände sind endlich und wechseln pro Figur weich', () => {
  for (let id = 0; id < 4; id++) {
    const track = {}
    let t = 0
    for (const state of poses) {
      const old = track.frame
      const first = motion(id, state, t, { track })
      if (old) {
        for (const key of ['x', 'y', 'tilt', 'lx', 'ly', 'rx', 'ry', 'look'])
          assert.equal(first[key], old[key])
        assert.equal(first.blend, 0)
      }
      for (let i = 1; i <= 48; i++) {
        t += 1 / 24
        const f = motion(id, state, t, { track })
        assert.ok(Object.values(track.frame).every(Number.isFinite))
        assert.ok(Math.abs(f.lx) < 65 && Math.abs(f.rx) < 65)
        if (i > 6) assert.equal(f.blend, 1)
      }
    }
  }
})

test('Eigene Posen und Zeitabläufe beider Plätze, auch nach raschem Wechsel', () => {
  for (const pose of ['idle', 'ready', 'focus', 'action', 'win', 'loss']) {
    const signatures = new Set()
    for (let id = 0; id < 4; id++) {
      const track = {},
        other = {}
      const keyframes = []
      for (const t of [0, 0.13, 0.33, 0.7, 1.1, 1.65]) {
        const f = motion(id, pose, t, { track })
        motion((id + 1) % 4, 'nerves', t, { track: other })
        assert.equal(track.state, pose)
        keyframes.push([f.hop, f.tilt, f.lx, f.ry, f.heel, f.stance])
      }
      signatures.add(JSON.stringify(keyframes))
    }
    assert.equal(signatures.size, 4)
  }
})

test('Reduzierte Bewegung zeigt die fertige Pose ohne Sprung oder Sprachwippen', () => {
  for (let id = 0; id < 4; id++)
    for (const pose of poses) {
      const track = {}
      motion(id, pose, 0, { track, reduced: true, energy: 0 })
      const first = track.frame
      motion(id, pose, 3, { track, reduced: true, energy: 1 })
      assert.deepEqual(track.frame, first)
      assert.equal(track.frame.hop, 0)
    }
})

test('Spielstände vor der Vertonung bleiben einschliesslich Stummschaltung erhalten', () => {
  const data = {
    score: [7, 4],
    chars: [1, 3],
    names: ['Eins', 'Zwei'],
    audio: { mute: true, voice: 0, fx: 34 },
    first: 1,
  }
  globalThis.localStorage = { getItem: () => JSON.stringify(data) }
  const loaded = read()
  assert.deepEqual(loaded, { ...data, audio: { ...data.audio, speech: true, master: 70, music: 32 } })
  data.audio.speech = false
  assert.equal(read().audio.speech, false)
  data.audio.speech = 'false'
  assert.equal(read().audio.speech, true)
  delete globalThis.localStorage
})
