import { createSquad } from './trupp.js'
import { createSoldierHits } from './soldatentreffer.js'
import { world, dist, oben } from './soldatenwelt.js'
import { treppenweg, stufenSchritt } from './soldatenwege.js'
import { soldiersView } from './soldatenbild.js'

const roles = {
  soldat: { name: 'Schütze', hp: 95, range: 83, speed: 3.5, damage: 6, burst: 3, pause: 2.8 },
  sturm: { name: 'Sturmsoldat', hp: 130, range: 66, speed: 4.9, damage: 6, burst: 4, pause: 2.4 },
  mg: { name: 'MG-Schütze', hp: 115, range: 120, speed: 2.8, damage: 5, burst: 6, pause: 3.4 },
  sani: { name: 'Sanitäter', hp: 90, range: 72, speed: 4, damage: 5, burst: 2, pause: 3 },
  funker: { name: 'Funker', hp: 90, range: 94, speed: 3.4, damage: 7, burst: 2, pause: 2.6 },
  sniper: { name: 'Scharfschütze', hp: 90, range: 240, speed: 2.5, damage: 22, burst: 1, pause: 5.4 },
}
const T = globalThis.THREE
const clamp = T.MathUtils.clamp
const armed = (phase) => phase === 'foot' || phase === 'vehicle' || phase === 'support'
const turn = (u, angle, dt) => {
  const diff = angle - u.yaw
  u.yaw += clamp(Math.atan2(Math.sin(diff), Math.cos(diff)), -dt * 5, dt * 5)
}
const toward = (u, p) => Math.atan2(u.x - p.x, u.z - p.z)
const lerp = (a, b, t) => a + (b - a) * Math.min(1, t)

