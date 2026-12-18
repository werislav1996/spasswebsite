// Extract the real collision geometry for headless simulation. No rendering,
// networking, input or persistence. Run with Node 22+ from the repository.
import { pathToFileURL } from 'node:url';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';

const cast = process.env.TEDOLUTION_THREE || new URL('../../assets/cast/three.min.js', import.meta.url);
const sandbox = { window: {}, AbortController, performance, console };
runInNewContext(readFileSync(cast, 'utf8'), sandbox);
const three = sandbox.window.THREE;
const previous = Object.getOwnPropertyDescriptor(globalThis, 'THREE');
globalThis.THREE = three;
const { buildWorld } = await import('../world.js');
if (previous) Object.defineProperty(globalThis, 'THREE', previous);
else delete globalThis.THREE;

// Skip painting expensive bitmaps. Three.js still assembles the same scene,
// including the live obstacle calls paired with the visible cover meshes.
function canvas() {
  const empty = () => {};
  const context = {
    fillRect: empty,
    strokeRect: empty,
    beginPath: empty,
    moveTo: empty,
    lineTo: empty,
    closePath: empty,
    fill: empty,
    stroke: empty,
    clip: empty,
    arc: empty,
    ellipse: empty,
    save: empty,
    restore: empty,
    translate: empty,
    scale: empty,
    rotate: empty,
    fillText: empty,
    bezierCurveTo: empty,
    quadraticCurveTo: empty,
    putImageData: empty,
    createRadialGradient: () => ({ addColorStop: empty }),
    createLinearGradient: () => ({ addColorStop: empty }),
    getImageData: () => ({ data: [] }),
    createImageData: () => ({ data: new Uint8Array(0) }),
  };
  return { getContext: () => context };
}

export function exportObstacles(visit = (world) => world.obstacles, chapters = [0, 1, 2, 3, 4, 5, 6]) {
  const previous = Object.getOwnPropertyDescriptor(globalThis, 'document');
  globalThis.document = { createElement: canvas };
  try {
    return chapters.map((chapter) => {
      const world = buildWorld(new three.Scene(), chapter, 2);
      try {
        return visit(world, chapter);
      } finally {
        world.dispose();
      }
    });
  } finally {
    if (previous) Object.defineProperty(globalThis, 'document', previous);
    else delete globalThis.document;
  }
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href)
  console.log(JSON.stringify(exportObstacles()));
