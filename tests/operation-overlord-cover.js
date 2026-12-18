import { pt, dist, bearing } from '../operation-overlord/campaign.js';
import { stationFrame } from '../operation-overlord/mount-frame.js';
import { approaches } from '../operation-overlord/coast.js';
import { navigation } from '../operation-overlord/navigation.js';

// Run against a fresh chapter-one world. These are geometry tests, not a pilot:
// no actor or gun is repositioned. Each shot follows the real bore-to-eye segment.
export function coverChecks(g) {
  const w = g.world, s = g.s, guns = s.actors.filter(a => a.station);
  function check(ok, detail) { if (!ok) throw new Error('Deckung: ' + detail); }
  check(s.ch === 1 && guns.length === 4, 'vier besetzte Stellungen erwartet');
  const samples = {};
  function volley(label, x, z, height, expected, surface) {
    const to = pt(x, z, height);
    check(!w.blocked(x,z), label + ' liegt in einem Hindernis');
    let hits = 0;
    const impacts = [];
    for (const a of guns) {
      const { pivot } = stationFrame(a);
      const yaw = bearing(pivot, to), pitch = Math.atan2(to.y - pivot.y, dist(pivot,to));
      const { muzzle, direction } = stationFrame({ ...a, yaw, pitch });
      const reach = Math.hypot(muzzle.x - x, muzzle.y - to.y, muzzle.z - z);
      check(w.sight(pivot, muzzle), label + ' blockierte Waffenachse ' + a.x);
      const impact = w.ray(muzzle, direction, reach);
      if (!impact.hit) hits++;
      else impacts.push(impact.hit.vehicle?.id || impact.hit.mat);
      check(w.sight(muzzle, to) === !impact.hit, label + ' Sicht und Treffer widersprechen sich');
      check(impact.distance <= reach, label + ' Schuss über Ziel hinaus');
    }
    check(hits === expected, label + ' ' + hits + '/4, ' + impacts);
    if (surface) check(impacts.every(m => m === surface), label + ' falsche Oberfläche ' + impacts);
    samples[label] = hits;
  }
  volley('open', 0, -24, 1.61, 4);
  volley('westStanding', -6, -18, 1.61, 4);
  volley('westCrouching', -6, -18, 1.06, 0, 'sand');
  volley('eastCrouching', 7, -18, 1.06, 0, 'sand');
  volley('craterStanding', 7.5, -53, 1.61, 4);
  volley('craterProne', 7.5, -53, 0.47, 0, 'earth');
  volley('concrete', 12, -35, 1.06, 0, 'stone');
  volley('wreck', -13, -51, 1.61, 0, 'wreck-12');
  volley('shingle', -3, -89, 1.06, 0, 'sand');
  const axis = { x:0, y:0, z:-1 };
  for (const [origin,direction,range] of [
    [{ x:NaN, y:1, z:0 }, axis, 1],
    [pt(0,0,1), { ...axis, z:Infinity }, 1],
    [pt(0,0,1), axis, NaN],
  ]) {
    let rejected = false;
    try { w.ray(origin, direction, range); }
    catch (e) { rejected = e instanceof TypeError && e.message.includes('Strahl'); }
    check(rejected, 'Ungültiger Strahl wurde nicht abgewiesen');
  }
  const post = pt(-3,-10,0.84), steel = dx => w.ray({ ...post, x:post.x + dx, z:-6 }, axis, 8);
  check(steel(0).hit?.mat === 'metal', 'Stahlprofil');
  check(!steel(0.48).hit && w.blocked(-2.52,-10), 'Lücke neben dem Stahlprofil');
  check(w.blocked(4,-104) && !w.blocked(4,-102.45), 'Truppplatz am Draht');
  check(w.sight(pt(-8.25,-196.2,1.61),pt(6,19,1.9)), 'Blick vom Beobachtungsschlitz zum Meer');
  const nav = navigation((x,z) => !w.blocked(x,z));
  for (const lane of approaches) {
    let at = [0,9];
    for (const waypoint of lane) {
      const route = nav.route(...at, ...waypoint);
      check(route.length && route.at(-1).every((n,i) => Math.abs(n - waypoint[i]) < 0.02),
        'nicht begehbar ' + at + ' → ' + waypoint);
      at = waypoint;
    }
  }
  return { directHitsOutOfFour:samples, steelHitsOutOfTwo:1, passableLanes:approaches.length };
}
