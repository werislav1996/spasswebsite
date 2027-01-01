import { fuhrpark } from './fahrzeuge-modelle.js'
import { hostile } from './fernflug-munition.js'

const tau = 2 * Math.PI
const dunkel = '#081419',
  mint = '#94f4e2',
  gelb = '#ffda79'
const farben = {
  forest: '#203e39',
  grove: '#243e39',
  field: '#2b4240',
  crop: '#324640',
  water: '#397c8e',
  paved: '#384a50',
  parking: '#425256',
  rail: '#475458',
  track: '#c8ae84',
  road: '#788989',
  path: '#526369',
  walk: '#5a6a6a',
  platform: '#52676c',
  house: '#66767a',
}

// Dieselben AV-Flächen und Gebäudeumrisse wie auf dem Tablet. Ohne die
// vielen kleinen Gartenbeläge und ohne eine zweite 3D-Kamera. Beim Laden
// nur die räumliche Zuordnung vorbereiten. Pfade entstehen lokal bei Bedarf.
function ortsplan({ ways, buildings }) {
  const raster = new Map()
  const feld = (x) => Math.floor(x / 128)
  let reihe = 0
  function eintragen(typ, rings) {
    if (!farben[typ]) return
    let x0 = Infinity,
      z0 = Infinity,
      x1 = -Infinity,
      z1 = -Infinity
    for (const ring of rings) {
      for (let i = 0; i < ring.length; i += 2) {
        x0 = Math.min(x0, ring[i])
        x1 = Math.max(x1, ring[i])
        z0 = Math.min(z0, ring[i + 1])
        z1 = Math.max(z1, ring[i + 1])
      }
    }
    const ort = { typ, rings, x0, x1, z0, z1, reihe: reihe++, pfad: null }
    for (let i = feld(x0); i <= feld(x1); i++) {
      for (let j = feld(z0); j <= feld(z1); j++) {
        const id = i * 512 + j
        if (!raster.has(id)) raster.set(id, [])
        raster.get(id).push(ort)
      }
    }
  }
  for (const q of ways.layers ?? ways.areas) eintragen(q.type, q.rings)
  for (const gleis of ways.tracks) eintragen('track', [gleis])
  for (const haus of buildings) eintragen('house', haus.rings)

  function pfad(q) {
    const p = new Path2D()
    for (const r of q.rings) {
      p.moveTo(r[0], r[1])
      for (let i = 2; i < r.length; i += 2) p.lineTo(r[i], r[i + 1])
      if (q.typ !== 'track') p.closePath()
    }
    return p
  }
  return (c, x, z, r) => {
    const auswahl = new Set()
    for (let i = feld(x - r); i <= feld(x + r); i++) {
      for (let j = feld(z - r); j <= feld(z + r); j++) {
        const liste = raster.get(i * 512 + j)
        if (!liste) continue
        for (const q of liste) {
          if (q.x1 < x - r || q.x0 > x + r || q.z1 < z - r || q.z0 > z + r) continue
          auswahl.add(q)
        }
      }
    }
    const mitte = c.canvas.width / 2,
      k = mitte / r
    c.setTransform(k, 0, 0, k, mitte - x * k, mitte - z * k)
    c.fillStyle = '#213039'
    c.fillRect(x - r, z - r, 2 * r, 2 * r)
    c.lineJoin = 'round'
    for (const q of [...auswahl].sort((a, b) => a.reihe - b.reihe)) {
      q.pfad ??= pfad(q)
      c.fillStyle = farben[q.typ]
      if (q.typ !== 'track') c.fill(q.pfad, 'evenodd')
      if (q.typ === 'house' || q.typ === 'track') {
        c.lineWidth = 1.3 / k
        c.strokeStyle = q.typ === 'house' ? '#bccfce' : farben.track
        c.stroke(q.pfad)
      }
    }
  }
}

// Der Turm folgt der Eingabe mit Verzögerung. Für seine Blickrichtung
// zählt die tatsächliche Optik (lokal -Z), auch bei geneigtem Fahrzeug.
function blick(ctx) {
  const v = ctx.vehicles.current
  if (!v) return ctx.player.yaw
  const q = ctx.camera.quaternion
  const x = -2 * (q.x * q.z + q.w * q.y)
  const z = 2 * (q.x * q.x + q.y * q.y) - 1
  return x * x + z * z > 1e-6 ? Math.atan2(x, -z) : v.aim
}

function kreis(c, x, y, r) {
  c.beginPath()
  c.arc(x, y, r, 0, tau)
}
function form(punkte) {
  const pfad = new Path2D()
  pfad.moveTo(punkte[0], punkte[1])
  for (let i = 2; i < punkte.length; i += 2) pfad.lineTo(punkte[i], punkte[i + 1])
  pfad.closePath()
  return pfad
}

