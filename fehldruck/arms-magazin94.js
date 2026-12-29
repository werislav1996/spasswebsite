import {spannen104} from './arms-spirale104.js'
import {wechselMarken} from './arms-zeit.js'
import {zubringer62} from './arms-serie.js'

function weich(p,a,b){
 const t=Math.min(1,Math.max(0,(p-a)/(b-a)))
 return t*t*(3-2*t)
}
const hub=(p,a,b,c,d)=>weich(p,a,b)*(1-weich(p,c,d))

// Im klaren Magazin holt die Feder nach dem Schuss den Abstand zur
// nächsten Reihe auf. Der Bestand springt an der echten Schussmarke.
// Bei der letzten Patrone läuft nur die leere Zubringerplatte weiter.
function nachruecken(a,g,v){
 const f=a.feeder?.[g.magazine],schacht=f?.schacht
 if(!schacht)return
 const {h,n,oben}=schacht.userData
 const delta=!v.reload&&!v.view.install&&!v.view.menu&&v.mostRecent&&v.age<.086?
  (1-weich(v.age,.004,.086))*Math.min(1,n-f.mag.userData.rest):0
 const weg=delta*h/n
 if(oben)f.rounds.position.z=-weg
 else f.rounds.position.y=-weg
 if(delta)zubringer62(schacht,f.mag.userData.rest+delta)
}

// Das TKB hat drei Schienen. Ein teilweise gefüllter Block verteilt
// den Rest von links nach rechts, wie der Zeichenbereich der Patronen.
function dreifach94(f){
 if(!f?.mag.visible||!Number.isFinite(f.mag.userData.rest))return
 const block=f.block94??=f.mag.getObjectByName('Dreifachzubringer')
 const {schritt,h}=block.userData,n=f.mag.userData.rest
 for(let i=0;i<3;i++){
  const zahl=Math.floor((n+2-i)/3)
  f.round.children[i].visible=zahl>0
  const platte=block.children[i],feder=platte.children[0]
  platte.position.y=-9-zahl*schritt
  const spanne=h-10+platte.position.y
  feder.visible=spanne>0
  feder.scale.y=Math.max(1,spanne)/128
 }
}

