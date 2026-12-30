import {sockel} from './werkhof-dach.js'
import {stadtbau88} from './werkhof-stadt88.js'
import {feldbau86} from './werkhof-felder85.js'
import {stadtbau87,unterstadt87} from './werkhof-stadt87.js'
import {stadtbau86,unterstadt86} from './werkhof-stadt86.js'
import {imGang85,trassenbau85} from './werkhof-trassen85.js'
import {fabrikbau84,untergrund84} from './werkhof-fabrik84.js'
import {hqHoehe,hqEtagen,hausbau,unterbau,ringbau,tunnelboden,imKeller} from './werkhof-haus82.js'
export {hqHoehe,hqEtagen,hqAufstieg} from './werkhof-haus82.js'
import {hqBau84} from './werkhof-hqbau84.js'
import {ausstattung} from './werkhof-festung83.js'
import {bruchbau} from './werkhof-bruch81.js'
// Werkhof West. Norden ist -Z, alle Bauteile in Metern. Dieselben Quader
// verwenden die Zeicheninstanzen, die Laufwege, die Sicht- und Flugstrahlen.
export const aggregat={x:0,y:hqHoehe+1.1,z:8}
export const stationen={
 schrank:{x:-7.22,y:hqHoehe+1.32,z:3.58,text:'Waffenschrank'},
 pult:{x:6.95,y:hqHoehe+1.17,z:3.58,text:'Leitstand'},
 reparatur:{...aggregat,text:'Aggregat reparieren'}
}
export const punkt=([x,z,y=0])=>({x,y,z})
// An den Ausfahrten zählt die Lichtschranke, sonst die Innenkante der Mauer.
export const randX=160,randZ=130,kanalZ=randZ+8
// Haltemarkierungen und der Funkspruch des Nachschubs teilen sich den Zielpunkt.
export const ladehalt={Nord:[-5,-19],Süd:[-43,22]}
export const ausserhalbHof=(x,z)=>Math.abs(x)>randX||Math.abs(z)>randZ
export const tore={
 Nord:[[16,-140],[19,-140],[22,-140],[25,-140]],
 West:[[-168,-6.4],[-167,-1],[-168.42,6.4]],
 Ost:[[168,-6.4],[167,1],[168,6.4]],
 Süd:[[-66,140],[-69,140],[-72,140]]
}
const sperrlinien=[
 {x:0,z:-randZ,w:20,quer:true,a:1},
 {x:-48,z:randZ,w:16,quer:true,a:-1}
]
for(const a of [-1,1]){
 sperrlinien.push({x:a*randX,z:-15.75,w:8.5,quer:false,a:-a},
  {x:a*randX,z:18.75,w:10.5,quer:false,a:-a})
}
export {routen} from './werkhof-wege81.js'
export const plaetze=[[-1.5,8],[1.5,8],[0,6.5],[-1.5,9.5],[1.5,9.5]].map(([x,z])=>({x,z,y:hqHoehe}))
// Zwischen äusserer Galerietreppe und Tor 05 bleibt ein Längsgang.
export const galerietreppe=19
const solids=[],decks=[[galerietreppe,36,-10,-5,4]],ramps=[
 [31,34,-5,4,'z',4,0,24],[galerietreppe,galerietreppe+3,-5,4,'z',4,0,24]
],rails=[[galerietreppe,-10,24,-10,4],[galerietreppe+3,-5,31,-5,4],[34,-5,36,-5,4],[36,-10,36,-5,4]]
function teil(art,x,z,w,d,h,boden=0,mat='concrete'){
 const b={kind:'hof',art,x,z,w,d,h,y:boden+h/2,mat}
 solids.push(b);return b
}
const wand=(x,z,w,d,h=4,b=0)=>teil('wand',x,z,w,d,h,b)
const dach=(art,x,z,w,d,h)=>teil(art,x,z,w,d,.26,h,'metal')
// Die sechs Lichtschranken liegen auf den äusseren Zufahrten. Die
// seitliche Tasche deckt jeden Einstieg auch gegen hohe Blickwinkel.
for(const a of [-1,1]){
 const x=a*(randX+.4)
 wand(x,1,.42,25,5.4);wand(x,-75.2,.42,110.4,4.3);wand(x,77.2,.42,106.4,3.1)
 wand(a*169.4,0,.46,50,5);wand(a*164.9,-24,9,.46,4);wand(a*164.9,24,9,.46,4)
 wand(a*85.2,-130.4,150.4,.42,4.6)
 // Beide Laufwege knicken vor der Einfahrt ab. Der Trupp kann auch
 // dann verdeckt antreten, wenn der Spieler an der Lichtschranke wartet.
 for(const z of [-8,8])wand(a*166.1,z,6.6,.35,5.3)
 dach('zufahrt',a*164.9,1,9.3,25.6,5.4)
 // Die alten Torhäuser bleiben als Durchgänge mit Querverbindungen.
 wand(a*75.4,1,.42,25,5.4);wand(a*75.4,-26,.42,12,4.3)
 wand(a*75.4,-51,.42,12,4.3);wand(a*75.4,36,.42,24,3.1)
 wand(a*42.7,-65.4,29,.42,4.6)
}
dach('zufahrt',16,-139,21,14.4,6)
wand(26,-139,.45,14,6)
wand(14.5,-132.5,23,.55,6);wand(5,-146,43,.5,5);wand(-10.5,-137,.5,14,6)
// Gegen die flache Sicht vom neuen Stellpult hinter der Strassenkurve.
wand(17,-136.84,18,.32,6)
wand(-108.2,130.4,104.4,.45,6);wand(60.2,130.4,200.4,.48,1.35)
wand(-65.25,135.7,20,.45,6);wand(-57.5,146,36,.45,5);wand(-75.4,138,.45,16,6);wand(-40,138,.45,16,5)
dach('zufahrt',-65.7,138,19.4,16,6)
// Die ganze Fähre entsteht unter dem Dach, auch beim flachen Blick
// der westlichen Predator-Kamera. Über der Kabine bleibt ein Meter frei.
wand(176,131,31,.5,4.65);dach('zufahrt',176,kanalZ,31,15,4.65)
wand(-65.7,65.4,19.4,.45,6)
for(const x of [-23,11,68])wand(x,65.4,17,.48,1.35)

