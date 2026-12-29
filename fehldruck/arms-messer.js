// Die Klinge hat ihren Ursprung an der Parierstange. Der Hauptgriff
// liegt auf derselben Achse, das Heft des Wurfmessers folgt dem Wurf.
import {PI,K,coal,iron,steel,nickel,wood,leather,brass,box,cyl,barrel,rod,ring,oval,bevel,facette,screw,streak} from './arms-mesh.js'
import {belag} from './werkstatt-belag.js'
import {form} from './arms-form31.js'
import {teil} from './arms-serie.js'
const seiten=[-1,1],dunkel=0x353d40,stoff=0x58604c

export function messerKlinge(p,wurf){
 const l=wurf?148:190,h=wurf?12:15
 for(const s of seiten){
  // Der Grat läuft ohne Spalt bis zur Spitze aus.
  const a=[0,0,-l],b=[4*s,0,-l*.65],c=[4*s,0,0]
  for(const v of seiten){
   const d=[0,h*v,-l*.65],e=[0,(h-1)*v,0]
   const farbe=s===v?steel:nickel
   if(s!==v){facette(p,farbe,a,b,d);facette(p,farbe,b,c,e,d)}
   else{facette(p,farbe,a,d,b);facette(p,farbe,b,d,e,c)}
  }
  if(wurf)streak(p,iron,s*4.1,0,-46,67,2)
 }
 bevel(p,iron,0,0,-6,12,h*2,11,3)
 if(!wurf){
  for(let i=0;i<6;i++)box(p,coal,0,14,-21-i*9,7,3,5)
  return
 }
 bevel(p,coal,0,0,1,17,32,8,4)
 bevel(p,steel,0,0,4,18,28,3,1)
 // Die beiden Zwingen liegen ausserhalb der Öffnungen des
 // Skelettgriffs. Der mittlere Steg gehört zur gewählten Griffschale.
 for(const z of [8,86])bevel(p,iron,0,0,z,12,18,10,5)
 ring(p,steel,0,0,94,8,3,0,PI/2)
}

function wurftraeger(a){
 const {neu:f,body:b,height:y}=a
 f.reserve=[]
 f.halter=[]
 // Der Träger wächst mit dem gewählten Satz. Freie Plätze bleiben
 // beim Entnehmen offen, ihre Messer werden erst beim Einlegen sichtbar.
 for(let j=0;j<4;j++){
  const i=j+1,x=-4*i,v=y-39*i,z=-76+7*i
  const k=teil(b,'Reserveklinge',x,v,z)
  k.rotation.x=-.095*i
  messerKlinge(k,true)
  f.reserve.push(k)
  const q=teil(b,'Trägerfach',x,v,z)
  rod(q,leather,[14,-7,17],[18,42,10],8)
  rod(q,iron,[12,-7,17],[16,42,10],4)
  bevel(q,leather,0,1,16,27,30,15,6)
  for(const s of seiten)screw(q,s*13,1,16,4)
  f.halter.push(q)
 }
 f.nachschub=teil(b,'Nachschubklinge')
 messerKlinge(f.nachschub,true)
 f.nachschub.visible=false
 a.off=[-28,-36,-53]
}

export function messerBau(a){
 const {body:b,neu:f,height:y}=a
 a.messer=true
 if(a.id==='throwing')return wurftraeger(a)
 a.off=[-23,-6,-71]
 // Die Hülse läuft auf dem Mantel und gleitet beim Nachladen bis
 // über den vorderen Rand des Heftes zurück.
 barrel(b,iron,y,-29,14,151)
 barrel(b,K,y,-102,12,6)
 for(const z of [-89,-84])barrel(b,steel,y,z,16,3)
 f.muffe=teil(b,'Spannhülse',0,y,-95)
 barrel(f.muffe,coal,0,0,20,24)
 for(const i of seiten)ring(f.muffe,steel,0,0,i*9,20,2)
 for(let j=0;j<10;j++){
  const t=j*PI/5
  barrel(f.muffe,iron,19*Math.cos(t),0,2,15,19*Math.sin(t))
 }
}

