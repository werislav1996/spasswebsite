// Werkhof West. Norden ist -Z, alle Bauteile in Metern. Dieselben Quader
// verwenden die Zeicheninstanzen, die Laufwege, die Sicht- und Flugstrahlen.
export const aggregat={x:0,y:1.1,z:8}
export const stationen={
 schrank:{x:-7.22,y:1.32,z:4,text:'Waffenschrank'},
 pult:{x:6.95,y:1.17,z:4,text:'Leitstand'},
 reparatur:{...aggregat,text:'Aggregat reparieren'}
}
export const punkt=([x,z,y=0])=>({x,y,z})
// An den Ausfahrten zählt die Lichtschranke, sonst die Innenkante der Mauer.
export const randX=75,randZ=65,kanalZ=randZ+8
export const ausserhalbHof=(x,z)=>Math.abs(x)>randX||Math.abs(z)>randZ
export const tore={
 Nord:[[16,-75],[12,-75],[20,-75]],
 West:[[-82,-9],[-82,-6],[-82,-3]],
 Ost:[[82,5],[82,8],[82,11]],
 Süd:[[-66,75],[-62,75],[-70,75]]
}
const sperrlinien=[
 {x:0,z:-randZ,w:20,quer:true,a:1},
 {x:-48,z:randZ,w:16,quer:true,a:-1}
]
for(const a of [-1,1]){
 sperrlinien.push({x:a*randX,z:-15.75,w:8.5,quer:false,a:-a},
  {x:a*randX,z:18.75,w:10.5,quer:false,a:-a})
}
export const routen={
 Nord:[ [[-4,-67],[-4,-40],[-4,-25],[-4,-10],[0,0],[0,4]],
        [[-4,-67],[12,-48],[12,-24],[14.8,-7],[13,6],[6,7]] ],
 West:[ [[-79,-16],[-46,-16],[-14,-16],[-13,6],[-6,7]],
        [[-79,18],[-48,18],[-12,18],[-12,7],[-6,7]] ],
 Ost:[ [[79,-16],[43,-16],[14,-16],[15,-7],[13,7],[6,7]],
       [[79,20],[44,20],[12,18],[12,7],[6,7]] ],
 Süd:[ [[-46,68],[-45,42],[-45,19],[-12,18],[-12,7],[-6,7]],
       [[-46,68],[-41,40],[-8,40],[-10,24],[-11,7],[-6,7]] ]
}
export const plaetze=[[-2,8],[2,8],[0,6.5],[-1.5,9.5],[1.5,9.5]].map(punkt)
const solids=[],decks=[[20,36,-10,-5,4]],ramps=[
 [31,34,-5,4,'z',4,0,24],[20,23,-5,4,'z',4,0,24]
],rails=[[20,-10,20,-5,4],[20,-10,24,-10,4],[23,-5,31,-5,4],[34,-5,36,-5,4],[36,-10,36,-5,4]]
function teil(art,x,z,w,d,h,boden=0,mat='concrete'){
 const b={kind:'hof',art,x,z,w,d,h,y:boden+h/2,mat}
 solids.push(b);return b
}
const wand=(x,z,w,d,h=4,b=0)=>teil('wand',x,z,w,d,h,b)
const dach=(art,x,z,w,d,h)=>teil(art,x,z,w,d,.26,h,'metal')
// Geschützte Kurven mit einer Blickblende hinter jeder Einfahrt.
for(const a of [-1,1]){
 const x=a*75.4
 wand(x,1,.42,25,5.4);wand(x,-42.7,.42,45.4,4.3);wand(x,44.7,.42,41.4,3.1)
 wand(a*84.4,0,.46,50,5);wand(a*79.9,-24,9,.46,4);wand(a*79.9,24,9,.46,4)
 wand(a*42.7,-65.4,65.4,.42,4.6)
 dach('zufahrt',a*79.9,1,9.3,25.6,5.4)
}
dach('zufahrt',16,-74,21,14.4,6)
wand(26,-74,.45,14,6)
wand(14.5,-67.5,23,.55,6);wand(5,-81,43,.5,5);wand(-10.5,-72,.5,14,4)
wand(-65.7,65.4,19.4,.45,6);wand(17.7,65.4,115.4,.48,1.35)
wand(-57.5,81,36,.45,5);wand(-75.4,73,.45,16,6);wand(-40,73,.45,16,5)
dach('zufahrt',-65.7,73,19.4,16,6)
wand(86,66,20,.5,7);dach('zufahrt',86,kanalZ,20,14,7)
// Nordwestlicher Verlad und östliche Reserve. Die Doppelfahrspur bleibt frei.
for(const [x,z,w,d,h] of [
 [-58,-51,12,3,3],[-44,-51,12,3,3],[-29,-51,12,3,5.8],
 [-62,-41,3,12,3],[-51,-41,3,12,5.8],[-41,-41,3,12,3],[-25,-41,12,3,3],
 [-57,-27,12,3,3],[-35,-58,12,3,3],
 [29,-45,3,12,3],[37,-50,12,3,3],[55,-50,12,3,3],
 [40,-34,3,12,5.8],[51,-28,12,3,3],[61,-40,3,12,3],
 [53,35,12,3,3],[62,45,3,12,3],[39,50,12,3,3],[-66,52,12,3,3]
])teil('fracht',x,z,w,d,h,0,'metal')
for(const [x,z] of [[-62,23],[-51,1],[-35,48],[-6,52],[19,56],[63,25],[52,-23],[13,-35],[-15,-48],[48,-57]]){
 teil('sperre',x,z,5,1.2,1.22)
}
for(const [x,z] of [[-58,8],[-66,-6],[47,10],[58,2],[7,51],[53,53],[-18,55],[34,-39],[-54,-57]])
 teil('bus',x,z,2.4,5.7,2.6,0,'metal')
