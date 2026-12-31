// Die Waffensysteme benutzen weiter die FEHLDRUCK-Zustände. Nur die
// Raumabfragen und die Treffer werden an die Huttwiler Welt weitergereicht.
import { add, angle, clamp, dist, face, len, vec } from '../../space.js'
import { flugDrohne, startDrohne, steuern136, erfassen136 } from '../../spezial136.js'
import { sensor, lenke, rakete } from '../../spezial120.js'
import { andocken138, spur138, heimweg138 } from '../../bodendrohne138.js'
import {
  akku142,
  folgen142,
  fussweg142,
  geraet142,
  modus142,
  start142 as koppeln,
  wachen142,
} from '../../drohnendienst142.js'
import { raupe138 } from '../../arsenal138.js'
import { feuerlinie, schusswaerme } from '../../fernoptik.js'
import { feldschritt142, ort, hoch, start142 } from '../../feld142.js'
import { auswertung53 } from '../../umwelt53.js'
import { befehl as funkbefehl } from '../../funk53.js'
import { auftraege53, wahl53 } from '../../flug53.js'
import { setRounds } from '../../munition.js'
import { createArsenalView } from './arsenal-bild.js'
import { weaponSpec } from '../../weapons.js'
import { einsatzweite } from './arsenal-lager.js'
import { gestuetzt } from './arsenal-flug.js'

