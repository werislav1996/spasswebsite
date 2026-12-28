import {angle,clear,dist,eyes,face,len,sound} from './space.js'

// Eine aufgezogene Uhr klingelt auch nach dem Laden an ihrem Standort.
// Das Merkmal ist der Raum, unabhängig von der Reihenfolge der Möbel.
const uhren=new WeakMap()
function wecker(m){
 if(!uhren.has(m))uhren.set(m,m.props.filter(p=>p.type==='uhr'))
 return uhren.get(m)
}
export function uhrGueltig(s,m){
 const a=s.sw.wecker
 return a===undefined||m.n===4&&a&&wecker(m).some(p=>p.room===a.raum)&&
  Number.isFinite(a.ab)&&a.ab>=0&&a.ab<=s.t&&s.t-a.ab<=12.1&&typeof a.klingelt==='boolean'
}
export function uhrGriff(s,m){
 if(s.sw.wecker)return
 const a=eyes(s.p)
 const u=wecker(m).find(p=>len(a,p)<2.25&&Math.abs(angle(face(a,p)-s.p.yaw))<.55&&
  Math.abs(s.p.pitch-Math.atan2(p.y-a.y,dist(a,p)))<.5&&clear(s,a,p,.27))
 if(u)return {key:'wecker',text:'Uhr stellen · Ablenkung in 4 s',pos:u}
}
export function aufziehen(s,m,emit){
 const u=uhrGriff(s,m)?.pos
 if(!u)return false
 s.sw.wecker={raum:u.room,ab:s.t,klingelt:false}
 sound(emit,'latch',u)
 emit({type:'hint',text:u.room+' · Uhr klingelt in 4 s',duration:2.25})
 return true
}
export function klingeln(s,m,emit,notice){
 const a=s.sw.wecker
 if(!a)return
 if(!a.klingelt&&s.t>=a.ab+4){
  a.klingelt=true
  const u=wecker(m).find(p=>p.room===a.raum)
  const ort={x:u.x,y:u.y-u.h/2,z:u.z}
  sound(emit,'bell',ort)
  notice(s,ort,17,false,'sound',-1)
 }
 if(s.t>=a.ab+12)delete s.sw.wecker
}

// Die Anzeige folgt den hörbaren Fusskontakten, auch hinter einer Tür.
// Keine dauerhafte Markierung von Wachen, die den Spieler nicht sehen.
const schritte=new WeakMap()
export function trittMerken(s,p){
 const alt=schritte.get(s)
 if(!alt||s.t-alt.t>.32||dist(s.p,p)<dist(s.p,alt.p))schritte.set(s,{p:{...p},t:s.t})
}
export function villaHinweis(c,s,w,h,text){
 if(s.alert)return
 let wache
 for(const e of s.enemies)if(e.hp>0&&!e.ko&&!e.disarmed&&!e.spotted&&e.visible&&e.suspicion>(wache?.suspicion||.04))wache=e
 const schritt=schritte.get(s),ort=wache||schritt?.p
 if(!ort||!wache&&(!s.p.crouch||s.t-schritt.t>.66))return
 const delta=angle(face(s.p,ort)-s.p.yaw)
 const richtung=Math.abs(delta)>2.38?'▼':delta<-.45?'◀':delta>.45?'▶':'▲'
 const x=w*.5,y=h*.27,r=Math.min(78,w*.18)
 c.save()
 if(!wache)c.globalAlpha=Math.max(0,1-(s.t-schritt.t)/.66)
 c.fillStyle='#11171dde';c.fillRect(x-r,y-15,r*2,30)
 const farbe=wache?wache.suspicion>.7?'#ff776b':'#ffce66':'#cfdee9'
 text(richtung+(wache?'  Verdacht':'  Schritte'),x,y,14,farbe)
 if(wache){c.fillStyle=farbe;c.fillRect(x-r,y+12,r*2*wache.suspicion,3)}
 c.restore()
}
