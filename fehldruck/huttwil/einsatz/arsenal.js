import { ablegen142, nah142, aufnehmen142 } from '../../ablage142.js'
import { createArms } from '../../arms.js'
import {
  current,
  reserveOf,
  resetTrigger,
  select,
  updateWeapons,
  variantFor,
  zoom,
  capacity,
  weaponKick,
} from '../../weapons.js'
import { FOKUS, creditKill, focusLeft, focusTick } from '../../fokus.js'
import { eyes, vec, wall, clamp } from '../../space.js'
import { reihe } from '../../trageplan.js'
import { befehl53 } from '../../einsatz53.js'
import { umgebung } from './fuss.js'
import { handgriffe } from './fuss-aktionen.js'
import { modeLabel } from '../../ausruestung.js'
import { moduleNamen, unterVorrat } from '../../unterlauf.js'
import { lager, titel } from './arsenal-lager.js'
import { werkbank } from './arsenal-tablet.js'
import { waffenton } from './arsenal-ton.js'
import { hinweis, fernstatus } from './arsenal-bild.js'
import { wirkung } from './arsenal-wirkung.js'

export function createArsenal(ctx) {
  const inventar = lager(ctx.saved?.arsenal, !!ctx.state || ctx.saved?.arsenal?.slots?.length === 4)
  const audio = waffenton(ctx)
  // Der laufende FEHLDRUCK-Zustand ist auch für die Werkbank, die Hände
  // und das Waffenrad verbindlich. Ohne Renderer läuft derselbe Prüfstand.
  const s = ctx.state ?? { op: 'huttwil', mode: 'play', enemies: [], projectiles: [] }
  const p = ctx.state ? ctx.player : { ground: true, speed: 0 }
  if (ctx.state) {
    Object.assign(p, {
      eye: 1.65,
      eyeHeight: 1.65,
      lean: 0,
      ground: true,
      vy: 0,
      speed: 0,
      step: 0,
      crouch: false,
      hurt: -10,
    })
    s.huttwil ??= {}
  }
  s.w = inventar.w
  const boden = inventar.ablagen()
  if (boden.length) s.abgelegt142 = boden
  s.p = p
  s.stats ??= { shots: 0 }
  s.flags ??= {}
  s.projectiles ??= []
  s.enemies ??= []
  // Handkamera, Einsatz und Original-FX verwenden dieselben Zeitstempel.
  s.t = ctx.state ? (ctx.time ?? s.t ?? 0) : 4
  const reserve = ctx.saved?.arsenal?.energy
  s.energy = Number.isFinite(reserve) ? clamp(reserve, 0, FOKUS.max) : FOKUS.max
  s.schwer142 = {
    huttwil: true,
    karte: { solids: [], decks: [], ramps: [], rails: [] },
    wagen: [],
    boxen: [],
  }
  s.schwer142.fuss = umgebung(ctx, s)
  const feld = wirkung(ctx, s, audio)
  const einstellungen = ctx.options ?? {
    motion: globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches,
  }
  const aktionen = handgriffe(ctx, s, ereignis)
  let eingabe
  let arme = ctx.arms,
    tablet,
    dtBild = 0,
    feuer = false,
    zielen = false,
    impulse = {},
    aktiv = false
  for (const g of s.w.slots) if (g) audio.vorbereiten(g.id)

  function absetzen() {
    resetTrigger(s.w)
    eingabe = undefined
    feuer = zielen = false
    impulse = {}
  }
  function aktion(name) {
    return () => {
      if (ctx.phase === 'foot') impulse[name] = true
    }
  }
  function toggle(slot) {
    if (ctx.phase !== 'foot') return
    if (feld.remote()) feld.end()
    absetzen()
    const belegt = reihe.filter((q) => s.w.slots[q])
    const platz = slot ?? belegt[(belegt.indexOf(s.w.slot) + 1) % belegt.length]
    select(s.w, platz, s.t)
    ctx.dirty()
  }
  function beziehen(slot, id, profil) {
    absetzen()
    feld.clear()
    inventar.beziehen(slot, id, profil, s.t)
    s.w = inventar.w
    audio.vorbereiten(id)
    audio.ton({ id, type: 'mechanic', action: 'switch' })
    ctx.dirty()
    ctx.toast(titel(id, profil.variant) + ' ausgerüstet')
  }
  function synchronisieren() {
    inventar.übernehmen(s.w)
    for (const g of s.w.slots) if (g) audio.vorbereiten(g.id)
    ctx.dirty()
  }
  function ablage() {
    return nah142(s)
  }
  function aufnehmen() {
    const q = ablage()
    if (!q) return false
    aufnehmen142(s, q.extra, ereignis)
    synchronisieren()
    return true
  }
  function mount(container) {
    absetzen()
    inventar.übernehmen(s.w)
    tablet ??= werkbank(inventar, beziehen, () => {
      inventar.auffuellen()
      ctx.dirty()
      ctx.toast('Reserven und Granaten aufgefüllt')
    })
    tablet.zeige(container)
  }

  function ereignis(e) {
    if (e.type === 'shot' || e.type === 'case' || e.type === 'spentMag') ctx.feldEffekt?.(e)
    if (e.type === 'focusStart') {
      ctx.strip?.reset()
      if (!ctx.muted) ctx.fehlAudio?.play('focusStart')
      return
    }
    if (e.type === 'sound') {
      if (!ctx.muted) ctx.fehlAudio?.play(e.name, e.pos, e.detail)
    } else if (e.type === 'melee' && ctx.state) aktionen.nahkampf(2, 0.43)
    else if (e.type === 'trace') feld.emit(e)
    else if (e.type === 'hint') {
      ctx.toast(e.text)
    } else if (e.type === 'shot' || e.type === 'melee') {
      if (e.type === 'shot') s.stats.shots++
      feld.schuss(e, !!audio.ton(e))
      ctx.dirty()
    } else if (e.type === 'dry' || e.type === 'mechanic' || e.type === 'case') {
      audio.ton(e)
      if (e.action === 'swing' && !ctx.state) feld.schuss({ type: 'melee', id: e.id })
      if (e.type === 'dry')
        ctx.toast(reserveOf(current(s.w)) ? 'R · Nachladen' : 'Keine Reserve · Munition im Tablet auffüllen')
    }
  }
  function input(i) {
    eingabe = { ...i }
  }
  function schritt(dt, sample) {
    s.t += dt
    const aktivSlot = current(s.w)
    const hand = aktivSlot.akimbo && aktivSlot.handwahl
    const gedrueckt = !!ctx.fire && !feuer,
      rechts = !!ctx.aim && !zielen
    feuer = !!ctx.fire
    zielen = !!ctx.aim
    let input = {
      ...impulse,
      aim: !hand && zielen,
      fire: feuer || (!!hand && zielen),
      pressed: gedrueckt || (!!hand && rechts),
      links: feuer,
      rechts: zielen,
      linksDruck: gedrueckt,
      rechtsDruck: rechts,
      sprint: p.speed > 3.6 && ctx.held?.has('ShiftLeft'),
      altHeld: ctx.held?.has('KeyB'),
      impulse: einstellungen.impulse ?? 0.5,
      motion: einstellungen.motion,
      ...sample,
    }
    impulse = {}
    if (ctx.state) {
      if (input.ablegen && !input.inputLocked && !s.pose) {
        inventar.merken()
        if (ablegen142(s, ereignis)) synchronisieren()
        input = { inputLocked: true }
      }
      aktionen.tick(input)
      if (!s.pose && !input.use && !input.inputLocked) {
        if (input.slot !== undefined) toggle(input.slot)
        else if (input.wheel) {
          const list = reihe.filter((k) => s.w.slots[k])
          toggle(list[(list.indexOf(s.w.slot) + Math.sign(input.wheel) + list.length) % list.length])
        }
      }
      if (!feld.remote()) {
        input.sprint = !!p.sprinting
        input.blocked = !!s.pose
        const eye = eyes(p),
          d = wall(s, eye, vec(p.yaw, p.pitch), 1.38).d
        let side = 0
        if (d < 1.38 || s.w.near > 0.01) {
          const l = wall(s, eye, vec(p.yaw - 0.62, p.pitch), 1.16).d
          const r = wall(s, eye, vec(p.yaw + 0.62, p.pitch), 1.16).d
          side = clamp((l - r) * 2.6, -1, 1)
        }
        s.w.wallSide = (s.w.wallSide || 0) + (side - (s.w.wallSide || 0)) * (1 - Math.exp(-dt * 15))
        input.near = clamp((1.14 - d) * 1.6)
        input.aimDt = focusTick(s) ? dt / FOKUS.rate : dt
      }
    }
    const w = s.w,
      g = current(w)
    feld.before(dt)
    input = feld.input(input, dt)
    if (input.alt && g.id === 'gaemse' && !w.seil136) {
      if (ctx.haken?.fahrt || ctx.player.dachY !== undefined) ctx.seil?.aktion(true)
      else ctx.toast('Feuern · Greifhaken setzen')
      input.alt = false
    }
    updateWeapons(s, input, dt, ereignis)
    if (w.zuenden120) feld.zuenden()
    feld.tick(dt)
  }
  function update(dt) {
    feld.prepare()
    feld.update()
    if (ctx.phase !== 'foot') {
      if (aktiv) absetzen()
      aktiv = false
      eingabe = undefined
      s.t += dt
      feld.tick(dt)
      feld.display()
      return
    }
    const a = ctx.player
    const tempo = aktiv && dt > 0 ? Math.hypot(a.x - p.x, a.z - p.z) / dt : 0
    aktiv = true
    if (a !== p)
      Object.assign(p, {
        x: a.x,
        y: a.y,
        z: a.z,
        yaw: a.yaw,
        pitch: a.pitch,
        hp: a.hp,
        eye: a.eyeHeight ?? 1.68,
        crouch: a.eyeHeight < 1.3,
        ground: !ctx.haken?.fahrt,
        speed: Math.min(7, tempo),
      })
    dtBild = dt
    // Auch bei langsamem Bildaufbau erhalten Verschluss, Ladung und Abzug
    // ihre Zeitmarken. Ein einzelner Tastendruck gilt nur im ersten Schritt.
    const n = Math.max(1, Math.ceil(dt * (ctx.state ? 120 : 60)))
    const sample = eingabe
    eingabe = undefined
    for (let j = 0; j < n; j++) {
      schritt(dt / n, sample)
      if (sample && j === 0 && n > 1) {
        for (const k of [
          'ablegen',
          'pressed',
          'linksDruck',
          'rechtsDruck',
          'alt',
          'melee',
          'grenade',
          'optik',
          'under',
          'inspect',
          'reload',
          'slot',
          'wheel',
          'use',
          'dx',
          'dy',
          'jump',
          'crouch',
          'koppeln',
          'optikRad53',
        ])
          delete sample[k]
      }
    }
    feld.display()
  }
  function render() {
    if (ctx.phase !== 'foot' || feld.currentCamera()) return
    arme ??= createArms({ vorladen: false })
    // arms.render zeichnet in einer separaten Nahkamera, löscht nur den
    // Tiefenpuffer und stellt autoClear auch bei einem Fehler wieder her.
    arme.render(ctx.renderer, s, dtBild, einstellungen)
    dtBild = 0
  }
  function status() {
    const w = s.w,
      g = current(w),
      u = g.under?.active ? g.under : null
    const name = u ? moduleNamen[g.support] : titel(g.id, variantFor(w))
    const ammo = u ? u.rounds.length : g.mag + (g.akimbo ? g.left : 0)
    return {
      id: g.id,
      name,
      slot: w.slot,
      ammo: g.id === 'bar' ? '∞' : ammo,
      reserve: u ? unterVorrat(w, g) : reserveOf(g),
      capacity: capacity(g),
      mode: modeLabel(g.id, g.fireMode),
      reloading: !!w.reload,
      reload: !!w.reload,
      hint: hinweis(s),
      remoteLabel: feld.remote() ? fernstatus(s) : '',
      night: s.boden138?.dienst === 'hand' && s.boden138.modus === 1,
      thermal:
        s.boden138?.dienst === 'hand'
          ? s.boden138.modus === 2
          : g.optic === 'thermal' && !u && !g.akimbo && w.aim > 0.84,
      zoom: zoom(w),
      kick: weaponKick(s),
      aim: w.aim,
      under: !!u,
    }
  }
  return {
    dispose() {
      tablet?.dispose()
      audio.dispose()
    },
    state: s,
    emit: ereignis,
    input,
    synchronisieren,
    ablage,
    aufnehmen,
    reset: absetzen,
    currentCamera: feld.currentCamera,
    creditKill(head) {
      creditKill(s, head)
      s.stats.kills = (s.stats.kills || 0) + 1
    },
    feldbefehl: (key) => befehl53(s, key, feld.emit),
    update,
    render,
    mount,
    toggle,
    save() {
      inventar.übernehmen(s.w)
      return { ...inventar.save(s.abgelegt142), energy: s.energy }
    },
    deckt: feld.deckt,
    blocked: feld.blocked,
    obscured: feld.obscured,
    reload: aktion('reload'),
    alt: aktion('alt'),
    under: aktion('under'),
    inspect: aktion('inspect'),
    optic: aktion('optik'),
    get remote() {
      return feld.remote()
    },
    get timeScale() {
      if (ctx.phase !== 'foot') return 1
      if (focusLeft(s) > 0) return FOKUS.rate
      return 1
    },
    command: feld.command,
    look: feld.look,
    drawHud: (c, w, h) => feld.drawHud(c, w, h, feld.flug.preview, feld.currentCamera()),
    get status() {
      return status()
    },
  }
}
