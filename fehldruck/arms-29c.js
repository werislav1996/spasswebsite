// 2.9c · Flinten, Werfer und Werkzeuge. Die starre Schale wird mit dem
// Gehäuse gebacken. Jeder bewegliche Beschlag bleibt am ursprünglichen
// Gelenk, inklusive der beiden Magazine während des Handwechsels.
import {PI,K,coal,iron,steel,nickel,white,red,brass,wood,leather,group,box,barrel,cyl,rod,ring,bevel,screw,wear,streak,legend,bake} from './arms-mesh.js'
import {teil,klarsicht} from './arms-serie.js'
import {farbe,zeichen} from './arms-ladung.js'
import {loadTypes} from './munition.js'
import {capacity} from './ausruestung.js'
import {suppressorLength,suppressorSize} from './arms-punkte.js'

const T=globalThis.THREE,seiten=[-1,1],R=PI/2
const mint=0x6ee2c8,gelb=0xf5bc37,rost=0xc96228,blau=0x354657,nebel=0x7cb3b8,oliv=0x526047
const rampe=(t,a,b)=>{const x=Math.min(1,Math.max(0,(t-a)/(b-a)));return x*x*(3-2*x)}
const pruefen=v=>v.weight*rampe(v.u,.23,.4)*(1-rampe(v.u,.59,.76))
const geladen=g=>g.mag?g.rounds?.[0]??'normal':null
const kreis=new T.CylinderGeometry(1,1,1,32)
const folie=new T.MeshBasicMaterial({color:nebel,transparent:true,opacity:.24,depthWrite:false})
function deckel(p,x,y,z,r,d){
 const glas=new T.Mesh(kreis,folie)
 glas.name='Transparenter Deckel'
 glas.position.set(x,y,z)
 glas.scale.set(r,d,r)
 glas.rotation.x=R
 glas.renderOrder=2
 p.add(glas)
}
function mit(f,parent,name,...pos){
 const p=teil(parent,name,...pos)
 p.visible=false
 f.gelenke.push(p)
 return p
}
function proMagazin(f,a,keys,fn){
 for(const typen of [a.feeder,a.spareFeeder]){
  for(const k of keys){
   const t=typen[k]
   if(!t)continue
   const p=mit(f,t.mag,'Beschlag · '+k)
   fn(p,k,t.mag,capacity({id:a.id,magazine:k}))
  }
 }
}
function blende(f,a){
 const p=mit(f,a.leuchte,'Leuchtenschutz')
 const holz=a.id==='w1897',breit=a.id==='spas'||a.id==='shockwave'
 const w=breit?37:32
 bevel(p,holz?wood:breit?blau:iron,0,0,26,w,32,62,7)
 ring(p,holz?brass:nickel,0,0,-9,16,1.8)
 for(const s of seiten){
  for(let j=0;j<4;j++)box(p,holz?leather:coal,s*w/2,0,7+j*9,3,21,4,.28)
  screw(p,s*w/2,0,48,3)
 }
}
function haube(f,a,key='dot'){
 const fenster=a.sights[key].g
 const p=mit(f,fenster,'Visierhaube')
 const klein=fenster.name==='Mikro-Rotpunkt'
 const w=klein?28:key==='reflex'?29:35,h=klein?21:key==='reflex'?26:27
 for(const s of seiten){
  bevel(p,blau,w*s,0,-4,6,h*2,42,3)
  box(p,f.frei?mint:gelb,w*s,-6,17,4,11,3)
  for(const z of [-16,8])screw(p,(w+3)*s,-11,z,3)
 }
 bevel(p,coal,0,h,-4,w*2+4,6,44,2)
}
function daempfer(f,a){
 if(!f.frei)return
 const {id}=a,p=mit(f,a.can,'Dämpfermantel · '+id)
 const l=suppressorLength(id),{width:w,height:h,offsetY:y}=suppressorSize(id)
 const eckig=['pump','benelli','striker','shockwave'].includes(id)
 if(eckig){
  const b=w+(id==='pump'?18:12),d=id==='shockwave'?l*.62:l-36
  bevel(p,id==='striker'?oliv:blau,0,y-2,-l/2,b,h+4,d,9)
  for(const s of seiten){
   const n=id==='pump'?8:id==='shockwave'?3:5
   for(let i=0;i<n;i++){
    const z=-l/2+(i-(n-1)/2)*(d-31)/n
    if(id==='pump'){
     cyl(p,steel,s*b/2,y,z,7,2,0,0,R)
     cyl(p,K,s*(b/2+1),y,z,5,2,0,0,R)
    }else box(p,coal,b/2*s,y-2,z,4,h*.62,6,.25)
   }
   bevel(p,coal,0,y-2,-l/2+s*(d/2-6),b+4,h+6,11,6)
  }
 }else if(id==='spas'){
  bevel(p,0x51454a,0,y,-l/2,w+4,h+2,l-45,7)
  for(const s of seiten){
   for(let i=0;i<7;i++)box(p,iron,(w/2+3)*s,y,-42-i*12,3,32,6,-.18)
   klarsicht(p,s*(w/2+5),y,-76,2,36,95)
  }
 }else{
  const n=id==='w1897'?11:id==='ksg'?3:6
  barrel(p,id==='w1897'?iron:blau,0,-l*.5,w/2+1,l*.78)
  for(let j=0;j<n;j++)barrel(p,j===1?brass:coal,0,-l*(.18+.64*j/(n-1)),w/2+4,id==='ksg'?14:7)
  if(id==='six12')for(const s of seiten)bevel(p,blau,s*w/2,0,-l*.4,10,w*.84,l*.95,4)
 }
}
// Jede Sorte besitzt dieselbe Farbe und dasselbe Symbol wie die
// Spielmunition. Erst die tatsächlich geladene Patrone gibt die Anzeige frei.
function sorten(f,a,p,wert,bauen=zeichen){
 const auswahl=loadTypes(a.id).map(k=>{
  const feld=teil(p,'Ladungsfeld · '+k)
  bauen(feld,k)
  return {feld,k}
 })
 f.anzeigen.push((g,v)=>{
  const typ=wert(g,v)
  for(const o of auswahl)o.feld.visible=typ===o.k
 })
}
function leiter(f,a){
 const {g,dx,oben,kurz}=a.sights.ladder
 const p=mit(f,g,'Kontrastleiter'),x=dx+3,h=oben+36
 for(const s of seiten){
  bevel(p,blau,s*x,h/2-30.5,0,5,h,15,2)
  for(const y of kurz?[-10,0,10]:[-16,0,16])box(p,y?white:gelb,s*(x-2),y,9,8,3,2)
 }
 box(p,steel,0,oben+4,0,x*2+6,5,16)
}
function m79(q,a,f){
 // Der Scharnierbogen bleibt frei. Beide Visierfüsse enden über der
 // festen hinteren Gehäusehälfte und nicht auf dem Kipplauf.
 for(const s of seiten)rod(q,iron,[s*28,15,-11],[s*22,54,-47],6)
 bevel(q,blau,0,53,-47,59,15,43,4)
 leiter(f,a)
 // Das Klappvisier dreht sich um die untere Querstrebe. Die Optik
 // selbst ist auch Teil der Serie und wird beim Ausbau zurückgestellt.
 const visor=a.sights.ladder.g
 const [y,z]=a.werk29c.ruhelage??=[visor.position.y,visor.position.z]
 function schwenken(winkel){
  visor.rotation.x=winkel
  visor.position.y=y+29*(Math.cos(winkel)-1)
  visor.position.z=z+29*Math.sin(winkel)
 }
 f.anzeigen.push((g,v)=>schwenken(-.77*pruefen(v)))
 f.ausbau=()=>schwenken(0)
 const h=mit(f,a.hinge,'M79 · Einzelverschluss')
 for(const s of seiten){
  bevel(h,blau,37*s,33,57,9,35,63,3)
  screw(h,42*s,34,48,5)
  box(h,gelb,42*s,40,67,2,3,24)
 }
 const p=teil(q,'M79 · Ladeklappe',-35,7,-14)
 bevel(p,coal,-3,0,-24,11,34,53,4)
 klarsicht(p,-10,0,-25,3,24,37)
 const feld=teil(p,'Sichtfenster',-9,0,-25)
 feld.rotation.y=-R;feld.scale.setScalar(1.35)
 sorten(f,a,feld,geladen)
 if(f.frei){
  cyl(q,steel,-38,7,-14,5,39)
  f.anzeigen.push((g,v)=>p.rotation.y=Math.max(pruefen(v),Math.abs(a.hinge.rotation.x))*1.14)
 }
}
function rpg(q,a,f){
 const optik=mit(f,a.sights.scope.g,'RPG · Objektivschutz')
 for(const z of [-45,44])ring(optik,blau,0,0,z,31,5)
 for(const s of seiten)box(optik,iron,s*32,1,-1,6,19,97)
 const fuss=teil(q,'RPG · Visierträger',0,91,-43)
 bevel(fuss,coal,0,4,0,67,29,58,5)
 for(const s of seiten){
  rod(fuss,iron,[s*32,-26,9],[s*26,9,-9],6)
  screw(fuss,s*34,5,0,4)
 }

 leiter(f,a)
 for(const s of seiten){
  bevel(q,oliv,51*s,26,-141,10,76,121,4)
  for(let i=0;i<11;i++)box(q,i%2?leather:coal,56*s,24,-93-i*10,3,67,5,.14)
  for(const z of [-81,-202])bevel(q,iron,53*s,26,z,9,84,14,4)
 }
 const p=teil(q,'RPG · Prüfrahmen',-52,61,-24)
 bevel(p,coal,0,0,0,17,47,64,5)
 const feld=teil(p,'Prüffeld',-9,0,0)
 feld.rotation.y=-R;feld.scale.setScalar(1.9)
 sorten(f,a,feld,geladen)
 if(f.frei){
  const rand=teil(p,'Ladung bestätigt')
  for(const s of seiten){
   box(rand,mint,-10,s*22,0,3,4,59)
   box(rand,mint,-10,0,s*29,3,44,4)
  }
  f.anzeigen.push((g,v)=>{
   const rastung=v.reload?.marks.find(m=>m[1]==='latch')
   rand.visible=g.mag>0&&(!rastung||v.elapsed>=rastung[0])
   p.rotation.y=.33*pruefen(v)
  })
 }
}
function signal(q,a,f){
 const p=mit(f,a.hinge,'Signal · Prägung')
 for(const s of seiten){
  bevel(q,f.frei?rost:0xecc58d,s*18,-67,9,9,66,33,4,-.19)
  for(let i=0;i<4;i++)box(q,leather,s*23,-47-i*11,9,2,3,20)
  for(let i=0;i<3;i++)box(p,white,s*31,27,-57-i*9,3,17,3,.41)
 }
 const band=teil(q,'Signal · Handschlaufe',0,-92,23)
 for(const s of seiten)rod(band,leather,[0,0,0],[s*15,-46,24],3)
 rod(band,leather,[-15,-46,24],[15,-46,24],3)
 f.anzeigen.push((g,v)=>band.rotation.x=.33*Math.sin(v.u*PI*3)*v.weight-.41*a.hinge.rotation.x)
 const feld=teil(p,'Signal · Farbring',0,27,-29)
 sorten(f,a,feld,g=>Math.abs(a.hinge.rotation.x)<.02?geladen(g):null,(o,k)=>{
  barrel(o,farbe[k],0,0,33,15)
  if(f.frei){
   // Selbstleuchtendes Material, keine zusätzliche Lichtquelle.
   const licht=new T.Mesh(new T.TorusGeometry(33,2,6,24),new T.MeshBasicMaterial({color:farbe[k]}))
   o.add(licht)
  }
 })
}
function feldnummer(p,n,breite){
 const maske=[119,36,93,109,46,107,123,37,127,111]
 const ziffern=String(n)
 for(let j=0;j<ziffern.length;j++){
  const x=(j-(ziffern.length-1)/2)*breite*1.29,b=breite,h=b*.22
  const teile=maske[Number(ziffern[j])]
  for(let i=0;i<3;i++)if(teile&(1<<(i*3)))box(p,white,x,(1-i)*b,0,b,h,h)
  for(let i=0;i<2;i++)for(let k=0;k<2;k++)if(teile&(1<<(i*3+k+1)))
   box(p,white,x+(k-.5)*b,(.5-i)*b,0,h,b,h)
 }
}
function milKammern(q,a,f){
 bevel(q,coal,0,45,-35,58,26,56,5)
 for(const s of seiten)box(q,oliv,s*27,37,-47,7,30,63)
 leiter(f,a)
 const rad=mit(f,a.trommel,'MGL · Kammerkranz')
 if(f.frei)deckel(rad,0,0,0,94,116)
 for(let i=0;i<6;i++){
  const u=PI*i/3
  const platz=teil(rad,'Trommelfeld '+(i+1),86*Math.sin(u),86*Math.cos(u),0)
  platz.rotation.z=-u
  bevel(platz,iron,0,0,0,39,6,93,3)
  const schild=teil(platz,'Kammernummer',0,4,-24)
  schild.rotation.x=-R
  feldnummer(schild,i+1,11)
  if(f.frei){
   const feld=teil(platz,'Kammersymbol',0,5,11)
   feld.rotation.x=-R;feld.scale.setScalar(1.37)
   sorten(f,a,feld,g=>g.chambers[i]==='live'?g.chamberLoads[i]:null)
  }else for(const s of seiten)box(platz,gelb,16*s,4,0,2,3,72)
 }
 for(const s of seiten)bevel(q,oliv,33*s,28,-32,9,23,96,4)
}
function vierling(q,a,f){
 const p=teil(q,'M202 · Statusfeld',-98,82,3)
 cyl(q,steel,-99,82,3,9,152)
 // Der Verschlussblock läuft in der Mitte aus, die Schulterauflage
 // wird über zwei aussen liegende Holme getragen.
 const stock=mit(f,a.schulter.pad,'M202 · Schulterholme')
 for(const s of seiten){
  rod(stock,blau,[s*80,9,-38],[s*28,-41,2],12)
  rod(stock,iron,[s*80,133,-38],[s*28,-9,5],10)
 }
 bevel(p,coal,-7,0,-72,14,139,144,6)
 for(let i=0;i<4;i++){
  const y=i<2?31:-31,z=i%2?-41:-103
  bevel(p,iron,-16,y,z,6,54,54,3)
  legend(p,'0'+(i+1),-21,y+11,z,58,20,-R)
  const an=teil(p,'Status Rohr '+(i+1),-21,y-11,z)
  box(an,mint,0,0,0,4,9,39)
  const aus=teil(p,'Rohr frei '+(i+1),-21,y-11,z)
  for(const s of seiten)box(aus,rost,0,0,0,4,23,5,s*.79)
  f.anzeigen.push(g=>{an.visible=!!g.tubes[i];aus.visible=!an.visible})
 }
 if(f.frei){
  klarsicht(p,-25,0,-72,2,125,131)
  f.anzeigen.push((g,v)=>p.rotation.y=1.15*Math.max(pruefen(v),v.loading))
 }
}
function messgeraet(q,a,f){
 const p=mit(f,a.neu.display,'XM25 · Instrumentenhaube')
 for(const s of seiten){
  bevel(q,blau,43*s,3,-88,9,56,185,4)
  for(let j=0;j<8;j++)box(q,iron,s*49,3,-33-j*16,5,25,8,-.32)
  bevel(p,blau,s*44,0,62,7,54,88,3)
  box(p,mint,s*44,4,108,5,17,3)
 }
 bevel(p,coal,0,27,64,97,6,95,2)
 const klappe=teil(p,'Messmodus',-45,5,92)
 bevel(klappe,coal,-6,0,-44,12,39,94,5)
 const luft=teil(klappe,'Luft'),direkt=teil(klappe,'Direkt')
 for(const [feld,text,c] of [[luft,'LUFT',mint],[direkt,'DIREKT',gelb]]){
  legend(feld,text,-13,0,-56,66,21,-R)
  if(feld===luft)ring(feld,c,-14,0,-16,8,2,0,R)
  else box(feld,c,-14,0,-16,3,6,17)
 }
 f.anzeigen.push((g,v)=>{
  luft.visible=!!g.luft;direkt.visible=!g.luft
  if(f.frei)klappe.rotation.y=1.2*pruefen(v)
 })
}
// Optische Füllstände an den realen, auch teilweise geladenen Magazinen.
// Der Hauptkasten und das Wechselmagazin haben getrennte .rest-Werte.
function skala(f,p,name,hoehe,wert,c=mint){
 const bahn=teil(p,name)
 bevel(bahn,K,0,0,0,22,hoehe+8,6,2)
 for(let i=0;i<=4;i++)box(bahn,steel,8,hoehe*(i/4-.5),4,5,2,2)
 const zeiger=teil(bahn,'Pegel',-3,-hoehe/2,4)
 box(zeiger,c,0,hoehe/2,0,8,hoehe,3)
 klarsicht(bahn,0,0,7,22,hoehe+4,2)
 f.anzeigen.push(g=>{
  const n=wert(g)
  zeiger.visible=n>0
  zeiger.scale.y=Math.max(.001,n)
 })
 return bahn
}
function traeger(q,a,f){
 const p=teil(q,'870 · Patronenhalter',-37,3,-91)
 bevel(p,blau,0,0,0,15,58,155,5)
 for(let i=0;i<7;i++){
  const z=63-21*i
  cyl(p,K,-9,0,z,10,43)
  for(const y of [-13,13])cyl(p,iron,-9,y,z,11,6)
  const h=teil(p,'Platz '+(i+1),-9,0,z)
  cyl(h,rost,0,0,0,10.5,59)
  cyl(h,brass,0,29,0,11,9)
  cyl(h,coal,0,34,0,5,2)
  f.anzeigen.push(g=>h.visible=g.mag>i)
 }
}
function remington(q,a,f){
 blende(f,a);daempfer(f,a)
 if(!f.frei)traeger(q,a,f)
 const p=mit(f,a.pump,'870 · Leuchtenhandschutz',0,-22,-315)
 for(const s of seiten){
  bevel(p,f.frei?blau:iron,s*32,0,0,10,45,167,5)
  box(p,gelb,s*37,14,0,3,4,145)
  for(let j=0;j<10;j++)box(p,coal,s*38,-3,-62+j*14,3,27,6,-.22)
  if(f.frei)bevel(q,blau,31*s,0,-84,9,44,163,3)
 }
}
function franchi(q,a,f){
 blende(f,a);daempfer(f,a)
 const k=teil(q,'SPAS · Betriebsart',-36,4,-39)
 cyl(k,steel,0,0,0,13,11,0,0,R)
 const h=teil(k,'Modusschalter')
 bevel(h,brass,-7,0,-19,7,8,39,3)
 box(h,white,-10,0,-33,3,8,4)
 for(const i of seiten)box(k,i>0?gelb:mint,0,i*15,-32,7,6,12)
 f.anzeigen.push(g=>h.rotation.x=g.fireMode==='pump'?.44:-.44)
 if(!f.frei)for(const s of seiten){
  bevel(q,coal,s*22,33,-119,14,11,187,3)
  for(let i=0;i<9;i++)box(q,mint,s*29,34,-191+i*18,3,4,12)
 }
 const p=mit(f,a.pump,'SPAS · Pumpgriff',0,-36,-352)
 for(const s of seiten){
  bevel(p,f.frei?blau:iron,s*35,0,0,10,f.frei?61:24,184,5)
  for(let i=0;i<8;i++)box(p,K,s*40,0,-69+i*19,3,f.frei?39:18,8,.29)
  if(f.frei)box(p,gelb,s*40,19,0,3,4,149)
 }
}
function doppelspeicher(q,a,f){
 blende(f,a);daempfer(f,a)
 const schlitten=mit(f,a.neu.pumpe,'KSG · Handschutz')
 for(const s of seiten){
  bevel(schlitten,blau,s*47,8,0,9,16,134,4)
  for(let i=0;i<6;i++)box(schlitten,steel,s*52,6,-51+20*i,3,14,5,.25)
 }
 // Die Röhren zählen unabhängig. Auch die nicht angewählte Röhre
 // behält beim Umschalten ihren tatsächlichen Vorrat.
 const p=teil(q,'KSG · Röhrenfenster',-44,3,66)
 bevel(p,coal,0,0,0,9,62,126,4)
 for(let i=0;i<2;i++){
  const y=i?13:-13,c=i?gelb:mint
  for(let j=0;j<7;j++){
   const z=-41+j*15
   const an=teil(p,'Röhre '+(i?'B':'A')+' · '+(j+1),-6,y,z)
   if(i){
    box(p,K,-5,y,z,3,18,12)
    box(an,c,-1,0,0,3,15,8,.17)
   }else{
    cyl(p,K,-5,y,z,7,3,0,0,R)
    cyl(an,c,-1,0,0,5,3,0,0,R)
   }
   f.anzeigen.push(g=>an.visible=g.ksg.rohre[i].length>j)
  }
 }
 const wahl=teil(p,'KSG · Wahlschieber',-7,0,-55)
 box(wahl,white,0,0,0,4,19,5)
 f.anzeigen.push(g=>wahl.position.y=g.ksg.aktiv?13:-13)
 if(f.frei)klarsicht(p,-10,0,0,3,57,123)
}
function schiene(q,z){
 bevel(q,coal,0,-13,z,45,43,142,8)
 for(let i=0;i<8;i++)box(q,iron,0,-34,z-53+15*i,47,10,10)
 for(const s of seiten)bevel(q,blau,s*23,-9,z,9,29,119,4)
}
function usas(q,a,f){
 schiene(q,-336)
 haube(f,a)
 for(const s of seiten){
  bevel(q,f.frei?oliv:blau,s*36,4,-145,9,59,126,5)
  for(let j=0;j<5;j++)box(q,iron,s*41,8,-185+20*j,4,34,9,.2)
 }
 proMagazin(f,a,['box','standard','long'],(p,k,mag,n)=>{
  if(k==='box'){
   klarsicht(p,0,-74,0,46,120,77)
   const anzeige=skala(f,p,'USAS · Kastenfenster',91,()=>mag.userData.rest/n)
   anzeige.position.set(-24,-71,0);anzeige.rotation.y=-R
   return
  }
  const r=n===20?98:78
  const rad=teil(p,'USAS · Trommelhaube',0,-r-19,0)
  ring(rad,f.frei?brass:steel,0,0,69,r-11,4)
  if(f.frei)deckel(rad,0,0,69,r-9,4)
  const anzeige=skala(f,rad,'USAS · Trommelfenster',r,()=>mag.userData.rest/n,gelb)
  anzeige.position.set(-r-4,0,0);anzeige.rotation.y=-R
  const zeiger=teil(rad,'Restzeiger',0,0,71)
  box(zeiger,gelb,0,r-11,0,13,15,6)
  f.anzeigen.push((g,v)=>{
   zeiger.rotation.z=(mag.userData.rest/n-1)*PI*1.74
   if(f.frei)rad.rotation.z=.45*pruefen(v)
  })
 })
}
function atchisson(q,a,f){
 schiene(q,-318)
 haube(f,a)
 for(const s of seiten){
  bevel(q,f.frei?iron:blau,s*34,-15,-145,11,36,163,4)
  box(q,gelb,s*40,-8,-136,3,4,95)
  for(const z of [-203,-87])screw(q,s*40,-17,z,4)
 }
 proMagazin(f,a,['drum','twin'],(p,k,mag,n)=>{
  const paar=k==='twin',r=paar?61:83,y=paar?-111:-128
  if(paar)bevel(p,blau,0,y+31,0,132,22,99,6)
  for(const s of paar?seiten:[-1]){
   const rad=teil(p,'AA-12 · Rollenhaube',paar?s*63:0,y,0)
   const c=s>0?gelb:mint
   deckel(rad,0,0,58,r-4,4)
   ring(rad,blau,0,0,57,r-6,5)
   for(let j=0;j<8;j++){
    const u=PI*j/4
    box(rad,steel,(r-7)*Math.sin(u),(r-7)*Math.cos(u),62,5,11,4,0,0,-u)
   }
   const anzeige=skala(f,rad,'AA-12 · Füllfenster',r*1.23,()=>mag.userData.rest/n,c)
   anzeige.position.set(0,0,64)
   const rand=skala(f,rad,'Rollenstand',r*.89,()=>mag.userData.rest/n,c)
   rand.position.set(s*(r+7),0,0)
   rand.rotation.y=s*R
   for(const z of [-22,20])box(rad,c,r*s,-5,z,6,34,5)
  }
 })
 // Das Griffziel wird im Anschluss von der Handanimation gelesen.
 // Die gemeinsamen Aufnahmedaten der übrigen Varianten bleiben unverändert.
 const [x,y,z]=a.holds.twin,unten=[x,y-19,z]
 f.anzeigen.push(g=>{if(f.frei&&g.magazine==='twin')a.magHold=unten})
}
function benelli(q,a,f){
 blende(f,a);daempfer(f,a);haube(f,a)
 const schaft=mit(f,a.teleskop,'Benelli · Teleskopauflage')
 for(const s of seiten){
  bevel(schaft,coal,s*19,-9,85,12,28,141,5)
  for(let j=0;j<5;j++)box(schaft,iron,s*25,-7,41+j*19,3,21,7,.26)
  bevel(q,f.frei?blau:coal,s*29,0,-143,9,44,154,4)
  for(let i=0;i<6;i++)box(q,steel,s*34,10,-179+i*15,2,15,6,-.31)
 }
}
function tradition(q,a,f){
 blende(f,a);daempfer(f,a);haube(f,a)
 const p=mit(f,a.neu.pumpe,'1897 · Holzeinlage')
 for(const s of seiten){
  bevel(p,wood,27*s,0,0,9,38,124,4)
  for(let j=0;j<7;j++)streak(p,leather,32*s,14-j*5,0,101,2,.03*j)
  bevel(q,iron,27*s,3,-94,8,33,107,4)
  screw(q,31*s,1,-62)
 }
 if(f.frei){
  const stock=mit(f,a.schulter.stumpf,'1897 · Schulterbügel')
  for(const s of seiten)rod(stock,steel,[s*15,-9,18],[s*15,-16,110],8)
  bevel(stock,wood,0,-7,79,51,22,89,8)
  bevel(stock,coal,0,-23,116,48,66,22,6)
  for(const s of seiten)screw(stock,26*s,-11,87,5)
 }
}
function mossberg(q,a,f){
 blende(f,a);daempfer(f,a)
 const p=mit(f,a.neu.pumpe,'590 · Pumpenbrücke')
 const band=mit(f,a.neu.pumpe.getObjectByName('Handschlaufe'),'590 · Schlaufenpolster')
 for(const s of seiten){
  bevel(p,f.frei?blau:iron,s*28,1,0,8,41,148,4)
  for(let i=0;i<7;i++)box(p,steel,s*33,3,-54+i*18,3,23,6,-.23)
  bevel(q,blau,27*s,8,-99,8,27,122,4)
  if(f.frei){
   rod(p,blau,[s*26,14,-59],[s*29,32,-32],6)
   rod(p,blau,[s*26,14,59],[s*29,32,32],6)
   bevel(p,blau,s*28,32,0,12,13,76,4)
  }
 }
 bevel(band,rost,0,-71,0,32,12,85,3)
 for(let i=-2;i<=2;i++)box(band,gelb,0,-77,i*16,31,3,5)
}
function striker(q,a,f){
 haube(f,a,'reflex');daempfer(f,a)
 const p=mit(f,a.neu.walze,'Striker · Zwölferkranz')
 if(f.frei)deckel(p,0,0,0,77,91)
 for(let i=0;i<12;i++){
  const u=i*PI/6,x=70*Math.sin(u),y=70*Math.cos(u)
  const platz=teil(p,'Striker · Platz '+(i+1),x,y,0)
  platz.rotation.z=-u
  bevel(platz,coal,0,1,0,23,6,81,3)
  const nummer=teil(platz,'Index',0,5,11)
  nummer.rotation.x=-R
  feldnummer(nummer,i+1,8)
  const feld=teil(platz,'Segment',0,5,-17)
  box(feld,i%3?mint:gelb,0,0,0,17,3,23)
  f.anzeigen.push(g=>feld.visible=i<g.mag)
 }
 for(const s of seiten)bevel(q,oliv,29*s,16,-27,9,32,76,3)
}
function kassette(q,a,f){
 daempfer(f,a)
 for(const s of seiten){
  bevel(q,blau,29*s,-6,-173,11,37,128,4)
  for(let j=0;j<5;j++)box(q,iron,36*s,-9,-124-j*21,3,26,11,.21)
  if(f.frei)bevel(q,coal,s*28,22,-278,12,51,136,4)
 }
 proMagazin(f,a,['standard','stern75','wabe80'],(p,k,mag)=>{
  const t=teil(p,'SIX12 · Kassettenring')
  for(let i=0;i<6;i++){
   const u=i*PI/3
   const feld=teil(t,'Kassettenplatz '+(i+1),51*Math.sin(u),51*Math.cos(u),0)
   feld.rotation.z=-u
   box(feld,iron,0,1,0,21,6,64)
   const an=teil(feld,'Sichtmarke')
   box(an,mint,0,5,0,11,3,43)
   f.anzeigen.push(g=>an.visible=mag.userData.rest>(i+6-(mag.parent===a.mag?g.spent:0))%6)
  }
 })
}

