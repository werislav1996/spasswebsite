// Höhen über dem Dorfplatz. Der Plan legt Tragflächen und Anschlüsse fest.
// Schrägflächen bleiben Wege des gemeinsamen Steigungs- und Standmodells.
import {dorfPlan,oberalpDorf} from './swiss-oberalp-dorf.js'
import {oberalpAblagen} from './swiss-oberalp-funde.js'
import {oberalpFlug,oberalpGrat} from './swiss-oberalp-flug.js'
import {passhang,sonnrain} from './swiss-oberalp-berg.js'

const stahl=0x344858,holz=0x895633
const auto={x:407.25,z:12.3,y:136}
function platte(m,name,x1,x2,z1,z2,y,phase){
 m.podeste.push({name,x:(x1+x2)/2,z:(z1+z2)/2,y,w:x2-x1,d:z2-z1,phase,mat:'metal'})
}
// Der Ortsanker und die Halteposition bleiben in der Mitte. Der Renderer
// baut für jeden Raum einen Vollsockel, für Podeste nur die obere Platte.
function ausschnitt(m,r,l,u,t,f){
 const j=m.rooms.indexOf(r)
 m.rooms[j]={...r,x:(l+u)/2,z:(t+f)/2,w:u-l,d:f-t}
 m.decks[j]=[l,u,t,f,r.y]
}

function aufstieg(m,{P,W},bau,start,ende,innen){
 const seite=innen?-1:1,breite=4,laenge=4.18
 const ruhe=(Math.abs(ende.z-start.z)-4*laenge)/3
 const x=[start.x,start.x+1.65,start.x-.35,ende.x]
 const name=innen?'Treppenhaus':'Freitreppe'
 const teile=m.oberalpTreppen??=[]
 let a=start
 for(let i=0;i<4;i++){
  const z=a.z+seite*laenge,y=a.y+2
  const b=i===3?ende:P(name+' '+(i+1),x[i],z,y,4)
  const e=W(a,b,breite,'stairs')
  // Der Pfad liefert das Gefälle. Tritte, Wangen und Handlauf werden
  // gemeinsam mit den Stirnseiten der versetzten Podeste gezeichnet.
  e.nurWeg=true
  teile.push({a,b,breite,innen})
  if(innen){
   bau('Treppendach',a.x,a.y+4.93,(a.z+b.z)/2,4.45,.22,laenge+.09,null)
   m.schutz.push({x:a.x,y:a.y+2.4,z:(a.z+b.z)/2,w:4,h:4.8,d:laenge,klang:'office'})
  }
  for(const s of [-1,1]){
   const X=a.x+s*breite/2
   for(let j=0;j<8;j++){
    const u=(j+.5)/8
    bau(name+' Wange',X,a.y+2*u+.36,a.z+seite*laenge*u,.128,1.58,laenge/8+.006,null)
   }
  }
  if(i===3)break
  const t=z+seite*ruhe,links=Math.min(x[i],x[i+1])-breite/2,rechts=Math.max(x[i],x[i+1])+breite/2
  platte(m,b.name,links,rechts,Math.min(z,t),Math.max(z,t),y,4)
  if(innen){
   bau('Podestdach',(links+rechts)/2,y+3.93,(z+t)/2,rechts-links+.32,.22,ruhe+.08,null)
   m.schutz.push({x:(links+rechts)/2,y:y+2,z:(z+t)/2,w:rechts-links,h:4,d:ruhe,klang:'office'})
  }
  const c=P(name+' Wende '+(i+1),x[i+1],t,y,4)
  W(b,c,breite,'indoor')
  for(const X of [links,rechts])bau(name+' Geländer',X,y+.525,(z+t)/2,.13,1.05,ruhe+.08,stahl)
  for(const [X,Z] of [[x[i],z],[x[i+1],t]]){
   const l=X-breite/2,r=X+breite/2
   if(l>links)bau(name+' Ecke',(links+l)/2,y+.525,Z,l-links,1.05,.13,stahl)
   if(r<rechts)bau(name+' Ecke',(r+rechts)/2,y+.525,Z,rechts-r,1.05,.13,stahl)
  }
  a=c
 }
 // Der letzte Schritt führt auf eine waagrechte, auch quer begehbare Fläche.
 const z=ende.z+seite*2
 platte(m,ende.name,ende.x-2,ende.x+3,z-2,z+2,144,4)
 // Kein runder 4-m-Wegabschluss über dem Gefälle. Nur die waagrechte
 // Austrittsfläche reicht nach Osten, der Rückweg trifft die oberste Stufe.
 const steg=m.ways.find(e=>e.a===ende)
 steg.kind='indoor';steg.oberalp=true
 const grenze=innen?539.5:533,x0=ende.x+2
 const dz=(steg.b.z-ende.z)/(steg.b.x-ende.x)
 platte(m,ende.name,x0,ende.x+3,innen?ende.z:ende.z-4,innen?ende.z+4:ende.z,144,4)
 const n=Math.ceil((grenze-x0-1)/1.2)
 for(let j=0;j<n;j++){
  const w=(grenze-x0-1)/n,l=x0+1+j*w,t=ende.z+(l+w/2-ende.x)*dz
  platte(m,ende.name,l,l+w,t-4.2,t+4.2,144,4)
  for(const s of [-1,1])bau('Umgang',l+w/2,144.52,t+s*3.9,w+.02,1.08,.14,null)
 }
 bau(name+' Abschluss',ende.x+.5,144.54,z+seite*2,5,1.08,.14,stahl)
 bau(name+' Bord',ende.x-2,144.54,z,.14,1.08,4,stahl)
}

