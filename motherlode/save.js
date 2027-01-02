const Saves = (() => {
  const M = typeof module !== 'undefined' ? require('./physics.js') : Mining;
  const { initial, upgrades, ores, WIDTH, CORE, rating, regions, orders, vehicles } = M;
  const encode = (s) => JSON.stringify({ ...s, dug: Array.from(s.dug) });
  function decode(raw) {
    const s = JSON.parse(raw),
      base = initial(0);
    function check(condition) {
      if (!condition) throw Error('Spielstand ist beschädigt oder inkompatibel.');
    }
    const integer = (x, max = 1e10) => Number.isSafeInteger(x) && x >= 0 && x <= max;
    const number = (x) => Number.isFinite(x) && Math.abs(x) < 1e12;
    check(s && [1, 2].includes(s.version) && integer(s.seed, 4294967295));
    if (s.version === 1) {
      // The original indices remain stable. Only upgrade a complete v1 record.
      for (const [k, size] of Object.entries({ cargo: 27, found: 27, scanned: 27, levels: 14, serial: 9 })) {
        check(Array.isArray(s[k]) && s[k].length === size);
        s[k].push(...base[k].slice(size));
      }
      for (const k of [
        'vehicle',
        'fleet',
        'insured',
        'debt',
        'contract',
        'delivered',
        'supplies',
        'docked',
        'signals',
      ])
        s[k] = base[k];
      s.version = 2;
    }
    for (const [k, v] of Object.entries(base)) if (typeof v === 'number') check(number(s[k]));
    for (const k of ['cargo', 'found', 'bag', 'serial', 'tech', 'scanned', 'visited', 'levels', 'done']) {
      check(
        Array.isArray(s[k]) &&
          s[k].length === base[k].length &&
          s[k].every((n, i) =>
            integer(
              n,
              k === 'levels'
                ? upgrades[i][2].length - 1
                : ['tech', 'scanned', 'visited', 'done'].includes(k)
                  ? 1
                  : 1e9,
            ),
          ),
      );
    }
    check(s.stats && Object.keys(base.stats).every((k) => number(s.stats[k]) && s.stats[k] >= 0));
    check(
      s.x >= 0.31 &&
        s.x <= WIDTH - 0.31 &&
        s.y >= -3.2 &&
        s.y < 1e9 &&
        integer(s.locks, 3) &&
        integer(s.won, 1) &&
        typeof s.escape === 'boolean',
    );
    check(s.won || s.y <= CORE);
    check(
      integer(s.vehicle, vehicles.length - 1) &&
        Array.isArray(s.fleet) &&
        s.fleet.length === vehicles.length &&
        s.fleet.every((n) => integer(n, 1)) &&
        s.fleet[0] &&
        s.fleet[s.vehicle],
    );
    check(typeof s.insured === 'boolean' && typeof s.docked === 'boolean' && integer(s.debt));
    check(
      Array.isArray(s.signals) &&
        s.signals.length === M.signals.length &&
        s.signals.every((n) => integer(n, 1)),
    );
    check(
      Array.isArray(s.delivered) &&
        s.delivered.length === orders.length &&
        s.delivered.every((n, i) => integer(n, orders[i][2])),
    );
    check(
      s.contract === -1 ||
        (integer(s.contract, orders.length - 1) && s.delivered[s.contract] < orders[s.contract][2]),
    );
    const max = (i) => rating(s.levels, s.vehicle, i);
    check(s.hp >= 0 && s.hp <= max(4) && s.fuel >= 0 && s.fuel <= max(2) + 0.001 && integer(s.money, 1e12));
    check(s.y === 0 || (s.hp > 0 && s.fuel > 0));
    check(s.energy >= 0 && s.energy <= 100 && s.reserve >= 0 && s.reserve <= max(9));
    check(s.cargo.reduce((sum, n, i) => sum + n * ores[i].kg, 0) <= max(3));
    check(Math.abs(s.vx) < 40 && Math.abs(s.vy) <= 50 && [1, -1].includes(s.dir));
    check(!s.escape || (s.locks === 3 && !s.won));
    if (s.wardenDown !== undefined) check(typeof s.wardenDown === 'boolean' && (!s.wardenDown || s.locks === 3));
    if (s.warden != null) {
      const b = s.warden;
      check(!s.escape && !s.won && !s.report && !s.wardenDown && s.locks === 3 &&
        integer(b.phase, 2) && number(b.timer) && b.timer > 0 && b.timer <= 4 &&
        number(b.drilled) && b.drilled >= 0 && b.drilled < 1 &&
        (b.aim === null || (number(b.aim) && Math.abs(b.aim - 64.5) <= 10)));
    }
    check(Array.isArray(s.dug) && s.dug.every((i) => integer(i, WIDTH * 1e9)));
    s.dug = new Set(s.dug);
    check(s.loose && Object.entries(s.loose).every(([k, i]) => s.dug.has(+k) && integer(i, ores.length - 1)));
    check(Array.isArray(s.zones) && s.zones.every((i) => integer(i, regions.length - 1)));
    check(
      Array.isArray(s.events) &&
        s.events.length < 500 &&
        s.events.every(
          (e) => e && number(e.x) && number(e.y) && number(e.age) && integer(e.r, regions.length - 1),
        ),
    );
    check(
      Array.isArray(s.beacons) &&
        s.beacons.every(
          (b) =>
            Array.isArray(b) &&
            number(b[0]) &&
            b[0] >= 0.31 &&
            b[0] <= WIDTH - 0.31 &&
            number(b[1]) &&
            b[1] > 0 &&
            b[1] <= s.stats.max + 1,
        ),
    );
    check(
      Array.isArray(s.supplies) &&
        s.supplies.every((i) => integer(i, s.beacons.length - 1)) &&
        new Set(s.supplies).size === s.supplies.length,
    );
    check(!s.docked || s.beacons.some(([x, y]) => x === s.x && y === s.y));
    check(
      Array.isArray(s.log) &&
        s.log.length <= 40 &&
        s.log.every((l) => Array.isArray(l) && integer(l[0], 3) && typeof l[1] === 'string'),
    );
    if (s.report)
      check(
        ['depth', 'cost', 'lost'].every((k) => number(s.report[k])) &&
          (s.report.count === undefined || integer(s.report.count)) &&
          (s.report.fee === undefined || integer(s.report.fee)) &&
          (s.report.cap === undefined || integer(s.report.cap, 1e12)) &&
          (s.report.insured === undefined || typeof s.report.insured === 'boolean') &&
          typeof s.report.cause === 'string' &&
          typeof s.report.comment === 'string',
      );
    return s;
  }
  let db;
  function open() {
    return (db ??= new Promise((resolve, reject) => {
      const req = indexedDB.open('nassfutter.motherlode', 1);
      req.onupgradeneeded = () => req.result.createObjectStore('slots');
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
    }));
  }
  async function access(id, payload) {
    const connection = await open(),
      tx = connection.transaction('slots', payload ? 'readwrite' : 'readonly');
    const store = tx.objectStore('slots'),
      request = payload ? store.put(payload, id) : store.get(id);
    return new Promise((resolve, reject) => {
      tx.oncomplete = () => resolve(request.result);
      tx.onabort = () => reject(tx.error);
      tx.onerror = () => reject(tx.error);
    });
  }
  function save(id, s) {
    const row = { id, date: Date.now(), depth: s.stats.max, seed: s.seed, money: s.money, raw: encode(s) };
    return access(id, row).then(() => row);
  }
  const slots = () => Promise.all([1, 2, 3].map((i) => access(i)));
  return { save, slots, decode, encode, read: access };
})();
if (typeof module !== 'undefined') module.exports = Saves;
