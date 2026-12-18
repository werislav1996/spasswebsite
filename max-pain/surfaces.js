'use strict';
(() => {
  // MP_SURFACES. One tileable texture array for the whole View. The channels
  // hold linear albedo variation, two local slopes and the clear coat response.
  // All sizes below describe one repeat in metres, independent of part scale.
  const metres = {
    oak: 1.84,
    steel: 1.12,
    enamel: 1.6,
    leather: 1.12,
    cloth: 0.62,
    concrete: 2.16,
    carton: 0.95,
    ceiling: 2.4,
    ice: 1.72,
    rubber: 0.78,
    glass: 2.8,
  };
  const names = Object.keys(metres);
  function rng(seed) {
    return () => {
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
      return seed / 4294967296;
    };
  }
  const size = 256,
    area = size * size;
  const wrap = (x) => x - Math.floor(x);
  const ridge = (v) => Math.abs(wrap(v + 0.5) - 0.5);
  const line = (v, width) => Math.max(0, 1 - ridge(v) / width);
  const ease = (v) => v * v * (3 - 2 * v);
  function grain(random) {
    const field = Float32Array.from({ length: area }, () => random() * 2 - 1);
    // Periodic value noise, including at the far edge of a warped board.
    return (u, v, w, h = w) => {
      const x = u * w,
        y = v * h,
        i = Math.floor(x),
        j = Math.floor(y);
      const a = ease(x - i),
        b = ease(y - j),
        l = i & (w - 1),
        r = (i + 1) & (w - 1);
      const t = (j & (h - 1)) * size,
        f = ((j + 1) & (h - 1)) * size;
      return (
        (field[t + l] * (1 - a) + field[t + r] * a) * (1 - b) +
        (field[f + l] * (1 - a) + field[f + r] * a) * b
      );
    };
  }

  function create(T) {
    const random = rng(0x664d50),
      noise = grain(random);
    const pixels = new Uint8ClampedArray(names.length * area * 4);
    const heights = new Float32Array(names.length * area);
    for (let y = 0; y < size; y++)
      for (let x = 0; x < size; x++) {
        const u = x / size,
          v = y / size,
          point = y * size + x;
        const grit = random() * 2 - 1,
          cloud = noise(u, v, 4),
          blot = noise(u, v, 16),
          fleck = noise(u, v, 64);
        const mottled = cloud * 0.44 + blot * 0.29 + fleck * 0.23 + grit * 0.18;
        const brush = noise(u, v, 4, 128) * 0.25 + noise(u, v, 2, 16) * 0.12;
        let idx = point;
        function put(tone, relief, sheen) {
          pixels[idx * 4] = 128 + tone * 118;
          pixels[idx * 4 + 3] = sheen * 255;
          heights[idx] = relief;
          idx += area;
        }
        // Saw-cut oak, alternating boards, grain curling around a knot.
        const plank = wrap(v * 6),
          board = Math.floor(v * 6);
        const knot = Math.hypot(ridge(u - 0.29) * 6, ridge(v - 0.41) * 15);
        const curl = Math.max(0, 1 - knot);
        const warp = v + noise(u, v, 4, 8) * 0.012 + cloud * 0.009 + curl * curl * 0.064;
        const vein = noise(u, warp, 4, 64) * 0.39 + noise(u, warp, 8, 128) * 0.17;
        const saw = line(plank, 0.042),
          ring = line(warp * 37 + noise(u, warp, 4, 32) * 0.24, 0.17);
        const wood =
          vein + cloud * 0.13 + grit * 0.07 - ring * 0.24 - curl * 0.45 + ((board % 3) - 1) * 0.104;
        put(
          wood - saw * 0.82 + line(plank - 0.035, 0.03) * 0.31,
          wood * 0.09 - saw * 0.24,
          0.18 + wood * 0.08,
        );
        // Hairline steel and irregular scuffs across the rolling direction.
        const scratch = line(v * 6 + u + cloud * 0.04, 0.024) * Math.max(0, blot);
        const streak = noise(u, v, 16, 2);
        const steel = brush + 0.26 * mottled + streak * 0.12 + scratch * 0.88;
        put(steel, steel * 0.17, 0.66 + brush * 0.23 - scratch * 0.3);
        const chip = Math.max(0, -blot * 0.48 - fleck * 0.29 - grit * 0.23 - 0.61) * 2.5;
        const paint = mottled * 0.39 + streak * 0.082 + scratch * 0.43;
        put(paint - chip, paint * 0.14 - chip * 0.35, 0.32 + paint * 0.13 + chip * 0.6);
        // Padded vertical pleats, light double stitching, pebbled vinyl.
        const fold = ridge(u * 4);
        const seam = Math.max(0, 1 - fold * 8);
        const stitch = line(fold - 0.092, 0.021) * (wrap(v * 28) < 0.65 ? 1 : 0);
        const pad = 0.2 - 0.34 * Math.pow(1 - fold * 2, 2) - seam * 0.54 + stitch * 0.56;
        put(pad + mottled * 0.34, pad * 0.56 + grit * 0.045, 0.28 - seam * 0.16);
        const twill = (line((u + v) * 32, 0.26) - 0.26) * 0.33 + noise(u, v, 32, 4) * 0.14;
        put(twill + grit * 0.14 + mottled * 0.52, twill * 0.35 + grit * 0.055, 0.035);
        // Cast concrete with formwork joints, mineral pores and recessed ties.
        const joint = line(v * 2, 0.017);
        const tie = Math.hypot(ridge(u * 2 + 0.5), ridge(v * 2 + 0.5));
        const pit = Math.max(0, 1 - tie * 29) + Math.max(0, fleck - grit * 0.32 - 0.75);
        const cast =
          mottled * 0.72 + streak * 0.21 - pit * 1.25 - joint * 0.49 + line(v * 2 - 0.017, 0.012) * 0.27;
        put(cast, cast * 0.32, 0.048);
        const flute = line(u * 32, 0.32);
        const fibre = noise(u, v, 64, 16) * 0.13 + mottled * 0.33;
        put(fibre - flute * 0.18 + 0.06, fibre * 0.32 - flute * 0.052, 0.055);
        // Acoustic ceiling tiles. Recessed rails, lip, holes and panel shading.
        const panel = Math.min(ridge(u * 2), ridge(v * 4) / 2);
        const rail = Math.max(0, 1 - panel * 64),
          lip = line(panel - 0.021, 0.01);
        const pores = line(u * 32, 0.2) * line(v * 32, 0.21);
        const tile = noise(Math.floor(u * 2) / 2, Math.floor(v * 4) / 4, 2, 4);
        put(
          mottled * 0.39 + tile * 0.17 + 0.12 - rail * 0.99 + lip * 0.49 - pores * 0.56,
          -rail * 0.38 + lip * 0.14 - pores * 0.12,
          0.075,
        );
        const frost = line(u + 2 * v + cloud * 0.28 + blot * 0.06 + fleck * 0.011, 0.045);
        put(mottled * 0.6 + frost * 0.52, mottled * 0.34 + frost * 0.27, 0.42 + frost * 0.31);
        const tread = line(8 * v + ridge(u * 4), 0.11);
        put(0.08 + mottled * 0.41 - tread * 0.61, -tread * 0.34 + grit * 0.03, 0.085);
        const band = wrap(2 * u + v);
        const pane = band < 0.19 ? 0.73 : band < 0.24 ? 0.19 : band < 0.26 ? 0.62 : -0.12;
        put(pane + streak * 0.17 + mottled * 0.12, streak * 0.016, 0.83 + pane * 0.2);
      }
    for (let i = 0; i < heights.length; i++) {
      const x = i % size,
        row = i - x,
        y = Math.floor(i / size) % size,
        col = i - y * size;
      pixels[4 * i + 1] =
        128 + 192 * (heights[row + ((x + 1) % size)] - heights[row + ((x + size - 1) % size)]);
      pixels[4 * i + 2] =
        128 + 192 * (heights[col + ((y + 1) % size) * size] - heights[col + ((y + size - 1) % size) * size]);
    }
    const texture = new T.DataArrayTexture(new Uint8Array(pixels.buffer), size, size, names.length);
    texture.wrapS = texture.wrapT = T.RepeatWrapping;
    texture.magFilter = T.LinearFilter;
    texture.minFilter = T.LinearMipmapLinearFilter;
    texture.generateMipmaps = true;
    texture.needsUpdate = true;
    return texture;
  }

  const blocks = {
    sofa: 'leather',
    booth: 'leather',
    seat: 'leather',
    bench: 'leather',
    chair: 'leather',
    bed: 'cloth',
    coat: 'cloth',
    desk: 'oak',
    bar: 'oak',
    lectern: 'oak',
    counter: 'oak',
    conference: 'oak',
    table: 'oak',
    pillar: 'concrete',
    barrier: 'concrete',
    sill: 'concrete',
    track: 'concrete',
    box: 'carton',
    wrap: 'carton',
    papers: 'carton',
    paper: 'carton',
    belt: 'rubber',
    tyre: 'rubber',
    fridge: 'enamel',
    giant: 'ice',
    car: 'enamel',
    van: 'enamel',
    rack: 'steel',
    pipe: 'steel',
    grill: 'steel',
    vent: 'steel',
    locker: 'steel',
    switchboard: 'steel',
    coldcase: 'steel',
    machine: 'enamel',
    vending: 'enamel',
    bin: 'steel',
    window: 'steel',
    lamp: 'steel',
    wall: 'enamel',
  };
  function forBlock(b, theme) {
    if (b.kind === 'ted' || b.kind === 'wax') return 'plain';
    if (b.style) {
      if (['oak', 'room', 'splinter', 'velvet'].includes(b.style)) return 'oak';
      if (b.style === 'ice') return 'ice';
      return ['fire', 'train', 'swing', 'security'].includes(b.style) ? 'enamel' : 'steel';
    }
    if (['cabinet', 'shelf'].includes(b.kind))
      return ['home', 'hotel', 'hq'].includes(theme) ? 'oak' : 'steel';
    return blocks[b.kind];
  }
  // The first flush comes after the kit has been assembled. Resolve an
  // explicit part finish before group defaults, then cache the choice.
  const metal = new Set([
    0x57687b, 0x99afbb, 0x425366, 0xd8a85f, 0xe8af41, 0x84cbff, 0xad7545, 0xd6a455, 0x778c9d,
  ]);
  function describe(part, index) {
    let finish = part.finish;
    for (let p = part; p; p = p.parent) {
      if (p.actorRole && !finish) return null;
      finish = finish || p.finish;
    }
    if (finish === 'plain') return null;
    const { x, y, z } = part.scale;
    if (
      Math.max(x, y, z) < 0.16 ||
      (part.shapeKey !== 'box' && !part.shapeKey.startsWith('bar') && part.shapeKey !== 'oval')
    )
      return null;
    if (!part.finish) {
      const colour = part.tint.getHex();
      if ((colour === 0x704538 || colour === 0x61352b) && finish !== 'carton') finish = 'oak';
      else if (metal.has(colour) && finish !== 'concrete') finish = 'steel';
      else if (colour === 0x101822 && finish !== 'rubber' && finish !== 'leather') finish = 'steel';
      else if (!finish) {
        // Secondary fittings such as a shelf in a kitchen or the control
        // console in a booth don't necessarily belong to a collision block.
        if (Math.max(x, y, z) < 0.35) return null;
        finish = ['bar', 'oval'].some((key) => part.shapeKey.startsWith(key)) ? 'steel' : 'enamel';
      }
    }
    const layer = names.indexOf(finish) + 1;
    if (!layer) return null;
    const curved = part.shapeKey !== 'box';
    const offset = ['ceiling', 'leather'].includes(finish) ? 0 : wrap((index + 1) * 0.61803399);
    return [curved ? -layer : layer, 1 / metres[finish], offset, finish === 'cloth' ? 0.89 : 1];
  }
  const varyings = `
    varying vec3 vPattern;
    varying vec4 vPanel;
    varying vec4 vGrain;
  `;
  function shader(program, texture) {
    program.uniforms.painPatterns = { value: texture };
    program.vertexShader =
      'attribute vec4 painSurface;\n' +
      varyings +
      program.vertexShader.replace(
        '#include <begin_vertex>',
        `
      #include <begin_vertex>
      vPattern=vec3(0.0,0.0,-1.0);
      vGrain=vec4(0.0);
      vPanel=vec4(0.0,0.0,1.0,1.0);
      if(painSurface.x!=0.0){
        // Use the local face frame and the lengths of its transformed axes.
        // A tilting table or swinging door keeps its own grain in motion.
        mat3 part=mat3(instanceMatrix);
        vec3 extent=vec3(length(part[0]),length(part[1]),length(part[2]));
        vec3 along=vec3(1.,0.,0.);
        vec3 up=vec3(0.,1.,0.);
        vec2 st;
        if(painSurface.x<0.0){
          vec2 span=vec2(1.570796*(extent.x+extent.z),extent.y);
          st=uv*span;
          along=vec3(normal.z,0.,-normal.x);
          if(dot(along,along)<0.001)along=vec3(1.,0.,0.);
        }else{
          if(abs(normal.x)>0.5)along=vec3(0.,0.,-normal.x);
          else if(abs(normal.y)>0.5)up=vec3(0.,0.,-normal.y);
          else along.x=normal.z;
          vec2 span=vec2(dot(extent,abs(along)),dot(extent,abs(up)));
          if(painSurface.x==1.0 && span.y>span.x){
            vec3 tmp=along;
            along=up;
            up=-tmp;
            span=span.yx;
          }
          vec3 local=position*extent;
          st=vec2(dot(local,along),dot(local,up));
          vPanel=vec4(st,span*0.5);
        }
        vPattern=vec3(st*painSurface.y+painSurface.z*vec2(1.,2.71),abs(painSurface.x)-1.0);
        vGrain=vec4(normalize(mat3(modelViewMatrix)*part*along),painSurface.w);
      }
    `,
      );
    program.fragmentShader =
      'uniform highp sampler2DArray painPatterns;\n' +
      varyings +
      program.fragmentShader
        .replace(
          '#include <normal_fragment_maps>',
          `
      #include <normal_fragment_maps>
      float painGloss=0.;
      if(vPattern.z>=0.){
        vec4 finish=texture(painPatterns,vPattern);
        vec3 tangent=vGrain.xyz-normal*dot(normal,vGrain.xyz);
        vec2 slope=(finish.gb-vec2(128./255.))*vGrain.w;
        normal=normalize(normal-1.35*(slope.x*tangent+slope.y*cross(normal,tangent)));
        vec2 edgeDist=vPanel.zw-abs(vPanel.xy);
        float dist=min(edgeDist.x,edgeDist.y);
        float footprint=max(fwidth(dist),0.001);
        float lip=(1.-smoothstep(0.,0.012+footprint,dist))*min(1.,0.015/footprint);
        float grain=(finish.r-0.502)*2.4*vGrain.w;
        diffuseColor.rgb*=max(0.13,1.+grain+0.27*lip);
        diffuseColor.rgb+=vec3(0.055,0.049,0.039)*lip*(0.21+finish.a);
        painGloss=finish.a*(0.94+grain*0.23+0.42*lip);
      }
    `,
        )
        .replace(
          '#include <envmap_fragment>',
          `
      #include <envmap_fragment>
      if(painGloss>0.0) {
        vec3 eye=normalize(vViewPosition);
        vec3 ray=reflect(-eye,normal);
        // Broad window and a narrow overhead strip, in the same cool/warm
        // light as the noir grade. Rough tiles scatter more than car glass.
        float pane=smoothstep(0.68,0.98,dot(ray,vec3(-0.57,0.61,0.55)));
        float strip=1.-smoothstep(0.012,0.12,abs(ray.y-0.38));
        float rim=1.-abs(dot(eye,normal));
        outgoingLight+=painGloss*painGloss*(
          vec3(0.19,0.27,0.36)*(pane+0.39*rim*rim)+vec3(0.12,0.092,0.061)*strip);
      }
    `,
        );
  }
  Pain.surfaces = { rng, create, forBlock, describe, shader };
})();
