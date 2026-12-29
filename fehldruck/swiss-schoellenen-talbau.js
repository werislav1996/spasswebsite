// Schöllenen bis zum Brückenansatz. Die Rampen bleiben reguläre Wegflächen.
// Für die schrägen Ränder gilt dieselbe lokale Achse beim Bau und beim Schuss.
import {pegelweg} from './swiss-schoellenen-steg.js'
import {wegAchse} from './swiss-roehren.js'
import {holm} from './swiss-schoellenen-profil.js'

export function laengs(e){
 const {a,x,y,z,L,w}=wegAchse(e),X=x/L,Z=z/L,steigung=y/L
 return {L,w,X,Z,steigung,winkel:Math.atan2(x,z),neigung:-Math.atan(steigung),
  punkt:(s,u,h=0)=>[a.x+X*u+Z*s,a.y+steigung*u+h,a.z+Z*u-X*s]}
}

// Ein Körper zwischen zwei Stationen. Die breite Hülle dient dem Raumindex,
// die eigentliche Probe erfolgt im Querschnitt der geneigten Galerie.
function profil(m,q,id,s,von,bis,unten,oben,breite,farbe,stil=17){
 const punkt=u=>{
  const [x,y,z]=q.punkt(s,u,(oben+unten)/2)
  return {x,y,z}
 }
 const b=holm(m,id,punkt(von),punkt(bis),breite,oben-unten,stil===10?'metal':'concrete')
 const f=Math.hypot(1,q.steigung)
 b.modell='tal'
 b.form=[b.x,b.y,b.z,breite,(oben-unten)/f,(bis-von)*f,farbe,stil,q.neigung,q.winkel]
}
function block(m,id,x,y,z,w,h,d,farbe,stil=17){
 m.solids.push({kind:'sbau',bau:true,mat:'concrete',id,x,y,z,w,h,d,farbe,stil})
}
function portal(m){
 const {x,y,z,w,d}=m.nodes['Unteres Portal']
 block(m,'Portalrückwand',x-w/2,y+3.46,z,.46,7.1,d,0x69665b,2)
 block(m,'Portalwand Nord',x-2.16,y+.58,z-d/2,17.76,1.16,.44,0x7d7565,2)
 block(m,'Portalwand Süd',x-5.29,y+.58,z+d/2,11.42,1.16,.44,0x7d7565,2)
 block(m,'Stützmauer am Wegweiser',x+w/2,y+.413,z,.36,.83,9.04,0x877c68,2)
 // Nur das äussere Eck benötigt eine Schliessung. In der Innenecke
 // schneidet der Röhrengenerator die gemeinsame Fläche beider Achsen aus.
 const [hin,weg]=m.ways.filter(e=>e.kind==='tunnel').map(laengs)
 const a=hin.w/2,bis=a*(1-weg.X)/-weg.Z
 profil(m,hin,'Stollenknick',-a,hin.L-1,hin.L+bis+.12,-.15,4.9,.24,0x858584)
 profil(m,weg,'Stollenknick',-a,-bis-.12,1.12,-.15,4.9,.24,0x858584)
 const p=m.nodes.Stollen
 block(m,'Decke am Stollenknick',p.x+.46,p.y+4.93,p.z+.89,4.1,.52,4.07,0x41494f)
}
function fenster(m){
 const r=m.nodes.Fensternische,nord=r.z-r.d/2,ost=r.x+r.w/2
 // Der Atlas legt vor empore() ein Nordfenster unterhalb der fertigen
 // Standhöhe an. Die Öffnung zur Brücke wird erst nach dem Anheben bemasst.
 m.solids=m.solids.filter(b=>!(['swall','sglass'].includes(b.kind)&&
  (b.x===r.x&&b.z===nord||b.x===ost&&b.z===r.z)))
 m.solids.push({kind:'swall',x:r.x,y:r.y+r.h/2,z:nord,w:r.w,h:r.h,d:.15,mat:'concrete'})
 r.window='E'
 block(m,'Fensterbank',ost,r.y+.49,r.z,.45,.98,r.d,0x877967,2)
 block(m,'Fenstersturz',ost,r.y+r.h-.43,r.z,.59,.86,r.d,0x77746a)
 for(const i of [-1,1])block(m,'Fensterleibung',ost,r.y+r.h/2,r.z+i*(r.d/2-.32),.56,r.h,.64,0x988a73,2)
}
function galerie(m){
 const r=m.nodes.Strassengalerie,z=r.z+r.d/2
 // Das breite schräge Einfahrtsjoch und der Zugang zum Streckenposten
 // bleiben offen. Die alte geschlossene Glasfront hatte niedrige Stürze.
 m.solids=m.solids.filter(b=>!(b.z===z&&Math.abs(b.x-r.x)<r.w/2&&['swall','sglass'].includes(b.kind)))
 const pfosten=[-209.24,-202.6,-196.02,-178,-173.25,-167.18,-161.11,-155.04,-148.97,-142.78]
 for(const x of pfosten)block(m,'Galeriepfeiler',x,r.y+r.h/2,z,.57,r.h,.73,0xa29a88)
 for(const [l,u] of [[-209.5,-196.02],[-173.25,-142.5]])block(m,'Galeriebrüstung',(l+u)/2,r.y+.47,z,u-l,.94,.4,0x8a8070,2)
 block(m,'Galerieriegel',r.x,r.y+r.h-.42,z,r.w,.84,.92,0x8a857c)
 const e=m.ways.find(e=>e.a.name==='Unteres Portal'&&e.b.name===r.name),alt=laengs(e)
 // Die Strasse trifft schräg auf den waagrechten Hallenboden. Die
 // Bergseite erreicht die Schwelle früher als die Mitte der Fahrspur.
 // Ab diesem Querschnitt liegt bereits die gesamte Fahrbahn eben.
 const ende=alt.L-Math.abs(alt.X/alt.Z)*alt.w/2-.16
 const [x,,Z]=alt.punkt(0,ende),a={x,y:r.y,z:Z,name:'Galerieeinfahrt',phase:r.phase}
 e.austritt={a,b:e.b,w:e.w,kind:'road',geraderAnfang:true}
 e.b={...e.b,...a,name:r.name}
 const q=laengs(e)
 // Der linke Rand liegt in Fahrtrichtung an der Bergseite (+s bei YXZ).
 const v=q.w/2
 profil(m,q,'Galeriewand',v+.27,8,q.L,-.2,6.56,.61,0x8e8071,2)
 profil(m,q,'Lawinendach',0,8,q.L,6.32,7.15,q.w+1.66,0x777570)
 profil(m,q,'Talseitige Brüstung',-v+.06,.4,q.L,-.18,.83,.34,0x918575,2)
 for(let u=8.46;u<q.L;u+=7.04){
  const [x,y,z]=q.punkt(-v-.26,u)
  block(m,'Galerierippe',x,y+3.08,z,.77,6.66,.77,0xa59d8e)
 }
}

