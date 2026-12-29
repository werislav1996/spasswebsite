// Kit-Teile der Werfer und Werkzeuge. Die Seriengelenke führen auch die
// beweglichen Anbauten, so dass die Vorschau in beide Richtungen laufen kann.
import {PI,K,coal,iron,steel,nickel,brass,leather,wood,white,group,box,bevel,rod,screw,barrel,cyl,ring,streak,facette} from './arms-mesh.js'
const seiten=[-1,1],blau=0x354657,petrol=0x165655,gruen=0x49563e,ocker=0xb89151
const rot=0xec4936,gelb=0xffc339,eis=0x8ac2ff,mint=0x71ead6,orange=0xf77320
const teil=(p,name,...ort)=>{const q=group(p,...ort);q.name=name;return q}
const rampe=(x,a,b)=>{const f=Math.max(0,Math.min(1,(x-a)/(b-a)));return f*f*(3-2*f)}
const geladen=g=>g.mag?g.rounds?.[0]??'normal':null

// Montage, zwei Beschichtungen, Signalfarbe und Position des Riegels.
const profile={
 gl:[kipplauf,wood,blau,gelb,37,-18,-69],
 sechser:[wechselring,gruen,ocker,mint,35,-6,-33],
 bow:[sehne,wood,petrol,mint,33,-12,-48],
 taser:[kontakt,0x3276a6,gelb,eis,30,-15,-37],
 gatling:[rotor,blau,gruen,orange,79,11,-43],
 rocket:[werfer,wood,gruen,gelb,55,9,-102],
 flare:[signal,rot,orange,white,27,-12,-56],
 quad:[vierling,gruen,ocker,gelb,99,44,-41],
 xm25:[messglas,ocker,blau,mint,45,-20,11],
 nail:[nagler,gelb,petrol,orange,37,-12,-42],
 rivet:[treiber,orange,blau,gelb,40,-13,-51],
 flamer:[tank,orange,gruen,mint,42,2,-49],
 bar:[eisen,0x932722,gelb,mint,17,-61,-100],
 shield:[platte,petrol,blau,gelb,135,-54,32],
 harpoon:[spule,gruen,petrol,mint,32,-7,-50]
}
export function schale29h(f,teile){
 const {id}=f.a
 const [bauen,modern,taktisch,akzent,...ort]=profile[id]
 Object.assign(f,teile,{c:f.t?taktisch:modern,akzent})
 teile.riegel(f,...ort)
 f.q.kitAnzeige=bauen(f)
}
export function anzeige29h(a,g,v,druck,blick,impulse){
 a.rahmenAktiv?.kitAnzeige?.(g,v,druck,blick,impulse)
}

function kipplauf(f){
 const {a,q,c,t,akzent,beweglich,stoss}=f
 stoss(f,q,34,2,-52,147,52)
 for(const s of seiten){
  if(t){
   bevel(q,c,s*35,1,26,13,53,41,6)
   for(let j=-1;j<=1;j++)box(q,nickel,s*42,1,26+j*10,4,33,5,-.21)
  }else{
   bevel(q,c,s*33,-24,-44,10,21,109,4)
   for(let j=0;j<6;j++)box(q,leather,s*39,-25,-88+j*17,4,14,6,.23)
  }
 }
 const vorne=beweglich(f,a.hinge,'M79 · Vorderschaft')
 // Zwei offene Seitenführungen bleiben unabhängig vom Kippwinkel
 // bündig an der Unterseite. Das Korn hat seine eigene Lagerung.
 for(const s of seiten){
  bevel(vorne,c,s*41,22,-146,t?15:19,t?61:52,157,7)
  for(let j=0;j<8;j++)box(vorne,t?K:leather,s*50,21,-209+18*j,4,t?43:34,t?11:6,t?-.21:.13)
  for(const z of [-215,-77])screw(vorne,s*51,29,z,4)
  box(vorne,akzent,s*51,43,-87,3,4,36)
 }
 bevel(vorne,t?iron:c,0,-5,-146,86,18,151,9)
 const schloss=beweglich(f,a.release,'M79 · Riegelwippe')
 bevel(schloss,c,-36,10,0,31,13,34,5)
 for(let i=-1;i<=1;i++)box(schloss,akzent,-44,17,i*9,11,4,4)
 const marke=teil(vorne,'M79 · Scharniermarke',-40,26,36)
 cyl(marke,iron,0,0,0,16,11,0,0,PI/2)
 box(marke,akzent,-6,7,0,3,13,5)
 return ()=>{marke.rotation.x=-a.hinge.rotation.x*1.6}
}

