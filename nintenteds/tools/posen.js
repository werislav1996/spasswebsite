import {createTed} from '../ted/model.js';
import {portraits} from '../ted/portraits.js';

const T = THREE, byId = id => document.getElementById(id);
const query = new URLSearchParams(location.search), size = Number(query.get('size'));
const clamp = (v, min, max) => Math.max(min, Math.min(max, v));
const number = n => String(n).padStart(2, '0');
const frame = byId('frame'), canvas = byId('portrait'), picker = byId('poses');
const zoom = byId('zoom'), light = byId('light'), breathe = byId('breathe');
const scene = new T.Scene(), cam = new T.PerspectiveCamera(32, 1, .008, 65);
const target = new T.Vector3(), point = new T.Vector3();
const sun = new T.DirectionalLight(0xffebca, 3.04);
const rim = new T.DirectionalLight(0xe3efff, 1.1);
const pointers = new Map();
let renderer, ted, entry, params, index, azimuth, elevation, roll, distance;
let playing = false, elapsed = 0, last = 0, raf = 0, floor, support, wood;
const pads = new Map(), contacts = Array.from({length:8}, () => new T.Vector4());
const windowAxis = new T.Vector2(), viewport = new T.Vector2();

// Kette und Schuss liegen abwechselnd oben. Das gleiche Höhenmuster fängt
// das Streiflicht ein. Mipmaps lassen das Gewebe auf Distanz weich auslaufen.
function cloth() {
  const sheet = document.createElement('canvas');
  sheet.width = sheet.height = 512;
  const ctx = sheet.getContext('2d'), pixels = ctx.createImageData(512,512);
  let seed = 4811;
  for (let y=0; y<512; y++) for (let x=0; x<512; x++) {
    seed = (Math.imul(seed,1664525) + 1013904223) >>> 0;
    const a = x/8, b = y/8, row = Math.floor(a), col = Math.floor(b);
    const u = Math.sin(Math.PI * (a-row)), v = Math.sin(Math.PI * (b-col));
    const yarn = (row+col)%2 ? u*(.67+.33*v) : v*(.67+.33*u);
    const fleck = 5*Math.cos(row*3.43) + 5*Math.sin(col*1.8) + 19*(seed/4294967296-.5);
    const tone = 190 + yarn*54 + fleck, i = (y*512+x)*4;
    pixels.data[i] = pixels.data[i+1] = pixels.data[i+2] = tone;
    pixels.data[i+3] = 255;
  }
  ctx.putImageData(pixels,0,0);
  const map = new T.CanvasTexture(sheet);
  map.wrapS = map.wrapT = T.RepeatWrapping;
  map.colorSpace = T.SRGBColorSpace;
  map.anisotropy = 4;
  map.repeat.setScalar(1/.365);
  const mat = new T.MeshStandardMaterial({color:0xf6e7d6,map,bumpMap:map,bumpScale:.0008,roughness:1});
  // Die Kontaktstellen bewegen sich mit Ted. Die Beschattung liegt im Stoff,
  // auch bei einer Pfote über der Kante und wenn die Kamera flach darüber schaut.
  mat.onBeforeCompile = shader => {
    shader.uniforms.contact = {value:contacts};
    shader.uniforms.axis = {value:windowAxis};
    shader.uniforms.backdrop = {value:scene.background};
    shader.uniforms.viewport = {value:viewport};
    shader.vertexShader = 'varying vec3 fabric;\n' + shader.vertexShader.replace('#include <begin_vertex>',`
      #include <begin_vertex>
      fabric = (modelMatrix * vec4(transformed,1.)).xyz;`);
    shader.fragmentShader = 'varying vec3 fabric; uniform vec4 contact[8]; uniform vec2 axis, viewport; uniform sampler2D backdrop;\n' +
      shader.fragmentShader.replace('#include <opaque_fragment>',`
        float occlusion = 1.;
        for (int i=0; i<8; i++) {
          vec2 delta = (fabric.xz - contact[i].xy)*contact[i].z;
          float falloff = max(0., 1. - dot(delta,delta));
          occlusion *= 1. - contact[i].w * falloff*falloff*falloff;
        }
        vec2 p = vec2(dot(fabric.xz,axis),dot(fabric.xz,vec2(-axis.y,axis.x)));
        float windowLight = smoothstep(-.85,.18,p.x+.19*p.y) * (1.-smoothstep(.39,1.05,abs(p.y)));
        float folds = sin(p.y*33.+.9*sin(p.x*18.)) + .6*sin(p.y*65.-1.1*sin(p.x*13.));
        outgoingLight *= (.73 + .27*windowLight + .013*folds)*mix(1.,occlusion,smoothstep(-.055,-.005,fabric.y));
        #include <opaque_fragment>`)
      .replace('#include <fog_fragment>', T.ShaderChunk.fog_fragment.replace('fogColor',
        'linearToOutputTexel(texture2D(backdrop,gl_FragCoord.xy/viewport)).rgb'));
  };
  return mat;
}

