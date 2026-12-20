// Diana's Revenge · one cached mono buffer per shot or mechanical contact.
// The mission schedules contacts, so an interrupted reload has no pending audio.
(() => {
  'use strict';
  const banks = new WeakMap(), tau = 2 * Math.PI;
  // Reflections mix a low-passed copy of the pressure wave, never a second trigger.
  // Delay in seconds, relative gain. Keep the long hall return below the next shot.
  const rooms = {
    yard:    [[.047, .058], [.078, .014]],
    passage: [[.011, .19], [.023, .115], [.041, .071], [.061, .038]],
    hall:    [[.032, .13], [.071, .079], [.114, .05], [.163, .029], [.221, .014]]
  };

  // Reuse the same crack across scenes, without consuming randomness from the game.
  function noise(seed) {
    return () => ((seed = Math.imul(seed, 1664525) + 1013904223 >>> 0) / 2147483648) - 1;
  }

  function report(ctx, short, room, locked) {
    const rate = ctx.sampleRate, taps = rooms[room];
    const buffer = ctx.createBuffer(1, Math.ceil(rate * (taps.at(-1)[0] + .145)), rate);
    const out = buffer.getChannelData(0);
    const latch = locked ? .026 : room === 'hall' ? (short ? .067 : .094) : (short ? .108 : .075);
    const random = noise(short ? 711 : 141);
    const offsets = taps.map(([seconds]) => Math.round(seconds * rate));
    let low = 0, phase = 0, reflected = 0;
    const cutoff = 1 - Math.exp(-tau * 2580 / rate);
    for (let i = 0; i < rate * .145; i++) {
      const t = i / rate, white = random();
      low += cutoff * (white - low);
      phase += tau * ((short ? 111 : 53) + (short ? 218 : 124) * Math.exp(-t * 92)) / rate;
      const pressure = Math.sin(phase) * (short ? .26 : .43) * Math.exp(-t * (short ? 85 : 54));
      const crack = (short ? white - .55 * low : low) * .53 * Math.exp(-t * (short ? 114 : 76));
      const direct = pressure + crack;
      const u = t - latch;
      const returnSound = u < 0 ? 0 : ((short ? white - low : low) * .21 +
        Math.sin(u * tau * (short ? 1690 : 840)) * .115) * Math.exp(-u * (short ? 113 : 147));
      out[i] += direct + returnSound * (locked ? .44 : 1);
      reflected += cutoff * (direct - reflected);
      for (let j = 0; j < taps.length; j++) out[i + offsets[j]] += reflected * taps[j][1];
    }
    return buffer;
  }

  // Duration, frame resonance, noise and body levels. Fabric, catch, magazine,
  // spring and returning palm each have one attack, with a lighter pistol frame.
  const contacts = {
    start:    [.090, 195, .12, .025],
    unlatch:  [.050, 670, .25, .092],
    withdraw: [.142, 270, .20, .041],
    seat:     [.093, 295, .32, .25],
    bolt:     [.071, 880, .28, .14],
    grip:     [.074, 171, .16, .062]
  };
  function contact(ctx, short, mark) {
    const [duration, hz, rustle, body] = contacts[mark], rate = ctx.sampleRate;
    const buffer = ctx.createBuffer(1, Math.ceil(rate * duration), rate);
    const out = buffer.getChannelData(0), metal = mark === 'bolt' || mark === 'unlatch';
    const cutoff = 1 - Math.exp(-tau * (short ? 1650 : 1020) / rate);
    const random = noise(Math.round(hz * rate));
    let low = 0, phase = 0;
    for (let i = 0; i < out.length; i++) {
      const t = i / out.length, white = random();
      low += cutoff * (white - low);
      phase += tau * hz * (short ? 1.53 : 1) * (.4 + .6 * Math.exp(-t * 5)) / rate;
      const surface = (metal ? white - low : low) * rustle;
      out[i] = (surface + Math.sin(phase) * body) * Math.exp(-t * (metal ? 8 : 5));
    }
    return buffer;
  }

  window.teddyWeaponSound = function(ctx, index, mark, room = 'yard', locked = false) {
    if (!banks.has(ctx)) banks.set(ctx, new Map());
    const bank = banks.get(ctx), short = index === 1;
    const key = index + '/' + (mark === 'shot' ? room + (locked ? '/locked' : '') : mark);
    if (!bank.has(key)) bank.set(key, mark === 'shot' ? report(ctx, short, room, locked) : contact(ctx, short, mark));
    return bank.get(key);
  };
})();
