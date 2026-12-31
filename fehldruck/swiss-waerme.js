// Die Fernstation schaltet über das Kamerafeld, das Gewehr über den
// Anschlag. Auch bei schmalen Bildschirmen bleibt die Zoomstufe unabhängig.
import {hybrid53,seitlich53} from './umbau53.js'
function imAnschlag(s){
 const w=s.w,g=w?.slots?.[w.slot]
 return !!(s.mode==='play'&&g&&w.aim>.74&&!g.akimbo&&
  !g.under?.active&&!w.outgoing&&!w.inspect&&!w.install&&!s.montage&&!s.sw?.seat&&
  !s.sw?.adlerauge?.drohnen?.aktiv&&!s.hof?.luft)
}
export const waermeVisier=s=>s.hof?.mg83?!!s.hof.fernblick86?.waerme:s.hof?.luft?!!s.hof.luft.waerme:s.boden138?.dienst==='hand'?s.boden138.modus===2:imAnschlag(s)&&!s.kamera136&&!seitlich53(s.w.slots[s.w.slot])&&(s.w.slots[s.w.slot].optic==='thermal'||s.w.slots[s.w.slot].id==='javelin'&&s.w.slots[s.w.slot].optic==='prism')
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
    vec4 punkt=vec4(position,1.);
    vec3 achse=normal;
    #ifdef USE_INSTANCING
     punkt=instanceMatrix*punkt;
     achse=mat3(instanceMatrix)*achse;
    #endif
    vec3 n=normalize(normalMatrix*achse);
    float stoff=dot(color,vec3(.25,.62,.13));
    t=.71+.15*n.z+.075*n.y+.055*n.x+.14*sqrt(stoff);
    gl_Position=projectionMatrix*modelViewMatrix*punkt;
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
// Wärmeinseln der Werkhof-Flotte. Mittelpunkt längs des Fahrzeugs,
// Ausdehnung als Bruchteil der Länge, Höhe und Halbwert in Metern.
// Der Hubschrauber trägt seine Turbinen über der Kabine, Boote aussen
// am Heck, Kettenfahrzeuge unter den Kühlergittern auf der Wanne.
const motor85={
 tank:[-.34,.22,1.58,.95],apc:[-.32,.23,1.65,1.04],heli:[-.16,.29,2.79,.76],
 boat:[-.46,.18,.55,.66],ferry:[-.38,.21,.52,.83],bus:[-.39,.2,.94,.86],
 car:[.39,.2,.83,.57],snow:[.32,.22,1.29,.82],tractor:[.35,.23,1.12,.88],
 tow:[.39,.19,1.06,.81],truck:[.39,.18,1.08,.81],van:[.39,.18,.97,.74]
}
// Pro Wagen ein Uniformsatz für Motorblock, Fahrtrichtung und Restwärme.
// Die Achse bezieht sich auf die Wanne, auch wenn sich einzelne Räder drehen.
export function waermeWagen(root,m){
 let ir
 function umstellen(an){
  root.traverse(o=>{
   if(!o.isMesh)return
   // Die GLBs tragen Lack auf einzelnen Rumpf- und Türnetzen. Glas
   // bleibt durchlässig, die Besatzung hat eigene Körpertemperaturen.
   if(m.glb){
    if(o.geometry.attributes.color||o.material.transparent)return
   }else if(!o.isInstancedMesh||!o.geometry.attributes.pigment)return
   if(an){normal.set(o,o.material);o.material=ir}
   else if(normal.has(o)){o.material=normal.get(o);normal.delete(o)}
  })
 }
 return {
  zeige(q,s,an){
   if(!an){if(ir&&root.userData.ir){umstellen(false);root.userData.ir=false}return}
   if(!ir)ir=new THREE.ShaderMaterial({
    side:THREE.DoubleSide,
    defines:s.hof?{WERKHOF85:1}:{},
    uniforms:{ursprung:{value:new THREE.Vector3()},vor:{value:new THREE.Vector3()},motor:{value:0},rest:{value:1},
     block85:{value:new THREE.Vector4()},turm85:{value:new THREE.Vector4()},seiten85:{value:m.d/m.w}},
    vertexShader:`
     attribute vec4 pigment;
     varying vec4 lack;
     varying vec3 positionW,richtung;
     void main(){
      mat4 matrix=modelMatrix;
      #ifdef USE_INSTANCING
       matrix=matrix*instanceMatrix;
      #endif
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
     #ifdef WERKHOF85
     uniform vec4 block85,turm85;
     uniform float seiten85;
     #endif
     void main(){
      vec3 ort=positionW-ursprung;
      float front=dot(ort,vor);
      float material=dot(lack.rgb,vec3(.3,.6,.1));
      float ansicht=dot(richtung,normalize(cameraPosition-positionW));
      float t=.32+.34*material+.11*richtung.y+.08*ansicht;
      if(lack.w==8.)t=.18+.09*ansicht;
      if(ort.y<.46)t*=.58;
      if(lack.w==12.)t=.91;
      #ifdef WERKHOF85
      float quer=dot(ort.xz,vec2(-vor.z,vor.x))*seiten85;
      vec3 abstand=vec3((front-block85.x)/block85.y,quer*2.05,(ort.y-block85.z)/block85.w);
      float haube=1.-smoothstep(.27,1.,dot(abstand,abstand));
      float achse=dot(ort.xz,turm85.xy);
      float seite=dot(ort.xz,vec2(-turm85.y,turm85.x));
      float lauf=smoothstep(.36,1.42,achse)*(1.-smoothstep(.14,.39,abs(seite)))
        *(1.-smoothstep(.18,.61,abs(ort.y-turm85.z)));
      t=mix(.125+t*.33,t,rest)+motor*haube*.56+lauf*turm85.w*.48;
      #else
      float haube=smoothstep(.28,.41,front)*smoothstep(.32,.67,ort.y)*(1.-smoothstep(1.24,1.55,ort.y));
      t=mix(.125+t*.33,t,rest)+motor*haube*.47;
      #endif
      gl_FragColor=vec4(vec3(t),1.);
     }`
   })
   if(!root.userData.ir){
    // Der FEHLDRUCK-Baukasten liefert das Attribut direkt, für die GLBs
    // ohne vertexbasierten Lack gilt eine neutrale Grundhelligkeit.
    if(m.glb)ir.defaultAttributeValues.pigment=[.27,.29,.22,0]
    umstellen(true);root.userData.ir=true
   }
   const u=ir.uniforms,alter=Math.max(0,s.t-(q.hit??s.t))
   u.ursprung.value.set(q.x,q.y,q.z)
   u.vor.value.set(Math.sin(q.yaw)/m.d,0,-Math.cos(q.yaw)/m.d)
   if(s.hof){
    // Die Wärme hängt an den Simulationszeiten. Beim Optikwechsel
    // oder der Wiederverwendung des Modells beginnt kein neuer Verlauf.
    const steht=q.hp<=0||q.antriebsausfall
    const lauf=q.turret??q.yaw
    const warm=q.hp>0&&(q.kind==='tank'||q.kind==='apc')&&q.ausgeloest!=null?
     Math.exp(-Math.max(0,s.t-q.ausgeloest)/2.4):0
    u.block85.value.fromArray(m.motor85||motor85[q.kind]||motor85.van)
    u.turm85.value.set(Math.sin(lauf),-Math.cos(lauf),m.h-.28,warm)
    u.rest.value=q.hp<=0?Math.max(0,1-alter/2.5):1
    u.motor.value=steht?Math.exp(-Math.max(0,s.t-(q.motorAus85??q.hit??s.t))/13):
     .46+.54*Math.min(1,Math.abs(q.speed||0)/4)
    return
   }
   const aus=q.hp<=0||q.defekt,still=q.stand==null?0:Math.max(0,s.t-q.stand)
   u.rest.value=q.hp<=0?Math.max(0,1-alter/.31):aus?Math.exp(-alter/6):1
   u.motor.value=aus?Math.exp(-alter/14):Math.abs(q.speed)>.1||q.zustand==='anfahren'?1:
    q.stand!=null?.19+.73*Math.exp(-still/18):q.zustand==='bereit'?.14:.44
  },
  dispose(){if(ir){if(root.userData.ir)umstellen(false);ir.dispose()}}
 }
}
