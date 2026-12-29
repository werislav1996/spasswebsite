// Bewegungen im lokalen Griffraum. Die Hände bleiben an derselben
// Auflage wie der Boden, auch während der Übergabe an das neue Magazin.
import {wechselMarken} from './arms-zeit.js'
const weich=x=>{const t=Math.max(0,Math.min(1,x));return t*t*(3-2*t)}
const hub=(p,a,b,c,d)=>weich((p-a)/(b-a))*(1-weich((p-c)/(d-c)))

// Mit den Ladehilfen gibt der Daumen nach jedem einzelnen Rasten nach.
// Die letzte Teilfüllung hat weniger Rastpunkte als der erste Streifen.
function streifen(a,v,hand){
 if(!a.neu.streifen.visible||!v.reload.marks)return
 let vorher=0
 for(const [zeit,art] of v.reload.marks){
  if(art!=='insert'&&art!=='shell')continue
  if(zeit<=v.elapsed){vorher=zeit;continue}
  if(art==='insert')return
  const u=(v.elapsed-vorher)/(zeit-vorher)
  const schub=hub(u,.04,.59,.68,1)*v.view.amount
  hand.daumen.rotation.x-=.34*schub
  hand.daumen.rotation.y-=.21*schub
  hand.druck.rotation.y+=.15*schub
  hand.glieder[0].ende.rotation.y+=.13*schub
  return
 }
}

// Das Schaftende bleibt in der Schulter. Die Stützhand bekommt je nach
// Form seitlich oder vor dem Griff Platz. Vor der Rastung endet der Bogen.
const bahnen={
 // seitlich (mm), längs (mm), Neigung, Drehung (rad)
 twin:[26,18,-.061,.094],compactDrum:[13,9,-.041,.042],speiche80:[22,14,-.052,.087],
 curve:[7,-24,.102,-.033],sichel85:[9,-19,.083,-.026],bogen75:[11,-31,.125,-.042],
 stick:[17,-6,-.038,-.068],faecher80:[24,-11,-.05,-.081],
 spiral85:[-21,8,.042,.071],gurt75:[-23,9,.064,.079]
}
export function lastwechsel86(a,v,typ){
 const bahn=bahnen[typ]
 if(!bahn||!a.mag||!v.view.amount)return
 const {out,insert}=wechselMarken(a.id)
 if(!out||!insert)return
 v.form86=typ
 const [quer,z,nicken,drehen]=bahn
 const t=(v.rp-out)/(insert-out)
 const hubweg=hub(t,.035,.46,.58,.99)*v.view.amount
 const hebel=a.magHome?.[2]>80?-1:1
 a.body.position.x-=a.side*quer*hubweg*v.view.fit
 a.body.position.z+=hebel*z*hubweg
 a.body.rotation.x+=hebel*nicken*hubweg
 a.body.rotation.y+=a.side*drehen*hubweg
}

