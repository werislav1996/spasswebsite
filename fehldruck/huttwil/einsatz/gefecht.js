import { exponiert } from '../../impact-druck.js'
import { soldierActor } from './soldatentreffer.js'
import { clamp } from './auftraege.js'
const T = globalThis.THREE
const vector = () => new T.Vector3()
import { spielerschaden } from '../../trefferwert.js'
export function createCombat(ctx) {
  const { player: p, scene, netz, height } = ctx
  const effectsGroup = new T.Group()
  effectsGroup.name = 'Einsätze · Druckwellen und Leuchtspuren'
  scene.add(effectsGroup)
  if (ctx.feldFX && ctx.effektWelt) {
    ctx.feldFX.reset()
    effectsGroup.add(ctx.effektWelt)
  }
  function klang(q) {
    if (q.type === 'sound' && !ctx.muted) ctx.fehlAudio?.play(q.name, q.pos, q.detail)
  }
  function feldEffekt(event) {
    const s = ctx.infantry?.gefecht
    if (!s || !ctx.feldFX) return false
    s.t = ctx.time
    ctx.feldFX.event(s, event, ctx.options, klang)
    return true
  }
  function feldTakt(dt) {
    const s = ctx.infantry?.gefecht
    if (!s || !ctx.feldFX) return
    const hand = ctx.phase === 'foot' && !ctx.arsenal?.remote && !ctx.haken?.fahrt ? ctx.arms : null
    if (hand) ctx.camera.updateMatrixWorld()
    const outlet = hand?.outlet(
      ctx.renderer,
      ctx.state,
      dt,
      ctx.options,
      ctx.camera,
      ctx.feldFX.auswurfOffen(),
    )
    ctx.feldFX.update(s, dt, ctx.options, outlet, 1, hand?.austritt, hand?.auswurf)
  }
  const pool = [],
    sphere = new T.IcosahedronGeometry(1, 1),
    line = new T.BoxGeometry(1, 1, 1)
  const shot = vector(),
    up = vector(),
    aim = vector()
  let i = 0,
    noise
  function audible(from, type) {
    const ac = ctx.audioContext
    if (!ac || ctx.muted || type === 'hit') return
    const d = ctx.camera.position.distanceTo(from)
    const boom = type === 'explosion' || type === 'tank'
    if (d > (boom ? 540 : 280)) return
    if (!noise) {
      noise = ac.createBuffer(1, ac.sampleRate * 0.65, ac.sampleRate)
      const a = noise.getChannelData(0)
      for (let n = 0; n < a.length; n++) a[n] = Math.random() * 2 - 1
    }
    const s = ac.createBufferSource(),
      g = ac.createGain(),
      f = ac.createBiquadFilter(),
      t = ac.currentTime
    s.buffer = noise
    f.frequency.value = boom ? 260 : type === 'enemy' ? 1450 : 2900
    f.frequency.exponentialRampToValueAtTime(boom ? 50 : 380, t + (boom ? 0.55 : 0.14))
    g.gain.value = (boom ? 1.8 : 0.35) / (1 + d / (boom ? 110 : 42))
    g.gain.exponentialRampToValueAtTime(0.0001, t + (boom ? 0.59 : 0.16))
    s.connect(f)
    f.connect(g)
    g.connect(ac.destination)
    s.start(t)
    s.stop(t + (boom ? 0.63 : 0.17))
  }
  function fx(a, b, type = 'enemy', silent = false, size = 1, caliber) {
    if (ctx.feldFX && ctx.infantry?.gefecht) {
      if (type === 'explosion') {
        const klasse = size < 0.7 ? 1 : size < 1.8 ? 2 : 3
        feldEffekt({ type: 'boom', pos: b, ball: size, klasse, kaliber: caliber })
        if (!silent && !ctx.muted) ctx.fehlAudio?.play('explode', b, { klasse, kaliber: caliber })
      } else if (type === 'hit')
        feldEffekt({ type: 'impact', pos: b, mat: 'stone', force: 2, acWaffe: caliber })
      else if (type === 'enemy') feldEffekt({ type: 'hostile', pos: a, end: b })
      else feldEffekt({ type: 'trace', start: a, end: b, load: type === 'tank' ? 'tracer' : undefined })
      return
    }
    const ball = type === 'explosion' || type === 'hit'
    if (!silent) audible(ball ? b : a, type)
    let o = pool[i]
    if (!o) {
      o = new T.Mesh(line, new T.MeshBasicMaterial({ transparent: true, depthWrite: false }))
      pool.push(o)
      effectsGroup.add(o)
    }
    i = (i + 1) % 80
    o.visible = true
    o.geometry = ball ? sphere : line
    o.userData = { birth: ctx.time, life: ball ? (type === 'hit' ? 0.145 : 0.68) : 0.075, ball, size }
    o.material.opacity = 1
    o.material.color.setHex(
      { explosion: 0xff9028, hit: 0xfff3b9, enemy: 0xff5533, tank: 0xffbb56 }[type] || 0xffe388,
    )
    if (ball) {
      o.position.copy(b)
      o.scale.setScalar(size * 0.25)
    } else {
      const l = aim.copy(a).distanceTo(b),
        r = type === 'tank' ? 0.055 : 0.012
      o.position.copy(a).lerp(b, 0.5)
      o.lookAt(b.x, b.y, b.z)
      o.scale.set(r, r, l)
    }
  }
  const rounds = []
  function launch(from, dir, options) {
    const at = vector().copy(from),
      v = vector().copy(dir).normalize()
    rounds.push({ at, v, options, left: options.range || 1500 })
  }
  function update(dt = 0) {
    for (let i = rounds.length - 1; i >= 0; i--) {
      const { at, v, options: opt, left } = rounds[i]
      const length = Math.min(left, dt * opt.speed)
      if (!length) continue
      const hit = ordnance(at, v, length)
      const to = hit?.point ?? at.clone().addScaledVector(v, length)
      ctx.infantry.follow?.(at, v, hit?.distance ?? length, opt)
      ctx.infantry.suppress?.(at, to, opt, hit?.target)
      if (length > 1) fx(at, to, opt.radius > 4 ? 'tank' : 'rifle', true)
      if (hit || length >= left) {
        rounds.splice(i, 1)
        if (hit) {
          impact(to, v, { ...opt, silent: true }, hit)
          if (opt.art === 'ac') ctx.flight?.dust?.(to, v, opt.caliber)
          if (opt.caliber || opt.bord) ctx.airSound?.impact(opt.caliber || 'spreng', to)
        }
      } else {
        at.copy(to)
        rounds[i].left -= length
      }
    }
    feldTakt(dt)
    for (const o of pool) {
      if (!o.visible) continue
      const { birth, life, ball, size } = o.userData,
        t = (ctx.time - birth) / life
      if (t >= 1) {
        o.visible = false
        continue
      }
      o.material.opacity = 1 - t
      if (ball) {
        o.scale.setScalar((0.25 + Math.sqrt(t)) * size)
        o.position.y += size * 0.008
      }
    }
  }
  // Sichtschutz im Raum berücksichtigt Türe, Möbel und Zwischendecken.
  // Ausserhalb schneiden wir das echte Dachnetz und das Höhenprofil.
  function interior(a, b) {
    if (ctx.zug?.blockiert(a, b)) return false
    if (ctx.arsenal?.deckt?.(a, b)) return false
    if (ctx.monument?.blocked(a, b)) return false
    return ctx.infantry?.insideVisible(a, b)
  }
  const hoeher = height?.hoeher ?? ((x, z, y) => height(x, z) > y)
  function exterior(a, b, ab) {
    if (!netz.sichtbar(a, b, ab)) return false
    const n = Math.ceil(Math.hypot(b.x - a.x, b.z - a.z) / 2.5)
    for (let k = 1; k < n; k++) {
      const f = k / n
      if (hoeher(a.x + (b.x - a.x) * f, a.z + (b.z - a.z) * f, a.y + (b.y - a.y) * f + 0.07)) return false
    }
    return true
  }
  function clear(a, b) {
    return interior(a, b) ?? exterior(a, b, 0)
  }
  function visible(a, b) {
    return !ctx.arsenal?.obscured?.(a, b) && clear(a, b)
  }
  function trace(a, dir, max = 1600) {
    // Nur für das statische Dachnetz ist der bereits freie Teil sicher.
    // Die Geländestützpunkte hängen von der Länge des gesamten Strahls ab.
    let freiBis = 0
    function frei(d) {
      const b = up.copy(a).addScaledVector(dir, d)
      const innen = interior(a, b)
      if (innen !== undefined) return innen
      if (!exterior(a, b, freiBis / d) || b.y < height(b.x, b.z)) return false
      freiBis = d
      return true
    }
    let last = 0
    for (let end = Math.min(4, max); end > last; end = Math.min(max, end + Math.min(60, end))) {
      if (!frei(end)) {
        let lo = last,
          hi = end
        while (hi - lo > 0.045) {
          const m = (lo + hi) * 0.5
          if (frei(m)) lo = m
          else hi = m
        }
        return lo
      }
      last = end
    }
    return max
  }
  // Entfernung und Treffer gehören zu derselben Teilstrecke. Flugkörper werden
  // erst beim Kontakt gewertet, auch wenn sich seit dem Start ein Ziel bewegt.
  function ordnance(from, dir, range = 1600) {
    const unit = ctx.infantry.raycast(from, dir, range),
      car = ctx.vehicles.raycast(from, dir, unit?.distance ?? range),
      flak = ctx.flugabwehr?.raycast(from, dir, car?.distance ?? unit?.distance ?? range)
    const hit = flak || car || unit,
      limit = hit?.distance ?? range
    const point = vector().copy(from).addScaledVector(dir, limit)
    if (hit && clear(from, point))
      return {
        distance: limit,
        point,
        target: hit.target,
        zone: hit.zone,
        contact: hit.contact,
        system: flak ? ctx.flugabwehr : car ? ctx.vehicles : ctx.infantry,
      }
    const distance = trace(from, dir, limit)
    if (distance >= limit) return null
    return { distance, point: point.copy(from).addScaledVector(dir, distance) }
  }
  function impact(
    point,
    dir,
    {
      damage = 30,
      splashDamage = damage,
      radius = 0,
      silent = false,
      caliber,
      art,
      id,
      load,
      source,
      serial,
      bord = false,
    } = {},
    hit,
  ) {
    const to = vector().copy(point),
      { infantry: army, vehicles: cars, flugabwehr: flak } = ctx
    let result = '',
      kills = 0,
      wreck = false
    const center = radius > 0 ? to.clone().addScaledVector(dir, -0.21) : null
    // Druckproben vor der Wundreaktion. Rauch verdeckt die Sicht, aber
    // ausschliesslich massive Bauteile und Fahrzeuge halten die Welle auf.
    const wave = {
      t: ctx.time,
      huttwilSicht(a, b) {
        if (!clear(a, b)) return false
        const v = vector().subVectors(b, a),
          d = v.length()
        const q = cars.raycast?.(a, v.normalize(), d)
        return !q || q.target === hit?.target
      },
    }
    function exposure(target) {
      return exponiert(wave, soldierActor(target, ctx.time), center, radius, splashDamage)
    }
    function apply(system, target, amount, field) {
      if (target.hp <= 0 || target.convoy || (system === flak && !flak?.active)) return
      if (
        id === 'gatling' &&
        caliber === 'minigun' &&
        target.kind === 'Steinbock' &&
        target === hit?.target
      ) {
        result = 'Abpraller'
        return
      }
      if (system === cars) {
        const outcome = cars.damage(target, amount, to, { id, load, bord, druck: target !== hit?.target })
        if (target.hp <= 0) ctx.strip?.start(target, { id, special: true, vehicle: true, at: to.clone() })
        if (outcome && result !== 'Zerstört') result = outcome
      } else
        system.damage(target, amount, to, {
          id,
          load,
          bord,
          radius,
          caliber,
          dir,
          source: center || source,
          exposure: field?.exposure,
          serial,
          contact: target === hit?.target ? hit.contact : undefined,
          zone: target === hit?.target ? hit.zone : null,
        })
      if (target.hp <= 0) {
        kills++
        if (system === cars || system === flak) wreck = true
        result = wreck ? 'Zerstört' : 'Ausgeschaltet'
      } else if (!result) result = 'Treffer'
    }
    if (center) army.pressure?.(center, radius, Math.min(11, splashDamage * 0.073))
    if (hit?.target)
      apply(hit.system, hit.target, damage, center && hit.system === army ? exposure(hit.target) : null)
    if (radius > 0) {
      fx(to, to, 'explosion', silent, clamp(radius * 0.34, 0.6, 8), caliber)
      if (silent && radius >= 2 && !caliber && !bord)
        ctx.airSound?.impact(id === 'rocket' ? 'schwer' : 'spreng', to)
      for (const system of flak?.active ? [army, cars, flak] : [army, cars]) {
        for (const target of system === army ? army.units : system.list) {
          if (target.hp <= 0 || target === cars.current || target === hit?.target) continue
          if (system === army) {
            if (center.distanceToSquared(target) > (radius + 2) ** 2) continue
            const field = exposure(target)
            const d = center.distanceTo(field.body)
            const pressure = Math.round(splashDamage * Math.max(0, 1 - d / radius) * field.visible)
            if (pressure > 0) apply(system, target, pressure, field)
          } else {
            const body = vector().copy(target)
            body.y += Math.min(target.h * 0.5 || 1, 2)
            const d = center.distanceTo(body)
            if (d < radius && clear(center, body)) apply(system, target, splashDamage * (1 - d / radius))
          }
        }
      }
    } else if (hit && !(ctx.feldFX && hit.system === army)) {
      if (
        !feldEffekt({
          type: 'impact',
          pos: to,
          mat: hit.system === cars || (flak && hit.system === flak) ? 'metal' : 'stone',
          force: 2,
          acWaffe: caliber,
        })
      )
        fx(to, to, 'hit', true, 0.14)
    }
    if (result) {
      ctx.hitUntil = ctx.time + 0.19
      if (caliber && ctx.flight?.air()) ctx.flight.feedback?.(result, kills, wreck, art)
    }
    return to
  }
  function shoot(from, dir, options = {}) {
    const { range = 1600, spread = 0, radius = 0, silent = false } = options
    const direction = vector().copy(dir)
    if (spread) direction.add(shot.randomDirection().multiplyScalar(Math.random() * spread)).normalize()
    const hit = ordnance(from, direction, range)
    const to = hit?.point ?? vector().copy(from).addScaledVector(direction, range)
    ctx.infantry.follow?.(from, direction, hit?.distance ?? range, options)
    ctx.infantry.suppress?.(from, to, options, hit?.target)
    fx(from, to, radius > 2 ? 'tank' : 'rifle', silent)
    return impact(to, direction, { ...options, source: from }, hit)
  }
  function hitPlayer(amount, label = 'Treffer', from) {
    if (!['foot', 'vehicle', 'support'].includes(ctx.phase) || ctx.time < ctx.shieldUntil || p.hp <= 0) return
    if (ctx.vehicles.hitConvoy?.(amount, from)) return
    if (ctx.vehicles.current) {
      ctx.vehicles.damage(ctx.vehicles.current, amount, from || p, { incoming: true })
      return
    }
    if (from && ctx.arsenal?.blocked(from)) return
    spielerschaden(p, Math.round(amount))
    ctx.airSound?.cue?.(p.hp ? 'hurt' : 'death')
    if (from) ctx.hitFrom = { x: from.x, z: from.z }
    ctx.lastHit = ctx.time
    if (p.hp <= 0) ctx.die(label)
  }
  return {
    visible,
    clear,
    trace,
    fx,
    shoot,
    ordnance,
    launch,
    impact,
    hitPlayer,
    effectsGroup,
    feldEffekt,
    effects: update,
    inFlight: (art) => rounds.filter((q) => q.options.art === art).length,
  }
}