function wechselring(f){
 const {a,q,c,t,akzent,beweglich,stoss}=f
 stoss(f,q,30,9,-24,86,49)
 for(const s of seiten){
  bevel(q,c,s*33,48,-177,8,20,312,3)
  for(let i=0;i<9;i++)box(q,i%3?coal:akzent,s*38,48,-58-32*i,3,14,16,.25)
 }
 if(t)for(let j=0;j<4;j++)barrel(q,j===3?iron:c,8,-334-34*j,39-j,18)
 else for(const z of [-369,-444])barrel(q,c,8,z,36,31)
 const traeger=beweglich(f,a.trommel,'MGL · Hülsenkranz')
 const felder=[]
 for(let i=0;i<6;i++){
  const u=i*PI/3
  const p=teil(traeger,'MGL · Position '+(i+1),85*Math.sin(u),85*Math.cos(u),0)
  p.rotation.z=-u
  bevel(p,c,0,0,0,t?52:44,10,t?119:85,4)
  for(const s of seiten)box(p,iron,s*18,6,0,3,3,t?101:70)
  const belegt=teil(p,'MGL · Belegt')
  for(let j=0;j<=i;j++)box(belegt,akzent,0,6,28-j*11,22,4,5)
  const wahl=teil(p,'MGL · Nächste Kammer')
  for(const s of seiten)box(wahl,white,s*6,6,-31,16,4,6,0,-s*.52)
  felder.push({belegt,wahl})
 }
 // Bei der Prüfung wandert nur die Lupe. Die Trommel dreht sich
 // ausschliesslich mit dem im Spiel gewählten Kammerindex.
 const lupe=teil(q,'MGL · Sichtbügel',-36,46,-146)
 bevel(lupe,iron,-9,-6,0,24,10,57,4)
 for(const s of seiten)box(lupe,K,-25,-16,s*24,9,25,8)
 box(lupe,akzent,-25,-28,0,10,5,56)
 return (g,v,druck,blick)=>{
  let ziel=-1
  for(let j=0;j<6;j++){
   const i=(g.chamber+j)%6
   if(g.chambers[i]==='live'){ziel=i;break}
  }
  felder.forEach(({belegt,wahl},j)=>{
   belegt.visible=g.chambers[j]==='live'
   wahl.visible=j===ziel
  })
  lupe.rotation.z=-.64*blick
 }
}

function sehne(f){
 const {a,q,c,t,beweglich,stoss}=f
 stoss(f,q,30,-12,-72,172,41)
 for(const s of seiten){
  bevel(q,c,30*s,-9,-322,8,34,176,3)
  for(let j=0;j<8;j++)box(q,j===0?mint:iron,35*s,-9,-248-j*21,3,18,t?8:4,-.43)
  // Jede Markierung dreht sich mit ihrer eigenen Umlenkrolle.
  const rand=beweglich(f,a.cams[s<0?0:1],'Bogen · Rollenindex')
  for(let k=0;k<(t?6:3);k++){
   const u=k*PI/3
   box(rand,k?c:mint,33*Math.sin(u),15,33*Math.cos(u),12,3,7,0,u)
  }
 }
 const fenster=beweglich(f,a.kassette,'Bogen · Bolzenleiste',-27,-86,-185)
 bevel(fenster,c,0,0,0,12,35,131,4)
 const deckel=teil(fenster,'Bogen · Kassettenklappe',-7,15,0)
 box(deckel,coal,0,-14,0,5,27,119)
 box(deckel,mint,-3,-14,7,3,4,66)
 for(const s of seiten)box(deckel,mint,-3,-14+s*5,-30,3,4,20,s*.51)
 const bolzen=[]
 for(let i=0;i<4;i++){
  const b=teil(fenster,'Bogen · Ladung '+(i+1),-7,0,-41+i*27)
  box(b,i?mint:gelb,0,-1,0,3,17,9)
  bolzen.push(b)
 }
 f.fenster=fenster
 const licht=teil(q,'Bogen · Lichtpunkte')
 for(const s of seiten){
  bevel(q,coal,s*23,17,-42,10,37,19,4)
  box(licht,mint,s*23,30,-31,8,5,4)
 }
 return (g,v,druck,blick)=>{
  licht.visible=g.laser==='light'||t
  deckel.rotation.z=-1.36*blick
  bolzen.forEach((b,i)=>b.visible=g.mag>i)
 }
}

