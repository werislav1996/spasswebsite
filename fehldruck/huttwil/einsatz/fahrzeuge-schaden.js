// Die GLB-Hüllen haben andere Abmessungen als die SWISSMAN-Modelle.
// Alle Volumen liegen wie die Werkstattmodelle in lokaler Fahrtrichtung −Z.
// Die Luft zwischen Rotorblättern und der freie Raum neben dem Drehkranz
// sind keine vereinfachte, massive Trefferfläche.
import { fahrzeugMasse } from '../../swiss-fahrzeugrahmen.js'
import { panzerwirkung } from '../../swiss-panzerwirkung.js'
import { fuhrpark } from './fahrzeuge-modelle.js'

const T = globalThis.THREE
const { abs, max, min } = Math
// Unter- und Oberkante des Aufbaus, halbe Breite, Anfang und Ende
// entlang der lokalen Z-Achse. Bei Helis zusätzlich Bugwaffe und Heck.
const sections = {
  Steinbock: [[1.56, 2.6, 1.53, -1.72, 2.37]],
  BTR80: [[1.81, 2.44, 0.75, -1.56, -0.05]],
  Humvee: [[1.91, 2.77, 0.55, -0.36, 0.87]],
  Mi8: [
    [4.1, 4.94, 0.55, -0.7, 0.48],
    [2.05, 5.2, 0.42, 4.24, 12.82],
    [0.59, 1.05, 0.25, -5.97, -5.12],
  ],
  UH60: [
    [3.7, 4.14, 0.55, -2.52, -1.34],
    [1.85, 4.13, 0.42, 4.28, 8.81],
    [0.29, 0.8, 0.26, -6.44, -5.61],
  ],
  Apache: [
    [3.85, 4.51, 0.55, -0.41, 0.77],
    [1.9, 4.13, 0.42, 2.67, 8.81],
    [0.5, 1.08, 0.27, -2.03, -0.87],
  ],
}
const boxes = {}
for (const [id, parts] of Object.entries(sections)) {
  const c = fuhrpark[id]
  const hull = [
    c.air ? 0.47 : 0.11,
    c.air ? c.h : parts[0][0],
    c.width / 2,
    -c.length * 0.55,
    c.length * 0.45,
  ]
  boxes[id] = [hull, ...parts].map(
    ([low, high, radius, front, rear]) =>
      new T.Box3(new T.Vector3(-radius, low, front), new T.Vector3(radius, high, rear)),
  )
}
const ray = new T.Ray(),
  q = new T.Quaternion(),
  rot = new T.Euler(),
  hit = new T.Vector3()
const inverse = (v) => q.setFromEuler(rot.set(v.pitch, -v.yaw, v.bank, 'YXZ')).invert()
export function vehicleIntersection(v, from, dir) {
  inverse(v)
  ray.origin.copy(from).sub(v).applyQuaternion(q)
  ray.direction.copy(dir).applyQuaternion(q)
  let nearest = Infinity
  for (const box of boxes[v.kind])
    if (ray.intersectBox(box, hit)) nearest = min(nearest, hit.distanceTo(ray.origin))
  return nearest
}

// KI-Schüsse geben den Abschussort an. Der Strahl endet am ersten
// getroffenen Bauteil, auch wenn der Angreifer oberhalb des Fahrzeugs ist.
function local(v, at, incoming) {
  const c = fuhrpark[v.kind],
    p = hit.copy(at).sub(v).applyQuaternion(inverse(v))
  if (!incoming) return p
  ray.origin.copy(p)
  ray.direction
    .set(0, c.h * 0.52, 0)
    .sub(p)
    .normalize()
  let nearest = Infinity
  for (const box of boxes[v.kind]) {
    const contact = ray.intersectBox(box, p)
    if (contact) nearest = min(nearest, contact.distanceTo(ray.origin))
  }
  return nearest < Infinity ? ray.at(nearest, p) : p
}
function zone(v, at, context) {
  if (context.druck || !at) return 'Seite'
  const c = fuhrpark[v.kind],
    p = local(v, at, context.incoming)
  if (c.air) {
    const [body, mast, tail, gun] = boxes[v.kind]
    if (p.y >= mast.min.y - 0.01 || p.z > tail.min.z) return 'Rotor'
    if (p.y < gun.max.y + 0.01 && p.z <= gun.max.z) return 'Turm'
    return p.z < body.min.z + 0.2 ? 'Front' : 'Seite'
  }
  // Die Oberkante der Wanne liegt auf derselben Höhe wie der Turmring.
  // Ein Treffer neben dem Ring darf das Geschütz nicht ausschalten.
  if (boxes[v.kind][1].distanceToPoint(p) <= 0.01) return 'Turm'
  if (p.z >= 0.44 * c.length) return 'Heck'
  if (p.z <= -0.54 * c.length) return 'Front'
  if (p.y < 0.94 && abs(p.x) > c.width * 0.38) return 'Laufwerk'
  return 'Seite'
}
function armored(v, amount, part, ctx) {
  // Eintritt in die Stirn- oder Heckfläche der Kampagnenwanne übertragen.
  // Die Wirkung kennt Hartkern, Sprengladungen und indirekte Druckwellen.
  const kind = v.kind === 'Steinbock' ? 'tank' : 'apc'
  const extent = fahrzeugMasse(kind).d / 2
  const at = { x: 0, y: 1, z: part === 'Heck' ? extent : part === 'Front' ? -extent : 0 }
  const body = { kind, x: 0, y: 0, z: 0, yaw: 0 }
  const result = panzerwirkung(body, amount, ctx.id, part === 'Turm', { ...ctx, at })
  if (ctx.incoming) {
    // Feindliche Treffer sind bereits auf die kleineren Huttwiler
    // Fahrzeugreserven skaliert, wie beim Spielerpanzer in SWISSMAN.
    result.wert = amount * (part === 'Front' ? 0.36 : part === 'Heck' ? 0.79 : 0.57)
  }
  return result
}

export function vehicleDamage(v, amount, at, context = {}) {
  const c = fuhrpark[v.kind],
    part = zone(v, at, context)
  const armor = c.tank || c.btr
  const p = armor ? armored(v, amount, part, context) : null
  const factor = part === 'Rotor' ? 1.4 : part === 'Heck' ? 1.12 : amount >= 95 ? 1 : c.air ? 0.76 : 0.84
  const cost = p ? p.wert : amount * factor
  v.hp = max(0, v.hp - cost)
  let signal = 'treffer'
  if (v.hp > 0 && !context.druck) {
    if (part === 'Turm' && !v.waffenausfall) {
      v.trefferTurm = (v.trefferTurm || 0) + cost
      if (v.trefferTurm >= (armor ? 104 : 52)) {
        v.waffenausfall = true
        v.salvo = 0
        signal = 'geschuetz'
      }
    }
    if (part === 'Laufwerk' && !v.laufwerk) {
      v.trefferRad = (v.trefferRad || 0) + cost
      if (v.trefferRad >= (armor ? 32 : 21)) v.laufwerk = true
    }
    if ((part === 'Heck' || part === 'Rotor') && !v.antriebsausfall) {
      v.trefferMotor = (v.trefferMotor || 0) + cost
      if (p?.antrieb || v.trefferMotor >= (armor ? 80 : c.air ? 72 : 49)) {
        v.antriebsausfall = true
        if (c.air) v.hp = 0
        else v.speed = v.turn = v.steer = 0
        signal = 'antrieb'
      }
    }
  }
  return { part, signal: v.hp ? signal : 'zerstoert', cost }
}
