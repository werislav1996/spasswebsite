// Nur 07. Die begehbaren Achsen bleiben in m.ways. Bei eigenem Belag
// unterdrückt nurWeg den Standardzeichner, nicht untergrund oder wegdecken.
import {holm} from './swiss-schoellenen-profil.js'
import {wegAchse} from './swiss-roehren.js'

export const pass={x:42,z:-28,xx:146,zz:-50,y:58,w:12.6}
export const fall={x:90,y:7,z:-40}
export const gleis={x:416,y:65,z:-135}

export function schluchtbau(m){
 const N=m.nodes,weg=m.ways.find(e=>e.kind==='bridge'&&e.a===N.Felsbank)
 const {a,b,w}=weg,rand=w/2,ende=b.x-b.w/2
 const alt=m.steinbogen={x:a.x,xx:b.x,ende,z:a.z,y:a.y,w,breite:.4,hoehe:.84}
 // Eine Wegkappe hat Radius w/2. Der Westkopf erhält ein ebenes,
 // rechteckiges Auflager ab x=60, damit nichts über der Treppe schwebt.
 // Punkt, Graph, Steigung und der alte Kontrollpunkt 4 bleiben identisch.
 const lager={x:a.x+rand/2,y:a.y,z:a.z,w:rand,d:w,phase:a.phase,mat:'concrete'}
 ;(m.podeste??=[]).push(lager)
 m.decks.push([a.x,a.x+rand,a.z-rand,a.z+rand,a.y])
 weg.a={...a,x:a.x+rand}
 weg.nurWeg=true
 m.ways.find(e=>e.kind==='water').nurWeg=true
 // Das generische Wasser ist weder begehbar noch ein Trefferboden.
 // Ein gemeinsamer Datensatz für Krone, Gewölbe, Mauern und Schussdeckung.
 m.passmauern=[]
 function mauer(id,a,b,w,h,stein=true){
  const u={...a,y:a.y+h/2},v={...b,y:b.y+h/2}
  holm(m,id,u,v,w,h,'concrete')
  m.passmauern.push({a,b,w,h,stein})
 }
 for(const s of [-1,1]){
  const z=alt.z+s*(rand-alt.breite/2)
  const kopf=x=>({x,y:alt.y,z})
  mauer('Brückenbrüstung',kopf(a.x),kopf(ende),alt.breite,alt.hoehe)
  const ecke={x:ende,y:alt.y,z:alt.z+s*(b.d/2-.18)}
  mauer('Flügelmauer',kopf(ende),ecke,.36,.86)
  mauer('Widerlager',ecke,{...ecke,x:ende+9},.36,.86)
  mauer('Wange der Felsbank',kopf(a.x),{...kopf(a.x),z:alt.z+s*2},.4,.84)
 }
 for(const e of m.ways){
  const treppe=e.a.name==='Brüstung',strasse=['Gischt','Strassengalerie'].includes(e.a.name)&&e.kind==='road'
  if(!treppe&&!strasse)continue
  if(treppe)e.nurWeg=true
  const {a,x,y,z,L}=wegAchse(e)
  // Am Bergungssteg und am Uferpfad bleiben die ganzen Abzweige frei.
  const an=e.a.name==='Gischt'?8:0,ab=treppe?0:e.b.name==='Gischt'?8:6
  for(const s of [-1,1]){
   const v=s*(e.w/2-(treppe?0:.15))
   const p=t=>({x:a.x+(x*t+z*v)/L,y:a.y+t*y/L,z:a.z+(z*t-x*v)/L})
   if(treppe)holm(m,'Aufstieg zur Felsbank',{...p(0),y:a.y+.52},{...p(L-ab),y:p(L-ab).y+.52},.095,1.05)
   else mauer('Passstrasse',p(an),p(L-ab),.32,.75,false)
  }
 }
 // Die Pförtnerterrasse und der Strassenhof teilen sich einen Belag.
 // Die Absätze folgen dem Felsrand, ohne den alten schrägen Streifen
 // oder seine runden Wegkappen unter der Platte weiterzuführen.
 m.ortsplan=2
 m.vorhof=[]
 function feld(l,r,t,b){
  const q={x:(l+r)/2,z:(t+b)/2,y:65,w:r-l,d:b-t,phase:6,mat:'concrete'}
  m.vorhof.push(q)
  m.podeste.push(q)
  m.decks.push([l,r,t,b,q.y])
 }
 feld(358,398.5,-142,-117)
 feld(374,388,-117,-111.5)
 feld(388,398.5,-117,-106.5)
 feld(398.5,401,-124,-106.5)
 feld(401,412,-124,-113.5)
 for(const e of m.ways){
  if(e.a===N.Wendeplatz&&e.b===N.Festungstor||m.doors[e.a.door]?.to==='Pförtnerhaus'&&e.kind==='walk'){
   e.nurWeg=e.aufPlatte=true
  }
 }
 const kante=[[358.18,-122.16],[358.18,-117.18],[374.18,-117.18],[374.18,-111.68],
  [388.18,-111.68],[388.18,-106.68],[401,-106.68]]
 const ecke=([x,z])=>({x,y:65,z})
 for(let i=1;i<kante.length;i++)mauer('Pförtnerbrüstung',ecke(kante[i-1]),ecke(kante[i]),.36,.98)
 mauer('Hofbrüstung',ecke([409,-113.68]),ecke([411.82,-113.68]),.36,.98)
 mauer('Hofbrüstung',ecke([411.82,-113.68]),ecke([411.82,-124]),.36,.98)
 const bau=(id,x,y,z,w,h,d,farbe,stil=17)=>m.solids.push({kind:'sbau',bau:true,id,x,y,z,w,h,d,farbe,stil,mat:'concrete'})
 const {x,y,z}=N.Festungstor
 bau('Portalwand',x+12.4,y+5,z,.42,11,22,0x393f42)
 bau('Bergwand im Vorhof',x-3.75,y+4,z-10.96,7.5,8,.29,0x555a55)
 // Der sichtbare südliche Torflügel fasst die beiden Hauszugänge.
 bau('Torflügel',402,69,-119,4.92,8,10.52,0x676962,2)
 bau('Sturz zum Pförtnerhaus',x-3.75,y+6,z+10.96,7.5,4,.29,0x555a55)
 bau('Gewölbedecke',x+1,y+8.8,z,23,2.1,22,0x605f5a)
 for(const s of [-1,1]){
  bau('Torwange',x-9,y+4,z+9.9*s,3,8,2.2,0x817b72,2)
  bau('Bahngewände',x+9,y+4,z+10*s,5,8,2,0x4c5252)
 }
 // Der Stollen liegt zwischen Bauhof und Uferpfad. Nur die Wegabschnitte
 // bekommen Hall, die offenen Räume behalten ihr eigenes akustisches Profil.
 m.reussfall=fall;m.werksbahn=gleis
 const ausgang=m.daechergang.find(e=>e.b===N.Uferpfad)
 if(ausgang){
  const {a,b,dx,dz,d2}=ausgang,u=1-6/Math.sqrt(d2)
  Object.assign(ausgang,{b:{x:a.x+u*dx,y:a.y+u*(b.y-a.y),z:a.z+u*dz},dx:dx*u,dz:dz*u,d2:d2*u*u})
 }
}