function kontakt(f){
 const {a,q,c,t,beweglich,stoss}=f
 stoss(f,q,25,-9,-31,109,42)
 const kapsel=beweglich(f,a.payload,'X26 · Kontaktkragen')
 for(const s of seiten){
  bevel(kapsel,c,31*s,0,0,t?10:6,50,t?41:33,3)
  for(let j=0;j<3;j++)box(kapsel,t?K:white,36*s,-13+12*j,0,4,5,21)
 }
 bevel(q,coal,0,9,28,49,39,14,7)
 for(const s of seiten){
  bevel(q,c,s*27,7,13,t?12:9,51,t?46:39,4)
  if(t){
   for(let j=-1;j<=1;j++)box(q,K,s*33,7+j*11,13,4,6,24,-.28)
  }else box(q,white,s*32,6,13,4,29,6)
 }
 const einsatz=teil(q,'X26 · Kartusche')
 for(const s of seiten)barrel(einsatz,gelb,0,37,4,5,s*9)
 f.kartusche=einsatz
 const balken=[]
 for(let i=0;i<4;i++){
  const led=teil(q,'X26 · Ladung '+(i+1))
  box(led,mint,-14+9*i,14,37,6,11,4)
  balken.push(led)
 }
 const rille=teil(q,'X26 · Prüftaste',-31,11,-29)
 box(rille,c,0,0,0,6,13,24)
 for(let j=-1;j<=1;j++)box(rille,white,-4,0,j*6,3,8,3)
 return (g,v,druck)=>{
  rille.position.x=-31+4*druck
  einsatz.visible=!!g.mag&&a.payload.visible
  balken.forEach((p,i)=>p.visible=g.mag/v.cap>i/4)
 }
}

function rotor(f){
 const {a,q,c,t,akzent,beweglich}=f
 // Markierungen folgen dem Drehwinkel des vorhandenen Laufbündels.
 const kranz=beweglich(f,a.bundle,'M134 · Auslaufmarke')
 for(let j=0;j<6;j++){
  const u=j*PI/3,x=Math.sin(u),y=Math.cos(u)
  const z=t?-564:-698
  box(kranz,j===0?akzent:c,64*x,64*y,z,t?38:26,8,24,0,0,-u)
  for(const k of [-9,9])box(kranz,steel,68*x,68*y,z+k,17,4,3,0,0,-u)
 }
 for(const s of seiten){
  bevel(q,c,78*s,43,-155,10,103,184,5)
  for(let j=0;j<8;j++)box(q,j===0?akzent:coal,s*84,34,-232+21*j,5,76,t?11:6,.27)
  if(t)rod(q,c,[s*61,92,-259],[s*63,92,59],10)
 }
 const panel=teil(q,'M134 · Konsole',0,12,117)
 bevel(q,c,0,9,104,144,68,42,10)
 bevel(panel,K,0,0,9,126,51,12,6)
 f.konsole=panel
 const antrieb=[],hitze=[]
 for(let j=0;j<10;j++){
  const x=-49.5+j*11
  box(panel,coal,x,0,15,8,42,4)
  // Nullstriche bleiben auch bei stehendem, kaltem Rotor sichtbar.
  box(panel,j>7?rot:gelb,x,20,18,7,3,3)
  box(panel,mint,x,-20,18,7,3,3)
  for(const [leuchten,name,y,h,farbe] of [[hitze,'Wärme',t?10:4,t?12:23,j>7?rot:gelb],[antrieb,'Rotor',t?-7:-12,t?17:6,mint]]){
   const feld=teil(panel,'M134 · '+name+' '+(j+1),x,y,18)
   box(feld,farbe,0,0,0,7,h,4)
   leuchten.push(feld)
  }
 }
 return (g,v,druck,blick)=>{
  panel.rotation.x=-.36*blick
  for(let j=0;j<10;j++){
   antrieb[j].visible=g.spin>j/10
   hitze[j].visible=g.temp>j/10
  }
 }
}