export function createInfantry(ctx) {
  const map = world(ctx),
    { posts, postAt, insideVisible } = map
  const view = soldiersView(ctx)
  const rooms = new Map(ctx.innen.raeume.map((r) => [r.key, r]))
  let naechsteTreppe = 0
  const units = [],
    index = new Map()
  const hits = createSoldierHits(ctx),
    squad = createSquad(ctx, units, roles, map, hits)
  const saved = ctx.saved?.infantry ?? {},
    dead = new Set(saved.dead)
  const changes = new Map((saved.units ?? []).map((u) => [u.id, u]))
  let alarm = 0,
    quiet = 0,
    order = 0,
    serial = saved.serial ?? 0
  for (const p of posts) p.captured = saved.posts?.includes(p.id) ?? false

  function add(id, p, kind, opts = {}, reserve) {
    if (index.has(id)) return index.get(id)
    if (dead.has(id) || (!opts.deployed && map.byId.get(opts.postId)?.captured)) return
    const data = roles[kind] ?? roles.soldat,
      s = reserve ?? changes.get(id)
    const pos = reserve ? p : s ?? p
    const u = {
      id,
      kind,
      order: order++,
      role: data.name,
      maxHp: data.hp,
      hp: s?.hp ?? data.hp,
      x: pos.x,
      y: pos.y,
      z: pos.z,
      home: { x: p.x, y: p.y, z: p.z },
      postId: null,
      layer: 'street',
      ...opts,
      level: s?.level ?? opts.level ?? 0,
      weg: s?.weg?.map((q) => ({ ...q })),
      suche: s?.suche,
      yaw: s?.yaw ?? p.yaw ?? units.length * 2.4,
      pitch: 0,
      stride: 0,
      crouch: 0,
      lift: 0,
      speed: 0,
      stunnedUntil: 0,
      alert: 0,
      spotted: 0,
      shot: -10,
      hurt: -10,
      next: 0,
      burst: 0,
      see: false,
      think: 0,
      choose: 0,
      heal: s?.heal ?? 0,
      lastHeal: -10,
      peekUntil: 0,
      rig: null,
      target: null,
    }
    hits.restore(u, s)
    squad.restore(u, s?.squad)
    index.set(id, u)
    units.push(u)
    return u
  }
  map.populate(add)
  for (const u of changes.values())
    if (u.deployed) {
      add(u.id, u, u.kind, { postId: u.postId, deployed: true })
    }

  function deploy(x, y, z, postId, kind = 'soldat', sourceId, story, reserve) {
    const id = (story ? 'story/' + story + '/' : 'trupp/') + (sourceId ?? ++serial)
    if (index.has(id)) return index.get(id)
    if (dead.has(id)) return
    kind = Object.hasOwn(roles, kind) ? kind : 'soldat'
    const p =
      map.free(
        x,
        z,
        18,
        0,
        (p) =>
          !ctx.vehicles?.contains?.(p.x, p.z) &&
          !units.some((u) => u.hp > 0 && u.layer === 'street' && dist(p, u) < 1.25),
      ) ?? map.free(x, z, 35)
    if (!p) return
    const u = add(id, p, kind, { postId, deployed: true, story }, reserve)
    if (!reserve) {
      u.alert = ctx.time + 10
      u.next = ctx.time + 1.2
      u.yaw = toward(u, ctx.player)
    }
    u.spotted = ctx.time + (reserve?.sichtbar ?? 3)
    ctx.dirty()
    return u
  }

  function storySpawn(q, kind, tag) {
    if (!tag) return
    if (q.wagen) {
      const u = add('story/' + tag + '/' + ++serial, q, kind, { story: tag, layer: 'roof', wagen: true })
      u.next = ctx.time + 2.4
      return u
    }
    if (q.room) {
      const r = rooms.get(q.room)
      const y = r?.boden(...r.lokal(q.x, q.z), q.y)
      if (y == null || Math.abs(y - q.y) > 0.2) return
      return add('story/' + tag + '/' + ++serial, { ...q, y }, kind, {
        deployed: true,
        story: tag,
        layer: 'room',
        postId: q.room,
        level: q.level,
      })
    }
    if (q.roof) {
      const roof = map.lookout({ x: q.x, z: q.z, y: ctx.height(q.x, q.z) }, null, 2300)
      if (roof && !units.some((u) => u.hp > 0 && u.layer === 'roof' && dist(u, roof) < 1.5)) {
        const u = add('story/' + tag + '/' + ++serial, roof, kind, { story: tag, layer: 'roof' })
        u.alert = ctx.time + 12
        u.next = ctx.time + 1.45
        u.yaw = toward(u, ctx.player)
        return u
      }
    }
    return deploy(q.x, q.y, q.z, null, kind, undefined, tag)
  }
  function storyAlive(tag) {
    return units.filter((u) => u.story === tag && u.hp > 0)
  }
  function storyClear(tag) {
    if (!tag) return
    for (let i = units.length - 1; i >= 0; i--) {
      const u = units[i]
      if (u.story !== tag) continue
      squad.forget(u)
      view.release(u)
      index.delete(u.id)
      units.splice(i, 1)
    }
  }

  function enemies(post) {
    return units.filter(
      (u) =>
        u.hp > 0 &&
        (u.layer === 'street'
          ? dist(post, u) <= post.radius
          : u.postId === post.id || (!u.postId && dist(post, u) <= post.radius)),
    )
  }
  function remaining(post) {
    return enemies(post).length + (ctx.vehicles?.threats(post) ?? 0) + (ctx.welt?.sperrt(post) ?? 0)
  }

  function save() {
    return {
      posts: posts.filter((p) => p.captured).map((p) => p.id),
      dead: [...dead],
      serial,
      units: units.flatMap((u) => {
        if (u.hp <= 0 || u.story) return []
        const state = squad.save(u)
        if (
          !state &&
          !u.deployed &&
          u.hp === u.maxHp &&
          !u.heal &&
          !u.weg &&
          Math.abs(u.y - u.home.y) < 0.1 &&
          dist(u, u.home) <= 0.01
        )
          return []
        const { id, kind, hp, x, y, z, yaw, heal, deployed, postId, level, weg, suche } = u
        return [
          {
            id,
            kind,
            hp,
            x,
            y,
            z,
            yaw,
            heal,
            deployed,
            postId,
            level,
            weg: weg?.map((q) => ({ ...q })),
            suche,
            injury: hits.save(u),
            squad: state,
          },
        ]
      }),
    }
  }
  function raycast(from, dir, max = 1600) {
    return hits.raycast(units, from, dir, max)
  }

  function alert(u, duration, source) {
    const until = ctx.time + duration
    const radius = u.kind === 'funker' ? 76 : 24
    for (const ally of units) {
      if (ally.hp <= 0 || dist(ally, u) > radius || Math.abs(ally.y - u.y) > 15) continue
      if (ally.alert <= ctx.time) ally.next = Math.max(ally.next, ctx.time + 0.85 + Math.random() * 0.5)
      ally.alert = Math.max(ally.alert, until)
      if (source && ally.layer === 'room') ally.suche = { x: source.x, y: source.y, z: source.z }
    }
  }
  function damage(u, amount, point, info) {
    if (u.hp <= 0 || !(amount > 0)) return
    const result = hits.damage(u, amount, point, info)
    squad.onDamage(u, point)
    if (result && point && !ctx.fehlAudio) ctx.airSound?.hit?.(u, result)
    u.hurt = ctx.time
    u.spotted = ctx.time + 6
    u.choose = 0
    alert(u, 10)
    if (!u.hp) {
      u.dead = ctx.time
      u.lift = 0
      u.speed = 0
      if (!u.story) dead.add(u.id)
    }
    ctx.dirty()
  }

  // Ein gewöhnlicher Patrouillenschritt bleibt auf der Etage. Ein
  // Stockwerkwechsel läuft auf dem geplanten Weg über das Wendepodest.
  function step(u, x, z, y) {
    const post = map.byId.get(u.postId)
    if (u.layer === 'room') {
      const p = { x, z, ebene: y }
      if (!ctx.floor.valid(x, z, false, y)) return
      const floor = ctx.floor.stand(p)
      if (Math.abs(floor - y) > 0.09 || map.roomAt({ x, z, y: floor })?.key !== u.postId) return
      return floor
    }
    if (post && dist({ x, z }, post) > Math.max(post.radius - 0.8, dist(u, post))) return
    if (!post && dist({ x, z }, u.home) > 25) return
    if (!ctx.floor.frei(x, z)) return
    const floor = ctx.height(x, z)
    if (Math.abs(floor - y) < 0.29) return floor
  }

  // Auch abgestellte Transporter bieten Deckung. Das gerade vom Spieler
  // benutzte Fahrzeug wird vom Fahrzeug-Raycast eigens ausgenommen.
  const ray = new T.Vector3()
  function clearAim(a, b) {
    if (!ctx.visible(a, b)) return false
    ray.subVectors(b, a)
    const distance = ray.length()
    return !ctx.vehicles?.raycast?.(a, ray.normalize(), distance)
  }

  function choose(u, t, enemy, range) {
    const active = u.alert > t,
      room = u.layer === 'room',
      post = map.byId.get(u.postId)
    const approach = post && u.deployed && dist(u, post) > post.radius * 0.78
    const retreat = u.hp < u.maxHp * 0.45 || t - u.hurt < 1.8
    const advance = active && !retreat && (!u.see || (u.kind === 'sturm' && range > 8))
    let best = null,
      bestScore = 0
    const length = room ? 2.4 : active || approach ? 7 : 5
    const start = toward(u, approach ? post : active ? enemy : u.home)
    const cnt = active ? 8 : 5
    for (let i = 0; i < cnt; i++) {
      const a = start + (i * Math.PI * 2) / cnt
      const v = Math.sin(a) * -0.24,
        w = Math.cos(a) * -0.24
      let p = { x: u.x, y: u.y, z: u.z }
      const n = Math.ceil((length * (0.56 + Math.random() * 0.44)) / 0.24)
      for (let j = 0; j < n; j++) {
        const x = p.x + v,
          z = p.z + w,
          y = step(u, x, z, p.y)
        if (y === undefined) break
        p = { x, y, z }
      }
      if (dist(u, p) < 0.9 || dist(enemy, p) < 1.6) continue
      const offset = dist(u.home, p)
      if ((room && Math.abs(u.home.y - p.y) < 0.1 && offset > 3.8) || (!active && !approach && offset > 10))
        continue
      if (
        units.some((o) => {
          const q = o.target || o
          return (
            o !== u && o.hp > 0 && Math.abs(o.y - p.y) < 1.8 && Math.abs(q.x - p.x) < 1.1 && dist(p, q) < 1.1
          )
        })
      )
        continue
      let score = 2 + Math.random()
      if (approach) score += dist(post, u) - dist(post, p)
      else if (!active) score -= offset * 0.18
      else {
        const line = clearAim(oben(p), enemy)
        if (line) {
          // Eine niedrige Mauer lässt sich im Stehen nutzen, im Knien dahinter verschwinden.
          if (!clearAim(oben(p, 0.79), enemy)) score += 6
          else score += retreat ? -2 : 1.8
        } else score += retreat ? 5 : 0
        if (advance) score += 0.56 * (range - dist(p, enemy))
      }
      if (score > bestScore) {
        best = p
        bestScore = score
      }
    }
    u.target = best
    u.choose = t + (best ? (active ? 2.6 : 5) + Math.random() * 2 : 0.85)
  }

  function walk(u, dt, t, enemy, range, patrols) {
    const combat = u.alert > t
    const travelling = u.layer !== 'roof' && (u.kind !== 'mg' || !u.see || u.hp < u.maxHp * 0.6)
    const r = u.layer === 'room' && rooms.get(u.postId)
    // Nur eine gemeldete Position löst die Suche aus. Hinter der Wand
    // bleibt das Ziel am letzten Kontakt, bis jemand erneut Sicht hat.
    if (
      r &&
      combat &&
      !u.see &&
      u.suche &&
      !u.weg &&
      naechsteTreppe <= t &&
      !(u.pruefen > t) &&
      !squad.busy(u) &&
      Math.abs(u.suche.y - u.y) > 1.3 &&
      map.roomAt(u.suche) === r
    ) {
      naechsteTreppe = t + 0.42
      u.pruefen = t + 2.4
      u.weg = treppenweg(r, u, u.suche)
    }
    if (u.weg?.length && r) {
      u.target = u.see || squad.busy(u) ? null : u.weg[0]
    } else {
      if (travelling && u.choose <= t) {
        if (patrols && !combat && !u.see && !u.story && !u.deployed && !u.impact && !squad.busy(u))
          patrols.push(u)
        else choose(u, t, enemy, range)
      }
      if (!travelling) u.target = null
      squad.steer(u)
    }
    const p = u.target
    let speed = 0
    if (p) {
      const d = dist(p, u),
        pace = (combat ? roles[u.kind].speed : 1.25) * squad.pace(u)
      const len = Math.min(d, pace * dt)
      if (d < 0.05) {
        if (u.weg?.[0] === p) {
          u.weg.shift()
          if (!u.weg.length) {
            u.level = p.level
            u.weg = null
            u.choose = 0
            ctx.dirty()
          }
        }
        u.target = null
      } else {
        const x = u.x + ((p.x - u.x) * len) / d,
          z = u.z + ((p.z - u.z) * len) / d
        const y = r && u.weg ? stufenSchritt(r, u, x, z) : step(u, x, z, u.y)
        if (
          y === undefined ||
          ctx.arsenal?.deckt?.(oben(u, 0.66), { x, y: y + 0.66, z }) ||
          (u.layer === 'street' && ctx.vehicles?.contains?.(x, z) && !ctx.vehicles.contains(u.x, u.z))
        ) {
          u.target = null
          u.weg = null
          u.choose = t + 0.5
        } else {
          if (!u.see) turn(u, toward(u, p), dt)
          u.x = x
          u.z = z
          u.y = y
          u.stride += len * 3.8
          speed = pace / 4
        }
      }
    }
    u.speed = lerp(u.speed, speed, dt * 10)
  }

  function observe(u, t, enemy, range) {
    const data = roles[u.kind],
      sniper = u.kind === 'sniper'
    const near = range < 21,
      noisy = ctx.fire && range < 57
    const watching = sniper || Math.cos(toward(u, enemy) - u.yaw) > 0.12
    const kneeling = (ctx.player.eyeHeight ?? 1.68) < 1.25
    const detected = u.alert > t || near || noisy || (watching && (!kneeling || range < data.range * 0.67))
    const was = u.see
    u.see = detected && range < data.range && clearAim(oben(u, 1.49), enemy)
    if (u.see) {
      if (!was) {
        u.next = Math.max(u.next, t + (sniper ? 1.7 : 0.78) + Math.random() * 0.44)
        u.burst = 0
        u.choose = t
      }
      if (!was || u.alert < t + 2) alert(u, 8, ctx.player)
      // Ein Gegner direkt vor dem Spieler ist auch ohne Aufklärung kenntlich.
      if (range < 24) u.spotted = Math.max(u.spotted, t + 1.6)
    } else if (noisy) {
      u.alert = t + 5
      if (u.layer === 'room') u.suche = { x: ctx.player.x, y: ctx.player.y, z: ctx.player.z }
    }
    u.think = t + 0.19 + Math.random() * 0.11
  }

  function fire(u, t, enemy, range, person) {
    const data = roles[u.kind]
    const from = oben(u, 1.35 - u.crouch * 0.5)
    if (!clearAim(from, enemy)) {
      if (u.crouch > 0.25) {
        u.peekUntil = t + 1.8
        return
      }
      u.see = false
      return
    }
    // Einmal auf den gesichteten Punkt anlegen. Folgeschüsse derselben
    // Salve prüfen das Gelände und den aktuellen Körper statt neu zu würfeln.
    if (!u.burst || !u.sight || !!person !== !!u.eskorte) {
      u.sight = enemy.clone()
      u.eskorte = !!person
    }
    const w = squad.profile(u)
    const muendung = u.rig?.muzzle()
    const source = muendung && Number.isFinite(muendung.x + muendung.y + muendung.z) ? muendung : from
    if (!hits.incoming(u, source, u.sight, w, data.range + 6, person)) {
      u.next = t + 0.12
      return
    }
    u.shot = t
    u.spotted = t + 5
    if (++u.burst < w.burst) u.next = t + w.cadence
    else {
      u.next = t + data.pause * (0.8 + Math.random() * 0.4)
      u.burst = 0
    }
    squad.fired(u)
  }

  function update(dt) {
    const t = ctx.time,
      player = ctx.player
    hits.update(dt)
    squad.update(dt)
    const active = armed(ctx.phase) && player.hp > 0
    const focus = ctx.flight?.air() ? ctx.flight.center : null
    const patrols = focus && ctx.flight.active === 'ac' ? [] : null
    const enemy = oben(player, ctx.phase === 'vehicle' ? 1.2 : (player.eyeHeight ?? 1.68) - 0.32)
    // Höchstens eine Wache bindet die Eskorte. Zielhöhe, Deckung und
    // Salven nutzen denselben Schussablauf wie beim Spieler.
    const person = ctx.missions?.story?.schutzperson?.()
    const begleiter = person?.angreifer && oben(person, person.eye)
    let watching = 0,
      contact = 0
    const visible = []
    for (const u of units) {
      if (u.hp <= 0) continue
      const d = dist(u, player)
      if (!u.story && d > (u.kind === 'sniper' ? 265 : 148) && (!focus || dist(u, focus) > 160)) {
        u.see = false
        u.speed = 0
        continue
      }
      if (u.working) continue
      if (u.impulse) {
        const v = u.impulse,
          push = dt * v.speed
        const x = u.x + push * v.x,
          z = u.z + push * v.z
        const y = u.layer === 'roof' ? undefined : step(u, x, z, u.y)
        if (y !== undefined && !ctx.vehicles?.contains?.(x, z)) Object.assign(u, { x, y, z })
        v.speed *= Math.exp(-dt * 7)
        if (v.speed < 0.1) u.impulse = null
      }
      if (u.stunnedUntil > t) {
        u.lift = 0
        u.speed = 0
        u.see = false
        u.crouch = lerp(u.crouch, 0.8, dt * 7)
        continue
      }
      const wechsel = u === person?.angreifer
      const ziel = wechsel ? begleiter : enemy
      const abstand = wechsel ? dist(u, person) : d
      if (!active) u.see = false
      else if (t >= u.think) observe(u, t, ziel, abstand)
      if (active) squad.before(u, dt, enemy, d)
      u.loading = squad.loading(u)
      walk(u, dt, t, enemy, d, active && d <= 148 ? null : patrols)
      const attacking = u.see && active && squad.canShoot(u)
      if (attacking) {
        turn(u, toward(u, ziel), dt)
        u.pitch = Math.atan2(ziel.y - u.y - 1.33, abstand)
        if (t >= u.next && t - u.hurt > 0.26 && u.lift > 0.74 && Math.cos(u.yaw - toward(u, ziel)) > 0.96)
          visible.push(u)
        watching++
      } else if (!u.target) u.yaw += dt * 0.32
      const duck =
        u.peekUntil < t && u.alert > t && !u.target && (!attacking || u.kind === 'mg' || t - u.hurt < 0.85)
      u.crouch = lerp(u.crouch, duck ? 0.89 : 0, dt * 6)
      u.lift = lerp(u.lift, attacking ? 1 : 0, dt * 6)
      if (u.alert > t && d < 115) contact++
    }
    // Beim ersten Schwenk sind die Patrouillen eines ganzen Viertels fällig.
    // Nur die Wegsuche der ruhigen Wachen verteilen. Bewegung, Alarm und
    // Gegenfeuer laufen im normalen Takt. Nach einem weiteren Schwenk ist
    // die Liste automatisch neu, ohne alte Aufträge am vorherigen Ziel.
    if (patrols?.length) {
      patrols.sort((a, b) => dist(a, focus) - dist(b, focus))
      const count = Math.min(patrols.length, 4, Math.ceil(dt * 90))
      for (let i = 0; i < count; i++) {
        const u = patrols[i]
        if (u.choose > t || u.alert > t) continue
        choose(u, t, enemy, dist(u, player))
        squad.steer(u)
      }
    }
    // Eine begrenzte Zahl gleichzeitiger Salven vermeidet einen sofort tödlichen Kreuzbeschuss.
    visible.sort((a, b) => a.next - b.next)
    for (const u of visible) {
      if (ctx.phase === 'dead' || !player.hp) break
      if (!u.burst && units.filter((a) => a.hp > 0 && t - a.shot < 1.2 && a !== u).length >= 3) continue
      if (!squad.canShoot(u)) continue
      if (u === person?.angreifer) fire(u, t, begleiter, dist(u, person), person)
      else fire(u, t, enemy, dist(u, player))
    }
    const level = active ? Math.min(5, Math.ceil((contact + 2 * watching) / 4)) : 0
    if (level >= alarm) {
      alarm = level
      quiet = t
    } else if (t - quiet > 2) {
      alarm--
      quiet = t
    }
    view.draw(units, t)
    if (
      (ctx.phase === 'foot' || ctx.phase === 'vehicle') &&
      player.hp > 0 &&
      !ctx.missions?.story &&
      !ctx.haken?.fahrt &&
      !ctx.lift
    ) {
      const post = postAt()
      if (post && !post.captured) {
        const defenders = enemies(post)
        // Letzte Verteidiger bleiben beim Räumen auch hinter einer Fassade auf der Karte.
        if (defenders.length <= 3) for (const u of defenders) u.spotted = Math.max(t + 4, u.spotted)
        if (!defenders.length && !ctx.vehicles?.threats(post) && !ctx.welt?.sperrt(post)) {
          post.captured = true
          ctx.onCapture(post)
          ctx.dirty()
        }
      }
    }
  }
  view.vorbereiten(units, ctx.time)
  return {
    posts,
    units,
    save,
    update,
    raycast,
    damage,
    deploy,
    reserve(u) {
      const { x, y, z, hp, yaw, kind, heal } = u
      const sichtbar = Math.max(0, u.spotted - ctx.time)
      return { x, y, z, hp, yaw, kind, heal, sichtbar, injury: hits.save(u), squad: squad.save(u) }
    },
    storySpawn,
    storyAlive,
    storyClear,
    foto: view.foto,
    gefecht: hits.state,
    suppress: squad.suppress,
    follow: hits.follow,
    pressure: hits.pressure,
    postAt,
    insideVisible,
    remaining,
    enemies,
    get alarm() {
      return alarm
    },
  }
}
