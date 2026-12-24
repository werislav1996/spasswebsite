// Der K-Kern ist in Thun unverschoben (x/z 0/0). Die beiden Fusswege
// teilen erst auf Werkhöhe wieder einen Boden. Alle Masse in Metern.
import {felsen} from './swiss-kulisse-fels.js'
const eisen=0x37464c,stahl=0x74878b,rost=0x8c4532,beton=0x817e71,gelb=0xe0a438,
 holz=0x986337,licht=0xffd596,kalt=0xd2e9eb,petrol=0x1e4b50,R=Math.PI/2
const kranX=[18.45,56.55],kranZ=[33.45,48.3],bahn=[54.6,63.9]
const geländer=[
 // Uferweg, Zaun am historischen Gleis, Rückseite des Kais.
 [-135.9,52,-135.9,67.9,0],[-135.9,67.9,-113.1,67.9,0],[-113.1,67.9,-113.1,65,0],
 [-48.2,65,-32,65,0],[-32,65,-32,52,0],
 [-32,52,-39.8,52,0],[-46.2,52,-102.6,52,0],
 // Oberes Vorfeld. Die Rückläufe schliessen am Treppengeländer an.
 [-50.4,-10.5,-47,-10.5,6],[-39,-10.5,0,-10.5,6],[-50.4,-10.5,-50.4,20.8,6],
 [-53.54,20.75,-50.4,20.75,6],[-50.4,27.25,-50.4,28,6],
 [0,-10.5,0,2.5,6],[-50.4,28,-46.2,28,6],[-39.8,28,0,28,6],
 [-46.2,42,-46.2,38,3],[-39.8,42,-39.8,38,3],
 [68.6,39,74.2,39,6.18],[74.2,39,74.2,43.6,6.18]
]
export function uferplan(m,{P,W,L,solid}){
 P('Uferweg',-123,60,0,1,26,16)
 P('Uferseite',-43,60,0,1)
 P('Eingang',-43,7.5,6,1)
 P('Portierloge',-43,-14,6,1,8,7,true).entry=1.84
 W('Portierloge','Eingang',3.4,'indoor')
 P('Kohlenkai',-84,63,0,1)
 P('Spindreihe',-43,24,6,1)
 const platte=(name,l,r,t,b,y,phase=1)=>(m.podeste??=[]).push({
  name,x:(l+r)/2,y,z:(t+b)/2,w:r-l,d:b-t,phase,mat:'concrete'
 })
 platte('Kohlenkai',-110,-32,52,65,0)
 platte('Velounterstand',-130,-105,46,52,0)
 platte('Seepodest',-46.2,-39.8,38,42,3)
 // Das schräge Ende der 7,2 m breiten Rampe reicht 1,54 m weiter nach
 // Osten als ihr Mittelpunkt. Erst dahinter beginnt die waagrechte Platte.
 platte('Eingang',-50.4,0,-10.5,28,6)
 platte('Prüfbühne',68.6,74.2,39,43.6,6.18,2)
 // Flache Graphkanten auf der gemeinsamen Platte brauchen keinen weiteren
 // Laufstreifen. Die beiden Steigungen verwenden den normalen Wegquerschnitt.
 const fuss=(name,x,z,y)=>P(name,x,z,y,1)
 fuss('Kaitreppe',-43,52,0)
 fuss('Seepodest',-43,42,3)
 fuss('Werkstiege',-43,38,3)
 fuss('Werkabsatz',-43,28,6)
 // Vom südlichen Wachposten führt der Rundgang direkt um das Zaunende.
 // Ohne diesen Anschluss wendet er über Martins Startpunkt zum Velounterstand.
 fuss('Kaieinfahrt',-111,63,0)
 L('Uferweg|Kaieinfahrt|Kohlenkai|Uferseite|Kaitreppe',6,'indoor')
 W('Kaitreppe','Seepodest',6.4,'stairs').nurWeg=true
 W('Seepodest','Werkstiege',6.4,'indoor')
 W('Werkstiege','Werkabsatz',6.4,'stairs').nurWeg=true
 m.ramps.push([-46.2,-39.8,42,52,'z',3,0],[-46.2,-39.8,28,38,'z',6,3])
 m.rails.push(...geländer)
 L('Werkabsatz|Spindreihe|Eingang|Personaltor',6,'indoor')
 // Der alte direkte Weg durchquerte die verglaste Werkloge am Ufer.
 fuss('Velounterstand',-119,50,0)
 fuss('Rampenfuss',-101,47.22,0)
 fuss('Lieferzugang',-52,24,6)
 W('Uferweg','Velounterstand',5,'indoor')
 W('Velounterstand','Rampenfuss',5.8,'walk')
 W('Rampenfuss','Lieferzugang',7.2,'walk')
 L('Lieferzugang|Spindreihe|Kleiderausgabe',6,'indoor')
 const körper=(id,x,y,z,w,h,d,farbe,stil=6,mat='metal')=>
  solid('sbau',x,y,z,w,h,d,mat,{id,bau:true,modell:farbe==null,farbe,stil})
 // Der Zweimeterzaun in swiss-ortsbau.montage ist bereits gezeichnet.
 körper('Kaizaun',-80.65,1.04,65,65,2.08,.12)
 for(const x of kranX)for(const z of kranZ)
  körper('Kranstütze',x,9.65,z,.36,7.3,.38,eisen)
 körper('Sitzbank',-132,.41,60,.72,.82,2.8,undefined,0,'wood')
 körper('Veloständer',-120,1.04,47.25,7.12,2.08,1.64)
 körper('Baumsockel',-132.95,.28,54.26,5.6,.56,2.83,beton,17,'concrete')
 körper('Baumstamm',-133.2,2.82,54.26,.54,4.6,.54,undefined,0,'wood')
 for(const z of bahn){
  körper('Kranbock',-35.4,4.5,z,1.48,9,1.48,eisen)
  for(const x of [-71.26,-53.9])körper('Kranstütze',x,4.5,z,.48,9,.49,eisen)
 }
 for(const x of [-49,-37])körper('Torpfosten',x,8.61,20,.56,5.22,.58,eisen)
 for(const z of [8.75,24])körper('Torsturz',0,13.07,z,.18,4.86,4.06,petrol)
 körper('Kailampe',-104,2.44,65,.155,4.91,.155,eisen)
 körper('Schirmständer',-39.52,6.57,-11.13,.47,1.14,.47)
}

