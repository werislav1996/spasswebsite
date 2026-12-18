// One set of mechanical dimensions (metres) for simulation and world models.
// Local origin: the trunnion at barrel height. The bore points down -Z.
import { mounts, pt, clamp } from './campaign.js';

export const bearings = {
  nest:   { height: 1.39, anchor: .473, barrel: .747, sight: .067, back: .71, eye: .198, port: .062 },
  aa:     { height: 1.39, anchor: .425, barrel: 2.1, sight: .182, back: .86, eye: .33, port: .153, offset: -.19 },
  rear:   { height: 1.94, anchor: .558, barrel: 1.092, sight: .114, back: .87, eye: .267, port: .099 },
  bridge: { height: 1.39, anchor: .321, barrel: .645, sight: .074, back: .68, eye: .201, port: .069 },
};

// YXZ, as on the jeep model. Keep the simulation independent of WebGL and
// transform the relative turntable yaw *after* the chassis rotation.
function rotate(x, y, z, yaw, pitch, roll) {
  const c = Math.cos(roll), r = Math.sin(roll), h = Math.sin(pitch), f = Math.cos(pitch);
  const a = c * x - r * y, b = r * x + c * y, d = b * h + z * f;
  return { x: a * Math.cos(yaw) - d * Math.sin(yaw),
    y: b * f - z * h, z: a * Math.sin(yaw) + d * Math.cos(yaw) };
}
function translate(p, d) {
  return { x: p.x + d.x, y: p.y + d.y, z: p.z + d.z };
}

export function mountFrame(s, id = s.mount) {
  const spec = bearings[id], mount = mounts[id], gun = s.guns[id];
  const vehicle = id === 'rear' && s.vehicles.find(v => v.id === 'ride');
  const base = vehicle || pt(mount.x, mount.z);
  const chassis = (x, y, z) => vehicle
    ? rotate(x, y, z, vehicle.yaw, vehicle.pitch || 0, vehicle.roll || 0)
    : { x, y, z };
  const pivot = translate(base, chassis(0, spec.height, vehicle ? .54 : 0));
  const manned = id === s.mount && !s.transition;
  const operator = manned ? s.p : gun, aim = manned ? s.p.aim : 0;
  const pitch = clamp(operator.pitch, mount.lo, mount.hi);
  const yaw = operator.yaw - (vehicle ? vehicle.yaw : 0);
  function vector(x, y, z) {
    const local = rotate(x, y, z, yaw, pitch, 0);
    return chassis(local.x, local.y, local.z);
  }
  const direction = vector(0, 0, -1);
  const muzzle = translate(pivot, vector(0, 0, -spec.barrel));
  const eject = translate(pivot, vector(spec.port, 0, .088));
  const camera = translate(pivot, vector((spec.offset || 0) * aim,
    spec.eye + (spec.sight - spec.eye) * aim, spec.back - .15 * aim));
  return { base, vehicle, pivot, muzzle, direction, camera, eject, pitch, yaw };
}

export function stationFrame(a) {
  const direction = rotate(0, 0, -1, a.yaw, a.pitch || 0, 0);
  const pivot = { x: a.x, y: a.y + 1.29, z: a.z + .32 };
  const muzzle = translate(pivot, rotate(0, 0, -bearings.nest.barrel, a.yaw, a.pitch || 0, 0));
  return { pivot, muzzle, direction };
}
