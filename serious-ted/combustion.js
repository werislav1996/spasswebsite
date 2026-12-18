'use strict';
(() => {
  const T = THREE;
  // Reuse the four bands of the terrain texture. Advect the coarse and fine
  // features at different speeds so a flame breaks up as it rises.
  const turbulence = `
    uniform sampler2D grain;
    float billow(vec2 uv) {
      vec4 a=texture2D(grain,uv);
      vec4 b=texture2D(grain,uv*2.46+vec2(.42,.19));
      return (a.r-.5)*1.65+(b.r-.5)*.76+(a.g-.5)*.37;
    }
    vec3 heatColour(float h){
      vec3 c=mix(vec3(.42,.018,.002),vec3(1.,.129,.003),smoothstep(.0,.29,h));
      c=mix(c,vec3(1.,.56,.026),smoothstep(.25,.65,h));
      return mix(c,vec3(1.,.965,.69),smoothstep(.57,.91,h));
    }
  `;
  const output = `
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  `;
  // Camera-facing patches share one bounded buffer per scene. Their angle,
  // noise offset and lifetime are independent, even during slow motion.
  function plumes(scene, capacity) {
    const geometry = new T.InstancedBufferGeometry();
    const plane = new T.PlaneGeometry();
    geometry.setIndex(plane.index);
    geometry.setAttribute('position', plane.attributes.position);
    geometry.setAttribute('uv', plane.attributes.uv);
    function stream(name) {
      const a = new T.InstancedBufferAttribute(new Float32Array(capacity * 4), 4);
      a.setUsage(T.DynamicDrawUsage);
      geometry.setAttribute(name, a);
      return a;
    }
    const centre = stream('centre'),
      shape = stream('shape'),
      shade = stream('shade');
    const material = new T.ShaderMaterial({
      uniforms: { grain: { value: ST.mineral() } },
      transparent: true,
      depthWrite: false,
      vertexShader: `
        attribute vec4 centre,shape,shade;
        varying vec2 patchUv;
        varying vec4 pigment;
        varying vec2 motion;
        void main(){
          vec4 eye=modelViewMatrix*vec4(centre.xyz,1.);
          float s=sin(centre.w), c=cos(centre.w);
          eye.xy+=mat2(c,s,-s,c)*(position.xy*shape.xy);
          gl_Position=projectionMatrix*eye;
          patchUv=uv;
          pigment=shade;
          motion=vec2(shape.z,shape.w*smoothstep(.03,.14,-eye.z));
        }`,
      fragmentShader:
        turbulence +
        `
        varying vec2 patchUv;
        varying vec4 pigment;
        varying vec2 motion;
        void main(){
          vec2 p=patchUv*2.-1.;
          float r2=dot(p,p);
          if(r2>1.) discard;
          float t=motion.x;
          vec3 c=pigment.rgb;
          float opacity;
          if(pigment.w<.5){
            vec2 st=p*.149+vec2(.023,-.047)*t;
            float n=billow(st);
            float fold=billow(st*1.7+vec2(.1,-.044*t));
            float thickness=1.-r2+n*.84+fold*.28;
            // The dense interior stays in shadow and the thin upper rim catches light.
            float rim=smoothstep(.01,.56,thickness);
            float light=.72+p.y*.21+fold*.39+n*.23+.41*(1.-rim);
            c*=max(.27,light);
            opacity=smoothstep(-.07,.73,thickness)*smoothstep(.0,.36,1.-r2);
          }else if(pigment.w<2.5){
            bool blast=pigment.w>1.5;
            float y=patchUv.y;
            vec2 st=vec2(p.x*.176,p.y*.169-t*(blast?.22:.46));
            float curl=billow(st*.71+vec2(t*.043,.29));
            st.x+=curl*.112;
            float n=billow(st)+.44*billow(st*1.8-vec2(.034,.147)*t);
            float distanceToEdge=blast ?
              1.-sqrt(r2)+n*.52 :
              .83-abs(p.x+curl*y*.68)-y*.675+n*(.32+.67*y);
            float h=distanceToEdge*1.24+(blast?.12:.25-y*.36);
            opacity=smoothstep(-.09,.14,distanceToEdge)*smoothstep(.0,.32,1.-r2);
            if(!blast)opacity*=smoothstep(.0,.15,y)*(1.-smoothstep(.68,.99,y));
            c=heatColour(h)*c;
          }else{
            opacity=pow(1.-r2,1.65);
          }
          gl_FragColor=vec4(c,opacity*motion.y);
          ` +
        output +
        `
        }`,
    });
    const mesh = new T.Mesh(geometry, material);
    mesh.frustumCulled = false;
    mesh.renderOrder = 1;
    scene.add(mesh);
    const rgb = new T.Color();
    let n = 0;
    function put(x, y, z, w, h, colour, alpha, phase, turn = 0, kind = 0) {
      if (n >= capacity || alpha <= 0.002 || w <= 0 || h <= 0) return;
      rgb.set(colour);
      centre.setXYZW(n, x, y, z, turn);
      shape.setXYZW(n, w, h, phase, Math.min(1, alpha));
      shade.setXYZW(n, rgb.r, rgb.g, rgb.b, kind);
      n++;
    }
    function finish() {
      mesh.visible = n > 0;
      geometry.instanceCount = n;
      if (n)
        for (const a of [centre, shape, shade]) {
          a.clearUpdateRanges();
          a.addUpdateRange(0, n * 4);
          a.needsUpdate = true;
        }
    }
    return {
      put,
      finish,
      clear() {
        n = 0;
      },
    };
  }

  // The jet is a continuous sheet normal to the view of the nozzle-to-hit
  // segment. Its head advances, and the tail separates after the last shot.
  function flameJet(scene) {
    const count = 32,
      geo = new T.PlaneGeometry(1, 1, 1, count),
      pos = geo.attributes.position;
    pos.setUsage(T.DynamicDrawUsage);
    const mat = new T.ShaderMaterial({
      uniforms: { grain: { value: ST.mineral() }, time: { value: 0 }, region: { value: new T.Vector2() } },
      transparent: true,
      depthWrite: false,
      side: T.DoubleSide,
      forceSinglePass: true,
      vertexShader: `varying vec2 coord;
        void main(){coord=vec2(uv.x*2.-1.,1.-uv.y);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
      fragmentShader:
        turbulence +
        `
        varying vec2 coord; uniform float time; uniform vec2 region;
        void main(){
          float u=mix(region.x,region.y,coord.y);
          // Distribute detail over the projected length of the jet. Equal world
          // intervals compress to a few pixels at the far end of the cone.
          float travel=u*7./(1.+u*6.);
          vec2 p=vec2(coord.x*.204,travel*.47-time*1.03);
          float wave=billow(p*.61+vec2(time*.11,time*.34));
          float swirl=billow(p+vec2(.072*wave,0.))+.35*billow(p*2.7-vec2(.063,.414)*time);
          float x=abs(coord.x+wave*(.1+.28*u));
          float heat=.827-x-.25*travel+swirl*(.33+travel*.42);
          float skin=(1.-smoothstep(.75,1.,abs(coord.x)))*smoothstep(-.16,.18,heat);
          float fade=(1.-smoothstep(.45,1.,coord.y))*mix(1.,smoothstep(.0,.17,coord.y),step(.001,region.x));
          fade*=1.-.84*smoothstep(.61,.98,travel);
          vec3 fire=heatColour(heat*1.21+.111-.2*u);
          fire=mix(vec3(.32,.71,1.),fire,smoothstep(.0,.046,u));
          gl_FragColor=vec4(fire,skin*fade*(.97-u*.34));
          ` +
        output +
        `
        }`,
    });
    const mesh = new T.Mesh(geo, mat);
    mesh.visible = false;
    mesh.frustumCulled = false;
    mesh.renderOrder = 2;
    scene.add(mesh);
    const target = new T.Vector3(),
      origin = new T.Vector3(),
      axis = new T.Vector3(),
      toEye = new T.Vector3(),
      cross = new T.Vector3(),
      point = new T.Vector3();
    let age = 0,
      silent = 10;
    function feed(p, v, distance) {
      if (silent > 0.107) age = 0;
      silent = 0;
      target.set(p.x + v.x * distance, p.y + v.y * distance, p.z + v.z * distance);
    }
    function tick(g, dt, t, cam, nozzle) {
      if (silent > 0.244 || !g) {
        mesh.visible = false;
        return;
      }
      if (g.p.weapon === 19 && silent < 0.09) origin.copy(nozzle);
      const tail = Math.max(0, (silent - 0.081) / 0.158),
        head = Math.min(1, (age + 0.031) / 0.155);
      age += dt;
      silent += dt;
      axis.subVectors(target, origin);
      const length = axis.length();
      mesh.visible = length > 0.15 && head > tail;
      if (!mesh.visible) return;
      cross.crossVectors(axis, toEye.subVectors(cam.position, origin));
      if (cross.lengthSq() < 0.00001) cross.set(1, 0, 0).applyQuaternion(cam.quaternion);
      cross.normalize();
      mat.uniforms.time.value = t;
      mat.uniforms.region.value.set(tail, head);
      for (let i = 0; i <= count; i++) {
        const u = tail + ((head - tail) * i) / count,
          d = u * length;
        const size = (0.039 + d * (0.148 - u * 0.078)) * (1 + 0.115 * Math.sin(27 * u - t * 35) + 0.074 * Math.cos(48 * u - t * 29));
        point.copy(origin).addScaledVector(axis, u);
        point.y += d * u * 0.038;
        point.addScaledVector(cross, size * 0.11 * Math.sin(u * 14 - t * 15));
        pos.setXYZ(2 * i, point.x - cross.x * size, point.y - cross.y * size, point.z - cross.z * size);
        pos.setXYZ(2 * i + 1, point.x + cross.x * size, point.y + cross.y * size, point.z + cross.z * size);
      }
      pos.needsUpdate = true;
    }
    return { feed, tick };
  }
  Object.assign(ST, { plumes, flameJet });
})();
