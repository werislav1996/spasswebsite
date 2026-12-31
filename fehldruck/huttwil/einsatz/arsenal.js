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
import { modeLabel } from '../../ausruestung.js'
import { moduleNamen, unterVorrat } from '../../unterlauf.js'
import { lager, titel } from './arsenal-lager.js'
import { werkbank } from './arsenal-tablet.js'
import { waffenton } from './arsenal-ton.js'
import { wirkung } from './arsenal-wirkung.js'

// Der Einsatz hat eigene Ärmel. Die Geometrie der gemeinsamen Waffen
// und die vierte Farbkomponente (Werkstoff) bleiben unangetastet.
function einsatzarme() {
  const arme = createArms({ vorladen: false })
  const stoff = new Map([
    [0xf76722, 0x657052],
    [0xb63d19, 0x3f4f40],
    [0xff8b39, 0x909575],
    [0xfff7db, 0x8b916c],
  ])
  arme.scene.traverse((gruppe) => {
    if (!['Arbeitsärmel', 'Manschette-L', 'Manschette-R'].includes(gruppe.name)) return
    for (const teil of gruppe.children) {
      const farbe = teil.geometry?.attributes.paint?.array
      if (!farbe) continue
      for (let i = 0; i < farbe.length; i += 4) {
        const k = stoff.get((farbe[i] << 16) | (farbe[i + 1] << 8) | farbe[i + 2])
        if (k) {
          farbe[i] = k >> 16
          farbe[i + 1] = (k >> 8) & 255
          farbe[i + 2] = k & 255
        }
      }
    }
  })
  return arme
}

export function createArsenal(ctx) {
  const inventar = lager(ctx.saved?.arsenal)
  const audio = waffenton(ctx)
  const p = { ground: true, speed: 0 }
  // Keine Geometrie der Kampagne für die Werkstattproben übernehmen.
  // Die Huttwiler Sichtlinien liefert ctx.trace.
  const schwer142 = { karte: { solids: [], decks: [], ramps: [], rails: [] }, wagen: [], boxen: [] }
  const s = { w: inventar.w, t: 4, p, op: 'huttwil', enemies: [], projectiles: [], schwer142 }
  const feld = wirkung(ctx, s)
  const einstellungen = { motion: globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches }
  let arme,
    tablet,
    dtBild = 0,
    feuer = false,
    zielen = false,
    impulse = {},
    aktiv = false
  for (const g of s.w.slots) audio.vorbereiten(g.id)

  function absetzen() {
    delete s.w.chronos
    resetTrigger(s.w)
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
    absetzen()
    select(s.w, slot === 0 || slot === 1 ? slot : 1 - s.w.slot, s.t)
    ctx.dirty()
  }
  function beziehen(slot, id, profil) {
    absetzen()
    inventar.beziehen(slot, id, profil, s.t)
    s.w = inventar.w
    audio.vorbereiten(id)
    audio.ton({ id, type: 'mechanic', action: 'switch' })
    ctx.dirty()
    ctx.toast(titel(id, profil.variant) + ' ausgerüstet')
  }
  function mount(container) {
    absetzen()
    inventar.merken()
    tablet ??= werkbank(inventar, beziehen, () => {
      inventar.auffuellen()
      ctx.dirty()
      ctx.toast('Beide Munitionsreserven aufgefüllt')
    })
    tablet.zeige(container)
  }

  function ereignis(e) {
    if (e.type === 'hint') {
      ctx.toast(e.text.replace('unter U', 'im Tablet').replace('T wechseln', 'Lauf abkühlen lassen'))
    } else if (e.type === 'shot' || e.type === 'melee') {
      feld.schuss(e, !!audio.ton(e))
      ctx.dirty()
    } else if (e.type === 'dry' || e.type === 'mechanic' || e.type === 'case') {
      audio.ton(e)
      if (e.action === 'swing') feld.schuss({ type: 'melee', id: e.id })
      if (e.action === 'wurf' && e.id === 'tomahawk') feld.beil()
      if (e.type === 'dry')
        ctx.toast(reserveOf(current(s.w)) ? 'R · Nachladen' : 'Keine Reserve · Munition im Tablet auffüllen')
    }
  }
  function schritt(dt) {
    s.t += dt
    const w = s.w,
      g = current(w),
      hand = g.akimbo && g.handwahl
    const gedrueckt = !!ctx.fire && !feuer,
      rechts = !!ctx.aim && !zielen
    feuer = !!ctx.fire
    zielen = !!ctx.aim
    const input = {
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
      impulse: 0.5,
      motion: einstellungen.motion,
    }
    impulse = {}
    // Nur für die Zielkarte die native Halte- und Freigabezeit benutzen.
    // Die eigentliche Geländeprüfung und Schadensanwendung liegen in Huttwil.
    s.schaufenster142 = g.id === 'alpenblick'
    s.flags = s.schaufenster142 || g.id === 'metalstorm' ? {} : undefined
    if (input.alt && g.id === 'intervention') {
      feld.messen()
      input.alt = false
    }
    if (input.alt && g.id === 'quad') {
      w.zielsuche = !w.zielsuche
      ctx.toast(w.zielsuche ? 'Zielsuche aktiv' : 'Freier Schuss')
      input.alt = false
    }
    if (input.alt && g.id === 'gaemse') {
      if (ctx.haken?.fahrt) ctx.seil?.aktion(true)
      else ctx.toast('Feuern · Greifhaken setzen')
      input.alt = false
    }
    if (g.id === 'chronos') feld.markieren(input, g)
    updateWeapons(s, input, dt, ereignis)
    if (w.zuenden120) feld.zuenden()
  }
  function update(dt) {
    feld.update()
    if (ctx.phase !== 'foot') {
      if (aktiv) absetzen()
      aktiv = false
      return
    }
    const a = ctx.player
    const tempo = aktiv && dt > 0 ? Math.hypot(a.x - p.x, a.z - p.z) / dt : 0
    aktiv = true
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
    const n = Math.max(1, Math.ceil(dt * 60))
    for (let i = 0; i < n; i++) schritt(dt / n)
  }
  function render() {
    if (ctx.phase !== 'foot') return
    arme ??= einsatzarme()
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
      thermal: g.optic === 'thermal' && !u && !g.akimbo && w.aim > 0.84,
      zoom: zoom(w),
      kick: weaponKick(s),
      aim: w.aim,
      under: !!u,
    }
  }
  return {
    update,
    render,
    mount,
    toggle,
    save: inventar.save,
    blocked: feld.blocked,
    obscured: feld.obscured,
    reload: aktion('reload'),
    alt: aktion('alt'),
    under: aktion('under'),
    inspect: aktion('inspect'),
    optic: aktion('optik'),
    get status() {
      return status()
    },
  }
}