// Das Handgelenk führt den Bogen mit einer anderen Kante als den langen
// geraden Kasten. Beim Belassen eines Restmagazins bleibt die Kleinfingerseite
// länger geschlossen. Die Geometrie greift weiter auf die Spielmarken zu.
export function nachgriff86(a,v,off,m){
 const form=v.form86,p=v.rp,kraft=v.view.amount
 if(!kraft||v.view.install||v.view.strike||v.view.menu)return
 if(a.neu?.streifen&&!v.view.pair)return streifen(a,v,off)
 if(!form)return
 if(!a.mag||!m.out||!m.insert||!m.lock)return
 const doppel=form==='twin',rund=doppel||form==='compactDrum'||form==='speiche80'
 const bogen=form==='curve'||form==='sichel85'||form==='bogen75'
 const lang=form==='stick'||form==='faecher80'
 const gurt=form==='spiral85'||form==='gurt75'
 if(!rund&&!bogen&&!lang&&!gurt)return
 const [mittel,ring,klein]=off.glieder
 const hinten=a.magHome?.[2]>80
 const alt=v.reload.initial&&!v.reload.fast?kraft*hub(p,m.out-.076,m.out,m.out+.03,m.insert-.04):0
 const t=(p-m.out)/(m.insert-m.out)
 const schwenk=kraft*hub(t,.08,.56,.7,1)
 const ein=kraft*hub(p,m.insert-.075,m.insert,m.lock-.03,m.lock+.022)
 const loesen=kraft*hub(p,m.lock-.017,m.lock+.037,m.lock+.056,m.lock+.134)
 if(gurt){
  // Die andere Hand führt den Gurt nach dem Anheben der Trommel.
  off.g.rotateY(.23*schwenk-.11*ein)
  off.daumen.rotation.y+=.27*schwenk
  off.druck.rotation.y+=.2*ein
  klein.mitte.rotation.z+=.19*schwenk
 }else if(rund){
  const last=doppel?1:form==='speiche80'?.81:.56
  off.g.rotateX(last*(.18*schwenk-.084*ein))
  off.g.rotateY((hinten?1:-1)*last*(.21*schwenk-.085*alt))
  off.daumen.rotation.x-=last*(.33*ein-.17*loesen)
  mittel.mitte.rotation.z-=.19*last*schwenk
  ring.ende.rotation.y+=last*(.21*schwenk+.093*alt)
  klein.ende.rotation.y+=last*(.24*alt-.18*loesen)
 }else if(bogen){
  const hebel=form==='sichel85'?.72:1
  off.g.rotateX(hebel*(.16*alt-.27*schwenk+.105*ein))
  off.g.rotateZ((hinten?-1:1)*hebel*.17*schwenk)
  off.daumen.rotation.y-=.21*ein
  off.druck.rotation.y+=hebel*(.24*schwenk-.16*loesen)
  mittel.ende.rotation.y+=.16*ein
  klein.mitte.rotation.z+=hebel*.23*(schwenk-alt)
 }else{
  off.g.rotateZ(.206*schwenk-.14*ein)
  off.daumen.rotation.y-=.17*schwenk
  off.druck.rotation.y+=.18*ein
  mittel.mitte.rotation.y-=.14*schwenk
  ring.mitte.rotation.z+=.19*alt
  klein.ende.rotation.y+=.26*alt-.19*loesen
 }
}

export function druck86(a,v,off){
 const kraft=v.view.amount
 if(!kraft||v.view.pair)return
 const vorgriff=a.rahmenAktiv?.griff80
 if(vorgriff){
  // Gegen die Vorderkante des jeweiligen Karabinergriffs stemmen.
  // Erst beim Rücklauf die Kuppen schliessen und danach wieder lösen.
  const ruhe=1-(v.weight||0)
  const anlegen=kraft*(ruhe*.34+hub(v.u,.19,.33,.52,.72)*v.weight)
  const fangen=v.mostRecent?kraft*hub(v.age,.005,.028,.064,.158):0
  const schmal=a.id==='m1911',schraeg=a.id==='p210'
  off.daumen.rotation.y-=(schraeg?.27:.21)*anlegen
  off.daumen.rotation.x-=.14*(fangen+.26*anlegen)
  off.glieder[0].mitte.rotation.z-=(schraeg?.19:.095)*anlegen
  off.glieder[2].ende.rotation.y+=(schmal?.17:.09)*anlegen+.11*fangen
  off.druck.rotation.y+=.14*fangen
 }
 if(!v.kitKontakt||!v.kitDruck)return
 // Kleine Rastungen werden mit dem Daumen gelöst. Die übrigen Finger
 // strecken sich seitlich, bis der Riegel wieder eingerastet ist.
 const druck=kraft*v.kitDruck*v.kitKontakt
 off.daumen.rotation.x-=.39*druck
 off.druck.rotation.y-=.22*druck
 off.glieder[0].mitte.rotation.z-=.099*druck
 off.glieder[1].ende.rotation.y+=.14*druck
}