function nagler(q,a,f){
 const skala=mit(f,a.needle.parent,'Druckskala')
 ring(skala,steel,0,0,14,24,3)
 for(let i=-5;i<=5;i++){
  const u=i*.42
  box(skala,i>2?red:i<0?mint:gelb,22*Math.sin(u),22*Math.cos(u),17,3,6,3,0,0,-u)
 }
 const stift=mit(f,a.needle,'Manometernadel')
 box(stift,red,0,9,3,3,18,2)
 const nase=mit(f,a.nose,'Schutzbacken')
 for(const s of seiten){
  bevel(nase,blau,s*19,-2,-312,13,19,52,4)
  for(let i=0;i<4;i++)streak(nase,nickel,s*26,-8+i*3,-313+i,21,1.3,.19)
  wear(nase,s*26,3,-311,45,99+s)
  bevel(q,gelb,s*37,-17,-58,7,25,104,3)
 }
 const buegel=mit(f,a.supports.guard,'Bügelfassung')
 for(const s of seiten){
  rod(buegel,rost,[s*47,-64,17],[s*47,-68,70],10)
  for(let j=0;j<4;j++)barrel(buegel,K,-66,29+j*10,11,4,s*47)
 }
 if(!f.frei)return
 const p=mit(f,a.nagelrolle.getObjectByName('Nagelrolle'),'Rollendeckel')
 deckel(p,0,0,0,60,97)
 const rad=teil(p,'Restmarkierung')
 for(const s of seiten){
  ring(p,blau,0,0,s*48,54,4)
  box(rad,gelb,0,31,s*50,6,41,3)
  barrel(rad,rost,48,s*52,6,5)
 }
 f.anzeigen.push(()=>{
  const geo=a.rollenNaegel.children[0].geometry
  const anteil=a.rollenNaegel.visible?Math.min(1,geo.drawRange.count/geo.index.count):0
  rad.rotation.z=(1-anteil)*PI*1.8
 })
}
function bolzen(q,a,f){
 for(const s of seiten){
  bevel(q,coal,s*33,-16,-161,18,37,86,6)
  for(let j=0;j<5;j++)box(q,rost,s*42,-16,-131-j*14,5,32,6,.21)
  bevel(q,iron,s*19,-66,8,11,73,37,4,-.16)
  for(let j=0;j<5;j++)box(q,K,s*25,-46-j*9,7,4,5,33)
 }
 const p=teil(q,'Bolzen · Deckel',-41,9,-25)
 cyl(q,iron,-40,7,-24,7,51)
 bevel(p,blau,-6,0,-38,10,45,78,4)
 const fenster=teil(p,'Bolzenart',-12,0,-38)
 fenster.rotation.y=-R;fenster.scale.setScalar(2)
 sorten(f,a,fenster,geladen)
 if(f.frei){
  klarsicht(p,-16,0,-38,3,42,65)
  f.anzeigen.push((g,v)=>p.rotation.y=1.27*Math.max(pruefen(v),v.loading))
  proMagazin(f,a,['standard','light','long','extra','coil'],(p,k,m,n)=>{
   const u=skala(f,p,'Kassettenstand',61,()=>m.userData.rest/n,gelb)
   u.rotation.y=-R
   u.position.set(k==='coil'?-56:-22,k==='coil'?-92:-39,0)
  })
 }
}
function schlauch(q,a,f){
 const achse=new T.Vector3(0,0,-1),richtung=new T.Vector3()
 const von=new T.Vector3(),bis=new T.Vector3(),knick=new T.Vector3(-62,-41,-271)
 const segmente=[0,1].map(i=>{
  const p=teil(q,'Ummantelung '+(i+1))
  barrel(p,coal,0,-.5,10,1)
  for(let j=1;j<11;j++)barrel(p,j%5?iron:gelb,0,-j/11,11,.048)
  return p
 })
 function stueck(p,x,y){
  p.position.copy(x)
  richtung.subVectors(y,x)
  p.scale.z=richtung.length()
  p.quaternion.setFromUnitVectors(achse,richtung.normalize())
 }
 // Beide Enden sitzen auf ihren Gelenken. Der weiche Mittelbogen
 // bewegt sich beim Entriegeln des Tanks mit der Kupplung.
 f.anzeigen.push(()=>{
  von.set(-46,0,-4).applyQuaternion(a.coupling.quaternion).add(a.coupling.position)
  bis.set(-36,-8,6).applyQuaternion(a.nozzle.quaternion).add(a.nozzle.position)
  knick.y=-41-24*Math.sin(a.coupling.rotation.y)
  stueck(segmente[0],von,knick);stueck(segmente[1],knick,bis)
 })
}
function flamme(q,a,f){
 for(const s of seiten){
  rod(q,iron,[s*21,11,44],[s*21,-21,149],11)
  rod(q,coal,[s*21,-24,44],[s*21,-57,149],10)
 }
 bevel(q,coal,0,-38,148,67,75,23,8)
 schlauch(q,a,f)
 for(const s of seiten){
  bevel(q,blau,s*30,7,-281,18,49,121,5)
  for(let j=0;j<7;j++)box(q,iron,s*39,8,-233-j*16,6,36,8,.24)
 }
 const kappe=mit(f,a.nozzle,'Wärmeschutz')
 for(let i=0;i<8;i++){
  const u=i*PI/4
  box(kappe,rost,41*Math.sin(u),41*Math.cos(u),-11,12,8,52,0,0,-u)
 }
 proMagazin(f,a,['standard','light','long'],(p,k,mag,n)=>{
  const r=n===50?39:n===80?45:52,h=n===50?95:n===80?136:184
  const anzeige=skala(f,p,'Tankfenster',h-21,()=>mag.userData.rest/n,gelb)
  anzeige.rotation.y=-R
  anzeige.position.set(-r-7,-17-h/2,-12)
 })
 const warnung=teil(q,'Tankwarnung',-43,38,-20)
 bevel(warnung,iron,0,0,0,43,9,26,3)
 const zeiger=teil(warnung,'Warnfahne')
 bevel(zeiger,rost,0,22,0,31,34,8,3)
 box(zeiger,white,0,25,5,5,16,3)
 box(zeiger,white,0,12,5,5,4,3)
 if(f.frei){
  klarsicht(q,-48,52,-38,71,63,5)
  for(const s of seiten)rod(q,iron,[-48+34*s,23,-38],[-48+34*s,84,-38],4)
  bevel(q,iron,-48,82,-38,78,8,12,3)
 }
 f.anzeigen.push((g,v)=>zeiger.rotation.x=-1.48*rampe(g.mag/v.cap,.08,.25))
}
function eisen(q,a,f){
 for(const s of seiten){
  for(let i=0;i<7;i++){
   streak(q,nickel,s*15,-69+2*i,-472+i*4,48-i,2,.11*i)
   streak(q,steel,s*16,-65+i,149+i,16,1.5,-.09*i)
  }
 }
 if(!f.frei){
  for(const z of [-71,-244]){
   barrel(q,coal,-62,z,27,12)
   barrel(q,rost,-62,z,28,4)
  }
  for(const s of seiten){
   rod(q,blau,[s*15,-62,-256],[s*37,-104,-232],7)
   rod(q,iron,[s*37,-104,-232],[s*37,-105,-141],7)
   rod(q,blau,[s*37,-105,-141],[s*15,-62,-128],7)
  }
  return
 }
 for(const z of [-21,-186])for(let i=0;i<9;i++)barrel(q,i%3?gelb:coal,-62,z-43+11*i,22,9)
 for(const z of [-431,-407,-291,85,110])barrel(q,white,-62,z,17,11)
 const marke=teil(q,'Rettungsmarke',-17,-69,-278)
 ring(marke,nickel,0,-7,0,8,2,0,R)
 bevel(marke,gelb,0,-37,0,6,47,34,3)
 for(const s of seiten){
  box(marke,coal,s*4,-36,0,2,25,7)
  box(marke,coal,s*4,-36,0,2,7,24)
 }
 f.anzeigen.push((g,v)=>{
  const ausschlag=v.view.strike?Math.sin(v.view.u*PI*2):v.weight*Math.sin((v.u-.46)*11)
  marke.rotation.x=-.44*a.body.rotation.x+.82*ausschlag*v.view.amount
  marke.rotation.z=-.35*a.body.rotation.z-.16
 })
}
function schild(q,a,f){
 const c=f.frei?gelb:mint
 for(const [i,kante] of a.bars.entries()){
  const b=mit(f,kante,'Sichtkante '+(i+1))
  for(const s of seiten){
   bevel(b,coal,0,0,s*18,375,27,8,3)
   for(let j=0;j<6;j++)box(b,c,-124+j*50,0,s*23,24,5,3,0,0,.23)
  }
 }
 const riemen=mit(f,a.trager,'Schild · Polsterung')
 for(const s of seiten){
  rod(riemen,blau,[s*43,13,-3],[s*43,-96,109],10)
  for(let j=0;j<5;j++)box(riemen,leather,s*43,-23-14*j,36+14*j,24,8,16,-.79)
 }
 if(!f.frei)return
 const platte=mit(f,a.guard,'Schild · Signalfeld')
 for(const s of seiten){
  bevel(platte,gelb,-130,-37,s*31,48,126,8,5)
  for(let i=0;i<5;i++)box(platte,K,-130,-83+i*23,s*36,48,10,4,0,0,.31)
 }
 const lampe=mit(f,a.extras.light,'Arbeitsblende')
 bevel(lampe,gelb,0,0,1,41,46,68,9)
 ring(lampe,nickel,0,0,-47,19,3)
 const schlitten=mit(f,a.slide,'Schild · Signalkante')
 for(const s of seiten){
  bevel(q,blau,s*23,-11,-52,6,17,129,2)
  box(schlitten,s<0?gelb:mint,s*24,12,-73,4,14,106)
 }
}
function leine(q,a,f){
 for(const s of seiten){
  bevel(q,blau,s*30,-12,-91,11,37,107,5)
  for(let i=0;i<8;i++)box(q,coal,s*35,-9,-47-12*i,5,32,6,.19)
 }
 const p=mit(f,a.seilrad,'Spulenmarken')
 for(let i=0;i<12;i++){
  const u=i*PI/6
  box(p,i%3?white:gelb,-25,35*Math.cos(u),35*Math.sin(u),4,9,4,u)
 }
 const rahmen=mit(f,a.seilrad.parent,'Leinenfenster')
 const pegel=teil(rahmen,'Restleine',-30,0,0)
 cyl(pegel,gelb,0,0,0,28,6,0,0,R)
 const boje=teil(rahmen,'Boje aktiv',-34,0,0)
 ring(boje,rost,0,0,0,12,4,0,R)
 box(boje,white,0,0,0,5,28,5)
 box(boje,white,0,-8,0,5,5,26)
 if(f.frei){
  const glas=teil(rahmen,'Rollenhaube',-40,0,0)
  glas.rotation.y=-R
  deckel(glas,0,0,0,43,4)
  ring(glas,blau,0,0,0,44,4)
  for(const s of seiten)bevel(glas,iron,0,39*s,-11,14,15,25,3)
 }
 f.anzeigen.push((g,v,w,s)=>{
  // Auslaufen und Bergen haben entgegengesetzte Drehrichtungen. Ein
  // misslungener Einholversuch setzt im Spiel keine Einholzeit.
  const ab=v.mostRecent?rampe(v.age,0,.35):0
  const ein=w.einholZeit==null?0:rampe(v.t-w.einholZeit,0,.35)
  a.seilrad.rotation.x=4*PI*(ein-ab)+.7*pruefen(v)
  boje.visible=!!s?.beacon?.boje&&s.beacon.until>v.t
  const h=s?.harpunen?.at(-1)
  // Der Anteil bezieht sich auf die 55 m Einholreichweite. Die
  // Leine läuft bei einer geborgenen oder abgelaufenen Harpune zurück.
  const dist=h?.bis>v.t?Math.hypot(h.x-s.p.x,h.y-s.p.y-(s.p.eye??1.65),h.z-s.p.z):0
  const rest=Math.max(.05,1-dist/55)
  pegel.scale.set(1,rest,rest)
 })
}

