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
  class World {
    constructor(state) {
      this.state = state;
      this.cache = new Map();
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
        const sx = shaft(seed, y);
        for (let x = 0; x < WIDTH; x++) {
          const i = key(x, y - start),
            a = hash(seed, x, y),
            b = hash(seed + 1, x, y);
          let tile = ROCK;
          const cave =
            Math.sin(x * 0.39 + y * 0.16 + (seed % 117)) +
            Math.cos(y * 0.49 - x * 0.13) +
            Math.sin(y * 0.18 + x * 0.52 + (seed % 19));
          if (
            y > 9 &&
            (cave > 2.19 ||
              (y % 64 > 16 && y % 64 < 42 && (x === sx || (y % 64 >= 39 && Math.abs(x - sx) < 7))))
          )
            tile = AIR;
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
