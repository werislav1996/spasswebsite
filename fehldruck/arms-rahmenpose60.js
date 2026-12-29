import {rahmen56} from './werkstatt-56.js'
import {rahmen61} from './werkstatt-61.js'
import {wechselMarken} from './arms-zeit.js'

const rahmen={...rahmen56,...rahmen61}
const ramp=(t,a,b)=>{
 const u=Math.max(0,Math.min(1,(t-a)/(b-a)))
 return u*u*(3-2*u)
}
const phase=(t,a,b,c,d)=>ramp(t,a,b)*(1-ramp(t,c,d))
// Freier Weg des Ersatzmagazins in mm, dann Drehung und Neigung.
// Der Kasten am Heck wird nach aussen geführt, nie durch das Griffstück.
const einlauf={
 aa12:[41,-23,-39,-.19,-.17],stgw57:[47,-24,17,.31,-.09],vss:[29,-17,29,-.28,.21],
 rifle:[37,-11,19,.21,.12],m82:[54,-33,36,.34,-.23],xm25:[48,-25,24,.24,-.16]
}
// Die letzte Spalte bestimmt, wie deutlich die Stützhand den ersten
// Impuls auffängt. Die einzelnen Gegenbewegungen folgen der Pulsuhr.
const stoss={
 scar:[.043,-.021,6,.83],sw500:[.062,.035,11,1],mp7:[.021,-.039,4,.68],
 striker:[.038,.054,8,.91],nail:[-.023,.016,5,.72],metalstorm:[.018,.027,4,.63]
}

export function rahmenpose60(a,g,v,pruefung,impuls,druck,nachlauf){
 const {id,body,side}=a,{view,reload:r,rp:p}=v
 if(rahmen[id]?.[0]!==g.gehaeuse||view.menu||view.install||view.strike||g.akimbo||g.under?.active||r?.fromCase)return
 const bewegung=view.amount
 if(r){
  if(r.kind==='koppeln')return
  const {out,insert,lock}=wechselMarken(id)
  const weg=einlauf[id]
  if(weg){
   const [x,y,z,drehung,neigung]=weg
   const breit=v.trommel?1.26:1
   const heben=phase(p,out-.114,out+.014,insert-.061,lock+.015)
   const frei=phase(p,out+.099,out+.178,insert-.076,insert-.012)
   body.rotation.z+=side*drehung*.46*heben*bewegung
   body.position.y-=y*heben*bewegung*.56
   if(a.spare?.visible&&frei){
    // Der Weg endet vor dem Kontakt. Dadurch treffen Schacht und
    // Boden beim Tausch der sichtbaren Magazingruppen exakt zusammen.
    const schub=frei*breit*bewegung
    a.spare.position.x-=side*x*schub
    a.spare.position.y+=y*schub
    a.spare.position.z+=z*schub
    a.spare.rotation.y+=side*drehung*schub
    a.spare.rotation.x+=neigung*schub
   }
   v.fassen60=frei*breit
  }else if(id==='mp5'&&v.leer){
   v.spann60=phase(p,.71,.79,.855,.92)
   body.rotation.y+=side*.091*bewegung*v.spann60
   v.fassen60=v.spann60
  }else if(id==='revolver'){
   const kippen=phase(p,.105,.235,.33,.46)
   body.rotation.z-=side*.177*kippen*bewegung
   body.position.y+=10*kippen*bewegung
   v.fassen60=phase(p,.36,.46,.62,.72)
  }else if(id==='c96'){
   const oben=phase(p,.104,.27,.65,.81)
   body.rotation.x-=.103*oben*bewegung
   body.rotation.z+=.135*oben*bewegung
   v.fassen60=phase(p,.41,.5,.65,.74)
  }else if(id==='double'){
   const auf=phase(p,.105,.22,.59,.72)
   body.rotation.y-=.137*auf*bewegung
   v.fassen60=phase(p,.29,.39,.56,.69)
  }
  return
 }
 if(pruefung){
  const {u,hold,erste,letzte}=pruefung
  const griff=hold*phase(u,.12,erste-.027,letzte-.042,Math.min(.76,letzte+.057))
  const weg=ramp(u,erste-.025,letzte-.052)
  if(id==='mp'||id==='m14ebr'||id==='g36c'||id==='xm25'||id==='rivet'||id==='mp9'){
   v.tasten60=griff
   v.weg60=weg
   v.fassen60=griff*(1-.62*weg)
   const oben=id==='g36c',lang=id==='m14ebr'||id==='xm25'
   body.rotation.z+=side*griff*bewegung*(oben?.139:lang?-.122:-.084)
   body.position.z+=griff*bewegung*(lang?41:22)*(weg-.37)
  }
  return
 }
 if(stoss[id]&&(impuls||druck||nachlauf)){
  const [hub,rolle,weg,griff]=stoss[id]
  const kraft=bewegung*(1-v.aim*.72)*(1-(v.waffe.brace||0)*.7)
  body.rotation.x+=hub*(impuls-.57*nachlauf)*kraft
  body.rotation.z+=side*rolle*(druck-.72*nachlauf)*kraft
  body.position.z+=weg*(druck-.35*nachlauf)*kraft
  v.fassen60=griff*druck
 }
}

export function rahmenhand60(a,v,off,track){
 const {id,body}=a
 if(v.tasten60){
  const f=v.tasten60,u=v.weg60
  // Die Kontaktpunkte liegen auf den jeweiligen Stegen. Bei einem
  // aufgesetzten Visier an der Seite der Brücke bleiben.
  if(id==='mp')track(off.g,body,-19,-33,-154-61*u,.18,.16,1.21,f)
  if(id==='m14ebr')track(off.g,body,-36,-19,-126-121*u,.11,.36,1.12,f)
  if(id==='g36c')track(off.g,body,-34,41,-61-93*u,.14,-.22,-.77,f)
  if(id==='xm25')track(off.g,body,-39,2,-117-123*u,.23,-.13,.64,f)
  if(id==='mp9'||id==='rivet'){
   const q=a.karabinergriff
   if(q?.visible)track(off.g,q,-9,-21-(id==='mp9'?18:25)*u,-4,-.11,.19,.32,f)
  }
 }
 if(v.spann60)track(off.g,a.charger,-48,26,-222,.1,.15,1.09,v.spann60)
 const kraft=v.fassen60
 if(kraft){
  off.daumen.rotation.x-=.16*kraft
  off.glieder[0].mitte.rotation.y+=.12*kraft
  off.glieder[2].ende.rotation.y+=.18*kraft
  off.druck.rotation.y+=.21*kraft
 }
}
