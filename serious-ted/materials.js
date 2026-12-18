'use strict';
(() => {
  const T = THREE;
  // Periodic stone veins, erosion and grain. Pack four independent frequency
  // bands into one mipmapped tile. All missions share this immutable texture.
  let relief;
  function mineral() {
    if (relief) return relief;
    const rand = ST.seed(730027),
      n = 512,
      field = new Float32Array(n * n);
    for (let i = 0; i < field.length; i++) field[i] = rand();
    function noise(x, y, period) {
      const i = Math.floor(x),
        j = Math.floor(y),
        mask = period - 1;
      let u = x - i,
        v = y - j;
      u = u * u * (3 - 2 * u);
      v = v * v * (3 - 2 * v);
      const a = (j & mask) * n,
        b = ((j + 1) & mask) * n,
        l = i & mask,
        r = (i + 1) & mask;
      return (field[a + l] * (1 - u) + field[a + r] * u) * (1 - v) + (field[b + l] * (1 - u) + field[b + r] * u) * v;
    }
    const bytes = new Uint8Array(n * n * 4);
    for (let y = 0; y < n; y++)
      for (let x = 0; x < n; x++) {
        const k = (x + y * n) * 4,
          u = x / n,
          v = y / n;
        const f = noise(u * 8, v * 8, 8),
          h = noise(u * 16, v * 16, 16),
          d = noise(u * 32, v * 32, 32),
          r = noise(u * 64, v * 64, 64);
        const a = noise(u * 128, v * 128, 128),
          p = noise(u * 256, v * 256, 256),
          grain = rand();
        bytes[k] = 255 * (0.46 * f + 0.26 * h + 0.17 * d + 0.08 * r + 0.03 * p);
        bytes[k + 1] = 255 * (0.31 * r + 0.28 * a + 0.24 * p + 0.17 * grain);
        const vein = Math.abs(noise(16 * u + f * 0.9 + d * 0.27, 16 * v + h * 0.68 + r * 0.16, 16) - 0.5);
        bytes[k + 2] = 255 * (0.59 * Math.min(1, vein * 5) + 0.24 * d + 0.17 * p);
        bytes[k + 3] = 255 * grain;
      }
    relief = new T.DataTexture(bytes, n, n);
    relief.wrapS = relief.wrapT = T.RepeatWrapping;
    relief.generateMipmaps = true;
    relief.minFilter = T.LinearMipmapLinearFilter;
    relief.magFilter = T.LinearFilter;
    relief.anisotropy = 4;
    relief.needsUpdate = true;
    return relief;
  }
  const header = `
    varying vec3 vSurface; varying vec3 vFace; uniform sampler2D mineralMap;
    float hashTile(vec2 a){
      vec3 p=fract(a.xyx*vec3(.1031,.103,.0973));p+=dot(p,p.yzx+33.33);return fract((p.x+p.y)*p.z);
    }
    vec2 surfaceUV(){
      vec3 a=abs(vFace);
      if(a.y>=max(a.x,a.z))return vSurface.xz;
      return vec2(a.x>a.z?vSurface.z:vSurface.x,vSurface.y);
    }
    float groove(float d,float w){return 1.-smoothstep(w,w+max(.003,fwidth(d)),d);}
  `;
  function weathered(id, role = 'building', options = {}) {
    const floor = role === 'ground',
      living = role === 'actor',
      industrial = id >= 6 || id === 3;
    const m = new T.MeshPhongMaterial({
      vertexColors: !floor,
      shininess: industrial ? 26 : 11,
      specular: living ? 0x40424a : industrial ? 0x585b62 : 0x1e1b15,
      ...options,
    });
    m.customProgramCacheKey = () => role + id;
    m.onBeforeCompile = (s) => {
      s.uniforms.mineralMap = { value: mineral() };
      s.vertexShader =
        'varying vec3 vSurface; varying vec3 vFace;\n' +
        s.vertexShader.replace(
          '#include <begin_vertex>',
          '#include <begin_vertex>\n' +
            (living
              ? 'vSurface=position*2.6;vFace=normal;'
              : 'vSurface=(modelMatrix*vec4(position,1.)).xyz;vFace=mat3(modelMatrix)*normal;'),
        );
      s.fragmentShader =
        header +
        s.fragmentShader
          .replace(
            '#include <color_fragment>',
            `
        #include <color_fragment>
        vec2 uvSurface=surfaceUV();
        vec4 grit=texture2D(mineralMap,uvSurface*.137);
        vec4 chips=texture2D(mineralMap,uvSurface*.611+vec2(.37,.08));
        vec4 large=texture2D(mineralMap,uvSurface*.036);
        vec3 base=diffuseColor.rgb;
        float fine=chips.g-.5, tone=grit.r-.5;
        // Break repetition further across a long road or wall.
        base*=.831+large.r*.334;
        float bumpHeight=tone*.28+(grit.g-.5)*.33+fine*.2;
        float wear=smoothstep(.55,.82,grit.g*.64+chips.a*.36);
        float pits=1.-smoothstep(.2,.41,grit.g*.65+chips.g*.35);
        float seams=0.;
        float contrast=1.+tone*.72+(grit.g-.5)*.63+fine*.58+(chips.a-.5)*.17;
        float glint=0.;
        ${
          living
            ? `
          float metalMask=smoothstep(.81,1.07,base.b/max(.004,base.r));
          base*=mix(vec3(1.,.93,.81),vec3(.87,.97,1.09),metalMask);
          contrast*=.77+grit.b*.403;
          contrast-=smoothstep(.52,.79,large.r)*(1.-metalMask)*.115;
          float scalePattern=sin(uvSurface.y*34.+grit.r*9.+sin(uvSurface.x*21.));
          contrast+=scalePattern*.038;
          bumpHeight+=scalePattern*.048;
          glint=wear*.3;
        `
            : floor && [0, 1, 4].includes(id)
              ? `
          float patches=smoothstep(.33,.73,large.r+tone*.38);
          vec3 layer=${id === 0 ? 'vec3(.62,.37,.16)' : id === 1 ? 'vec3(.59,.30,.12)' : 'vec3(.43,.62,.76)'};
          base=mix(base,layer,patches*.56);
          contrast*=.83+.26*grit.b; bumpHeight+=.22*grit.b;
        `
              : industrial
                ? `
          vec2 deck=uvSurface/${id === 7 ? 'vec2(3.6,2.4)' : 'vec2(3.2,2.8)'};
          vec2 edge=min(fract(deck),1.-fract(deck));
          float distEdge=min(edge.x,edge.y);
          seams=groove(distEdge,.004);
          float line=groove(abs(distEdge-.023),.003);
          float bolts=groove(length(edge-vec2(.048)),.011);
          float rust=smoothstep(.55,.83,large.r*.43+grit.b*.27+grit.g*.28+pits*.16);
          float steel=hashTile(floor(deck));
          base=mix(base,base*vec3(1.32,.72,.43),rust*${id === 7 ? '.19' : '.85'});
          base*=.78+.26*steel;
          contrast+=.15*line-.39*bolts-.34*seams;
          bumpHeight+=.14*line-.42*seams+.29*bolts;
          glint=wear*.53+.28*line;
          ${
            id === 7
              ? `float conduit=groove(abs(edge.x-.082),.006)*step(.51,steel);
            base+=vec3(.014,.16,.24)*conduit;contrast+=.11*sin(uvSurface.x*6.+grit.r*8.);`
              : ''
          }
        `
                : `
          float plant=step(base.r*1.13,base.g);
          float wood=step(base.g*2.21,base.r)*step(base.r,.37);
          vec2 uv=uvSurface+${floor ? '.011' : '.036'}*(grit.gb-.5);
          vec2 p=uv/${floor ? 'vec2(3.95,3.15)' : id === 0 || id === 4 ? 'vec2(3.6,.66)' : 'vec2(3.34,1.53)'};
          p.x+=mod(floor(p.y),2.)*.5;
          vec2 b=min(fract(p),1.-fract(p));
          float d=min(b.x*1.63,b.y);
          float block=hashTile(floor(p));
          float fracture=(1.-smoothstep(.06,.229,grit.b))*smoothstep(.31,.61,large.r);
          seams=groove(d,.003+.007*pits)*(1.-plant);
          float lip=groove(abs(d-.021),.008)*(1.-plant);
          float strata=sin(uv.y*40.+grit.r*14.+grit.g*3.)*.041;
          contrast+=.24*(block-.5)*(1.-plant)+strata*(1.-plant)+lip*.11-fracture*.36;
          bumpHeight+=strata+.133*lip-.271*seams-.26*fracture;
          float grain=sin(uv.y*67.+grit.r*23.+sin(uv.x*3.7)*2.);
          contrast+=wood*.139*grain;
          base*=mix(vec3(1.),vec3(.75,.84,.9),smoothstep(.51,.74,large.r));
          ${
            id === 5
              ? `float moss=smoothstep(.389,.694,grit.r*.51+large.g*.21+large.r*.27+.091*seams);
          base=mix(base,vec3(.078,.147,.026)*(1.+grit.b*.6),moss*.773);bumpHeight+=moss*.37;`
              : ''
          }
          ${
            id === 2 && floor
              ? `float sand=smoothstep(.435,.71,large.r+.11*tone);
          base=mix(base,vec3(.81,.48,.181),sand*.81);seams*=1.-sand;
          contrast+=sand*.078*sin(uvSurface.y*13.+grit.r*7.);`
              : ''
          }
        `
        }
        diffuseColor.rgb=base*max(.21,contrast-.26*pits-.48*seams)+vec3(.052,.043,.03)*wear;
      `,
          )
          .replace(
            '#include <normal_fragment_maps>',
            `
        #include <normal_fragment_maps>
        // Screen-space derivatives of the same height signal bevel seams without
        // tessellating the world or needing separate tangent maps per mesh.
        vec3 dpdx=dFdx(-vViewPosition),dpdy=dFdy(-vViewPosition);
        vec3 sx=cross(dpdy,normal),sy=cross(normal,dpdx);
        float det=dot(dpdx,sx);
        float attenuation=1.-smoothstep(.03,.24,length(fwidth(uvSurface)));
        vec3 slope=(dFdx(bumpHeight)*sx+dFdy(bumpHeight)*sy)*sign(det);
        normal=normalize(normal-attenuation*${living ? '.0019' : '.026'}*slope/max(abs(det),.0000001));
      `,
          )
          .replace(
            '#include <opaque_fragment>',
            `
        outgoingLight+=glint*vec3(.16,.18,.2)*pow(1.-abs(dot(normal,normalize(vViewPosition))),2.);
        #include <opaque_fragment>`,
          );
    };
    return m;
  }
  Object.assign(ST, { weathered, mineral });
})();