// Enge Gruppen (auch übereinander auf zwei Etagen) nur so weit trennen,
// bis die kleinen Zeichen zu lesen sind. Bei Deckungsgleichheit weichen
// sie seitlich zur Blicklinie aus. Die Richtung dreht damit stabil mit.
function verteilen(liste, n) {
  for (let pass = 0; pass < 4; pass++) {
    let eng = false
    for (let i = 0; i < n; i++) {
      const a = liste[i]
      for (let j = 0; j < i; j++) {
        const b = liste[j],
          platz = a.r + b.r
        let dx = a.x - b.x,
          dy = a.y - b.y
        const d2 = dx * dx + dy * dy
        if (d2 >= platz * platz) continue
        eng = true
        if (d2 < 1e-6) {
          dx = -a.y
          dy = a.x
        }
        const schritt = (platz - Math.sqrt(d2)) / (2 * (Math.hypot(dx, dy) || 1))
        a.x += dx * schritt
        a.y += dy * schritt
        b.x -= dx * schritt
        b.y -= dy * schritt
      }
    }
    if (!eng) return
    for (let i = 0; i < n; i++) {
      const a = liste[i]
      const dx = a.x - a.x0,
        dy = a.y - a.y0
      const d = Math.hypot(dx, dy)
      if (d > 12) {
        a.x = a.x0 + (dx * 12) / d
        a.y = a.y0 + (dy * 12) / d
      }
      const abstand = Math.hypot(a.x, a.y)
      const f = Math.max(16, Math.min(75, abstand)) / abstand
      a.x *= f
      a.y *= f
    }
  }
}

