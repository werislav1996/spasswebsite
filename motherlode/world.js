const MineWorld = (() => {
  const { regions, ores, sites, strata } = typeof module !== 'undefined' ? require('./content.js') : MineData;
  const WIDTH = 128,
    CHUNK = 24,
    FLOOR = 1800,
    CORE = 1798;
  const AIR = -1,
    WALL = -2,
    ROCK = -3,
    SEAL = -4;
  const gears = [59, 69, 64]; // activation order
  const key = (x, y) => y * WIDTH + x;
  const region = (y) => strata.findLast((i) => regions[i][0] <= Math.max(y, 0));
  function hash(seed, x, y) {
    let n = seed ^ Math.imul(x, 374761393) ^ Math.imul(y, 668265263);
    n = Math.imul(n ^ (n >>> 13), 1274126177);
    return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
  }
  function shaft(seed, y) {
    return 9 + Math.floor(hash(seed, 32, Math.floor(y / 64)) * 110);
  }
  function chamber(x, y) {
    return sites.findIndex(([sx, sy]) => Math.abs(x - sx) <= 2 && y >= sy - 3 && y < sy);
  }
  // Seeded cavities span chunk boundaries. Only carve additional air so existing paths stay usable.
  function basin(seed, y) {
    const band = Math.floor(y / 32),
      z = region(y);
    if (![9, 10, 11, 12, 13].includes(z)) return null;
    const centre = band * 32 + 16;
    if (Math.abs(y - centre) > 4) return null;
    const x = 48 + Math.floor(hash(seed, band, 720) * 34);
    const radius = z === 11 ? 6 : Math.round(11 * Math.sqrt(1 - ((y - centre) / 5) ** 2));
    return { x, centre, radius, z };
  }
  function pool(seed, x, y) {
    const b = basin(seed, Math.floor(y));
    return b && (b.z === 10 || b.z === 12) && y >= b.centre && Math.abs(Math.floor(x) - b.x) <= b.radius
      ? b.z
      : 0;
  }
  function naturalAir(seed, x, y, sx) {
    if (y <= 9) return false;
    const cave =
      Math.sin(x * 0.39 + y * 0.16 + (seed % 117)) +
      Math.cos(y * 0.49 - x * 0.13) +
      Math.sin(y * 0.18 + x * 0.52 + (seed % 19));
    return cave > 2.19 ||
      (y % 64 > 16 && y % 64 < 42 && (x === sx || (y % 64 >= 39 && Math.abs(x - sx) < 7)));
  }

  // Put the transfer gallery over an existing ledge. Never fill a cave to make a floor.
  // The two outer strips stay clear of the story rooms, lakes, vault and central descent.
  function outpost(seed, band, side) {
    const start = band * 100;
    // The eastern mine has a solid cap. The western grate opens straight onto the shaft.
    const top = start + (side > 0 ? 7 + Math.floor(hash(seed, 13, band) * 4) : band ? 4 : 0);
    const length = 4 + Math.floor(hash(seed, side * 719, band) * 3);
    const offset = Math.floor(hash(seed, side * 727, band) * 14);
    const depth = Math.floor(hash(seed, side * 733, band) * 9);
    for (let row = 0; row < 9; row++) {
      const y = start + 32 + ((depth + row) % 9);
      const sx = shaft(seed, y);
      for (let n = 0; n < 14; n++) {
        const x = 64 + side * (31 + ((offset + n) % 14));
        let floor = true;
        for (let d = -1; d <= length + 1 && floor; d++) floor = !naturalAir(seed, x + side * d, y, sx);
        if (floor) return { x, y, side, vein: x + side * length, top };
      }
    }
    // Entirely perforated shelves still get an open route; the driver can hover at the pump.
    const x = 64 + side * (31 + offset);
    return { x, y: start + 34, side, vein: x + side * length, top };
  }

  class World {
    constructor(state) {
      this.state = state;
      this.cache = new Map();
      this.outposts = new Map();
    }
    shafts(y) {
      const band = Math.floor(Math.max(0, y) / 100);
      if (!this.outposts.has(band)) {
        this.outposts.set(band, [-1, 1].map((side) => outpost(this.state.seed, band, side)));
        if (this.outposts.size > 6) this.outposts.delete(this.outposts.keys().next().value);
      }
      return this.outposts.get(band);
    }
    build(chunk) {
      const { seed } = this.state,
        start = chunk * CHUNK;
      const cells = new Int16Array(WIDTH * CHUNK);
      // Evaluate veins on a shared grid so that their shape crosses chunk edges.
      const veins = new Map();
      for (let y = start; y < start + CHUNK; y++) {
        veins.clear(); // Ore eligibility can change within a two-row vein.
        const r = region(y),
          room = basin(seed, y),
          danger = 0.015 + strata.indexOf(r) * 0.002,
          available = ores.filter((o) => o.from <= y && y <= o.to);
        const total = available.reduce((sum, o) => sum + o.rate, 0);
        const sx = shaft(seed, y), shafts = this.shafts(y);
        // West favours small, valuable samples. East favours high prices per piece.
        const grades = shafts.map(({ side, y: floor }) => {
          if (y < floor || y > floor + 16) return null;
          const worth = (o) => side < 0 ? o.price / o.kg : o.price;
          const grade = available.filter((o) => side < 0 ? o.kg <= 2 : o.kg >= 3);
          return (grade.length ? grade : [...available]).sort((a, b) => worth(b) - worth(a)).slice(0, 3);
        });
        for (let x = 0; x < WIDTH; x++) {
          const i = key(x, y - start),
            a = hash(seed, x, y),
            b = hash(seed + 1, x, y);
          let tile = ROCK;
          if (naturalAir(seed, x, y, sx)) tile = AIR;
          else {
            const vx = Math.floor((x + (a < 0.2 ? 1 : 0)) / 3),
              vy = Math.floor((y + (b < 0.2 ? 1 : 0)) / 2),
              v = key(vx, vy);
            if (!veins.has(v)) {
              let t = hash(seed + 6, vx, vy) * total;
              veins.set(v, available.find((o) => (t -= o.rate) < 0)?.id ?? 0);
            }
            if (a < 0.105 || (hash(seed + 5, vx, vy) < 0.33 && b < 0.61)) tile = veins.get(v);
            if (y > 10 && hash(seed + 4, x, y) < danger) tile = 10_000 + r;
          }
          if (room && Math.abs(x - room.x) <= room.radius) tile = AIR;
          if (room && Math.abs(x - room.x) === room.radius + 1 && tile !== AIR && b < 0.55)
            tile = 27 + (r - 9);
          if (x < 36 || x > 92) {
            const index = x < 36 ? 0 : 1, f = shafts[index], dy = y - f.y;
            const lane = Math.abs(x - f.x) <= 1;
            const gallery = dy >= -3 && x >= Math.min(f.x, f.vein) - 1 && x <= Math.max(f.x, f.vein) + 1;
            if (y >= f.top && dy < 0 && (lane || gallery)) tile = AIR;
            else if (grades[index] && tile !== AIR && tile < 10000) {
              const dx = Math.abs(x - f.vein - Math.round(Math.sin(dy * 0.45) * f.side));
              if (dx <= 2 && (dy < 2 || hash(seed + 77, x, y) < 0.34 - dx * 0.08)) {
                const rank = dy < 2 ? 0 : Math.floor(grades[index].length * hash(seed + 81, x, y));
                const ore = grades[index][rank];
                if (!ores[tile] || ores[tile].price < ore.price) tile = ore.id;
              }
            }
          }
          if (y < 8 && x === 64) tile = [ROCK, 1, 0, ROCK, 2, 12, ROCK, 1][y];
          if (chamber(x, y) >= 0) tile = AIR;
          if (y >= CORE - 5 && y < CORE && Math.abs(x - 64) < 10) tile = AIR;
          if (y === CORE - 1 && gears.includes(x)) tile = SEAL;
          if (y >= CORE && y < FLOOR) tile = ROCK;
          cells[i] = tile;
        }
      }
      this.cache.set(chunk, cells);
      if (this.cache.size > 10) this.cache.delete(this.cache.keys().next().value);
      return cells;
    }
    at(x, y) {
      if (x < 0 || x >= WIDTH) return WALL;
      if (y < 0) return AIR;
      if (!this.state.won && y >= CORE) return WALL;
      if (this.state.dug.has(key(x, y))) return AIR;
      const c = Math.floor(y / CHUNK);
      return (this.cache.get(c) || this.build(c))[key(x, y % CHUNK)];
    }
    clear(x, y) {
      this.state.dug.add(key(x, y));
    }
  }
  return {
    World,
    WIDTH,
    CHUNK,
    FLOOR,
    CORE,
    AIR,
    WALL,
    ROCK,
    SEAL,
    gears,
    key,
    hash,
    region,
    shaft,
    chamber,
    basin,
    pool,
  };
})();
if (typeof module !== 'undefined') module.exports = MineWorld;
