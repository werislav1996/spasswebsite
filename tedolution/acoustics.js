// Position a distant hit at the surface, including hits caused by the listener's own weapon.
const { hypot, sin, cos, min, max } = Math;
export function soundField(e, p) {
  const own = e.unit === p || e.unit?.kind === 'ted';
  const local = !p || (own && !['impact', 'explode', 'contact'].includes(e.type));
  const dx = (e.x ?? e.unit?.x ?? p?.x ?? 0) - (p?.x || 0),
    dz = (e.z ?? e.unit?.z ?? p?.z ?? 0) - (p?.z || 0);
  const r = hypot(dx, dz),
    yaw = p?.yaw || 0;
  const warn = e.type === 'warn' && e.target === p;
  const gain = local
    ? 1
    : max(warn ? 0.76 : 0, (own || e.target === p || e.unit?.spec?.boss ? 0.85 : 0.59) / (1 + r * 0.078));
  const pan = local ? 0 : (0.93 * (dx * cos(yaw) - dz * sin(yaw))) / (r + 0.12);
  return { gain, pan, local, warn, r };
}

export function surfaceSound(e, tone, hiss) {
  const power = min(1.35, max(0.3, e.force || 0.8)) * (e.blast ? 0.48 : 1);
  const metal = (a, b, t, v, d = 0) => tone(a, b, t, v * power, 'triangle', d);
  if (e.type === 'break') {
    hiss(5400, 278, 0.19, 0.38 * power);
    metal(987, 174, 0.38, 0.23, 0.064);
    hiss(1160, 94, 0.32, 0.31 * power, 0.119);
    return;
  }
  switch (e.material) {
    case 'shield':
      tone(166, 1020, 0.18, 0.2 * power);
      metal(1750, 886, 0.41, 0.095, 0.06);
      break;
    case 'chitin':
      for (let i = 0; i < 3; i++) hiss(4510 - i * 560, 247, 0.087, 0.36 * power, i * 0.028);
      metal(258, 88, 0.15, 0.14);
      break;
    case 'flesh':
      tone(197, 47, 0.14, 0.23 * power);
      hiss(1080, 90, 0.155, 0.32 * power);
      break;
    case 'core':
      metal(1260, 143, 0.39, 0.23);
      tone(940, 936, 0.6, 0.085 * power, 'sine', 0.025);
      hiss(2910, 387, 0.169, 0.22 * power);
      break;
    case 'stone':
      hiss(1320, 188, 0.2, 0.43 * power);
      for (let j = 0; j < 3; j++) hiss(4800 - j * 476, 770, 0.037, 0.155 * power, 0.038 + 0.047 * j);
      break;
    default:
      metal(2220, 1350, 0.146, 0.135);
      tone(606, 592, 0.29, 0.108 * power, 'sine', 0.009);
      hiss(5230, 310, 0.102, 0.36 * power);
  }
}
export function entranceSound(cue, tone, hiss, brass) {
  switch (cue) {
    case 'drive':
      tone(68, 149, 0.62, 0.137, brass);
      hiss(1900, 290, 0.43, 0.26, 0.086);
      break;
    case 'brace':
      tone(152, 35, 0.39, 0.37);
      hiss(1880, 96, 0.18, 0.48);
      break;
    case 'crush':
    case 'land':
      tone(109, 27, 0.98, 0.52);
      hiss(558, 52, 0.76, 0.73);
      for (let i = 0; i < 5; i++) hiss(3800 - i * 398, 153, 0.19, 0.31, 0.021 + i * 0.047);
      break;
    case 'mill':
      tone(82, 142, 0.73, 0.19, 'sawtooth');
      tone(997, 306, 0.61, 0.105, 'triangle');
      for (let i = 0; i < 9; i++) hiss(4930 - i * 80, 560, 0.15, 0.28, 0.08 * i);
      break;
    case 'hook':
      hiss(3040, 159, 0.314, 0.49);
      tone(490, 88, 0.213, 0.18, 'triangle');
      break;
    case 'strain':
      tone(109, 52, 0.89, 0.24, brass);
      hiss(820, 200, 0.84, 0.26);
      break;
    case 'cry':
      tone(376, 73, 1.22, 0.217, brass);
      tone(761, 174, 0.98, 0.1, 'triangle');
      hiss(1200, 63, 0.97, 0.32);
      break;
    case 'veil':
      tone(119, 68, 1.69, 0.23);
      tone(238, 144, 1.48, 0.13, brass);
      break;
    case 'lock':
      hiss(3050, 160, 0.103, 0.29);
      tone(950, 921, 0.72, 0.077);
      tone(405, 352, 0.52, 0.061, 'triangle');
      break;
    case 'arm':
      tone(76, 276, 0.77, 0.201, 'triangle');
      hiss(250, 1800, 0.56, 0.29);
      break;
    case 'core':
      tone(116, 32, 0.86, 0.53);
      tone(232, 64, 0.82, 0.169, brass);
      hiss(2390, 103, 0.54, 0.33);
      break;
  }
}
