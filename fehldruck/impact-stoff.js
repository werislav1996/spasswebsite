// 5.0 · Die Markierung sitzt im Farbauftrag des tatsächlichen Dreiecks.
// Das eingeklappte Knie, Gurte, Taschen und Naht teilen sich denselben
// Aufdruck. Keine schwebende Fläche und keine weitere Zeichenoperation.
import {clamp} from './space.js'
const T=globalThis.THREE
const typ={loch:0,aus:1,garbe:2,spreng:3,metall:4}
const flecken=new WeakMap()
const felder=`
varying vec3 stoffpunkt;
uniform int anzahlSpuren;
uniform vec4 stelle[8];
uniform vec4 strahl[8];
uniform float russ;
uniform float druckfarbe;
float raster(vec3 p){
 vec3 u=fract(floor(p)*vec3(.1031,.11369,.13787));
 u+=dot(u,u.yzx+19.19);
 return fract((u.x+u.y)*u.z);
}
`
const tinte=`
for(int i=0;i<8;i++){
 if(i>=anzahlSpuren)break;
 vec3 q=stoffpunkt-stelle[i].xyz;
 vec3 n=strahl[i].xyz;
 // Nur die angeschossene Seite. Eine eventuelle Austrittsmarke bringt
 // ihre eigene Richtung und ihr eigenes Ausmass mit.
 float tiefe=dot(q,n);
 if(tiefe<-.086||tiefe>.29)continue;
 vec3 seite=q-n*tiefe;
 float r=stelle[i].w;
 if(dot(seite,seite)>r*r*3.8)continue;
 vec3 quer=normalize(cross(n,abs(n.y)<.93?vec3(0.,1.,0.):vec3(1.,0.,0.)));
 vec2 uv=vec2(dot(quer,seite),dot(cross(n,quer),seite))/r;
 float art=floor(strahl[i].w);
 float frisch=fract(strahl[i].w);
 float fasern=raster(102.*stoffpunkt);
 float unruhe=raster(44.*stoffpunkt);
 float muster=raster(stelle[i].xyz*87.);
 float d=length(uv)+.19*fasern+.24*unruhe;
 float riss=min(abs(uv.y-(1.86*muster-.93)*uv.x),abs(uv.x+(.87-muster)*uv.y));
 float kern=d-.22*(1.-smoothstep(.0,.111,riss));
 if(art==4.){
  if(kern<.94)diffuseColor.rgb=kern<.49?vec3(.015,.014,.011):mix(vec3(.22,.18,.13),vec3(.69,.65,.48),fasern);
  continue;
 }
 if(art==2.){
  // Gezackter Rand mit mehreren kleineren Einstichen derselben Garbe.
  vec2 k=uv*2.7;
  kern=min(kern,.25+1.64*length(fract(k)-.5)+max(0.,d-.81));
 }
 if(art==3.&&d<1.13)diffuseColor.rgb*=.21+.32*fasern;
 if(druckfarbe>0.){
  vec3 rot=mix(vec3(.105,.003,.004),vec3(.43,.007,.005),frisch);
  // Dunkle Färbung wandert entlang der Fasern nach unten. Sie bleibt
  // dabei ebenso im Koordinatensystem des Stoffs wie der Einschlag.
  float breite=.41-.21*frisch+.13*muster;
  float lauf=abs(uv.x-.32*muster+.08+.07*uv.y)+.18*fasern;
  float bahn=(1.-smoothstep(breite*.21,breite,lauf))*smoothstep(-1.9+frisch,-.75+frisch,uv.y)*step(uv.y,0.);
  float rand=1.-smoothstep(.78,1.22-.12*frisch,d);
  if(fasern>.91&&d<1.62&&unruhe<.49)rand=.79;
  diffuseColor.rgb=mix(diffuseColor.rgb,rot*(.41+.59*fasern),max(bahn,rand)*druckfarbe);
 }
 if(kern<.54){
  vec3 faden=mix(vec3(.48,.37,.226),vec3(.27,.092,.044),druckfarbe)*(.42+.57*fasern);
  if(art==1.)faden*=.72;
  diffuseColor.rgb=kern<.385?vec3(.012,.007,.006):faden;
 }
}
if(russ>0.){
 float k=raster(stoffpunkt*39.);
 float asche=russ*(.81+.18*k);
 diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(.068,.038,.032)+vec3(.009,.006,.004)*k,asche);
}
`
function ebene(r,mesh){
 let q=flecken.get(mesh)
 if(!q){
  const grund=mesh.material,stoff=grund.clone()
  const punkte=()=>({value:Array.from({length:8},()=>new T.Vector4())})
  const daten={anzahlSpuren:{value:0},stelle:punkte(),strahl:punkte(),russ:{value:0},druckfarbe:{value:0}}
  stoff.name='Treffer · Uniform'
  stoff.onBeforeCompile=shader=>{
   Object.assign(shader.uniforms,daten)
   shader.vertexShader='varying vec3 stoffpunkt;\n'+shader.vertexShader.replace('#include <begin_vertex>',
    '#include <begin_vertex>\n stoffpunkt=position;')
   shader.fragmentShader=felder+shader.fragmentShader.replace('#include <color_fragment>',
    '#include <color_fragment>\n'+tinte)
  }
  q={mesh,grund,stoff,daten}
  flecken.set(mesh,q)
 }
 if(mesh.material!==q.stoff){
  mesh.material=q.stoff
  ;(r.aufdruck??=[]).push(q)
 }
 return q.daten
}

