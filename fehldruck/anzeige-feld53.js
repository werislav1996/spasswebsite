// Das Messgerät schätzt die Bewegung aus zwei aufeinanderfolgenden
// Sichtproben. Es nimmt der Spielfigur die Zielbewegung nicht ab.
import {eyes,vec,smokeFree,add} from './space.js'
import {aimHit,passageThrough} from './combat.js'
import {cartridge,weaponSpec} from './weapons.js'
import {flightProfile,bulletSpeed} from './flugbahn.js'
import {focusTick,FOKUS} from './fokus.js'
import {seitenwind136} from './spezial136.js'
import {leistung138} from './technik138.js'
import {seitlich53,stufe53,zoom53,hybrid53} from './umbau53.js'
import {impulsReichweite53} from './impuls53.js'

const spur=new WeakMap(),ruhig={x:0,y:0,z:0}
function geschwindigkeit(s,q){
 if(!q)return ruhig
 const alt=spur.get(s)
 if(alt?.ziel===q&&alt.generation===q.generation&&alt.t===s.t)return alt.v
 const dt=s.t-(alt?.t??-1)
 let v=ruhig
 if(alt?.ziel===q&&alt.generation===q.generation&&dt>0&&dt<.36){
  const x=(q.x-alt.x)/dt,y=(q.y-alt.y)/dt,z=(q.z-alt.z)/dt
  if(Math.hypot(x,y,z)<58)v={x,y,z}
 }
 spur.set(s,{ziel:q,generation:q.generation,t:s.t,x:q.x,y:q.y,z:q.z,v})
 return v
}
export function messung53(s,g){
 const p=eyes(s.p),v=vec(s.p.yaw,s.p.pitch)
 const kraft=leistung138(g,s.w,s.t),impuls=g.bau53?.impuls
 const spec=weaponSpec(s.w,g),load=cartridge(s.w,g),reichweite=impuls?impulsReichweite53(kraft):spec.range
 const hit=aimHit(s,p,v,reichweite)
 if(!hit.victim&&!hit.body||!smokeFree(s,p,hit.at)){
  spur.delete(s)
  return null
 }
 const wagen=s.schwer142?.wagen??s.sw?.konvoi??s.hof?.wagen
 const ziel=hit.victim??(hit.body?.fahrzeug!=null&&wagen?.find(q=>q.id===hit.body.fahrzeug))
 const tempo=geschwindigkeit(s,ziel),d=hit.d
 const a={id:g.id,damage:spec.damage,load,range:reichweite,energie138:kraft}
 const durch=g.id==='gotthard'&&!impuls&&hit.body&&passageThrough(s,hit,v,a)
 const profil=flightProfile(g.id,load)
 const zeit=profil?d/profil.speed:focusTick(s)&&!impuls?d/bulletSpeed:0
 const punkt=add(hit.at,tempo,zeit*(focusTick(s)?FOKUS.enemy/FOKUS.flight:1))
 if(profil){
  punkt.y+=profil.gravity*zeit*zeit*.5-profil.lift*zeit
  if(g.id==='intervention'){
   punkt.y-=.5*profil.gravity*zeit*(s.w.null136||0)/profil.speed
   punkt.x-=.5*seitenwind136(s)*zeit*zeit
  }
 }
 return {d,tempo:Math.hypot(tempo.x,tempo.y,tempo.z),punkt,zeit,besetzt:!!ziel,durch,wand:!!hit.body}
}
const mint='#79ffdd',warm='#ffb568'
export function zeigeFeld53(s,g,c,w,h,project,text,mobile){
 if(!g||s.w.outgoing||s.w.reload||s.w.inspect||s.w.install||s.w.under||s.monitor138||g.under?.active||g.akimbo)return
 const b=g.bau53,spule=g.id==='gotthard'
 if(!b&&!spule)return
 const x=w*.5,y=h*.5,dy=Math.min(66,h*.116),gr=mobile||h<480?11:14
 if(b?.rohre){
  const farben={normal:'#c8d2d2',fire:'#ff9451',explosive:'#ff5355',hard:'#86c6ff',tracer:'#b5f158'}
  c.save()
  for(let i=0;i<4;i++){
   const lauf=i===g.count%4,links=x-29+i*15
   c.fillStyle='#151c22';c.fillRect(links,y+dy,13,9)
   c.fillStyle=farben[b.rohre[i]]
   c.fillRect(links+1,y+dy+1,11,7)
   if(lauf)c.fillRect(links,y+dy+11,13,2)
  }
  c.restore()
 }
 if(s.w.aim<.78)return
 const info=[]
 if(seitlich53(g)){
  c.save();c.fillStyle='#ff583b';c.beginPath();c.arc(x,y,1.72,0,Math.PI*2);c.fill();c.restore()
  info.push('45°')
 }else if(hybrid53(g))info.push('IR+')
 if(stufe53(g)&&b?.zoom!=null)info.push(zoom53(g).toFixed(1).replace('.',',')+'×')
 if(s.w.stand53&&s.w.brace>.65)info.push('AUFLAGE')
 if(b?.gurt)info.push('GURT')
 if(info.length)text(info.join(' · '),x,y+dy+gr*1.35,gr,mint,0,.52*w)
 if(!(b?.mess||spule))return
 const q=messung53(s,g)
 if(q?.zeit&&q.besetzt){
  const a=project(q.punkt)
  if(a.visible){
   c.save();c.translate(a.x,a.y);c.rotate(Math.PI/4)
   c.lineWidth=1.6;c.strokeStyle=mint;c.strokeRect(-4,-4,8,8);c.restore()
  }
 }
 const teile=[]
 if(b?.mess)teile.push(q?Math.round(q.d)+' m'+(q.besetzt?' · '+q.tempo.toFixed(1)+' m/s':''):'– m')
 if(spule){
  if(b?.impuls)teile.push('MAGNET · '+Math.round(impulsReichweite53(leistung138(g,s.w,s.t)))+' m')
  else if(q?.wand)teile.push(q.durch?'DURCHGANG · '+Math.round(q.durch.left*100)+' cm':'BLOCKIERT')
 }
 if(teile.length)text(teile.join(' · '),x,y+dy,gr,spule&&q?.wand&&!q.durch&&!b?.impuls?warm:mint,0,w*.57)
}