// Südwestliche Spedition mit zwei Zufahrten. Der Wartungsweg verläuft
// hinter der Stützwand unter dem Verlad zwischen Spedition und Waschplatz.
wand(-67,34,.4,18,5);wand(-58,25,18,.4,5)
for(const x of [-64,-52])wand(x,43,6,.4,5)
for(const z of [27,41])wand(-49,z,.4,4,5)
dach('spedition',-58,34,18.5,18.5,5)
teil('lieferwagen',-60,30,5.6,2.3,2.55,0,'metal')
teil('werkbank',-65,42,3,1,1.1,0,'metal')
teil('palette',-55,37,3,2,1.45,0,'wood')
for(const z of [37.7,42.3])wand(-22,z,28,.4,3)
dach('kanal',-22,40,28.4,5.2,3)
for(const x of [-31,-18])teil('palette',x,38.7,3,1.4,1,0,'wood')
for(const x of [-14,12,38])teil('container',x,60,2.6,1.5,1.39,0,'metal')
for(const x of [-9.6,9.6])teil('tor',x,-33,.75,.75,4.8)
teil('tor',6,-33,6.6,.28,3.1);teil('insel',4,-28,3.6,4.6,2.75)
teil('pfosten',1.65,-28,.43,.48,1.23)
for(const [x,z] of [[-13,26],[9,-12],[-26,15],[25,14]])teil('container',x,z,2.6,1.5,1.39,0,'metal')
for(const [x,z] of [[-17.9,-21],[18.1,-19],[-17.8,24],[20,26]])teil('mast',x,z,.48,.48,7.25,0,'metal')
teil('sperre',-16,-24,5.5,1,1.28);teil('sperre',12,-8,3.6,.9,1.23)
// Drei Türen mit eigenen Stürzen. Der Tresen lässt an beiden Enden Platz.
wand(0,13,16,.35)
for(const a of [-1,1]){
 wand(8*a,3.15,.35,4.3);wand(8*a,10.85,.35,4.3)
 wand(8*a,7,.35,3.4,1.24,2.76)
 wand(5*a,1,6,.3,.88);teil('glas',5*a,1,6,.12,1.76,.88,'glass')
 wand(5*a,1,6,.32,1.36,2.64)
}
wand(0,1,4,.34,1.24,2.76);dach('hq',0,7,16.6,12.6,4)
teil('tresen',0,5,5.4,.65,1.15);teil('funk',0,8,2,1.4,1.81,0,'metal')
teil('schrank',-7.48,4,.79,2.52,2.25,0,'metal')
teil('pult',7.26,4,1.14,2.52,1.04,0,'metal')
teil('tisch',4.6,12,3.2,1,.87,0,'wood')
// Zwei offene Wartungsbuchten mit Durchfahrt und seitlichem Werkstatttor.
wand(-30,-11,19,.35,6);wand(-39.5,-6,.38,10,6);wand(-39.5,7,.38,8,6)
wand(-30,11,19,.35,6)
for(const z of [-10,0,10])teil('tor',-20.5,z,.68,2,6)
dach('halle',-30,0,20,22.6,6.02)
teil('lieferwagen',-31,-5,5.6,2.3,2.55,0,'metal')
for(const z of [2.9,7.9])teil('lift',-30,z,.7,.64,3.7,0,'metal')
teil('werkbank',-37,10,4,1,1.1,0,'metal')
teil('werkbank',-28,-10,7.1,1,1.1,0,'metal')
// Lager mit Galerie. Unter den Stufen sperrt eine verkleidete Stahlwange.
wand(30,-11,13,.36,7.8);wand(38,0,.36,22,7.8);wand(30,11,16,.4,7.8)
wand(36.2,-8,.32,6,7.8);wand(24,-10, .4,2,7.8)
for(const z of [-5,5,10.5])teil('tor',24,z,.58,.62,7.8)
dach('lager',31,0,14.7,22.6,7.82)
// Das Büro schliesst gegen die Aussenwand ab. Der vordere Laufsteg bleibt frei.
wand(30,-10.75,12,.29,3.74,4)
teil('tisch',30,-8.6,3.7,1,1,4,'wood')
// Die markierten Gassen aus dem HQ und die Mitte beider Buchten frei lassen.
for(const [x,z,h] of [[27,0,2.7],[28,9.6,1.4],[35,8.5,2.25],[17,-10,1.45],[-20,15,1.34],[22,24,1.34],[-19,-35,1.3],[-33,-20,2.1]]){
 teil('palette',x,z,3,2,h,0,'wood')
}
teil('stapler',34.9,-1,1.65,3.4,2.3,0,'metal')
// Die Dachplatten selbst sind die Laufebenen. Durchgänge und Werkstätten
// darunter bleiben frei. Je zwei Öffnungen verbinden Treppe und Dachsteg.
function dachweg(art,nord,sued,west,ost){
 const q=solids.find(b=>b.art===art),h=q.y+q.h/2
 const l=q.x-q.w/2,r=q.x+q.w/2,a=q.z-q.d/2,b=q.z+q.d/2
 q.floor=true
 for(const [z,tor] of [[a,nord],[b,sued]]){
  if(tor)rails.push([l,z,tor[0],z,h],[tor[1],z,r,z,h])
  else rails.push([l,z,r,z,h])
 }
 for(const [x,tor] of [[l,west],[r,ost]]){
  if(tor)rails.push([x,a,x,tor[0],h],[x,tor[1],x,b,h])
  else rails.push([x,a,x,b,h])
 }
 return h
}
// Am Kanalufer bleibt das Erdgeschoss für den Weg zu den Booten frei.
for(const x of [38.5,45.5])for(const z of [36.5,43.5])teil('tor',x,z,.62,.62,6)
dach('turm',42,40,8,8,6)
const turm=dachweg('turm',null,null,[38,41])
const hq=dachweg('hq',[4,7],[-7,-4],[5.5,8.5],[5.5,8.5])
const halle=dachweg('halle',null,null,[4,7],[5.5,8.5])
const lager=dachweg('lager',null,null,[5.5,8.5],[-5,-2])
// Kurze Wegabschnitte halten die Suche lokal. Ein Schütze auf der
// Gegenseite muss erst den Treppenfuss anlaufen und dann den First.
export const dachrouten={
 Nord:[[-4,-67],[-4,-37],[-4,-16],[5.5,-11],[5.5,2,hq],[1,2,hq]],
 Süd:[[-46,68],[-41,40],[-8,40],[-5.5,25],[-5.5,12,hq],[-2,12,hq]],
 West:[[-79,18],[-57,18],[-57,5.5],[-38,5.5,halle],[-31,-2,halle],[-22,-2,halle]],
 Ost:[[79,-16],[59,-16],[59,-3.5],[37,-3.5,lager],[26,-2,lager]]
}
const dachplatten=solids.filter(q=>q.floor)
ramps.push([23,38,38,41,'x',0,turm,38],
 [4,7,-9.3,.7,'z',0,hq,26],[-7,-4,13.3,23.3,'z',hq,0,26],
 [-55,-40,4,7,'x',0,halle,38],[38.35,57.35,-5,-2,'x',lager,0,48],
 [-20,-8.3,5.5,8.5,'x',halle,hq,14],[8.3,23.65,5.5,8.5,'x',hq,lager,24])