export function oberalpPlan(m,b){
 oberalpGrat(m)
 const {N,solid}=b
 dorfPlan(m,b)
 oberalpAblagen(m)
 const bau=(id,x,y,z,w,h,d,farbe,stil=6,mat='metal')=>
  solid('sbau',x,y,z,w,h,d,mat,{id,bau:true,farbe,stil,modell:farbe==null})
 // Ausnehmung im Perron und im Fels für Stirnfenster, Laufwerk und Boden.
 ausschnitt(m,N.Bergperron,404,410,-7,7)
 for(const s of [-1,1]){
  platte(m,'Bergperron',394,404,s<0?-7:2.02,s<0?-2.02:7,136,3)
  for(const x of [398.84,405.16])bau('Seilportal',x,139.328,s*3.46,.31,6.656,.293,null)
  bau('Perronstütze',405.7,138.7,s*4.96,.44,5.4,.43,null)
  bau('Perronpuffer',394.05,136.61,s*4.52,.18,1.22,4.97,stahl)
  solid('sglass',394.05,139.03,s*4.52,.12,3.62,4.97,'glass')
  bau('Sturz',394.05,141.22,s*4.52,.23,.78,5.04,holz,19,'wood')
 }
 // Die Anschlusswege sollen keine zusätzlichen Scheiben unter der Kabine zeichnen.
 for(const e of m.ways)if(e.a===N.Bergperron||e.b===N.Bergperron)e.nurWeg=true
 platte(m,'Bergperron',410,419.5,-7,7,136,3)
 platte(m,'Betriebsraum',398,406,-19.5,-7,136,3)
 platte(m,'Bergstation',404,419.5,7,16,136,3)
 platte(m,'Bergstation',419.5,450.5,9,16,136,3)
 platte(m,'Bergstation',450.5,465,9,16,136,3)
 for(const e of m.ways)if(e.kind==='piste')e.nurWeg=true
 for(const [x,z,w,d] of [[399,7,10,.12],[404,11.5,.12,9],[434.5,16,61,.14],[415,-7,9,.12],[394.1,-7,.2,.2]]){
  bau('Talgeländer',x,136.55,z,w,1.1,d,stahl)
 }
 bau('Dienstwagen',auto.x,auto.y+.8,auto.z,5.04,1.6,2.13,null)
 m.oberalpAuto=auto
 // Zwei breite Fensterfelder links und rechts des westlichen Hallentors.
 N.Bergstation.sides={W:[[-9,-1.8],[1.8,9]],E:[[-9,-1.8]]}
 // Oberlicht entlang der nördlichen Dachkante. Vom Nordfenster der
 // einfahrenden Kabine läuft die Blickachse knapp am Glasgang vorbei.
 solid('swall',450.5,137.35,-5.4,.15,2.7,7.2,'wood')
 solid('sglass',450.5,140.25,-5.4,.15,3.1,7.2,'glass')
 bau('Fenstersturz',450.5,141.9,-5.4,.18,.2,7.2,holz,19,'wood')
 for(const s of [-1,1]){
  const z=s*5.4
  bau('Fensterbank',419.5,136.39,z,.25,.78,7.2,holz,19,'wood')
  solid('sglass',419.5,139.02,z,.15,4.48,7.2,'glass')
  bau('Pfette',419.5,141.63,z,.25,.74,7.2,holz,19,'wood')
 }
 for(const s of [-1,1]){
  solid('sglass',459.75,138.14,3*s,18.5,4.28,.12,'glass')
  bau('Brückensockel',459.75,135.73,3*s,18.52,.46,.31,stahl)
 }
 // Bis x=450.5 verläuft die Achse noch in der Bahnhofshalle, danach
 // sichern die beiden vollhohen Glaswände den Steg. Ein zusätzlicher
 // Standardholm versperrte dort die Scheiben und den Weg zur Bergrettung.
 m.ways.find(e=>e.a===N.Bergstation&&e.b===N.Hoteleingang).holme=[]
 bau('Glasdach',459.75,140.32,0,18.5,.12,6.25,null)
 m.schutz.push({x:459.75,y:138,z:0,w:18.5,h:4.5,d:6,klang:'office'})
 aufstieg(m,b,bau,N.Aufgang,N.Dachabsatz,true)
 aufstieg(m,b,bau,N.Terrassentür,N.Terrassenstieg,false)
 // Offene Terrasse und der Durchlass zwischen den zwei vorhandenen Pfosten.
 for(const x of [479,480.83,482.66,484.23,486.77,488.15,489.98,491.81])
  bau('Schirmstütze',x,138.12,22.54,.1,4.18,.22,null)
 for(const [x,w] of [[480.75,5.5],[490.25,5.5]])bau('Terrassenrand',x,136.55,22.68,w,1.1,.13,holz,19,'wood')
 // 11,5 × 19 m Überdeckung der alten Raster. Eine Ostbucht, zwei
 // seitliche Reststreifen, ein Westfeld, keine überlagerten Deckplatten.
 ausschnitt(m,N.Helideck,539.5,569,-27.5,7.5)
 for(const [l,r] of [[-27.5,-19.5],[-.5,7.5]])platte(m,'Helideck',569,580.5,l,r,144,5)
 for(const [x,z,w,d] of [[559.95,-27.5,41,.14],[589,-10,.14,19],[580.5,-23.5,.14,8],
  [580.5,3.5,.14,8],[584.75,-19.5,8.5,.14],[584.75,-.5,8.5,.14],[569.5,7.5,22,.14]]){
  bau('Deckrand',x,144.54,z,w,1.08,d,stahl)
 }
 // Auf dem oberen Umgang steht genug Platz für ein seitliches Ausweichen zur Verfügung.
 platte(m,'Dachgarten',544.9,557,7.5,24.5,144,4)
 bau('Gartenrand',545,144.56,45.5,24,1.12,.14,stahl)
 bau('Gartenrand',557,144.56,26.5,.14,1.12,38,stahl)
 bau('Windmast',580,147.1,5,.19,6.2,.19,stahl)
 bau('Gepäckwagen',543,144.6,-24.7,2.7,1.2,1.41,null)
}
export function oberalpBild(k,m,c,bewegt,stadt){
 oberalpDorf(k,m,c,bewegt,stadt)
 passhang(k,m,bewegt)
 sonnrain(k,m,bewegt)
 oberalpFlug(k,m,c)
}
