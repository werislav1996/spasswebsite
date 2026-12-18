import { animationNames, audition } from './characters/motion.js';
import { weapons, enemies } from './combat.js';
import { names, chapters } from './mission.js';
const $ = (id) => document.getElementById(id);
export function install(api) {
  const root = $('debug'),
    T = THREE;
  const rows = (items) => items.map((v, i) => '<option value="' + i + '">' + v + '</option>').join('');
  const characters = ['ted', 'martin', 'diana', 'lara', 'guard', ...enemies.map((_, i) => i)];
  const sounds = [
    'shot',
    'melee',
    'step',
    'break',
    'armor',
    'parry',
    'explode',
    'reload',
    'special',
    'warn',
    'death',
  ];
  const clips = animationNames;
  let selected = 0,
    boxes = [],
    paths = [];
  root.innerHTML =
    '<b>Entwicklung · F2 schliesst</b><select id="dchapter">' +
    rows(names) +
    '</select><select id="dpoint"></select><button id="dgo">Start</button><button id="dgod">Unverwundbar</button><button id="dslow">Zeitlupe</button>' +
    '<select id="dkind">' +
    rows(characters.map((k) => enemies[k]?.name || k)) +
    '</select><button id="dmodel">Modell</button><button id="dspawn">Erzeugen</button><select id="dclip">' +
    rows(clips) +
    '</select><label>Rüstung<input id="darmor" type="range" min="0" max="3" value="3"></label>' +
    '<select id="dweapon">' +
    rows(weapons.map((w) => w.name)) +
    '</select><button id="dapply">Ausrüsten</button><select id="dsound">' +
    rows(sounds) +
    '</select><button id="dplay">Abspielen</button><button id="dcam">Kamera</button><br>' +
    '<select id="dcount">' +
    rows([10, 25, 50, 100]) +
    '</select><button id="dstress">Fraktionskampf</button><label><input id="dcoll" type="checkbox">Kollision / Wege</label>';
  const buttons = (id, fn) => ($(id).onclick = fn);
  $('dchapter').onchange = () =>
    ($('dpoint').innerHTML = rows(chapters[+$('dchapter').value].map((o) => o.title)));
  $('dchapter').onchange();
  buttons('dgo', () => api.jump(+$('dchapter').value, +$('dpoint').value));
  buttons('dgod', () => {
    api.god = !api.god;
    $('dgod').classList.toggle('active', api.god);
  });
  buttons('dslow', () => {
    api.rate = api.rate === 1 ? 0.24 : 1;
    $('dslow').classList.toggle('active', api.rate < 1);
  });
  buttons('dmodel', () => api.inspect(characters[+$('dkind').value]));
  buttons('dspawn', () => {
    const k = characters[+$('dkind').value];
    if (typeof k === 'number' || k === 'guard') api.spawn(k);
    else api.inspect(k);
  });
  buttons('dapply', () => api.equip(+$('dweapon').value));
  buttons('dplay', () => api.sfx(sounds[+$('dsound').value], +$('dweapon').value));
  buttons('dcam', () => {
    api.engine.angle = (++selected * Math.PI) / 2;
    api.control.shoulder *= -1;
  });
  buttons('dstress', () => {
    if (!api.sim) api.jump(5, 0);
    const count = [10, 25, 50, 100][+$('dcount').value];
    for (let i = api.sim.units.filter((u) => u.spec && !u.dead).length; i < count; i++)
      api.spawn((i % 3) * 8 + ((i * 5) % 8), i);
  });
  $('darmor').oninput = () => {
    if (api.sim) api.sim.player.armor = +$('darmor').value;
  };
  addEventListener('keydown', (e) => {
    if (e.key === 'F2') {
      e.preventDefault();
      root.hidden = !root.hidden;
      if (!root.hidden && document.pointerLockElement) document.exitPointerLock();
    }
    if (e.key === 'F3') api.stats = !api.stats;
  });
  function draw() {
    const t = (api.engine.time % 1.2) / 1.2,
      i = +$('dclip').value;
    if (api.mode === 'inspect') {
      const state = audition(i, t),
        weapon = +$('dweapon').value;
      if (i < 19 || i >= 35) {
        state.weapon = weapon;
        state[weapon < 10 ? 'primary' : weapon < 12 ? 'side' : 'blade'] = weapon;
      }
      api.preview({ ...state, armor: +$('darmor').value });
    }
    const enabled = $('dcoll').checked && api.sim;
    const obs = enabled ? api.engine.world.obstacles : [],
      units = enabled ? api.sim.units : [];
    for (const [i, box] of boxes.entries()) box.visible = i < obs.length;
    for (const [i, line] of paths.entries()) line.visible = i < units.length;
    obs.forEach((o, i) => {
      if (!boxes[i]) {
        const b = new T.Box3Helper(new T.Box3(), 0xffc82c);
        api.engine.scene.add(b);
        boxes.push(b);
      }
      boxes[i].box.min.set(o.x - o.w / 2, 0, o.z - o.d / 2);
      boxes[i].box.max.set(o.x + o.w / 2, o.h, o.z + o.d / 2);
    });
    units.forEach((u, i) => {
      if (!paths[i]) {
        const line = new T.Line(
          new T.BufferGeometry().setFromPoints([new T.Vector3(), new T.Vector3()]),
          new T.LineBasicMaterial({ color: 0x32ffff, depthTest: false })
        );
        line.frustumCulled = false;
        api.engine.scene.add(line);
        paths.push(line);
      }
      const a = paths[i].geometry.attributes.position;
      paths[i].visible = !!u.nav && !u.dead;
      if (u.nav) {
        a.setXYZ(0, u.x, 0.45, u.z);
        a.setXYZ(1, u.nav.x, 0.45, u.nav.z);
        a.needsUpdate = true;
      }
    });
  }
  return draw;
}
