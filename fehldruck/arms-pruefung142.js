// Zusatzgriffe werden auf die bestehende Prüfung gelegt. Die individuellen
// Gesten, Gurtdeckel, Trommeln und Werkstattmarken behalten ihre Zeitachse.
import {huelse} from './auswurf.js'
import {teil} from './arms-serie.js'
import {coal,nickel,brass,red,barrel,oval,box,steel} from './arms-mesh.js'
const ramp=(x,a,b)=>{const u=Math.max(0,Math.min(1,(x-a)/(b-a)));return u*u*(3-2*u)}
const hub=(x,a,b,c,d)=>ramp(x,a,b)*(1-ramp(x,c,d))
export function pruefbau142(a){
 const {id,fenster:f}=a
 // Bei Gurtwaffen ist die erste Patrone bereits an der Zuführung
 // sichtbar. An Kippläufen und Trommeln bleiben die echten Kammern aktiv.
 if(!f||a.neu?.gurt||a.gurtDeckel||a.port||id==='f2000')return
 const {laenge:d,durchmesser,typ}=huelse(id)
 const r=Math.min(13,durchmesser*.43)
 // Die Unterauswürfe liegen unter zwei Ladeklappen. Beim Ankippen
 // führt die erhöhte Lippe die Patrone bis zum äusseren Klappenrand.
 const lippe=id==='ksg'?8:id==='neostead'?7:id==='snake'?9:0
 const p=a.prueffenster=teil(f,'Patronenlager',lippe,0,0)
 if(lippe){
  box(p,coal,-lippe*.5,0,0,lippe,durchmesser+2,d)
  for(const s of [-1,1])box(p,steel,0,s*durchmesser*.49,0,2,2,d)
 }
 p.visible=false
 const q=a.chamber=teil(p,'Lagerpatrone',1-r*.63,0,-2)
 barrel(q,typ==='rot'?red:brass,0,0,r,d*.71)
 barrel(q,nickel,0,.344*d,r+1,3)
 oval(q,typ==='rot'?coal:0xbc6b34,0,-.364*d,r*.75,r*.75,d*.16)
 a.pruefweg142=Math.min(45,d*.54)
 a.pruefradius142=r
}
export function pruefpose142(a,g,v,check){
 const {body,side,id}=a
 const port=a.prueffenster
 if(port)port.visible=false
 if(!check||v.reload||v.view.install||v.view.strike||g.stand142)return
 const {u,weight,paar,erste,letzte,raised}=check
 const n=side<0?g.left:g.mag
 const wert=n/v.cap
 const schwer=a.gurtDeckel||a.neu?.gurt
 const griff=a.magHome?.[1]<-74
 const schaft=a.magHome?.[2]>48
 const oben=a.magHome?.[1]>12
 // Kurzer Gegenblick auf das Standfenster. Die Seite richtet sich nach
 // Schacht und Hand. Bei fast leerem Magazin bleibt der Blick länger.
 const blick=paar?raised*weight:weight*hub(u,erste-.12,erste+.009,letzte-.078,letzte+(wert<.2?.09:.013))
 const reduz=v.view.reduced?0:v.view.amount
 if(a.mag&&!v.wirbel){
  const drehen=schwer?-.057:oben?-.079:schaft?.098:griff?.132:.088
  const last=(.48+.52*wert)*blick*reduz
  body.rotation.z+=side*drehen*last
  body.position.y+=(oben?-4:griff?13:6)*last
  body.position.z+=(schaft?-14:schwer?-6:8)*last
 }
 if(!port)return
 const ende=Math.min(.69,letzte)
 const rollen=weight*(paar?raised:hub(u,ende-.04,ende+.11,.848,.976))
 const pruefen=weight*(paar?raised:hub(u,ende+.023,ende+.114,.833,.927))
 port.visible=pruefen>.45
 a.chamber.visible=n>0
 a.chamber.position.z=-4+3*pruefen
 if(a.slide)a.slide.position.z=Math.max(a.slide.position.z,pruefen*a.pruefweg142)
 // Seitliche Auswürfe werden zum Spieler geschwenkt. Obenliegende
 // Klappen brauchen nur eine Neigung. Der leere Schacht bleibt dunkel.
 // Die Detailprüfung des Kit II übernimmt in diesem Takt die Kamera.
 if(!paar&&!v.wirbel&&!v.view.reduced&&g.detail!=='plus'){
  const hinten=a.fenster.position.z>0
  const quer=a.fenster.position.x
  const neigung=rollen*reduz
  body.rotation.y+=neigung*((quer>0?-.48:quer<0?.66:.34)-body.rotation.y)
  body.rotation.x+=neigung*((quer?-.18:a.fenster.position.y<0?-.56:.54)-body.rotation.x)
  body.position.x+=neigung*((hinten?29:-77)-body.position.x)
  body.position.z+=neigung*((hinten?-579:griff?-343:-482)-body.position.z)
  body.position.y+=neigung*(-35-body.position.y)
  v.verschluss142=rollen
 }
}
export function pruefhand142(a,v,off,track){
 // Beim Tomahawk hält die zweite Hand noch den Stiel. Der Kontrollblick
 // auf die Pistole darf sie nicht vom rotierenden Beil zum Schlitten lösen.
 if(!v.verschluss142||!a.slide||v.view.menu||v.beilGriff)return
 const kurz=a.magHome?.[1]<-74
 if(a.neu?.zug)track(off.g,a.neu.zug,-9,0,0,.08,.14,.19,v.verschluss142)
 else track(off.g,a.slide,kurz?-23:-31,12,kurz?-9:-82,.18,-.11,kurz?.15:.44,v.verschluss142)
}