function konus(q,c,anfang,ende,r1,r2){
 const punkt=(j,r,z)=>[Math.cos(j*PI/12)*r,25+Math.sin(j*PI/12)*r,z]
 for(let j=0;j<24;j++)
  facette(q,c,punkt(j,r1,anfang),punkt(j+1,r1,anfang),punkt(j+1,r2,ende),punkt(j,r2,ende))
}
function werfer(f){
 const {q,a,c,t,beweglich}=f
 // Der Verschluss, die Ladebahn und das hintere Gelenk bleiben frei.
 // Der schmale Schaft und die konische Front enden am Spielmodell.
 barrel(q,coal,25,-171,32,347)
 barrel(q,c,25,-199,38,t?161:196)
 for(const z of [-342,-292,-101,-25])barrel(q,iron,25,z,43,14)
 // Den Kornträger auf dem festen Hals abstützen. Der Ladekopf
 // verschwindet nach dem Schuss, der Ausleger bleibt über seiner Bahn.
 bevel(q,iron,0,89,-386,20,11,101,3)
 for(const s of seiten)rod(q,c,[s*9,85,-368],[s*11,56,-338],6)
 for(const s of seiten){
  bevel(q,iron,s*41,21,-61,19,57,115,8)
  for(let j=0;j<7;j++)box(q,t?iron:leather,s*37,25,-255+21*j,6,40,9,t?.25:0)
  rod(q,coal,[s*26,19,-49],[s*26,102,-49],9)
  rod(q,c,[s*29,33,-135],[s*30,94,-45],6)
  // Die Lamellen liegen neben der Huböffnung.
  for(let j=0;j<7;j++)box(q,c,s*69,17,25+j*45,9,73,38)
  box(q,iron,s*70,85,167,10,12,335)
 }
 bevel(q,iron,0,100,-46,76,16,67,5)
 box(q,coal,0,-19,-236,48,62,57)
 bevel(q,c,0,-62,-236,46,73,46,9)
 for(let j=0;j<6;j++)box(q,K,0,-90+11*j,-236,50,5,49)
 barrel(q,iron,25,342,62,28)
 konus(q,coal,354,393,62,79)
 ring(q,steel,0,25,393,79,5)
 barrel(q,K,25,392,78,5)
 const kopf=teil(q,'RPG · Ladekopf')
 konus(kopf,gruen,-535,-487,10,54)
 konus(kopf,gruen,-487,-408,54,52)
 konus(kopf,iron,-408,-341,52,26)
 barrel(kopf,coal,25,-544,12,24)
 barrel(kopf,t?mint:gelb,25,-443,54,12)
 barrel(kopf,coal,25,-429,54,5)
 const deckel=beweglich(f,a.hatch,'RPG · Luke')
 for(const s of seiten)box(deckel,c,-70+s*52,9,0,19,6,224)
 f.kopf=kopf
 const lampe=teil(q,'RPG · Visierkontrolle')
 for(const s of seiten)box(lampe,t?mint:brass,s*31,97,-12,12,9,5)
 return (g,v,druck,blick)=>{
  const rastung=v.reload?.marks.find(m=>m[1]==='latch')
  const sitzt=g.mag>0&&(!rastung||v.elapsed>=rastung[0])
  kopf.visible=sitzt
  lampe.visible=sitzt
  lampe.position.y=7*blick
 }
}