function timber() {
  const mat = new T.MeshStandardMaterial({color:0xc6a182,roughness:.92});
  mat.onBeforeCompile = shader => {
    shader.vertexShader = 'varying vec2 plank;\n' + shader.vertexShader.replace('#include <uv_vertex>',
      '#include <uv_vertex>\n plank = uv;');
    shader.fragmentShader = 'varying vec2 plank;\n' + shader.fragmentShader.replace('#include <color_fragment>',`
      #include <color_fragment>
      float y = plank.y + .005*sin(plank.x*11.+plank.y*18.) + .002*cos(plank.x*23.);
      float grain = .047*sin(y*151.) + .03*sin(y*319.+1.4*sin(y*37.)) + .025*cos(y*628.+sin(y*59.));
      diffuseColor.rgb *= .95 + grain * (1. - smoothstep(.002,.008,fwidth(y)));`);
  };
  return mat;
}

// Aus der inneren Box und einem umlaufenden Radius entsteht eine weiche,
// durchgehende Kante. Die Fadendichte bleibt auf Oberseite und Flanken gleich.
function rounded(width, height, depth, radius, material) {
  const geo = new T.BoxGeometry(2,2,2,16,12,16);
  const {position,normal,uv} = geo.attributes;
  const half = new T.Vector3(width/2-radius,height/2-radius,depth/2-radius);
  const p = new T.Vector3(), q = new T.Vector3(), v = new T.Vector3();
  for (let i=0; i<position.count; i++) {
    p.fromBufferAttribute(position,i);
    q.copy(p).clampScalar(-.5,.5);
    v.copy(p).sub(q).normalize();
    p.copy(q).multiplyScalar(2).multiply(half).addScaledVector(v,radius);
    uv.setXY(i, normal.getX(i) ? p.z : p.x, normal.getY(i) ? p.z : p.y);
    position.setXYZ(i,p.x,p.y,p.z);
    normal.setXYZ(i,v.x,v.y,v.z);
  }
  const m = new T.Mesh(geo,material);
  m.castShadow = m.receiveShadow = true;
  return m;
}

function surface() {
  const raised = [4,5,8,15,24,33].includes(entry.id);
  floor.position.y = raised ? -.42 : 0;
  support.visible = raised;
  if (!raised) return;
  const side = entry.id===33, shelf = entry.id===15;
  const key = side ? 'desk' : shelf ? 'shelf' : 'seat';
  if (!pads.has(key)) {
    const w = side ? .74 : shelf ? 1.26 : .96;
    const d = side ? 1.58 : shelf ? .86 : 1.27;
    const h = side || shelf ? .052 : .122;
    const group = new T.Group();
    const cushion = rounded(w,h,d,Math.min(.043,h*.42),floor.material);
    cushion.position.y = -h/2;
    const thickness = shelf ? .035 : .42-h;
    const base = rounded(w-.033,thickness,d-.033,.012,wood);
    base.position.y = -h-thickness/2;
    if (shelf) {
      const height = .42-h-thickness;
      const post = new T.Mesh(new T.CylinderGeometry(.083,.093,height,32),floor.material);
      post.position.y = -.42+height/2;
      post.castShadow = post.receiveShadow = true;
      group.add(post);
    }
    group.position.set(side ? .2-w/2 : 0,0,side ? -.155 : shelf ? -.115 : -.092);
    group.add(cushion,base);
    pads.set(key,group);
    support.add(group);
  }
  for (const [name, pad] of pads) pad.visible = name===key;
}

