// Drive the browser's real campaign state machine with the same pilot as Node.
// Accelerated clock. Standard damage. Render one frame per second of test time.
import { pilot } from '../tools/pilot.js';

export async function campaign(api) {
  const draw = api.engine.draw;
  let frames = 0,
    chooser,
    sim,
    decision,
    decisionFrame = 0,
    retries = 0,
    elapsed = 0;
  const visited = new Set(),
    objectives = new Set(),
    clips = [],
    deaths = [];
  let prior = '';
  api.stats = false;
  api.engine.draw = (dt, frame) => {
    if (frames % 30 === 0) draw(dt, frame);
  };
  // The pilot aims in world coordinates, independent of the previous rendered frame.
  api.engine.ray = () => null;
  api.control.read = () => {
    if (sim !== api.sim) {
      sim = api.sim;
      chooser = pilot(sim, api.mission);
      decisionFrame = 0;
    }
    if (decisionFrame % 3 === 0) decision = chooser(decisionFrame / 3);
    decisionFrame++;
    api.control.yaw = decision.yaw;
    api.control.pitch = decision.pitch;
    return { ...decision };
  };
  const button = (key) => document.querySelector('[data-do="' + key + '"]').click();
  button('new');
  button('begin');
  while (frames < 30 * 2400 && api.mode !== 'complete') {
    if (api.god) throw Error('Unverwundbarkeit ist aktiv');
    const { chapter, index } = api.mission;
    visited.add(chapter);
    objectives.add(chapter + '/' + index);
    if (api.mode === 'supply') button('back');
    if (api.mode === 'defeat') {
      deaths.push([chapter, index, api.seconds]);
      if (++retries > 7) break;
      button('retry');
    }
    if (api.mode === 'film' && prior !== 'film')
      clips.push([chapter, index, document.querySelector('#cine').firstChild.textContent]);
    prior = api.mode;
    if (api.mode !== 'play' && api.mode !== 'film') throw Error('Unerwarteter Modus ' + api.mode);
    frames++;
    elapsed = (frames * 1000) / 30;
    window.advanceGame(elapsed);
    if (frames % 120 === 0) await new Promise((r) => setTimeout(r, 0));
  }
  return {
    mode: api.mode,
    visited: [...visited],
    objectives: objectives.size,
    clips,
    deaths,
    seconds: api.seconds,
    elapsed: elapsed / 1000,
    location: [api.mission.chapter, api.mission.index],
    hp: api.sim.player.hp,
    status: api.mission.title,
  };
}