export function stoffFrei(r){
 if(r.root.userData.ir)return
 r.druckbild=null
 if(!r.aufdruck)return
 for(const q of r.aufdruck){
  q.mesh.material=q.grund
  q.daten.anzahlSpuren.value=0
  q.daten.russ.value=0
 }
 r.aufdruck.length=0
}
const gewebe=node=>node?.children.find(q=>q.isMesh)
const glied=(r,zone)=>r.limbs[zone.endsWith('R')?0:1]
function bereich(r,zone,unten){
 const j=glied(r,zone)
 if(zone.startsWith('arm'))return unten?j.elbow:j.arm
 if(zone.startsWith('leg'))return unten?j.knee:j.leg
 return zone==='head'?r.mimic.face:r.body
}

function spuren(r,e,t,farbe){
 for(const a of e.impact.spuren){
  if(a.zeit>t||e.impact.missing[a.zone])continue
  const node=bereich(r,a.zone,a.unten)
  const radius=farbe===1||a.art==='metall'?a.r:a.r*.72
  const frisch=.96*clamp(1-(t-a.zeit)/6)
  function auftrag(ziel,offset,art=a.art){
   const mesh=gewebe(ziel)
   if(!mesh)return
   const d=ebene(r,mesh),i=d.anzahlSpuren.value++
   d.stelle.value[i].set(a.x-(offset?.x||0),a.y-(offset?.y||0),a.z-(offset?.z||0),radius)
   d.strahl.value[i].set(a.nx,a.ny,a.nz,typ[art]+frisch)
   r.druckbild?.uhr.push({wert:d.strahl.value[i],art:typ[art],zeit:a.zeit})
   d.druckfarbe.value=farbe
  }
  if(a.zone!=='head'||farbe)auftrag(node)
  if(node===r.body&&r.plates&&e.rallyAt==null){
   for(const platte of r.plates)auftrag(platte,platte.position)
  }
  if(a.zone==='head'&&!e.helmetOff&&a.y>0)auftrag(r.mimic.helmet,null,'metall')
 }
}

export function trefferStoff(r,e,t,options){
 if(!r.extras||r.root.userData.ir)return
 const b=e.russ,w=e.impact,neu=w?.spuren?.at(-1)
 if(e.ko||!b&&!neu){
  if(r.druckbild||r.aufdruck?.length)stoffFrei(r)
  return
 }
 const farbe=options.gore==='full'?1:options.gore==='reduced'?.46:0
 // Jede neue Spur ersetzt den letzten Listeneintrag. Dazwischen bleiben
 // die lokalen Koordinaten auch beim Sturz gültig. Nach dem Abdunkeln
 // braucht nur noch die frische Farbe einen neuen Zeitwert.
 const alt=r.druckbild
 if(alt&&alt.e===e&&alt.neu===neu&&alt.b===b&&alt.farbe===farbe&&alt.last===w?.last&&
    alt.lod===r.lod&&alt.helm===e.helmetOff&&alt.weste===e.rallyAt&&t>=alt.ab){
  for(const a of alt.uhr)a.wert.w=a.art+.96*clamp(1-(t-a.zeit)/6)
  return
 }
 stoffFrei(r)
 const ab=Math.max(neu?.zeit??0,b?b.seit+.71:0)
 if(t>=ab)r.druckbild={e,neu,b,farbe,last:w?.last,lod:r.lod,helm:e.helmetOff,weste:e.rallyAt,ab,uhr:[]}
 if(neu)spuren(r,e,t,farbe)
 if(!b||!farbe||b.seit>t)return
 // Bräunung, Russ und schliesslich ausgebrannter Stoff. Bei reduzierter
 // Darstellung bleibt nur die lokale, schwächer getönte Stelle übrig.
 const dunkel=farbe*(b.stufe===1?.43:b.stufe===2?.86:1)*(.48+.52*clamp((t-b.seit)/.71))
 const faerbe=(node,faktor)=>{
  const m=gewebe(node)
  if(m)ebene(r,m).russ.value=dunkel*faktor
 }
 const ganz=farbe===1&&b.stufe===3
 if(ganz){
  for(const [mesh] of r.details)ebene(r,mesh).russ.value=dunkel
  faerbe(r.mimic.face,.96);faerbe(r.mimic.jaw,.94);faerbe(r.mimic.neck,.94);faerbe(r.mimic.helmet,.73)
  faerbe(r.mimic.lids,1);faerbe(r.mimic.pupils,1)
 }else{
  const z=e.impact?.missing[b.anchor]?'chest':b.anchor
  const lokal=bereich(r,z,false)
  faerbe(lokal,1)
  if(lokal!==r.body)faerbe(bereich(r,z,true),1)
  if(b.stufe>=2&&farbe===1){
   if(lokal!==r.body)faerbe(r.body,.75)
   for(const j of r.limbs)if(j.arm!==lokal)faerbe(j.arm,.55)
  }
 }
 if(r.plates&&(ganz||b.stufe>1||b.anchor==='chest'))for(const p of r.plates)faerbe(p,.85)
}
