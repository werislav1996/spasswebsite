// X/Z-Mittelachsen für Dienstplan, Asphalt und Einfahrten auf derselben Karte.
// Südlich der zweiten Ausfahrt bleibt das ganze Pistenband 208–240 m frei.
export const platzkurse={
 trupp1:[[-175,167],[-95,167],[-62,125],[-57,89]],
 trupp2:[[-130,190],[-90,190],[-11,147],[-11,91]],
 schuetze1:[[-154,176],[-109,176],[-77,144]],
 laster1:[[-182,155],[-117,155],[-102,114]],
 streife1:[[-190,183],[-143,183],[-47,144]],
 panzer1:[[77,-123],[77,-76],[133,-60],[180,-56],[180,28]],
 panzer2:[[122,-123],[122,-84],[189,-68],[189,102]],
 trupp3:[[154,-110],[154,-81],[140,-66],[140,-29]],
 streife2:[[197,-120],[197,-35],[212,36]],
 schuetze2:[[99,-110],[99,-63],[55,-40]],
 trupp4:[[205,196],[205,181],[167,159],[143,138]],
 laster2:[[238,196],[238,163],[190,150]]
}
export const heliPlaetze=[[60,-58],[40,-84]]
export const talplaetze=[[294,-174],[268,-186]]

// x, z, Breite quer zur Fahrt, Tiefe, Sturzhöhe, Ausfahrt, Kennung.
// Die beiden Hallen P1/P2 haben durchgehende rückwärtige Zufahrten.
export const buchten=[
 ['trupp1',-175,167,9.2,20,5.3,'E','F1'],
 ['laster1',-182,155,11.2,22,5.6,'E','T1'],
 ['schuetze1',-154,176,7.5,18,4.7,'E','W1'],
 ['trupp2',-130,191,10.1,19,5.1,'E','F2'],
 ['panzer1',77,-123,18,31,6.8,'S','P1'],
 ['panzer2',122,-123,18,31,6.8,'S','P2'],
 ['schuetze2',99,-110,15,22,5.4,'S','W2'],
 ['trupp3',154,-110,15,24,5.9,'S','F3'],
 ['streife2',197,-120,12,22,4.5,'S','N7'],
 ['trupp4',205,196,14,14,5.2,'N','F4'],
 ['laster2',238,196,15,16,5.6,'N','T2']
].map(([id,x,z,w,d,h,aus,code])=>({id,x,z,w,d,h,aus,code}))
const schieber=buchten.map(({id,x,z,w,d,h,aus})=>({
 id,x:x+(aus==='E'?d/2:0),z:z+(aus==='E'?0:aus==='N'?-d/2:d/2),
 h,w:aus==='E'?.16:w-.52,d:aus==='E'?w-.52:.16
}))
// S17 und S18 sind die vorhandenen Unterstände des Geleits.
schieber.push({id:'escort',x:34,z:60,h:4.18,w:.15,d:11.5},{id:'R3',x:99,z:185,h:4.18,w:.15,d:11.5})
// Sekundärausgang zur Piste. Die Haupttore behalten ihre bisherigen Indizes.
schieber.push({id:'Frachtost',x:148,z:81,h:3.86,w:.16,d:5.6})
export const tore=schieber
export function torhub(s,b){
 if(b.id==='Frachtost')return frachtHub54(s)
 const v=s.sw.konvoi?.find(q=>q.id==='swiss10/'+b.id)
 if(!v||s.sw.dienstVersion!==3)return 1
 if(v.start==null)return 0
 const t=Math.min(1,Math.max(0,(s.t-v.start)/(v.weiter?1.22:1.88)))
 return t*t*(3-2*t)
}
// Die Bodencrew öffnet die nördliche Durchreiche erst bei stillgelegtem
// P2. Der gedeckte Längsgang und die ganze Hofgasse bleiben frei.
function frachtHub54(s){
 const v=s.sw.konvoi?.find(v=>v.id==='swiss10/panzer2')
 if(!v||s.sw.dienstVersion!==3||v.escaped)return 1
 if(v.hp&&!v.defekt)return 0
 const u=v.hit==null?1:Math.min(1,Math.max(0,(s.t-v.hit)/1.65))
 return u*u*(3-2*u)
}
export const frachtFrei54=s=>frachtHub54(s)>.55
export function rolltore(s){
 const boxes=[]
 if(s.sw.dienstVersion!==3)return boxes
 for(const b of schieber){
  const u=torhub(s,b)
  if(u>=1)continue
  const {x,z,w,d}=b,h=b.h*(1-u),low=b.h-h
  boxes.push({kind:'rolltor',mat:'metal',tor:b.id,x,y:low+h/2,z,w,h,d,
   left:x-w/2,right:x+w/2,back:z-d/2,front:z+d/2,low,high:b.h})
 }
 return boxes
}

