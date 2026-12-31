// Gemeinsame Bordstation. Die Welt liefert Kartenkoordinaten, Sichtproben
// und Kontakte. Alle Winkel, Tasten, Kameras und Instrumente liegen im Werkhof.
import { hofZeichen } from '../../werkhof-anzeige.js'
import { blick, kameraabstand88 } from '../../werkhof-luftbahn.js'
import { flak } from '../../werkhof-abwehr.js'
import { flugmodell88 } from '../../werkhof-flugmodell88.js'
import { schutzbild } from '../../swiss-flugschutz-bild.js'
import { anpeilen88 } from '../../werkhof-flug88.js'
import { clamp, dist } from '../../space.js'
import { hostile } from './fernflug-munition.js'
import { kontrast } from './flugsicht.js'

const T = globalThis.THREE
const X = (x) => clamp(x, -3194, 2794)
const Z = (z) => clamp(z, -2394, 2794)
const last = { trupp: 'UH-60 landen', bergung: 'Rückkehr zur Basis', fracht: 'Humvee absetzen' }
export const bordName = (m) => (m.name === 'Schnellabsetzen' ? 'Spieler abseilen' : last[m.dienst] || m.name)

export function createAirspace(ctx) {
  const { camera } = ctx
  const dir = new T.Vector3(),
    hit = new T.Vector3(),
    rueck = new T.Quaternion(),
    projected = new T.Vector3()
  const hof = {
    get zeit() {
      return ctx.time
    },
    get wagen() {
      return ctx.vehicles.list
    },
    get konvoi87() {
      return ctx.vehicles.list.filter((v) => v.hp > 0 && v.hostile === false)
    },
    hp: 1,
    maxHp: 1,
    welle: 1,
    seed: 1,
    systeme: {},
    versorgung: { bauten: [] },
    luft: null,
    stoerung: 0,
    abwehr: [],
    soldaten87: [],
    ladungen: [],
    schwarz: false,
    bordName,
    kontaktstaerke,
  }
  const s = {
    hof,
    p: ctx.player,
    get t() {
      return ctx.time
    },
    get enemies() {
      return ctx.infantry.units
    },
    luftraum: {
      sichtbar,
      zielsicht,
      zeichensicht,
      punkt,
      markierbar,
      markiert,
      strahl,
      markieren,
      boden: surface,
      imBild: (p) => dist(p, camera.position) < 760,
      hoehe: (b) => Math.max(0, b.y - surface(b.x, b.z)),
      anzahl: () => ctx.inFlight?.('ac') ?? 0,
    },
  }
  const ort = ctx.state?.huttwil
  if (ort && typeof ort === 'object') {
    ort.flotte = hof
    ort.schallwand = (a, b) =>
      Math.hypot(a.x - b.x, a.y - b.y, a.z - b.z) < 90 && !ctx.visible(a, b) ? { mat: 'concrete' } : null
  }
  let aircraft
  function models() {
    showDefense()
    if (!ctx.model?.kit || (!hof.luft && !aircraft)) return
    aircraft ??= flugmodell88(ctx.model.kit, ctx.scene)
    aircraft(s, ctx.options || {})
  }
  function surface(x, z) {
    return Math.max(ctx.height(x, z), ctx.netz?.flaeche?.(x, z)?.y ?? -Infinity)
  }
  function punkt(e) {
    return { x: e.x, y: e.y + (e.h ? e.h * 0.52 : 1.28 - (e.crouch || 0) * 0.37), z: e.z }
  }
  function sichtbar(b, e) {
    return hostile(e) && !e.ko && !e.disarmed && ctx.visible(b, punkt(e))
  }
  // Die Flugabwehr fragt weiterhin die physische Sichtlinie ab. Der
  // Spieler kann nur noch erkennbare Ziele im aktuellen Bild binden.
  function zielsicht(b, e) {
    if (!markierbar(e) || e.disarmed) return false
    const p = punkt(e)
    if (!kontrast(ctx, hof.luft, b, e, p)) return false
    // Im 120-Hz-Takt ist die Szenenmatrix noch vom letzten Renderbild.
    // Mit der aktuellen Kamerapose prüfen, ohne je Ziel Matrizen aufzubauen.
    const v = projected.copy(p).sub(camera.position).applyQuaternion(rueck.copy(camera.quaternion).conjugate())
    v.applyMatrix4(camera.projectionMatrix)
    return Math.max(Math.abs(v.x), Math.abs(v.y), Math.abs(v.z)) < 1 && ctx.visible(b, p)
  }
  function kontaktstaerke(e, b = camera.position, p = punkt(e)) {
    const alpha = kontrast(ctx, hof.luft, b, e, p)
    return alpha && zeichensicht(b, e, p) ? alpha : 0
  }
  // Nur die Verdeckung ferner HUD-Zeichen kurz behalten. Die Projektion
  // folgt jedem Bild. Zielbindung, Abwehr und Geschosse fragen direkt ab.
  const zeichen = new WeakMap()
  let folge = 0
  function zeichensicht(b, e, p) {
    const a = hof.luft
    if (!markierbar(e) || e.disarmed) return false
    if (a?.art !== 'ac' || e.h || e.layer === 'room' || dist(a, p) < 18 || dist(b, p) < 90)
      return ctx.visible(b, p)
    let q = zeichen.get(e)
    if (!q) {
      q = { phase: (folge++ % 6) / 6 }
      zeichen.set(e, q)
    }
    // Unterschiedliche Phasen verhindern eine gemeinsame Lastspitze bei
    // einer neu sichtbaren Gruppe. Die erste Prüfung findet sofort statt.
    const takt = Math.floor(ctx.time * 12 + q.phase)
    if (
      q.takt !== takt ||
      q.start !== a.ab ||
      (p.x - q.x) ** 2 + (p.y - q.y) ** 2 + (p.z - q.z) ** 2 > 0.25 ** 2 ||
      (b.x - q.bx) ** 2 + (b.y - q.by) ** 2 + (b.z - q.bz) ** 2 > 4 ** 2
    ) {
      q.takt = takt
      q.start = a.ab
      q.x = p.x
      q.y = p.y
      q.z = p.z
      q.bx = b.x
      q.by = b.y
      q.bz = b.z
      q.frei = ctx.visible(b, p)
      return q.frei
    }
    return q.frei && !ctx.arsenal?.obscured?.(b, p) && !ctx.arsenal?.deckt?.(b, p)
  }
  function markierbar(e) {
    return hostile(e) && !e.ko
  }
  function markiert(e) {
    if (hof.luft?.waerme) e.spotted = ctx.time + 15
  }
  function strahl(b, v, limit) {
    return ctx.trace(b, dir.copy(v), limit)
  }
  function markieren(a, v, limit) {
    const d = strahl(a.optik, v, limit)
    hit.copy(a.optik).addScaledVector(v, d)
    hit.x = X(hit.x)
    hit.z = Z(hit.z)
    if (d >= limit - 0.0001) hit.y = surface(hit.x, hit.z)
    anpeilen88(a, hit)
  }
  function emit(e) {
    if (e.type === 'sound') ctx.airSound?.cue(e.name, e.pos, e.detail)
    if (e.type === 'hostile') ctx.fx?.(e.pos, e.end, 'tank', true)
  }
  function activate(a) {
    if (hof.luft !== a) clearLock()
    hof.luft = hof.systeme[a.art] = a
    a.zelle88 ??= 100
    a.ab = ctx.time
    a.kontakte88 = []
    hof.stoerung = a.stoerung || 0
    delete hof.quittung
  }
  function view(dt) {
    if (hof.luft.aussen88) kameraabstand88(s, dt)
    const b = blick(hof)
    camera.position.copy(b)
    camera.rotation.set(b.pitch, -b.yaw, b.roll || 0, 'YXZ')
    ctx.fov(b.fov)
  }
  let nextCheck = 0,
    assigned,
    protection
  const crew = { hof, enemies: hof.abwehr }
  function clearLock() {
    if (assigned) assigned.erfasst = 0
    assigned = null
    nextCheck = 0
  }
  function leave(a) {
    if (hof.luft === a) {
      clearLock()
      hof.luft = null
      delete hof.quittung
    }
    a.aussen88 = false
    a.kontakte88 = []
  }
  // Die Stellung folgt ihrem Funker. Aufschaltung, Treffer, Störung und
  // Täuschkörper benutzen die Originalzeit und bleiben beim Plattformwechsel aktiv.
  function defense(dt) {
    const a = hof.luft,
      now = ctx.time
    if (!a || a.flug) clearLock()
    else {
      const valid = (e) =>
        e.kind === 'funker' &&
        e.layer === 'street' &&
        (e.stunnedUntil || 0) <= now &&
        (e.laden || 0) <= now &&
        dist(e, a) < 135 &&
        markierbar(e)
      if (assigned && !valid(assigned)) clearLock()
      if (!assigned && now >= nextCheck) {
        assigned = s.enemies.find((e) => valid(e) && sichtbar(a.optik, e))
        nextCheck = now + 0.28
      }
      if (assigned) {
        const e = assigned
        e.yaw ??= 0
        if (!flak(s, e, dt, emit)) clearLock()
        else if (!e.erfasst) {
          assigned = null
          nextCheck = now + 5.5
        }
      }
    }
  }
  let defenseShown = false
  function showDefense() {
    const a = hof.luft,
      ac = hof.systeme.ac,
      q = ac?.flugschutz
    const list = hof.abwehr
    list.length = 0
    if (!q || !(a === ac || q.flug.length || q.taeuschung)) {
      if (defenseShown) protection?.(crew, null)
      defenseShown = false
      return
    }
    for (const e of s.enemies) {
      if (e.kind !== 'funker' || e.layer !== 'street') continue
      if ((a === ac && e.hp > 0 && dist(e, ac) < 135) || q.flug.some((p) => p.id === e.id)) list.push(e)
    }
    if (!ctx.model?.kit) return
    if (!protection) {
      protection = schutzbild(ctx.model.kit, crew)
      ctx.model.kit.finish()
    }
    defenseShown = true
    protection(crew, ac)
  }
  function draw(c, w, h, project, text) {
    if (!hof.luft) return
    const bild =
      project ||
      ((p) => {
        const v = projected.copy(p).project(camera)
        return {
          x: ((1 + v.x) * w) / 2,
          y: ((1 - v.y) * h) / 2,
          visible: Math.max(Math.abs(v.x), Math.abs(v.y), Math.abs(v.z)) < 1,
        }
      })
    const schreiben =
      text ||
      ((label, x, y, size, color, angle = 0, max = w) => {
        c.save()
        c.translate(x, y)
        c.rotate(angle)
        c.font = size + 'px Block'
        c.fillStyle = color
        c.strokeStyle = '#091416'
        c.lineWidth = 4
        c.strokeText(label, 0, 0, max)
        c.fillText(label, 0, 0, max)
        c.restore()
      })
    hofZeichen(s, c, w, h, bild, schreiben, null, !!ctx.mobile, ctx.options)
  }
  return { s, hof, emit, activate, leave, defense, view, draw, models }
}