// 07 · Zwei Güterzüge mit offenen Übergängen, freie mittlere Fahrzeugspur.
for(const z of [-89,-72])for(const x of [-97,-76,-41,-24,30,48,92])
 if(z!==-72||x!==-97&&x!==-76&&x!==30)teil('gueterwagen',x,z,15,3.4,3.68,0,'metal')
for(const x of [-63,11,68,108])for(const z of [-87,-73])teil('prellbock',x,z,3,1.5,1.17,0,'metal')
for(const x of [-109,-52,20,78])teil('mast',x,-68,.48,.48,7.25,0,'metal')

// 08 · Werkstatt mit zwei durchgehenden Busspuren. Das Dach trägt
// einen Beobachtungsposten und bleibt von zwei Seiten zugänglich.
for(const z of [-44,-30,-5,6,35,48])for(const x of [-106,-94])
 if(z!==-30)teil('linienbus',x,z,10.5,3.4,3.26,0,'metal')
for(const x of [-110,-98,-86])for(const z of [-50,-35,-24])teil('tor',x,z,.68,.68,5.12,0,'metal')
for(const z of [-50,-24])wand(-98,z,23.8,.38,5)
dach('depot',-98,-37,26,28,5)
for(const z of [28,41,57])teil('sperre',-87,z,5,1.2,1.22)
for(const x of [-106,-94])teil('palette',x,59,3,2,1.45,0,'wood')

// 09 · Transformatorfelder mit zwei offenen Quergassen und Wartungssteg.
// Die letzte Traforeihe lässt Platz für den südlichen Treppenfuss.
for(const z of [-47,-31,-3,9,36,52])for(const x of [89,102,110]){
 if(x===110&&z===52||z===36&&(x===89||x===102))continue
 teil('trafo',x,z,4.5,6.5,3.56,0,'metal')
}
for(const x of [83,96,111])for(const z of [33,39])teil('tor',x,z,.57,.57,4.26,0,'metal')
dach('schaltsteg',97,36,30,8,4)
for(const x of [82,96,110])for(const z of [-23,61])teil('kasten',x,z,4,1.6,1.93,0,'metal')