function signal(f){
 const {q,a,c,t,beweglich,stoss}=f
 stoss(f,q,24,0,-34,66,26)
 if(t){
  // Reflektierende Bänder auf der Rettungsausführung.
  for(const s of seiten){
   bevel(q,c,s*20,-69,11,8,67,35,4,-.17)
   for(const y of [-79,-69,-59])box(q,y===-69?gelb:white,s*24,y,11,4,6,31,-.17)
  }
 }else{
  bevel(q,coal,0,-16,-40,61,16,59,5)
  for(const s of seiten)box(q,c,s*31,-16,-40,4,6,41)
 }
 const p=beweglich(f,a.hinge,'Signal · Schutzrippen')
 for(const z of t?[-92,-67,-44,48,64]:[-92,-78,61])barrel(p,c,27,z,36,10)
 for(const s of seiten){
  box(p,c,s*32,27,3,9,49,84)
  for(let j=0;j<5;j++)box(p,t?white:leather,s*37,27,-32+j*16,4,37,7,.24)
 }
 const tafel=teil(p,'Signal · Symbolträger',-37,27,5)
 bevel(tafel,coal,0,0,0,8,49,57,4)
 const licht=teil(tafel,'Signal · Stern'),rauch=teil(tafel,'Signal · Rauch'),punkt=teil(tafel,'Signal · Standard')
 for(let j=0;j<3;j++)box(licht,gelb,-5,0,0,4,31,5,j*PI/3)
 for(const z of [-12,0,12]){
  box(rauch,white,-5,-8,z,4,16,4,.35)
  box(rauch,white,-5,8,z,4,16,4,-.35)
 }
 cyl(punkt,rot,-5,0,0,11,4,0,0,PI/2)
 return (g,v,druck,blick)=>{
  const k=geladen(g)
  licht.visible=k==='signal'
  rauch.visible=k==='smoke'
  punkt.visible=k==='normal'
  tafel.rotation.z=-.36*blick
 }
}

function vierling(f){
 const {q,a,c,t,akzent,beweglich}=f
 // Die normale Schulterkappe endet hinter dem Wechselblock.
 // Ihre seitlichen Streben gehören mit an das abnehmbare Polster.
 const streben=beweglich(f,a.schulter.pad,'M202 · Schulterholme')
 for(const s of seiten){
  const knick=[s*108,-38,-48]
  rod(streben,coal,[s*96,19,-176],knick,12)
  rod(streben,c,[s*96,121,-176],knick,10)
  rod(streben,iron,[s*96,19,-176],[s*96,121,-176],10)
  rod(streben,coal,knick,[s*28,-41,2],12)
  screw(streben,s*118,-38,-48,7)
  bevel(q,c,94*s,73,-321,13,157,t?249:208,5)
  for(let j=0;j<9;j++)box(q,j%3?coal:akzent,s*102,56,-394+j*20,6,89,12,.31)
  box(q,iron,94*s,56,-52,10,154,99)
 }
 for(const z of [-453,-348,-239])bevel(q,c,0,73,z,201,195,12,13)
 // Die Stirnflächen zwischen den Mündungen lassen alle vier Rohre frei.
 for(const s of seiten)box(q,iron,s*97,73,-482,14,178,59)
 const fach=f.fach=teil(q,'M202 · Prüfklappe',-101,149,-161)
 for(const z of [-32,32])bevel(fach,iron,9,-9,z,32,18,13,3)
 bevel(fach,c,-6,-67,0,15,134,90,7)
 const zeichen=f.fahnen=[]
 for(let j=0;j<4;j++){
  const y=j<2?-34:-92,z=j%2?19:-19
  box(fach,K,-15,y,z,6,46,32)
  const marke=teil(fach,'M202 · Fähnchen '+(j+1),-18,y+17,z)
  bevel(marke,t?mint:akzent,0,-17,0,5,36,26,2)
  for(let k=0;k<=j;k++)box(marke,coal,-3,-7-k*7,0,3,4,15)
  zeichen.push(marke)
 }
 return (g,v,druck,blick)=>{
  fach.rotation.z=-.68*blick
  zeichen.forEach((p,i)=>{
   p.visible=!!g.tubes[i]
   p.rotation.z=-.41*rampe(blick,.18*i,.18*i+.38)
  })
 }
}

