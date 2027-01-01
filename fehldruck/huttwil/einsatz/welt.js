import { byDistance, dist } from './auftraege.js'

const stufen = [1, 5, 10, 15, 20]
const alarmfahrzeuge = [null, null, 'Humvee', 'Mi8', 'Steinbock', 'Apache']
const angriffTag = 'welt/angriff'
const alarmTag = 'welt/alarm'
const imEinsatz = (v) => v.hostile && v.hp > 0 && v.mode !== 'withdraw' && v.mode !== 'depart'

// Nur während des freien Spiels läuft die Uhr. Für einen Auftrag verlassen die
// beiden Trupps die Szene. Auch eine halbe Abseilbewegung bleibt speicherbar.
export function feldzug(ctx, alt = {}) {
  const { infantry: armee, vehicles: autos, missions: m, flugabwehr, besatzung, versorgung } = ctx
  const { posts } = armee
  const besetzt = () => posts.filter((q) => !q.captured)
  const flak = () => flugabwehr.list.filter((q) => q.hp <= 0).length
  const stand = {
    hauptposten: null,
    rekord: 0,
    befreit: false,
    verteidigt: 0,
    verloren: 0,
    abgefangen: 0,
    geliefert: 0,
    rueckerobert: 0,
    ...alt.stand,
  }
  const verloren = new Set(alt.verloren)
  let nachschubIn = alt.nachschubIn ?? 35,
    angriffIn = alt.angriffIn ?? 120,
    alarmIn = alt.alarmIn ?? 0,
    alarmZeit = alt.alarmZeit ?? 0,
    angriff = alt.angriff ?? null,
    hilfe = alt.hilfe ?? null,
    pausiert = true

  function fortschritt() {
    const basen = m.bases()
    if (!m.get(stand.hauptposten)?.captured) stand.hauptposten = basen[0]?.id ?? null
    stand.rekord = Math.max(stand.rekord, basen.length)
    if (basen.length === posts.length) stand.befreit = true
    return basen
  }
  fortschritt()

  function erobert(q) {
    if (verloren.delete(q.id)) stand.rueckerobert++
    const vorher = stand.rekord
    const anzahl = fortschritt().length
    if (anzahl === posts.length) {
      if (angriff) beenden(true)
      return 'Huttwil befreit · Alle ' + anzahl + ' Posten sind unter deiner Kontrolle.'
    }
    if (anzahl === 1) return 'Dein Hauptposten ist sicher. Weitere Posten können angegriffen werden.'
    if (anzahl > vorher && stufen.includes(anzahl)) {
      angriffIn += 60
      return 'Etappenziel erreicht · ' + anzahl + ' Posten. Eine Minute mehr bis zum nächsten Gegenangriff.'
    }
    return ''
  }

  function lage() {
    const jetzt = m.bases().length
    return {
      ...stand,
      jetzt,
      gesamt: posts.length,
      flak: flak(),
      stellungen: flugabwehr.list.length,
      ziel: stufen.find((n) => n > jetzt && n < posts.length) ?? posts.length,
      angriff: angriff ? m.get(angriff.postId) : null,
      rest: Math.ceil(angriff?.rest ?? 0),
      hilfe: hilfe ? m.get(hilfe.postId) : null,
      alarm: hilfe?.stufe,
      pausiert: !!m.current,
    }
  }

  function trupp(aktion, tag) {
    if (!aktion || aktion.reserve) return aktion
    const leute = armee.storyAlive(tag).map(armee.reserve)
    const wagen = autos
      .storyAlive(tag)
      .filter(imEinsatz)
      .map((v) => JSON.parse(JSON.stringify({ ...v, stunnedUntil: 0, bumpUntil: 0 })))
    return { ...aktion, reserve: { leute, wagen } }
  }
  function entfernen(tag) {
    autos.storyClear(tag)
    armee.storyClear(tag)
  }
  function fortsetzen(aktion, tag) {
    if (!aktion?.reserve) return
    for (const v of aktion.reserve.wagen) autos.fortsetzen(v)
    for (const q of aktion.reserve.leute)
      armee.deploy(q.x, q.y, q.z, aktion.postId, q.kind, undefined, tag, q)
    delete aktion.reserve
  }
  function pause() {
    if (!pausiert) {
      angriff = trupp(angriff, angriffTag)
      hilfe = trupp(hilfe, alarmTag)
      entfernen(angriffTag)
      entfernen(alarmTag)
      besatzung.stop()
    }
    versorgung.pause()
    flugabwehr.update(0, false)
    pausiert = true
  }
  function resume() {
    const basen = fortschritt()
    if (
      angriff &&
      (!m.get(angriff.postId)?.captured || basen.length < 2 || angriff.postId === stand.hauptposten)
    ) {
      angriff = null
      angriffIn = 150
    }
    if (hilfe && m.get(hilfe.postId)?.captured) hilfe = null
    fortsetzen(angriff, angriffTag)
    fortsetzen(hilfe, alarmTag)
    versorgung.resume()
    pausiert = false
  }

  function konvoi(dt, feind) {
    if (versorgung.aktiv) {
      const ende = versorgung.update(dt)
      if (!ende) return
      nachschubIn = 110
      if (ende.art === 'abgefangen') {
        stand.abgefangen++
        angriffIn += 55
        ctx.toast('Nachschub abgefangen · Gegenangriff um 55 s verzögert')
      } else if (ende.art === 'angekommen') {
        stand.geliefert++
        angriffIn = Math.min(angriffIn, Math.max(30, angriffIn - 25))
        ctx.toast('Verstärkung eingetroffen · ' + m.get(ende.nach).name)
      }
      ctx.dirty()
    } else if (feind >= 2 && (nachschubIn -= dt) <= 0) {
      nachschubIn = 40
      versorgung.start()
      if (versorgung.aktiv) {
        ctx.toast('Nachschub nach ' + m.get(versorgung.aktiv.nach).name + ' · Tablet › Karte')
        ctx.dirty()
      }
    }
  }

  function ueberfall(basen) {
    const ziele = basen.filter((p) => p.id !== stand.hauptposten).sort(byDistance(ctx.player))
    const index = stand.verloren + stand.verteidigt
    const post = ziele[index % Math.min(3, ziele.length)]
    const anzahl = basen.length >= 10 ? 6 : 4
    let gruppe = 0
    for (let i = 0; i < anzahl; i++) {
      const winkel = 2 * Math.PI * (i / anzahl + index * 0.127)
      const x = post.x + post.radius * Math.cos(winkel) * 0.9
      const z = post.z + post.radius * Math.sin(winkel) * 0.9
      if (
        armee.deploy(x, ctx.height(x, z), z, post.id, ['sturm', 'soldat', 'mg'][i % 3], undefined, angriffTag)
      )
        gruppe++
    }
    if (!gruppe) {
      angriffIn = 45
      return
    }
    const typ = ['Humvee', 'Mi8', 'Steinbock'][index % 3]
    autos.verstaerkung(post, typ, angriffTag, typ === 'Mi8')
    angriff = { postId: post.id, rest: 120 }
    angriffIn = 220 + 15 * flak()
    ctx.toast(post.name + ' unter Angriff · 120 s · Tablet › Einsätze')
    ctx.dirty()
  }

  // Ein beschädigter Heli muss noch abstürzen. Lebende Verteidiger eines
  // verlorenen Ortes behalten ihre Position und ihre verbleibenden Trefferpunkte.
  function entlassen(tag, halten) {
    for (const v of autos.list) {
      if (v.story === tag && (halten || !imEinsatz(v))) v.story = null
    }
    for (const u of armee.units) {
      if (u.story === tag && (halten || u.hp <= 0)) u.story = null
    }
    entfernen(tag)
  }
  function beenden(gehalten) {
    const post = m.get(angriff.postId)
    if (gehalten) {
      stand.verteidigt++
      ctx.toast(post.name + ' verteidigt')
    } else {
      stand.verloren++
      verloren.add(post.id)
      post.captured = false
      m.verlust(post)
      ctx.toast(post.name + ' verloren · Im Tablet erneut markieren')
    }
    entlassen(angriffTag, !gehalten)
    angriff = null
    ctx.dirty()
  }
  function verteidigung(dt, basen) {
    const laeuft = !!angriff
    if (!laeuft && basen.length > 1 && basen.length < posts.length && (angriffIn -= dt) <= 0) ueberfall(basen)
    if (!angriff) return null
    const post = m.get(angriff.postId)
    const gegner = armee.storyAlive(angriffTag)
    const fahrzeuge = autos.storyAlive(angriffTag).filter(imEinsatz)
    const vorher = angriff.rest
    if (laeuft) angriff.rest -= dt
    if (vorher > 30 && angriff.rest <= 30) ctx.toast(post.name + ' · Noch 30 s zur Verteidigung')
    if ((!gegner.length && !fahrzeuge.length) || angriff.rest <= 0) {
      const drinnen = (q) => dist(post, q) <= post.radius && q.y - ctx.height(q.x, q.z) < 4
      beenden(!gegner.some(drinnen) && !fahrzeuge.some(drinnen))
      return null
    }
    return { post, gegner, einsatz: angriff }
  }
  function sperrt(post) {
    if (!hilfe || pausiert) return 0
    return autos.list.filter(
      (v) => v.story === alarmTag && imEinsatz(v) && (post.id === v.postId || dist(v, post) <= post.radius),
    ).length
  }
  function alarm(dt, feind) {
    if (hilfe) {
      hilfe.rest -= dt
      const post = m.get(hilfe.postId)
      const aktiv = sperrt(post) || armee.storyAlive(alarmTag).length
      if (!aktiv || post.captured || hilfe.rest <= 0) {
        entlassen(alarmTag, !!aktiv && !post.captured)
        hilfe = null
        alarmIn = 75
        ctx.dirty()
      }
      return
    }
    alarmIn = Math.max(0, alarmIn - dt)
    const stufe = armee.alarm
    if (!feind || angriff || alarmIn || !alarmfahrzeuge[stufe]) {
      alarmZeit = 0
      return
    }
    alarmZeit += dt
    if (alarmZeit < 10) return
    const post = besetzt().sort(byDistance(ctx.player))[0]
    if (dist(ctx.player, post) > 210) return
    alarmZeit = 0
    const v = autos.verstaerkung(post, alarmfahrzeuge[stufe], alarmTag, stufe === 3)
    if (v) {
      hilfe = { postId: post.id, rest: 100, stufe }
      ctx.toast('Alarm ' + stufe + ' · ' + v.name + ' bei ' + post.name)
      ctx.dirty()
    } else alarmIn = 20
  }

  function update(dt) {
    // Ein Absprung aus einem selbst geflogenen Heli lässt die laufenden
    // Fahrten und Angreifer sichtbar. Beim ersten Absprung gibt es noch keine Basis.
    if (m.current || !['foot', 'vehicle', 'support', 'fall', 'chute'].includes(ctx.phase)) {
      if (!pausiert) pause()
      return
    }
    const basen = m.bases()
    if (!basen.length) return
    if (pausiert) resume()
    const feind = posts.length - basen.length
    flugabwehr.update(dt, true)
    if (ctx.phase === 'dead') return
    konvoi(dt, feind)
    versorgung.streife(dt)
    const schutz = verteidigung(dt, basen)
    besatzung.update(dt, schutz)
    alarm(dt, feind)
  }

  function ziele() {
    if (m.current || !m.bases().length) return []
    const punkte = []
    const q = versorgung.ziel()
    if (q)
      punkte.push({
        x: q.x,
        y: q.y,
        z: q.z,
        name: q.name,
        welt: 'konvoi/' + versorgung.aktiv.wagen,
        info: 'Nachschub nach ' + m.get(versorgung.aktiv.nach).name + ' · Ziel folgt dem Transporter',
      })
    const streife = versorgung.streifenziel()
    if (streife)
      punkte.push({
        x: streife.x,
        y: streife.y,
        z: streife.z,
        name: streife.name,
        welt: 'streife/' + streife.id,
        info: 'Bewaffnete Patrouille · Ziel folgt dem Fahrzeug',
      })
    for (const f of flugabwehr.list) {
      if (f.hp <= 0) continue
      punkte.push({
        x: f.x,
        y: f.y,
        z: f.z,
        name: f.name,
        welt: 'flak/' + f.id,
        range: f.range,
        info: 'Flugabwehr · ' + Math.ceil((100 * f.hp) / f.maxHp) + ' % · Reichweite ' + f.range + ' m',
      })
    }
    return punkte
  }

  function save() {
    return {
      stand: { ...stand },
      verloren: [...verloren],
      nachschubIn,
      angriffIn,
      alarmIn,
      alarmZeit,
      angriff: trupp(angriff, angriffTag),
      hilfe: trupp(hilfe, alarmTag),
      versorgung: versorgung.save(),
      flugabwehr: flugabwehr.save(),
    }
  }

  if (m.current) pause()
  return {
    erobert,
    update,
    pause,
    save,
    lage,
    sperrt,
    ziele,
    ziel: (id) => ziele().find((q) => q.welt === id),
    dispose() {
      pause()
      flugabwehr.dispose()
    },
  }
}
