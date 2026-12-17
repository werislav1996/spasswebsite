/* Local CC0 samples credited in assets/audio/CREDITS.txt and bowl.js. */
(() => {
  const samples = {
    mew: '../assets/studio/mew.mp3',
    ...Object.fromEntries(Object.entries(window.TED_SOUNDS).map(([name, mp3]) =>
      [name, 'data:audio/mpeg;base64,' + mp3]))
  };
  const voices = new Set();
  let purrUntil = 0;
  function stop() {
    for (const voice of voices) voice.pause();
    voices.clear();
    purrUntil = 0;
  }
  function play(name, volume = .32, speed = 1) {
    if (document.hidden || voices.size >= 8 || !samples[name]) return;
    if (name === 'purr') {
      if (performance.now() < purrUntil) return;
      purrUntil = performance.now() + 2300;
    }
    const voice = new Audio(samples[name]);
    voice.volume = volume;
    voice.preservesPitch = false;
    voice.playbackRate = speed;
    voices.add(voice);
    voice.onended = voice.onerror = () => voices.delete(voice);
    voice.play().catch(() => voices.delete(voice));
  }
  window.Meow.sound = { play, stop };
})();