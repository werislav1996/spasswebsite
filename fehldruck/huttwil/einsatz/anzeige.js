import { amLift } from '../westlift.js'
import { instrumente } from '../../swiss-cockpit.js'
import { raute } from '../../swiss-auftrag-bild.js'
import { dist } from './auftraege.js'
import { minikartenUI } from './minikarte-ui.js'
const T = globalThis.THREE
export function stationed(ctx, post) {
  if (post.captured && ctx.infantry.remaining(post) === 0) return 'Gesichert'
  const units = ctx.infantry.enemies(post)
  const list = []
  function count(name, n) {
    if (n) list.push(n + '× ' + name)
  }
  for (const level of [-1, 0, 1, 2, 3, 4, 5]) {
    count(
      level < 0 ? 'UG' : level === 0 ? 'EG' : level === 1 ? 'OG' : 'OG ' + level,
      units.filter((u) => u.layer === 'room' && u.level === level).length,
    )
  }
  count('Dach', units.filter((u) => u.layer === 'roof').length)
  count('draussen', units.filter((u) => u.layer === 'street').length)
  const cars = ctx.vehicles.threats(post)
  count(cars === 1 ? 'Fahrzeug' : 'Fahrzeuge', cars)
  return list.join(' · ') || 'Vor Ort sichern'
}