export function uferbild(k,m,c,bewegt){
 const {box:B,cyl:C,wire:W}=k
 // Wasserfläche und Kaimauer schliessen auf Höhe des Uferwegs an.
 B(-319,-.37,45,366,.28,710,0x18384f,20)
 // Die Uferkante unterhalb der Kaimauer bleibt vom Fussweg getrennt.
 for(const x of [-126,-119,-109,-83,-79,-67]){
  const z=x< -111?68.64:65.51
  k.ell(x,-.273,z,3.97,.44,1.48,0x635c4c,17)
  for(let j=0;j<9;j++){
   const u=x+j*.21-.91,h=.34+.55*Math.abs(Math.sin(x+j*1.61))
   W(u,-.15,z,u+.08,h,z+.17*Math.sin(j),.036,j%3?0x807742:0xa79658)
   W(u,-.05,z,u-.14,.59*h,z+.21,.053,0x646e45)
  }
 }
 B(-68,-.37,244,136,.28,360,0x18384f,20)
 // Die rückwärtige Werkplatte schliesst am Wasser bis zur Böschung an.
 // Mauerkrone, Entwässerung und die Spundwand sind auch vom Boot sichtbar.
 B(-.24,2.47,186,.48,6.18,248,0x685f53,17)
 B(-.43,5.52,186,.87,.28,248,beton,17)
 for(let j=0;j<31;j++){
  const z=66+8*j
  B(-.58,2.34,z,.27,6.05,.39,eisen,6)
  if(j%3===0){
   C(-.67,1.36,z+2,.59,.65,.59,stahl,6,0,0,R)
   C(-1.01,1.36,z+2,.44,.02,.44,0x172936,6,0,0,R)
  }
 }
 for(let i=0;i<4;i++)B(-.4,2.4,51+i*3.1,.85,6.13,3.1,0x726552,17)
 B(-135.95,-.68,6,.45,1.36,124,beton,17)
 B(-123,-.69,67.9,26,1.36,.43,beton,17)
 B(-71,-.69,64.92,78,1.36,.43,beton,17)
 B(-25.2,2.7,8.75,50.36,6.16,38.46,0x77534a,2)
 B(-43,1.27,40,6.36,3.05,4,beton,17)
 // Seitliche Betonwangen folgen der Stufenneigung. Eine auslaufende
 // Böschung füllt den Zwickel bis zur geneigten Zufahrt.
 for(const [z,h] of [[47,1.5],[33,4.5]])for(const x of [-46.09,-39.91])
  B(x,h-.23,z,.37,.44,10.43,beton,17,Math.atan(.3))
 B(-19.9,1.19,40.3,39.76,3.17,27.54,0x5e6947,23,.241)
 B(-19.9,1.09,32,39.8,4.13,8.46,0x77534a,2)
 B(-71.5,-.51,48,56,.91,7.95,0x656340,23)
 // Bewuchs und eiserne Verankerungen auf dem Werkdamm, ausserhalb
 // der ebenen, vollständig begehbaren Flächen an Fuss und Krone.
 for(const x of [-31,-27,-23,-14,-10,-7,-5]){
  const z=36+4*Math.sin(x*3.42)
  k.ell(x,2.63+(40.3-z)*.246,z,3.75,1.68,3.34,x%2?0x46573e:0x384f3a,23)
 }
 for(const z of [48,43,38,33,28])B(-.24,2.42,z,.54,6.21,.66,0x635e4d,17)
 for(let j=0;j<14;j++){
  const x=-98+3.7*j,h=.11*(x+101),z=51.25-(x+101)*.474
  B(x,h*.5-.86,(52+z)/2,3.81,1,Math.hypot(52-z,h)+.09,0x626a46,23,Math.atan2(h,52-z))
 }
 for(const [a,h] of [[52,0],[38,3]])for(let i=0;i<10;i++){
  const y=h+.3*i
  B(-43,y/2-.17,a-i-.5,6.36,y+.22,1.01,beton,17)
 }
 const {Rampenfuss:a,Lieferzugang:b}=m.nodes,dx=b.x-a.x,dz=b.z-a.z,L=Math.hypot(dx,dz)
 const punkt=(u,v,h)=>[a.x+dx*u+dz*v/L,6*u+h,a.z+dz*u-dx*v/L]
 C(b.x,2.88,b.z,7.17,5.93,7.17,beton,17)
 for(const s of [-1,1]){
  const v=s*3.57
  for(const h of [.09,.56,1.08])W(...punkt(0,v,h),...punkt(1,v,h),h<.1?.17:.078,h>1?gelb:eisen,'beam')
  for(let j=0;j<=24;j++)W(...punkt(j/24,v,0),...punkt(j/24,v,1.09),.09,eisen,'beam')
  B(...punkt(.5,v,-3.33),.19,6.56,Math.hypot(L,6),beton,17,-Math.atan2(6,L),Math.atan2(dx,dz))
 }
 for(const s of [-1,1])for(let j=0;j<18;j++){
  const u=(j+.5)/18
  B(...punkt(u,s*1.09,.004),.28,.012,L/18-.15,0x676868,4,-Math.atan2(6,L),Math.atan2(dx,dz))
 }
 kai(k,bewegt)
 tor(k,bewegt)
 montage(k,m)
}

