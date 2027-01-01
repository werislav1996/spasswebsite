import { bodenwaffen142 } from '../../actors.js'
import { createConvoy } from './konvoi.js'
import { funkverkehr } from './funk.js'
import { chapters, createChapter } from './kampagne.js'
import { createEagle } from './adlerauge.js'
import { createContactStrip } from './kontaktstreifen.js'
import { profil } from '../../swiss-profil.js'
import { createFoot } from './fuss.js'
import { amLift } from '../westlift.js'
import { createMissions, saveKey, readWorld, byDistance, dist, clamp } from './auftraege.js'
import { createArsenal } from './arsenal.js'
import { feldzug } from './welt.js'
import { besatzung } from './besatzung.js'
import { versorgung } from './versorgung.js'
import { flugabwehr } from './flugabwehr.js'
import { createVehicles } from './fahrzeuge.js'
import { createInfantry } from './posten.js'
import { createCombat } from './gefecht.js'
import { createAir } from './luft.js'
import { createTablet } from './tablet.js'
import { bindControls } from './steuerung.js'
import { grafikFreigeben, kartenGrafik } from './grafik.js'

const T = globalThis.THREE
export async function startEinsatz(ctx) {
  const { player: p, camera, scene, renderer, floor, haken } = ctx
  const quiet = matchMedia('(prefers-reduced-motion: reduce)')
  const saved = readWorld()
  let changed = false,
    started = false,
    lastSave = 0,
    frameTime = 0,
    luftRest = 0,
    nextWave = 0,
    check = 0,
    drawOnce = true
  Object.assign(ctx, {
    phase: 'intro',
    grafik: kartenGrafik(ctx),
    saved,
    mobile: ctx.controls.mobile(),
    time: 0,
    shieldUntil: 0,
    lastHit: -100,
    hitUntil: 0,
    held: new Set(),
    fire: false,
    aim: false,
    axis: { x: 0, y: 0 },
    move: { x: 0, y: 0 },
    muted: saved.muted ?? false,
    dirty() {
      changed = true
    },
    toast(text) {
      ctx.ui?.toast(text)
    },
    onCapture(post) {
      ctx.missions.capture(post)
    },
    start,
    save,
    travel,
    clearGround,
    die,
    respawn,
    action,
    resize,
    fov,
    audio,
    resetInput,
  })
  Object.assign(p, {
    hp: 100,
    armor: profil({ difficulty: 'normal' }).armor,
    eyeHeight: 1.68,
    y: floor.stand(p),
  })
  scene.add(camera)
  const sky = new T.HemisphereLight(0xfff8e9, 0x9da0a3, 2.1)
  const sun = new T.DirectionalLight(0xffe6bb, 2.25)
  scene.add(sky, sun)
  Object.assign(ctx, createCombat(ctx))
  ctx.infantry = createInfantry(ctx)
  ctx.chapters = chapters
  ctx.funkverkehr = funkverkehr
  ctx.createStory = (world, job) =>
    job.kind === 'konvoi'
      ? createConvoy(world, job)
      : job.kind === 'adlerauge'
        ? createEagle(world, job)
        : createChapter(world, job)
  ctx.missions = createMissions(ctx)
  ctx.vehicles = createVehicles(ctx)
  // Die Meldungen des Seilwerfers gehören im Einsatz ins HUD.
  const grapple = ctx.seil.aktion
  ctx.seil.aktion = (ab) => {
    grapple(ab)
    if (ctx.seil.meldung) ctx.toast(ctx.seil.meldung)
  }
  const bodenwaffen = bodenwaffen142(scene)
  ctx.arsenal = createArsenal(ctx)
  ctx.flight = createAir(ctx)
  ctx.flugabwehr = flugabwehr(ctx, saved.welt?.flugabwehr, (q) => {
    const lage = ctx.welt.lage()
    ctx.toast(q.name + ' zerstört · Flugabwehr ' + lage.flak + ' / ' + lage.stellungen)
  })
  ctx.besatzung = besatzung(ctx)
  ctx.versorgung = versorgung(ctx, saved.welt?.versorgung)
  ctx.welt = feldzug(ctx, saved.welt)
  Object.assign(ctx, { suspend, resume })
  ctx.ui = createTablet(ctx)
  ctx.strip = createContactStrip(ctx)
  ctx.foot = createFoot(ctx)
  const sample = bindControls(ctx)
  const { state, controls, fehlAudio, hud, options } = ctx
  const $ = (id) => document.getElementById(id)
  const tablet = $('tabletTaste10')
  const vorher = tablet.onclick
  $('hofHud').hidden = false
  tablet.onclick = () => ctx.ui.open('map')
  const life = new AbortController()
  const events = { signal: life.signal }
  ctx.uhr.stellen(
    saved.clock?.modus || 'lauf',
    saved.clock?.stunde ?? 8.15,
    saved.clock?.wetter || 'klar',
    true,
  )
  resize()
  const entry = ctx.missions.spawn() || ctx.missions.entry()
  Object.assign(p, { x: entry.x, z: entry.z, y: entry.y })
  camera.position.set(p.x + 140, p.y + 120, p.z + 215)
  camera.lookAt(p.x - 42, p.y + 12, p.z - 30)
  await ctx.vehicles.ready
  ctx.ui.intro()
  addEventListener('resize', resize, events)
  document.addEventListener(
    'visibilitychange',
    () => {
      if (document.hidden) save(true)
      frameTime = 0
    },
    events,
  )
  addEventListener(
    'keydown',
    (event) => {
      if (state.mode !== 'tablet' || !['Escape', 'Tab'].includes(event.code)) return
      event.preventDefault()
      ctx.ui.dismiss()
    },
    events,
  )
  function suspend(mode) {
    ctx.paused = true
    state.mode = mode
    ctx.ui.verbergen()
    resetInput()
    controls.unlock()
    ctx.ton.pause(true)
    ctx.audioContext?.suspend().catch(() => {})
    fehlAudio.pause(true)
    $('game').hidden = true
  }
  function resume() {
    ctx.dialog(null)
    ctx.paused = false
    state.mode = 'play'
    frameTime = luftRest = 0
    resetInput()
    ctx.ui.sync()
    $('game').hidden = false
    ctx.ton.pause(false)
    audio()
    controls.lock()
  }
  function pause() {
    if (ctx.paused) return
    suspend('paused')
    for (const k of [
      'trainingChoice',
      'trainingDamage',
      'planPause',
      'discretion',
      'sideQuest',
      'runGoals',
      'openTrials',
      'watchOption',
    ])
      $(k).hidden = true
    $('chapter').textContent = 'Huttwil · ' + ctx.missions.title()
    $('pausedGoal').textContent = state.huttwil.auftrag?.[0] || 'Operation Morgenrot'
    $('checkpoint').textContent = ctx.missions.hasStory ? 'Ab Kontrollpunkt' : 'Zurück zum letzten Posten'
    if (!ctx.missions.bases().length) $('checkpoint').textContent = 'Erneut abspringen'
    ctx.dialog('escape')
  }
  function retry() {
    ctx.missions.stopStory('death')
    if (ctx.flight.air()) ctx.flight.end()
    if (ctx.vehicles.current) ctx.vehicles.leave()
    ctx.lift = null
    haken.reset()
    respawn()
  }
  function dispose() {
    save(true)
    life.abort()
    suspend('title')
    ctx.missions.stopStory('death')
    ctx.welt.dispose()
    ctx.vehicles.dispose()
    ctx.strip.dispose?.()
    ctx.strip.reset()
    ctx.ton.dispose()
    ctx.audioContext?.close().catch(() => {})
    ctx.arsenal.dispose?.()
    ctx.ui.dispose()
    tablet.onclick = vorher
    tablet.hidden = false
    $('hofHud').hidden = true
    $('hofSystem').textContent = ''
    camera.remove(...camera.children.filter((q) => q === ctx.flight.harness))
    scene.remove(camera)
    // Nur die nachgeladene Kartenwelt freigeben. Die Hände und der
    // Renderer gehören dem Hauptspiel und bleiben im nächsten Modus aktiv.
    grafikFreigeben(ctx)
  }
  function audio() {
    if (!ctx.muted) fehlAudio.unlock()
    fehlAudio.pause(ctx.paused || ctx.muted)
    if (!ctx.muted) {
      try {
        ctx.audioContext ??= new AudioContext()
        if (ctx.audioContext.state === 'suspended') ctx.audioContext.resume().catch(() => {})
      } catch {}
    }
    ctx.ton.schalten(!ctx.muted)
  }
  function resetInput() {
    ctx.held.clear()
    ctx.fire = ctx.aim = ctx.tap = false
    ctx.axis.x = ctx.axis.y = 0
    ctx.cancelInput()
    ctx.vehicles.silence()
    ctx.turret?.silence()
    ctx.airSound?.silence()
  }
  function start(restart = false) {
    if (restart && saved.version) {
      try {
        localStorage.removeItem(saveKey)
      } catch {
        ctx.toast('Spielstand ist schreibgeschützt')
        return
      }
      ctx.restartWorld()
      return
    }
    started = true
    if (saved.position) {
      const a = saved.position
      if (floor.valid(a.x, a.z, a.unten, a.ebene) || (a.dachY !== undefined && ctx.netz.stand(a.x, a.z))) {
        Object.assign(p, a)
        if (a.dachY === undefined && !a.unten && ctx.vehicles.contains(a.x, a.z)) clearGround(p)
        p.y = floor.stand(p)
        ctx.phase = 'foot'
        ctx.shieldUntil = ctx.time + 5
      } else respawn()
    } else if (saved.version && !saved.preflight) respawn()
    else ctx.flight.begin()
    ctx.missions.restartStory()
    ctx.foot.reset()
    ctx.ui.close()
    ctx.dirty()
  }
  function save(force = false) {
    if (!started || (!force && (!changed || ctx.time - lastSave < 1.6))) return
    const { x, z, yaw, pitch, hp, dachY, unten, ebene } = p
    const position =
      hp > 0 && ['foot', 'vehicle', 'support'].includes(ctx.phase) && !ctx.lift && !haken.fahrt
        ? { x, z, yaw, pitch, hp, armor: p.armor, dachY, unten, ebene }
        : null
    if (position && ctx.vehicles.current) {
      // Keine Heliposition in der Luft als Fussgänger wiederherstellen.
      Object.assign(position, freePlace(p))
      delete position.dachY
    }
    const { stunde, wetter, modus } = ctx.clock
    try {
      const snapshot = {
        version: 1,
        preflight: ctx.phase === 'ac130',
        position,
        clock: { stunde, wetter, modus },
        muted: ctx.muted,
        missions: ctx.missions.save(),
        welt: ctx.welt.save(),
        infantry: ctx.infantry.save(),
        vehicles: ctx.vehicles.save(),
        arsenal: ctx.arsenal.save(),
      }
      localStorage.setItem(saveKey, JSON.stringify(snapshot))
      ctx.storageError = false
    } catch {
      if (!ctx.storageError) ctx.toast('Lokales Speichern nicht möglich')
      ctx.storageError = true
    }
    changed = false
    lastSave = ctx.time
  }
  function freePlace(q) {
    for (let i = 0; i < 3800; i++) {
      const x = q.x + Math.sqrt(i) * Math.sin(i * 2.4),
        z = q.z + Math.sqrt(i) * Math.cos(i * 2.4)
      if (floor.frei(x, z) && !ctx.netz.flaeche(x, z) && !ctx.vehicles.contains(x, z)) return { x, z }
    }
    const { x, z } = ctx.missions.entry()
    return { x, z }
  }
  function clearGround(q) {
    const point = freePlace(q)
    haken.reset()
    Object.assign(p, point, { air: false, unten: false, ebene: undefined })
    p.y = floor.stand(p)
  }
  function travel(post) {
    if (ctx.missions.story || !post?.captured) return false
    if (ctx.vehicles.current) ctx.vehicles.leave()
    ctx.lift = null
    // Die Wachen am alten Standort sollen nach der Schnellreise sofort ruhen.
    ctx.besatzung.stop()
    clearGround(post)
    const room = ctx.innen.raeume.find((r) => r.key === post.id)
    p.pitch = -0.08
    p.yaw = room?.ziel.yaw ?? 0
    ctx.phase = 'foot'
    ctx.shieldUntil = ctx.time + 5
    ctx.dirty()
    ctx.foot.reset()
    ctx.ui.close()
    ctx.toast('Posten erreicht · ' + post.name)
    return true
  }
  function die(reason) {
    if (ctx.phase === 'dead') return
    ctx.missions.stopStory('death')
    if (ctx.phase === 'support') ctx.flight.end()
    if (ctx.vehicles.current) ctx.vehicles.leave()
    ctx.strip.reset()
    ctx.phase = 'dead'
    p.hp = 0
    ctx.lift = null
    haken.reset()
    save(true)
    ctx.ui.dead(reason)
  }
  function respawn() {
    p.hp = 100
    p.armor = profil({ difficulty: 'normal' }).armor
    p.eyeHeight = 1.68
    ctx.lastHit = -100
    if (!travel(ctx.missions.spawn())) ctx.flight.ride()
    ctx.missions.restartStory()
    ctx.foot.reset()
    ctx.ui.close()
    ctx.dirty()
  }
  function action() {
    if (ctx.flight.air()) {
      ctx.flight.end()
      return
    }
    if (['ride', 'fall'].includes(ctx.phase)) {
      ctx.flight.jump()
      return
    }
    if (haken.fahrt) {
      ctx.seil.aktion(true)
      return
    }
    if (ctx.lift || !['foot', 'vehicle'].includes(ctx.phase)) return
    if (ctx.arsenal.remote) {
      ctx.arsenal.command('KeyF')
      return
    }
    if (ctx.missions.story?.use?.() || ctx.zug) return
    if (ctx.phase === 'foot' && ctx.arsenal.aufnehmen()) return
    if (ctx.turret?.status() || ctx.vehicles.interact()) return
    if (amLift(p)) {
      ctx.lift = { start: { ...p }, t: 0 }
      return
    }
    if (ctx.missions.base()) ctx.ui.open('jobs')
    else if (p.dachY !== undefined) ctx.seil.aktion(true)
    else ctx.toast('F · Neben einem Fahrzeug oder am eigenen Posten')
  }
  function resize() {
    ctx.resizeView(ctx.grafik)
    drawOnce = true
    ctx.ui.resize()
  }
  function grafikVerloren() {
    ctx.grafik.verlust()
    save(true)
    ctx.strip.dispose()
    ctx.vehicles.contextLost()
    grafikFreigeben(ctx)
  }
  function grafikWiederDa() {
    // Three.js hat den Kontext neu aufgebaut. Die Schattenkarte und
    // Zwischenbilder gehören noch zum vorherigen Bild. Den laufenden
    // Einsatz und die Kameraposition behalten, bis man weiterspielt.
    renderer.resetState()
    renderer.setRenderTarget(null)
    ctx.strip.reset()
    ctx.shade.invalidate?.()
    ctx.vehicles.restore()
    frameTime = luftRest = 0
    resize()
  }
  function fov(n) {
    if (camera.fov === n) return
    camera.fov = n
    camera.updateProjectionMatrix()
  }
  function reinforce() {
    if (!['foot', 'vehicle'].includes(ctx.phase) || ctx.time < check) return
    check = ctx.time + 0.6
    const target = ctx.infantry.posts.filter((q) => !q.captured).sort(byDistance(p))[0]
    if (!target || dist(p, target) > 88 || p.y - target.y > 25 || ctx.welt.sperrt(target)) return
    if (ctx.time < nextWave && dist(p, target) > target.radius) return
    if (ctx.vehicles.reinforce(target)) {
      nextWave = ctx.time + 52
      ctx.toast('Verstärkung unterwegs · ' + target.name)
    }
  }
  function step(dt, now) {
    const before = ctx.phase
    if (ctx.flight.air()) {
      // Der Leitstand und die Eingabe benutzen wie im Werkhof die 120-Hz-Uhr.
      // Gelände, Sicht und Trupps werden einmal je Bild aktualisiert.
      const tick = 1 / 120
      luftRest = Math.min(0.1, luftRest + dt)
      dt = 0
      while (luftRest >= tick - 1e-8) {
        sample(now - 1000 * (luftRest - tick), tick)
        if (ctx.paused) return
        luftRest -= tick
        dt += tick
        ctx.time += tick
        ctx.flight.update(tick)
        if (!ctx.flight.air()) {
          luftRest = 0
          break
        }
      }
      if (!dt) return
    } else {
      sample(now, dt)
      if (ctx.paused || state.mode !== 'play') return
      ctx.time += dt
      ctx.flight.update(dt)
    }
    if (['fall', 'chute'].includes(ctx.phase)) {
      camera.position.set(p.x, p.y + p.eyeHeight, p.z)
      camera.rotation.set(p.pitch, -p.yaw, 0, 'YXZ')
      fov(83)
    }
    if (ctx.phase !== before) {
      ctx.cancelInput()
      if (ctx.phase === 'foot') ctx.foot.reset()
      ctx.ui.sync()
    }
    if (!ctx.missions.story) reinforce()
    ctx.missions.story?.drive?.(dt)
    const v = ctx.vehicles.current
    ctx.vehicleIR = !!(
      ctx.phase === 'vehicle' &&
      v?.kind === 'Steinbock' &&
      v.role === 'Schütze' &&
      v.station.waerme
    )
    ctx.vehicles.update(dt)
    if (ctx.phase !== 'foot') state.uiTime = (state.uiTime ?? state.t) + dt
    if (ctx.phase === 'vehicle') {
      ctx.vehicles.driveCamera()
      fov(ctx.vehicles.gunFov())
    }
    ctx.infantry.update(dt)
    if (ctx.phase === 'dead') return
    ctx.arsenal.update(dt)
    if (ctx.phase === 'foot') ctx.foot.camera(dt)
    ctx.effects(dt)
    ctx.missions.update(dt)
    if (!ctx.paused && ctx.phase !== 'dead') ctx.welt.update(dt)
    // Auch eine gescheiterte Rettung oder eine abgelaufene Frist beendet den Schritt.
    if (ctx.phase === 'dead') return
    if (ctx.time - ctx.lastHit > 8 && p.hp < 100) p.hp = Math.min(100, p.hp + dt * 6)
    if (ctx.tap) {
      ctx.fire = ctx.tap = false
    }
    if (ctx.time - lastSave > 12) ctx.dirty()
    save()
  }
  function draw(dt) {
    const { x, z } = ctx.arsenal.remote ? camera.position : ctx.flight.air() ? ctx.flight.center : p
    const station = ctx.flight.air() ? ctx.flight.state : null
    ctx.umgebung(x, z, station, ctx)
    const haus = ctx.innen.update(ctx.phase === 'foot' ? p : { ...p, air: true })
    ctx.clock = ctx.uhr.tick(dt, Date.now(), quiet.matches)
    const s = ctx.clock
    sky.intensity = 2.15 - s.nacht * 1.29
    sun.position.set(s.ost, Math.max(0.2, s.hoch), s.sued)
    sun.intensity = s.direkt * 2
    ctx.shade(x, ctx.height(x, z), z, s, station, ctx)
    const roof = ctx.fall.update(camera, s, p)
    ctx.ton.update(p, s, !!haus, roof)
    ctx.anker = ctx.seil.zeichnen(ctx.phase !== 'foot' || !!ctx.lift)
    const ir = ctx.flight.infrared || (ctx.phase === 'foot' && ctx.arsenal.status.thermal) || ctx.vehicleIR
    ctx.canvas.classList.toggle('waermevisier', !!ir)
    ctx.canvas.classList.toggle('nachtvisier', ctx.phase === 'foot' && !!ctx.arsenal.status.night)
    ctx.canvas.classList.toggle('hofSchwarz', !!(ctx.flight.infrared && ctx.flight.inverted))
    bodenwaffen(state)
    ctx.vehicles.render()
    ctx.flight.render()
    renderer.render(scene, camera)
    if (state.mode === 'montage') {
      ctx.ui.verbergen()
      const montage = ctx.montage.view(options.leftHanded, options.motion)
      ctx.arms.render(renderer, { ...state, montage }, 0, options)
      ctx.montage.lines(ctx.arms.anchors())
      return
    }
    if (ctx.paused) return
    ctx.strip.render()
    if (ctx.phase === 'foot' && !haken.fahrt) ctx.arsenal.render()
    if (ctx.phase === 'vehicle') ctx.turret?.render()
    ctx.ui.update(haus)
    if (!ctx.muted) fehlAudio.update(state, dt)
    if (ctx.phase !== 'foot') controls.frame(0, { yaw: 0, pitch: 0 }, p.pitch)
  }
  function frame(now) {
    const ms = frameTime ? now - frameTime : 0
    const dt = clamp(ms / 1000, 0, 0.1)
    frameTime = now
    ctx.mobile = controls.mobile()
    if (state.mode === 'feld53') {
      ctx.ui.verbergen()
      return
    }
    if (state.mode === 'play' && !ctx.paused && dt > 0) {
      ctx.grafik.messen(ms)
      step(dt * (ctx.arsenal.timeScale ?? 1), now)
    }
    if (!ctx.paused || drawOnce) draw(state.mode === 'play' ? dt : 0)
    drawOnce = false
  }
  return {
    frame,
    grafik: ctx.grafik,
    grafikVerloren,
    grafikWiederDa,
    pause,
    resume,
    retry,
    save,
    dispose,
    muted: () => ctx.muted,
    synchronisieren: ctx.arsenal.synchronisieren,
    discard() {
      started = false
    },
  }
}
