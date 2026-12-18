// Local shaft volumes. Integrate the moving dust field along the viewing
// ray inside each box. The depth test rejects volumes hidden by architecture.
const T = THREE;
export function atmosphere({ root, chapter, level, anim, ground, rooms }) {
  if (!level) return;
  const hangar = chapter < 0,
    indoor = chapter === 4,
    lit = [];
  const warm = 0xffb461,
    cold = 0x81cfff;
  if (hangar) {
    for (const s of [-1, 1]) lit.push([s * 7, 6, -13, 4, 7, 3, s * 0.28, cold]);
  } else {
    for (const [i, room] of rooms.entries()) {
      const y = ground(room.x, room.z),
        h = chapter === 1 ? 7.22 : 5.69;
      lit.push([
        room.x,
        y + h * 0.5,
        room.z,
        3.5,
        h * 0.5,
        2.4,
        -Math.sign(room.x) * 0.31,
        chapter === 1 ? warm : cold,
      ]);
    }
    const sites = level === 1 ? [-14, -54, -89] : [-12, -24, -44, -53, -74, -87, -98];
    sites.forEach((z, i) => {
      const s = (i + chapter) % 2 ? 1 : -1;
      const x = s * (i % 3 ? 5.8 : 9.4),
        h = indoor ? 6.6 : 10.5 + (i % 3) * 1.3;
      lit.push([
        x,
        h + ground(x, z),
        z,
        4.1 + 0.3 * level,
        h,
        3.9,
        s * (indoor ? 0.25 : 0.52),
        indoor || i % 3 === 1 ? cold : warm,
      ]);
    });
  }
  const clock = { value: 0 };
  const samples = level === 1 ? 5 : level === 2 ? 8 : 12;
  const material = new T.ShaderMaterial({
    uniforms: { seconds: clock },
    depthWrite: false,
    transparent: true,
    side: T.DoubleSide,
    blending: T.AdditiveBlending,
    forceSinglePass: true,
    vertexShader: `
      varying vec3 localEye, pointOnBox, tint;
      void main(){
        mat4 world=modelMatrix*instanceMatrix;
        localEye=(inverse(world)*vec4(cameraPosition,1.)).xyz;
        pointOnBox=position;
        tint=instanceColor;
        gl_Position=projectionMatrix*viewMatrix*world*vec4(position,1.);
      }`,
    fragmentShader: `
      varying vec3 localEye, pointOnBox, tint;
      uniform float seconds;
      void main(){
        bool inside=all(lessThan(abs(localEye),vec3(1.)));
        if(inside==gl_FrontFacing)discard;
        vec3 start=inside?localEye:pointOnBox;
        vec3 ray=normalize(pointOnBox-localEye);
        vec3 endPlane=mix(vec3(-1.),vec3(1.),step(vec3(0.),ray));
        vec3 travel=abs(endPlane-start)/max(vec3(.00001),abs(ray));
        float distanceInBox=min(travel.x,min(travel.y,travel.z));
        float stepSize=distanceInBox/float(${samples});
        float scatter=0.;
        for(int i=0;i<${samples};i++){
          vec3 p=start+ray*(float(i)+.5)*stepSize;
          float radius=mix(.95,.19,p.y*.5+.5);
          float beam=1.-smoothstep(radius*.08,radius,length(p.xz));
          float cloud=sin(8.*p.z+seconds*.38+p.y*4.);
          float turbulence=.77+.19*sin(6.*p.x+cloud+seconds*.21)+.14*cloud;
          scatter+=turbulence*beam*smoothstep(.0,.3,1.-abs(p.y))*stepSize;
        }
        gl_FragColor=vec4(tint,.117*scatter);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  });
  const mesh = new T.InstancedMesh(new T.BoxGeometry(2, 2, 2), material, lit.length);
  const obj = new T.Object3D(),
    colour = new T.Color();
  lit.forEach(([x, y, z, w, h, d, a, c], i) => {
    obj.position.set(x, y, z);
    obj.scale.set(w, h, d);
    obj.rotation.z = a;
    obj.updateMatrix();
    mesh.setMatrixAt(i, obj.matrix);
    mesh.setColorAt(i, colour.set(c));
  });
  mesh.name = 'Licht im Staub';
  mesh.renderOrder = 1;
  root.add(mesh);
  anim.push((t) => (clock.value = t));
}