// 10 · Die Kanalwache ist über eine gedeckte Verladerampe mit dem
// Kai verbunden. Zwischen den Ladungen bleibt eine freie Uferpromenade.
for(const x of [-95,-77,-28,-11,34,50,71,93])
 teil('ladung',x,88,11.4,3.6,3.08,0,'metal')
for(const x of [-104,-83,-33,16,61,103])teil('poller',x,94.2,1,1,.96,0,'metal')
for(const x of [-90,-13,85])for(const a of [-1,1])teil('kranbein',x+5*a,74,1.24,1.24,9.2,0,'metal')
for(const x of [-90,-13,85])teil('kran',x,74,18,1.66,1.1,9.2,'metal')
for(const x of [40.5,42.5])for(const z of [55,68])teil('tor',x,z,.48,.48,6,0,'metal')
dach('kaibruecke',41.5,56.5,3,25,6)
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
// Die T-Verzweigung bleibt in beiden Richtungen überdeckt. Die Fahrer
// behalten auf der Südstrasse auch unter den neuen Stegen 4 m lichte Höhe.
wand(-22,42.3,28,.4)
wand(-35.3,37.7,1.4,.4);wand(-18.7,37.7,21.4,.4)
for(const x of [-34.4,-29.6])wand(x,30.85,.4,13.7)
dach('kanal',-22,40,28.4,5.2,4)
dach('wartung',-32,30.7,5.2,13.4,4)
teil('blende',-32,24.24,4.4,.12,.72,3.28,'metal')
for(const x of [-25,-18])teil('palette',x,38.7,3,1.4,1,0,'wood')
for(const x of [-14,12,38])teil('container',x,60,2.6,1.5,1.39,0,'metal')
for(const x of [-9.6,9.6])teil('tor',x,-33,.75,.75,4.8)
teil('tor',6,-33,6.6,.28,3.1);teil('insel',4,-28,3.6,4.6,2.75)
teil('pfosten',1.65,-28,.43,.48,1.23)
for(const [x,z] of [[-13,26],[9,-12],[-26,15],[25,14]])teil('container',x,z,2.6,1.5,1.39,0,'metal')
for(const [x,z] of [[-17.9,-21],[18.1,-19],[-17.8,24],[20,26]])teil('mast',x,z,.48,.48,7.25,0,'metal')
teil('sperre',-16,-24,5.5,1,1.28)
// Die Türbreiten sind auch für Lichtleisten, Sperren und Geschütze
// massgeblich. Die Brüstungen bleiben nach einem Glasbruch stehen.
export const türbreite={Nord:5,West:4.2,Ost:4.2}
function fenster(x,z,breite,n,seite=false){
 const block=(boden,h)=>wand(x,z,seite?.35:breite,seite?breite:.35,h,boden)
 block(0,.78);block(2.76,1.24)
 const fach=breite/n
 for(let i=0;i<n;i++){
  const a=(i+.5-n/2)*fach
  teil('glas',x+(seite?0:a),z+(seite?a:0),seite?.1:fach,seite?fach:.1,1.98,.78,'glass')
 }
}
// Stahlpfosten fassen die Ecken. Der diagonale Schuss trifft dort
// genau ein Bauteil, auch wenn die angrenzenden Scheiben intakt sind.
fenster(0,13,8,2)
for(const a of [-1,1]){
 const seite=a<0?türbreite.West:türbreite.Ost,rand=6-seite/2
 wand(8*a,1.25+(rand-.25)/2,.35,rand-.25)
 wand(8*a,7,.35,seite,1.24,2.76)
 for(const z of [1,13])teil('blende',8*a,z,.5,.5,4,0,'metal')
 fenster(8*a,12.75-(rand-.25)/2,rand-.25,1,true)
 fenster(5.875*a,13,3.75,1)
 const breite=7.75-türbreite.Nord/2
 fenster((7.75-breite/2)*a,1,breite,2)
}
wand(0,1,türbreite.Nord,.34,1.24,2.76)
const treppensperren=[]
hausbau({teil,dach,ramps,rails,sockel,treppensperren})
teil('funk',0,8,2,1.4,1.81,hqHoehe,'metal')
teil('schrank',-7.48,stationen.schrank.z,.79,2.52,2.25,hqHoehe,'metal')
teil('pult',7.26,stationen.pult.z,1.14,2.52,1.04,hqHoehe,'metal')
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
wand(30,-11,13,.36,7.8);wand(30,11,16,.4,7.8)
wand(38,-3.5,.36,15,7.8);wand(38,9,.36,4,7.8);wand(38,5.5,.36,3,5,2.8)
wand(36.2,-8,.32,6,7.8);wand(24,-10, .4,2,7.8)
for(const z of [-5,5,10.5])teil('tor',24,z,.58,.62,7.8)
dach('lager',31,0,14.7,22.6,7.82)
// Das Büro schliesst gegen die Aussenwand ab. Der vordere Laufsteg bleibt frei.
wand(30,-10.75,12,.29,3.74,4)
teil('tisch',30,-8.6,3.7,1,1,4,'wood')
// Die markierten Gassen aus dem HQ und die Mitte beider Buchten frei lassen.
for(const [x,z,h] of [[28.5,0,2.7],[28,9.6,1.4],[35,8.5,2.25],[17.5,-12,1.45],[-20,15,1.34],[22,24,1.34],[-19,-35,1.3],[-33,-20,2.1]]){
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
const turm=dachweg('turm',null,[40,43],[38,41])
const depot=dachweg('depot',[-102,-99],null,null,[-39,-36])
const steg=dachweg('schaltsteg',[83,86],[108,111])
const bruecke=solids.find(q=>q.art==='kaibruecke')
bruecke.floor=true
for(const x of [40,43])rails.push([x,44,x,69,turm])
const hq=hqEtagen[1]
const halle=dachweg('halle',null,[-33.5,-30.5],[4,7],[5.5,8.5])
const lager=dachweg('lager',null,null,[5.5,8.5],[-5,-2])
// Freie Querung auf Augenhöhe vor allen vier HQ-Fassaden. Die neuen
// Podeste liegen eine volle Treppenlänge vom Gebäude entfernt.
function podest(x,z,w,d,y){
 const q=dach('podest',x,z,w,d,y-.26)
 q.floor=true
}
for(const [l,r,von,bis] of [[5.4,8,-11,.7],[-8,-5,13.3,24]]){
 podest((l+r)/2,(von+bis)/2,r-l,bis-von,hq)
 for(const x of [l,r])rails.push([x,von,x,bis,hq])
}
// Offener Vorbau am Lager. Keine Wange im Gang zwischen Treppe und Tor.
podest(17.5,-7.5,3,5,4)
rails.push([16,-10,19,-10,4],[16,-5,19,-5,4],[16,-10,16,-5,4])
teil('bruestung',16.17,-7.5,.25,2.8,.87,4,'metal')
// Die obere Disposition hat einen gedeckten Arbeitsraum, einen Balkon
// über der Strasse und den Übergang zum begehbaren Dach der Versorgung.
const spedition=dachweg('spedition',[-56,-52],[-54.5,-51.5],null,[38.5,41.5])
podest(-54,23.25,4,3,spedition)
rails.push([-56,21.75,-52,21.75,spedition],[-56,21.75,-56,24.75,spedition],[-52,21.75,-52,24.75,spedition])
teil('bruestung',-54,21.91,3.75,.24,.87,spedition,'metal')
wand(-66.8,30,.35,10,3.2,spedition)
for(const z of [25.3,34.7])wand(-62,z,9.6,.34,z===25.3?.94:3.2,spedition)
for(const z of [25.3,34.7])teil('tor',-57.2,z,.34,.34,3.2,spedition,'metal')
dach('buero',-62,30,10.5,10.4,spedition+3.2)
teil('tisch',-63.4,27.6,3.2,1,.87,spedition,'wood')
teil('bruestung',-49.1,34.5,.28,3.5,.94,spedition,'metal')
const kanal=dachweg('kanal',[-34.6,-29.4],[-14,-11],[38.5,41.5])
const wartung=solids.find(q=>q.art==='wartung')
wartung.floor=true
for(const a of [-1,1]){
 rails.push([-32+a*2.6,24,-32+a*2.6,37.4,kanal],[-32+a*2.6,24,-32+a*1.5,24,kanal])
 teil('bruestung',-32+a*2.4,26.6,.26,3.1,.89,kanal,'metal')
}
ramps.push([-54.5,-51.5,43.25,56.25,'z',spedition,0,32],[-14,-11,42.6,52.6,'z',kanal,0,26],
 [-48.75,-36.2,38.5,41.5,'x',spedition,kanal,8],[-33.5,-30.5,11.3,24,'z',halle,kanal,14])
export const dachflanken={
 West:[[-164,18],[-100,18],[-79,18],[-70,22],[-70,46],[-69,56],[-53,58],[-53,42,spedition],[-54,34,spedition],[-54,23,spedition]],
 Süd:[[-46,133],[-45,68],[-24,59],[-12.5,54],[-12.5,40,kanal],[-32,40,kanal],[-32,27,kanal]]
}

// Kurze Wegabschnitte halten die Suche lokal. Ein Schütze auf der
// Gegenseite muss erst den Treppenfuss anlaufen und dann den First.
export const dachrouten={
 Nord:[[-4,-132],[-4,-67],[-4,-37],[-4,-25],[6.7,-22],[6.7,-9,hq],[6.7,2,hq],[1,2,hq]],
 Süd:[[-46,133],[-45,68],[-41,40],[-8,40],[-6.5,35.5],[-6.5,23,hq],[-6.5,12,hq],[-2,12,hq]],
 West:[[-164,18],[-100,18],[-79,18],[-56,18],[-56,5.5],[-38,5.5,halle],[-31,-2,halle],[-22,-2,halle]],
 Ost:[[164,-16],[100,-16],[79,-16],[59,-16],[59,-3.5],[37,-3.5,lager],[26,-2,lager]]
}
// Bei einem Spieler auf dem Aussenposten kann die Sicherung die
// nähere Stellung erreichen, während Saboteure weiter zum Aggregat laufen.
export const aussenposten={
 West:[[-164,-16],[-82,-16],[-71,-37.5],[-87,-37.5,depot],[-96,-37.5,depot]],
 Ost:[[164,20],[98,20],[84.5,21],[84.5,34,steg],[92,35,steg]]
}
unterbau({teil,ramps,rails})
ringbau({teil,dach,ramps,rails})
ausstattung({teil,dach,ramps,rails})
hqBau84({teil,solids})
fabrikbau84({teil,dach,ramps})
trassenbau85({teil,ramps})
stadtbau86({teil,dach,ramps})
stadtbau87({teil,ramps})
stadtbau88({teil,ramps})
// An der Anlegestelle jedes neuen Stegs auch das vorhandene Geländer
// öffnen. Die Lücke bleibt bei einem Einsturz als Absprung erhalten.
for(const [l,r,z] of [[-90.5,-87.5,-51],[-102.5,-99.5,-73.7],[4.6,7.6,72.75]]){
 const kante=rails.find(q=>q[0]<l&&q[2]>r&&q[1]===z&&q[3]===z)
 rails.push([r,z,kante[2],z,kante[4]])
 kante[2]=l
}
feldbau86(teil)
const dachplatten=solids.filter(q=>q.floor&&!q.stufe84&&q.y>0).sort((a,b)=>(b.y+b.h/2)-(a.y+a.h/2))
ramps.push([-102,-99,-64,-51,'z',0,depot,32],[-85,-72,-39,-36,'x',depot,0,32],
 [83,86,22,32,'z',0,steg,26],[108,111,40,50,'z',steg,0,26],
 [40,43,69,84,'z',turm,0,38],[23,38,38,41,'x',0,turm,38],
 [5.4,8,-21,-11,'z',0,hq,26],[-8,-5,24,34,'z',hq,0,26],
 [-55,-40,4,7,'x',0,halle,38],[38.35,57.35,-5,-2,'x',lager,0,48],
 [-20,-8.3,5.5,8.5,'x',halle,hq,14],[8.3,23.65,5.5,8.5,'x',hq,lager,24])
for(const [x,z,y,w] of [[-104,-31,depot,4],[-92,-43,depot,4],[97,38,steg,4],[44,41,turm,3],[-34,-7,halle,4],[-27,3,halle,4],[31,-6,lager,4],[34,6,lager,3]]){
 teil('lüftung',x,z,w,1.44,1.18,y,'metal')
}
function stufenhoehe([l,r,a,b,achse,von,bis],x,z){
 return von+(bis-von)*(achse==='x'?(x-l)/(r-l):(z-a)/(b-a))
}
for(const treppe of ramps){
 const [l,r,a,b,achse,von,bis,n]=treppe
 // Die Brücken haben beidseits ein Podest und brauchen keinen Unterbau.
 if(treppe.treppe84||von&&bis||von<0||bis<0)continue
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
hallentore.push({x:0,y:0,z:1,w:türbreite.Nord,h:2.76,a:-1,tief:.35,quer:true,art:'fuss'})
for(const a of [-1,1]){
 hallentore.push({x:8*a,y:0,z:7,w:a<0?türbreite.West:türbreite.Ost,h:2.76,a,tief:.35,quer:false,art:'fuss'},
  {x:0,y:0,z:29+3*a,w:7.36,h:0,a,tief:1,quer:true,art:'last'})
}
const bruch=bruchbau(solids,teil)
bruch.push(...solids.filter(b=>b.anlage84))
for(const b of solids)if(b.fabrik84&&!b.folge84)bruch.push(b)
export const werkhof={solids,decks,ramps,rails,treppensperren,hallentore,sperrlinien,bruch,tunnelboden,stufenkante:.014}
// Im Aussenring prüfen die KI-Wege sehr viele ebene Bodenpunkte. Nur
// Treppen im selben 16-m-Feld kommen für eine Höhenänderung infrage.
const treppenFelder=[],dachFelder=[]
const feld=(x,z)=>x+13+(z+11)*26
for(const q of dachplatten){
 for(let x=Math.floor((q.x-q.w/2)/16);x<=Math.floor((q.x+q.w/2)/16);x++)
  for(let z=Math.floor((q.z-q.d/2)/16);z<=Math.floor((q.z+q.d/2)/16);z++)
   (dachFelder[feld(x,z)]??=[]).push(q)
}
for(const t of ramps){
 const [l,r,a,b]=t
 for(let x=Math.floor(l/16);x<=Math.floor(r/16);x++)
  for(let z=Math.floor(a/16);z<=Math.floor(b/16);z++)
   (treppenFelder[feld(x,z)]??=[]).push(t)
}
export function hofBoden(x,z,y,damage,hof){
 if(y<-.57&&Math.abs(x)<=8.15&&z>=0&&z<=16)return tunnelboden
 if(Math.abs(x)>randX+10||Math.abs(z)>randZ+17)return -50
 // Unter der auskragenden Plattform enden zwei Podeste und zwei
 // Brücken. Zuerst die höchste erreichbare, geschlossene Platte suchen.
 const ort=feld(Math.floor(x/16),Math.floor(z/16))
 let boden=0
 if(y>=3.43){
  const platten=dachFelder[ort]
  if(platten)for(const q of platten){
   if(q.deck86!==undefined&&hof?.quartier84?.park86&1<<q.deck86)continue
   if(q.abAusbau&&!(hof?.maxHp>=q.abAusbau))continue
   const h=q.y+q.h/2
   if(y>=h-.57&&!(q.damageId&&damage?.[q.damageId]?.level)&&Math.abs(x-q.x)<=q.w/2&&Math.abs(z-q.z)<=q.d/2){boden=h;break}
  }
  if(!boden&&x>=galerietreppe&&x<=36&&z>=-10&&z<=-5)boden=4
 }else if(y<-.57){
  if(imGang85(x,z)||untergrund84(x,z)||unterstadt86(x,z)||unterstadt87(x,z))return tunnelboden
  if(imKeller(x,z))boden=tunnelboden
  else if(x>=-106&&x<=-103&&z>=-38.5&&z<=-35.5)boden=-1.25
 }
 const treppen=treppenFelder[ort]
 // In gestapelten Fluchten kann derselbe Grundriss drei Stufenhöhen
 // haben. Die höchste erreichbare Stufe muss über der Platte liegen.
 if(treppen)for(let i=treppen.length-1;i>=0;i--){
  const treppe=treppen[i]
  const [l,r,a,b,,von,bis]=treppe
  if(x<l||x>r||z<a||z>b)continue
  const h=stufenhoehe(treppe,x,z)
  if(treppe.treppe84&&(damage?.[treppe.treppe84]?.level||y<h-.57))continue
  if(von<0||bis<0)return h
  if(!von||!bis||y>=h-.57)return Math.max(boden,h)
 }
 return boden
}
