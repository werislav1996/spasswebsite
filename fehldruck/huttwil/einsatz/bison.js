// K-72 Bison. Eigenes Turmmodell auf dem animierten K-71-Fahrwerk.
// Die Original-Geometrie ist geteilt, daher nur die Instanz umbauen.
export function bison(kit, { body, turret, mount }) {
  for (const child of turret.children) if (child !== mount) child.visible = false
  const eisen = 0x393934,
    sand = 0x837760,
    schutz = 0x655b49,
    rand = 0xb19b75,
    glas = 0x51898e
  function gruppe(parent, name, draw) {
    const teil = kit.begin()
    teil.name = name
    parent.add(teil)
    draw()
    kit.end()
  }
  const { box: b, cyl: c, ell } = kit
  gruppe(turret, 'Bison · Gussturm', () => {
    c(0, 0.12, 0, 2.67, 0.27, 2.88, eisen, 6)
    ell(0, 0.33, 0.04, 2.95, 1.15, 3.35, sand)
    b(0, 0.44, -1.29, 0.82, 0.54, 0.51, eisen, 6)
    b(0, 0.49, 1.43, 2.2, 0.57, 0.64, schutz, 6)
    for (let i = -4; i <= 4; i++) b(i * 0.247, 0.5, 1.761, 0.05, 0.59, 0.04, eisen)
    for (const s of [-1, 1]) {
      for (let i = 0; i < 7; i++) {
        const a = s * (0.36 + 0.24 * i)
        b(
          Math.sin(a) * 1.42,
          0.52,
          -Math.cos(a) * 1.53,
          0.319,
          0.48,
          0.239,
          i % 3 ? schutz : sand,
          6,
          0.32,
          -a,
        )
      }
      c(0.58 * s, 0.86, 0.32, 0.68, 0.15, 0.65, eisen, 6)
      c(0.58 * s, 0.96, 0.32, 0.61, 0.095, 0.58, sand, 6)
      b(s * 0.55, 0.94, -0.14, 0.34, 0.21, 0.26, schutz)
      b(s * 0.55, 0.97, -0.276, 0.24, 0.098, 0.028, glas)
      for (let j = 0; j < 4; j++)
        c(s * 1.25, 0.64, 0.23 + j * 0.18, 0.134, 0.35, 0.134, eisen, 6, 0.17, 0, -0.71 * s)
      c(s * 0.93, 1.47, 1.23, 0.025, 1.89, 0.025, eisen, 6)
      b(s * 1.482, 0.48, 0.013, 0.035, 0.17, 0.51, 0xce5439, 6)
    }
  })
  gruppe(body, 'Bison · Schürzen', () => {
    for (const s of [-1, 1]) {
      for (let k = -4; k <= 4; k++) {
        b(s * 1.704, 1.09, k * 0.72, 0.105, 0.65, 0.707, k % 2 ? schutz : sand, 6)
        b(s * 1.763, 1.25, k * 0.72, 0.03, 0.044, 0.66, rand, 6)
      }
      c(1.07 * s, 1.3, 3.49, 0.65, 1.25, 0.65, schutz, 6, 0, 0, Math.PI / 2)
      for (const k of [-1, 1])
        c(s * 1.07 + k * 0.4, 1.3, 3.49, 0.674, 0.076, 0.674, eisen, 6, 0, 0, Math.PI / 2)
    }
  })
  kit.finish()
}
