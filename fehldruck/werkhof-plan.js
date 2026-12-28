// Werkhof West. Norden ist -Z, alle Bauteile in Metern. Dieselben Quader
// verwenden die Zeicheninstanzen, die Laufwege, die Sicht- und Flugstrahlen.
export const aggregat={x:0,y:1.1,z:8}
export const stationen={
 schrank:{x:-7.22,y:1.32,z:4,text:'Waffenschrank'},
 pult:{x:6.95,y:1.17,z:4,text:'Leitstand'},
 reparatur:{...aggregat,text:'Aggregat reparieren'}
}
export const punkt=([x,z,y=0])=>({x,y,z})
export const tore={
 Nord:[[16,-48],[12,-48],[20,-48]],
 West:[[-51,-9],[-51,-6],[-51,-3]],
 Ost:[[51,5],[51,8],[51,11]]
}
// Einfahrt für die Wellen. Die roten Lichtschranken liegen auf der
// Spielergrenze, die übrigen Seiten sind von den Hofmauern eingefasst.
const randX=43.6,randZ=37.6
export const ausserhalbHof=(x,z)=>Math.abs(x)>randX||Math.abs(z)>randZ
const sperrlinien=[{x:0,z:-randZ,w:20,quer:true,a:1}]
for(const a of [-1,1]){
 sperrlinien.push({x:a*randX,z:-15.75,w:8.5,quer:false,a:-a},
  {x:a*randX,z:18.75,w:10.5,quer:false,a:-a})
}
export const routen={
 Nord:[ [[-4,-40],[-4,-25],[-4,-10],[0,0],[0,4]],
        [[-4,-40],[-4,-24],[12,-17],[14.8,-7],[13,6],[6,7]] ],
 West:[ [[-47,-16],[-39,-16],[-14,-16],[-13,6],[-6,7]],
        [[-47,18],[-36,18],[-12,18],[-12,7],[-6,7]] ],
 Ost:[ [[47,-16],[39,-16],[14,-16],[15,-7],[13,7],[6,7]],
       [[47,20],[37,20],[12,18],[12,7],[6,7]] ]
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
// Geschützte Kurven mit einer Blickblende hinter jedem Tor.
for(const a of [-1,1]){
 wand(a*44,1,.42,25,5.4);wand(a*44,-29,.42,18,4.3);wand(a*44,31,.42,14,3.1)
 wand(a*53,0,.46,50,5);wand(a*48.5,-24,9,.46,4);wand(a*48.5,24,9,.46,4)
 wand(a*27,-38,34,.42,4.6)
}
// Die überdachten Werkzufahrten schirmen auch das Einrücken im Luftbild ab.
for(const a of [-1,1])dach('zufahrt',a*48.5,1,9.3,25.6,5.4)
dach('zufahrt',16,-47,21,14.4,6)
wand(26,-47,.45,14,6)
wand(13,-40,26,.55,6);wand(5,-54,43,.5,5);wand(-10.5,-45,.5,14,4)
wand(0,38,88,.48,1.35)
wand(78,39.4,36,.5,7);dach('zufahrt',78,46,36,14,7)
for(const x of [-9.6,9.6])teil('tor',x,-33,.75,.75,4.8)
teil('tor',6,-33,6.6,.28,3.1);teil('insel',4,-28,3.6,4.6,2.75)
teil('pfosten',1.65,-28,.43,.48,1.23)
for(const [x,z] of [[-9,-10],[9,-12],[-26,15],[25,14]])teil('container',x,z,2.6,1.5,1.39,0,'metal')
for(const [x,z] of [[-17.9,-21],[18.1,-19],[-17.8,24],[20,26]])teil('mast',x,z,.48,.48,7.25,0,'metal')
teil('sperre',-12,-23,5.5,1,1.28);teil('sperre',12,-8,3.6,.9,1.23)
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
dach('halle',-30,0,20,22.6,6.02);dach('steg',-14.1,7,12.9,3.25,3.64)
teil('lieferwagen',-31,-5,5.6,2.3,2.55,0,'metal')
for(const z of [2.9,7.9])teil('lift',-30,z,.7,.64,3.7,0,'metal')
teil('werkbank',-37,10,4,1,1.1,0,'metal')
teil('werkbank',-28,-10,7.1,1,1.1,0,'metal')
// Lager mit Galerie. Unter den Stufen sperrt eine verkleidete Stahlwange.
wand(30,-11,13,.36,7.8);wand(38,0,.36,22,7.8);wand(30,11,16,.4,7.8)
wand(36.2,-8,.32,6,7.8);wand(24,-10, .4,2,7.8)
for(const z of [-5,5,10.5])teil('tor',24,z,.58,.62,7.8)
dach('lager',31,0,14.7,22.6,7.82);dach('steg',21,7.5,6.4,5.1,3.85)
// Das Büro schliesst gegen die Aussenwand ab. Der vordere Laufsteg bleibt frei.
wand(30,-10.75,12,.29,3.74,4)
teil('tisch',30,-8.6,3.7,1,1,4,'wood')
// Die markierten Gassen aus dem HQ und die Mitte beider Buchten frei lassen.
for(const [x,z,h] of [[27,0,2.7],[28,9.6,1.4],[35,8.5,2.25],[17,-10,1.45],[-20,15,1.34],[22,24,1.34],[-17.2,-8.8,1.3],[-33,-20,2.1]]){
 teil('palette',x,z,3,2,h,0,'wood')
}
teil('stapler',34.9,-1,1.65,3.4,2.3,0,'metal')
for(const [l,r,a,b] of ramps){
 const q=teil('wange',(l+r)/2,(a+b)/2,r-l,b-a,4)
 q.nurKoerper=true;q.strahl=()=>Infinity
 for(let i=0;i<24;i++){
  const stufe=teil('unterbau',q.x,a+(b-a)*(i+.5)/24,r-l-.08,(b-a)/24,4*(1-(i+.5)/24))
  stufe.nurStrahl=true
 }
 q.test=(x,y,z,rad)=>y<4*(b-z)/(b-a)-.39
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
 if(Math.abs(x)>53||z>38||z< -54)return -50
 for(const [l,r,a,b] of ramps)if(x>=l&&x<=r&&z>=a&&z<=b)return 4*(b-z)/(b-a)
 return x>=20&&x<=36&&z>=-10&&z<=-5&&y>=3.43?4:0
}
