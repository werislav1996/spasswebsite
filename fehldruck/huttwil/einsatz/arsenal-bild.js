import { stellung142, welt142 } from '../../anzeige142.js'
import { welt138 } from '../../anzeige138.js'
import { flammenspur } from '../../flammenspur.js'
import { focusLeft } from '../../fokus.js'
import { flugmodelle136 } from '../../arms-flug136.js'
import { auftraege53, wahl53 } from '../../flug53.js'
import { peilziel142 } from '../../spezial136.js'
import { dauer142 } from '../../feld142.js'
import { akku142 } from '../../drohnendienst142.js'
import { zuender138, zusatzText138, leistung138 } from '../../technik138.js'
import { koepfe } from '../../umwelt53.js'
import { hitze } from '../../fernoptik.js'
import { clamp, len, vec } from '../../space.js'
import { zoom, weaponSpec } from '../../weapons.js'
import { einsatzweite, praezision } from './arsenal-lager.js'

const T = globalThis.THREE
const farbe = '#93ffe0',
  gelb = '#ffc96d'
const funk = { wache: 'Wache', folge: 'Folgen', heim: 'Rückruf', hand: 'Manuell' }
const modul = { emp: 'EMP', explosive: 'Spreng', normal: 'MG' }
export function hinweis(s) {
  const w = s.w,
    g = w.slots[w.slot],
    d = s.boden138,
    t = s.turm142,
    f = s.drohne136,
    a = s.anflug142
  const mark = peilziel142(s)
  const link = mark ? ' · T ' + (mark.system === g.id ? 'lösen' : 'übernehmen') : ''
  if (s.monitor138) return 'B oder F zurück · T nächste Kamera'
  if (f)
    return f.heim
      ? 'Rückflug · F abbrechen'
      : (f.spion ? 'Feuer markieren' : 'Feuer zünden') +
          ' · B Ziel · T Kreisen · ' +
          (f.spion ? 'R Rückruf' : 'F zurück')
  if (d?.dienst === 'hand') return 'B Sicht · T Wache · R Rückruf · F zurück'
  if (t?.fern) return 'Feuer · Zielen für Zoom · T Sektor · F zurück'
  if (a?.live)
    return (
      (a.art53 === 'ac' ? 'Feuer · Zoom · ' : a.art53 === 'predator' ? 'Blick lenkt · ' : '') + 'F zurück'
    )
  if (s.kamera136 != null) return 'Flugkamera · B oder F zurück'
  switch (g.id) {
    case 'hornisse':
      return (w.spion136 ? 'Aufklärung' : 'Angriff') + ' · B wechseln · Feuer fliegen'
    case 'murmeltier':
      return d
        ? funk[d.dienst] +
            ' · T ' +
            { wache: 'Folgen', folge: 'Manuell', heim: 'Manuell' }[d.dienst] +
            ' · R Rückruf'
        : g.geraet142
          ? 'T Wartung · Feuer aussetzen'
          : 'Feuer · Bodendrohne aussetzen'
    case 'steinwaechter':
      return !t ? 'T Stativ aufstellen' : (t.hp ? 'B Turmkamera' : 'Ausgefallen') + ' · T bei Stativ abbauen'
    case 'tvrocket':
      return s.projectiles.some((q) => q.item === 'tvrocket' && !q.frei)
        ? 'Blick lenkt · F Kamera lösen'
        : 'Feuer · TV-Rakete starten'
    case 'javelin':
      return s.projectiles.some((q) => q.item === 'javelin')
        ? 'B Flugkamera'
        : (w.flach136 ? 'Direkt' : 'Hoch') + ' · B wechseln · Ziel halten' + link
    case 'billard':
      return (w.direkt136 ? 'Aufschlag' : 'Ein Abpraller') + ' · B wechseln · Zielen für Flugbahn'
    case 'mortar':
      return (
        (w.hoch120 ? 'Hoch' : 'Flach') +
        ' · B Bogen' +
        link +
        (mark ? '' : ' · T Doppelschlag ' + (g.paar53 ? 'an' : 'aus'))
      )
    case 'alpenblick':
      return a
        ? auftraege53[a.art53].name + ' · ' + Math.ceil(a.dauer - s.t + a.start) + ' s · B Livebild'
        : auftraege53[wahl53(s)].name + ' · B wechseln · Feuer halten'
    case 'intervention':
      return w.null136
        ? 'Visier ' + w.null136 + ' m · B automatisch'
        : 'Visier automatisch · B Entfernung halten · M Zoom'
    case 'chronos':
      return focusLeft(s) > 0 ? 'Feuer halten · bis zu fünf Ziele markieren' : 'B Zeitlupe und Markierungen'
    case 'quad':
      return 'B Zielsuchlauf · ' + (g.seek ? 'aktiv' : 'aus')
    case 'gotthard':
      return g.pause138 > s.t ? 'Spule kühlt ab' : 'Feuer halten zum Aufladen · loslassen für Impuls'
    case 'luchs':
      return (
        koepfe[w.bolzen138 || 0] + ' · T Kopf' + (s.linse138 && w.bolzen138 === 1 ? ' · B Kamerabild' : '')
      )
    case 'sticky':
      return zuender138(s) + ' · T Zünder · B zünden · ' + s.haft120.length + ' / 6'
    case 'mg42':
    case 'm2':
    case 'pkm':
      return zusatzText138(s, g) ? 'T Lauf wechseln' : ''
    case 'corner':
      return 'B Richtung · ' + ['gerade', 'links', 'rechts'][w.winkel120 || 0] + ' · Zielen für Kamera'
    case 'tomahawk':
      return 'B werfen oder halten für Parade'
    case 'harpoon':
      return (
        (w.koppel138 ? 'Kopplung' : 'Einzeln') +
        ' · T wechseln' +
        (g.selected === 'reel' ? ' · B einholen' : '')
      )
  }
  return ''
}
export function fernstatus(s) {
  const d = s.boden138,
    a = s.anflug142,
    f = s.drohne136
  if (f)
    return (
      'Hornisse · ' +
      (f.heim ? 'Rückflug' : f.kreisen142 ? 'Kreisflug' : f.spion ? 'Aufklärung' : 'Angriff') +
      ' · ' +
      Math.ceil(f.limit - f.zeit) +
      ' s'
    )
  if (d?.dienst === 'hand')
    return 'Murmeltier · ' + modul[d.load] + ' ' + d.vorrat + ' · ' + Math.ceil(akku142(d)) + ' s'
  if (s.turm142?.fern) return 'Steinwächter · ' + s.turm142.hp + ' LP'
  if (a?.live) return 'Alpenblick · ' + auftraege53[a.art53].name
  if (s.monitor138) return 'Luchs · Kamerabolzen'
  if (s.kamera136 != null) return 'Javelin'
  return 'TV-Rakete'
}

