import {werfer} from './swiss-flugabwehr.js'
import {rohrposten} from './swiss-thun-dienst.js'
import {face,dist} from './space.js'
const besatzung=s=>s.hof?s.hof.abwehr??s.enemies.filter(e=>e.typ==='flak'):s.sw.werk?rohrposten(s):werfer(s)

// Wesentliche Punkte folgen der Simulation. Trägerrohr und Leuchtkörper
// bleiben auch ausserhalb des Kamerakegels an ihren Weltkoordinaten.
export function schutzbild(k,s){
 const liste=besatzung(s),rohre=[],spuren=[],lichter=[]
 if(!liste.length&&!s.hof)return ()=>{}
 const {cyl,box,ell}=k,R=Math.PI/2
 function ausruesten(e){
  const r=k.begin()
  r.name='Schulterrohr · '+e.posten
  cyl(0,0,0,.174,1.37,.174,0x4b5440,7,R)
  for(const z of [-.62,-.21,.46,.64])cyl(0,0,z,.208,.07,.208,z===-.21?0xf6c452:0x252d29,7,R)
  box(-.073,.112,-.27,.18,.137,.235,0x20262a,7)
  box(0,-.154,-.35,.091,.172,.104,0x151b19,7)
  cyl(0,0,-.691,.133,.025,.133,0x100f14,7,R)
  k.end();rohre.push(r)
  const q=k.begin()
  q.name='Anflug · '+e.posten
  cyl(0,0,0,.218,1.65,.218,0xddd7bc,6,R)
  box(0,0,.62,.693,.062,.255,0x784032,6)
  box(0,0,.62,.062,.693,.255,0x784032,6)
  ell(0,0,1.7,.38,.38,1.97,0xff7345,12)
  ell(0,0,1.34,.27,.27,1.77,0xffef9b,12)
  cyl(0,0,4.2,.106,5.4,.106,0xeab891,12,R)
  k.end();spuren.push(q)
 }
 for(const e of liste)ausruesten(e)
 for(let j=0;!s.sw?.werk&&j<10;j++){
  const r=k.begin()
  r.name='Täuschkörper '+j
  ell(0,0,0,.333,.41,.333,0xffb746,12)
  ell(0,.149,0,.22,.394,.22,0xffffda,12)
  k.end();lichter.push(r)
 }
 return (s,v)=>{
  const a=v?.flugschutz||s.sw?.werk,ort=v?.optik||v
  const leuchten=a?.taeuschung,u=leuchten?(a.zeit-leuchten.t)/1.23:0
  if(s.hof?!a:!s.sw.schutzflug&&!s.sw.werk){
   for(const gruppe of [rohre,spuren,lichter])for(const o of gruppe)o.visible=false
   return
  }
  // Ein geladener Altstand und ein Neustart können dieselbe Szene nutzen.
  const posten=besatzung(s)
  if(posten.length>rohre.length){
   for(const e of posten.slice(rohre.length))ausruesten(e)
   k.finish()
  }
  for(let j=posten.length;j<rohre.length;j++)rohre[j].visible=spuren[j].visible=false
  for(const [j,e] of posten.entries()){
   const r=rohre[j],q=spuren[j],aktiv=ort&&(s.hof?e.erfasst:a?.ziel.some(p=>p.id===e.id))
   r.visible=e.hp>0&&!e.disarmed&&!e.ko&&!e.escaped&&!e.resigned&&!e.sw?.rohrLeer&&!a?.abgefeuert?.includes(e.id)
   if(r.visible){
    const yaw=aktiv?face(e,ort):e.yaw
    const winkel=aktiv?Math.atan2(ort.y-e.y-1.36,dist(e,ort)):.87
    r.position.set(e.x+.266*Math.cos(yaw),e.y+1.33-(e.duck||0),e.z+.266*Math.sin(yaw))
    r.rotation.set(winkel,-yaw,0,'YXZ')
   }
   const p=a?.flug.find(p=>p.id===e.id),ab=leuchten?.ab[j]
   q.visible=!!p||!!ab&&u<.8
   if(!q.visible)continue
   const von=p||ab,nach=p?.dir?{x:p.x+p.dir.x,y:p.y+p.dir.y,z:p.z+p.dir.z}:p?ort:{x:leuchten.x+(j%2?1:-1)*18,y:leuchten.y-11,z:leuchten.z+10}
   const t=p?0:Math.min(1,u/.8)
   q.position.set(von.x+(nach.x-von.x)*t,von.y+(nach.y-von.y)*t,von.z+(nach.z-von.z)*t)
   q.rotation.set(Math.atan2(nach.y-von.y,dist(von,nach)),-face(von,nach),0,'YXZ')
  }
  for(const [j,r] of lichter.entries()){
   r.visible=!!leuchten
   if(!r.visible)continue
   const seite=j%2?1:-1
   r.position.set(leuchten.x+seite*(1+u*(12+j)),leuchten.y+u*(j*.82-2)-u*u*13,leuchten.z+u*(2*j-9))
   r.scale.setScalar((1-u)*1.7)
  }
 }
}