function trennen(m,e){
 const {a,b}=e
 m.ways.splice(m.ways.indexOf(e),1)
 for(const [p,q] of [[a,b],[b,a]])m.links[p.i]=m.links[p.i].filter(([i])=>i!==q.i)
}
function stollenausgang(m,{P,W}){
 // Der Vorplatz liegt im Tageslicht. Die Steigung endet bereits am
 // Aussenrand des runden Uferpfads, sonst ragt die Kappe über den Weg.
 const e=m.ways.find(e=>e.kind==='tunnel'&&e.b===m.nodes.Uferpfad)
 const {a,b,w}=e,q=laengs(e)
 const breite=m.ways.find(e=>e.kind==='road'&&e.b===b).w
 const [x,,z]=q.punkt(0,q.L-breite/2)
 const ausgang=P('',x,z,b.y,2)
 trennen(m,e)
 W(a,ausgang,w,'tunnel')
 W(ausgang,b,w,'walk')
}
function aufstieg(m,{P,W}){
 const {Uferpfad:a,Treppe:b}=m.nodes
 // Erst nach den bestehenden Raumpunkten einfügen. Die gespeicherten
 // Knoten, Namen und Türen von Turm und Nebenräumen behalten ihre Nummern.
 const alt=m.ways.find(e=>e.a===a&&e.b===b)
 trennen(m,alt)
 let vor=a
 for(const [x,y] of [[-65,20],[-55,22.35],[-51,22.35],[-41,24.7],[-37,24.7],[b.x,b.y]]){
  const ziel=x===b.x?b:P('',x,a.z,y,3)
  const eben=vor.y===ziel.y
  const e=W(vor,ziel,alt.w,eben?'indoor':'stairs')
  if(eben){
   // Eine zweite runde Kappe am Kopf der Treppe liesse den Spieler
   // bergab fast einen halben Meter über den letzten Stufen schweben.
   e.talpodest=true
   const p={x:(vor.x+ziel.x)/2,y:vor.y,z:a.z,w:ziel.x-vor.x,d:alt.w,phase:3,mat:'concrete'}
   ;(m.podeste??=[]).push(p)
   m.decks.push([vor.x,ziel.x,a.z-alt.w/2,a.z+alt.w/2,p.y])
  }
  vor=ziel
 }
 const auslauf=m.ways.find(e=>e.a===b&&e.b===m.nodes.Talfenster)
 auslauf.kind='indoor'
 auslauf.talpodest=true
 const p={x:(b.x+auslauf.b.x)/2,y:b.y,z:b.z,w:auslauf.b.x-b.x,d:auslauf.w,phase:3,mat:'concrete'}
 m.podeste.push(p)
 m.decks.push([b.x,auslauf.b.x,b.z-auslauf.w/2,b.z+auslauf.w/2,p.y])
}
function treppen(m){
 for(const e of m.ways){
  if(e.kind!=='stairs'&&!e.talpodest||e.a.x>=30)continue
  const {a,b}=e
  if(a.code){
   // Der Zugang aus dem Mittelpodest mündet seitlich in den Felsgang.
   // Erst hinter der Klinke beginnt der Lauf zur Ostwand.
   if(a.code==='h')e.a={...a,x:a.x+2,z:b.z}
   // Getrennter Antritt nach Osten und Süden. So treffen im gemeinsamen
   // Eingang keine zwei ansteigenden Flächen diagonal aufeinander.
   if(a.code==='a'){
    const tür=b.door!=null
    e.w=tür?2.48:2.74
    e.a={...a,x:a.x+(tür?0:1.24),z:a.z+(tür?.55:0)}
    if(tür){
     const l=.72
     e.b={...b,z:b.z-l}
     const p={x:b.x,y:b.y,z:b.z-l/2,w:e.w,d:l,phase:a.phase,mat:'metal'}
     ;(m.podeste??=[]).push(p)
     m.decks.push([p.x-p.w/2,p.x+p.w/2,p.z-l/2,p.z+l/2,p.y])
     for(const s of [-1,1])block(m,'Podestwange',p.x+s*(p.w/2+.062),p.y-.32,p.z,.13,2.65,l,0x686c6a)
    }
   }
   // Der Zeichner benutzt unten die abgeschlossene Wange statt des
   // offenen Standardholms. Die Steigung bleibt beim normalen Bodentest.
   e.nurWeg=true
  }
  // Beide Quertüren münden direkt am Treppenfuss. Die Pfosten stehen
  // hinter der Durchgangslinie, Drahtfeld und Griff beginnen gemeinsam.
  const quer=a.name==='Mittelpodest'||a.name==='Unterer Lauf'
  const q=laengs(e),an=a.name==='Uferpfad'?q.w+1.68:quer?.85:a.code==='a'&&b.door!=null?.56:0,ab=b.name==='Gischt'?10.63:0
  if(q.L<=an+ab)continue
  e.holmanfang=an
  e.holmende=q.L-ab
  for(const s of [-1,1]){
   const v=s*q.w/2
   if(a.code)profil(m,q,'Treppenwange',v,0,q.L,-1.51,.15,.134,0x646760)
   profil(m,q,'Drahtfüllung',v,an,q.L-ab,.06,1.06,.042,0x4b5558,10)
  }
 }
}
export function talbau(m,b){
 portal(m)
 fenster(m)
 galerie(m)
 aufstieg(m,b)
 stollenausgang(m,b)
 treppen(m)
 pegelweg(m,b)
 const hof=laengs(m.ways.find(e=>e.a.name==='Unteres Portal'&&e.b.name==='Bauhof'))
 for(const s of [-1,1])profil(m,hof,'Bauhofbrüstung',s*hof.w/2,1.7,hof.L-2,-.16,.87,.33,0x857e6c,2)
 for(const e of m.ways)if(e.kind==='walk'&&[e.a.name,e.b.name].includes('Streckenposten')){
  const q=laengs(e)
  for(const s of [-1,1])profil(m,q,'Bergungsbrüstung',s*q.w/2,.2,q.L-.2,-.18,.93,.17,0x786e5d,2)
 }
}