const punkt = (p) => new THREE.Vector3(p.x, p.y, p.z)
const umgebung = { left: -4000, right: 4000, low: -1200, high: 3000, back: -3000, front: 3000 }
const auftraege = Object.keys(auftraege53)
const bodenart = { Steinbock: 'tank', BTR80: 'apc', Humvee: 'truck' }
const fernwaffen = new Set([
  'hornisse',
  'murmeltier',
  'javelin',
  'steinwaechter',
  'alpenblick',
  'tvrocket',
  'mortar',
  'corner',
  'xm25',
  'quad',
  'intervention',
  'harpoon',
  'pkm',
  'mg42',
  'm2',
  'luchs',
  'sticky',
  'gotthard',
])
export function feldsysteme(ctx, s, audio, kontakt) {
  const hand = () => s.w.slots[s.w.slot]
  const remote = () =>
    !!(
      s.drohne136 ||
      s.boden138?.dienst === 'hand' ||
      s.turm142?.fern ||
      s.anflug142?.live ||
      s.kamera136 != null ||
      s.monitor138 ||
      rakete(s)
    )
  const bild = createArsenalView(ctx, s)
  const flug = gestuetzt(ctx, s, kontakt, emit)
  let dx = 0,
    dy = 0,
    befehl = {},
    id = 0
  s.stats = { shots: 0 }
  s.clouds = []
  s.flags = {}
  // space.wall prüft dieselben Sichtstrahlen für die Erfassung, den
  // Rückflug und die Bordoptiken. Eine ungefähre Box pro Haus reicht nicht.
  const welt = { ...umgebung, mat: 'stone', strahl: (p, v, r) => ctx.trace(punkt(p), punkt(v), r) }
  const verkehr = {
    ...umgebung,
    mat: 'metal',
    strahl(p, v, r) {
      const hit = ctx.vehicles?.raycast?.(punkt(p), punkt(v), r)
      this.fahrzeug = hit?.target.id
      return hit?.distance ?? r
    },
  }
  s.schwer142.boxen.push(welt, verkehr)
  s.schwer142.eigenerBoden = true
  s.schwer142.abwurf = (p) =>
    !p.wagen &&
    ctx.floor.valid(p.x, p.z) &&
    Math.abs(ctx.floor.stand(p) - p.y) < 0.23 &&
    !ctx.vehicles?.contains?.(p.x, p.z, 0.55)

  function prepare() {
    const g = hand()
    s.flags =
      fernwaffen.has(g.id) ||
      g.id === 'metalstorm' ||
      s.turm142 ||
      s.boden138 ||
      s.anflug142 ||
      s.peil142 ||
      s.merk53 ||
      s.linse138 ||
      s.sensoren53?.length ||
      s.haft120.length ||
      s.band138 ||
      s.haken138 ||
      s.projectiles.length
        ? {}
        : undefined
    if (!s.flags) return
    // IDs bleiben bei Verstärkungen und beim Aufräumen alter Einheiten stabil.
    s.enemies = (ctx.infantry?.units || []).slice()
    for (const u of s.enemies) if (typeof u.id === 'string') s.enemies[u.id] = u
    s.schwer142.wagen = (ctx.vehicles?.list || [])
      .filter((v) => v.hostile && v.hp > 0)
      .map((v) => ({
        ...ort(v),
        kind: bodenart[v.kind] || 'heli',
        id: v.id,
        box: true,
        hp: v.hp,
        empBis: v.stunnedUntil > ctx.time ? s.t + 1 : 0,
      }))
    s.clouds = s.clouds.filter((q) => q.until > s.t)
  }
  function emit(e) {
    if (e.type === 'hint') ctx.toast(e.text.replace(/\bT\b/g, 'X').replace(/Martin folgen/g, 'Folgen'))
    if (e.type === 'trace') ctx.fx(punkt(e.start), punkt(e.end), 'rifle', true)
    if (e.type === 'mechanic') audio.ton(e)
    if (e.type === 'raupenschuss') audio.ton({ type: 'shot', id: e.id, serial: ++id })
    if (e.type === 'impact') ctx.fx(punkt(e.pos), punkt(e.pos), 'hit', true, 0.18)
  }
  function aimHit(_, from, dir, r) {
    const hit = ctx.ordnance(punkt(from), punkt(dir), r)
    const victim = hit?.system === ctx.infantry && hit?.target
    const body = hit && !victim ? { mat: hit.target ? 'metal' : 'stone', fahrzeug: hit.target?.id } : null
    return { d: hit?.distance ?? r, at: hit?.point ?? add(from, dir, r), body, victim, hit }
  }
  function contactHit(_, hit, a, send, still, v) {
    kontakt(a, punkt(hit.at), punkt(v), hit.hit, true)
  }
  const api = {
    aimHit,
    contactHit,
    notice() {
      ctx.dirty()
    },
  }
  function look(x, y) {
    dx += x * 0.0026
    dy -= y * 0.0026
  }
  function end() {
    if (s.boden138?.dienst === 'hand') modus142(s.boden138, 'wache', emit)
    if (s.turm142) s.turm142.fern = false
    if (s.anflug142) s.anflug142.live = s.anflug142.feuer53 = false
    const tv = rakete(s)
    if (tv) tv.frei = true
    delete s.kamera136
    delete s.drohne136
    delete s.monitor138
    befehl = {}
    dx = dy = 0
    s.w.ready = Math.max(s.w.ready, s.t + 0.24)
  }
  function command(code) {
    if (!remote()) return false
    if (code === 'KeyF' || code === 'KeyE') {
      end()
      return true
    }
    if (code === 'KeyB') befehl.alt = true
    if (code === 'KeyX') befehl.under = true
    if (code === 'KeyR') befehl.reload = true
    return !['Escape', 'KeyM', 'Tab', 'KeyJ', 'KeyU', 'KeyT'].includes(code)
  }
  // Bodenhöhe und Ebenen stammen aus dem begehbaren Modell. Beim Aufstellen
  // auch den kurzen Weg vom Spieler bis zum Gerät auf Hindernisse prüfen.
  function move(d, x, z) {
    if (ctx.vehicles?.contains?.(x, z, 0.24)) return false
    if (d.dachY !== undefined) {
      if (!ctx.netz.stand(x, z) || Math.abs(ctx.netz.flaeche(x, z).y - d.dachY) > 0.28) return false
      d.dachY = ctx.netz.flaeche(x, z).y
    } else if (!ctx.floor.valid(x, z, d.unten, d.ebene)) return false
    const y = ctx.floor.stand({ ...d, x, z })
    if (!Number.isFinite(y) || Math.abs(y - d.y) > 0.29) return false
    Object.assign(d, { x, y, z })
    return true
  }
  function place(turm) {
    if (ctx.lift || ctx.haken?.fahrt) return null
    const p = ctx.player,
      a = { ...ort(p), dachY: p.dachY, ebene: p.ebene, unten: p.unten }
    const v = vec(p.yaw),
      n = turm ? 11 : 7
    for (let i = 0; i < n; i++) if (!move(a, a.x + v.x * 0.13, a.z + v.z * 0.13)) return null
    if (Math.abs(a.y - p.y) > 0.36 || !ctx.visible(punkt(hoch(p, 1.2)), punkt(hoch(a, turm ? 0.9 : 0.3))))
      return null
    if (turm)
      for (const k of [0, 2.094, 4.189]) {
        if (!move({ ...a }, a.x + 0.43 * Math.sin(k), a.z + 0.43 * Math.cos(k))) return null
      }
    return a
  }
  function aufbauen(g) {
    const d = s.turm142
    if (d) {
      if (len(d, s.p) > 2.1) return ctx.toast('Zum Stativ gehen')
      delete s.turm142
      delete g.stand142
    } else {
      if (!g.mag) return ctx.toast('Zuerst Gurt einsetzen')
      const a = place(true)
      if (!a) return ctx.toast('Freien, ebenen Standplatz wählen')
      s.turm142 = {
        ...a,
        yaw: s.p.yaw,
        pitch: 0,
        hp: g.beschlag === 'stand' ? 145 : 95,
        ab: s.t + 0.75,
        schuss: -1,
        fern: false,
      }
      g.stand142 = true
    }
    s.w.aufbau142 = { start: s.t, weg: !!d }
    s.w.ready = s.t + 0.75
    audio.ton({ type: 'mechanic', id: g.id, action: d ? 'unlatch' : 'lock' })
    ctx.toast(d ? 'Geschütz aufgenommen' : 'Steinwächter · Wache aktiv · B Kamera')
  }
  function start(e) {
    if (e.id === 'hornisse') {
      s.w.queuedReload = false
      startDrohne(s, { ...e, origin: hoch(ctx.player, ctx.player.eyeHeight || 1.68) }, emit)
    } else if (e.id === 'murmeltier') {
      s.w.queuedReload = false
      const a = place(false)
      if (!a) {
        setRounds(hand(), [e.load])
        ctx.toast('Zum Absetzen freien Boden suchen')
        return true
      }
      const u = raupe138(hand(), e.load)
      const d = (s.boden138 = {
        ...a,
        ...u,
        start: ort(a),
        route: [ort(a)],
        strecke: 0,
        heim: false,
        xAchse: 0,
        zAchse: 0,
        yaw: s.p.yaw,
        pitch: clamp(s.p.pitch, -0.63, 1.06),
        richtung: s.p.yaw,
        modus: 0,
        tempo: 0,
        zeit: 0,
        serial: e.serial,
        load: e.load,
        hp: u.panzer,
        treffer: -1,
        trefferzahl: 0,
        kamera: 100,
        antrieb: 100,
        bereit: false,
        schuss: -1,
      })
      koppeln(hand(), d, s.p)
      ctx.toast('Murmeltier · B Sicht · X Wache · R Rückruf')
    } else if (e.id === 'alpenblick') start142(s, e, emit)
    else return false
    return true
  }
  function fahrwerk(dt) {
    const d = s.boden138
    if (!d) return
    const g = geraet142(s)
    if (!g) {
      delete s.boden138
      return
    }
    d.zeit += dt
    if (akku142(d) <= 0 || d.hp <= 0) {
      delete g.funk142
      delete g.geraet142
      delete s.boden138
      ctx.toast(d.hp ? 'Murmeltier · Akku leer' : 'Murmeltier verloren')
      return
    }
    fussweg142(s, d)
    const speed = (d.schnell || d.heim || d.dienst === 'folge' ? 6 : 3.8) * (0.34 + (0.66 * d.antrieb) / 100)
    if (
      !d.heim &&
      (d.route.length >= 500 ||
        dist(s.p, d) > d.radius ||
        akku142(d) < (d.strecke + dist(s.p, d.start)) / 6 + 1)
    )
      modus142(d, 'heim', emit)
    const from = ort(d),
      auto = d.heim || d.dienst === 'folge'
    if (auto) {
      if (
        d.heim &&
        len(d, s.p) < 1.2 &&
        ctx.visible(punkt(hoch(d, 0.3)), punkt(hoch(s.p, 1))) &&
        andocken138(s, d, 'murmeltier', emit)
      ) {
        delete s.boden138
        ctx.dirty()
        return
      }
      let goal = heimweg138(d)
      if (d.route.length === 1 && len(d, goal) < 0.09) goal = folgen142(s, d)
      if (goal) {
        const v = vec(face(d, goal)),
          len = Math.min(dist(d, goal), dt * speed)
        if (!move(d, d.x + v.x * len, d.z + v.z * len)) modus142(d, 'wache', emit)
      }
    } else if (d.dienst === 'hand') {
      const v = add(add({ x: 0, y: 0, z: 0 }, vec(d.yaw), d.zAchse), vec(d.yaw + Math.PI / 2), d.xAchse)
      const k = (speed * dt) / Math.max(1, len(v, { x: 0, y: 0, z: 0 }))
      move(d, d.x + v.x * k, d.z + v.z * k)
      spur138(d)
    }
    d.tempo = dist(d, from) / dt
    if (d.tempo > 0.01 && auto && !d.ziel142)
      d.yaw = angle(d.yaw + clamp(angle(face(from, d) - d.yaw), -dt * 5, dt * 5))
    if (d.tempo > 0.05)
      d.richtung = angle(d.richtung + clamp(angle(face(from, d) - d.richtung), -5 * dt, 5 * dt))
    if (d.dienst === 'wache' || d.dienst === 'folge') wachen142(s, d, dt, api, hoch(d, 0.257))
    const mg = d.load === 'normal',
      spreng = d.load === 'explosive'
    if (!d.feuer || !d.vorrat || d.heim || d.zeit - d.schuss < (mg ? 0.098 : spreng ? 0.84 : 0.59)) return
    const { von, v, hit, zu } = feuerlinie(s, d, g, aimHit)
    if (zu || (spreng && (hit.d < 3.1 || len(hit.at, s.p) < 3.1))) return
    schusswaerme(d, d.zeit)
    d.schuss = d.zeit
    d.vorrat--
    if (!mg) d.feuer = false
    const a = { id: g.id, load: d.load, damage: mg ? 35 : spreng ? 92 : 0, origin: von, serial: ++s.w.serial }
    emit({ type: 'trace', start: von, end: hit.at })
    emit({ type: 'raupenschuss', id: mg ? 'mp' : spreng ? 'gl' : 'taser' })
    if (hit.hit || !mg) contactHit(s, hit, a, emit, true, v)
    ctx.dirty()
  }
  function input(i, dt) {
    const g = hand()
    Object.assign(i, befehl, {
      x: ctx.move?.x || 0,
      z: ctx.move?.y || 0,
      jump: ctx.held.has('Space'),
      crouch: ctx.held.has('ControlLeft') || ctx.held.has('KeyC') || ctx.crouch,
      dx,
      dy,
    })
    if (remote()) {
      i.sprint = ctx.held.has('ShiftLeft') || ctx.sprint
    }
    befehl = {}
    dx = dy = 0
    if (i.alt && g.id === 'intervention') {
      if (s.w.null136) delete s.w.null136
      else {
        const origin = punkt(hoch(s.p, s.p.eye))
        const dir = punkt(vec(s.p.yaw, s.p.pitch))
        const hit = ctx.ordnance(origin, dir, einsatzweite(g.id, weaponSpec(s.w, g).range))
        if (hit) s.w.null136 = Math.round(hit.distance)
      }
      ctx.toast(s.w.null136 ? 'Visier fest · ' + s.w.null136 + ' m' : 'Visier · automatische Messung')
      i.alt = false
    }
    if (i.alt && g.id === 'alpenblick' && s.anflug142 && !s.anflug142.live) {
      funkbefehl(s, g, 'funkBild', emit)
      return { inputLocked: true }
    }
    if (i.under && s.turm142?.fern) {
      funkbefehl(s, g, 'funkSektor', emit)
      return { inputLocked: true }
    }
    if (i.under && g.id === 'luchs' && s.w.bolzen138 === 1 && !s.monitor138) {
      // Die Seilfunktion hat in Huttwil ein eigenes Werkzeug und die Taste G.
      s.w.bolzen138 = 3
      ctx.toast('Luchs · Geräuschsensor · Normalbolzen')
      return { inputLocked: true }
    }
    if (i.under && g.id === 'mortar' && !s.peil142 && !remote()) {
      if (s.w.salvenziel53) delete s.w.salvenziel53
      g.paar53 = !g.paar53
      ctx.toast(g.paar53 ? 'Doppelschlag' : 'Einzelschuss')
      return { inputLocked: true }
    }
    if (i.under && g.id === 'steinwaechter' && !remote()) {
      if (s.t >= s.w.ready && !s.w.reload && !s.w.outgoing) aufbauen(g)
      return { inputLocked: true }
    }
    if (i.alt && g.id === 'alpenblick' && !s.anflug142 && !s.w.laser142) {
      s.luftwahl53 = auftraege[(auftraege.indexOf(wahl53(s)) + 1) % auftraege.length]
      ctx.toast('Alpenblick · ' + auftraege53[s.luftwahl53].name)
      return { inputLocked: true }
    }
    const fern = remote()
    i = lenke(s, i)
    if (!i.inputLocked) i = steuern136(s, i, dt, emit)
    if (fern) return { inputLocked: true }
    return i
  }
  // Für die Seilwinde bleibt die Fortbewegung der Wachen zuständig.
  // Der Impuls geht durch dieselben Wand- und Geschossgrenzen wie ein Treffer.
  function winde() {
    function anker(q) {
      if (!q || (q.id == null && !q.wagen)) return true
      const u = q.wagen ? ctx.vehicles.list.find((v) => v.id === q.wagen) : s.enemies[q.id]
      if (!u || !u.hp) return false
      Object.assign(q, hoch(u, q.wagen ? 0.79 : 1.04))
      return true
    }
    if (!anker(s.haken138)) delete s.haken138
    if (!s.band138) return
    const { a, b, bis } = s.band138
    if (s.t >= bis || !anker(a) || !anker(b) || len(a, b) > 56 || !ctx.visible(punkt(a), punkt(b))) {
      delete s.band138
      return
    }
    for (const [von, zu] of [
      [a, b],
      [b, a],
    ]) {
      const u = s.enemies[von.id],
        d = dist(von, zu)
      if (!u || Math.abs(von.y - zu.y) > 3) continue
      if (d > (zu.wand142 ? 0.37 : 1.36))
        u.impulse = { x: (zu.x - von.x) / d, z: (zu.z - von.z) / d, speed: 4.3 }
      u.stunnedUntil = Math.max(u.stunnedUntil || 0, ctx.time + 0.23)
    }
  }
  // Der nächste Gegner braucht freie Sicht und ein freies Schussfenster.
  // Eine auf das Gerät abgegebene Salve kann nicht gleichzeitig den Spieler treffen.
  function gegenwehr(d, turm) {
    if (!d?.hp || d.abwehr > s.t || ctx.phase !== 'foot') return
    d.abwehr = s.t + 0.19
    const ziel = punkt(hoch(d, turm ? 0.87 : 0.3))
    let schuetze,
      r = 27
    for (const u of s.enemies) {
      if (
        u.hp <= 0 ||
        u.stunnedUntil > ctx.time ||
        u.loading ||
        u.next > ctx.time ||
        (u.see && dist(u, s.p) < 3)
      )
        continue
      const distanz = len(u, ziel)
      if (distanz >= r || Math.abs(angle(face(u, d) - u.yaw)) > 1.18) continue
      if (!ctx.visible(punkt(hoch(u, 1.4)), ziel)) continue
      schuetze = u
      r = distanz
    }
    if (!schuetze) return
    const u = schuetze
    u.shot = ctx.time
    u.next = ctx.time + 0.76
    u.spotted = ctx.time + 3
    u.yaw = face(u, d)
    ctx.fx(punkt(hoch(u, 1.4)), ziel, 'enemy')
    ctx.fx(ziel, ziel, 'hit', true, 0.21)
    d.abwehr = s.t + (turm ? 1.32 : 0.95)
    d.hp = Math.max(0, d.hp - (u.kind === 'sniper' ? 18 : 12))
    if (!d.hp) {
      if (turm) {
        d.fern = false
        ctx.toast('Steinwächter ausgefallen · am Stativ bergen')
      } else ctx.fx(ziel, ziel, 'explosion', false, 0.52)
    } else if (!turm) {
      d.treffer = d.zeit
      if (d.trefferzahl++ % 3 === 1) {
        d.kamera = Math.max(0, d.kamera - 36)
        if (d.kamera < 34) d.modus = 0
        ctx.toast('Murmeltier · Kamera getroffen')
      } else d.antrieb = Math.max(0, d.antrieb - 21)
    }
  }
  function tick(dt) {
    if (!dt) return
    if (ctx.phase !== 'foot' && remote()) end()
    if (s.drohne136) flugDrohne(s, dt, emit, aimHit, contactHit, (_, p) => ctx.floor.inside(p.x, p.z))
    if (s.boden138) fahrwerk(dt)
    if (s.band138 || s.haken138) winde()
    if (s.boden138) gegenwehr(s.boden138, false)
    if (s.turm142) gegenwehr(s.turm142, true)
    if (s.linse138 || s.sensoren53?.length) {
      for (const u of s.enemies)
        if (u.shot > ctx.time - 0.08 || u.speed > 0.12) {
          for (const f of s.sensoren53 ?? [])
            if (len(u, f) < (u.shot > ctx.time - 0.08 ? 13 : 6) && ctx.visible(punkt(f), punkt(hoch(u, 0.9))))
              f.ton = s.t
        }
      auswertung53(s, emit)
    }
    if (
      s.turm142 ||
      s.anflug142 ||
      s.kiste53 ||
      s.aufklaerung53 ||
      s.merk53 ||
      s.strahl142 ||
      s.lichtbogen142
    )
      feldschritt142(s, dt, emit, api)
    flug.update(dt)
    if (s.kamera136 != null && !s.projectiles.some((q) => q.item === 'javelin' && q.serial === s.kamera136))
      delete s.kamera136
  }
  function currentCamera() {
    if (ctx.phase !== 'foot') return null
    const cam = sensor(s)
    if (cam?.art === 'ecke' && !ctx.visible(punkt(hoch(s.p, s.p.eye)), punkt(cam))) return null
    return cam
  }
  function display() {
    const cam = currentCamera()
    if (cam && ctx.camera) {
      ctx.camera.position.copy(cam)
      ctx.camera.rotation.set(cam.pitch, -cam.yaw, 0, 'YXZ')
      ctx.fov(cam.fov)
    }
    if (s.peil142?.id != null) {
      const unit = s.enemies[s.peil142.id]
      if (unit) unit.markUntil = s.peil142.bis
    }
    if (s.peil142 || s.aufklaerung53 || s.anflug142)
      for (const u of s.enemies)
        if (u.markUntil > s.t) u.spotted = Math.max(u.spotted || 0, ctx.time + u.markUntil - s.t)
    bild.update()
  }
  function before(dt) {
    if (hand().id === 'javelin') erfassen136(s, dt, emit)
  }
  function clear() {
    end()
    delete s.boden138
    delete s.turm142
    for (const g of s.w.slots) {
      delete g.stand142
      delete g.funk142
    }
  }
  return {
    prepare,
    remote,
    look,
    command,
    emit,
    start,
    input,
    tick,
    before,
    display,
    currentCamera,
    clear,
    end,
    flug,
    drawHud: bild.drawHud,
  }
}
