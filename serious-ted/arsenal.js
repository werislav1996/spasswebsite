'use strict';
(() => {
  const { steel, edge, ink, rubber, brass, bronze, wood, walnut, frost, red } = ST.paint,
    pi = Math.PI;
  const pair = (fn) => {
    fn(-1);
    fn(1);
  };
  function radial(count, r, fn) {
    for (let j = 0; j < count; j++) {
      const a = (2 * pi * j) / count;
      fn(Math.sin(a) * r, Math.cos(a) * r, a, j);
    }
  }
  function tube(b, c, x, y, z, d, l) {
    b.tube(c, x, y, z, d, l, d, pi / 2);
  }
  function screw(b, x, y, z, d = 0.014) {
    tube(b, edge, x, y, z, d, 0.009);
    b.box(ink, x, y, z + 0.005, d * 0.74, d * 0.12, 0.002, 0, 0, x * 40 + y * 31);
  }
  function barrel(u, b, x, y, start, end, d, owner = u.root, trim = steel) {
    const length = start - end;
    b.bevel(steel, x, y, start - length * 0.48, d, d, length * 0.96);
    for (const f of [0.08, 0.16, 0.79, 0.89])
      tube(b, f === 0.79 ? trim : ink, x, y, start - f * length, d * 1.15, 0.019);
    b.bore(rubber, x, y, end + 0.038, d * 1.095, 0.076, d * 1.095, pi / 2);
    b.rim(edge, x, y, end, d * 1.13, d * 1.13, d * 0.78);
    tube(b, 0x050609, x, y, end + 0.015, d * 0.99, 0.004);
    u.tip(x, y, end - 0.004, owner);
  }
  function round(b, x, y, z, d = 0.035, length = 0.12, c = brass) {
    tube(b, c, x, y, z, d, length);
    tube(b, brass, x, y, z + length * 0.46, d * 1.07, 0.017);
    tube(b, walnut, x, y, z + length * 0.46 + 0.009, d * 0.48, 0.003);
    tube(b, edge, x, y, z + length * 0.46 + 0.011, d * 0.29, 0.003);
    b.cone(bronze, x, y, z - length * 0.61, d * 0.85, length * 0.31, d * 0.85, -pi / 2);
  }
  function sights(b, end, y, w = 0.037) {
    b.plate(ink, 0, y, -0.014, w * 2.2, 0.026, 0.055);
    pair((s) => {
      b.plate(steel, s * w * 0.76, y + 0.016, -0.009, 0.019, 0.038, 0.05);
      tube(b, 0xceefb4, s * w * 0.76, y + 0.023, 0.018, 0.008, 0.004);
    });
    b.plate(ink, 0, y - 0.016, end + 0.074, 0.023, 0.056, 0.067);
    b.plate(brass, 0, y + 0.014, end + 0.068, 0.011, 0.029, 0.035);
  }
  function handle(u, wooden) {
    const b = u.frame,
      c = wooden ? wood : rubber;
    b.plate(ink, 0, -0.121, 0.031, 0.084, 0.238, 0.127, -0.31);
    pair((s) => {
      b.carapace(c, s * 0.041, -0.126, 0.032, 0.036, 0.215, 0.123, -0.31);
      for (let j = 0; j < 7; j++)
        b.plate(
          wooden ? walnut : ink,
          s * 0.057,
          -0.077 - j * 0.016,
          0.018 + j * 0.005,
          0.005,
          0.004,
          0.086,
          -0.22,
          0,
          -s * 0.08,
        );
      b.tube(brass, s * 0.055, -0.2, 0.055, 0.014, 0.01, 0.014, 0, 0, pi / 2);
    });
    b.plate(steel, 0, -0.227, 0.067, 0.109, 0.036, 0.147, -0.31);
    b.rim(steel, 0, -0.089, -0.087, 0.115, 0.144, 0.191, 0, pi / 2, pi / 2);
    const trigger = u.part('trigger', 0, -0.054, -0.078);
    trigger.talon(brass, 0, -0.086, -0.078, 0.018, 0.022, 0.074, pi / 2, 0, pi);
    u.paw(u.side, u.side * 0.069, -0.131, 0.018);
  }
  function revolver(u, id, L) {
    const b = u.frame;
    handle(u, true);
    b.plate(steel, 0, 0.015, 0.011, 0.106, 0.14, 0.079);
    b.plate(ink, 0, 0.011, -0.253, 0.113, 0.187, 0.06);
    b.plate(edge, 0, 0.106, -0.137, 0.09, 0.037, 0.367);
    b.plate(steel, 0, -0.085, -0.131, 0.088, 0.032, 0.286);
    b.plate(steel, 0, 0.037, -(L + 0.258) / 2, 0.103, 0.138, L - 0.245);
    barrel(u, b, 0, 0.06, -0.242, -L, 0.103, u.root, edge);
    b.plate(edge, 0, 0.109, -(L + 0.25) / 2, 0.074, 0.021, L - 0.24);
    for (let j = 0; j < 6; j++) b.plate(ink, 0, 0.12, -0.326 - j * 0.041, 0.042, 0.004, 0.024);
    b.bevel(ink, 0, -0.015, -0.405, 0.062, 0.056, 0.29);
    sights(b, -L, 0.132, 0.034);
    // The rear bridge leaves the case heads exposed on both sides.
    const wheel = u.part('drum', 0, 0, -0.136);
    tube(wheel, ink, 0, 0, -0.136, 0.174, 0.188);
    radial(6, 0.063, (x, y, a) => {
      wheel.bevel(steel, x, y, -0.136, 0.088, 0.088, 0.19);
      tube(wheel, rubber, x, y, -0.04, 0.056, 0.008);
      round(wheel, x, y, -0.117, 0.046, 0.17);
      wheel.plate(edge, x * 1.61, y * 1.61, -0.143, 0.029, 0.008, 0.118, 0, 0, -a);
    });
    tube(wheel, edge, 0, 0, -0.126, 0.034, 0.23);
    const hammer = u.part('hammer', 0, 0.04, 0.037);
    hammer.plate(ink, 0, 0.084, 0.055, 0.037, 0.103, 0.042, 0.39);
    hammer.plate(bronze, 0, 0.126, 0.082, 0.05, 0.023, 0.069, 0.22);
    for (let i = 0; i < 5; i++) hammer.box(brass, 0, 0.143 - i * 0.002, 0.061 + i * 0.011, 0.047, 0.005, 0.004);
    pair((s) => {
      screw(b, s * 0.032, 0.018, 0.052);
      b.plate(brass, s * 0.048, 0.045, -0.411, 0.004, 0.012, 0.21);
    });
    ST.engraving(u.root, id, -0.052, 0.012, -0.419, 0.202);
    if (id === 17) u.paw(-1, -0.078, -0.158, -0.027, u.root, true);
  }
  function firearm(u, id, L, c, profile) {
    const b = u.frame,
      dual = profile.dual,
      shotgun = [2, 3, 18].includes(id),
      w = dual ? 0.098 : shotgun ? 0.147 : 0.145;
    handle(u, shotgun || id === 4);
    if (dual) {
      b.plate(rubber, 0, -0.017, -0.145, w, 0.076, 0.39);
      barrel(u, b, 0, 0.049, -0.018, -L, 0.064);
      const slide = u.part('slide', 0, 0.043, -0.18);
      slide.plate(steel, 0, 0.046, -0.165, 0.117, 0.093, 0.404);
      slide.plate(edge, 0, 0.092, -0.16, 0.093, 0.009, 0.37);
      pair((s) => {
        for (let j = 0; j < 8; j++) slide.plate(ink, s * 0.058, 0.05, 0.013 - 0.012 * j, 0.006, 0.059, 0.006, -0.16);
      });
      slide.plate(ink, 0, 0.093, -0.174, 0.083, 0.013, 0.11);
      round(b, 0, 0.085, -0.182, 0.023, 0.085);
      sights(slide, -L, 0.105);
      ST.engraving(u.nodes.slide, id, -0.059, 0.047, -0.261, 0.136);
      u.port(0.048 * u.side, 0.076, -0.118, u.nodes.slide);
      return;
    }
    if (id === 2) {
      // Rounded walnut wrist and the steel tang that continues into the stock.
      b.carapace(wood, 0, -0.044, 0.079, 0.139, 0.164, 0.303, 0.085);
      b.bevel(walnut, 0, -0.056, 0.157, 0.115, 0.144, 0.153, 0.135);
      b.bevel(ink, 0, 0.041, 0.082, 0.05, 0.015, 0.126, 0.206);
      b.bevel(steel, 0, 0.048, 0.078, 0.031, 0.009, 0.102, 0.206);
      b.tube(brass, 0, 0.043, 0.111, 0.013, 0.006, 0.013, 0.206);
    } else if (id === 4) {
      b.bevel(walnut, 0, -0.046, 0.05, 0.126, 0.137, 0.257, 0.145);
      b.bevel(steel, 0, -0.02, 0.071, 0.135, 0.139, 0.047);
      b.bevel(ink, 0, -0.021, 0.098, 0.127, 0.132, 0.013);
    } else b.plate(shotgun ? wood : rubber, 0, -0.046, 0.04, w * 0.88, 0.152, 0.239, -0.08);
    b.plate(shotgun ? steel : ink, 0, 0.002, id === 2 ? -0.071 : -0.123, w, 0.142, id === 2 ? 0.213 : 0.377);
    b.plate(id === 2 || id === 4 ? rubber : edge, 0, 0.069, -0.065, w * 0.81, 0.014, 0.225);
    pair((s) => {
      if (id !== 2 && id !== 4) screw(b, s * 0.041, 0.025, 0.068);
      b.plate(bronze, s * w * 0.492, 0.002, -0.06, 0.007, 0.012, 0.159);
    });
    if (id === 2) {
      // The barrel block, wood, sights, hand and cartridges share this pin.
      const h = u.part('hinge', 0, -0.056, -0.217),
        pivot = u.nodes.hinge;
      b.tube(bronze, 0, -0.056, -0.217, 0.067, 0.205, 0.067, 0, 0, pi / 2);
      b.plate(steel, 0, -0.064, -0.19, 0.161, 0.046, 0.118);
      b.plate(ink, 0, 0.014, -0.131, 0.201, 0.13, 0.049);
      b.plate(ink, 0, 0.078, -0.058, 0.046, 0.009, 0.147);
      b.tube(bronze, 0, 0.082, -0.091, 0.047, 0.012, 0.047);
      const lever = u.part('topLever', 0, 0.087, -0.091);
      lever.tube(steel, 0, 0.087, -0.091, 0.034, 0.012, 0.034);
      lever.plate(steel, 0, 0.088, -0.036, 0.023, 0.014, 0.112);
      lever.bevel(bronze, 0, 0.091, 0.018, 0.044, 0.021, 0.052);
      for (let i = 0; i < 5; i++) lever.box(walnut, 0, 0.101, -0.001 + 0.009 * i, 0.031, 0.003, 0.003);
      const shells = u.part('shells', 0, 0.018, -0.19, pivot);
      pair((s) => {
        b.bevel(rubber, s * 0.052, 0.058, -0.053, 0.052, 0.046, 0.177);
        b.bevel(bronze, s * 0.057, 0.079, -0.052, 0.01, 0.005, 0.141);
        b.tube(brass, s * 0.039, 0.078, 0.016, 0.013, 0.006, 0.013);
        b.plate(rubber, s * 0.082, -0.016, -0.15, 0.035, 0.106, 0.135, 0.23);
        barrel(u, h, s * 0.054, 0.019, -0.162, -L, 0.103, pivot, bronze);
        tube(h, ink, s * 0.054, 0.019, -0.183, 0.102, 0.061);
        h.rim(edge, s * 0.054, 0.019, -0.151, 0.102, 0.102, 0.076);
        round(shells, s * 0.054, 0.019, -0.204, 0.073, 0.137, red);
        u.port(s * 0.054, 0.019, -0.148, pivot);
        b.tube(steel, s * 0.104, -0.056, -0.217, 0.042, 0.01, 0.042, 0, 0, pi / 2);
        b.tube(ink, s * 0.111, -0.056, -0.217, 0.031, 0.006, 0.031, 0, 0, pi / 2);
        b.tube(brass, s * 0.115, -0.056, -0.217, 0.022, 0.005, 0.022, 0, 0, pi / 2);
        b.box(ink, s * 0.118, -0.056, -0.217, 0.003, 0.004, 0.018, 0.6);
        tube(h, rubber, s * 0.054, 0.019, -0.261, 0.113, 0.084);
        tube(h, bronze, s * 0.054, 0.019, -0.294, 0.116, 0.009);
        h.plate(brass, s * 0.095, -0.062, -0.49, 0.009, 0.014, 0.27);
      });
      h.plate(rubber, 0, 0.067, -0.553, 0.024, 0.022, 0.781);
      for (let i = 0; i < 17; i++) h.box(steel, 0, 0.078, -0.281 - 0.038 * i, 0.024, 0.004, 0.012);
      h.orb(brass, 0, 0.083, -L + 0.035, 0.021);
      h.carapace(wood, 0, -0.052, -0.497, 0.212, 0.134, 0.469);
      for (let i = 0; i < 13; i++) h.plate(walnut, 0, -0.07, -0.357 - i * 0.02, 0.198, 0.078, 0.009);
      u.paw(-1, -0.108, -0.095, -profile.grip, pivot, true);
      ST.engraving(u.root, id, -0.074, 0.031, -0.058, 0.132);
      return;
    }
    barrel(u, b, 0, 0.019, -0.236, -L, shotgun ? 0.106 : 0.079, u.root, c);
    b.plate(ink, 0, 0.068, -0.204, 0.111, 0.018, 0.183);
    const bolt = u.part('bolt', 0, 0.052, -0.203),
      feed = u.part('feed', 0, 0.052, -0.2);
    bolt.bevel(edge, 0, 0.055, -0.202, 0.101, 0.073, 0.16);
    bolt.plate(steel, -0.075, 0.059, -0.158, 0.096, 0.025, 0.034);
    bolt.bevel(ink, -0.116, 0.059, -0.16, 0.034, 0.034, 0.062);
    round(feed, 0, 0.043, -0.203, shotgun ? 0.051 : 0.028, 0.129, shotgun ? red : brass);
    u.port(0.047, 0.081, -0.135, u.nodes.bolt);
    for (let i = 0; i < 8; i++) b.rim(edge, 0, 0.044, -0.047 + i * 0.009, 0.033, 0.033, 0.052);
    ST.engraving(u.root, id, -w * 0.503, 0.019, -0.125, 0.184);
    if (shotgun) {
      tube(b, rubber, 0, -0.079, -0.484, 0.073, 0.645);
      const fore = id === 18 ? u.part('pump', 0, -0.081, -profile.grip) : b;
      fore.bevel(id === 18 ? wood : rubber, 0, -0.08, -profile.grip, 0.164, 0.119, 0.294);
      for (let j = -5; j <= 5; j++)
        tube(fore, id === 18 ? walnut : steel, 0, -0.08, -profile.grip - j * 0.022, 0.153, 0.009);
      for (let j = 0; j < 4; j++) {
        b.tube(red, -0.088, -0.013, -j * 0.055, 0.049, 0.122, 0.049);
        b.tube(brass, -0.088, 0.053, -j * 0.055, 0.05, 0.019, 0.05);
      }
      if (id === 3) {
        b.tube(ink, 0, -0.151, -0.22, 0.263, 0.177, 0.263);
        b.tube(c, 0, -0.15, -0.22, 0.268, 0.02, 0.268);
      }
      sights(b, -L, 0.081);
      u.paw(-1, -0.082, -0.122, -profile.grip, u.nodes.pump || u.root, true);
    } else {
      const d = id === 4 ? 0.216 : id === 5 ? 0.34 : 0.456,
        z = id === 4 ? -0.402 : id === 5 ? -0.495 : -0.507;
      b.plate(id === 4 ? wood : id === 5 ? 0x485339 : 0x395044, 0, 0.005, z, 0.142, 0.142, d);
      for (let j = 0; j < 8; j++) b.plate(ink, 0, 0.064, z + d * (0.41 - j * 0.115), 0.144, 0.044, 0.013);
      if (id === 4) {
        // Blued drum, raised feed lips and a recessed track for the moving bolt.
        b.tube(rubber, 0, -0.145, -0.223, 0.298, 0.135, 0.298);
        b.tube(steel, 0, -0.086, -0.223, 0.302, 0.023, 0.302);
        b.tube(ink, 0, -0.075, -0.223, 0.272, 0.015, 0.272);
        radial(20, 0.148, (x, dz, a) => {
          b.box(steel, x, -0.153, -0.223 + dz, 0.013, 0.052, 0.009, 0, a);
        });
        b.plate(ink, 0, 0.074, -0.042, 0.09, 0.012, 0.178);
        pair((s) => b.bevel(steel, s * 0.061, 0.063, -0.091, 0.021, 0.036, 0.288));
        for (let i = 0; i < 4; i++) b.box(steel, 0, 0.08, -0.054 - 0.014 * i, 0.057, 0.005, 0.006);
        bolt.plate(rubber, 0, 0.09, -0.211, 0.077, 0.009, 0.129);
        bolt.plate(steel, 0, 0.095, -0.215, 0.028, 0.004, 0.092);
        b.tube(brass, 0, -0.116, -0.223, 0.307, 0.009, 0.307);
        b.bevel(wood, 0, -0.137, -0.42, 0.092, 0.222, 0.116, 0.08);
        b.plate(ink, 0, -0.046, -0.42, 0.122, 0.039, 0.13);
        b.plate(rubber, 0, 0.083, -0.019, 0.085, 0.049, 0.075);
        pair((s) => screw(b, s * 0.048, 0.047, 0.067, 0.019));
        sights(b, -L, 0.103);
      } else {
        b.plate(rubber, 0, -0.16, -0.267, 0.099, 0.277, 0.159, 0.17);
        for (let j = -1; j <= 1; j++) b.plate(steel, -0.049, -0.174, -0.266 + j * 0.032, 0.009, 0.184, 0.013, 0.17);
        // Bridge mounts hold the optic clear of the reciprocating bolt.
        for (const k of [-0.069, -0.31]) b.plate(steel, 0, 0.11, k, 0.064, 0.089, 0.048);
        const r = id === 20 ? 0.132 : 0.089,
          len = id === 20 ? 0.487 : 0.25;
        tube(b, rubber, 0, 0.158, -0.19, r, len);
        for (const end of [-1, 1]) {
          const p = -0.19 + end * len * 0.46;
          b.bevel(ink, 0, 0.158, p, r * 1.41, r * 1.41, 0.124);
          tube(b, c, 0, 0.158, p, r * 1.425, 0.011);
          b.rim(edge, 0, 0.158, p + end * 0.061, r * 1.27, r * 1.27, 0.083);
          tube(b, 0x1b666b, 0, 0.158, p + end * 0.063, r * 1.1, 0.006);
          b.orb(0x97f1ff, -r * 0.21, 0.158 + r * 0.21, p + end * 0.067, r * 0.23, r * 0.14, 0.004);
        }
        if (id === 20) {
          b.tube(steel, 0, 0.242, -0.213, 0.078, 0.067, 0.078);
          for (let j = 0; j < 5; j++) b.tube(ink, 0, 0.225 + 0.012 * j, -0.213, 0.083, 0.005, 0.083);
          bolt.orb(steel, -0.148, 0.059, -0.155, 0.063);
          tube(b, ink, 0, 0.019, -1.104, 0.134, 0.227);
        }
      }
      u.paw(-1, -0.075, id === 4 ? -0.126 : -0.075, -profile.grip, u.root, true);
    }
  }
  function heavy(u, id, L, c, p, mat) {
    const b = u.frame;
    handle(u, false);
    b.plate(rubber, 0, -0.066, -0.179, 0.229, 0.195, 0.47);
    const plasma = [9, 10, 11, 12, 14, 23].includes(id);
    const caseColour =
      {
        7: 0x58603b,
        8: 0x635c48,
        9: 0x344469,
        10: 0x286679,
        11: 0x4a3665,
        12: 0x87aebe,
        13: 0x492c59,
        14: 0x465534,
        19: 0x963528,
        23: 0x1d495b,
        24: red,
      }[id] || steel;
    if (plasma) {
      if (id === 9 || id === 23) b.plate(caseColour, 0, -0.018, -0.075, 0.314, 0.256, 0.372);
      else if (id === 10) b.carapace(caseColour, 0, -0.009, -0.134, 0.311, 0.302, 0.445);
      else if (id === 11) b.bevel(0x282338, 0, -0.007, -0.061, 0.289, 0.28, 0.37);
      else if (id === 12) b.plate(0xd1dfe2, 0, -0.031, -0.076, 0.339, 0.247, 0.369);
      else b.plate(0x384133, 0, -0.012, -0.139, 0.362, 0.291, 0.398);
      const bank = u.part('bank', 0, 0.062, -0.079);
      for (let j = 0; j < 5; j++) {
        const z = -0.029 - j * 0.047;
        b.plate(ink, 0, 0.113, z, 0.236, 0.079, 0.038);
        bank.plate(id === 9 ? [0x2df3ff, 0xff2751, 0xc272ff, 0x99ff5c][j % 4] : c, 0, 0.154, z, 0.133, 0.013, 0.018);
      }
      pair((s) => {
        b.plate(caseColour, s * 0.118, 0.043, -0.12, 0.083, 0.208, 0.431, 0, 0, s * 0.26);
        tube(b, edge, s * 0.119, 0.088, -0.12, 0.061, 0.431);
        tube(bank, c, s * 0.119, 0.088, 0.098, 0.047, 0.029);
      });
      if (id === 11 || id === 12) {
        for (const sign of [-1, 1]) {
          b.bevel(steel, sign * 0.177, 0.027, -0.124, 0.081, 0.081, 0.324);
          tube(b, c, sign * 0.177, 0.027, -0.124, 0.086, 0.25);
          b.rim(ink, sign * 0.177, 0.027, 0.036, 0.089, 0.089, 0.096);
        }
      }
    } else b.bevel(caseColour, 0, 0, -0.104, 0.296, 0.304, 0.345);
    for (const z of [-0.225, -0.071, 0.058]) tube(b, ink, 0, 0, z, 0.317, 0.031);
    if (!plasma) {
      tube(b, caseColour, 0, 0, 0.08, 0.279, 0.036);
      radial(10, 0.113, (x, y) => screw(b, x, y, 0.102, 0.018));
      tube(b, rubber, 0, 0, 0.105, 0.169, 0.016);
      tube(b, bronze, 0, 0, 0.114, 0.153, 0.011);
      tube(b, ink, 0, 0, 0.122, 0.135, 0.011);
      if (id !== 21) {
        const gauge = u.part('gauge', 0, 0, 0.131);
        gauge.plate(c, 0, 0.022, 0.132, 0.009, 0.07, 0.005);
        gauge.orb(edge, 0, 0, 0.136, 0.023);
      }
    } else {
      if (id === 9) {
        b.plate(ink, 0, 0.011, 0.123, 0.277, 0.165, 0.053);
        for (let i = 0; i < 4; i++) {
          const x = (i - 1.5) * 0.057;
          b.plate(steel, x, 0.012, 0.151, 0.047, 0.124, 0.016);
          for (let j = 0; j < 5; j++)
            b.plate([0x48d6ff, 0xff5351, 0xb197fc, 0x4bfc88][i], x, -0.026 + j * 0.02, 0.162, 0.031, 0.014, 0.006);
        }
      } else if (id === 10) {
        tube(b, rubber, 0, 0, 0.119, 0.241, 0.079);
        b.rim(edge, 0, 0, 0.154, 0.214, 0.214, 0.277);
        b.rim(c, 0, 0, 0.162, 0.162, 0.162, 0.193);
        b.orb(0x107d93, 0, 0, 0.133, 0.153, 0.153, 0.127);
        for (let j = 0; j < 6; j++) b.rim(bronze, 0, 0, -0.04 - j * 0.025, 0.36, 0.351, 0.159);
      } else if (id === 11) {
        pair((side) => {
          const x = side * 0.111;
          b.bevel(ink, x, 0.067, -0.008, 0.148, 0.139, 0.302);
          for (let j = 0; j < 8; j++) tube(b, j % 2 ? brass : bronze, x, 0.067, 0.079 - j * 0.026, 0.157, 0.017);
          b.rim(edge, x, 0.067, 0.15, 0.124, 0.124, 0.165);
          b.gem(0xa175f1, x, 0.067, 0.165, 0.093, 0.096, 0.054);
          b.tube(steel, x, 0.157, -0.219, 0.063, 0.179, 0.063);
          for (let j = 0; j < 5; j++) b.tube(0xb5aec3, x, 0.146 + j * 0.02, -0.219, 0.088, 0.013, 0.088);
          b.orb(brass, x, 0.252, -0.219, 0.074);
        });
      } else if (id === 12) {
        b.bevel(ink, 0, 0.019, 0.112, 0.161, 0.163, 0.079);
        tube(b, 0xd2e8e9, 0, 0.019, 0.161, 0.129, 0.011);
        b.plate(red, -0.015, 0.038, 0.173, 0.008, 0.068, 0.007, 0, 0, 0.65);
        radial(10, 0.053, (x, y, a) => b.plate(ink, x, y + 0.019, 0.17, 0.004, 0.013, 0.004, 0, 0, -a));
        pair((side) => {
          b.bevel(steel, side * 0.125, 0.146, -0.207, 0.122, 0.129, 0.493);
          tube(b, 0x3f8b96, side * 0.125, 0.146, -0.205, 0.132, 0.346);
          for (let j = 0; j < 4; j++) tube(b, edge, side * 0.125, 0.146, -0.039 - j * 0.096, 0.141, 0.026);
          tube(b, red, side * 0.125, 0.146, 0.048, 0.081, 0.053);
        });
      } else if (id === 14) {
        b.plate(ink, 0, 0, 0.088, 0.349, 0.202, 0.074);
        for (let j = -1; j <= 1; j++) {
          b.bevel(steel, j * 0.098, 0.015, 0.115, 0.095, 0.156, 0.061);
          b.gem(c, j * 0.098, 0.017, 0.148, 0.051, 0.114, 0.024);
        }
        pair((side) => {
          b.plate(steel, side * 0.15, 0.15, -0.186, 0.096, 0.144, 0.41, 0, 0, -side * 0.34);
          for (let j = 0; j < 6; j++)
            b.plate(c, side * 0.178, 0.211, -0.056 - j * 0.049, 0.062, 0.017, 0.021, 0, 0, -side * 0.34);
        });
      } else {
        b.plate(ink, 0, 0, 0.124, 0.244, 0.171, 0.063);
        b.plate(0x0c4950, 0, 0.009, 0.159, 0.207, 0.131, 0.017);
        for (let i = -1; i <= 1; i++)
          for (const s of [-1, 1]) b.gem(c, 0.058 * i, 0.008 + s * 0.027, 0.173, 0.026, 0.037, 0.012);
      }
      pair((s) => {
        screw(b, 0.113 * s, -0.094, 0.122, 0.021);
        screw(b, 0.117 * s, 0.095, 0.125, 0.017);
      });
    }
    pair((s) => b.plate(ink, s * 0.109, -0.093, -0.355, 0.063, 0.094, 0.426));
    b.plate(caseColour, plasma ? -0.17 : -0.144, -0.047, -0.185, 0.027, 0.11, 0.28);
    ST.engraving(u.root, id, plasma ? -0.185 : -0.158, -0.043, -0.18, 0.214);
    // Separate transverse handle for the left paw.
    b.plate(steel, -0.173, -0.082, -p.grip, 0.207, 0.062, 0.08);
    b.bevel(rubber, -0.23, -0.076, -p.grip, 0.089, 0.233, 0.097);
    b.tube(steel, -0.23, -0.076, -p.grip, 0.083, 0.252, 0.083);
    u.paw(-1, -0.261, -0.072, -p.grip, u.root, true);
    if (id === 6) {
      const drive = u.part('drive', 0, 0, -0.22);
      const hot = mat.clone();
      hot.onBeforeCompile = mat.onBeforeCompile;
      hot.customProgramCacheKey = mat.customProgramCacheKey;
      const rotor = u.part('barrels', 0, 0, -0.279, u.root, hot);
      radial(6, 0.111, (x, y, a) => {
        barrel(u, rotor, x, y, -0.25, -L, 0.076, u.nodes.barrels, edge);
        drive.plate(bronze, x * 1.39, y * 1.39, -0.219, 0.045, 0.042, 0.113, 0, 0, -a);
        rotor.plate(edge, x * 1.31, y * 1.31, -0.568, 0.015, 0.01, 0.415, 0, 0, -a);
      });
      for (const z of [-0.288, -0.556, -0.949]) {
        tube(rotor, ink, 0, 0, z, 0.337, 0.065);
        tube(rotor, z === -0.556 ? brass : steel, 0, 0, z, 0.342, 0.027);
        radial(6, 0.156, (x, y) => screw(rotor, x, y, z + 0.035, 0.013));
      }
      b.plate(rubber, 0, 0.149, -0.094, 0.162, 0.1, 0.352);
      for (let j = 0; j < 6; j++) b.plate(steel, 0, 0.195, -0.19 + j * 0.047, 0.143, 0.017, 0.021);
      b.plate(steel, -0.17, -0.008, -0.09, 0.121, 0.1, 0.26);
      const belt = u.part('belt', -0.185, 0, -0.076);
      for (let j = 0; j < 12; j++) {
        const x = -0.19 - j * 0.029,
          y = -0.008 - j * j * 0.0015;
        round(belt, x, y, -0.084, 0.027, 0.204);
        belt.plate(rubber, x, y, -0.074, 0.031, 0.035, 0.043);
      }
      u.port(0.173, 0.032, -0.119);
    } else if (id === 7) {
      const tubeSet = u.part('launcher', 0, 0, -0.334);
      barrel(u, tubeSet, 0, 0, -0.236, -L, 0.309, u.nodes.launcher, c);
      b.plate(0x545b35, 0, 0.087, -0.105, 0.289, 0.118, 0.364);
      for (let i = 0; i < 4; i++) b.plate(ink, 0, 0.152, -0.04 - i * 0.046, 0.248, 0.021, 0.022);
      tube(tubeSet, 0x505639, 0, 0, -0.435, 0.351, 0.437);
      for (let j = 0; j < 6; j++) tube(tubeSet, j === 5 ? c : ink, 0, 0, -0.25 - j * 0.084, 0.369, 0.022);
      const feed = u.part('rocket', 0, 0.159, -0.366);
      tube(feed, steel, 0, 0.164, -0.393, 0.089, 0.295);
      feed.cone(red, 0, 0.164, -0.633, 0.096, 0.201, 0.096, -pi / 2);
      pair((s) => b.plate(ink, s * 0.063, 0.153, -0.451, 0.03, 0.095, 0.461));
      b.rim(brass, -0.15, 0.158, -0.341, 0.139, 0.139, 0.137);
      b.plate(ink, -0.142, 0.151, -0.21, 0.058, 0.113, 0.095);
      for (let j = 0; j < 5; j++) b.plate(0xffd359, -0.141, 0.208 - j * 0.021, -0.159, 0.047, 0.004, 0.014);
      b.plate(0x556137, 0, -0.01, 0.086, 0.296, 0.263, 0.082);
      for (let j = 0; j < 5; j++) b.plate(ink, 0, 0.07 - j * 0.033, 0.136, 0.214, 0.022, 0.031);
    } else if (id === 8) {
      const drum = u.part('drum', 0, -0.043, -0.364);
      tube(drum, ink, 0, -0.043, -0.364, 0.321, 0.192);
      radial(6, 0.135, (x, y, a) => {
        tube(drum, steel, x, y - 0.043, -0.364, 0.126, 0.204);
        round(drum, x, y - 0.043, -0.347, 0.091, 0.203, c);
        drum.plate(ink, x * 1.45, y * 1.45 - 0.043, -0.361, 0.042, 0.023, 0.103, 0, 0, -a);
      });
      barrel(u, b, 0, 0.092, -0.45, -L, 0.138);
      b.plate(steel, 0, 0.178, -0.377, 0.067, 0.038, 0.376);
      b.plate(bronze, 0, 0.152, -0.253, 0.067, 0.072, 0.064);
      for (let i = 0; i < 4; i++) b.plate(brass, 0, 0.198, -0.295 - i * 0.046, 0.036, 0.009, 0.018);
      u.part('striker', 0, 0.147, -0.14).plate(brass, 0, 0.146, -0.162, 0.061, 0.058, 0.174);
      u.port(0.152, 0.022, -0.259, u.nodes.drum);
    } else if (id === 9) {
      const focus = u.part('focus', 0, 0, -0.42);
      radial(4, 0.101, (x, y, a, i) => {
        const col = [0x2df3ff, 0xff2751, 0xc272ff, 0x99ff5c][i];
        barrel(u, focus, x, y, -0.234, -L, 0.087, u.nodes.focus, col);
        const cap = u.part('channel' + i, x, y, -0.625, u.nodes.focus);
        tube(cap, col, x, y, -0.625, 0.098, 0.461);
        for (let j = 0; j < 4; j++) tube(focus, ink, x, y, -0.406 - j * 0.129, 0.11, 0.016);
        focus.plate(steel, x * 1.53, y * 1.53, -0.438, 0.048, 0.045, 0.342, 0, 0, -a);
      });
      for (const z of [-0.305, -0.924]) focus.rim(edge, 0, 0, z, 0.365, 0.365, 0.27);
    } else if ([10, 11, 12, 14].includes(id)) {
      const colour = id === 12 ? 0xb9f5ff : c;
      barrel(u, b, 0, 0, -0.224, -L, id === 14 ? 0.239 : 0.138, u.root, c);
      const core = u.part('core', 0, 0.026, -0.469);
      core.bevel(colour, 0, 0.026, -0.469, 0.204, 0.258, 0.387);
      tube(b, ink, 0, 0, -0.276, 0.301, 0.092);
      if (id === 10) {
        for (let j = 0; j < 3; j++) {
          const z = -0.366 - 0.151 * j,
            coil = u.part('coil' + j, 0, 0, z);
          coil.rim(steel, 0, 0, z, 0.363, 0.363, 0.81);
          coil.rim(c, 0, 0, z + 0.021, 0.328, 0.328, 0.411);
          radial(5, 0.163, (x, y, a) => coil.plate(ink, x, y, z, 0.05, 0.048, 0.082, 0, 0, -a));
        }
      } else if (id === 11) {
        pair((s) => {
          const electrode = u.part('electrode' + s, s * 0.131, 0, -0.346);
          electrode.plate(steel, s * 0.163, 0, -0.582, 0.077, 0.154, 0.644, 0, -s * 0.09);
          electrode.talon(brass, s * 0.191, 0.021, -0.884, 0.074, 0.076, 0.241, 0, pi, (s * pi) / 2);
          for (let j = 0; j < 7; j++)
            tube(electrode, j % 2 ? ink : bronze, s * 0.168, 0, -0.446 - j * 0.04, 0.155, 0.021);
          electrode.orb(frost, s * 0.187, 0.029, -0.959, 0.063);
        });
        const arc = u.part('arc', 0, 0, -0.965);
        for (let j = -4; j <= 4; j++)
          arc.plate(frost, j * 0.04, 0.032, -0.971, 0.055, 0.009, 0.01, 0, 0, j % 2 ? -0.66 : 0.66);
      } else if (id === 12) {
        pair((s) => {
          tube(b, edge, s * 0.133, 0.012, -0.452, 0.088, 0.482);
          tube(b, c, s * 0.133, 0.012, -0.461, 0.095, 0.342);
          b.bevel(steel, s * 0.107, 0.018, -0.735, 0.071, 0.079, 0.18, 0, s * 0.45);
          const v = u.part('valve' + s, s * 0.139, 0.085, -0.324);
          v.tube(ink, s * 0.139, 0.056, -0.324, 0.048, 0.113, 0.048);
          v.rim(red, s * 0.139, 0.112, -0.324, 0.121, 0.121, 0.142, pi / 2);
          v.plate(red, s * 0.139, 0.112, -0.324, 0.12, 0.012, 0.02);
        });
        const ice = u.part('ice', 0, 0, -L);
        radial(11, 0.083, (x, y, a, j) => ice.talon(frost, x, y, -L, 0.023, 0.026, 0.065 + (j % 4) * 0.02, 0, pi, a));
      } else {
        radial(6, 0.157, (x, y, a, j) => {
          const plate = u.part('shield' + j, x, y, -0.299);
          plate.plate(steel, x, y, -0.557, 0.146, 0.094, 0.585, 0, 0, -a);
          plate.plate(ink, x * 1.27, y * 1.27, -0.56, 0.103, 0.035, 0.49, 0, 0, -a);
          plate.plate(c, x * 1.383, y * 1.383, -0.567, 0.022, 0.008, 0.415, 0, 0, -a);
          tube(core, c, x * 0.85, y * 0.85, -0.629, 0.062, 0.691);
          tube(b, edge, x, y, -0.271, 0.105, 0.098);
        });
        b.rim(steel, 0, 0, -0.939, 0.432, 0.432, 0.72);
      }
    } else if (id === 13) {
      const ram = u.part('ram', 0, 0, -0.488);
      barrel(u, ram, 0, 0, -0.296, -L, 0.323, u.nodes.ram, bronze);
      const ball = u.part('ball', 0, 0.137, -0.394);
      ball.orb(0x502b6d, 0, 0.137, -0.394, 0.322);
      for (let j = 0; j < 3; j++)
        ball.orb(ink, Math.sin(j * 2.094) * 0.064, 0.258, -0.341 + Math.cos(j * 2.094) * 0.054, 0.048);
      pair((s) => b.plate(steel, s * 0.169, 0.052, -0.397, 0.046, 0.155, 0.419));
    } else if (id === 19) {
      barrel(u, b, 0, 0, -0.192, -L, 0.125);
      pair((s) => {
        tube(b, red, s * 0.14, -0.026, -0.387, 0.135, 0.521);
        for (let j = 0; j < 4; j++) tube(b, steel, s * 0.14, -0.026, -0.199 - 0.125 * j, 0.148, 0.029);
        b.bevel(bronze, s * 0.103, -0.026, -0.707, 0.043, 0.043, 0.192, 0, s * 0.54);
      });
      const valve = u.part('valve', 0, 0.146, -0.291);
      valve.rim(red, 0, 0.146, -0.291, 0.179, 0.179, 0.27, pi / 2);
      valve.plate(steel, 0, 0.146, -0.291, 0.174, 0.02, 0.023);
      b.tube(brass, 0, 0.08, -0.291, 0.044, 0.135, 0.044);
      tube(b, brass, 0, -0.052, -0.866, 0.026, 0.294);
      u.part('pilot', 0, -0.052, -0.988).carapace(0xff9f11, 0, -0.052, -1.051, 0.042, 0.061, 0.151);
    } else if (id === 21) {
      const cannon = u.part('cannon', 0, 0, -0.461);
      barrel(u, cannon, 0, 0, -0.122, -L, 0.346, u.nodes.cannon, brass);
      cannon.bevel(0x32343a, 0, 0, -0.343, 0.427, 0.427, 0.518);
      for (const z of [-0.993, -0.937, -0.617, -0.297, -0.127])
        tube(cannon, z === -0.993 ? brass : steel, 0, 0, z, 0.442, 0.049);
      pair((s) => {
        b.plate(wood, s * 0.217, -0.099, -0.431, 0.077, 0.244, 0.693);
        b.plate(bronze, s * 0.217, 0.015, -0.431, 0.08, 0.019, 0.704);
      });
      const coil = u.part('tension', 0, 0, -0.68);
      for (let j = 0; j < 7; j++) tube(coil, j % 2 ? brass : bronze, 0, 0, -0.64 - 0.037 * j, 0.399, 0.023);
      b.rim(brass, 0, 0, 0.136, 0.233, 0.233, 0.279);
      for (let j = 0; j < 4; j++) b.rim(bronze, 0, 0, 0.066 - 0.065 * j, 0.409, 0.409, 0.352);
      u.part('charge', 0, 0, 0.149).gem(0xff9a1a, 0, 0, 0.149, 0.107, 0.115, 0.048);
      // Offset the pressure dial so even a fully lit charge can't hide the needle.
      const x = -0.158,
        y = 0.167;
      tube(b, bronze, x, y, 0.024, 0.167, 0.114);
      tube(b, brass, x, y, 0.084, 0.171, 0.019);
      tube(b, ink, x, y, 0.096, 0.148, 0.008);
      for (let j = -4; j <= 4; j++) {
        const a = j * 0.275;
        b.plate(
          j >= 3 ? 0xff6232 : 0xffedb7,
          x + Math.sin(a) * 0.059,
          y + Math.cos(a) * 0.059,
          0.102,
          0.005,
          j % 2 ? 0.009 : 0.016,
          0.003,
          0,
          0,
          -a,
        );
      }
      const gauge = u.part('gauge', x, y, 0.106);
      gauge.plate(0xffb320, x, y + 0.022, 0.106, 0.009, 0.069, 0.005);
      gauge.orb(edge, x, y, 0.11, 0.023);
    } else if (id === 23) {
      radial(6, 0.134, (x, y, a, j) => {
        const flap = u.part('lid' + j, x, y, -0.314);
        tube(b, 0x205462, x, y, -0.517, 0.129, 0.533);
        tube(b, c, x, y, -0.694, 0.135, 0.054);
        flap.plate(steel, x * 1.41, y * 1.41, -0.535, 0.139, 0.034, 0.457, 0, 0, -a);
        flap.plate(c, x * 1.56, y * 1.56, -0.609, 0.037, 0.014, 0.258, 0, 0, -a);
        const dart = u.part('dart' + j, x, y, -0.787);
        dart.fin(frost, x, y, -0.787, 0.086, 0.109, 0.262, 0, pi);
        u.tip(x, y, -0.864);
      });
      b.plate(rubber, 0, 0.188, -0.218, 0.077, 0.139, 0.105);
      u.part('lock', 0, 0.24, -0.22).rim(c, 0, 0.24, -0.22, 0.152, 0.152, 0.138);
    } else if (id === 24) {
      const ram = u.part('ram', 0, 0, -0.277);
      b.plate(red, 0, 0, -0.335, 0.374, 0.223, 0.393);
      for (let j = -1; j <= 1; j++) {
        barrel(u, b, j * 0.121, 0, -0.439, -L, 0.115, u.root, brass);
        ram.plate(edge, j * 0.121, 0.113, -0.333, 0.024, 0.057, 0.252);
      }
      b.plate(0xa83322, 0, 0, -0.084, 0.298, 0.241, 0.297);
      for (let i = 0; i < 4; i++) b.plate(brass, -0.148, 0.072 - i * 0.039, -0.053, 0.011, 0.016, 0.137);
      const feed = u.part('burger', 0, 0.147, -0.311);
      for (let j = 0; j < 4; j++)
        feed.tube([c, walnut, 0x649b32, brass][j], 0, 0.127 + j * 0.033, -0.312, 0.26, 0.034, 0.26);
      feed.orb(c, 0, 0.246, -0.312, 0.259, 0.117, 0.259);
      pair((s) => b.plate(steel, s * 0.145, 0.147, -0.297, 0.03, 0.161, 0.282));
    }
  }
  function tools(u, id, c) {
    const b = u.frame;
    if (id === 0 || id === 15) {
      b.bevel(id === 0 ? ink : wood, 0, 0.025, 0, 0.07, 0.075, id === 0 ? 0.521 : 0.323, pi / 2);
      for (let j = 0; j < 8; j++) b.tube(rubber, 0, -0.097 + 0.029 * j, 0, 0.081, 0.013, 0.081);
      if (id === 0) {
        tube(b, steel, 0, 0.475, 0, 0.509, 0.09);
        b.rim(edge, 0, 0.475, 0.041, 0.55, 0.55, 0.38);
        tube(b, rubber, 0, 0.475, 0.048, 0.441, 0.006);
        b.orb(brass, 0, 0.44, 0.056, 0.132, 0.103, 0.009);
        for (let j = -1; j <= 1; j++) b.orb(brass, j * 0.069, 0.517 - 0.02 * Math.abs(j), 0.056, 0.047, 0.059, 0.008);
        b.plate(steel, 0, 0.223, 0, 0.103, 0.114, 0.079);
        screw(b, 0, 0.219, 0.044, 0.025);
        u.tip(0, 0.475, -0.051);
      } else {
        b.plate(brass, 0, 0.179, 0, 0.065, 0.039, 0.204);
        b.fin(edge, 0, 0.406, -0.009, 0.03, 0.158, 0.457, -pi / 2);
        b.fin(steel, 0, 0.404, 0.008, 0.035, 0.083, 0.421, -pi / 2);
        for (let j = 0; j < 7; j++) b.plate(steel, 0, 0.225 + 0.025 * j, 0.048, 0.039, 0.019, 0.034, 0.42);
        u.tip(0, 0.635, 0);
      }
      u.paw(1, 0.061, -0.021, 0.009);
    } else if (id === 16) {
      // Cast crankcase with separate starter cover, wrap handle and chain brake.
      b.bevel(ink, 0, -0.028, -0.047, 0.084, 0.106, 0.334);
      b.plate(rubber, 0, 0.018, -0.011, 0.091, 0.046, 0.21);
      b.bevel(c, 0, 0, -0.25, 0.279, 0.239, 0.345);
      b.bevel(ink, 0, -0.081, -0.28, 0.289, 0.101, 0.27);
      b.bevel(0xe35510, 0, 0.065, -0.218, 0.287, 0.133, 0.25);
      b.plate(0xf5b038, 0, 0.056, -0.087, 0.256, 0.019, 0.009);
      b.plate(ink, 0, 0.132, -0.267, 0.226, 0.022, 0.17);
      for (let j = 0; j < 9; j++) b.bevel(j % 3 ? steel : ink, 0, 0.149, -0.193 - j * 0.0186, 0.202, 0.024, 0.008);
      for (const s of [-1, 1]) {
        b.tube(steel, s * 0.078, 0.134, -0.134, 0.061, 0.012, 0.061);
        b.tube(rubber, s * 0.078, 0.148, -0.134, 0.055, 0.022, 0.055);
        b.box(s > 0 ? brass : edge, s * 0.078, 0.16, -0.134, 0.044, 0.006, 0.008, 0, s * 0.3);
        screw(b, s * 0.104, 0.025, -0.075);
      }
      b.tube(ink, -0.143, -0.003, -0.25, 0.214, 0.044, 0.214, 0, 0, pi / 2);
      b.tube(0xdc5017, -0.167, -0.003, -0.25, 0.191, 0.018, 0.191, 0, 0, pi / 2);
      for (let j = 0; j < 12; j++) {
        const a = (pi * j) / 6;
        b.box(rubber, -0.178, -0.003 + 0.063 * Math.cos(a), -0.25 + 0.063 * Math.sin(a), 0.006, 0.049, 0.013, a);
      }
      b.tube(brass, -0.182, -0.003, -0.25, 0.043, 0.015, 0.043, 0, 0, pi / 2);
      b.box(ink, -0.154, 0.097, -0.164, 0.034, 0.084, 0.029, 0, 0, 0.21);
      b.bevel(rubber, -0.161, 0.136, -0.166, 0.054, 0.035, 0.109);
      b.box(steel, 0.14, 0.018, -0.281, 0.053, 0.135, 0.172);
      for (let j = 0; j < 5; j++) b.box(ink, 0.169, 0.062 - 0.018 * j, -0.269, 0.012, 0.009, 0.123);
      b.tube(ink, 0.157, 0.021, -0.183, 0.064, 0.091, 0.064, pi / 2);
      tube(b, 0x14110f, 0.157, 0.021, -0.138, 0.052, 0.008);
      b.rim(rubber, -0.072, 0.036, -0.329, 0.489, 0.418, 0.735, 0, 0.19, -0.335);
      b.bevel(rubber, 0, 0.174, -0.399, 0.296, 0.105, 0.024, -0.18);
      for (let i = -2; i <= 2; i++) b.plate(steel, i * 0.048, 0.173, -0.384, 0.021, 0.061, 0.005, -0.18);
      pair((s) => {
        b.box(steel, s * 0.114, 0.091, -0.396, 0.025, 0.159, 0.027, -0.13);
        for (let j = 0; j < 5; j++) b.fin(steel, s * 0.064, 0.084 - j * 0.046, -0.434, 0.014, 0.047, 0.07, -0.41);
      });
      // Riveted steel bar, oil channel and a driven sprocket at its nose.
      b.plate(ink, 0, 0, -0.751, 0.043, 0.173, 0.662);
      b.plate(0xc0c7c5, 0, 0, -0.751, 0.046, 0.149, 0.67);
      pair((s) => {
        b.box(0x666753, s * 0.024, -0.051, -0.74, 0.003, 0.009, 0.598);
        b.box(0x514d3e, s * 0.024, 0.012, -0.724, 0.004, 0.035, 0.18);
        for (let j = 0; j < 6; j++) b.box(brass, s * 0.027, 0.012, -0.652 - j * 0.026, 0.002, 0.022, 0.011, -0.38);
        for (let j = 0; j < 18; j++)
          b.box(0x8c8d83, s * 0.0252, 0.055 * Math.sin(j * 42), -0.507 - j * 0.029, 0.002, 0.0018, 0.023, 0.43);
      });
      const nose = u.part('sprocket', 0, 0, -1.061);
      nose.tube(steel, 0, 0, -1.061, 0.169, 0.055, 0.169, 0, 0, pi / 2);
      nose.tube(ink, 0, 0, -1.061, 0.086, 0.058, 0.086, 0, 0, pi / 2);
      for (let j = 0; j < 7; j++)
        nose.tube(
          edge,
          0,
          0.054 * Math.cos((j * pi * 2) / 7),
          -1.061 + 0.054 * Math.sin((j * pi * 2) / 7),
          0.016,
          0.06,
          0.016,
          0,
          0,
          pi / 2,
        );
      const teeth = ST.batch();
      teeth.plate(ink, 0, 0, 0, 0.056, 0.023, 0.034);
      teeth.tube(steel, 0, 0, 0, 0.014, 0.065, 0.014, 0, 0, pi / 2);
      teeth.plate(edge, 0.012, 0.016, 0.003, 0.039, 0.022, 0.023, 0.4);
      teeth.fin(0xf3eddb, 0.024, 0.028, -0.003, 0.021, 0.021, 0.029, 0.27);
      const loop = new THREE.InstancedMesh(teeth.build(), new THREE.MeshPhongMaterial({ vertexColors: true }), 50);
      loop.name = 'chain';
      u.root.add(loop);
      u.chain = loop;
      ST.chainPose(loop, 0);
      u.tip(0, 0, -1.156);
      u.port(0.157, 0.021, -0.138);
      u.paw(1, 0.058, -0.084, 0.006);
      u.paw(-1, -0.274, 0.044, -0.285, u.root, true);
      ST.engraving(u.root, id, -0.147, -0.09, -0.294, 0.137);
    } else {
      const shell = u.part('bomb', 0, 0.031, -0.124);
      shell.orb(steel, 0, 0.031, -0.124, 0.359);
      shell.tube(brass, 0, 0.031, -0.124, 0.369, 0.085, 0.369);
      for (let j = 0; j < 3; j++)
        shell.tube(ink, 0, 0.148 + j * 0.03, -0.124, 0.284 - j * 0.047, 0.027, 0.284 - j * 0.047);
      shell.plate(red, 0, 0.226, -0.124, 0.148, 0.046, 0.161);
      u.part('pin', 0, 0.238, -0.124, u.nodes.bomb).rim(brass, 0, 0.305, -0.119, 0.141, 0.142, 0.153);
      pair((s) => u.paw(s, 0.157 * s, -0.052, -0.122, u.root, s < 0));
      u.tip(0, 0.226, -0.124, u.nodes.bomb);
    }
  }
  function weaponModel(id, hands = true) {
    const kit = ST.rig(id, hands),
      p = kit.profile,
      c = ST.weapons[id].color;
    const L = [
      0.6, 0.431, 0.994, 0.877, 0.601, 0.971, 1.123, 0.958, 0.733, 1.048, 0.912, 0.961, 0.939, 0.884, 1.107, 0.612,
      1.016, 0.674, 1.041, 0.96, 1.235, 1.109, 0.4, 0.864, 0.772, 0.602,
    ][id];
    for (const s of p.dual ? [-1, 1] : [1]) {
      const unit = kit.unit(s);
      if (p.dual) unit.root.position.x = s * p.x;
      if ([0, 15, 16, 22].includes(id)) tools(unit, id, c);
      else if (id === 17 || id === 25) revolver(unit, id, L);
      else if ([1, 2, 3, 4, 5, 18, 20].includes(id)) firearm(unit, id, L, c, p);
      else heavy(unit, id, L, c, p, kit.material);
    }
    return kit.finish();
  }
  ST.weaponModel = weaponModel;
})();