function studio() {
  renderer = new T.WebGLRenderer({canvas, antialias:true, preserveDrawingBuffer:true});
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = T.PCFShadowMap;
  const card = document.createElement('canvas');
  card.width = card.height = 256;
  const ctx = card.getContext('2d'), diffuse = ctx.createRadialGradient(20,0,0,20,0,154);
  diffuse.addColorStop(0,'#fff7e7');
  diffuse.addColorStop(1,'#e9decd');
  ctx.fillStyle = diffuse;
  ctx.fillRect(0,0,256,256);
  scene.background = new T.CanvasTexture(card);
  scene.background.colorSpace = T.SRGBColorSpace;
  scene.fog = new T.Fog(0xe9decd, 2, 6);
  scene.add(new T.HemisphereLight(0xe6ecff, 0xd4aa8a, 1.02));
  sun.castShadow = true;
  sun.shadow.mapSize.set(1024,1024);
  sun.shadow.radius = 5;
  Object.assign(sun.shadow.camera, {top:1.3,left:-1.3,bottom:-1.3,right:1.3,near:.1,far:10});
  sun.shadow.normalBias = .0045;
  sun.shadow.bias = -.0005;
  const fill = new T.DirectionalLight(0xe4f2ff, .28);
  fill.position.set(.3,.65,1);
  floor = new T.Mesh(new T.PlaneGeometry(56,56),cloth());
  floor.geometry.attributes.uv.array.forEach((u,i,uv) => { uv[i] = u*56; });
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  wood = timber();
  support = new T.Group();
  scene.add(sun,rim,fill,floor,support);
}

function contactShadows() {
  ted.root.updateMatrixWorld(true);
  function contact(i, object, radius, low, fade, opacity) {
    object.getWorldPosition(point);
    const strength = clamp(1-(point.y-low)/fade, 0, 1);
    contacts[i].set(point.x,point.z,1/(radius*(1.36-.36*strength)),strength*opacity);
  }
  ted.legs.forEach((leg,i) => contact(i,leg.paw,.136,.047,.12,.77));
  for (let i=0; i<3; i++) contact(i+4,ted.body.bones[2+i*2],.38,.165,.29,.55);
  contact(7,ted.head,.295,.172,.21,.58);
}

// Geometrien, Materialien und Skelette werden innerhalb eines Teds teils mehrfach benutzt.
function release() {
  if (!ted) return;
  scene.remove(ted.root);
  const resources = new Set();
  ted.root.traverse(obj => {
    if (!obj.isMesh) return;
    resources.add(obj.geometry);
    if (obj.skeleton) resources.add(obj.skeleton);
    for (const mat of [obj.material].flat()) {
      if (mat.map) resources.add(mat.map);
      resources.add(mat);
    }
  });
  for (const resource of resources) resource.dispose();
  ted = null;
}

function resize() {
  const aspect = entry.aspect;
  const width = Math.min(frame.clientWidth, frame.clientHeight * aspect);
  const height = width / aspect;
  canvas.style.width = width + 'px';
  canvas.style.height = height + 'px';
  const longest = Math.round(size > 0 ? clamp(size, 100, 2400) :
    clamp(Math.max(width, height) * Math.min(devicePixelRatio || 1, 2), 200, 1750));
  renderer.setSize(Math.round(longest * Math.min(aspect,1)), Math.round(longest / Math.max(aspect,1)), false);
  renderer.getDrawingBufferSize(viewport);
  cam.aspect = aspect;
  cam.updateProjectionMatrix();
}

