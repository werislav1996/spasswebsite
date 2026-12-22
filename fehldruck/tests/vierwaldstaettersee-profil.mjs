// Beide Stände durchlaufen den originalen Fahrtintegrator. Keine zweite Spline.
import {newGame} from '../mission.js'
import {karte} from '../swiss-karte.js'
import {fahren,einsteigen,fahrtBlick} from '../swiss-fahrt.js'
import {achse,fahrzeugMasse} from '../swiss-fuhrpark.js'
import {kabinenpunkt,schwenk} from '../swiss-heligeschuetz.js'
import {face} from '../space.js'
import assert from 'node:assert/strict'
import {writeFileSync} from 'node:fs'
const m=karte('swiss06'),dt=1/120
export function flug(alt=false){
 const s=newGame(false,m.id),v=s.sw.ride.flotte.find(q=>q.id==='heli')
 const p=achse(v,-fahrzeugMasse('heli').w/2-.94,.25)
 Object.assign(s.p,p,{yaw:face(p,v),pitch:-.154})
 einsteigen(s,m)
 const tick=()=>{s.t+=dt;fahren(s,m,{},dt,dt,()=>{})}
 while(v.state==='ein')tick()
 assert.equal(v.state,'fahrt')
 if(alt)delete v.tief
 const reihe=[]
 for(let i=0;i<300*120;i++){
  if(i%6===0||v.state==='halt'){
   const {x,y,z,yaw,bank,meter}=v
   reihe.push({x,y,z,yaw,bank,meter,t:i/120,rotor:kabinenpunkt(v,0,3.521,.08),heck:kabinenpunkt(v,.241,3.144,6.839),blick:fahrtBlick(s,m),neigung:v.lafette.nicken})
  }
  if(v.state==='halt')break
  tick()
 }
 assert.equal(v.state,'halt')
 assert(Math.abs(v.meter-(alt?4600.49:2900.80))<.02)
 return reihe
}
const r=n=>+n.toFixed(2)
if(process.argv[1]?.endsWith('vierwaldstaettersee-profil.mjs')){
 const neu=flug(),alt=flug(true)
 const bild=['<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1680 940" font-family="Segoe UI, sans-serif" fill="#173b4b"><rect width="1680" height="940" fill="#f3f5ee"/>']
 function text(x,y,s,h=16){bild.push(`<text x="${x}" y="${y}" font-size="${h}">${s}</text>`)}
 text(44,44,'06   /   TIEFSCHLAG     •     Grundriss und Flughöhe',30)
 text(44,75,'Rot   Tiefflug   /   Grau   Altstand   /   Ocker   Schiffe und Uferfahrzeug   /   Dunkel   Felskerne   /   Grün   rechte Tür, alle 10 s')
 bild.push('<g transform="translate(142 339) scale(.46)"><rect x="-200" y="-500" width="3490" height="1220" fill="#d9e8eb"/>')
 const linie=(l,c,w,proj=q=>[q.x,q.z])=>bild.push(`<polyline points="${l.map(q=>proj(q).map(r).join(',')).join(' ')}" fill="none" stroke="${c}" stroke-width="${w}"/>`)
 for(const [a,b,c,d] of m.decks)bild.push(`<rect x="${a}" y="${c}" width="${b-a}" height="${d-c}" fill="#63857b"/>`)
 const kerne=m.solids.filter(b=>b.kind==='sflug')
 for(const {x,z,w,d} of kerne)bild.push(`<rect x="${x-w/2}" y="${z-d/2}" width="${w}" height="${d}" fill="#243945"/>`)
 for(const q of neu.filter((_,i)=>i%200===0)){
  const a=q.yaw+Math.PI/2,b=Math.atan(Math.tan(q.blick.fov*Math.PI/360)*16/9)
  const e=(d,l)=>[r(q.x+l*Math.sin(a+d)),r(q.z-l*Math.cos(a+d))]
  bild.push(`<path d="M${r(q.x)} ${r(q.z)} L${e(-b,260)} A260 260 0 0 1 ${e(b,260)} Z" fill="#429587" opacity=".16"/><path d="M${e(0,0)} L${e(0,260)}" stroke="#357866" stroke-width="3"/>`)
  text(q.x-16,q.z-34,q.t+' s',26)
 }
 for(const v of newGame(false,m.id).sw.konvoi){linie([v,...v.kurs],'#a46b1b',4);text(v.x-17,v.z+33,v.id.split('/')[1],23)}
 linie(alt,'#748a97',5)
 linie(neu,'#c34a38',5)
 bild.push('</g>')
 text(45,699,'Profil in Spielmetern    /    Rotorbereich und Kabine über der Wasserlinie, Höhe 5-fach überzeichnet',19)
 const profil=(q,y)=>[142+.46*q.x,839-2.3*y]
 for(const y of [0,10,20,30,40]){
  linie([{x:0},{x:2800}],'#b2c2c0',1,q=>profil(q,y));text(98,845-y*2.3,y)
 }
 for(const q of neu.filter((_,j)=>j%7===0)){
  const h=5.86*Math.hypot(Math.sin(q.bank),Math.sin(q.neigung))
  linie([{...q,x:q.x-5.86,y:q.rotor.y-h},{...q,x:q.x+5.86,y:q.rotor.y+h}],'#408d83',1.3,p=>profil(p,p.y))
  linie([q,{...q,y:q.y+3.4}],'#8e4540',2,p=>profil(p,p.y))
 }
 linie(neu,'#bf4839',1.4,q=>profil(q,q.y))
 for(let x=0;x<=2800;x+=400)text(130+.46*x,864,x)
 text(45,902,'Kabine 2,65 × 3,4 × 6,2 m     /     Hauptrotor R 5,86 m     /     Heckrotor R 0,91 m     /     Schwenk seitlich '+schwenk.slice(0,2).join(' bis ')+' rad')
 // Vergrösserter Grundriss. Der vertikale Heckrotor erscheint von oben als Linie.
 bild.push('<g transform="translate(1553 790) scale(12)"><circle r="5.86" fill="#408d83" fill-opacity=".13" stroke="#408d83" stroke-width=".14"/><rect x="-1.325" y="-3.1" width="2.65" height="6.2" rx=".4" fill="#8e4540"/><path d="M0 3 L.241 6.839 M.241 5.929 L.241 7.749" fill="none" stroke="#8e4540" stroke-width=".23"/><path d="M-.55 -1.65 L0 -2.5 L.55 -1.65" stroke="#fff" stroke-width=".15" fill="none"/></g>')
 text(1466,909,'Draufsicht  ·  12 px/m',16)
 bild.push('</svg>')
 writeFileSync(new URL('../previews/vierwaldstaettersee-06/flug.svg',import.meta.url),bild.join('\n')+'\n')
 for(const a of [neu,alt])console.log('Meter / s / maximale Querneigung',r(a.at(-1).meter),a.at(-1).t,r(Math.max(...a.map(q=>Math.abs(q.bank)))))
 console.table(neu.filter((q,i)=>i%100===0).map(({t,x,y,z,yaw})=>[t,r(x),r(y),r(z),r(yaw)]))
}
