export const signale=[
 {x:-35,y:8,z:-71,ort:'Abfahrtssignal'},
 {x:-17,y:8,z:-72,ort:'Brückensignal'},
 {x:48,y:8,z:-71,ort:'Torantrieb'}
]
export const ort=([x,z,y=8])=>({x,y,z})
// Schmale Fahrspuren im Fels, der Werksverkehr und die Landefläche sind
// vom Tal-Fussnetz und von Martins Kartengraph getrennt.
export const kurse={
 R1:[[-126,-116,10],[-96,-116,10],[-87,-111,10],[-82,-103,9],[-82,-94,8],[-79,-89,8],[-74,-87,8]],
 apcWest:[[-134,-121,10],[-43,-121,10],[-35,-117,10],[-30,-110,10],[-30,-98,10],[-25,-92,10],[-17,-89,10]],
 apcOst:[[132,-118,10],[94,-118,10],[85,-114,10],[79,-106,10],[79,-95,10],[73,-89,10],[65,-87,10],[42,-87,10]],
 R2:[[142,-150,56],[103,-142,52],[77,-126,43],[59,-114,33],[48,-114,22],[48,-114,10]],
 heliAngriff:[[144,-40,42],[109,-33,41],[87,-34,39],[61,-46,33],[43,-58,29],[30,-61,26]]
}
// Höhe unter einer Achse. An den Knicken liegt die Achse auf dem
// nächstliegenden Kursstück. Die Rampe folgt genau den Fahrtpunkten.
export function zufahrtWest(p){
 let abstand=Infinity,hoehe=0
 for(let i=1;i<kurse.R1.length;i++){
  const [x,z,y]=kurse.R1[i-1],[X,Z,Y]=kurse.R1[i],dx=X-x,dz=Z-z
  const u=Math.min(1,Math.max(0,((p.x-x)*dx+(p.z-z)*dz)/(dx*dx+dz*dz)))
  const d=(p.x-x-dx*u)**2+(p.z-z-dz*u)**2
  if(d<abstand){abstand=d;hoehe=y+(Y-y)*u}
 }
 return hoehe
}
export const antritt={
 10:[-68,-98.2,16],11:[-68,-100,16],12:[-66,-101.3,16],13:[-64,-102.3,16],14:[-62,-97.1,16],
 15:[-6,-91,10],16:[-4,-93,10],17:[-9,-91,10],
 32:[66,-68.5],33:[67.6,-68.5],34:[69.2,-68.5],35:[70.8,-68.5]
}
export const treppen=[
 [[-68,-96,16],[-68,-80,8],2.7], [[-9,-91,10],[-9,-113,21],2.6],
 [[50,-101,10],[60,-101,15],2.25], [[-12,-91,10],[-12,-80,4.8],2.4],
 [[-12,-70,4.8],[-5,-70,8],2.2]
]
export function talPlan(m,{P,solid,W}){
 // Auch die Anflug- und Abflugpunkte begrenzen das Volumen gültiger Spielstände.
 for(const [id,route] of Object.entries(kurse)){
  const [x,z,y]=route[0]
  P(id,x,z,y,id==='R1'?3:id==='heliAngriff'||id==='apcOst'?5:4)
  m.konvoi[id]=route.map(ort)
 }
 for(const [name,x,z,y,phase] of [
  ['Westgalerie',-62,-98,16,3],['Werkhof',-6,-91,10,4],['Werkdach',3,-110,21,4],
  ['Lüftungshaus',16,-107,21,4],['Landefeld',48,-114,10,4],['Ostwachhaus',61,-98,15,5],
  ['Pförtnerraum',69,-67,8,5],['Perron',-55,-72,8,3],['Werksbach',0,-47,0,4],
  ...signale.map(({ort,x,y,z},i)=>[ort,x,z,y,i+3])
 ])P(name,x,z,y,phase)
 m.podeste??=[]
 function feld(x,z,y,w,d){m.podeste.push({x,y,z,w,d,phase:0,name:'Werksbahn',mat:'concrete',tal:true})}
 feld(-54,-72,8,60,5.2);feld(-55,-87,8,61,17.6)
 feld(-8,-76,8,168,4.6);feld(40,-71,8,40,5.5);feld(68,-68,8,21,9)
 feld(-62,-99.75,16,18,7.5);feld(6.5,-106.5,21,29,17)
 // Der Treppenschacht beginnt an der oberen Stufe. Die beiden
 // Seitenstreifen tragen die Hofplatte bis zur ursprünglichen Kante.
 feld(0,-119,10,280,11);feld(7.25,-100.5,10,167.5,19)
 feld(-44.85,-90.5,10,63.3,1);feld(40.1,-90.5,10,101.8,1)
 // Der Werkhof endet vor der westlichen Zufahrt. Deren Oberfläche folgt
 // den beiden geneigten Kursstücken des Transporters bis auf Perronhöhe.
 feld(-84.5,-102.6,7.8,16,22.8)
 for(const i of [2,3]){
  const a=ort(kurse.R1[i]),b=ort(kurse.R1[i+1])
  const e=W(P('',a.x,a.z,a.y,0),P('',b.x,b.z,b.y,0),6.58,'road')
  e.nurWeg=true
 }
 feld(-18.1,-87.75,10,9.8,4.5);feld(58,-87,10,44,10)
 feld(48,-114,10,22,20);feld(63.25,-100,15,6.5,8)
 feld(-12,-75,4.8,2.4,10);feld(-11,-72.25,8,20,2);feld(-4.325,-70.075,8,1.35,2.35)
 // Die Stiegen werden als richtige geneigte Bodenkanten geführt. Nur ihr
 // feiner Stahlbau, die Wangen und die Stufen kommen aus dem Talmodell.
 for(const [[x,z,y],[a,b,c],breite] of treppen){
  const e=W(P('',x,z,y,0),P('',a,b,c,0),breite,'stairs')
  e.nurWeg=true
 }
 const beton=0xb7ac94,schiefer=0x53636c,asphalt=0x464b4b,rot=0xa73929
 const block=(x,y,z,w,h,d,farbe=beton,stil=17,mat='concrete')=>
  solid('sonnrain',x,y,z,w,h,d,mat,{bau:true,modell:true,tal:true,farbe,stil})
 // Westgalerie. Das dritte Fenster ist aufgeschoben.
 block(-62,13,-99.9,18,5.86,7.2,schiefer)
 block(-62,20.16,-99.9,18.8,.46,8.1,schiefer,6)
 block(-62,18,-103.4,18,4,.28);block(-70.85,18,-100,.3,4,7.4);block(-53.15,18,-100,.3,4,7.4)
 block(-70.15,18,-96.25,1.8,4,.26)
 block(-60,16.44,-96.25,13.7,.88,.26)
 block(-62,19.59,-96.25,18,.82,.32)
 for(const x of [-66.75,-63.84,-60.32,-56.8,-53.24])block(x,18,-96.25,.22,2.53,.3,schiefer,6,'metal')
 for(const x of [-65.33,-58.56,-55])block(x,18,-96.25,2.7,2.24,.054,0x9ed1dc,8,'glass')
 // Haltestelle mit bergseitigem Schutzdach und offenem Einstieg vorne.
 block(-51,12.25,-81.78,29,.34,6,0xd8a02f,6,'metal')
 for(let i=0;i<5;i++)block(-64+i*6.5,10,-83.61,.24,4.4,.24,schiefer,7,'metal')
 block(-79.5,12,-71,9.2,.29,6.4,schiefer,6)
 block(-79.5,10,-68.24,9,4,.24)
 block(-75,10,-69.39,.2,4,2.5)
 // Werkstatt und abgesetzte Lüftungshauben auf der Dachterrasse.
 block(6.5,15.42,-106.5,29,10.84,17,0xb5a78d)
 block(8.9,22.53,-108.8,6.5,3.06,4.6,schiefer,6,'metal')
 block(16,22.11,-111.36,5.3,2.22,2.7,0x707b72,7,'metal')
 block(6.5,21.32,-98.25,29,.64,.36,0x928975)
 block(63,12.44,-100,6.5,4.88,8)
 block(63,18.74,-100,7.6,.44,8.5,schiefer,6)
 block(63,16.8,-103.8,6.5,3.6,.29)
 block(66.12,16.8,-100,.29,3.6,7.9)
 block(63,15.41,-96.1,6.5,.82,.29)
 // Schutztunnel und Pförtnerraum mit Seitentür.
 for(const z of [-79,-73])block(75,11.1,z,32,6.2,1.15,0x89867d)
 block(75,13.98,-76,32,1.3,7.1)
 block(59,14.55,-76,1.45,1.23,10,rot,7)
 block(69,11.55,-67.84,10.7,.31,6.4,schiefer,6)
 block(69,9.72,-65,10,3.44,.28)
 block(69,9.72,-70.8,10,3.44,.28)
 block(73.94,9.72,-67.9,.23,3.44,5.8)
 for(const z of [-66.08,-69.97])block(64,9.72,z,.25,3.44,1.79)
 for(const {x,y,z} of signale){
  block(x,y+.65,z,1.22,1.3,.62,schiefer,7,'metal')
  block(x+.35,10.34,z,.18,2.36,.161,schiefer,7,'metal')
  block(x,11.26,z,.86,1.82,.58,0x161d25,7,'metal')
 }
 // Portale an beiden Enden der Strasse mit opaken Hangflanken.
 for(const a of [-1,1]){
  block(a*120,17.5,-119,39,3.2,15,schiefer)
  block(a*120,12.96,-112,39,6,1.4);block(a*120,12.96,-126,39,6,1.4)
  block(a*124,8.5,-99,43,17,24,0x605f5b)
 }
 // Eigene Strassenquerung über dem Bach und Stützmauer der Landeplattform.
 block(.1,8.2,-119,201,3.17,11,asphalt,4)
 block(42,4.91,-109,37,9.68,22,0x7a7369)
}
