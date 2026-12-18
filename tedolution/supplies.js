import { weapons } from './combat/arsenal.js';
import { rooms } from './world/terrain.js';
import { centre } from './combat/space.js';

const arsenal = [
  [2, 15],
  [3, 13],
  [6, 17],
  [5, 14],
  [9, 11],
  [7, 16],
  [4, 8],
];
const names = { medical: 'Sanitätspaket', plates: 'Panzerplatten', ammo: 'Munition und Granate' };
export function supplies(sim, chapter, wave, prior = []) {
  const items = [],
    taken = new Set(
      Array.isArray(prior) ? prior.filter((id) => Number.isInteger(id) && id >= 0 && id < 5) : []
    );
  function add(id, x, z, type, weapon, where = '') {
    if (taken.has(id)) return;
    const p = { x, z, radius: 0.36 };
    sim.space.place(p, x, z);
    items.push({
      ...p,
      id,
      y: sim.ground(p.x, p.z),
      type,
      weapon,
      where,
      name: type === 'weapon' ? weapons[weapon].name : names[type],
    });
  }
  const roomList = rooms(chapter);
  roomList.forEach(({ x, z, name }, i) =>
    add(i, x, z, 'weapon', wave ? (wave + chapter + i * 5) % 10 : arsenal[chapter][i], name)
  );
  add(2, -2.45, wave ? -47 : -15, 'medical');
  add(3, 2.45, -44, 'ammo');
  add(4, -2.5, wave ? -56 : -74, 'plates');
  const p = sim.player;
  function usable(item) {
    if (item.type === 'medical') return p.hp < p.maxHp || p.medkits < 2;
    if (item.type === 'plates') return p.armor < 3;
    if (item.type === 'ammo')
      return (
        p.grenades < 3 + Math.min(sim.buffs.grenades, 5) + (sim.difficulty === 0 ? 1 : 0) ||
        [p.primary, p.side].some((i) => p.stock[i] < sim.stockFor(weapons[i]))
      );
    return ![p.primary, p.side, p.blade].includes(item.weapon);
  }
  function near() {
    if (p.dead || p.melee || p.dodge || p.vault) return null;
    let nearest = null,
      d = 2.45;
    for (const item of items) {
      const range = Math.hypot(item.x - p.x, item.y - p.y, item.z - p.z);
      if (range < d && usable(item) && sim.space.clear(centre(p), { ...item, y: item.y + 0.56 })) {
        nearest = item;
        d = range;
      }
    }
    return nearest;
  }
  function take(item) {
    if (!item || near() !== item) return false;
    if (item.type === 'medical') {
      if (p.hp < p.maxHp) p.hp = Math.min(p.maxHp, p.hp + 52);
      else p.medkits++;
    } else if (item.type === 'plates') sim.repair(p, 2);
    else if (item.type === 'ammo') {
      for (const id of [p.primary, p.side]) {
        const max = sim.stockFor(weapons[id]);
        p.stock[id] = Math.min(max, p.stock[id] + Math.ceil(max * 0.5));
      }
      p.grenades = Math.min(
        3 + Math.min(sim.buffs.grenades, 5) + (sim.difficulty === 0 ? 1 : 0),
        p.grenades + 1
      );
    } else {
      const i = item.weapon;
      sim.equip({ [i < 10 ? 'primary' : i < 12 ? 'side' : 'blade']: i });
      p.weapon = i;
    }
    sim.sync();
    items.splice(items.indexOf(item), 1);
    taken.add(item.id);
    p.interact = 1;
    p.gate = p.revive = false;
    sim.event('pickup', p, { item });
    return true;
  }
  return { items, near, take, save: () => Array.from(taken) };
}

// All field cases use a common shell. Lid inserts carry separate symbols.
export function caseModels(T, scene) {
  const frame = new T.InstancedMesh(
    new T.BoxGeometry(),
    new T.MeshStandardMaterial({ metalness: 0.63, roughness: 0.39 }),
    70
  );
  const glass = new T.InstancedMesh(new T.BoxGeometry(), new T.MeshBasicMaterial({ toneMapped: false }), 35);
  for (const m of [frame, glass]) {
    m.frustumCulled = false;
    m.count = 0;
    scene.add(m);
  }
  frame.castShadow = frame.receiveShadow = true;
  const temp = new T.Object3D(),
    ink = new T.Color();
  return (items, t) => {
    frame.count = glass.count = 0;
    for (const a of items || []) {
      const box = (m, c, x, y, z, w, h, d, rz = 0) => {
        temp.position.set(a.x + x, a.y + y, a.z + z);
        temp.rotation.set(0, 0, rz);
        temp.scale.set(w, h, d);
        temp.updateMatrix();
        m.setMatrixAt(m.count, temp.matrix);
        m.setColorAt(m.count++, ink.setHex(c));
      };
      const c = { medical: 0x65ffbd, ammo: 0xffc35c, weapon: 0x9bd9ff, plates: 0x9d92ff }[a.type];
      box(frame, 0x22333e, 0, 0.27, 0, 1.12, 0.5, 0.66);
      box(frame, 0x53606a, 0, 0.54, 0, 1.16, 0.1, 0.7);
      for (const s of [-1, 1]) {
        box(frame, 0xad8350, s * 0.44, 0.31, 0, 0.081, 0.62, 0.74);
        box(frame, 0x0f1721, s * 0.44, 0.31, 0.375, 0.11, 0.16, 0.03);
        box(glass, c, 0, 0.43, s * 0.341, 0.52, 0.032, 0.026);
      }
      const y = 0.94 + 0.057 * Math.sin(t * 2.3 + a.x);
      if (a.type === 'medical') {
        box(glass, c, 0, y, 0, 0.36, 0.105, 0.09);
        box(glass, c, 0, y, 0, 0.105, 0.36, 0.09);
      } else if (a.type === 'weapon') {
        box(glass, c, 0, y, 0, 0.54, 0.103, 0.09, 0.36);
        box(glass, c, -0.122, y - 0.12, 0, 0.08, 0.19, 0.09, -0.31);
      } else
        for (let k = -1; k <= 1; k++)
          box(glass, c, k * 0.13, y, 0, 0.075, 0.26, 0.065, a.type === 'plates' ? 0.67 : 0);
    }
    for (const m of [frame, glass]) {
      m.instanceMatrix.needsUpdate = true;
      if (m.instanceColor) m.instanceColor.needsUpdate = true;
    }
  };
}
