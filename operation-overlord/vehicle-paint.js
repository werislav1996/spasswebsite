// Packed, seamless workshop surface at 2.4 m per repeat. The same atlas drives
// chipped paint, pitting, oil streaks and the deposit line on wheels and hulls.
import { seeded } from './campaign.js';

const T = window.THREE;
const library = new Map();
let atlas;

function sheet() {
  const size = 256, rand = seeded(76412);
  const field = new Uint8Array(size * size * 4);
  const noise = n => {
    const grid = Float32Array.from({ length:n*n }, rand);
    const sample = (x,y) => grid[(x % n) + (y % n)*n];
    return (x,y) => {
      const u = Math.floor(x), v = Math.floor(y);
      const a = x-u, b = y-v;
      return (1-b)*((1-a)*sample(u,v)+a*sample(u+1,v)) +
        b*((1-a)*sample(u,v+1)+a*sample(u+1,v+1));
    };
  };
  const clouds = noise(8), scale = noise(32), grain = noise(128);
  for (let y=0; y<size; y++) for (let x=0; x<size; x++) {
    const i = 4*(x+size*y);
    const a = clouds(x/32,y/32), b = scale(x/8,y/8), c = grain(x/2,y/2);
    field[i] = 255*(.48*a+.26*b+.14*c+.12*rand());
    field[i+1] = 255*(.38*grain(x/2,y/32)+.33*scale(x/8,y/64)+.29*rand());
    field[i+2] = 255*(.39*c+.26*b+.35*rand());
    field[i+3] = 0;
  }
  for (let i=0; i<160; i++) {
    const x = rand()*size, y = rand()*size, angle = rand()*5;
    const length = 3+rand()**3*27;
    for (let j=0; j<length; j++) {
      const u = Math.floor(x+j*Math.cos(angle)) & 255;
      const v = Math.floor(y+j*Math.sin(angle)) & 255;
      field[4*(u+size*v)+3] = 55+178*rand();
    }
  }
  const texture = new T.DataTexture(field, size, size);
  texture.wrapS = texture.wrapT = T.RepeatWrapping;
  texture.generateMipmaps = true;
  texture.minFilter = T.LinearMipmapLinearFilter;
  texture.magFilter = T.LinearFilter;
  texture.anisotropy = 2;
  texture.needsUpdate = true;
  return texture;
}

export function vehiclePaint(marine = false, damage = 0) {
  const key = +marine + '/' + damage;
  if (library.has(key)) return library.get(key);
  atlas ??= sheet();
  const mat = new T.MeshPhongMaterial({
    vertexColors: true, shininess: marine ? 47 : 18, specular: marine ? 0x666f72 : 0x343735,
  });
  mat.customProgramCacheKey = () => 'overlord-vehicle-' + key;
  mat.onBeforeCompile = shader => {
    shader.uniforms.wearSheet = { value: atlas };
    shader.vertexShader = 'varying vec3 panel; varying vec3 weights;\n' +
      shader.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
      panel = position;
      weights = abs(normal);
      weights *= weights;
      weights /= max(.01, weights.x+weights.y+weights.z);`);
    shader.fragmentShader = 'varying vec3 panel; varying vec3 weights; uniform sampler2D wearSheet;\n' +
      shader.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>
      vec3 u=panel/2.4;
      vec4 wear=texture2D(wearSheet, u.zy)*weights.x+
        texture2D(wearSheet,u.xz)*weights.y+texture2D(wearSheet,u.xy)*weights.z;
      float rubber=1.-smoothstep(.017,.045,diffuseColor.g);
      float canvas=smoothstep(.026,.093,diffuseColor.r-diffuseColor.b)*(1.-rubber);
      float metal=1.-max(canvas,rubber);
      float scale=smoothstep(.64,.78,wear.r*.56+wear.g*.44);
      float scratch=smoothstep(.12,.8,wear.a)*metal;
      float mud=(1.-smoothstep(.11,.93,panel.y+.52*wear.r-.28))*smoothstep(.37,.76,wear.b);
      float soot=smoothstep(.12,.86,wear.r*.71+wear.g*.29+.075)*${damage.toFixed(1)}*.48;
      diffuseColor.rgb *= .55+.4*wear.r+.31*wear.g+.19*wear.b;
      diffuseColor.rgb=mix(diffuseColor.rgb, vec3(.155,.058,.021),scale*metal*.89);
      diffuseColor.rgb+=scratch*vec3(.23,.245,.24);
      diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.112,.079,.041),mud*${marine?'.11':'.74'});
      diffuseColor.rgb*=1.-soot;
      diffuseColor.rgb+=vec3(.021,.01,.003)*soot*wear.b;
      float enamel=metal*(1.-mud*.7)*(1.-soot)*(1.-scale);
      `).replace('#include <specularmap_fragment>', `#include <specularmap_fragment>
        specularStrength*=.09+enamel*(.47+wear.g)+scratch;`)
      .replace('#include <opaque_fragment>', `
        float grazing=1.-abs(dot(normal,normalize(vViewPosition)));
        outgoingLight+=vec3(.11,.13,.14)*pow(grazing,2.35)*enamel;
        #include <opaque_fragment>`);
  };
  library.set(key,mat);
  return mat;
}