function kai(k,bewegt){
 const {box:B,cyl:C,wire:W,halo:H,flat:F,sign:S}=k
 // Dieselbe Bergkante ist vom Steg und vom oberen Absatz sichtbar.
 for(const [x,z,w,h,d] of [[-359,-105,173,69,225],[-343,60,190,62,218],
  [-315,180,190,60,214],[-219,268,215,97,189],[-94,323,196,54,118],[41,361,215,57,134]])
  felsen(k,x,-17,z,w,h,d)
 // Ein öffentlicher Kiesstreifen, die Bank schaut nach Westen aufs Wasser.
 B(-134.31,.003,61.75,3.1,.008,11.65,0xa79374,17)
 for(const j of [-1,1]){
  B(-132,.21,60+j*1.06,.6,.44,.15,eisen)
  B(-131.69,.55,60+j*1.06,.082,.79,.1,eisen)
 }
 for(const j of [-1,0,1])B(-132+.21*j,.475,60,.192,.096,2.8,holz,19)
 for(const y of [.72,.92])B(-131.71,y,60,.087,.161,2.8,holz,19)
 C(-133.2,2.76,54.26,.53,4.54,.53,0x5e4332,19)
 for(const [x,z,h] of [[-132,54,5.1],[-134.8,53.5,4.9],[-133.6,55,6.1]]){
  W(-133.2,2.7,54.26,x,h,z,.23,0x674735)
  k.ell(x,h,z,4.9,4.7,4.6,0x354f3d,23)
 }
 for(let i=0;i<7;i++){
  const x=-128.1+i*5.14
  C(x,1.85,43.5,.36,4.4,.36,holz)
  k.ell(x,4.1,43.5,4.55,5+i%3,4.5,i%2?0x4a5939:0x385641,23)
 }
 // Die offene Velohalle steht neben der kleinen Loge aus swiss-bau.
 for(const x of [-124,-116])for(const z of [46.1,48.33])B(x,1.34,z,.107,2.68,.12,eisen)
 B(-120,2.66,47.21,8.64,.177,3.3,stahl,6,.045)
 B(-120,2.41,48.42,8.47,.47,.141,petrol,6)
 S('VELO   ·   UMKLEIDE   →',-120,2.41,48.513,6.48,.38,0,kalt,petrol)
 B(-115.72,.63,55.79,.085,.92,3.15,petrol,6)
 S('←    UMKLEIDE',-115.775,.836,55.79,2.99,.357,-R,kalt,petrol)
 S('KAI  ·  MONTAGE    →',-115.775,.406,55.79,2.99,.34,-R,licht,petrol)
 B(-120,2.53,47.6,6.87,.059,.13,kalt,12)
 F(-120,.019,48.26,8.34,4.35,0xbeecef,13)
 B(-120,.12,47.41,7.06,.19,1.54,stahl,7)
 for(const [x,f] of [[-122.5,0x923d31],[-120.95,petrol],[-117.5,0xd9aa35]]){
  for(const z of [46.83,47.99]){
   H(x,.57,z,.85,.85,.76,eisen,0,0,R)
   W(x,.57,z,x,1.14,47.29,.048,f)
   W(x,.57,z,x,.56,47.43,.046,f)
  }
  W(x,1.09,47.18,x,1.02,47.87,.056,f)
  W(x,.56,47.99,x,1.27,47.89,.037,eisen)
  W(x-.26,1.27,47.89,x+.26,1.27,47.89,.041,stahl)
  B(x,1.2,47.14,.18,.092,.31,eisen)
 }
 for(const z of [60.38,61.88]){
  B(-76,.006,z,62,.015,.12,stahl,6)
  B(-76,.004,z+.1,62,.012,.061,eisen)
 }
 for(const x of [-107,-45])B(x,.037,61.13,.21,.079,2.1,rost,6)
 B(-104,4.95,65.53,.13,.11,1.23,eisen)
 C(-104,4.79,66,.74,.23,.74,eisen)
 C(-104,4.65,66,.58,.087,.58,licht,12)
 F(-104,.02,63.4,4.21,4.9,licht,13)
 for(let i=0;i<17;i++)F(-104+.17*Math.sin(i*2.1),-.22,66.2+i*.39,
  .33+Math.abs(Math.cos(1.3*i))*.79,.18+i%3*.034,i%4?0xc39a5e:licht,12)
 // Das Boot liegt an den bestehenden Zaunfeldern. Nur der Rumpf wiegt sich,
 // die Festmacher bleiben an den Pollern und enden im Dollbord.
 for(const j of [-1,1]){
  const x=-94+5.72*j
  C(x,.32,64.64,.27,.64,.27,eisen)
  C(x,.65,64.64,.47,.16,.47,stahl)
  W(x,.51,64.64,-94+4.16*j,.52,66.42,.047,holz)
 }
 const boot=k.begin(-94,0,67.8)
 B(-94,.09,67.8,8.85,.88,3.02,0x253f4c,6)
 B(-94,.51,67.8,8.91,.136,3.09,0xc69853,19)
 B(-94,.56,67.8,8.13,.13,2.48,0x4f5b59,6)
 for(const z of [66.29,69.31])B(-94,.28,z,8.81,.13,.06,rost)
 B(-95.78,1.18,67.82,2.87,1.17,2.46,0xb9ae92)
 B(-95.78,1.57,67.82,2.93,.53,2.52,0x293e47,6)
 B(-95.78,1.91,67.82,3.13,.15,2.73,petrol,6)
 for(const x of [-97.18,-95.78,-94.38])B(x,1.55,67.82,.096,.59,2.58,stahl)
 C(-96,2.46,67.75,.068,1.09,.068,stahl)
 for(const x of [-97,-94,-91])H(x,.48,66.22,.63,.61,1.32,0x222729)
 k.end()
 const spiegel=k.begin(-94,-.215,70.48)
 for(let i=0;i<6;i++)F(-94-.17*i,-.215,69.51+i*.35,8.23-i*.63,.24,0x112637,4)
 k.end()
 bewegt.push((s,o)=>{
  const a=o.motion?0:Math.sin(s.t*1.07)
  boot.position.y=a*.038
  boot.rotation.x=.013*a
  spiegel.position.z=70.48-.086*a
 })
 H(-116.8,1.07,67.83,.86,.86,1.4,0xf45e2e)
 for(const d of [-1,1]){
  B(-116.8+d*.38,1.07,67.83,.138,.132,.143,kalt)
  B(-116.8,1.07+d*.38,67.83,.13,.139,.143,kalt)
 }
}