function messglas(f){
 const {q,a,c,t,beweglich,stoss}=f
 stoss(f,q,43,5,37,213,65)
 for(const s of seiten){
  bevel(q,c,s*44,-2,-158,9,63,153,4)
  for(let j=0;j<8;j++)box(q,coal,s*50,-8,-212+j*16,4,34,t?9:5,.23)
 }
 const haube=beweglich(f,a.neu.display,'XM25 · Messblende')
 bevel(haube,c,0,23,-3,104,10,201,4)
 for(const s of seiten)bevel(haube,c,46*s,0,-47,9,52,107,4)
 const anzeige=teil(haube,'XM25 · Kontrastanzeige',-49,19,76)
 bevel(anzeige,K,-4,-18,-38,12,43,91,6)
 f.anzeige=anzeige
 const modus=teil(anzeige,'XM25 · Luftmodus',-12,-16,-40)
 box(modus,t?mint:gelb,0,0,0,4,5,38)
 box(modus,t?mint:gelb,0,0,0,4,24,5)
 const nacht=teil(anzeige,'XM25 · Wärmebild')
 for(let i=0;i<7;i++)box(nacht,i>4?rot:mint,-13,-29,-71+i*10,3,5,7)
 return (g,v,druck,blick)=>{
  modus.rotation.x=g.luft?.785:0
  nacht.visible=g.optic==='thermal'
  const einschalten=Math.max(1-v.weight,rampe(v.u,.18,.62))
  const umschalten=1-.82*Math.sin(PI*(v.optic||0))
  nacht.scale.z=.06+.94*einschalten*umschalten
  anzeige.rotation.z=-.91*blick
 }
}

function nagler(f){
 const {a,q,c,t,beweglich}=f
 for(const s of seiten){
  bevel(q,c,37*s,18,-87,10,29,t?171:143,4)
  for(let j=0;j<7;j++)box(q,j===0?white:coal,43*s,18,-52-16*j,3,18,8,.3)
 }
 // Die Fassung folgt der Sicherungsnase, die Skala dem Schlitten.
 const kragen=beweglich(f,a.nose,'Nagler · Sicherungsring')
 for(const z of [-335,-326])barrel(kragen,c,10,z,23,6)
 const schiene=beweglich(f,a.rail,'Nagler · Vorschubskala')
 f.skala=schiene
 const schieber=teil(schiene,'Nagler · Restnägel',-27,-48,0)
 for(const s of seiten)box(schiene,c,s*21,-58,0,8,23,85)
 for(let i=0;i<6;i++)box(schiene,K,-26,-59,-32+i*13,4,10,5)
 box(schieber,mint,0,0,0,5,7,10)
 const knopf=beweglich(f,a.valve,'Nagler · Druckknopf')
 cyl(knopf,c,-18,0,0,17,6,0,0,PI/2)
 box(knopf,K,-22,0,5,3,6,15)
 return (g,v,druck,blick)=>{
  schieber.position.z=-33+66*g.mag/v.cap
  knopf.rotation.x=.78*blick
 }
}

function treiber(f){
 const {a,q,c,t,beweglich,bruestung}=f
 bruestung(f,t?-385:-342,-231,33,37,-27,5,t?'steg':'rippe')
 const stempel=beweglich(f,a.slide,'Setzgerät · Rücklaufmarke')
 bevel(stempel,c,-54,35,-119,27,12,26,6)
 for(const s of seiten)box(stempel,gelb,-60,35+s*7,-119,27,3,15)
 for(const s of seiten){
  bevel(q,c,s*35,-22,-146,9,20,164,4)
  for(const z of [-205,-80])screw(q,s*40,-21,z)
 }
 const sicht=teil(q,'Setzgerät · Skalenfenster',-41,14,-110)
 bevel(sicht,coal,-4,2,22,13,19,146,5)
 for(let j=0;j<8;j++)box(sicht,j%2?steel:gelb,-11,1,-31+j*16,3,j%2?7:13,4)
 f.sicht=sicht
 const zeiger=teil(sicht,'Setzgerät · Stempelweg',-13,0,-30)
 box(zeiger,mint,0,0,0,4,19,7)
 return (g,v,druck,blick)=>{
  zeiger.position.z=-31+a.slide.position.z
  sicht.rotation.z=-.32*blick
 }
}

