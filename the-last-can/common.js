// Kleiner gemeinsamer Kern. Darstellung und Ton können abgeschaltet werden,
// ohne den Simulationszustand oder die Folge der Zufallszahlen zu verändern.
export function rand(s) {
  let v = s.seed = (s.seed + 0x6d2b79f5) >>> 0
  v = Math.imul(v ^ v >>> 15, v | 1)
  v ^= v + Math.imul(v ^ v >>> 7, v | 61)
  return ((v ^ v >>> 14) >>> 0) / 4294967296
}
export const clamp=(v,a,b)=>Math.min(b,Math.max(a,v))
export const pick=(s,list)=>list[Math.floor(rand(s)*list.length)]
export const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y)
export const angle=(a,b)=>Math.atan2(b.y-a.y,b.x-a.x)
// Erster Kontakt auf P + t·D, 0 ≤ t ≤ 1. Auch ein stillstehender Punkt
// kann bereits im Kreis liegen. Die Tangente hat genau eine Lösung.
export function circleEntry(x,y,dx,dy,center,r){
  const u=center.x-x,v=center.y-y,outside=u*u+v*v-r*r
  if(outside<=0)return 0
  const length2=dx*dx+dy*dy,dot=u*dx+v*dy
  if(!length2||dot<=0)return Infinity
  const cross=u*dy-v*dx,disc=r*r*length2-cross*cross
  if(disc < -1e-12*r*r*length2)return Infinity
  // Die konjugierte Wurzel vermeidet Auslöschung kurz vor dem Eintritt.
  const t=outside/(dot+Math.sqrt(Math.max(0,disc)))
  return t<=1+1e-12?Math.min(t,1):Infinity
}
export const mod=(s,key)=>s.mods[key]||0
const grids=new WeakMap()
const cell=96
export function indexEnemies(s){
  let grid=grids.get(s)
  if(!grid){grid=new Map();grids.set(s,grid)}
  for(const bucket of grid.values()) bucket.length=0
  grid.maxRadius=0
  for(const e of s.enemies){
    if(e.hp<=0) continue
    if(e.r>grid.maxRadius)grid.maxRadius=e.r
    const key=Math.floor(e.x/cell)*1024+Math.floor(e.y/cell)
    let bucket=grid.get(key)
    if(!bucket) grid.set(key,bucket=[])
    bucket.push(e)
  }
  return grid
}
// Ohne Index gilt die obere Grenze für gültige v2-Einheiten.
export const enemyRadius=s=>grids.get(s)?.maxRadius??128
export function near(s,x,y,r){
  const out=[], rr=r*r
  if(r>495 || s.enemies.length<18){
    for(const e of s.enemies)if(e.hp>0&&(e.x-x)**2+(e.y-y)**2<=rr)out.push(e)
    return out
  }
  const grid=grids.get(s)||indexEnemies(s)
  const ix=Math.floor((x+r)/cell), iy=Math.floor((y+r)/cell)
  for(let i=Math.floor((x-r)/cell);i<=ix;i++){
    for(let j=Math.floor((y-r)/cell);j<=iy;j++){
      const bucket=grid.get(i*1024+j)
      if(bucket)for(const e of bucket)if(e.hp>0&&(e.x-x)**2+(e.y-y)**2<=rr)out.push(e)
    }
  }
  return out
}
let outlet
export function listen(fn){outlet=fn}
export function sound(s,kind,at,index=0){
  if(outlet && !s.silent) outlet(s,kind,at||s.hero,index)
}
export function fx(s,kind,x,y,extra={}){
  if(s.silent || s.fx.length>=280)return
  if(kind==='text' && s.fx.length>38){
    const prev=s.fx.findLast(f=>f.kind===kind && f.color===extra.color && Math.abs(f.x-x)+Math.abs(f.y-y)<46)
    if(prev && Number.isFinite(+extra.text) && Number.isFinite(+prev.text)){
      prev.text=String(+prev.text + +extra.text)
      return
    }
  }
  const life=extra.life??.35
  s.fx.push({kind,x,y,life,maxLife:life,...extra})
}
export function animate(s,name,t=.48){
  s.hero.anim=name
  s.hero.animTime=t
}
// Aussenposten verlangen Bewegung. Der Schutz steigt von 145 bis 245 m
// kontinuierlich. Wer an einem Hindernis steht, hat keine Laufgeschwindigkeit.
export const fieldRules={inner:145,outer:245,guard:.38,lootRadius:180,heal:7,delay:4,max:3,rage:.25}
export function fieldGuard(s){
  const h=s.hero, r=fieldRules
  if(!h.moving||Math.hypot(h.vx,h.vy)<70)return 0
  return r.guard*clamp((dist(h,s.core)-r.inner)/(r.outer-r.inner),0,1)
}
export function hurt(s,t,amount,cause='Treffer',kind=''){
  if(!t || t.hp<=0 || !(amount>0) || (s.debug && s.god))return 0
  const person=t===s.hero, base=t===s.core
  if(person){
    if(t.invuln>0 || rand(s)<Math.min(.45,mod(s,'evade')))return 0
    const ability=t.special>0?(s.char===0?.6:s.char===1?fieldRules.rage:0):0
    amount*=1-clamp(mod(s,'armor')+ability,0,.78)
    amount*=1-fieldGuard(s)
    // Belagerungsgranaten brechen Mauern. Ihre Splitter sind im Feld weniger tödlich.
    if(kind==='Belagerung')amount*=.77
    if(/frost|gift|eis|strom|blitz|brand|feuer|säure|plasma/i.test(cause))amount*=1-clamp(mod(s,'resist'),0,.65)
    t.invuln=.22*(1+mod(s,'immunity'))
    animate(s,'hit',.19)
  }else{
    if(!base&&t.type<2&&kind==='Belagerung')amount*=1.45
    amount*=1-clamp(mod(s,'buildingArmor')+(s.guard||0),0,.65)
  }
  const absorb=Math.min(amount,t.shield||0)
  t.shield=(t.shield||0)-absorb
  if(absorb && !t.shield)sound(s,'break',t)
  t.hp=Math.max(0,t.hp-(amount-absorb))
  t.flash=.15
  t.lastHit=s.time
  s.threat=base?'Kern':person?'Treffer':'Anlage'
  s.attacker=String(cause)
  s.hitAt=s.time
  sound(s,person?'ouch':base?'wood':'metal',t,s.char)
  fx(s,'text',t.x,t.y-24,{text:'−'+Math.ceil(amount),color:absorb?'#68e8ff':'#ff8560',life:.59})
  if(!t.hp){
    if(person && s.revives<mod(s,'revive')){
      s.revives++
      t.hp=t.max*.6
      t.invuln=3
      animate(s,'heal')
      sound(s,'heal',t)
      fx(s,'heal',t.x,t.y,{r:85,life:1})
    }else if(person||base){
      s.cause=(person?'Gefallen':'Kern zerstört')+' · '+cause
      s.phase='loss'
      animate(s,'loss',4)
    }
  }
  return amount-absorb
}