// Die Kampagnenmodelle schreiben in drei wiederverwendbare Instanzpuffer.
// Es gibt nur eine Position für das Stativ, die Munition und die Funkoptik.
function puffer(scene, ctx) {
  const obj = new T.Object3D(),
    farbe = new T.Color(),
    box = new T.BoxGeometry(),
    kugel = new T.IcosahedronGeometry(0.5, 1)
  function gruppe(shape, glanz = false) {
    const material = glanz ? new T.MeshBasicMaterial() : new T.MeshLambertMaterial()
    const mesh = new T.InstancedMesh(shape, material, 256)
    mesh.count = 0
    mesh.frustumCulled = false
    mesh.name = 'Arsenal · Einsatzgerät'
    scene.add(mesh)
    return mesh
  }
  const bits = gruppe(box),
    glows = gruppe(kugel, true),
    blob = gruppe(kugel),
    liste = [bits, glows, blob]
  function put(mesh, x, y, z, b, h, d, color, rx = 0, ry = 0, rz = 0) {
    if (mesh.count >= 256) return
    obj.position.set(x, y, z)
    obj.scale.set(b, h, d)
    obj.rotation.set(rx, ry, rz, 'YXZ')
    obj.updateMatrix()
    mesh.setMatrixAt(mesh.count, obj.matrix)
    mesh.setColorAt(mesh.count++, farbe.setHex(color))
  }
  function line(a, b, width, color) {
    const r = len(a, b)
    if (r < 0.0001) return
    put(
      bits,
      (a.x + b.x) / 2,
      (a.y + b.y) / 2,
      (a.z + b.z) / 2,
      width,
      width,
      r,
      color,
      Math.asin(clamp((b.y - a.y) / r, -1, 1)),
      Math.atan2(a.x - b.x, a.z - b.z),
    )
  }
  const api = { put, bits, glows, blob, line, austritt: (a) => a.origin }
  const turm = stellung142(scene),
    beil = flugmodelle136(scene)
  return function update(s) {
    for (const mesh of liste) mesh.count = 0
    api.geschuetz = turm(s)
    welt138(s, api)
    welt142(s, api)
    if (!ctx.feldEffekt)
      for (const q of s.fireZones ?? [])
        if (q.kind === 'fire') {
          const h = 0.3 + 0.16 * Math.sin(16 * s.t + q.x)
          put(glows, q.x, q.y + h * 0.42, q.z, 0.6, h, 0.6, 0xff6028)
        }
    beil.update(s, line, api.austritt, (b) => put(glows, b.x, b.y + 0.12, b.z, 0.08, 0.08, 0.08, 0xffa953))
    for (const q of s.projectiles) {
      if (q.flight === 2) {
        for (const r of q.rays) {
          const ende = new T.Vector3().copy(r).addScaledVector(r.direction, -0.23)
          line(r, ende, 0.012, q.load === 'tracer' ? 0xff7032 : 0xeecb81)
        }
        continue
      }
      if (q.serial === s.kamera136 || (q.item === 'tvrocket' && !q.frei)) continue
      const l = Math.hypot(q.vx, q.vy, q.vz) || 1
      if (q.item === 'grenade') put(glows, q.x, q.y, q.z, 0.12, 0.14, 0.12, 0x766f3b)
      const gross = ['tvrocket', 'javelin', 'rocket', 'quad'].includes(q.item)
      const k = (gross ? 0.92 : 0.22) / l
      line(q, { x: q.x - q.vx * k, y: q.y - q.vy * k, z: q.z - q.vz * k }, gross ? 0.15 : 0.035, 0x55594f)
      if (gross) put(glows, q.x - q.vx * k, q.y - q.vy * k, q.z - q.vz * k, 0.21, 0.21, 0.21, 0xffb549)
    }
    for (const mesh of liste) {
      mesh.visible = !!mesh.count
      if (mesh.count) mesh.instanceMatrix.needsUpdate = mesh.instanceColor.needsUpdate = true
    }
  }
}

