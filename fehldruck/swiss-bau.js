// Bauliche Anschlüsse und Schutzräume sind Kartendaten. Antriebe und
// Freigaben bleiben in der laufenden Partie, auch beim Zurückgehen.
import {festungsbau} from './swiss-reduit-wege.js'
import {hallenBau} from './swiss-reduit-halle.js'
import {sortierBau} from './swiss-kloten-sortierung.js'
import {terminalBau} from './swiss-kloten-terminal.js'
import {werftwiesen} from './swiss-werft-06.js'
const ausstattung={
 Geräteausgabe:'werkbankW43 kofferE75 spindW77 telefonN72',Motorenprüfung:'motorW27 werkbankN74 reifenS25',
 Schleusengang:'bankN72 schildS17 telefonN28',Reifendienst:'reifenW29 reifenW39 werkbankE33 motorE70',
 Backhof:'veloW30 brotS56 kisteE68',Gewölbe:'uhrN72 regalS25',Kleinmarkt:'kioskS28 blumenN21 brotN75',
 Tauwerk:'kabelW24 stangeE64 werkbankW77',Messkanzel:'telefonE48 sandN74',
 Filterkammer:'rohrW30 rohrW64 steuerN73',Rückkühler:'turbinenS57 werkbankN24',Rohrschacht:'rohrS38 steuerE21',
 Schichtausgabe:'tresenS45 regalN55 wagenW25',Spülküche:'maschineS35 kuecheW66 wagenE25',
 Wäscheausgabe:'schrankN27 waescheS56 stangeN77',Posthalt:'bankS58 telefonN32',Skikeller:'skistandW25 skistandE73 werkbankN55',
 'Rolltor West':'fassN70 telefonS29',Läuferbrunnen:'bankS70 blumenN30'
}
const atmosphaere={
 2:{Abflughalle:['atrium','S',7.2],Bandaufsicht:['office','S'],Sortierband:['rotary','N'],Fluggastbrücke:['atrium','S'],Frachthangar:['rotary','W',9]},
 3:{Gastraum:['office','N'],Café:['office','N'],Servicehalle:['rotary','E',6.2]},
 4:{Wohnküche:['office','E'],Wintergarten:['office','S'],Regie:['office','S'],Wohnzimmer:['office','W']},
 5:{Arkaden:['atrium','S',5.5],Bäckergasse:['office','N',4.1],'Alte Markthalle':['atrium','S',7.5]},
 6:{Flughalle:['rotary','E',12.6],Flugstand:['office','S'],Werkbank:['rotary','E'],Tauwerk:['rotary','E']},
 7:{Strassengalerie:['tube','S',10.2],Fensternische:['stairs','N'],Messkanzel:['street','N'],'Obere Galerie':['tube','W',8]},
 8:{Fahrzeughalle:['tube',null,6.4],Druckschleuse:['tube'],Maschinensaal:['rotary'],Regie:['office','W'],Schichtausgabe:['office','S'],Schlaftrakt:['office'],Kantine:['atrium','E']},
 9:{Gasthaus:['office','W'],Garderobe:['office','W'],Hotelbar:['office','S'],Bergstation:['atrium','S']},
 10:{Fernstation:['office','S'],Westhangar:['rotary','W',10.4],Werkbucht:['rotary','S',7.4],Ruheraum:['office','N']},
 11:{Prüfstand:['rotary','N'],Personalgang:['office','S'],Montage:['rotary','S'],Kulissenbau:['rotary','S',4.5]},
 12:{Lauben:['atrium','S',6],Passage:['tube','E',5],Bühne:['atrium','S'],Setzerei:['rotary','S'],Bildtechnik:['office','N'],Publikumsfoyer:['atrium','E',6]}
}
export function dachraum(m,p){
 const dach=m.daechergang?.find(({a,b,dx,dz,d2,rad})=>{
  const u=((p.x-a.x)*dx+(p.z-a.z)*dz)/d2
  return u>=0&&u<=1&&Math.hypot(p.x-a.x-u*dx,p.z-a.z-u*dz)<rad&&Math.abs(p.y-a.y-(b.y-a.y)*u)<1.7
 })
 return dach||m.schutz?.find(r=>Math.abs(p.x-r.x)<=r.w/2&&Math.abs(p.z-r.z)<=r.d/2&&Math.abs(p.y+.6-r.y)<=r.h/2)
}
export function anschluesse(m){
 m.schutz??=[]
 const raum=atmosphaere[m.n]||{}
 for(const r of m.rooms){
  if(ausstattung[r.name]&&!r.inventar)r.inventar=ausstattung[r.name]
  const stil=raum[r.name]
  if(!stil)continue
  const [klang,fenster,weite]=stil
  r.klang=klang;r.window=fenster;r.portal=weite
  if(!fenster)r.sealed=true
 }
 const ort=m.nodes
 if(m.n===4)for(const [x,h,w] of [[3,11.84,5.14],[21.5,15.81,4.83]])
  m.schutz.push({x,y:h/2,z:-5.36,w,d:10.72,h,klang:'stairs'})
 if(m.n===8)for(const r of m.rooms)if(r.inside&&!r.window)r.sealed=true
 if(m.n===12)m.start.yaw=1.13
 if(m.n===11)m.start.yaw=1.19
 if(m.n===10)m.start.yaw=Math.atan2(86,-74)
 if(m.n===9)m.schutz.push({x:-152.4,y:1.52,z:55.2,w:6.2,d:4.5,h:3.4,klang:'street'})
 if(m.n===7)m.start.yaw=1.1
 if(m.n===6)ort.Flughalle.mat='metal'
 if(m.n===5)m.start.yaw=2.03
 if(m.n===2)m.start.yaw=1.76
}
// Die baulichen Teile erhalten dieselbe Begrenzung für Schüsse und Bewegung.
// Zargen, Griffe und Kanten werden vom Zeichner auf diese Flächen gesetzt.
export function einbauten(m){
 m.wiesen=[]
 const wiese=(name,l,u,t,f,phase,farbe)=>{
  m.wiesen.push({name,l,u,t,f,x:(l+u)/2,y:0,z:(t+f)/2,w:u-l,d:f-t,phase,farbe,belag:'wet'})
 }
 const B=(id,x,y,z,w,h,d,farbe,stil=0,mat='concrete')=>{
  const b={kind:mat==='glass'?'sglass':'sbau',id,x,y,z,w,h,d,mat,farbe,stil,bau:true}
  m.solids.push(b);return b
 }
 const fenster=(id,x,y,z,w,d)=>{
  B(id,x,y+.46,z,w,.92,d,0x477174,6)
  B(id,x,y+1.56,z,w,1.28,d,0x96cad1,8,'glass')
  B(id,x,y+2.39,z,w,.38,d,0x365856,6)
 }
 const dach=(name,x,y,z,w,d,farbe,klang='street')=>{
  B(name,x,y,z,w,.19,d,farbe,6,'metal')
  m.schutz.push({x,y:y-1.5,z,w,d,h:3.45,klang})
 }
 m.daechergang=[]
 for(const {a,b,w,kind} of m.ways){
  if(kind!=='tunnel'&&!(m.n===8&&['stairs','walk'].includes(kind)))continue
  const dx=b.x-a.x,dz=b.z-a.z,d2=dx*dx+dz*dz
  if(d2>(kind==='stairs'?121:36))m.daechergang.push({a,b,dx,dz,d2,rad:w/2,klang:'tube'})
 }
 switch(m.n){
 case 2:
  for(const j of [-1,1]){
   // Bretter hängen über Kopfhöhe, auch über beiden oberen Podesten.
   B('Abflugtafel',-113+j*13.9,14.02,-62+j*10.4,11.65,2.9,.184,0x283034,6,'metal').modell=true
   B('Galerie',-113,9.46,-62+14.91*j,53,.28,6.8,0x30373b,6,'metal')
   for(let x=-139;x<-86;x+=4.6)if(Math.abs(x+120)>1.8)B('Träger',x,7.69,-62+13*j,.31,3.38,.31,0x6a7884,6,'metal')
   for(const x of [-120,-106]){
    B('Treppenpodest',x,9.47,-62+9.83*j,2.88,.27,3.5,0x576269,7,'metal')
   }
   for(const [x,w] of [[-130.55,17.9],[-113,10.8],[-95.45,17.9]]){
    B('Galerieglas',x,10.08,-62+11.55*j,w,.93,.068,0x9ebed4,8,'glass')
    B('Handleiste',x,10.57,-62+11.55*j,w,.076,.12,0x54575b,6,'metal')
   }
  }
  dach('Zollschleuse',206,4.07,344,8.5,32,0x3a474f,'tube')
  for(const j of [-1,1])B('Schleusenwand',206+j*4.19,2.01,344,.29,4.12,32,0x59616a,17)
  B('Kassenautomat',-252.8,12.97,-91,.92,1.94,.68,0x26405c,6,'metal')
  B('Schrankenmotor',-252.4,12.58,-103,.6,1.16,.65,0xd59a2a,6,'metal')
  for(const z of [-112,-80])B('Deckbrüstung',-254,12.47,z,15,.94,.33,0x929092,17)
  fenster('Liftkern',-248,12,-91.7,.16,5)
  dach('Liftdach',-247.3,14.65,-91.7,3,5.4,0x283c53)
  terminalBau(m)
  sortierBau(m)
  break
 case 3:
  // Grünflächen im Werkareal. Die Umfahrung nördlich des Hofs
  // bleibt jenseits des Geländers und bekommt keine neue Zufahrt.
  wiese('Reifenannahme',2803,2823,33,78,4,0x4b6144)
  wiese('Servicewiese',2857,2913.5,25,78,4,0x50664a)
  wiese('Montagewiese',2942.5,2984,9.5,70,5,0x4b6144)
  // Von der Warenannahme um die Prüf- und Waschbahn bis zum Tor.
  // Die ersten Bäume am Hang stehen südlich der Einfassung ab z=104.
  wiese('Westwiese',2752.5,2774,25,98,4,0x4b6144)
  wiese('Südrain',2752.5,2904,98,103,4,0x50664a)
  wiese('Südrain',2904,2949,98,103,5,0x50664a)
  wiese('Laderain',2949,2984,70,103,5,0x4b6144)
  wiese('Laderain',2984,2999.8,66,103,5,0x4b6144)
  m.rails.push([2942.5,9.5,2984,9.5,0])
  m.wiesenrand=[
   [2752.5,25,2752.5,103,0],[2752.5,103,2999.8,103,0],
   [2999.8,103,2999.8,27.4,0],[2999.8,27.4,3013,27.4,0],
   [2761.5,8,2774,8,0],[2774,8,2774,4,0],[2774,4,2815.5,4,0]]
  B('Werkgrubenrand',2785.42,.14,83,.31,.28,5.2,0xd59732,11)
  B('Werkgrubenrand',2788.58,.14,83,.31,.28,5.2,0xd59732,11)
  break
 case 4:
  m.ortsplan=2 // Waffenkiste in der Doppelgarage
  // Begehbares Verbundglas zwischen Galerie und Wohnzimmer. Die beiden
  // benachbarten Massivdecken enden am selben Rahmen wie die Strahlprüfung.
  {
   const [x0,x1,z0,z1]=[2.42,7.51,5.22,8.78]
   const teilen=(l,r,b,f)=>[[l,x0,b,f],[x1,r,b,f],[x0,x1,b,z0],[x0,x1,z1,f]]
   const i=m.decks.findIndex(([l,r,b,f,y])=>y===8&&l<x0&&r>x1&&b<z0&&f>z1)
   const j=m.solids.findIndex(b=>b.kind==='sroof'&&b.x===4&&b.z===8.5&&Math.abs(b.y-7.905)<.001)
   if(i<0||j<0)throw Error('Decke der Galerie fehlt')
   const o=m.solids[j]
   m.decks.splice(i,1,...teilen(...m.decks[i]).map(q=>[...q,8]))
   m.solids.splice(j,1,...teilen(o.x-o.w/2,o.x+o.w/2,o.z-o.d/2,o.z+o.d/2).map(([l,r,b,f])=>
    ({...o,x:(l+r)/2,z:(b+f)/2,w:r-l,d:f-b})))
   const x=(x0+x1)/2,z=(z0+z1)/2
   B('Galerieboden',x,7.895,z,x1-x0,.21,z1-z0,0xa6d6d7,8,'glass').boden=true
   for(let u=0;u<=4;u++)B('Stegprofil',x0+u*(x1-x0)/4,7.885,z,.058,.232,z1-z0,0x434041,6,'metal')
   for(const Z of [z0,z1])B('Stegprofil',x,7.885,Z,x1-x0,.232,.066,0x434041,6,'metal')
  }
  B('Brieföffnung',-51.9,4.84,-44.78,.48,1.68,.47,0x70564a,19,'wood')
  m.villenausbau()
  break
 case 5:
  B('Landstrom',-232.9,.65,-122,.75,1.3,.56,0x365467,6,'metal')
  break
 case 6:{
  werftwiesen(m,B,wiese)
  m.nodes.Flughalle.klang='atrium'
  for(const name of ['Stegaufgang','Hallensteg','Abstieg','Kranstand','Boot auf Böcken'])m.nodes[name].klang='rotary'
  // Wartungsnische, auf der linken Seite der Hallenausfahrt bleibt die freie Sichtachse.
  dach('Wartungsbucht',-107,3.26,1,11.5,11,0x446476,'rotary')
  B('Werkbucht',-107,1.61,6.3,11.35,3.22,.16,0x497683,6,'metal')
  B('Stütze',-101.48,1.61,-4.25,.29,3.22,.29,0xb37339,11,'metal')
  for(const z of [-4.25,6.28])B('Buchtträger',-112.47,1.61,z,.23,3.22,.23,0x38515e,6,'metal')
  B('Windsack',-32,3.33,5,.14,6.66,.14,0x89979c,6,'metal').modell=true

  // Eine Hülle pro Geländerabschnitt im Bewegungsindex. Nur bei einem
  // Strahltreffer werden wie bei offenem Mobiliar die Holme einzeln geprüft.
  const gitter=(x,y,z,w,d,hoehen,dicke)=>{
   const unten=hoehen[0]-dicke/2,oben=hoehen.at(-1)+dicke/2
   const b=B('Treppengeländer',x,y+(unten+oben)/2,z,w,oben-unten,d,0x354149,6,'metal')
   b.modell=true
   b.innen=hoehen.map(h=>({kind:b.kind,mat:b.mat,x,y:y+h,z,w,h:dicke,d,
    left:x-w/2,right:x+w/2,back:z-d/2,front:z+d/2,low:y+h-dicke/2,high:y+h+dicke/2}))
  }
  // Die beiden geraden Aufgänge benutzen das gemeinsame Treppenprofil.
  // Lichte Höhe unter der Empore 2,87 m. Die Bodenabfrage kennt schon
  // beide Decks, der massive Plattenrand stoppt Sprünge aus dem Erdgeschoss.
  const r=m.nodes.Hallensteg,z=r.z+r.d/2
  const wand=m.solids.find(b=>b.kind==='swall'&&b.x===r.x&&b.z===z&&b.w===r.w&&b.h===r.y)
  if(!wand)throw Error('Hallensteg ohne Abschlusswand')
  m.solids.splice(m.solids.indexOf(wand),1)
  B('Stegplatte',r.x,r.y-.115,r.z,r.w,.23,r.d,0x526772,6,'metal').modell=true
  for(const x of [2911.21,2923,2935,2946.79]){
   B('Stahlstütze',x,1.435,z-.2,.33,2.87,.33,0x355261,6,'metal')
   B('Fussplatte',x,.09,z-.2,.55,.18,.55,0x354149,6,'metal')
  }
  // Dieselben Endpunkte wie empore(). Die Standardrampe zeichnet die
  // Tritte und stellt die schrägen Holme für Bewegung und Schüsse bereit.
  for(const e of m.ways)if(e.kind==='stairs'&&e.a.x>2900){
   const {a,b,w}=e,x=a.y?a.x:b.x
   e.nurWeg=true
   m.ramps.push([a.x,b.x,-w/2,w/2,'x',a.y,b.y])
   for(const s of [-1,1])m.rails.push([x,s*w/2,x,s*r.d/2,r.y])
   // Bei einem schrägen Sprung bergab reicht der Normholm nicht über die
   // Flugkurve. Schutzgitter über der Wange, ausserhalb der Laufbreite.
   for(const s of [-1,1])for(let j=0;j<20;j++){
    const t=(j+.5)/20
    gitter(a.x+t*(b.x-a.x),a.y+t*(b.y-a.y),s*w/2,(b.x-a.x)/20,.09,[1.39,1.82,2.28],.23)
   }
   for(let i=1;i<32;i++){
    const h=i*r.y/32-.04,t=(i+.5)/32,boden=a.y?b.x:a.x
    B('Treppenwange',boden+(x-boden)*t,h/2,0,Math.abs(b.x-a.x)/32,h,w-.18,0x385260,6,'metal')
   }
  }
  // Die Hauptspur macht ihren Knick bei x=2880. Widerlager, Randwege und
  // die darüberliegende Rohrbrücke stehen erst am geraden Teil der Zufahrt.
  dach('Werksunterführung',2904,5.29,84,35,16.6,0x4b5d67,'tube')
  for(const s of [-1,1]){
   B('Widerlager',2904,2.6,84+8*s,35,5.2,.55,0x829399,17)
   B('Portalrahmen',2830,2.75,6.1*s,.72,5.5,.72,0x385964,6,'metal')
   B('Ausfahrt',3039+s*4.6,2.8,69.85,.69,5.6,.69,0x394d51,6,'metal')
   for(const z of [20,35])B('Slipkran',2819+9*s,6.5,z,.32,13,.36,0x354149,6,'metal').modell=true
  }
  B('Aussentor',2830,5.64,0,.8,.56,13,0x304852,6,'metal')
  B('Schranke zur Talstrasse',3039,1.08,69.85,8.72,.17,.11,0xe3ddcf,6,'metal')
  B('Trockengestell',2911.6,1.02,30,2.9,2.04,.53,0x305860,6,'metal').modell=true
  B('Zuschnitt',3018.2,.44,31.7,4.8,.88,1.95,0xa68863,19,'wood').modell=true
  B('Laderampe',3052,.57,93,3.3,1.14,4,0x6c7474,17)
  B('Pritsche',3057.1,.77,93,6.8,1.54,2.5,0x714036,6,'metal').modell=true
  B('Fracht',3059,2.02,93,2.6,.96,2.13,0x935742,6,'wood').modell=true
  B('Führerhaus',3061.65,1.57,93,2.3,3.14,2.5,0x714036,6,'metal').modell=true
  break
 }
 case 7:
  B('Pannenwagen',-259,2.04,-21,6.58,2.08,2.4,0x6c4036,6,'metal').modell='laster'
  B('Schutzkiste',-261.3,1.27,-22.73,1.14,.54,.58,0xa44730,6,'metal')
  break
 case 8:
  festungsbau(m,B)
  hallenBau(m,B)
  fenster('Prüfloge',-281,10,-136.35,4.6,.14)
  dach('Logendach',-281,12.67,-134.83,4.83,3.31,0x355449,'office')
  for(const z of [-149.45,-134.2]){
   B('Schleusentor',-283,12.59,z,1.82,5.18,5.45,0x636b62,17)
  }
  B('Schleusensturz',-283,14.43,-141.8,1.83,1.58,9.82,0x545c54,17)
  break
 case 9:
  dach('Skiverleih',-152.4,3.25,55.2,6.2,4.5,0x764931)
  for(const x of [-155.18,-149.62])B('Pfette',x,1.6,53.22,.2,3.2,.2,0x754f30,19,'wood')
  break
 case 10:
  B('Wehrhaus',-209.5,1.47,-94,3.74,2.94,3.64,0x465644,6,'metal')
  dach('Schutzdach',-209.52,3.08,-94,4.4,4.3,0x35413c)
  for(const z of [-120.6,-113.6,-109.4])B('Waldrand',-208,2.7,z,.61,6.3,.63,0x5e4b37,19,'wood')
  break
 case 11:
  fenster('Werkloge',-113.5,0,57.35,4.02,.13)
  fenster('Werkloge',-115.48,0,55.74,.13,3.11)
  B('Rückwand',-113.49,1.24,54.21,4.04,2.48,.13,0x793e32,2)
  dach('Werkloge',-113.52,2.69,55.9,4.72,4.07,0x343a3f,'office')
  break
 case 12:
  for(const x of [-260,-255,-250,-245])B('Ufermauer',x,.38,149.5-.045*(x+254)**2,4.98,.76,.45,0x898c78,17)
  break
 }
 // Dieselben Abschnitte identifizieren beim Laden genau die neuen Holme.
 if(m.wiesenrand){
  m.ortsplan=2
  m.rails.push(...m.wiesenrand)
 }
}