export function minikarte(ctx, canvas) {
  const c = canvas.getContext('2d')
  const karte = canvas.ownerDocument.createElement('canvas')
  const papier = karte.getContext('2d', { alpha: false })
  let zeichnePlan = ortsplan(ctx.model)
  let breite = 0,
    mx,
    mz,
    massstab
  const groesse = () => {
    breite = canvas.clientWidth
  }
  const beobachter = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(groesse) : null
  beobachter?.observe(canvas)

  const pfeil = form([0, -10, 8, 8, 0, 5, -8, 8])
  const oben = form([0, -6, 5.8, 4.8, -5.8, 4.8])
  const unten = form([0, 6, 5.8, -4.8, -5.8, -4.8])
  const wagen = form([0, -7.5, 7.5, 0, 0, 7.5, -7.5, 0])
  const posten = form([-6, -6, 6, -6, 6, 6, -6, 6])
  // Ziel einer Story kann gleichzeitig ein Gegner oder Helikopter sein.
  const auftrag = form([0, -12, 12, 0, 0, 12, -12, 0])
  const punkt = new Path2D()
  punkt.arc(0, 0, 4.8, 0, tau)
  const rotor = new Path2D()
  for (const s of [-1, 1]) {
    rotor.moveTo(-7, s * 7)
    rotor.lineTo(7, -s * 7)
  }
  const rand = form([0, -6, 8, 4, 0, 1, -8, 4])
  const kontakte = []

  function zeichen(pfad, x, y, farbe, winkel = 0) {
    c.save()
    c.translate(x, y)
    if (winkel) c.rotate(winkel)
    c.strokeStyle = dunkel
    c.lineWidth = 3.8
    c.stroke(pfad)
    c.fillStyle = farbe
    if (pfad === rotor || pfad === auftrag) {
      c.lineWidth = 2.5
      c.strokeStyle = farbe
      c.stroke(pfad)
    } else c.fill(pfad)
    if (pfad === rotor) {
      kreis(c, 0, 0, 4)
      c.fill()
    }
    c.restore()
  }
  function ring(yaw, radius) {
    c.lineWidth = 1.3
    c.strokeStyle = '#83dace97'
    kreis(c, 0, 0, 98)
    c.stroke()
    c.save()
    c.rotate(-yaw)
    c.strokeStyle = '#e8fffa9e'
    c.beginPath()
    for (let j = 0; j < 24; j++) {
      c.moveTo(0, j % 6 ? -92 : -88)
      c.lineTo(0, -95)
      c.rotate(tau / 24)
    }
    c.stroke()
    c.restore()
    const nx = -88 * Math.sin(yaw),
      ny = -88 * Math.cos(yaw)
    c.fillStyle = dunkel
    kreis(c, nx, ny, 9.5)
    c.fill()
    const y = ny > 0 && Math.abs(nx) < 39 ? -85 : 85
    c.fillRect(-26, y - 9, 52, 18)
    c.textAlign = 'center'
    c.textBaseline = 'middle'
    c.font = '19px Block, sans-serif'
    c.fillStyle = mint
    c.fillText('N', nx, ny + 1)
    c.fillStyle = '#ebf9f9'
    c.fillText(radius + ' m', 0, y + 1)
  }
  function zeichnen(radius) {
    if (!zeichnePlan) return
    if (!beobachter || !breite) groesse()
    if (!breite) return
    const seite = Math.min(480, Math.max(200, Math.round(breite * Math.min(2, devicePixelRatio))))
    const p = ctx.player,
      yaw = blick(ctx)
    const k = 75 / radius,
      cos = Math.cos(yaw),
      sin = Math.sin(yaw)
    if (canvas.width !== seite || canvas.height !== seite) {
      canvas.width = canvas.height = seite
      massstab = 0
    }
    // 120 Einheiten Halbkante für einen 90er-Kreis. Eine Kameradrehung
    // und bis zu 0,36 Radien Bewegung benötigen keinen neuen Kartendruck.
    if (massstab !== k || Math.max(Math.abs(p.x - mx), Math.abs(p.z - mz)) * k > 27) {
      if (massstab !== k) karte.width = karte.height = Math.ceil(seite * 1.2)
      mx = p.x
      mz = p.z
      massstab = k
      zeichnePlan(papier, mx, mz, 120 / k)
    }
    c.setTransform(seite / 200, 0, 0, seite / 200, seite / 2, seite / 2)
    c.clearRect(-100, -100, 200, 200)
    c.lineJoin = c.lineCap = 'round'
    kreis(c, 0, 0, 94)
    c.strokeStyle = dunkel
    c.lineWidth = 10
    c.stroke()
    c.save()
    kreis(c, 0, 0, 90)
    c.clip()
    c.rotate(-yaw)
    c.globalAlpha = 0.9
    c.drawImage(karte, (mx - p.x) * k - 120, (mz - p.z) * k - 120, 240, 240)
    c.restore()
    c.fillStyle = '#74f3e41c'
    c.beginPath()
    c.moveTo(0, 0)
    c.arc(0, 0, 75, -2.19, -0.95)
    c.fill()
    kreis(c, 0, 0, 75)
    c.lineWidth = 1
    c.strokeStyle = '#c5f7f65c'
    c.stroke()
    ring(yaw, radius)

    let n = 0
    function marke(q, pfad, farbe) {
      const dx = q.x - p.x,
        dz = q.z - p.z,
        d2 = dx * dx + dz * dz
      const x = dx * cos + dz * sin,
        y = dz * cos - dx * sin
      if (pfad === auftrag) {
        // Am besetzten Ziel können mehrere rote Zeichen die Raute verdecken.
        // Dann bleibt die Zielrichtung am Kompass ablesbar.
        let gruppe = 0
        for (let i = 0; i < n && gruppe < 2; i++) {
          const a = kontakte[i]
          if ((a.x - x * k) ** 2 + (a.y - y * k) ** 2 < 14 ** 2) gruppe++
        }
        if (d2 > radius * radius || (gruppe >= 2 && d2 > 4 && d2 * k * k < 52 ** 2)) {
          const winkel = Math.atan2(x, -y)
          zeichen(rand, 72 * Math.sin(winkel), -72 * Math.cos(winkel), gelb, winkel)
        }
      }
      if (d2 > radius * radius) return
      if (pfad === auftrag || pfad === posten) {
        zeichen(pfad, x * k, y * k, farbe)
        return
      }
      const a = (kontakte[n++] ??= {})
      a.pfad = pfad
      a.farbe = farbe
      a.r = pfad === rotor || pfad === wagen ? 8 : 6
      a.ankerX = x * k
      a.ankerY = y * k
      // Platz für den eigenen Richtungspfeil in der Mitte freihalten.
      const f = Math.max(k, 16 / Math.sqrt(d2 || 1))
      a.x = a.x0 = x * f
      a.y = a.y0 = d2 ? y * f : -16
    }
    const ziel = ctx.missions.objective()
    for (const q of ctx.infantry.posts) if (q.captured && q !== ziel) marke(q, posten, '#65e79d')
    for (const u of ctx.infantry.units) {
      if (!hostile(u) || u.ko) continue
      const y = u.y - p.y
      marke(u, y > 2 ? oben : y < -2 ? unten : punkt, '#ff5d51')
    }
    for (const v of ctx.vehicles.list) {
      if (v !== ctx.vehicles.current && v.hostile && hostile(v)) {
        marke(v, fuhrpark[v.kind]?.air ? rotor : wagen, '#ff9c41')
      }
    }
    verteilen(kontakte, n)
    if (ziel) marke(ziel, auftrag, gelb)
    for (let i = 0; i < n; i++) {
      const a = kontakte[i]
      if ((a.x - a.ankerX) ** 2 + (a.y - a.ankerY) ** 2 < 7 ** 2) continue
      c.beginPath()
      c.moveTo(a.ankerX, a.ankerY)
      c.lineTo(a.x, a.y)
      c.strokeStyle = dunkel
      c.lineWidth = 3
      c.stroke()
      c.strokeStyle = a.farbe
      c.lineWidth = 1.5
      c.stroke()
    }
    for (let i = 0; i < n; i++) {
      const a = kontakte[i]
      zeichen(a.pfad, a.x, a.y, a.farbe)
    }
    zeichen(pfeil, 0, 0, '#fff')
  }

  function dispose() {
    beobachter?.disconnect()
    zeichnePlan = null
    karte.width = karte.height = 0
  }
  return { zeichnen, dispose }
}
