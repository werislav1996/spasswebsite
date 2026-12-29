// Die Fernstation schaltet über das Kamerafeld, das Gewehr über den
// Anschlag. Auch bei schmalen Bildschirmen bleibt die Zoomstufe unabhängig.
import {hybrid53,seitlich53} from './umbau53.js'
function imAnschlag(s){
 const w=s.w,g=w?.slots?.[w.slot]
 return !!(s.mode==='play'&&g&&w.aim>.74&&!g.akimbo&&
  !g.under?.active&&!w.outgoing&&!w.inspect&&!w.install&&!s.montage&&!s.sw?.seat&&
  !s.sw?.adlerauge?.drohnen?.aktiv&&!s.hof?.luft)
}
export const waermeVisier=s=>s.hof?.luft?!!s.hof.luft.waerme:s.boden138?.dienst==='hand'?s.boden138.modus===2:imAnschlag(s)&&!s.kamera136&&!seitlich53(s.w.slots[s.w.slot])&&(s.w.slots[s.w.slot].optic==='thermal'||s.w.slots[s.w.slot].id==='javelin'&&s.w.slots[s.w.slot].optic==='prism')
export const kombi53=s=>imAnschlag(s)&&!s.kamera136&&hybrid53(s.w.slots[s.w.slot])
export function nachtVisier(s){
 if(s.boden138?.dienst==='hand')return s.boden138.modus===1
 if(!imAnschlag(s)||kombi53(s))return false
 const g=s.w.slots[s.w.slot]
 return g.zubehoer==='nacht'&&g.optic!=='thermal'
}
export const waermeSicht=(s,kamera)=>s.sw?.seat==='tank'?!!s.sw.ride.flotte.find(v=>v.kind==='tank')?.waerme:
 s.sw?.seat==='ac'?kamera?.fov<=53:waermeVisier(s)

// Dieselbe Geometrie, Projektion und Tiefenprüfung wie in der normalen Szene.
// Der Grauwert wird vor der Rasterung je Fläche berechnet. Kein zweiter Bildpass.
// Unveränderliche Helligkeitsstufen teilen nur ihr Shaderprogramm. Weder
// Wechsel der Detailstufe noch ein neuer Kamerawinkel starten eine Uhr.
const haut=new Map(),normal=new WeakMap()
export function restwaerme(e,t){
 if(!e)return 1
 if(e.hp>0&&!e.ko)return e.resigned||e.disarmed?.49:1
 if(e.ko)return .36
 const alter=e.dead>=0?Math.max(0,t-e.dead):1.5
 return .045+.59*Math.max(0,1-alter/.30)+.365*Math.max(0,1-alter/1.50)
}
export function waermePerson(root,aktiv,e,t){
 if(!aktiv&&!root.userData.ir)return
 const stufe=aktiv?Math.round(restwaerme(e,t)*48):0
 if(aktiv&&!haut.has(stufe))haut.set(stufe,new THREE.ShaderMaterial({
  vertexColors:true,uniforms:{warm:{value:stufe/48}},
  vertexShader:`
   varying float t;
   void main(){
    vec3 n=normalize(normalMatrix*normal);
    float stoff=dot(color,vec3(.25,.62,.13));
    t=.71+.15*n.z+.075*n.y+.055*n.x+.14*sqrt(stoff);
    gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
   }`,
  fragmentShader:'uniform float warm; varying float t;void main(){gl_FragColor=vec4(vec3(mix(.097+t*.105,t,warm)),1.);}'
 }))
 const stoff=haut.get(stufe)
 root.userData.ir=aktiv
 root.traverse(o=>{
  if(!o.isMesh||!o.geometry.attributes.color)return
  if(aktiv){
   if(o.material!==stoff){if(!normal.has(o))normal.set(o,o.material);o.material=stoff}
  }else if(normal.has(o)){
   o.material=normal.get(o);normal.delete(o)
  }
 })
}
// Pro Wagen ein Uniformsatz für Motorblock, Fahrtrichtung und Restwärme.
// Die Achse bezieht sich auf die Wanne, auch wenn sich einzelne Räder drehen.
export function waermeWagen(root,m){
 let ir
 function umstellen(an){
  root.traverse(o=>{
   if(!o.isInstancedMesh||!o.geometry.attributes.pigment)return
   if(an){normal.set(o,o.material);o.material=ir}
   else if(normal.has(o)){o.material=normal.get(o);normal.delete(o)}
  })
 }
 return {
  zeige(q,s,an){
   if(!an){if(ir&&root.userData.ir){umstellen(false);root.userData.ir=false}return}
   if(!ir)ir=new THREE.ShaderMaterial({
    side:THREE.DoubleSide,
    uniforms:{ursprung:{value:new THREE.Vector3()},vor:{value:new THREE.Vector3()},motor:{value:0},rest:{value:1}},
    vertexShader:`
     attribute vec4 pigment;
     varying vec4 lack;
     varying vec3 positionW,richtung;
     void main(){
      mat4 matrix=modelMatrix*instanceMatrix;
      vec4 p=matrix*vec4(position,1.);
      positionW=p.xyz; lack=pigment;
      mat3 b=mat3(matrix);
      richtung=normalize(b*(normal/vec3(dot(b[0],b[0]),dot(b[1],b[1]),dot(b[2],b[2]))));
      gl_Position=projectionMatrix*viewMatrix*p;
     }`,
    fragmentShader:`
     varying vec4 lack;
     varying vec3 positionW,richtung;
     uniform vec3 ursprung,vor;
     uniform float motor,rest;
     void main(){
      vec3 ort=positionW-ursprung;
      float front=dot(ort,vor);
      float material=dot(lack.rgb,vec3(.3,.6,.1));
      float ansicht=dot(richtung,normalize(cameraPosition-positionW));
      float t=.32+.34*material+.11*richtung.y+.08*ansicht;
      if(lack.w==8.)t=.18+.09*ansicht;
      if(ort.y<.46)t*=.58;
      if(lack.w==12.)t=.91;
      float haube=smoothstep(.28,.41,front)*smoothstep(.32,.67,ort.y)*(1.-smoothstep(1.24,1.55,ort.y));
      t=mix(.125+t*.33,t,rest)+motor*haube*.47;
      gl_FragColor=vec4(vec3(t),1.);
     }`
   })
   if(!root.userData.ir){umstellen(true);root.userData.ir=true}
   const u=ir.uniforms,alter=Math.max(0,s.t-(q.hit??s.t))
   u.ursprung.value.set(q.x,q.y,q.z)
   u.vor.value.set(Math.sin(q.yaw)/m.d,0,-Math.cos(q.yaw)/m.d)
   const aus=q.hp<=0||q.defekt,still=q.stand==null?0:Math.max(0,s.t-q.stand)
   u.rest.value=q.hp<=0?Math.max(0,1-alter/.31):aus?Math.exp(-alter/6):1
   u.motor.value=aus?Math.exp(-alter/14):Math.abs(q.speed)>.1||q.zustand==='anfahren'?1:
    q.stand!=null?.19+.73*Math.exp(-still/18):q.zustand==='bereit'?.14:.44
  },
  dispose(){if(ir){if(root.userData.ir)umstellen(false);ir.dispose()}}
 }
}
