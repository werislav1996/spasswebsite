// Solobetrieb. Die Winde versetzt den Spieler selbst oder liefert Material.
// Keine Hilfstruppe und keine Übertragung der Werkhof-Währung in die Welt.
import { windradius87 } from '../../werkhof-flotte87.js'
import { dist, clamp } from './auftraege.js'
import { fuhrpark } from './fahrzeuge-modelle.js'

export function createWinch(ctx) {
  const vehicles = ctx.vehicles
  let job = null,
    humvee,
    loading = false
  function cargo() {
    if (humvee || loading || !ctx.renderer) return
    loading = true
    vehicles.loadCargo()
      .then((body) => {
        humvee = body
        humvee.visible = false
        humvee.name = 'UH-60 · Aussenlast'
        ctx.scene.add(humvee)
      })
      .catch(() => {
        loading = false
      })
  }
  function reject(msg) {
    ctx.airSound?.cue('click')
    ctx.toast(msg)
    return false
  }
  function safe(x, z) {
    const cover = vehicles.space.cover(x, z)
    return (
      ctx.floor.frei(x, z) &&
      !vehicles.contains(x, z) &&
      !ctx.netz.flaeche(x, z) &&
      !['forest', 'water', 'rail'].includes(cover)
    )
  }
  function begin(a, mode) {
    if (job) return reject('Winde in Bewegung')
    const { x, z } = a
    const space = vehicles.space
    const kind = a.art === 'littlebird' ? 'seil' : mode.dienst
    const player = ctx.player
    const fail = () => reject('Kein Platz · Freie Fläche wählen')
    if (kind === 'trupp') {
      const pos = vehicles.invite(x, z)
      if (!pos) return fail()
      ctx.missions.waypoint({ ...pos, name: 'Landeplatz' })
      ctx.toast('Black Hawk im Anflug · Nach der Landung einsteigen')
      ctx.airSound?.cue('hofWinde87')
      return true
    }
    let base, to
    if (kind === 'fracht') {
      // Dieselbe Kollisionsprüfung vor dem Absenken und bei der Übergabe.
      to = space.park({ x, z }, fuhrpark.Humvee)
      if (!to || dist(to, a) > windradius87.fracht) {
        to = space.place(
          { x, z },
          (x, z, yaw) => space.fits(x, z, yaw, fuhrpark.Humvee) && space.clear(x, z, 1.32),
          2,
          windradius87.fracht,
        )
      }
      if (!to) return fail()
      cargo()
    } else {
      if (ctx.phase !== 'support' || vehicles.current) return reject('Winde nur zu Fuss verfügbar')
      if (kind === 'bergung') {
        if (ctx.missions.story) return reject('Bergung nach dem Einsatz verfügbar')
        base = ctx.missions.spawn()
        if (!base) return reject('Zuerst einen Posten sichern')
        if (dist(player, a) > windradius87.bergung)
          return reject('Winde im Umkreis von 22 m um dich auslösen')
        if (player.unten || ctx.netz.flaeche(player.x, player.z)?.y > player.y + 1.7)
          return reject('Freien Himmel suchen')
        to = { x: player.x, y: player.y, z: player.z }
      } else {
        to = safe(x, z) ? { x, z, y: ctx.height(x, z) } : space.place({ x, z }, safe, 1, 10, 1)
        if (!to) return fail()
      }
    }
    // Die Winde hängt unter dem seitlichen Ausstieg. Beim Kartenwechsel
    // bleibt der laufende Auftrag am begonnenen Ort.
    const from = a.optik.clone()
    from.x += Math.cos(a.kurs) * 1.05
    from.z += Math.sin(a.kurs) * 1.05
    from.y -= 0.55
    if (!ctx.visible(from, { ...to, y: to.y + 1.2 })) return reject('Winde blockiert · Freien Anflug wählen')
    job = { id: a.art, kind, to, from, base, start: ctx.time, fraction: 0 }
    ctx.airSound?.cue('hofWinde87')
    ctx.toast(
      kind === 'fracht' ? 'Humvee an der Winde' : kind === 'bergung' ? 'Bergung läuft' : 'Schnellabsetzen',
    )
    return true
  }
  function cancel() {
    if (job?.kind !== 'fracht') job = null
  }
  function update() {
    if (!job) return
    const { to, kind, base, from, start } = job
    const u = clamp((ctx.time - start) / (kind === 'fracht' ? 3.4 : 2.4), 0, 1)
    job.fraction = u * u * (3 - 2 * u)
    if (kind === 'fracht' && humvee) {
      humvee.visible = u < 1 && vehicles.modelReady('Humvee')
      humvee.rotation.y = -to.yaw
      humvee.position.copy(from)
      humvee.position.y -= 4
      humvee.position.lerp(to, job.fraction)
      job.cargo = humvee.visible ? humvee.position : null
    }
    if (u < 1) return
    job = null
    if (kind === 'fracht') {
      const placed = vehicles.supply('Humvee', to.x, to.z, to)
      if (!placed) return reject('Landefläche inzwischen belegt')
      ctx.missions.waypoint({ ...placed, name: 'Humvee' })
      ctx.toast('Humvee abgesetzt')
    } else if (ctx.phase === 'support' && !vehicles.current) {
      if (kind === 'seil' && !safe(to.x, to.z)) return reject('Absetzen abgebrochen · Platz belegt')
      ctx.flight.end()
      if (kind === 'bergung') ctx.travel(base)
      else {
        ctx.clearGround(to)
        ctx.shieldUntil = ctx.time + 2.5
        ctx.dirty()
        ctx.toast('Seil frei · Am Boden')
      }
    }
  }
  return {
    begin,
    update,
    cancel,
    get job() {
      return job
    },
  }
}