function draw() {
  const r = Math.cos(elevation) * distance;
  cam.position.set(Math.sin(azimuth)*r, Math.sin(elevation)*distance, Math.cos(azimuth)*r).add(target);
  cam.lookAt(target);
  cam.rotateZ(roll);
  scene.fog.near = distance + .78;
  scene.fog.far = distance + 3.3;
  renderer.render(scene, cam);
}

function illuminate() {
  const a = entry.camera[0] + Number(light.value) * Math.PI / 180;
  windowAxis.set(Math.sin(a),Math.cos(a));
  sun.position.set(3.7 * windowAxis.x, 3.05, 3.7 * windowAxis.y);
  rim.position.set(-windowAxis.x, .51, -windowAxis.y);
  byId('angle').value = light.value + '°';
}

function reset() {
  [azimuth, elevation, roll, distance] = entry.camera;
  target.fromArray(entry.camera, 4);
  zoom.value = 100;
  byId('scale').value = '100 %';
  light.value = -48;
  illuminate();
  draw();
}

function advance(dt) {
  elapsed += dt;
  ted.update(dt, params);
}

function tick(now) {
  raf = 0;
  if (!playing || document.hidden) return;
  advance(clamp((now-last)/1000, 0, .05));
  last = now;
  contactShadows();
  draw();
  raf = requestAnimationFrame(tick);
}

function setPlaying(value) {
  playing = value;
  breathe.setAttribute('aria-pressed', String(playing));
  breathe.querySelector('span').textContent = playing ? 'Atmung anhalten' : 'Atmung starten';
  cancelAnimationFrame(raf);
  raf = 0;
  if (playing && !document.hidden) {
    last = performance.now();
    raf = requestAnimationFrame(tick);
  }
}

function info() {
  return {id:entry.id, title:entry.title, action:entry.action, aspect:entry.aspect, fov:cam.fov,
    camera:[azimuth,elevation,roll,distance,...target.toArray()], position:cam.position.toArray(),
    width:canvas.width, height:canvas.height, light:Number(light.value), playing, elapsed,
    resources:{...renderer.info.memory, programs:renderer.info.programs.length}};
}

function showPortrait(id, still = true) {
  const next = portraits.find(p => p.id === Number(id));
  if (!next) throw new RangeError('Unbekanntes Motiv ' + id);
  pointers.clear();
  setPlaying(false);
  // Nur der Motivwechsel oder eine Rückkehr aus der laufenden Atmung benötigt ein frisches Modell.
  if (next !== entry || Math.abs(elapsed-1.2) > 1e-8) {
    release();
    entry = next;
    index = portraits.indexOf(entry);
    ted = createTed();
    ted.root.traverse(m => {
      if (m.castShadow && m.material?.map && m.material.isMeshStandardMaterial) {
        m.receiveShadow = true;
        m.material.bumpMap = m.material.map;
        m.material.bumpScale = .0031;
      } else if (m.material?.isMeshBasicMaterial && m.material.vertexColors && m.geometry.attributes.normal) {
        // Die feinen Haarspitzen des Modells liegen teils im eigenen Schatten.
        m.material.color.multiplyScalar(.78);
      }
    });
    surface();
    scene.add(ted.root);
    // Direct sun, window shade and the darker backlit perch have
      // different pupil sizes. Preserve that cue in the matching views.
      const daylight = ({2:.25,3:.29,4:.54,5:1,8:.43,11:.86,15:.24,18:.36,19:.58,21:.36,28:.4,32:.39})[entry.id] ?? .75;
      params = {action:entry.action, portrait:entry, freezeLook:true, quality:'high', light:daylight};
    elapsed = 0;
    for (let i=0; i<36; i++) advance(1/30);
    contactShadows();
  }
  picker.value = entry.id;
  byId('title').textContent = entry.title;
  byId('count').textContent = number(index+1) + ' von ' + portraits.length;
  byId('progress').value = index+1;
  resize();
  reset();
  if (!still) setPlaying(true);
  return info();
}

