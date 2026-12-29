// 5.1 · Die Markierung sitzt im Farbauftrag des tatsächlichen Dreiecks.
// Das eingeklappte Knie, Gurte, Taschen und Naht teilen sich denselben
// Aufdruck. Keine schwebende Fläche und keine weitere Zeichenoperation.
import {clamp} from './space.js'
import {wundenLimit53} from './impact-wunden.js'
import {endstueck52,kopfstellen52,traeger53} from './impact-zonen.js'
const T=globalThis.THREE
const typ={loch:0,aus:1,garbe:2,spreng:3,metall:4,gross:5,gesicht:6,binde:7,splitter:8,korn:9}
const flecken=new WeakMap()
export const grundstoff=mesh=>flecken.get(mesh)?.grund??mesh.material
const felder=`
varying vec3 stoffpunkt;
uniform int anzahlSpuren;
uniform vec4 stelle[${wundenLimit53}];
uniform vec4 strahl[${wundenLimit53}];
uniform float russ;
uniform vec2 rumpf52;
uniform float merkmal52[${wundenLimit53}];
uniform float druckfarbe;
uniform float extrem;
float raster(vec3 p){
 vec3 u=fract(floor(p)*vec3(.1031,.11369,.13787));
 u+=dot(u,u.yzx+19.19);
 return fract((u.x+u.y)*u.z);
}
`
const tinte=`
for(int i=0;i<${wundenLimit53};i++){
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
 float alt=floor(merkmal52[i]/1000.);
 float form=floor(mod(merkmal52[i],1000.)/100.);
 float ort=floor(mod(merkmal52[i],100.)*.1);
 float wiederholt=mod(merkmal52[i],10.)*.25;
 if(art==6.){
  // Kinn und Schläfe folgen verschiedenen Schraffurrichtungen.
  if(ort==2.)uv*=vec2(.71,1.38);
  if(ort==3.)uv=vec2(uv.x-.28*uv.y,.92*uv.y);
  if(ort==4.)uv=vec2(uv.x+.47*uv.y,uv.y*.78);
  if(ort==5.)uv*=vec2(1.24,.77);
  if(ort==6.)uv=vec2(uv.x*.81,uv.y-.28*uv.x);
  if(ort==7.)uv=vec2(uv.x*.79,uv.y*1.28-.27*abs(uv.x));
 }
 float fasern=raster(102.*stoffpunkt);
 float unruhe=raster(44.*stoffpunkt);
 float muster=raster(stelle[i].xyz*87.);
 // Ein bestätigtes Randkorn bleibt ein kleiner, runder Einstich. Die
 // Nebentreffer der Druckwelle bilden dagegen schmale Schrägrisse.
 if(art==9.)uv*=1.31;
 if(art==8.)uv=vec2(.73*uv.x,1.89*uv.y+(muster-.5)*2.1*uv.x);
 float d=length(uv)+.19*fasern+.24*unruhe;
 float auf=1.-smoothstep(.901,.96,frisch);
 float zack=.07*unruhe+.11*sin(11.*uv.x+9.*muster);
 float riss=min(abs(uv.y-(1.86*muster-.93)*uv.x+zack),abs(uv.x+(.87-muster)*uv.y-.65*zack));
 float kern=d-.22*(1.-smoothstep(.0,.111,riss))-.22*wiederholt;
 if(alt>0.&&art!=4.){
  // Bei einem Folgetreffer bleibt der alte Rand unter dem frischen
  // Kern sichtbar. Das Gewebe reisst an der bestehenden Naht weiter.
  float rand=(1.-smoothstep(.04,.31,abs(d-1.29-.17*fasern)))*alt/3.;
  diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.073,.023,.014),rand*druckfarbe);
  if(art!=6.&&d<1.64&&riss<.06+.12*wiederholt)diffuseColor.rgb*=.43;
 }
 // Auf der höchsten Stufe bleiben auch die einzelnen Ränder lesbar,
 // nachdem die Druckfarbe getrocknet ist. Metall kann ausbrechen.
 if(extrem>1.){
  float winkel=atan(uv.y,uv.x+.0001);
  float splitter=abs(sin(winkel*5.+muster*2.+d*.9));
  if(art==4.){
   if(d<.32+.25*wiederholt-.13*splitter&&tiefe>-.035)discard;
   if(d<1.66&&splitter<.05+.09*wiederholt)diffuseColor.rgb*=.36;
  }else if(art==2.){
   vec2 saat=fract(uv*2.2+muster)-.5;
   if(d<1.57&&length(saat)<.12+.08*unruhe)diffuseColor.rgb*=.18;
  }else if(art==3.||art==5.||art==1.){
   kern-=.31*(1.-splitter)*(.6+wiederholt);
   if(d<1.61&&splitter<.05+.12*wiederholt)diffuseColor.rgb*=.27;
  }
  if(art!=4.&&art!=7.&&druckfarbe>0.){
   float geronnen=smoothstep(.34,.82,1.-frisch);
   float ring=1.-smoothstep(.01,.17,abs(kern-1.08-.14*fasern));
   float glanz=pow(max(0.,1.-abs(uv.y+.16*uv.x+.43)),17.)*frisch;
   diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.16+.32*glanz,.019,.012),ring*druckfarbe*(.44+.45*geronnen));
  }
 }
 // Eine längliche Kerbe, ein schmaler Kern oder radial gerissene Fasern.
 if(form==1.)kern=length(uv*vec2(1.95,.68))+.12*fasern;
 if(form==2.)kern=1.31*d-.06*wiederholt;
 if(form==3.||form==4.){
  float speichen=abs(sin(atan(uv.y,uv.x+.0001)*(form==3.?4.:6.)+muster*6.));
  kern-=.29*speichen+.14*unruhe;
  if(d<1.52&&speichen>.962)diffuseColor.rgb*=.28+.48*fasern;
 }
 if(form==5.)diffuseColor.rgb*=.17+.83*smoothstep(.7,1.57,d+.16*unruhe);
 // Der Ausriss folgt fächerförmig
 // den offenen Fasern, beim Auftreffen wird die Kante noch aufgehellt.
 if(art==1.){
  float faser=abs(uv.x*uv.y)*6.+1.6*muster;
  float fahne=.25*abs(sin(16.*uv.x+3.*uv.y))+unruhe*.18;
  kern-=fahne;
  if(d<1.25+fahne&&abs(fract(faser)-.5)<.106)
   diffuseColor.rgb*=1.2+.51*frisch;
 }
 if(art==7.){
  // Nach einem erneuten Kontakt klafft eine dunkle, faserige Naht.
  float fleck=1.-smoothstep(.57,1.31,d+.17*abs(sin(uv.y*16.)));
  vec3 rot=mix(vec3(.085,.019,.012),vec3(.446,.017,.014),frisch);
  diffuseColor.rgb=mix(diffuseColor.rgb,rot*(.67+.32*fasern),fleck*druckfarbe);
  if(wiederholt>0.&&d<.84&&riss<.07+.09*fasern)
   diffuseColor.rgb=mix(diffuseColor.rgb,riss<.075?vec3(.017,.009,.006):vec3(.51,.36,.22),druckfarbe);
  continue;
 }
 if(art==4.){
  // Tiefe Delle, blanke Bruchkante und verzweigte Risse im Schutz.
  float bruch=min(riss,abs(uv.y+.83*uv.x-.81*muster+zack)+.04);
  if(d<1.4+.41*auf&&bruch<.103+.046*wiederholt)diffuseColor.rgb*=bruch<.056?.12:1.49;
  if(ort==1.){
   float splitter=abs(uv.x*sin(7.*uv.y)+uv.y*.48);
   if(splitter<.038+.046*wiederholt||abs(uv.y+uv.x*.21+zack)<.037)
    diffuseColor.rgb=vec3(.77,.84,.79);
  }
  if(ort==5.&&d<1.54&&abs(uv.x-.08*unruhe)<.074)diffuseColor.rgb*=.16;
  if(kern<.94)diffuseColor.rgb=kern<.49?vec3(.015,.014,.011):mix(vec3(.22,.18,.13),vec3(.69,.65,.48),fasern);
  continue;
 }
 bool grob=art==1.||art==3.||art==5.;
 if(grob)kern-=.13+.15*auf+.11*extrem;
 if(art!=6.&&art!=2.&&d<.69+auf*(grob?.96:.65)&&riss<.085+.038*fasern){
  // An der Naht reisst der Stoff nach dem ersten Stoss noch weiter.
  diffuseColor.rgb=riss<.061?vec3(.018,.012,.011):vec3(.46,.37,.26)*(.54+.43*fasern);
 }
 if(art==2.){
  // Gezackter Rand mit mehreren kleineren Einstichen derselben Garbe.
  vec2 k=uv*2.7+vec2(.37*muster,.47*unruhe);
  kern=min(kern,.25+1.64*length(fract(k)-.5)+max(0.,d-.81));
 }
 if(art==3.&&d<1.13)diffuseColor.rgb*=.21+.32*fasern;
 if(druckfarbe>0.){
  // Dunkler, matter Rand bleibt unter dem noch feuchten Kern sichtbar.
  vec3 rot=mix(vec3(.072,.014,.008),vec3(.208,.003,.003),smoothstep(.02,.35,frisch));
  float nass=smoothstep(.37,.84,frisch-.16*d);
  rot=mix(rot,vec3(.53,.013,.008)+vec3(.16)*step(.92,fasern),nass);
  // Dunkle Färbung wandert entlang der Fasern nach unten. Sie bleibt
  // dabei ebenso im Koordinatensystem des Stoffs wie der Einschlag.
  float breite=.41-.21*frisch+.13*muster+.22*extrem+.11*wiederholt;
  float lauf=abs(uv.x-.32*muster+.08+.07*uv.y)+.18*fasern;
  float bahn=(1.-smoothstep(breite*.21,breite,lauf))*smoothstep(-1.9+frisch,-.75+frisch,uv.y)*step(uv.y,0.);
  float rand=1.-smoothstep(.78,1.22-.12*frisch+.29*extrem,d);
  if(fasern>.91-.13*extrem&&d<1.62+.23*extrem&&unruhe<.49)rand=.79;
  diffuseColor.rgb=mix(diffuseColor.rgb,rot*(.41+.59*fasern),max(bahn,rand)*druckfarbe);
 }
 if(art==6.){
  // Harte Comic-Schraffur am Wangenknochen, ohne Stofffasern.
  float schraffur=step(.58,fract(uv.y*6.+uv.x*(ort==3.?3.:-3.)));
  float schnitt=abs(uv.y+uv.x*(ort==4.?-.47:.42)+.09*unruhe);
  if(ort==2.)schnitt=min(schnitt,abs(abs(uv.x)-.29+zack));
  if(ort==3.)schnitt=min(schnitt,abs(uv.y-.21-.25*uv.x+zack));
  if(ort==4.)schnitt=min(schnitt,abs(uv.x+.67*uv.y+.12*unruhe));
  if(ort==6.)schnitt=min(schnitt,abs(uv.y+.17*sin(6.*uv.x)));
  if(ort==7.)schnitt=min(schnitt,abs(abs(uv.x)-.57*uv.y+zack));
  if(d<1.27&&schnitt<.066)diffuseColor.rgb*=1.-.79*druckfarbe;
  if(kern<.83+.14*extrem){
   vec3 farbe=kern<.42?vec3(.029,.004,.003):mix(vec3(.24,.026,.018),vec3(.051,.013,.009),schraffur);
   diffuseColor.rgb=mix(diffuseColor.rgb,farbe,druckfarbe);
  }
  continue;
 }
 if(kern<.54){
  vec3 faden=mix(vec3(.48,.37,.226),vec3(.27,.092,.044),druckfarbe)*(.42+.57*fasern);
  if(art==1.)faden*=.72;
  diffuseColor.rgb=kern<.385?vec3(.012,.007,.006):faden;
 }
}
if(russ>0.){
 float k=raster(stoffpunkt*39.);
 float lokal=rumpf52.x<0.?russ:mix(rumpf52.x,rumpf52.y,smoothstep(.138,.258,stoffpunkt.y+.04*k));
 float asche=lokal*(.81+.18*k);
 // Geröstete Fasern, russige Falten und helle, trockene Asche.
 if(lokal>.23)diffuseColor.rgb*=mix(vec3(1.),vec3(.58,.35,.19),lokal);
 if(lokal>.82&&k>.77)diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.38,.33,.29),.61);
 diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(.068,.038,.032)+vec3(.009,.006,.004)*k,asche);
}
`
function ebene(r,mesh){
 let q=flecken.get(mesh)
 if(!q){
  const grund=mesh.material,stoff=grund.clone()
  const punkte=()=>({value:Array.from({length:wundenLimit53},()=>new T.Vector4())})
  const daten={anzahlSpuren:{value:0},stelle:punkte(),strahl:punkte(),russ:{value:0},druckfarbe:{value:0},extrem:{value:0},
   merkmal52:{value:new Float32Array(wundenLimit53)},rumpf52:{value:new T.Vector2(-1,-1)}}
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
  q.daten.rumpf52.value.set(-1,-1)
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

// Flüssiger Kern, geronnene Ränder und schliesslich trockener Stoff.
// Eine Weltuhr für die erste Anzeige, den Cache und die Wiederholung.
const frische53=alter=>Math.max(0,.96-.34*clamp(alter/1.8)-.38*clamp((alter-1.8)/6.2)-.24*clamp((alter-8)/23))
function spuren(r,e,t,farbe,voll,extrem){
 // Ein- und Austritte haben Vorrang. Weitere Körner belegen nur freie
 // Felder des bereits gebundenen Shaders, nie einen zweiten Draw Call.
 function markieren(a){
  const ende=a.unten&&(endstueck52(a.detail)||!a.detail&&a.y<-.235)
  const traeger=traeger53(e,a.zone,a.unten,ende),rest=!traeger
  const fehlt=e.impact.missing[a.zone]&&a.detail!=='helmet'
  const teil=fehlt&&voll?r.extras.get(rest?'Rest · '+a.zone:'Lose Teile · '+traeger):null
  if(fehlt&&!teil?.visible&&!(rest&&!voll))return
  const node=teil?a.unten?teil.bend:teil.base:bereich(r,a.zone,a.unten)
  const radius=voll||a.art==='metall'?a.r:a.r*.72
  const frisch=frische53(t-a.zeit)
  function auftrag(ziel,offset,art=a.art){
   const mesh=gewebe(ziel)
   if(!mesh)return
   const d=ebene(r,mesh),i=d.anzahlSpuren.value
   if(i>=wundenLimit53)return
   d.anzahlSpuren.value++
   const stufe=(a.stufe52||1)-1,ort=kopfstellen52.indexOf(a.kopf52)+1
   const plus=art==='metall'?0:farbe*(.23+.038*stufe)
   const form=art==='metall'||art==='gesicht'||art==='verband'?0:({schlitz:1,hart:2,ausriss:3,stern:4,brand:5})[a.form54]||0
   const alt=a.alt56===undefined?0:Math.min(3,Math.floor((a.zeit-a.alt56)*1.25))
   d.merkmal52.value[i]=alt*1000+form*100+ort*10+stufe
   const ortswert=d.stelle.value[i]
   ortswert.set(a.x-(offset?.x||0),a.y-(offset?.y||0),a.z-(offset?.z||0),radius*(1+plus*(.96-frisch)))
   // Das Visier klappt um sein seitliches Gelenk. Den Einschlag in
   // den tatsächlichen Bereich der Scheibe projizieren, auch wenn die
   // grössere Kopfkapsel den Strahl knapp unter der Kante abgefangen hat.
   if(ziel===r.visor){
    ortswert.x=clamp(ortswert.x,-.166,.166)
    ortswert.y=clamp(ortswert.y,.059,.121)
    ortswert.z=.196
   }
   d.strahl.value[i].set(a.nx,a.ny,a.nz,typ[art]+frisch)
   r.druckbild?.uhr.push({wert:d.strahl.value[i],art:typ[art],zeit:a.zeit,ortswert,radius,plus})
   d.druckfarbe.value=farbe;d.extrem.value=extrem
  }
  if(a.zone==='head'){
   const helm=a.detail==='helmet'||a.art==='metall'
   if(helm||!a.detail&&a.y>0){
    const loseKappe=r.extras.get('Lose Teile · helmet')
    if(!e.helmetOff){
     auftrag(r.mimic.helmet,null,'metall')
    }
    else if(loseKappe?.visible)auftrag(loseKappe.shell,null,'metall')
    if(a.kopf52==='visier'&&r.visor&&(!e.helmetOff||r.grade==='laborVisier'))auftrag(r.visor,r.visor.position,'metall')
   }
   if(!helm&&farbe){
    const stoff=a.detail==='face'||a.kopf52?'gesicht':a.art
    auftrag(node,null,stoff)
    if(a.detail==='face'||a.kopf52==='kinn'||a.kopf52==='schlaefe'||a.kopf52==='stirn'){
     const m=r.mimic
     for(const teil of [m.jaw,m.lids,m.pupils,m.braueL,m.braueR])if(teil)auftrag(teil,teil.position,stoff)
    }
   }
  }else{
   auftrag(node)
   if(ende){
    const j=glied(r,a.zone),ziel=teil?teil.ende:a.zone.startsWith('leg')?j.fuss:j.wrist
    if(ziel)auftrag(ziel,ziel.position)
   }
  }
  if(node===r.body&&r.belt&&a.detail==='vest')auftrag(r.belt,r.belt.position,'metall')
  if(node===r.body&&r.plates&&e.rallyAt==null){
   for(const platte of r.plates)auftrag(platte,platte.position,'metall')
  }
 }
 for(const a of e.impact.spuren)if(a.zeit<=t)markieren(a)
 for(const a of e.impact.spuren){
  const k=a.koerner
  if(!k||a.zeit>t)continue
  for(let i=0;i<k.length;i+=7)markieren({zone:a.zone,zeit:a.zeit,art:'korn',r:.041,
   unten:!!k[i],x:k[i+1],y:k[i+2],z:k[i+3],nx:k[i+4],ny:k[i+5],nz:k[i+6]})
 }
}

export function trefferStoff(r,e,t,options){
 if(!r.extras||r.root.userData.ir)return
 const b=e.russ,w=e.impact,neu=w?.spuren?.at(-1)
 const kohle=e.parts&&Object.keys(e.parts).filter(k=>e.parts[k]?.kohle54)
 if(e.ko||!b&&!neu&&!kohle?.length){
  if(r.druckbild||r.aufdruck?.length)stoffFrei(r)
  return
 }
 const extrem=options.gore==='uncut'?1.42:options.gore==='extreme'?1:0,voll=!!extrem||options.gore==='full'
 const stufe=voll?1:options.gore==='reduced'?.46:0
 const farbe=stufe*clamp(options.blutmenge??1)
 // Jede neue Spur ersetzt den letzten Listeneintrag. Dazwischen bleiben
 // die lokalen Koordinaten auch beim Sturz gültig. Nach dem Abdunkeln
 // braucht nur noch die frische Farbe einen neuen Zeitwert.
 const z=b?.zonen52
 // Die Schwärzung kann sich auf derselben Russinstanz ausbreiten.
 const brandcode=z?(z.head||0)+4*(z.chest||0)+16*(z.abdomen||0)+64*(z.armL||0)+256*(z.armR||0)+1024*(z.legL||0)+4096*(z.legR||0):0
 const alt=r.druckbild
 if(alt&&alt.kohle===kohle?.length&&alt.brandcode===brandcode&&alt.e===e&&alt.neu===neu&&alt.b===b&&alt.farbe===farbe&&alt.last===w?.last&&
    alt.extrem===extrem&&alt.stufe===stufe&&alt.teile===r.teilstempel&&alt.lod===r.lod&&alt.helm===e.helmetOff&&alt.weste===e.rallyAt&&t>=alt.ab){
  for(const a of alt.uhr){
   const frisch=frische53(t-a.zeit)
   a.wert.w=a.art+frisch
   a.ortswert.w=a.radius*(1+a.plus*(.96-frisch))
  }
  return
 }
 stoffFrei(r)
 const ab=Math.max(neu?.zeit??0,b?b.seit+.71:0)
 if(t>=ab)r.druckbild={e,neu,b,brandcode,kohle:kohle?.length,farbe,stufe,extrem,teile:r.teilstempel,last:w?.last,lod:r.lod,helm:e.helmetOff,weste:e.rallyAt,ab,uhr:[]}
 if(neu)spuren(r,e,t,farbe,voll,extrem)
 if(kohle?.length&&voll)for(const k of kohle){
  const g=r.extras.get('Lose Teile · '+k)
  if(g?.visible)for(const node of [g.base,g.bend,g.ende]){
   const m=node&&gewebe(node)
   if(m)ebene(r,m).russ.value=.96
  }
 }
 if(!b||!stufe||b.seit>t)return
 if(brandcode){
  const fortschritt=stufe*(.48+.52*clamp((t-b.seit)/.71))
  const pigment=n=>fortschritt*(n===1?.43:n===2?.86:n===3?1:0)
  const setze=(node,wert)=>{
   const m=gewebe(node)
   if(m)ebene(r,m).russ.value=wert
  }
  if(z.chest||z.abdomen){
   const d=ebene(r,gewebe(r.body)),oben=pigment(z.chest),unten=pigment(z.abdomen)
   d.russ.value=Math.max(oben,unten);d.rumpf52.value.set(unten,oben)
   if(r.plates&&oben)for(const p of r.plates)setze(p,oben*.77)
  }
  if(z.head){
   for(const m of [r.mimic.face,r.mimic.neck,r.mimic.jaw,r.mimic.lids,r.mimic.pupils,r.mimic.braueL,r.mimic.braueR])setze(m,pigment(z.head))
   setze(r.mimic.helmet,pigment(z.head)*.73)
  }
  for(const k of ['armL','armR','legL','legR'])if(z[k]){
   const j=glied(r,k),wert=pigment(z[k])
   setze(bereich(r,k,false),wert);setze(bereich(r,k,true),wert)
   setze(k.startsWith('arm')?j.wrist:j.fuss,wert*.94)
  }
  return
 }
 // Bräunung, Russ und schliesslich ausgebrannter Stoff. Bei reduzierter
 // Darstellung bleibt nur die lokale, schwächer getönte Stelle übrig.
 const dunkel=stufe*(b.stufe===1?.43:b.stufe===2?.86:1)*(.48+.52*clamp((t-b.seit)/.71))
 const faerbe=(node,faktor)=>{
  const m=gewebe(node)
  if(m)ebene(r,m).russ.value=dunkel*faktor
 }
 const ganz=voll&&b.stufe===3
 if(ganz){
  for(const [mesh] of r.details)ebene(r,mesh).russ.value=dunkel
  faerbe(r.mimic.face,.96);faerbe(r.mimic.jaw,.94);faerbe(r.mimic.neck,.94);faerbe(r.mimic.helmet,.73)
  faerbe(r.mimic.lids,1);faerbe(r.mimic.pupils,1)
  faerbe(r.mimic.braueL,1);faerbe(r.mimic.braueR,1)
 }else{
  const z=e.impact?.missing?.[b.anchor]?'chest':b.anchor
  const lokal=bereich(r,z,false)
  faerbe(lokal,1)
  if(lokal!==r.body)faerbe(bereich(r,z,true),1)
  if(b.stufe>=2&&voll){
   if(lokal!==r.body)faerbe(r.body,.75)
   for(const j of r.limbs)if(j.arm!==lokal)faerbe(j.arm,.55)
  }
 }
 if(r.plates&&(ganz||b.stufe>1||b.anchor==='chest'))for(const p of r.plates)faerbe(p,.85)
}

// Die Druckbinde wird in hilfepose erst nach der Körperpose angelegt.
export function bindenFarbe52(r,e,t,options){
 if(!r.extras||r.root.userData.ir||e.ko||e.verbandAt==null||e.verbandAt>t)return
 binde(r,e,t,options,'Druckverband',e.verbandAt,e.verbandZone)
 if(e.binden55)for(const [i,q] of e.binden55.entries())binde(r,e,t,options,'Druckverband '+i,q.zeit,q.zone)
}
function binde(r,e,t,options,name,zeit,zone){
 const g=r.extras.get(name)
 if(!g?.visible||zeit>t)return
 const m=gewebe(g)
 if(!m)return
 const farbe=clamp(options.blutmenge??1)*(options.gore==='uncut'||options.gore==='extreme'?1:options.gore==='full'?.81:options.gore==='reduced'?.32:0)
 if(farbe===0){
  const alt=flecken.get(m)
  if(alt)alt.daten.anzahlSpuren.value=0
  return
 }
 const d=ebene(r,m),alter=t-zeit
 const druck=e.impact?.spuren?.findLast(a=>a.zone===zone&&a.zeit<=t&&a.art!=='aus'&&a.art!=='metall'&&a.art!=='splitter')
 const offen=druck?.zeit>zeit,seit=offen?t-druck.zeit:alter
 const wachstum=1-Math.exp(-alter*.56)
 d.anzahlSpuren.value=1
 d.merkmal52.value[0]=offen?4:0
 d.stelle.value[0].set(Math.sign(druck?.x||1)*.047,.012,.098,.016+wachstum*(.054+.009*(druck?.stufe52||1))+(offen?.034:0))
 d.strahl.value[0].set(0,0,1,typ.binde+frische53(seit))
 d.druckfarbe.value=farbe;d.extrem.value=options.gore==='uncut'?1.42:options.gore==='extreme'?1:0
}