export function magazin94(a,g,v){
 if(!a.mag)return
 if(g.magazine==='clear'||g.magazine==='glas101'){
  if(a.id==='tkb059'){
   dreifach94(a.feeder.clear)
   if(a.spare.visible&&a.spareFeeder.clear.mag.visible)dreifach94(a.spareFeeder.clear)
  }else nachruecken(a,g,v)
 }
 const {reload:r,view,rp:p}=v
 const f=a.feeder?.[g.magazine]
 if(f?.links104&&!r&&!view.menu&&!view.install&&v.mostRecent&&v.age>=0&&v.age<.092&&f.mag.userData.rest<v.cap){
  spannen104(f,f.mag.userData.rest,v.cap,1-weich(v.age,.003,.092))
 }
 if(!r||r.fromCase||g.akimbo||view.install||view.menu||view.strike)return
 const {id,magazine:k}=g
 const teller=id==='dp27'&&k==='long'||id==='lewis'&&k==='drum'
 const tank=id==='flamer'&&(k==='long'||k==='light')
 const rad=k==='rad101'
 const breit=!!a.feeder?.[k]?.rechts104
 const rund=rad||!!a.feeder?.[k]?.links104||k==='drum'&&['akm','stgw57','thompson'].includes(id)
 const lang=k==='stick'||k==='long'&&!teller&&!tank
 const kurz=k==='light'&&id==='stgw57'
 const klar=(k==='clear'||k==='glas101')&&(id==='tkb059'||a.feeder?.[k]?.schacht)
 const koppeln=r.kind==='koppeln'
 if(!teller&&!tank&&!rund&&!lang&&!kurz&&!klar&&!koppeln)return
 const m=wechselMarken(koppeln?'koppeln':id)
 if(!m.unlatch||!m.insert||!m.lock)return
 const vor=p<m.lock
 // Erst den Sitz entlasten, dann führen. Bei der Übernahme gehen
 // Ersatz- und Hauptmodell an derselben Rastmarke ineinander über.
 const rueck=hub(p,m.unlatch-.086,m.unlatch-.018,m.unlatch,m.unlatch+.065)
 const schwenk=hub(p,m.out+.035,m.insert-.089,m.insert-.078,m.lock-.045)
 const ein=hub(p,m.insert-.088,m.lock-.019,m.lock,m.lock+.046)
 const rast=hub(p,m.lock,m.lock+.028,m.lock+.036,m.lock+.089)
 const oben=teller||id==='g11'||id==='bren'
 const hoehe=rund||teller?2.7:lang?2.2:kurz?1.2:1.7
 const druck=hoehe*(rueck+ein*.69-rast*.42)
 const achse=oben?-1:1
 const gehalten=vor&&!koppeln?a.spare:a.mag
 if(vor&&a.mag.visible){
  if(id==='s18'||id==='fg42')a.mag.position.x+=hoehe*rueck
  else a.mag.position.y+=achse*hoehe*rueck
 }
 if(gehalten?.visible){
  const weg=vor?hoehe*ein*.69:druck
  if(id==='s18'||id==='fg42')gehalten.position.x+=weg
  else gehalten.position.y+=achse*weg
  // Das breite Magazin schwenkt erst nach dem Freikommen des
  // Schachts. Die Stützhände lesen anschliessend die neuen Matrizen.
  if(teller)gehalten.rotation.y+=(id==='dp27'?-.28:.19)*schwenk
  else if(tank)gehalten.rotation.y+=(k==='long'?.19:-.09)*schwenk
  else if(rund){
   if(breit){
    gehalten.rotation.y+=.24*schwenk
    gehalten.position.x-=a.side*13*schwenk
    gehalten.position.y-=achse*16*schwenk
   }else if(rad){
    // Die Nabe bleibt auf der Laufachse. Die Hand dreht die breite
    // Trommel erst nach dem Freikommen der Lippen zum Schacht.
    gehalten.rotation.z+=(id==='fern'?.13:id==='sg550'?-.22:-.17)*schwenk
    gehalten.position.y-=(id==='fern'?5:9)*schwenk
   }else{
    gehalten.rotation.x+=(id==='akm'?-.21:id==='thompson'?.09:-.14)*schwenk
    gehalten.position.z-=(id==='akm'?15:9)*schwenk
   }
  }else if(lang||kurz){
   gehalten.rotation.z+=(kurz?.086:id==='eagle'?-.12:-.17)*schwenk
   gehalten.position.y-=(kurz?4:12)*schwenk
  }else if(koppeln)gehalten.rotation.y+=.09*schwenk*(r.initialZweitAktiv?-1:1)
 }
 v.griff94={rueck,ein,rast,schwenk,oben,rund,lang,kurz,koppeln,tank,teller,breit}
}

export function finger94(v,main,off){
 const {rueck,ein,rast,schwenk,oben,rund,lang,kurz,koppeln,tank,teller,breit}=v.griff94
 const [mittel,ring,klein]=off.glieder
 const seite=oben?-1:1
 const breite=rund||teller||tank
 // Der Daumen löst die Rastung, die Stützhand zieht erst danach.
 main.daumen.rotation.x-=.26*rueck
 main.glieder[1].ende.rotation.y+=.10*rueck
 off.daumen.rotation.y+=seite*(.18*rueck-.12*ein)
 off.druck.rotation.y+=(koppeln?.22:.13)*schwenk-.16*rast
 mittel.mitte.rotation.z+=seite*(breite?.13:.06)*schwenk
 ring.ende.rotation.y+=(lang?.23:kurz?.074:.14)*ein-.12*rast
 klein.mitte.rotation.y+=(breite?.18:lang?.15:.08)*ein-.12*rast
 if(koppeln){
  off.g.rotateY((v.reload.initialZweitAktiv?-1:1)*.16*schwenk)
  klein.ende.rotation.y-=.26*schwenk
 }else if(teller||tank){
  off.g.rotateY(seite*.17*schwenk)
  off.daumen.rotation.x-=.25*ein
 }else if(breit){
  off.g.rotateY(-.17*schwenk)
  off.daumen.rotation.x-=.23*ein
  klein.ende.rotation.y+=.18*schwenk
 }else if(rund||lang)off.g.rotateZ((rund?.13:-.11)*schwenk)
}
