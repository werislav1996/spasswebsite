// Die vorhandenen FEHLDRUCK-Klangerzeuger berechnen ihre Mono-Spuren
// im Hintergrund. AudioContext und Lautstärke bleiben beim Hauptspiel.
import { installArsenal } from '../../arsenalklang.js'
import { installSpecial } from '../../sonderklang.js'
import { griff100, ladeKlang100 } from '../../audio/arsenal100.js'
import { ladeLeise29bc } from '../../audio/werkstatt29bc.js'
import { werk } from '../../audio/werk.js'
import { arsenal42 } from '../../audio/arsenal42.js'

const pcm = {
  createBuffer(_, n) {
    const x = new Float32Array(n)
    return { getChannelData: () => x }
  },
}
const clips = new Map()
function senden(name, samples) {
  self.postMessage({ name, samples }, [samples.buffer])
}
function fertig() {
  for (const [name, b] of clips) senden(name, b.getChannelData(0))
  clips.clear()
}

// WAV-Dateien aus presswerk.py, mono 32 kHz mit 44-Byte-Kopf.
// Bei Servern ohne Teilanfragen die gesamte Antwort nur einmal lesen.
async function bank(datei, tabelle, teile) {
  const url = new URL('../../audio/' + datei + '.wav', import.meta.url)
  for (const [von, bis] of teile) {
    const r = await fetch(url, { headers: { Range: 'bytes=' + (44 + von * 2) + '-' + (43 + bis * 2) } })
    if (!r.ok) throw Error(datei + ' ' + r.status)
    const ganz = r.status === 200
    const spur = new Int16Array(await r.arrayBuffer(), ganz ? 44 : 0)
    for (const [name, [start, n]] of Object.entries(tabelle)) {
      if (!teile.some(([a, b]) => start >= a && start + n <= b)) continue
      const i = start - (ganz ? 0 : von)
      if (i < 0 || i + n > spur.length) continue
      const x = new Float32Array(n)
      for (let k = 0; k < n; k++) x[k] = spur[i + k] / 32768
      senden(name, x)
    }
    if (ganz) break
  }
}

const ende = ([i, n]) => i + n
bank('werk', werk, [
  [0, ende(werk.shell3)],
  [werk.dual0[0], ende(werk.prisma3)],
]).catch(console.warn)
bank('arsenal42', arsenal42, [[0, Math.max(...Object.values(arsenal42).map(ende))]]).catch(console.warn)
installArsenal(pcm, clips)
installSpecial(pcm, clips)
fertig()

// Neuere Serien sind pro Modell abrufbar. Nur tatsächlich bezogene
// Waffen brauchen hier Klänge und die dazugehörigen Verschlussgeräusche.
self.onmessage = ({ data: id }) => {
  ladeKlang100(pcm, clips, id)
  ladeLeise29bc(pcm, clips, id)
  if (clips.has('frame_' + id)) {
    for (const action of [
      'grip',
      'insert',
      'eject',
      'out',
      'lock',
      'unlatch',
      'boltForward',
      'boltBack',
      'boltLift',
      'boltClose',
      'shell',
      'mode',
      'dry',
      'pumpBack',
      'pumpForward',
      'belt',
      'cock',
      'ping',
    ]) {
      griff100(pcm, clips, { id, action })
    }
  }
  fertig()
}