function orbit(dx, dy) {
  const c = Math.cos(roll), s = Math.sin(roll);
  azimuth -= dx*c + dy*s;
  const low = Math.asin(clamp((.02-target.y)/distance,-.999,.999));
  elevation = clamp(elevation - dx*s + dy*c, low, Math.PI/2-.008);
  draw();
}

function magnify(value) {
  zoom.value = value;
  byId('scale').value = zoom.value + ' %';
  distance = entry.camera[3] * 100 / Number(zoom.value);
  orbit(0, 0);
}

function spacing() {
  const [a,b] = pointers.values();
  return Math.hypot(a.x-b.x,a.y-b.y);
}

function listen() {
  const step = d => showPortrait(portraits[(index+d+portraits.length)%portraits.length].id);
  byId('prev').onclick = () => step(-1);
  byId('next').onclick = () => step(1);
  picker.onchange = () => showPortrait(picker.value);
  byId('reset').onclick = reset;
  breathe.onclick = () => setPlaying(!playing);
  light.oninput = () => { illuminate(); draw(); };
  zoom.oninput = () => magnify(zoom.value);
  frame.onpointerdown = e => {
    if (e.button !== 0 || pointers.size >= 2) return;
    frame.setPointerCapture(e.pointerId);
    pointers.set(e.pointerId, {x:e.clientX, y:e.clientY});
  };
  frame.onpointermove = e => {
    const p = pointers.get(e.pointerId);
    if (!p) return;
    const pinch = pointers.size === 2;
    const previous = pinch ? spacing() : 0;
    const dx = e.clientX-p.x, dy = e.clientY-p.y;
    p.x = e.clientX;
    p.y = e.clientY;
    if (pinch) {
      if (previous >= 8) magnify(Number(zoom.value)*spacing()/previous);
    } else {
      const scale = Math.PI / Math.max(210, Math.min(canvas.clientWidth, canvas.clientHeight));
      orbit(dx*scale, dy*scale);
    }
  };
  frame.onpointerup = frame.onpointercancel = frame.onlostpointercapture = e => pointers.delete(e.pointerId);
  frame.addEventListener('wheel', e => {
    e.preventDefault();
    magnify(Number(zoom.value) * Math.exp(-clamp(e.deltaY*(e.deltaMode ? 16 : 1),-200,200)*.0013));
  }, {passive:false});
  canvas.onkeydown = e => {
    const keys = {ArrowLeft:()=>orbit(.12,0), ArrowRight:()=>orbit(-.12,0),
      ArrowUp:()=>orbit(0,.1), ArrowDown:()=>orbit(0,-.1),
      '+':()=>magnify(+zoom.value+10), '-':()=>magnify(+zoom.value-10),
      Home:reset, ' ':()=>setPlaying(!playing)};
    if (!Object.hasOwn(keys,e.key)) return;
    e.preventDefault();
    keys[e.key]();
  };
  document.addEventListener('visibilitychange', () => { pointers.clear(); setPlaying(playing); });
  new ResizeObserver(() => { resize(); draw(); }).observe(frame);
  canvas.addEventListener('webglcontextrestored', () => { resize(); draw(); });
}

try {
  studio();
  byId('progress').max = portraits.length;
  for (const p of portraits) picker.add(new Option(number(p.id) + ' · ' + p.title, p.id));
  canvas.hidden = false;
  showPortrait(portraits.find(p => p.id === Number(query.get('id')))?.id ?? portraits[0].id);
  byId('loading').hidden = true;
  listen();
  window.portraitInfo = info;
  window.showPortrait = showPortrait;
} catch (error) {
  canvas.hidden = true;
  byId('loading').textContent = 'Das Posenatelier konnte nicht starten. Prüfe, ob WebGL verfügbar ist.';
  console.error(error);
}