const bauart={
 pump:remington,gl:m79,rocket:rpg,flare:signal,sechser:milKammern,rotation:usas,quad:vierling,
 spas:franchi,aa12:atchisson,xm25:messgeraet,ksg:doppelspeicher,nail:nagler,rivet:bolzen,flamer:flamme,
 bar:eisen,shield:schild,harpoon:leine,benelli,w1897:tradition,striker,shockwave:mossberg,six12:kassette
}
export function bau29c(a){
 if(Object.hasOwn(bauart,a.id))a.werk29c={}
}
export function rahmen29c(q,a,key){
 if(!a.werk29c||key!=='modern29c'&&key!=='frei29c')return
 const f=a.werk29c[key]={frei:key==='frei29c',gelenke:[],anzeigen:[]}
 bauart[a.id](q,a,f)
 for(const teil of f.gelenke)bake(teil)
}
export function pose29c(a,g,v,w,s){
 const formen=a.werk29c
 if(!formen)return
 const f=formen[g.gehaeuse]
 if(formen.aktiv!==f){
  if(formen.aktiv){
   formen.aktiv.ausbau?.()
   for(const p of formen.aktiv.gelenke)p.visible=false
  }
  if(f)for(const p of f.gelenke)p.visible=true
  formen.aktiv=f
 }
 if(f)for(const anzeigen of f.anzeigen)anzeigen(g,v,w,s)
}
