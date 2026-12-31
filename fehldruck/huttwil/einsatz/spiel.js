import { createConvoy } from './konvoi.js'
import { createEagle } from './adlerauge.js'
import { createContactStrip } from './kontaktstreifen.js'
import { profil } from '../../swiss-profil.js'
import { gameOptions } from './optionen.js'
import { amLift, liftFahrt } from '../westlift.js'
import { createMissions, saveKey, readWorld, byDistance, dist, clamp } from './auftraege.js'
import { createArsenal } from './arsenal.js'
import { createVehicles } from './fahrzeuge.js'
import { createInfantry } from './posten.js'
import { createCombat } from './gefecht.js'
import { createAir } from './luft.js'
import { createTablet } from './tablet.js'
import { bindControls } from './steuerung.js'

const T = globalThis.THREE
export async function startEinsatz(ctx) {
  const { player: p, camera, scene, renderer, floor, haken } = ctx
  const quiet = matchMedia('(prefers-reduced-motion: reduce)')
  const saved = readWorld()
  let changed = false,
    started = false,
    lastSave = 0,
    frameTime = 0,
    nextWave = 0,
    check = 0,
    drawOnce = true
  Object.assign(ctx, {
    phase: 'intro',
    saved,
    options: gameOptions(),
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
  ctx.createStory = (world, job) =>
    job.kind === 'konvoi' ? createConvoy(world, job) : createEagle(world, job)
  ctx.missions = createMissions(ctx)
  ctx.vehicles = createVehicles(ctx)
  // Die Meldungen des Seilwerfers gehören im Einsatz ins HUD.
  const grapple = ctx.seil.aktion
  ctx.seil.aktion = (ab) => {
    grapple(ab)
    const info = document.getElementById('seilinfo')
    if (!info.hidden) ctx.toast(info.textContent)
  }
  ctx.arsenal = createArsenal(ctx)
  ctx.flight = createAir(ctx)
  ctx.ui = createTablet(ctx)
  ctx.strip = createContactStrip(ctx)
  bindControls(ctx)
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
  addEventListener('resize', resize)
  addEventListener('pagehide', () => save(true))
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      save(true)
      resetInput()
      if (started && !ctx.paused && ctx.phase !== 'dead') ctx.ui.open('pause')
    }
    frameTime = 0
  })
  function audio() {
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
    if (document.pointerLockElement) document.exitPointerLock()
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
      location.reload()
      return
    }
    started = true
    audio()
    ctx.ui.close()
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
    clearGround(post)
    const room = ctx.innen.raeume.find((r) => r.key === post.id)
    p.pitch = -0.08
    p.yaw = room?.ziel.yaw ?? 0
    ctx.phase = 'foot'
    ctx.shieldUntil = ctx.time + 5
    ctx.dirty()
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
    ctx.ui.close()
    if (!travel(ctx.missions.spawn())) ctx.flight.ride()
    ctx.missions.restartStory()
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
    if (ctx.lift || haken.fahrt || !['foot', 'vehicle'].includes(ctx.phase)) return
    if (ctx.arsenal.remote) {
      ctx.arsenal.command('KeyF')
      return
    }
    if (ctx.turret?.status() || ctx.vehicles.interact()) return
    if (amLift(p)) {
      ctx.lift = { start: { ...p }, t: 0 }
      return
    }
    if (ctx.missions.base()) ctx.ui.open('jobs')
    else ctx.toast('E · Neben einem Fahrzeug oder am eigenen Posten')
  }
  function resize() {
    const w = innerWidth,
      h = innerHeight
    renderer.setPixelRatio(Math.min(devicePixelRatio, 1.3, Math.sqrt(1450000 / (w * h))))
    renderer.setSize(w, h, false)
    camera.aspect = w / h
    camera.updateProjectionMatrix()
    drawOnce = true
    ctx.ui.resize()
  }
  function fov(n) {
    if (camera.fov === n) return
    camera.fov = n
    camera.updateProjectionMatrix()
  }
  function move(dt) {
    const down = (k) => Number(ctx.held.has(k))
    const x = down('KeyD') - down('KeyA') + ctx.axis.x,
      y = down('KeyW') - down('KeyS') - ctx.axis.y
    const mag = Math.max(1, Math.hypot(x, y))
    ctx.move.x = x / mag
    ctx.move.y = y / mag
    const dx = (down('ArrowRight') - down('ArrowLeft')) * dt
    const dy = (down('ArrowUp') - down('ArrowDown')) * dt
    if (ctx.flight.air()) {
      ctx.flight.rotate(dx * 265, -dy * 265)
      return
    }
    if (ctx.arsenal.remote) {
      if (dx || dy) ctx.arsenal.look(dx * 700, -dy * 700)
      return
    }
    p.yaw += dx * 1.91
    p.pitch = clamp(p.pitch + dy * 1.5, -1.55, 1.5)
    if (ctx.phase !== 'foot') return
    if (ctx.lift) {
      const shot = liftFahrt(ctx.lift.start, (ctx.lift.t += dt))
      for (const key of ['x', 'z', 'yaw', 'pitch', 'unten', 'y']) p[key] = shot[key]
      ctx.model.westLift(shot.y, shot.low, shot.high)
      if (shot.fertig) ctx.lift = null
      return
    }
    const low = down('KeyC') || down('ControlLeft') || ctx.crouch
    p.eyeHeight = low ? 1.04 : 1.68
    if (haken.fahrt) haken.schritt(dt)
    else if (x || y) {
      const d =
        dt * (low ? 2 : ctx.aim ? 2.2 : down('ShiftLeft') || down('ShiftRight') || ctx.sprint ? 7 : 3.55)
      const s = Math.sin(p.yaw),
        c = Math.cos(p.yaw)
      const vx = (c * ctx.move.x + s * ctx.move.y) * d,
        vz = (s * ctx.move.x - c * ctx.move.y) * d
      if (p.dachY !== undefined) haken.gehen(p, vx, vz)
      else if (!ctx.vehicles.contains(p.x + vx, p.z + vz) || ctx.vehicles.contains(p.x, p.z))
        floor.walk(p, vx, vz)
    }
    p.y = floor.stand(p)
  }
  function reinforce() {
    if (!['foot', 'vehicle'].includes(ctx.phase) || ctx.time < check) return
    check = ctx.time + 0.6
    const target = ctx.infantry.posts.filter((q) => !q.captured).sort(byDistance(p))[0]
    if (!target || dist(p, target) > 88 || p.y - target.y > 25) return
    if (ctx.time < nextWave && dist(p, target) > target.radius) return
    if (ctx.vehicles.reinforce(target)) {
      nextWave = ctx.time + 52
      ctx.toast('Verstärkung unterwegs · ' + target.name)
    }
  }
  function step(dt) {
    ctx.time += dt
    ctx.readInput(dt)
    if (ctx.paused) return
    move(dt)
    ctx.flight.update(dt)
    if (['fall', 'chute', 'foot'].includes(ctx.phase)) {
      camera.position.set(p.x, p.y + p.eyeHeight, p.z)
      camera.rotation.set(p.pitch + (ctx.phase === 'foot' ? ctx.arsenal.status.kick : 0), -p.yaw, 0, 'YXZ')
      const a = ctx.arsenal.status
      fov(ctx.phase === 'foot' ? (camera.aspect < 1 ? 83 : ctx.options.fov) / a.zoom : 83)
    }
    if (!ctx.missions.story) reinforce()
    ctx.missions.story?.drive?.(dt)
    ctx.vehicles.update(dt)
    if (ctx.phase === 'vehicle') {
      ctx.vehicles.driveCamera()
      fov(ctx.vehicles.gunFov())
    }
    ctx.infantry.update(dt)
    if (ctx.phase === 'dead') return
    ctx.arsenal.update(dt)
    ctx.effects(dt)
    ctx.missions.update(dt)
    if (ctx.time - ctx.lastHit > 8 && p.hp < 100) p.hp = Math.min(100, p.hp + dt * 6)
    if (ctx.tap) {
      ctx.fire = ctx.tap = false
    }
    if (ctx.time - lastSave > 12) ctx.dirty()
    save()
  }
  function draw(dt) {
    const { x, z } = ctx.arsenal.remote ? camera.position : ctx.flight.air() ? ctx.flight.center : p
    ctx.umgebung(x, z)
    const haus = ctx.innen.update(ctx.phase === 'foot' ? p : { ...p, air: true })
    ctx.clock = ctx.uhr.tick(dt, Date.now(), quiet.matches)
    const s = ctx.clock
    sky.intensity = 2.15 - s.nacht * 1.29
    sun.position.set(s.ost, Math.max(0.2, s.hoch), s.sued)
    sun.intensity = s.direkt * 2
    ctx.shade(x, ctx.height(x, z), z, s)
    const roof = ctx.fall.update(camera, s, p)
    ctx.ton.update(p, s, !!haus, roof)
    ctx.seil.zeichnen(ctx.phase !== 'foot' || !!ctx.lift)
    renderer.render(scene, camera)
    ctx.strip.render()
    if (ctx.phase === 'foot' && !haken.fahrt) ctx.arsenal.render()
    if (ctx.phase === 'vehicle') ctx.turret?.render()
    ctx.ui.update(haus)
  }
  function frame(now) {
    const dt = frameTime ? clamp((now - frameTime) / 1000, 0.001, 0.1) : 0
    frameTime = now
    if (!document.hidden && (drawOnce || !ctx.paused)) {
      if (!ctx.paused) step(dt * (ctx.arsenal.timeScale ?? 1))
      draw(ctx.paused ? 0 : dt)
      drawOnce = false
    }
    requestAnimationFrame(frame)
  }
  ctx.clock = ctx.uhr.tick()
  frame(performance.now())
}