function tor(k,bewegt){
 const {box:B,cyl:C,wire:W,sign:S,flat:F}=k
 // An der alten Kranbahn steht noch die letzte Laufkatze. Sie bewegt
 // sich über dem Kai, ausserhalb der Schräge und des Treppenantritts.
 for(const z of bahn){
  B(-53.43,9.07,z,38.3,.61,.38,rost,6)
  B(-53.43,9.42,z,38.3,.151,.72,stahl,6)
  for(const x of [-72.3,-34.6])B(x,9.83,z,.42,.72,.66,gelb,11)
  for(const x of [-71.26,-53.9]){
   for(const d of [-1,1])W(x,6.3,z,x+d*2.64,8.85,z,.23,eisen,'beam')
  }
 }
 for(const x of [-71.26,-53.9,-35.4]){
  B(x,8.66,59.25,.44,.46,9.57,eisen,6)
  for(const d of [-1,1])W(x,6.86,59.25+d*4.65,x,8.66,59.25+d*2.73,.19,eisen,'beam')
 }
 const katze=k.begin(-62,9.5,59.25)
 B(-62,9.84,59.25,.82,.72,10.18,gelb,6)
 B(-62,9.3,59.25,1.61,.82,1.83,eisen,6)
 for(const d of [-1,1]){
  C(-62,9.62,59.25+4.65*d,.44,.46,.44,eisen,6,R)
  W(-62,9,59.25+d*.59,-62,6.83,59.25+d*.16,.048,eisen)
 }
 B(-62,6.69,59.25,.46,.46,.58,gelb,11)
 k.halo(-62,6.32,59.25,.53,.55,1.17,eisen)
 k.end()
 bewegt.push((s,o)=>{katze.position.x=-62+(o.motion?0:5.1*Math.sin(.31*s.t))})
 // Ein einzelner Schlot neben der alten Front. Die dünnen Stahlreifen
 // und die dunkle Mündung bleiben auch von der Messstrecke erkennbar.
 B(9,7.14,53,6.17,3.4,6.21,rost,2)
 C(9,28.6,53,4.83,40.2,4.83,rost,2)
 for(const y of [10,18,26,34,42,47.6,48.4])C(9,y,53,4.96,.23,4.96,eisen,6)
 C(9,48.74,53,5.2,.29,5.2,beton,17)
 C(9,48.91,53,4.47,.13,4.47,0x212833)
 // Backsteinsockel, verglaste hohe Felder und eingefasste Tore der
 // Stahlhalle. Der Sturz beginnt erst über der normalen Durchfahrt.
 for(const [a,b] of [[2.5,6.75],[10.75,22],[26,33]]){
  B(-.102,6.61,(a+b)/2,.114,1.22,b-a,rost,2)
  B(-.149,7.24,(a+b)/2,.206,.14,b-a,stahl,6)
 }
 for(const [x,z,w] of [[0,4.66,3.2],[0,12.98,3.36],[0,16.49,3.16],[0,19.84,3.21],
  [0,27.87,2.93],[0,31.03,2.86],[3,35.2,3.47],[3,39.14,3.46],[3,42.96,3.34]]){
  B(x-.123,11.83,z,.16,5.22,w,eisen,6)
  B(x-.218,11.83,z,.051,4.91,w-.25,0x374f5e,6)
  B(x-.249,13.36,z,.023,1.32,w-.24,z===16.49||z===42.96?licht:0x6b919f,12)
  for(const j of [-1,1])B(x-.28,11.83,z+j*w*.161,.072,5.14,.069,stahl)
  for(const y of [10.98,12.68,14.05])B(x-.28,y,z,.072,.078,w,stahl)
  B(x-.23,9.14,z,.54,.23,w+.12,beton,17)
 }
 B(-.2,15.42,17.75,.66,.32,30.82,eisen,6)
 // Dieselben Sprossen an der vom Vorplatz sichtbaren Giebelseite.
 for(const z of [13.96,17.01,19.68]){
  B(-57.31,9.31,z,.21,5.83,2.39,eisen,6)
  B(-57.17,9.31,z,.098,5.42,2.04,z===17.01?licht:0x34485a,12)
  B(-57.09,9.31,z,.06,5.52,.11,stahl)
  for(const y of [8.06,9.45,10.97])B(-57.08,y,z,.08,.097,2.17,stahl)
 }
 for(const z of [8.75,24]){
  const warm=z<10,farbe=warm?licht:kalt
  for(const j of [-1,1]){
   B(-.11,8.31,z+j*2.16,.18,4.62,.26,petrol,6)
   B(-.22,6.73,z+j*2.16,.094,1.46,.27,gelb,11)
  }
  B(-.28,10.63,z,.66,.3,5.16,eisen)
  B(-.33,10.46,z,.38,.076,4.08,farbe,12)
  B(-.31,11.53,z,.24,1.32,6.71,eisen,6)
  S(warm?'MONTAGE   ·   17':'KLEIDERAUSGABE',-.45,11.53,z,6.46,1.06,-R,farbe,petrol)
  for(let i=0;i<7;i++)B(-.129,12.58+i*.36,z,.127,.042,3.95,stahl)
  F(-1.87,6.012,z,5.3,4.2,farbe,13)
  for(let i=0;i<5;i++)B(-.65-i*.26,6.018,z+.17*Math.sin(i),.083,.016,2.44-.39*i,farbe,13)
  for(const j of [-1,1]){
   for(let i=0;i<13;i++)B(-3-i*2.66,6.015,z+2.23*j,2.06,.021,.106,0xd6bc78,4)
   B(-6,6.023,z+.49*j,1.82,.019,.21,0xd3c69f,4,0,j*.57)
  }
  B(-6.81,6.022,z,3.09,.018,.29,0xd3c69f,4)
 }
 for(const z of [1.6,16.7,26.86]){
  B(-14.21,6.011,z,26.92,.014,.42,eisen,7)
  for(let i=0;i<14;i++)B(-1.17-2*i,6.02,z,.045,.01,.44,stahl)
 }
 // Die Abfahrt des Bildwagens ist nur im Atlas erzählt. Das offene Tor
 // und die beiden noch nassen Reifenspuren lassen die Fahrtrichtung erkennen.
 B(-43,11.36,20,12.61,.69,.61,eisen,6)
 for(const x of [-49,-37]){
  B(x,6.66,20,.67,1.31,.72,gelb,11)
 }
 S('WERK   /   MONTAGE   →',-43,11.34,20.34,8.31,.57,0,licht,petrol)
 for(const x of [-44.08,-41.92])for(let i=0;i<13;i++)
  B(x,6.009,24-i*1.51,.28,.016,1.29,0x505654,4)
 for(const x of [-45.55,-40.45])B(x,8.51,-10.36,.24,5,.32,rost,2)
 B(-43,9.53,-10.15,4.55,.16,1.09,eisen)
 C(-43,9.23,-9.98,.63,.22,.63,licht,12)
 S('PORTIER',-43,8.81,-10.39,2.54,.41,0,kalt,petrol)
 F(-43,6.021,-9.14,4.6,4.4,licht,13)
 B(-46.88,7.72,-15.21,.074,1.18,1.61,holz,19)
 for(let i=0;i<5;i++)for(const y of [7.55,8]){
  const z=-15.77+.28*i
  k.halo(-46.814,y,z,.129,.13,.24,gelb,6,0,R)
  B(-46.81,y-.126,z,.051,.18,.034,stahl)
 }
 C(-39.52,6.26,-11.13,.47,.52,.47,petrol,6)
 k.shaft(-39.52,6.69,-11.13,.39,1.04,.39,0x283036,6,Math.PI)
 k.halo(-39.52,7.25,-11.13,.17,.22,.27,holz)
 F(-39.67,6.023,-11.36,1.08,.85,0x576c73,13)
}