export function flugfeldBau(m,solid){
 const kasten=(id,x,y,z,w,h,d,farbe,stil=6)=>solid('sbau',x,y,z,w,h,d,'metal',{id,bau:true,farbe,stil})
 for(const {id,x,z,w,d,h,aus,code} of buchten){
  const ost=aus==='E',a=aus==='N'?-1:1
  const B=(u,v,t,W,H,D,farbe)=>kasten('Halle '+code,x+(ost?t:u),v,z+(ost?u:t*a),ost?D:W,H,ost?W:D,farbe)
  B(0,h+1.33,0,w+.6,.36,d+.6,0x50616a)
  for(const i of [-1,1])B(i*(w/2-.13),(h+1.15)/2,0,.26,h+1.15,d,0x53636b)
  B(0,h+.57,d/2,w,1.14,.23,0x334454)
  const durchfahrt=id.startsWith('panzer')||id==='trupp3'
  B(0,durchfahrt?h+.57:(h+1.15)/2,-d/2,w,durchfahrt?1.14:h+1.15,.26,0x495763)
 }
 for(const [x,z] of gepaeck){
  kasten('Gepäckwagen',x,.61,z,2.85,1.15,1.62,0x536872)
 }
}
export const gepaeck=[[-129,144],[-124,144],[134,-98],[183,-94],[188,-94],[217,191]]

// Die Büroanschlüsse behalten ihre alten Indizes. Erst dahinter werden
// die Achsen des Fuhrparks als begehbare, zusammenhängende Wege ergänzt.
export function feldwege(m,P,L){
 const anker={Frachtwest:[-58,110],Servicezufahrt:[-13,129],Wartungshof:[-93,152],Versorgungshof:[-111,131],
  Nordtor:[140,-55],Frachtost:[140,-27],Südwache:[183,152],Betriebshof:[225,178],
  Frachtheli:heliPlaetze[0],Ersatzheli:heliPlaetze[1]}
 const neu=m.ways.length
 for(const [name,[x,z]] of Object.entries(anker))P(name,x,z,0,x<0?4:5)
 for(const [i,[x,z]] of talplaetze.entries())P('H0'+(i+2),x,z,0,5)
 P('Talzufahrt',230,-142,0,5)
 const ende={trupp1:'Frachtwest',trupp2:'Süddeckung',schuetze1:'Wartungshof',laster1:'Tankhof',streife1:'Frachtwest',
  panzer1:'Hofgasse',panzer2:'Hallengasse',trupp3:'Frachtost',streife2:'panzer1 4',schuetze2:'Frachtheli',
  trupp4:'Hallengasse',laster2:'Südwache'}
 for(const [id,achse] of Object.entries(platzkurse)){
  const punkte=achse.map(([x,z],i)=>P(id+' '+i,x,z,0,x<0?4:5))
  L([...punkte,ende[id]],11,'road')
 }
 for(const k of ['Hofbus|Frachtwest|Wartungshof|Versorgungshof|Tankhof','Frachtwest|Servicezufahrt|trupp2 2',
  'streife2 0|Talzufahrt|H03|H02',
  'Frachtheli|Ersatzheli|panzer1 1','Nordtor|Frachtost|Hofgasse','Ersatzheli|Nordtor|panzer1 3',
  'Hallengasse|Südwache|Betriebshof|laster2 1'])L(k,7,'road')
 for(const e of m.ways.slice(neu))e.nurWeg=true
 // Die Bestandsindizes bleiben bis zum letzten Feldweg erhalten. An den
 // gekappten Wegen entstehen keine runden Standflächen im Treppenlauf.
 const N=m.nodes
 const alt=m.ways.filter(e=>e.a===N.Wehrsteg||e.b===N.Wehrsteg)
 for(const e of alt){
  m.ways.splice(m.ways.indexOf(e),1)
  for(const [a,b] of [[e.a,e.b],[e.b,e.a]])m.links[a.i]=m.links[a.i].filter(([i])=>i!==b.i)
 }
 N.Wehrsteg.y=1.08
 for(const [name,z,y] of [['Wehr Nord',-64,0],['Steg Nord',-60.1,1.08],['Steg Süd',-53.9,1.08],['Wehr Süd',-50,0]])P(name,-206,z,y,1)
 L('Waldrand|Wehr Nord',5,'indoor')
 L('Wehr Nord|Steg Nord',5,'stairs')
 L('Steg Nord|Wehrsteg|Steg Süd',5,'indoor')
 L('Steg Süd|Wehr Süd',5,'stairs')
 L('Wehr Süd|Entwässerung',5,'indoor')
 // Strassen- und Patrouillenlinien liegen auf exakt geteilten Ortsplatten.
 // Nur die freien Zufahrten ausserhalb dieses Verbunds zeichnen selbst.
 for(const e of m.ways){
  if(e.a.y||e.b.y||e.kind==='air'||e.kind==='tunnel'||e.nurWeg)continue
  if(['Flugfeldbus','Abstellfläche','Begleitgarage','Talstrasse','Luftbild Süd','Ausweichspur','Südkehre','Talabfahrt'].includes(e.a.name)||
   e.b===N['Luftbild Süd']||e.b===N.Waldrand)continue
  e.nurWeg=true
 }
}