function tank(f){
 const {a,q,c,t,beweglich,bruestung}=f
 bruestung(f,t?-400:-364,-212,37,36,-26,6,t?'bogen':'loch')
 bevel(q,coal,0,-35,-148,82,20,95,6)
 const ventil=beweglich(f,a.coupling,'Tank · Verschlussring')
 cyl(ventil,iron,0,-2,0,43,16)
 for(const s of seiten)box(ventil,c,s*39,-1,0,13,15,19)
 const kopf=beweglich(f,a.nozzle,'Tank · Ventilring')
 for(let i=0;i<8;i++){
  const u=i*PI/4
  box(kopf,i?c:gelb,40*Math.sin(u),40*Math.cos(u),-11,15,9,41,0,0,-u)
 }
 for(const s of seiten)bevel(q,c,s*37,-4,-31,10,57,92,4)
 const p=teil(q,'Tank · Kontrolltafel',-42,24,-110)
 bevel(p,c,0,0,0,26,49,133,7)
 bevel(p,K,-14,1,1,8,41,126,3)
 f.tafel=p
 const stand=teil(p,'Tank · Füllstand',-20,-6,49)
 box(stand,mint,0,0,-48,5,9,96)
 for(let i=0;i<9;i++)box(p,white,-20,-14,49-i*12,4,i%2?4:7,3)
 const frei=teil(p,'Tank · Bereit'),leer=teil(p,'Tank · Leer')
 box(frei,gelb,-20,11,22,5,6,55)
 for(const s of seiten)box(leer,rot,-20,10,21,5,5,19,s*.74)
 return (g,v,druck,blick)=>{
  const rest=g.mag/v.cap
  stand.visible=rest>0
  stand.scale.z=Math.max(.001,rest)
  frei.visible=!v.reload&&g.mag>=(g.alt?2:1)
  leer.visible=!frei.visible
  p.rotation.z=-.38*blick
 }
}

function eisen(f){
 const {q,c,t,akzent}=f
 for(const z of [-413,-384,-347,-77,58,84])barrel(q,c,-62,z,t?19:17,t?17:8)
 for(const s of seiten){
  bevel(q,c,15*s,-62,-314,6,24,94,3)
  for(let j=0;j<7;j++){
   box(q,t?coal:nickel,s*19,-62,-343+10*j,3,19,5,.36)
   streak(q,j%2?steel:nickel,s*15.2,-65+1.7*j,-481+j*3,37-j,1.6,.23)
   streak(q,iron,s*17,-60-j*1.6,117+j*2,14-j,2,-.3)
  }
 }
 const schlaufe=teil(q,'Bauhof · Handschlaufe',0,-69,71)
 barrel(schlaufe,coal,7,0,22,19)
 for(const s of seiten){
  rod(schlaufe,t?coal:leather,[s*13,0,0],[s*8,-69,75],5)
  rod(schlaufe,c,[s*8,-69,75],[s*5,-88,63],6)
 }
 rod(schlaufe,iron,[-6,-88,63],[6,-88,63],6)
 const schnalle=teil(schlaufe,'Bauhof · Zugschnalle',0,-19,20)
 bevel(schnalle,coal,0,0,0,31,13,18,5)
 box(schnalle,akzent,0,0,9,18,5,3)
 barrel(q,iron,-63,106,19,4)
 const kappe=teil(q,'Bauhof · Gummikappe',0,-66,135)
 Object.assign(f,{kappe,schlaufe,schnalle})
 bevel(kappe,K,0,-2,28,54,37,68,8)
 for(let j=0;j<4;j++)bevel(kappe,j===1?gelb:iron,0,-2,6+j*13,58,41,5,8)
 for(const s of seiten)rod(kappe,coal,[s*18,-4,-5],[s*21,2,-32],3)
 return (g,v,druck,blick)=>{
  const ausschlag=v.view.strike?Math.sin(2*PI*v.view.u):v.weight*Math.sin(PI*v.u*3)
  schlaufe.rotation.x=.68*ausschlag*(v.view.amount??1)-.25*blick
  schlaufe.scale.y=1-.16*blick
  schnalle.position.set(0,-19-12*blick,20+13*blick)
  kappe.visible=t
  kappe.rotation.x=-1.73*blick
 }
}

