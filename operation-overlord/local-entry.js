// Build entry for game.local.js only. See README.md for the esbuild command.
import martin from '../assets/cast/martin.webp';
import squad from './squad.mp3';
import dialogue from './voices.mp3';
import { media } from './media.js';
import './game.js';

// Martin's portrait and speech are first used after a menu click. decodeAudioData takes ownership of its input.
Object.assign(media, {
  martin,
  squad: async () => squad.slice().buffer,
  voices: async () => dialogue.slice().buffer,
});
