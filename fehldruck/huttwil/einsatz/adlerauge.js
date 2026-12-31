// Der letzte Konvoi bestimmt die Zahl der Techniker. Der Kontrollpunkt
// merkt sich nur abgeschlossene Abschnitte, keine Verweise auf Weltobjekte.
import { clamp, dist } from './auftraege.js'
import { praezision as sniper } from './arsenal-lager.js'
import { createTrain, escapeDistance } from './adlerauge-zug.js'

const T = globalThis.THREE
const station = 'adlerauge/bahnhof',
  boarding = 'adlerauge/perron',
  signal = 'adlerauge/signal',
  pursuit = 'adlerauge/heli'
const tags = [station, boarding, signal, pursuit]
const angle = (a, b) => Math.atan2(b.x - a.x, a.z - b.z)
const above = (p, h) => new T.Vector3(p.x, p.y + h, p.z)
const armed = (u) => u.hp > 0 && u.mode !== 'depart' && u.mode !== 'withdraw' && !u.remove

export function createEagle(ctx, job) {
  const { infantry, vehicles, player, monument } = ctx
  const count = job.people || 8
  let stage = 0,
    active = false,
    finished = false,
    elapsed = 0,
    initial,
    alarm,
    nextScan,
    closing,
    blocked,
    chopper
  let rail,
    train,
    enemies = [],
    guards = [],
    eye
  const cue = (name) => ctx.airSound?.cue(name)
  const health = () => Math.max(0, Math.ceil((100 * train.hp) / train.maxHp))
  const soldiers = (tag) => infantry.storyAlive(tag)
  const troops = (tag) => [...soldiers(tag), ...vehicles.storyAlive(tag)].filter(armed)
  const see = (a, b) => ctx.visible(a, b)
  const warningTime = () => Math.max(0, Math.ceil((alarm?.at ?? 0) - ctx.time))

  function hit(amount, from) {
    if (!active || finished || train.hp <= 0) return
    const before = health()
    train.hp = Math.max(0, train.hp - amount)
    if (train.hp <= 0 || (before > 50 && health() <= 50) || (before > 20 && health() <= 20)) {
      const end = above(train, 2.6)
      ctx.fx(from || end, end, 'explosion', false, train.hp ? 1.3 : 4)
      // Der Perron liegt unter dem Bahnhofsdach. Erst Treffer auf
      // besetzte Wagen können die Insassen gefährden.
      if (train.hp)
        ctx.toast((rail.casualty() ? 'Techniker verloren' : 'Zug unter Beschuss') + ' · ' + health() + ' %')
    }
  }
  function lose(reason) {
    finished = true
    ctx.die('Adlerauge · ' + reason)
  }
  function focus() {
    // Der Checkpoint liegt neben dem Sockel, mit freier Sicht über den Hang.
    const point = monument.view ?? { x: monument.x - 4, z: monument.z + 3 }
    if (dist(player, monument) > 15 || !see(above(player, 1.68), above(train, 4))) ctx.clearGround(point)
    ctx.shieldUntil = ctx.time + 5
    player.yaw = angle(player, train)
    player.pitch = Math.atan2(train.y + 2.8 - player.y - 1.68, dist(train, player))
  }
  function sight(refresh = false) {
    if (!ctx.model.baumsicht) return
    const here = active && stage && ctx.phase === 'foot' && !ctx.arsenal.remote && dist(player, monument) < 42
    if (!here) {
      if (eye) ctx.model.baumsicht()
      eye = null
      return
    }
    if (!refresh && eye && dist(eye, player) < 4 && Math.abs(eye.y - player.y - 1.4) < 1.5) return
    eye = above(player, 1.4)
    ctx.model.baumsicht(eye, [...rail.views, ...enemies.map((u) => above(u, 1.32))])
  }

  function guardsAt(tag, positions) {
    for (const [x, z, kind, roof = false] of positions) {
      const u = infantry.storySpawn({ x, z, roof }, kind, tag)
      if (!u) continue
      u.spotted = ctx.time + 6
      u.holdSignal = true
      u.yaw = -angle(u, train)
    }
  }
  function attack(x, z, kind, tag, rope = false) {
    const v = vehicles.storyAttack({ x, z, y: ctx.height(x, z) + (kind === 'Apache' ? 42 : 0) }, kind, tag, {
      rope,
    })
    if (!v) return
    v.storyTarget = train
    v.spotted = ctx.time + 6
  }
  function collect() {
    guards = stage === 1 ? troops(station) : stage === 3 ? soldiers(signal) : []
    enemies =
      stage === 1
        ? guards
        : [...guards, ...troops(pursuit), ...troops(boarding).filter((u) => dist(u, train) < 180 || u.mode)]
    for (const u of enemies) {
      u.spotted = ctx.time + 1.3
      if (u.holdSignal && dist(u, player) > 180) {
        // Die Signalwache bleibt auf ihrem Posten. Abgeseilte Soldaten
        // und Kämpfer im Nahbereich folgen weiterhin der normalen KI.
        u.target = null
        u.choose = ctx.time + 0.3
      }
    }
  }
  function begin(n, retry = false) {
    stage = job.checkpoint = n
    elapsed = 0
    alarm = closing = null
    blocked = chopper = false
    nextScan = ctx.time + 2.8
    if (n === 1) {
      guardsAt(station, [
        [-335, -274, 'sniper', true],
        [-307, -273, 'mg'],
        [-264, -290, 'soldat'],
      ])
      ctx.toast(
        sniper(ctx.arsenal.status.id)
          ? 'Bahnhof im Blick · Die markierten Angreifer ausschalten'
          : 'Tablet · Intervention oder Gotthard mit Zielfernrohr wählen',
      )
    } else if (n === 2) {
      guardsAt(boarding, [
        [-383, -274, 'sniper', true],
        [-420, -255, 'sturm'],
      ])
      attack(-343, -298, 'Mi8', boarding, true)
      cue('airValve')
      ctx.toast('Kontrollpunkt · ' + count + ' Techniker steigen ein · Mi-8 im Anflug')
    } else {
      job.missing = rail.crew.people.filter((p) => p.lost).map((p) => p.id)
      guardsAt(signal, [
        [-429, -273, 'mg'],
        [-450, -285, 'sniper', true],
      ])
      blocked = soldiers(signal).length > 0
      cue('coupler')
      ctx.toast('Kontrollpunkt · ' + train.boarded + ' an Bord · Westsignal freikämpfen')
    }
    collect()
    sight(true)
    if (!retry) job.condition = train.hp
    ctx.dirty()
  }
  function start(retry = false) {
    if (active) return
    active = true
    finished = false
    initial = Math.max(1, dist(monument, player))
    stage = retry ? clamp(job.checkpoint || 0, 0, 3) : 0
    rail = createTrain(ctx, count, stage === 3 ? job.missing : [])
    train = rail.current
    train.hit = hit
    if (!stage) {
      job.checkpoint = 0
      ctx.toast('Adlerauge · Gehe zum Soldatendenkmal')
      return
    }
    rail.start(stage === 3)
    train.hp = clamp(job.condition || train.maxHp, Math.ceil(train.maxHp * 0.6), train.maxHp)
    ctx.clearGround(monument.view ?? { x: monument.x - 4, z: monument.z + 3 })
    focus()
    begin(stage, true)
  }
  function stop() {
    if (!active) return
    active = false
    sight()
    rail.stop()
    for (const tag of tags) {
      vehicles.storyClear(tag)
      infantry.storyClear(tag)
    }
    guards = enemies = []
    alarm = null
  }

  // Fahrzeuge benutzen die gewöhnliche Geschütz-KI und train.hit.
  // Ein Schütze zu Fuss kündigt seinen Versuch separat an. Den Schuss
  // verhindern Deckung, Rauch, Betäubung oder der Ausfall des Schützen.
  function line(u) {
    if (!armed(u) || u.stunnedUntil > ctx.time || u.see || dist(u, train) > 175) return
    const from = above(u, 1.42),
      at = above(train, 3.57)
    if (see(from, at)) return { from, at }
  }
  function warn() {
    for (const u of enemies) if (!u.mode && line(u)) return u
  }
  function threat(dt) {
    const now = ctx.time
    if (!alarm) {
      if (now < nextScan) return
      nextScan = now + 0.6
      const u = warn()
      if (!u) return
      alarm = { u, at: now + 8.5 }
      cue('scopeWarn')
    }
    const { u, at } = alarm
    const ray = line(u)
    if (!ray) {
      alarm = null
      nextScan = now + 0.65
      return
    }
    u.lift = Math.min(1, u.lift + dt * 9)
    u.peekUntil = now + 0.3
    u.yaw = -angle(u, ray.at)
    u.pitch = Math.atan2(ray.at.y - ray.from.y, dist(ray.from, ray.at))
    if (now < at) return
    const sound = ctx.airSound?.enemy?.(u.kind === 'sniper' ? 'm82' : 'carbine', ray.from)
    ctx.fx(ray.from, ray.at, 'enemy', !!sound)
    u.shot = now
    hit(23, ray.from)
    alarm = null
    nextScan = now + 1.7
  }

  function update(dt) {
    if (!active || finished || ctx.phase === 'dead') return
    if (stage === 0) {
      if (ctx.phase === 'foot' && dist(player, monument) <= 15 && Math.abs(player.y - monument.y) < 8) {
        rail.start(false)
        focus()
        begin(1)
      }
      return
    }
    elapsed += dt
    sight()
    collect()
    threat(dt)
    if (train.hp <= 0) return lose('Zug zerstört')
    if (train.lost >= count) return lose('Evakuierung gescheitert')
    if (stage === 1) {
      if (!guards.length && elapsed > 2) begin(2)
    } else if (stage === 2) {
      if (closing === null) {
        const ready = rail.board(elapsed)
        if (!ready) return
        closing = elapsed
        cue('airValve')
      }
      rail.door(1 - (elapsed - closing) / 1.4)
      if (!rail.open) begin(3)
    } else {
      if (blocked && !guards.length) {
        blocked = false
        cue('railPoints')
        ctx.toast('Westsignal frei · Abfahrt nach Langenthal')
      }
      if (!chopper && train.travel > 62) {
        chopper = true
        attack(-461, -331, 'Apache', pursuit)
        ctx.toast('Kampfheli aus Westen · Zug schützen')
      }
      if (rail.move(dt, blocked)) {
        finished = true
        ctx.missions.finishStory({ saved: train.boarded, lost: train.lost })
      }
    }
  }
  function objective() {
    if (!active || !stage) return monument
    const u = alarm?.u ?? guards[0] ?? enemies.find((u) => u.kind === 'Apache') ?? enemies[0]
    if (!u) return train
    return { x: u.x, y: u.y + (u.h ? u.h * 0.55 : 1.36), z: u.z, name: u.name || u.role || 'Angreifer' }
  }
  function title() {
    if (!stage) return 'Zu Fuss zum Soldatendenkmal'
    if (alarm) return 'Zug schützen · Schuss in ' + warningTime() + ' s'
    if (stage === 1) return 'Angreifer am Bahnhof ausschalten'
    if (stage === 2)
      return closing === null ? 'Einstieg der Techniker decken' : 'Türen schliessen · Ausfahrt sichern'
    if (blocked) return 'Westsignal freikämpfen'
    if (enemies.some((u) => u.kind === 'Apache')) return 'Kampfheli vom Zug fernhalten'
    return 'Zug bis zur Ausfahrt schützen'
  }
  function status() {
    if (!stage) return 'Adlerauge · Soldatendenkmal'
    const head = 'BLS · ' + health() + ' % · '
    if (stage === 1) return head + guards.length + ' Gegner'
    if (stage === 2) return head + train.boarded + '/' + count + ' an Bord'
    if (blocked) return head + 'Westsignal · ' + guards.length + ' Gegner'
    return head + train.boarded + ' an Bord · ' + Math.ceil(escapeDistance - train.travel) + ' m'
  }
  function progress() {
    if (!stage) return 0.1 * clamp(1 - dist(player, monument) / initial, 0, 1)
    if (stage === 1) return 0.1 + 0.2 * clamp(1 - guards.length / 3, 0, 1)
    if (stage === 2) return 0.3 + (0.3 * (train.boarded + train.lost)) / count
    return 0.6 + (0.4 * train.travel) / escapeDistance
  }
  return { start, stop, update, title, status, objective, progress, train: () => train }
}