function platte(f){
 const {a,q,c,t,akzent,beweglich}=f
 // Auch der Werkstattklon trennt Schild und Begleitpistole. Die
 // gesamte Schale mit Riegel bleibt deshalb unter der Schutzplatte.
 a.guard.add(q)
 f.kanten=[]
 for(const s of seiten){
  for(const z of [-31,31]){
   bevel(q,c,144*s,-71,z,60,240,13,9)
   for(let j=0;j<7;j++)box(q,j%2?akzent:coal,144*s,-153+j*25,z*1.23,42,t?14:9,4,0,0,s*.32)
   for(const y of [31,-176])barrel(q,steel,y,z*1.23,7,6,144*s)
  }
  const kante=beweglich(f,a.bars[s<0?0:1],'Schild · Fensterrahmen')
  f.kanten.push(kante)
  for(const z of [-19,19]){
   bevel(kante,c,0,0,z,384,27,9,6)
   for(const x of [-139,-98,98,139])box(kante,t?mint:akzent,x,0,z*1.27,34,7,4)
  }
 }
 if(t)bevel(q,coal,0,-170,-32,296,22,14,6)
 const lampe=teil(q,'Schild · Arbeitsleuchte',0,21,-35)
 bevel(lampe,c,0,0,0,t?178:97,37,28,9)
 const leiste=teil(lampe,'Taschenlampe',0,0,-14)
 for(let i=t?-2:-1;i<=(t?2:1);i++){
  const x=i*29
  barrel(leiste,coal,0,-4,14,17,x)
  barrel(leiste,white,0,-13,11,5,x)
  ring(leiste,nickel,x,0,-15,12,2)
 }
 f.leiste=leiste
 const pruefer=teil(q,'Schild · Prüflampe',-138,6,39)
 box(pruefer,mint,0,0,0,25,10,6)
 return (g,v,druck,blick)=>{
  lampe.visible=g.laser==='light'
  pruefer.visible=lampe.visible
  leiste.rotation.x=-.37*blick
 }
}

function spule(f){
 const {a,q,c,t,beweglich,stoss}=f
 stoss(f,q,30,-7,-65,167,43)
 for(let i=0;i<7;i++)barrel(q,i%3?c:iron,0,-254-38*i,t?26:23,t?24:12)
 for(const s of seiten)rod(q,iron,[s*22,-8,-105],[s*24,-10,-466],4)
 const steg=beweglich(f,a.ladehebel,'Harpune · Zughilfe')
 for(let i=-2;i<=2;i++)cyl(steg,i?c:gelb,i*12,-46,-68,13,9,0,0,PI/2)
 const rand=beweglich(f,a.seilrad,'Harpune · Leuchtring')
 ring(rand,c,-22,0,0,40,5,0,PI/2)
 const segmente=teil(rand,'Harpune · Rollenmarke')
 for(let j=0;j<10;j++){
  const u=j*PI/5
  box(segmente,j===0?gelb:mint,-27,36*Math.cos(u),36*Math.sin(u),5,6,j===0?17:8,u)
 }
 f.rand=rand
 if(t){
  rod(q,steel,[-40,-5,-192],[-37,-2,-461],5)
  for(const z of [-202,-443])box(q,c,-31,-5,z,22,21,21)
 }
 return (g,v,druck,blick)=>{
  steg.rotation.y=.15*blick
  segmente.visible=g.laser==='light'||blick>.4
 }
}
