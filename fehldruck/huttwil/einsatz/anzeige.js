import { amLift } from '../westlift.js'
import { ziffern } from '../tageslauf.js'
import { systems, label } from './luft.js'
import { clamp, dist } from './auftraege.js'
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
export function createHud(ctx, host) {
  const { player: p, missions, infantry, vehicles, flight, camera } = ctx
  const btn = (key, name, cls = '') => `<button class="${cls}" data-key="${key}">${name}</button>`
  host.innerHTML = `
 <canvas id="opGlass"></canvas>
 <div class="opGoal"><small id="opLine"></small><b id="opTitle"></b><span id="opZone"></span></div>
 <div class="opTop"><span id="opClock"></span>
   <button data-page="map"><kbd>Tab</kbd> Tablet</button><button data-page="pause" aria-label="Pause"><i class="opPause"></i></button>
 </div>
 <div id="opAlert"></div>
 <div id="opReticle"><i></i></div>
 <div id="opAction"><span></span><button></button></div>
 <div class="opBar"><div><span id="opHealth"></span><meter min="0" max="100" value="100"></meter></div>
 <b id="opWeapon"></b><span id="opAmmo"></span></div>
 <div id="opHeat"></div>
 <div class="opTouch"><div id="opPad"><i></i></div>
 <div class="opKeys">${btn('KeyG', 'Gämse', 'walk')}${btn('KeyB', 'Alt / Seil', 'walk')}${btn('sprint', 'Rennen', 'walk')}${btn('crouch', 'Ducken', 'walk')}
 ${btn('Space', 'Steigen', 'drive')}${btn('ControlLeft', 'Sinken', 'drive')}${btn('KeyQ', 'Sitz', 'drive')}
 ${btn('KeyQ', 'Waffe', 'air')}${btn('KeyV', 'IR', 'air')}${btn('switch', 'Wechsel', 'walk')}
 ${btn('KeyR', 'Laden', 'walk')}${btn('KeyX', 'Modul', 'walk')}${btn('KeyV', 'Optik', 'walk')}</div>
 <div class="opTrigger">${btn('aim', 'Ziel')}${btn('shoot', 'Feuer', 'opFire')}</div></div>`
  const $ = (id) => host.querySelector('#op' + id)
  const write = (node, v) => {
    if (node.textContent !== v) node.textContent = v
  }
  const glass = $('Glass'),
    g = glass.getContext('2d'),
    point = new T.Vector3()
  const touchMedia = matchMedia('(pointer:coarse)')
  const action = $('Action').querySelector('button')
  action.onclick = () => ctx.action()
  function resize() {
    glass.width = innerWidth
    glass.height = innerHeight
  }
  function project(q, h = 1.3) {
    point.copy(q)
    point.y = (q.y ?? ctx.height(q.x, q.z)) + h
    point.project(camera)
    return point.z < 1 && point.z > 0 && Math.abs(point.x) < 1 && Math.abs(point.y) < 1
  }
  const X = () => Math.round(((1 + point.x) * glass.width) / 2)
  const Y = () => Math.round(((1 - point.y) * glass.height) / 2)
  function radar() {
    const landscape = touchMedia.matches && innerHeight <= 560
    const r = landscape ? 36 : innerWidth < 710 ? 39 : 61,
      cx = landscape ? 57 : innerWidth - r - 20,
      cy = landscape ? 129 : r + 69
    g.save()
    g.translate(cx, cy)
    g.fillStyle = '#05161bbb'
    g.strokeStyle = '#c3eae477'
    g.lineWidth = 1
    g.beginPath()
    g.arc(0, 0, r, 0, Math.PI * 2)
    g.fill()
    g.stroke()
    g.clip()
    g.fillStyle = '#bcefe42a'
    g.beginPath()
    g.moveTo(0, 0)
    g.lineTo(-48, -63)
    g.lineTo(48, -63)
    g.fill()
    g.fillStyle = '#fff'
    g.fillRect(-2, -2, 4, 4)
    g.rotate(-p.yaw)
    g.font = 'bold 11px monospace'
    g.fillText('N', -4, -r + 12)
    function dot(v, col, size) {
      const x = ((v.x - p.x) * r) / 96,
        z = ((v.z - p.z) * r) / 96
      g.fillStyle = col
      g.fillRect(x - size / 2, z - size / 2, size, size)
    }
    for (const q of infantry.posts) dot(q, q.captured ? '#87f2ca' : '#ffcf7d', 7)
    for (const u of infantry.units) if (u.hp > 0 && u.spotted > ctx.time) dot(u, '#ff7059', 4)
    for (const v of vehicles.list)
      if (v.hp > 0 && v !== vehicles.current) dot(v, v.hostile ? '#ff7059' : '#87f2ca', 6)
    g.restore()
  }
  let nextScan = 0,
    marks = []
  function scan() {
    if (ctx.time >= nextScan) {
      nextScan = ctx.time + 0.2
      marks = []
      for (const u of [...infantry.units, ...vehicles.list]) {
        if (u.hp <= 0 || u.layer === 'room' || u.hostile === false || !project(u)) continue
        const aim = { x: u.x, y: u.y + 1.32, z: u.z }
        if (!ctx.visible(camera.position, aim)) continue
        u.spotted = ctx.time + 15
        marks.push(u)
      }
    }
    for (const u of marks) {
      if (u.hp <= 0 || !project(u)) continue
      const s = u.hostile ? 11 : 5
      g.strokeStyle = '#ffb080'
      g.lineWidth = 1.6
      g.strokeRect(X() - s, Y() - s, s * 2, s * 2)
    }
  }
  function guide(q) {
    if (!q || dist(q, p) < 5) return
    const visible = project(q, 2.2)
    let x = X(),
      y = Y()
    if (!visible) {
      const yaw = Math.atan2(q.x - p.x, p.z - q.z) - p.yaw
      x = innerWidth / 2 + Math.sin(yaw) * innerWidth * 0.43
      y = innerHeight / 2 - Math.cos(yaw) * innerHeight * 0.32
    }
    x = clamp(x, 42, innerWidth - 42)
    y = clamp(y, 88, innerHeight - 90)
    if (Math.abs(x - innerWidth * 0.5) < 159 && y > innerHeight - 222 && innerHeight > 500)
      y = innerHeight - 222
    g.save()
    g.translate(x, y)
    g.rotate(Math.PI / 4)
    g.strokeStyle = '#ffdb77'
    g.lineWidth = 2.6
    g.fillStyle = '#1320259c'
    g.fillRect(-6, -6, 12, 12)
    g.strokeRect(-6, -6, 12, 12)
    g.restore()
    g.fillStyle = '#101a1ee0'
    g.fillRect(x - 29, y + 12, 58, 17)
    g.fillStyle = '#ffda7c'
    g.font = 'bold 11px monospace'
    g.textAlign = 'center'
    g.fillText(Math.round(dist(q, p)) + ' m', x, y + 24)
  }
  function update(haus) {
    if (ctx.paused) return
    const phase = ctx.phase,
      air = flight.air(),
      flying = ['ride', 'fall', 'chute'].includes(phase)
    const v = vehicles.current,
      zone = infantry.postAt(),
      current = missions.objective()
    const alt = Math.round(p.y - ctx.height(p.x, p.z))
    const status = ctx.arsenal.status
    const touch = touchMedia.matches
    host.dataset.mode = air ? 'air' : flying ? 'flight' : v ? 'drive' : 'walk'
    write(
      $('Line'),
      air ? systems[flight.active].name + '  /  ' + (flight.infrared ? 'IR' : 'Farbe') : missions.title(),
    )
    write(
      $('Title'),
      air
        ? label(flight.mode())
        : flying
          ? { ride: 'Black Hawk', fall: 'Freier Fall', chute: 'Fallschirm' }[phase] + ' · ' + alt + ' m'
          : haus || zone?.name || current?.name || 'Huttwil',
    )
    write(
      $('Zone'),
      air
        ? touch
          ? 'Steuerknüppel · Sensor schwenken'
          : 'WASD · Schwenken  /  Q · Waffe  /  V · IR'
        : flying
          ? missions.entry().name + ' · ' + Math.round(dist(p, missions.entry())) + ' m'
          : zone
            ? stationed(ctx, zone)
            : current
              ? Math.round(dist(p, current)) + ' m bis zum Ziel'
              : missions.bases().length + ' / ' + infantry.posts.length + ' Posten',
    )
    write(
      $('Clock'),
      ziffern(ctx.clock.stunde) + '  ·  ' + missions.bases().length + '/' + infantry.posts.length,
    )
    const prompt = vehicles.prompt()
    const primary = air
      ? phase === 'ac130'
        ? 'F · Zum Black Hawk'
        : 'F · Zurück'
      : phase === 'ride'
        ? 'Leertaste · Abspringen'
        : phase === 'fall'
          ? 'Leertaste · Schirm öffnen'
          : phase === 'chute'
            ? ''
            : prompt
              ? 'E · ' + prompt
              : amLift(p)
                ? 'E · Lift'
                : missions.base()
                  ? 'E · Einsätze'
                  : ''
    write(action, touch ? primary.replace(/^(Leertaste|[FE]) · /, '') : primary)
    action.hidden = !primary
    write(
      $('Action').firstChild,
      air
        ? touch
          ? 'Ziehen · Kamera bewegen'
          : 'Linksklick · Auslösen    Rechtsklick · Zoom'
        : phase === 'chute'
          ? touch
            ? 'Schirm links lenken'
            : 'WASD · Schirm lenken'
          : flying
            ? 'Blick mit Maus oder Wischen'
            : v
              ? touch
                ? ''
                : v.role === 'Pilot'
                  ? 'Leertaste · Steigen   Strg · Sinken   Q · Sitz'
                  : 'Q · Sitz wechseln   WASD · Steuern'
              : p.dachY !== undefined
                ? 'B · Abseilen'
                : touch
                  ? ''
                  : 'G · Gämse   R · Laden   T · Luftunterstützung',
    )
    write($('Health'), v ? 'Fahrzeug ' + Math.ceil((v.hp / v.maxHp) * 100) + ' %' : 'LP ' + Math.ceil(p.hp))
    host.querySelector('meter').value = v ? (v.hp / v.maxHp) * 100 : p.hp
    write($('Weapon'), air ? systems[flight.active].name : v ? v.name : status.name)
    write($('Ammo'), air ? '∞' : v ? v.role : status.reload ? 'Lädt …' : status.ammo + ' / ' + status.reserve)
    write($('Alert'), infantry.alarm ? 'Alarm ' + infantry.alarm + ' / 5' : '')
    $('Reticle').hidden = flying || (!air && !v && status.aim > 0.86)
    $('Reticle').classList.toggle('hit', ctx.hitUntil > ctx.time)
    $('Heat').style.opacity = String(Math.max(0, 1 - (ctx.time - ctx.lastHit) * 1.7))
    const infrared = flight.infrared || (phase === 'foot' && status.thermal)
    ctx.canvas.classList.toggle('opIR', infrared)
    g.clearRect(0, 0, glass.width, glass.height)
    if (infrared) scan()
    if (!air) {
      radar()
      guide(current)
      const a = document.getElementById('anker')
      if (!a.hidden && phase === 'foot') {
        g.strokeStyle = '#92fbed'
        g.lineWidth = 2
        g.beginPath()
        g.arc(
          (parseFloat(a.style.left) * innerWidth) / 100,
          (parseFloat(a.style.top) * innerHeight) / 100,
          8,
          0,
          Math.PI * 2,
        )
        g.stroke()
      }
    }
  }
  return { update, resize }
}