export function createArsenalView(ctx, s) {
  let zeichnen, flammen
  function update() {
    if (!ctx.scene) return
    if (s.fireWaves?.length) flammen ??= flammenspur(ctx.scene)
    flammen?.update(s, ctx.options ?? {}, null, 1)
    if (
      !zeichnen &&
      !s.boden138 &&
      !s.turm142 &&
      !s.beil136 &&
      !s.anflug142 &&
      !s.strahl142 &&
      !s.lichtbogen142 &&
      !s.linse138 &&
      !s.sensoren53?.length &&
      !s.film53?.length &&
      !s.fireZones?.length &&
      !s.draht53?.length &&
      !s.stege53?.length &&
      !s.schaum142?.length &&
      !s.schild138 &&
      !s.w.seil136 &&
      !s.haft120.length &&
      s.w.laser142 == null &&
      !s.projectiles.length
    )
      return
    zeichnen ??= puffer(ctx.scene, ctx)
    zeichnen(s)
  }
  const pos = new T.Vector3()
  let messung
  function leseEntfernung(g) {
    if (!messung || messung.id !== g.id || s.t >= messung.bis) {
      const p = s.p,
        von = new T.Vector3(p.x, p.y + p.eye, p.z)
      const dir = new T.Vector3().copy(vec(p.yaw, p.pitch))
      const hit = ctx.ordnance(von, dir, einsatzweite(g.id, weaponSpec(s.w, g).range))
      messung = { id: g.id, bis: s.t + 0.14, text: hit ? Math.round(hit.distance) + ' m' : '—' }
    }
    return messung.text
  }
  function drawHud(c, w, h, preview, cam) {
    const a = s.w,
      g = a.slots[a.slot],
      x = w / 2,
      y = h / 2,
      d = s.boden138,
      t = s.turm142,
      f = s.drohne136
    const project = (p, dy = 0) => {
      pos.copy(p)
      pos.y += dy
      pos.project(ctx.camera)
      return pos.z < 1 && pos.z > -1 ? { x: x * (1 + pos.x), y: y * (1 - pos.y) } : null
    }
    c.save()
    c.lineWidth = 1.5
    c.textAlign = 'center'
    c.font = 'bold ' + (h < 470 ? 11 : 13) + 'px monospace'
    c.shadowColor = '#06141c'
    c.shadowBlur = 3
    c.strokeStyle = c.fillStyle = farbe
    const base = y - Math.min(83, h * 0.155)
    function label(text, progress, color = farbe) {
      c.fillStyle = color
      c.fillText(text, x, base, Math.min(320, w * 0.54))
      if (progress == null) return
      c.fillStyle = '#071517cf'
      c.fillRect(x - 46, base + 5, 92, 6)
      c.fillStyle = color
      c.fillRect(x - 45, base + 6, 90 * clamp(progress), 4)
    }
    function box(p, color = farbe, r = 12) {
      if (!p) return
      c.strokeStyle = color
      c.beginPath()
      for (const i of [-1, 1])
        for (const j of [-1, 1]) {
          c.moveTo(p.x + r * i * 0.45, p.y + r * j)
          c.lineTo(p.x + r * i, p.y + r * j)
          c.lineTo(p.x + r * i, p.y + r * j * 0.45)
        }
      c.stroke()
    }
    if (!cam && praezision(g.id) && !a.reload && a.aim > 0.94 && zoom(a) > 1.72) {
      // Das Absehen selbst gehört zum Originalmodell der Optik.
      const r = Math.min(w, h),
        px = x + r * 0.185,
        py = y + r * 0.173
      const abstand = leseEntfernung(g)
      c.fillStyle = '#06141ca8'
      c.fillRect(px - 38, py - 14, 76, 39)
      c.fillStyle = farbe
      c.fillText(abstand, px, py, 70)
      c.fillStyle = g.id === 'intervention' && a.null136 ? gelb : '#e4e9d6'
      c.fillText('×' + zoom(a).toFixed(1), px, py + 17, 70)
    }
    if (s.blind > ctx.time) {
      c.fillStyle =
        'rgba(255,252,222,' + Math.min(ctx.options?.flash ? 0.23 : 0.92, (s.blind - ctx.time) * 0.74) + ')'
      c.fillRect(0, 0, w, h)
    }
    if (s.gas > ctx.time) {
      c.fillStyle = 'rgba(143,161,92,.26)'
      c.fillRect(0, 0, w, h)
    }
    if (cam) {
      const r = Math.min(w, h) * 0.34
      box({ x, y }, farbe, r)
      c.fillStyle = '#081a231e'
      for (let u = 0; u < h; u += 4) c.fillRect(0, u, w, 1)
      for (let i = -6; i <= 6; i++) c.fillRect(x + r * 0.75, y + r * i * 0.096, i % 3 ? 6 : 13, 1)
      const q = f || (d?.dienst === 'hand' && d) || (t?.fern && t)
      if (q) {
        const alt = f ? Math.round(f.y - ctx.height(f.x, f.z)) + ' m  /  ' : ''
        const dist = q.start ? Math.round(len(q, q.start)) + ' m' : 'MG'
        const info =
          d === q ? ['Tag', 'Nacht', 'Wärme'][d.modus] + '  ·  ' + modul[d.load] + ' ' + d.vorrat : alt + dist
        label(info, q === t ? hitze(t, s.t) : q === d ? akku142(d) / d.limit : (f.limit - f.zeit) / f.limit)
      } else if (s.anflug142?.live) {
        const v = s.anflug142
        label(
          auftraege53[v.art53].name + (v.art53 === 'ac' ? ' · ' + v.rest53 : ''),
          1 - (s.t - v.start) / v.dauer,
        )
      } else if (cam.art === 'bolzen') label('LIVE  ·  ' + Math.ceil(s.linse138.bis - s.t) + ' s')
      else if (cam.art !== 'ecke') label(Math.round(len(cam, s.p)) + ' m')
    } else if (a.ladung138 != null) {
      label('SPULE', leistung138(g, a, s.t))
    } else if (a.laser142 != null) {
      const progress = (s.t - a.laser142) / dauer142(g)
      label(progress >= 1 ? 'ERFASST · LOSLASSEN' : 'ZIEL HALTEN', progress, progress >= 1 ? farbe : gelb)
    } else if (a.sucher136 || a.lockOn) {
      const q = a.sucher136 || a.lockOn,
        r = q.fortschritt ?? q.elapsed / 0.6
      box(project(q.p), r >= 1 ? farbe : gelb, 30 - 14 * r)
      label(r < 1 ? 'ERFASSEN' : q.stabil === 1 ? 'STABIL' : 'ERFASST', r >= 1 && q.wagen ? q.stabil : r)
    }
    const mark = peilziel142(s)
    if (mark) box(project(mark.p), gelb)
    if (g.id === 'sticky')
      s.haft120.forEach((q, i) => {
        const p = project(q.p)
        if (!p) return
        box(p, i + 1 === a.wahl138 ? gelb : farbe, 9)
        c.fillText(String(i + 1), p.x, p.y + 4)
      })
    if (t && !t.fern) box(project(t, 1.15), farbe, 8)
    if (d && d.dienst !== 'hand') box(project(d, 0.52), farbe, 7)
    for (const q of a.marken136 ?? []) if (s.enemies[q.id]) box(project(s.enemies[q.id], 1.3), gelb)
    const path = preview()
    if (path) {
      const p = project(path.at(-1))
      label(
        (g.id === 'mortar' ? (a.hoch120 ? 'HOCH' : 'FLACH') : a.direkt136 ? 'DIREKT' : 'ABPRALLER') +
          ' · ' +
          Math.round(len(path[0], path.at(-1))) +
          ' m',
      )
      c.strokeStyle = farbe
      c.setLineDash([4, 5])
      c.beginPath()
      let verbunden = false
      for (const u of path) {
        const z = project(u)
        if (z) {
          if (verbunden) c.lineTo(z.x, z.y)
          else c.moveTo(z.x, z.y)
        }
        verbunden = !!z
      }
      c.stroke()
      c.setLineDash([])
      for (const u of path) if (u.bounce) box(project(u), gelb, 7)
      box(p, farbe, 10)
    }
    c.restore()
  }
  return { update, drawHud }
}