// Das Overlay gehört FEHLDRUCK. Huttwil liefert nur den wechselnden
// Auftrag, die Kartenkontakte, Sitzplätze und die Auswahl am Absprung.
export function createHud(ctx) {
  const { player: p, missions: m, flight, vehicles, infantry, camera, state: s } = ctx
  const ort = s.huttwil
  const $ = (id) => document.getElementById(id)
  const game = $('game'),
    tablet = $('tabletTaste10')
  const minikarte = minikartenUI(ctx)
  const ray = new T.Vector3()
  let scanAt = 0
  function sync() {
    const phase = ctx.phase,
      air = flight.air()
    const v = phase === 'vehicle' ? vehicles.current : null,
      gun = v && vehicles.gunStatus()
    const konvoi = !!v?.convoy,
      pilot = v?.role === 'Pilot'
    ort.fahrt = v
      ? {
          konvoi,
          pilot,
          fahren: !konvoi && (pilot || v.role === 'Fahrer'),
          bewaffnet: konvoi || pilot || v.role === 'Schütze',
          alt: konvoi || gun.alt,
          wechsel: konvoi
            ? ['Granatwerfer', 'Minigun', 'Schweres MG'][ctx.turret?.status()?.index ?? 0]
            : 'Waffe',
          panzer: v.kind === 'Steinbock' && v.role === 'Schütze',
          waerme: ctx.vehicleIR,
          stufe: gun.zoom,
          zoom: gun.zoom || ctx.aim,
        }
      : null
    ort.sprung = ['ride', 'fall', 'chute'].includes(phase) ? phase : null
    s.hof = air ? flight.hof : null
    game.classList.toggle('werkhof', air)
    game.classList.toggle('hofLuft', air)
    game.classList.toggle('hofPredator', air && flight.active === 'predator')
    game.classList.toggle('opBord', ctx.mobile && air && flight.active === 'ac')
    game.classList.toggle('opFahrt', !!v)
    game.classList.toggle('opSprung', !!ort.sprung)
    if (air && $('hofSystem').textContent !== flight.headline) $('hofSystem').textContent = flight.headline
    tablet.hidden = s.mode !== 'play' || !$('weaponWheel').hidden
    const action = (text, icon) => ({ key: 'morgenrot', text, icon, count: 1, index: 1 })
    const prompt = vehicles.prompt()
    ort.aktion = air
      ? action(phase === 'ac130' ? 'Zum Heli' : 'Zurück', 'exit')
      : phase === 'ride'
        ? action('Abspringen', 'jump')
        : phase === 'fall'
          ? action('Schirm', 'jump')
          : ctx.arsenal.remote
            ? action('Zurück', 'exit')
            : ctx.haken.fahrt
              ? action('Lösen', 'hook')
              : prompt
                ? action(prompt, v ? 'exit' : 'hand')
                : phase !== 'foot' || ctx.lift
                  ? null
                  : amLift(p)
                    ? action('Lift', 'lift')
                    : m.base()
                      ? action('Einsätze', 'hand')
                      : p.dachY !== undefined
                        ? action('Abseilen', 'hook')
                        : null
    if (phase === 'foot' && !ctx.lift && !ctx.haken.fahrt && !ctx.arsenal.remote) {
      ort.aktion = ctx.arsenal.ablage() ?? ort.aktion
    }
    const nutzen = !air && !ctx.arsenal.remote && !ctx.haken.fahrt && m.story?.prompt?.()
    if (nutzen) ort.aktion = action(nutzen, 'hand')
    const q = m.objective(),
      mission = m.title(),
      story = m.story
    const ziel = q ? [q.x, (q.y ?? ctx.height(q.x, q.z)) + 1.5, q.z] : null
    const name = q?.name || 'Huttwil'
    const station = infantry.postAt()
    const status = ort.sprung
      ? { ride: 'Black Hawk', fall: 'Freier Fall', chute: 'Fallschirm' }[phase] +
        ' · ' +
        Math.round(p.y - ctx.height(p.x, p.z)) +
        ' m'
      : story
        ? story.status()
        : station && !station.captured
          ? station.name + ' · ' + stationed(ctx, station)
          : q
            ? name + ' · ' + Math.round(dist(p, q)) + ' m'
            : m.bases().length + ' / ' + infantry.posts.length + ' Posten'
    const text = ort.sprung
      ? status
      : story
        ? story.status() + ' · ' + name
        : mission + (q ? ' · ' + name : '')
    ort.auftrag = [
      text,
      ziel,
      text,
      'huttwil/' + phase + '/' + (m.current?.kind || 'frei') + '/' + name,
      status,
    ]
    ort.alarm = infantry.alarm
    s.alert = infantry.alarm ? 2 : 0
    if (ctx.time < ctx.hitUntil) s.hit = s.t
    if (ctx.hitFrom && ctx.time - ctx.lastHit < 1) {
      s.p.hurt = s.t - (ctx.time - ctx.lastHit)
      s.p.from = Math.atan2(ctx.hitFrom.x - p.x, p.z - ctx.hitFrom.z)
    }
  }
  function scan() {
    if (ctx.time < scanAt) return
    scanAt = ctx.time + 0.2
    for (const u of [...infantry.units, ...vehicles.list]) {
      if (u.hp <= 0 || u.layer === 'room' || u.hostile === false) continue
      const b = { x: u.x, y: u.y + 1.32, z: u.z }
      ray.copy(b).project(camera)
      if (Math.max(Math.abs(ray.x), Math.abs(ray.y), Math.abs(ray.z)) <= 1 && ctx.visible(camera.position, b))
        u.spotted = ctx.time + 15
    }
  }
  function cockpit(c, w, h) {
    const v = vehicles.current,
      gun = vehicles.gunStatus(),
      turm = ctx.turret?.status()
    const aktiv = ort.fahrt.bewaffnet
    const tank = v.kind === 'Steinbock' && aktiv && !turm,
      heli = ort.fahrt.pilot || (aktiv && ['UH60', 'Mi8', 'Apache'].includes(v.kind))
    const art = tank ? 'tank' : heli ? 'heli' : 'car'
    const g = v.station.tubes[v.station.slot]
    const modell = {
      id: art === 'car' ? (v.station.slot || turm ? 'car2' : 'car1') : art,
      kind: art,
      hp: v.hp,
      maxHP: v.maxHp,
      speed: v.speed || 0,
      y: v.y - ctx.height(v.x, v.z),
      yaw: v.yaw,
      turret: v.aim ?? p.yaw,
      pitch: v.elevation ?? p.pitch,
      pull: v.recoil || 0,
      hit: v.hit ?? -100,
      antrieb: v.station,
      waerme: ctx.vehicleIR,
      stufe: v.station.zoom,
      zoom: !!ort.fahrt.zoom,
      secondary: v.station.slot === 1,
      reload: turm?.reload ?? g.reload,
      heat: turm?.heat ?? g.heat,
      hot: turm?.hot ?? g.hot,
      zweitwaffe: v.station.tubes[1 - v.station.slot],
      dach: art === 'car' && aktiv ? { blockiert: !!v.waffenausfall } : null,
    }
    const info = turm
      ? turm.name + ' · ' + turm.ammo + '/' + turm.capacity + (turm.hint ? ' · ' + turm.hint : '')
      : aktiv
        ? gun.name + ' · ' + gun.text
        : v.role
    const daten = { width: w, height: h, titel: v.name, munition: gun.damage || info }
    if (tank) daten.d = ctx.trace(camera.position, camera.getWorldDirection(ray), 450)
    const sw = { ride: { schuss: 1, zeit: s.t, treffer: s.hit }, konvoi: [] }
    c.save()
    instrumente(c, { sw, t: s.t, p }, modell, null, camera, ray, ctx.options, daten)
    c.restore()
  }
  function instrument(c, w, h, project, text) {
    if (!flight.air() && (ctx.arsenal.status.thermal || ctx.vehicleIR)) scan()
    if (flight.air()) {
      flight.draw(c, w, h, project, text)
      return
    }
    if (ort.fahrt) cockpit(c, w, h)
    if (ort.fahrt || ort.sprung) {
      const ziel = ort.auftrag[1]
      if (ziel && !ort.fahrt?.konvoi) {
        const [x, y, z] = ziel,
          q = { x, y, z }
        raute(c, camera, q, project(q), w, h, 0, text, s, ort.aktion)
      }
      return
    }
    if (ctx.anker && !ctx.arsenal.remote && s.w.aim < 0.4) {
      const q = project(ctx.anker.haken)
      if (q.visible) text('◇', q.x, q.y, 20, '#84f2e4')
    }
  }
  function update() {
    sync()
    ctx.hud.draw(s, ctx.options, ctx.mobile, { instrumente: instrument })
    // Erst nach dem FEHLDRUCK-HUD stehen die aktiven Touchflächen fest.
    // Auch bei Fernsteuerung aus einem Fahrzeug bleibt das Flugbild frei.
    const fahrt = ctx.phase === 'vehicle' && !!vehicles.current
    const sichtbar =
      (ctx.phase === 'foot' || fahrt) &&
      !ctx.arsenal.remote &&
      s.mode === 'play' &&
      !ctx.paused &&
      $('weaponWheel').hidden
    minikarte.update(sichtbar, fahrt ? 150 : 75)
  }
  return { sync, update, verbergen: () => minikarte.update(false), dispose: minikarte.dispose }
}
