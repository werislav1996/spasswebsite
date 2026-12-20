// Additional authored pose tracks for the servo harness. Curves are evaluated
// before the IK solve. Distances are metres, orientation values are radians.
// Name, pitch, yaw, lean, crouch, weapon elevation, reach, gaze, offhand.
import { sample } from './tracks.js';
const poses = [
  ['Bereitschaft', -0.022, -0.035, 0.014, 0.004, -0.008, 0.01, 0.05, 0],
  ['Atmen', 0.018, 0, -0.01, 0.014, 0.021, -0.011, -0.05, 0],
  ['Sektor prüfen', -0.03, 0.18, 0.016, 0.018, 0.043, -0.023, 0.37, 0],
  ['Gehen', -0.035, 0.055, 0.041, 0.012, 0.014, -0.021, -0.03, 0],
  ['Laufen', -0.052, 0.084, 0.052, 0.026, -0.025, 0.025, -0.077, 0],
  ['Sprinten', -0.108, 0.126, 0.092, 0.037, -0.104, 0.114, -0.08, 0],
  ['Rückwärts', 0.064, -0.046, -0.042, 0.052, 0.048, -0.018, 0.11, 0],
  ['Seitwärts', -0.024, 0.127, -0.104, 0.046, 0.033, -0.054, -0.138, 0],
  ['Schnelle Drehung', -0.081, 0.213, -0.125, 0.06, 0.067, 0.087, 0.234, 0],
  ['Abbremsen', -0.136, 0.07, -0.06, 0.077, -0.07, 0.096, -0.076, 0],
  ['Waffe heben', -0.046, -0.153, 0.068, 0.024, 0.083, 0.154, 0.12, 0],
  ['Waffe sichern', 0.044, 0.19, -0.043, 0.02, -0.14, 0.152, -0.21, 0],
  ['Visieranschlag', -0.062, 0.036, 0.063, 0.073, 0.024, -0.019, -0.085, 0],
  ['Hüftfeuer', 0.034, -0.075, 0.048, 0.053, -0.042, 0.081, 0.07, 0],
  ['Präzisionsfeuer', 0.021, 0.036, 0.011, 0.022, 0.016, 0.034, -0.07, 0],
  ['Rückstoss', 0.107, -0.053, -0.047, 0.048, 0.049, 0.066, 0.04, 0],
  ['Magazin lösen', -0.086, 0.071, -0.092, 0.073, -0.064, 0.053, -0.25, 0.27],
  ['Magazin einsetzen', -0.118, -0.076, -0.035, 0.087, 0.086, 0.112, -0.16, 0.41],
  ['Durchladen', 0.048, 0.076, -0.031, 0.038, 0.058, 0.081, -0.06, 0.19],
  ['Schwere Waffe', -0.084, 0.112, 0.079, 0.095, -0.059, 0.041, -0.1, 0.04],
  ['Entlüften', 0.066, -0.131, -0.125, 0.031, -0.122, 0.122, 0.32, 0.3],
  ['Klinge ziehen', 0.068, 0.227, 0.163, 0.048, 0.23, 0.171, -0.23, 0.1],
  ['Erster Hieb', -0.092, -0.112, 0.048, 0.043, 0.037, -0.066, -0.11, 0],
  ['Rückschnitt', -0.121, 0.212, -0.095, 0.071, 0.05, -0.081, 0.163, 0.1],
  ['Komboabschluss', -0.157, -0.259, 0.098, 0.116, -0.127, -0.052, -0.184, 0.23],
  ['Schwerer Schlag', -0.196, 0.133, -0.094, 0.143, -0.163, -0.061, -0.057, 0.17],
  ['Aufladen', 0.122, -0.17, 0.089, 0.16, 0.15, 0.021, -0.052, 0.2],
  ['Rundumschlag', -0.128, 0.417, 0.116, 0.103, 0.097, -0.103, -0.245, 0.09],
  ['Sprintangriff', -0.223, -0.224, 0.064, 0.174, -0.082, -0.122, 0.17, 0.11],
  ['Schulterramme', -0.321, 0.339, 0.19, 0.138, -0.143, 0.187, -0.237, 0.53],
  ['Deckung', -0.153, 0.139, 0.093, 0.143, 0.015, 0.044, -0.125, 0.62],
  ['Parade', 0.102, -0.213, -0.137, 0.075, 0.139, -0.041, 0.15, 0.48],
  ['Konter', -0.23, 0.283, 0.11, 0.145, 0.074, -0.155, -0.183, 0.15],
  ['Ausweichschritt', -0.134, 0.131, -0.25, 0.104, -0.137, 0.175, -0.098, 0.31],
  ['Kampfrolle', -0.57, 0.096, 0.09, 0.278, -0.085, 0.176, 0.16, 0.35],
  ['Streifschuss', 0.061, -0.094, 0.071, 0.029, -0.021, 0.038, -0.086, 0.07],
  ['Schwerer Treffer', 0.238, 0.187, -0.197, 0.127, -0.149, 0.144, -0.25, 0.18],
  ['Plattenbruch', 0.198, -0.294, 0.163, 0.143, 0.042, 0.19, 0.221, 0.39],
  ['Taumeln', -0.125, 0.187, -0.259, 0.162, -0.123, 0.146, -0.182, 0.25],
  ['Niederschlag', -0.463, -0.21, -0.242, 0.435, -0.212, 0.181, 0.11, 0.42],
  ['Aufstehen', -0.372, 0.122, 0.163, 0.271, -0.178, 0.125, -0.133, 0.53],
  ['Schutzimpuls', 0.117, -0.297, -0.145, 0.14, 0.19, -0.17, 0.173, 0.95],
  ['Kamerad aufrichten', -0.398, 0.204, 0.113, 0.343, -0.18, 0.114, -0.11, 0.89],
  ['Konsole bedienen', -0.146, 0.155, -0.073, 0.129, -0.105, 0.128, -0.097, 0.66],
  ['Schott öffnen', -0.291, 0.314, 0.133, 0.193, -0.133, 0.194, -0.201, 1],
  ['Sieg', 0.079, -0.08, 0.026, 0.003, -0.074, 0.081, 0.25, 0.14],
  ['Niederlage', -0.239, 0.294, 0.161, 0.118, -0.106, 0.117, -0.126, 0.46],
];
export const animationNames = poses.map((row) => row[0]);
const clamp = (x) => Math.min(1, Math.max(0, x));
function state(d, s, t, dt) {
  if (s.dead) return [46, (d.loss = clamp((d.loss || 0) + dt * 1.34))];
  d.loss = 0;
  if (s.victory) return [45, clamp(s.victory)];
  if (s.dodge) return [s.dodgeKind === 'roll' ? 34 : 33, s.dodge];
  if (s.vault) return [0, 0]; // The traversal pose owns both feet and the support arm.
  if (s.reaction > 0) {
    const u = 1 - s.reaction,
      heavy = s.impact >= 23;
    if (s.knocked) return u < 0.54 ? [39, u / 0.54] : [40, (u - 0.54) / 0.46];
    if (s.cracked) return [37, u];
    if (heavy && u > 0.55) return [38, (u - 0.55) / 0.45];
    return [heavy ? 36 : 35, heavy ? u / 0.55 : u];
  }
  if (s.interact) return [s.revive ? 42 : s.gate ? 44 : 43, 1 - s.interact];
  if (s.shield > 2.46) return [41, (3 - s.shield) / 0.54];
  if (s.block) return s.parryAge < 0.21 ? [31, s.parryAge / 0.21] : [30, clamp((s.parryAge ?? 1) * 2)];
  if (s.hammerCharge) return [26, s.hammerCharge];
  if (s.charge) return [12, 0.3 + 0.7 * s.charge];
  if (s.melee) {
    const a = s.swing || {};
    const id = a.riposte
      ? 32
      : a.ram
        ? s.blade === 17
          ? 29
          : 28
        : s.combo === 2 && s.blade === 12
          ? 27
          : s.blade === 13 || s.blade === 14
            ? 25
            : 22 + (s.combo || 0);
    return [id, s.melee];
  }
  if (s.reload) {
    const r = s.reload;
    return r < 0.36 ? [16, r / 0.36] : r < 0.78 ? [17, (r - 0.36) / 0.42] : [18, (r - 0.78) / 0.22];
  }
  if (s.overheated) return [20, (t * 0.94) % 1];
  if (d.draw > 0)
    return s.weapon >= 12
      ? [21, 1 - d.draw]
      : d.draw > 0.55
        ? [11, (1 - d.draw) / 0.45]
        : [10, 1 - d.draw / 0.55];
  if (s.fire > 0.62) return [15, 0.07 + (0.92 * (1 - s.fire)) / 0.38];
  if (s.fire > 0) return [s.aim ? 14 : 13, 1 - s.fire * 1.43];
  if (s.aim) return [12, d.aim];
  if (Math.abs(s.turn) > 2.6) return [8, clamp(Math.abs(d.turn) * 0.24)];
  if (d.skid > 0.17) return [9, 1 - d.skid];
  if (s.speed > 0.25)
    return [
      s.reverse ? 6 : Math.abs(s.strafe) > 0.45 ? 7 : s.sprinting ? 5 : s.speed > 2.75 ? 4 : 3,
      ((s.stride ?? t * s.speed) / 1.78) % 1,
    ];
  if ([1, 6, 8].includes(s.weapon)) return [19, (t * 0.48) % 1];
  const phase = t % 12;
  return phase < 3 ? [0, phase / 3] : phase < 9 ? [1, ((phase - 3) / 3) % 1] : [2, (phase - 9) / 3];
}
export function drive(d, s, t, dt) {
  const motion = (d.motion ??= new Float32Array(16));
  const [id, progress] = Number.isInteger(s.previewClip) ? [s.previewClip, s.clipTime] : state(d, s, t, dt);
  const controls = sample(id, progress, (d.keys ??= new Float32Array(10))),
    values = poses[id];
  const blend = Number.isInteger(s.previewClip) ? 1 : 1 - Math.exp(-dt * (id >= 10 ? 34 : 17));
  const heavy =
    (s.weapon === 6 || s.weapon === 8 || s.weapon === 1) &&
    !s.melee &&
    !s.block &&
    ((id >= 3 && id <= 9) || (id >= 12 && id <= 15));
  const brace = heavy ? sample(19, (t * 0.48) % 1, (d.weightKeys ??= new Float32Array(10))) : null;
  const handed = (id === 8 && s.turn < 0) || (id === 7 && s.strafe < 0) ? -1 : 1;
  for (let k = 0; k < 16; k++) {
    const goal =
      (k < 8 ? values[k + 1] * controls[1] : controls[k - 6]) *
      ([1, 2, 6, 9, 10, 15].includes(k) ? handed : 1);
    const load = brace && k < 6 ? poses[19][k + 1] * brace[1] * (s.weapon === 6 ? 0.58 : 0.33) : 0;
    motion[k] += (goal + load - motion[k]) * blend;
  }
  d.clip = id;
  d.clipProgress = clamp(progress);
  return motion;
}
export function audition(id, u) {
  const moving = id >= 3 && id <= 9;
  const a = {
    previewClip: id,
    clipTime: u,
    weapon: 0,
    primary: 0,
    side: 10,
    blade: 12,
    stride: 1.78 * u,
    speed: moving ? (id === 5 ? 7 : id === 3 ? 2 : 4) : 0,
    sprinting: id === 5 || id === 34,
    strafe: id === 7 ? 1 : 0,
    reverse: id === 6,
    aim: id === 12 || id === 14,
    fire: id >= 13 && id <= 15 ? 1 - u : 0,
    reload: id >= 16 && id <= 18 ? (id === 16 ? u * 0.36 : id === 17 ? 0.36 + 0.42 * u : 0.78 + 0.22 * u) : 0,
    melee: (id >= 22 && id <= 29) || id === 32 ? u : 0,
    combo: id === 23 ? 1 : id === 24 || id === 27 ? 2 : 0,
    block: id === 30 || id === 31,
    dodge: id === 33 || id === 34 ? u : 0,
    dodgeKind: id === 34 ? 'roll' : id === 33 ? 'step' : null,
    rollX: id === 33 ? 1 : 0,
    rollZ: id === 34 ? -1 : 0,
    hit: id >= 35 && id <= 39 ? 1 - u : 0,
    interact: id >= 42 && id <= 44 ? 1 - u : 0,
    dead: id === 46,
    shield: id === 41 ? 3 - 0.54 * u : 0,
    attack: u,
  };
  if (id === 19) a.primary = a.weapon = 6;
  if (id === 20) {
    a.primary = a.weapon = 3;
    a.overheated = true;
  }
  if (id >= 21 && id <= 32)
    a.weapon = a.blade = id === 25 || id === 26 ? 13 : id === 29 || id === 30 ? 17 : 12;
  if (id === 26) a.hammerCharge = u;
  return a;
}
