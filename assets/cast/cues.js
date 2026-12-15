/* Short synthesized character cues. The vowel follows the pitch bend. */
function castCue(context, level, character) {
  if (!context || !level || !['martin', 'ted'].includes(character)) return;
  const cat = character === 'ted',
    now = context.currentTime,
    duration = cat ? 0.64 : 0.38;
  const voice = context.createOscillator(),
    vowel = context.createBiquadFilter(),
    volume = context.createGain();
  voice.type = 'sawtooth';
  voice.frequency.setValueCurveAtTime(
    cat ? [330, 500, 720, 745, 710, 660, 575, 480, 328, 266] : [145, 95, 74, 108, 69, 59, 51],
    now,
    duration,
  );
  vowel.type = 'lowpass';
  vowel.Q.value = cat ? 5 : 3;
  vowel.frequency.setValueCurveAtTime(
    cat ? [580, 1300, 1850, 1420, 970, 620] : [390, 670, 490, 270],
    now,
    duration,
  );
  volume.gain.setValueAtTime(0, now);
  volume.gain.linearRampToValueAtTime(0.115 * level, now + 0.045);
  volume.gain.linearRampToValueAtTime(0.08 * level, now + duration * 0.6);
  volume.gain.linearRampToValueAtTime(0, now + duration);
  voice.connect(vowel).connect(volume).connect(context.destination);
  voice.start(now);
  voice.stop(now + duration);
}
