// Physische Anzeigen. Nur die vorhandenen Schalt- und Ladezustände lesen,
// damit Vorschau, Wiederholung und Handmodell dieselben Stellungen zeigen.
import {group,box,bevel,barrel,ring,PI,K,iron,steel,coal,brass,white} from './arms-mesh.js'
import {fireModes,capacity} from './ausruestung.js'

const mint=0x79efc0,gelb=0xffba42,rot=0xff543d
function seite(p){
 const q=group(p)
 q.rotation.y=-PI/2
 return q
}
// Die Feuerart wird beim Druck auf B gebucht. Bis zum Einrasten fährt
// der Schalter von der vorherigen Stufe zur bereits markierten Wahl.
function schalter(id,hebel,marken){
 const arten=fireModes(id)
 return (g,v)=>{
  const i=arten.indexOf(g.fireMode),m=v.waffe.mode
  const t=m?.id===id?Math.max(0,Math.min(1,(v.t-m.start)/m.duration)):1
  const vorher=(i+arten.length-1)%arten.length
  for(let j=0;j<marken.length;j++)marken[j].visible=j===i
  hebel(vorher+(i-vorher)*t*t*(3-2*t),v)
 }
}
function spas(p){
 p.position.set(-37,4,-3)
 const q=seite(p)
 bevel(q,iron,0,0,0,81,36,20,6)
 bevel(q,K,0,0,10,74,31,4,4)
 box(q,steel,0,-6,12,63,3,2)
 // Doppelpfeil für den Repetierweg, einzelne Patrone für Halbautomatik.
 box(q,gelb,-21,7,13,19,3,2)
 for(const s of [-1,1])for(const r of [-1,1])
  box(q,gelb,-21+s*8,7+r*2.4,13,8,3,2,0,0,-s*r*.76)
 bevel(q,mint,22,7,13,14,7,3,2)
 box(q,white,13,7,13,3,10,3)
 const marken=[-21,21].map((x,i)=>{
  const m=group(q,x,0,13)
  box(m,i?mint:gelb,0,0,0,23,3,2)
  return m
 })
 const knopf=group(q,0,-7,15)
 knopf.name='SPAS-12 · Riegel'
 bevel(knopf,steel,0,0,0,21,12,6,3)
 for(const x of [-6,0,6])box(knopf,x?coal:white,x,0,4,3,10,3)
 return schalter('spas',i=>knopf.position.x=42*i-21,marken)
}
function an94(p){
 p.position.set(-38,0,-83)
 const q=seite(p)
 barrel(q,iron,0,0,31,22)
 barrel(q,K,0,11,29,3)
 ring(q,steel,0,0,13,29,1.8)
 const marken=[mint,gelb,rot].map((c,i)=>{
  const f=group(q)
  f.rotation.z=(1-i)*1.11
  for(let j=0;j<=i;j++)box(f,c,(j-i/2)*5,22,13,3,8,2)
  const m=group(f,0,15,14)
  box(m,c,0,0,0,12,3,3)
  return m
 })
 const zeiger=group(q,0,0,15)
 zeiger.name='AN-94 · Impulswähler'
 bevel(zeiger,brass,0,3,0,8,20,5,3)
 box(zeiger,white,0,10,3,6,4,2)
 // Nur der Hauptlauf bewegt den Bolzen. Auch mit der letzten Patrone
 // zählt die tatsächliche Schussfolge der abgekürzten Zweiersalve.
 const bolzen=group(q)
 bolzen.name='AN-94 · Impulsbolzen'
 barrel(bolzen,steel,0,-2,6,14)
 barrel(bolzen,gelb,0,5,4,2)
 return schalter('an94',(i,v)=>{
  zeiger.rotation.z=(1-i)*1.11
  bolzen.position.z=v.mostRecent?.under?17:17+6*Math.max(0,1-v.age/.094)
 },marken)
}
// Bei der Übergabe kann jedes Handmodell eine andere Magazinart und
// Füllung tragen. Die eingeblendete Zuführung enthält beide Informationen.
function halter(a,p,mag,teile){
 const traeger=group(p)
 traeger.name=mag===a.mag?'AA-12 · Magazinmarke':'AA-12 · Ersatzmarke'
 const q=seite(traeger)
 bevel(q,iron,0,0,0,63,28,12,5)
 bevel(q,K,0,0,6,59,23,3,3)
 for(let i=0;i<=8;i++)box(q,i?i===8?mint:steel:rot,i*6-24,7,8,2,i%4?3:6,2)
 const band=group(q,-24,-3,8)
 box(band,mint,24,0,0,48,6,2)
 const schieber=group(q,0,-3,10)
 schieber.name='AA-12 · Schieber'
 bevel(schieber,brass,0,0,0,7,14,5,2)
 box(schieber,white,0,0,3,3,11,2)
 const leer=group(q,0,-3,9)
 leer.name='AA-12 · Leer'
 for(const i of [-1,1])box(leer,rot,0,0,0,16,4,3,0,0,i*PI/4)
 return ()=>{
  traeger.visible=mag.visible
  if(!mag.visible)return
  traeger.position.copy(mag.position).sub(p.position)
  traeger.quaternion.copy(mag.quaternion)
  for(const t of teile){
   if(!t.mag.visible)continue
   // Am Aussenrand der Trommeln unterhalb der bisherigen Rollenfenster,
   // beim Bogenmagazin entlang der Krümmung auf Höhe des Zubringers.
   q.position.set(...t.sitz)
   q.rotation.set(t.winkel,-PI/2,t.neigung,'ZXY')
   const n=t.mag.userData.rest
   const anteil=n/t.max
   band.visible=n>0
   band.scale.x=anteil||1
   schieber.position.x=48*anteil-24
   leer.visible=!n
   break
  }
 }
}
function fuellmarke(a,p){
 // Tangential unter dem Rollenfenster, damit dieses in der Modernisierung
 // weder den Schieber noch das Kreuz bei leerer Trommel verdeckt.
 const rolle=(x,y,r)=>[x-r*Math.cos(.83),y-r*Math.sin(.83),0,0,.83]
 const sitze={
  standard:[-23,-84,0],long:[-23,-119,0],clear:[-23,-75,0],
  curve:[-23,-102,-9,.3],drum:rolle(0,-128,85),twin:rolle(-63,-111,63)
 }
 const teile=typen=>Object.entries(typen).map(([magazine,{mag}])=>{
  const [x,y,z,winkel=0,neigung=0]=sitze[magazine]
  return {mag,sitz:[x,y,z],winkel,neigung,max:capacity({id:a.id,magazine})}
 })
 const magazin=halter(a,p,a.mag,teile(a.feeder))
 const ersatz=halter(a,p,a.spare,teile(a.spareFeeder))
 return ()=>{
  p.position.set(...a.magHome)
  magazin()
  ersatz()
 }
}
// Unabhängige Anzeige am Gehäuse. Solange kein Magazin im Schacht
// sitzt, steht der Zeiger bei null. Das Ersatzmagazin hat seine eigene Marke.
function trommelfenster(a,p){
 p.position.set(-37,5,-117)
 const q=seite(p)
 barrel(q,coal,0,0,27,21)
 ring(q,steel,0,0,11,25,2)
 barrel(q,K,0,11,23,3)
 for(let i=0;i<=8;i++){
  const u=(i-4)*.55
  barrel(q,i?i===8?mint:brass:rot,19*Math.cos(u),13,i%4?2:3,2,19*Math.sin(u))
 }
 const zeiger=group(q,0,0,15)
 zeiger.name='AA-12 · Schachtzeiger'
 bevel(zeiger,mint,0,6,0,5,19,5,2)
 barrel(zeiger,steel,0,3,5,3)
 return (g,v)=>{
  // Kurz vor dem Einrasten steht der alte Kasten schon wieder auf
  // Schachthöhe, liegt aber seitlich neben dem Ersatzmagazin.
  const sitzt=a.mag.visible&&Math.abs(a.mag.position.y-a.magHome[1])<26&&Math.abs(a.mag.position.x-a.magHome[0])<16
  zeiger.rotation.z=2.2-4.4*(sitzt?Math.min(1,g.mag/v.cap):0)
 }
}
export function anzeige35(a,p,k){
 if(a.id==='aa12'&&k==='marke')return fuellmarke(a,p)
 let zeichne
 if(a.id==='spas'&&k==='modus')zeichne=spas(p)
 else if(a.id==='an94'&&k==='modus')zeichne=an94(p)
 else if(a.id==='aa12'&&k==='fenster')zeichne=trommelfenster(a,p)
 else return
 const sitz=p.position.clone()
 return (g,v)=>{p.position.copy(sitz);zeichne(g,v)}
}
