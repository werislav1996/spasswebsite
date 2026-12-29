// Handgesetzte Anschlüsse. Tragwände und Rollwagen sind Teil der jeweiligen Karte.
// Koordinaten der Bedienfelder beziehen sich auf die Vorderseite der Verkleidung.
import {karte} from './swiss-karte.js'
import {anschluss,kontakt,trennen} from './nachtleitung.js'
const R=Math.PI/2
const wiring={
 tower:[[14.24,26,R,1,'LOGE'],[51.81,12,-R,2,'TECHNIK']],
 depot:[[16.6,77,R,0,'DIENST'],[85,60.26,0,1,'WERKSTATT']],
 port:[[14.25,63,R,0,'ZOLL'],[4,50.45,2*R,1,'PIER']],
 tunnel:[[12.96,71,R,0,'VERLAD'],[34,42.33,0,1,'BAHNPOST']],
 vault:[[16.05,79,R,0,'LOGE'],[28.47,34,-R,1,'REGISTER']]
}
export const zones={}
export const valves={
 tower:[43.74,1.19,21,-R],depot:[34.61,1.19,55,R],port:[29.26,1.19,79,R],
 tunnel:[64,1.19,39.64,2*R],vault:[50.61,1.19,44,-R]
}
const carts={tower:[9,35,0,3.2],depot:[32,81,-2.47,0],port:[20,82,3.2,0],tunnel:[23,53,-3.2,0],vault:[51,15,0,-3.2]}
export function outfit(id,m){
 if(m.valve)valves[id]=m.valve
 zones[id]=(m.wiring||wiring[id]).map(([x,z,yaw,index,name])=>{
  const l=m.lamps[index]
  return {pos:[x,1.36,z],yaw,index,name,light:[l.x,l.base,l.z],radius:l.radius}
 })
 const [x,z,dx,dz]=m.cartStart||carts[id]
 const b=m.solids.find(q=>q.x===x&&q.z===z&&['crate','strongbox'].includes(q.kind))
 Object.assign(b,{dynamic:'cart',dx,dz})
 m.cart=b
 const [vx,vy,vz,angle]=valves[id]
 const edge=Math.abs(Math.sin(angle))>.5
 m.block('steamPipe',vx,vy-.49,vz,edge?.27:.59,.98,edge?.59:.27,'metal')
}
export function darkAt(s,p){
 // Am nächtlichen Flugplatz bleiben Hallen und Arbeitsräume beleuchtet.
 if(s.sw)return s.sw.n===10&&!karte(s.op).boden(p.x,p.z).some(({r})=>
  r?.inside&&Math.abs(p.y-r.y)<2.8&&Math.abs(p.x-r.x)<=r.w/2&&Math.abs(p.z-r.z)<=r.d/2)
 if(!s.op)return false
 if(s.op==='server'&&s.flags.notnetz&&p.x>22&&p.y<4)return true
 if(s.op==='tower'&&s.notlichtAt!=null&&p.y>=9.7&&p.y<13&&(p.x-12)**2+(p.z-12)**2<144)return true
 return zones[s.op].some((q,i)=>s.flags['circuit'+i]&&Math.abs(p.y-q.light[1])<2.8&&
  (p.x-q.light[0])**2+(p.z-q.light[2])**2<q.radius**2)
}
export function cartAt(s,b){
 const q=s.cartProgress||0
 return {dx:q*b.dx,dy:0,dz:q*b.dz}
}
export function fittings(s,m){
 const list=zones[s.op].map(({pos,name},i)=>['circuit'+i,pos,name+' · Licht '+(s.flags['circuit'+i]?'ein':'aus')])
 const leitung=anschluss(s)
 if(leitung&&!s.duel&&!s.practice&&!s.flags.funkGetrennt){
  const {x,y,z}=kontakt(leitung)
  if((s.p.x-x)*Math.sin(leitung.a)+(s.p.z-z)*Math.cos(leitung.a)>0)
   list.push(['trennhebel',[x,y,z],'Sicherung ziehen · Funk und '+zones[s.op][1].name+'-Licht aus'])
 }
 if(s.t>=(s.ventReady??0))list.push(['steam',valves[s.op],'Dampf ablassen · 6 s'])
 const b=m.cart,{dx,dz}=cartAt(s,b),x=b.x+dx,z=b.z+dz
 const back=s.cartTarget===1||s.cartProgress===1
 for(const i of [-1,1])list.push(['cart',[x,b.y+.22,z+i*(b.d/2+.12)],back?'Deckung zurückfahren':'Deckung verschieben'])
 return list
}
export function vent(s,emit){
 if(!s.op||s.t<(s.ventReady??0))return
 const [x,y,z,yaw]=valves[s.op]
 s.ventReady=s.t+14
 const q={x:x+Math.sin(yaw)*1.5,y,z:z+Math.cos(yaw)*1.5,until:s.t+6,steam:true}
 s.clouds.push(q);emit({type:'sound',name:'steam',pos:q})
}
export function interact(s,target,emit){
 const {key,pos}=target
 if(key==='trennhebel')trennen(s,emit)
 else if(key==='steam')vent(s,emit)
 else if(key==='cart'){
  s.cartTarget=s.cartTarget===1?0:1
  emit({type:'sound',name:'cart',pos})
 }else if(key==='circuit0'||key==='circuit1'){
  s.flags[key]=!s.flags[key]
  emit({type:'sound',name:s.flags[key]?'breakerOff':'breakerOn',pos})
 }else return false
 return true
}
// Lasten bleiben stehen, sobald eine Person in die markierte Spur gerät.
export function driveCart(s,b,dt,emit){
 if(s.cartTarget==null||s.cartProgress===s.cartTarget)return
 const t=s.cartProgress||0,q=s.cartTarget?Math.min(1,t+.44*dt):Math.max(0,t-.44*dt)
 const close=p=>p.hp>0&&p.y<b.h-.2&&Math.abs(p.x-b.x-q*b.dx)<b.w*.5+.35&&Math.abs(p.z-b.z-q*b.dz)<b.d*.5+.35
 if(close(s.p)||s.enemies.some(close)){
  if(!s.cartHeld)emit({type:'hint',text:'Rollwagen hält · Spur freimachen'})
  s.cartHeld=true;return
 }
 s.cartHeld=false;s.cartProgress=q
 if(q===0||q===1)emit({type:'sound',name:'latch',pos:[b.x+b.dx*q,b.y,b.z+b.dz*q]})
}

export const margins={
 tower:['BAND 06','Auf der Schachtel steht «Stille». Unter dem Klebestreifen steht in Bleistift «Die ersten sieben Sekunden aufheben. Da sagt er seinen Namen.»'],
 depot:['LETZTE FAHRT','«Ich habe die 17 aus dem Dienst genommen. Unter dem zweiten Sitz steckt ein Paket. Bring es vor dem Frühstück in die Setzerei.» Auf der Rückseite ist ein Kinderbillett angeheftet.'],
 port:['ZOLL 04','Die Tinte ist im Regen verlaufen. Nur der Abdruck vom Blatt darüber bleibt lesbar. «Maschinenöl, zwei Fass.» Der Zollstempel darunter gilt für Papier.'],
 tunnel:['NICHT ZUSTELLEN','«Liebe Ada, deinen Brief habe ich heute zum dritten Mal sortiert. Jeden Morgen hängt ein neuer Zettel mit einer anderen Adresse daran. Heute bringe ich ihn selber.»'],
 vault:['QUITTUNG R 17','Auf einem abgerissenen Beleg stehen dieselben drei Namen wie auf dem Korrekturabzug. Neben der letzten Unterschrift ist ein winziger, tief eingeprägter Abdruck einer Uhr.']
}