function montage(k,m){
 const {box:B,cyl:C,wire:W,sign:S}=k
 // Das leuchtende Portal ist aus dem Personalgang und von der Kranbahn
 // aus sichtbar. Die Schiebetore stehen seitlich hinter der Laibung.
 for(const s of [-1,1]){
  B(72+s*.19,12.95,24,.24,.96,14.32,petrol,6)
  S(s===1?'MONTAGE  17':'PRÜFSPUR  /  AUSFAHRT',72+s*.334,12.95,24,9.43,.78,s*R,licht,petrol)
  B(72+s*.51,12.33,24,.32,.16,13.59,licht,12)
  B(71.81,9.38,24+s*7.39,.21,6.76,.47,gelb,11)
  for(let j=0;j<4;j++)B(71.66,6.44+j*.69,24+s*7.39,.093,.21,.47,eisen,6)
  for(let x=39;x<71;x+=4.8)B(x,6.032,24+s*4.08,3.44,.018,.14,gelb,11)
 }
 // Die Kranbahn über der Montage endet auf den vier realen Stahlstützen.
 for(const x of kranX){
  B(x,13.39,40.88,.45,.57,15.39,gelb,6)
  B(x,13.71,40.88,.178,.074,15.32,stahl,6)
  for(const d of [-1,1])B(x+d*.24,13.42,40.88,.019,.045,15.27,0x6d5341,6)
  for(let j=0;j<7;j++)B(x+.236,13.27,34.16+j*2.22,.013,.21+.13*Math.sin(j),.064,rost)
  for(const z of kranZ){
   B(x,6.29,z,.57,.58,.59,beton,17)
   B(x,12.93,z,.58,.43,.63,rost,6)
   W(x,11.31,z,x,13.15,z+(z<40?1.84:-1.84),.19,eisen,'beam')
   for(const y of [7.26,9.48,12.96])for(const d of [-1,1])
    C(x+d*.186,y,z,.085,.084,.085,stahl,6,0,0,R)
  }
 }
 B(37.5,13.83,37.95,39.12,.62,.52,gelb,6)
 B(46,13.22,37.95,1.84,.76,1.23,eisen,6)
 for(const i of [-1,1]){
  W(46+i*.53,12.89,37.95,46+i*.14,10.32,37.95,.056,eisen)
  W(46,10.11,37.95,46+i*1.76,8.27,37.95,.066,gelb)
  B(46+i*1.75,7.96,37.95,.24,.58,1.86,rost,6)
  B(46,8.11,37.95+i*.88,4.8,.19,.17,stahl,6)
 }
 B(46,10.24,37.95,.56,.46,.45,gelb,11)
 for(const x of [44.13,45.31,46.49,47.67])C(x,8.08,37.95,.56,1.72,.56,eisen,6,R)
 // Nach der letzten markierten Querung folgt der Abdeckrost der Prüfspur.
 B(61.31,6.061,28.7,15.71,.092,2.43,eisen,7)
 for(let i=0;i<19;i++)B(53.56+i*.858,6.112,28.7,.035,.011,2.37,stahl)
 B(53.31,6.116,28.7,.21,.029,2.47,gelb,11)
 for(const x of [68.69,74.1])B(x,6.188,41.3,.1,.021,4.6,gelb,11)
 B(71.4,6.088,43.59,5.6,.178,.115,eisen,6)
 S('PRÜFSTAND',71.36,8.32,44.881,3.7,.53,Math.PI,kalt,petrol)
 for(const b of m.props){
  if(b.type==='reifen'&&b.room==='Reifentreppe'){
   for(const d of [-1,1])B(b.x,6.64,b.z+d*.48,1.04,1.31,.06,stahl,6)
   B(b.x+.46,6.78,b.z,.075,.074,.96,gelb,6)
  }
  if(b.type==='spind'&&b.room==='Umkleide'&&b.z<16&&b.x>11){
   B(b.x,7.38,b.z+.31,.49,.78,.13,petrol)
   B(b.x,7.32,b.z+.38,.46,.074,.04,gelb,11)
   for(const d of [-1,1])B(b.x+d*.32,7.46,b.z+.32,.14,.64,.127,petrol,0,0,0,d*.16)
  }
 }
 for(const x of [22,32,43]){
  B(x,9.23,14.84,6.41,.16,.28,stahl)
  B(x,9.11,14.81,6.06,.08,.19,kalt,12)
 }
}