for(const [x,z,y,w] of [[43,42,turm,3],[-4,3,hq,3],[4,10.6,hq,3],[-34,-7,halle,4],[-27,3,halle,4],[31,-6,lager,4],[34,6,lager,3]]){
 teil('lüftung',x,z,w,1.44,1.18,y,'metal')
}
function stufenhoehe([l,r,a,b,achse,von,bis],x,z){
 return von+(bis-von)*(achse==='x'?(x-l)/(r-l):(z-a)/(b-a))
}
for(const treppe of ramps){
 const [l,r,a,b,achse,von,bis,n]=treppe
 // Die Brücken haben beidseits ein Podest und brauchen keinen Unterbau.
 if(von&&bis)continue
 const q=teil('wange',(l+r)/2,(a+b)/2,r-l,b-a,Math.max(von,bis))
 q.nurKoerper=true;q.strahl=()=>Infinity
 const quer=achse==='x'
 for(let i=0;i<n;i++){
  const t=(i+.5)/n
  const stufe=teil('unterbau',quer?l+(r-l)*t:q.x,quer?q.z:a+(b-a)*t,
   quer?(r-l)/n:r-l-.08,quer?b-a-.08:(b-a)/n,von+(bis-von)*t)
  stufe.nurStrahl=true
 }
 q.test=(x,y,z)=>y<stufenhoehe(treppe,x,z)-.39
}
// Salzboxen, Schlammfang und Waschstrasse.
wand(-27,-31,17,.42,3.2)
for(const x of [-35,-27,-19])wand(x,-27,.42,8,3.2)
for(const x of [-31,-23])teil('salz',x,-28,7,5,1.55)
for(const x of [-4,4])for(const z of [26,32])teil('portal',x,z,.64,1,4.45,0,'metal')
dach('wasch',0,29,9,7,4.45)
wand(12,34,7,.3,3.3);wand(15.5,30,.3,8,3.3);wand(12,26,7,.3,3.3);dach('steg',12,30,7.5,8.4,3.3)
for(const [x,z] of [[-26,27],[30,30],[25,-26]])teil('bus',x,z,2.4,5.7,2.6,0,'metal')
// Die Pfosten stehen bereits im Grundriss. Sturz und Torbild verwenden
// dieselben lichten Masse, auch unter Galerie und gedecktem Laufweg.
const hallentore=[]
function rolltor(x,von,bis,a,h,oben,tief){
 const z=(von+bis)/2,w=bis-von
 hallentore.push({x,y:0,z,w,h,a,tief,quer:false,art:'last'})
 teil('sturz',x,z,tief,w,oben-h,h,'metal')
}
rolltor(-20.5,-9,-1,1,4.16,6,.54)
rolltor(-20.5,1,9,1,4.16,6,.54)
rolltor(-39.5,-1,3,-1,3.76,6,.42)
rolltor(24,-9,-5.31,-1,2.98,3.76,.49)
rolltor(24,-4.69,4.69,-1,4.88,7.8,.49)
rolltor(24,5.31,10.19,-1,3.06,7.8,.49)
// HQ und Waschstrasse besitzen bereits eigene Stürze und Portale.
hallentore.push({x:0,y:0,z:1,w:4,h:2.76,a:-1,tief:.35,quer:true,art:'fuss'})
for(const a of [-1,1]){
 hallentore.push({x:8*a,y:0,z:7,w:3.4,h:2.76,a,tief:.35,quer:false,art:'fuss'},
  {x:0,y:0,z:29+3*a,w:7.36,h:0,a,tief:1,quer:true,art:'last'})
}
export const werkhof={solids,decks,ramps,rails,hallentore,sperrlinien}
export function hofBoden(x,z,y){
 if(Math.abs(x)>85||Math.abs(z)>82)return -50
 for(const treppe of ramps){
  const [l,r,a,b,,von,bis]=treppe
  if(x<l||x>r||z<a||z>b)continue
  const h=stufenhoehe(treppe,x,z)
  if(!von||!bis||y>=h-.57)return h
 }
 for(const q of dachplatten){
  const h=q.y+q.h/2
  if(y>=h-.57&&Math.abs(x-q.x)<=q.w/2&&Math.abs(z-q.z)<=q.d/2)return h
 }
 return x>=20&&x<=36&&z>=-10&&z<=-5&&y>=3.43?4:0
}