// Griffstück und Handschutz behalten auch bei den Gehäusevarianten
// ihren Sitz. Die Beschläge ändern sich mit der gewählten Ausführung.
export function messerBeschlag(q,a,k){
 const alt=k==='klassik112',offen=k==='frei112'
 const c=alt?wood:k==='modern112'?0x253339:offen?0x36516b:coal
 const rand=alt?brass:offen?nickel:steel,y=a.height
 if(a.id==='throwing'){
  bevel(q,c,0,y,-60,28,31,17,6)
  for(const s of seiten){
   screw(q,s*14,y,-60,4)
   box(q,rand,14*s,y+8,-60,2,3,13)
  }
  return
 }
 // Die Parierstange ist an beiden Enden gerundet und reicht weit
 // über den Griff hinaus. Das Fangriemenauge bleibt frei.
 bevel(q,c,0,y,-74,33,57,12,6)
 for(const s of seiten){
  cyl(q,c,0,y+s*27,-74,7,27,0,0,PI/2)
  screw(q,14*s,y+27,-74,3)
  screw(q,14*s,y-27,-74,3)
 }
 barrel(q,rand,y,-65,20,5)
 barrel(q,c,y,43,21,14)
 barrel(q,rand,y,37,21,3)
 bevel(q,c,0,y,53,15,21,11,4)
 ring(q,iron,0,y,62,8,3,0,PI/2)
 if(offen)for(const s of seiten)rod(q,c,[0,y+27*s,-74],[0,y+17*s,39],3)
}

function heft(q,k,wurf){
 const muster=belag(wurf?'throwing':'blade')
 const c=({wood,leather,rubber:K,tape:stoff,skeleton:iron,contour:dunkel,struktur:muster.basis})[k]??(wurf?dunkel:0x414746)
 const r=wurf?10:18,h=wurf?12:19,start=wurf?8:14,ende=wurf?86:114
 if(k==='skeleton'){
  for(const s of seiten)rod(q,iron,[0,9*s,8],[0,9*s,86],4)
  for(const z of [20,48,76])bevel(q,steel,0,0,z,14,26,9,4)
 }else{
  form(q,c,[[start,0,r,h],[start+6,0,r+1,h+1],[start+18,0,r,h-1],
   [ende-20,0,r,h-1],[ende-6,0,r+1,h+1],[ende,0,r,h]])
 }
 for(const s of seiten){
  if(k==='wood'){
   for(let j=-1;j<=1;j++)streak(q,j?leather:0xc98a55,(r+.2)*s,j*4,(start+ende)/2,ende-start-36,1.2,j*.05)
  }else if(k==='tape'||k==='leather'){
   for(let j=0;j<7;j++)box(q,k==='tape'?0x787761:0x87402a,s*r,0,start+10+j*(ende-start-20)/6,3,h*1.57,6,.39)
  }else if(k==='struktur'){
   const z=(start+ende)/2,l=ende-start-20
   box(q,muster.flaeche,r*s,0,z,3,h*1.34,l)
   for(const v of seiten)box(q,muster.dunkel,(r+1.5)*s,h*v*.55,z,1,1.2,l-2)
   for(let j=0;j<11;j++){
    const x=start+14+j*(l-8)/10
    box(q,muster.dunkel,(r+1.7)*s,0,x,1,6,3)
    box(q,muster.hell,(r+2)*s,0,x,1,1.4,4,.54)
   }
  }else if(k==='rubber'){
   for(let j=0;j<7;j++)for(let i=-1;i<=1;i++)
    box(q,dunkel,r*s,h*i*.43,start+11+(ende-start-23)*j/6+i*2,3,4,4,.64)
  }else if(k==='contour'){
   for(let j=0;j<4;j++)oval(q,K,r*s,0,31+j*21,2,h*.6,7)
  }else if(k==='factory'){
   for(let j=0;j<(wurf?6:9);j++)box(q,coal,r*s,0,28+j*9,3,h*1.43,4,.15)
  }
  for(const z of [start+8,ende-8])screw(q,(k==='skeleton'?7:r+1)*s,0,z,2.7)
 }
 if(!wurf)for(const z of [18,109])barrel(q,coal,0,z,21,5)
}

// Nur ein Satz Griffschalen wird pro Variante gebacken. Die Einsätze
// des Trägers teilen seine Geometrie und folgen ihren eigenen Gelenken.
export function messerGriff(p,a,k){
 const wurf=a.id==='throwing'
 if(wurf)a.neu.ladung.add(p)
 else p.position.set(0,a.height,-76)
 heft(p,k,wurf)
}
export function griffkopien(a,p){
 if(!a.neu.reserve)return
 const f=a.neu
 f.hefte??={}
 const k=p.userData.griff
 if(f.heft===k)return
 f.heft=k
 if(!f.hefte[k])f.hefte[k]=[...f.reserve,f.nachschub].map(q=>{
  const kopie=p.clone()
  kopie.name='Reserveheft'
  delete kopie.userData.griff
  q.add(kopie)
  return kopie
 })
 for(const [typ,teile] of Object.entries(f.hefte))for(const q of teile)q.visible=typ===k
}
