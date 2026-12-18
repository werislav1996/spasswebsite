import {plan,centers,roomAt,point,makeSpots,surface,doorway} from './plan.js'
import {furniture} from './furniture.js'
import {basics,basicFor} from './basics.js'

// Einige Ziele bezeichnen nur einen Teil des zugehörigen Möbels.
const extraSpots={blanket:['window','curtain'],sofa:['pillow'],tree:['landing','scratch'],
  bed:['duvet','underBed'],tunnel:['tunnelIn','tunnelOut'],floor0:['rug'],floor3:['mat']}

const R=.21, STEP=.125, COLS=169, ROWS=97
const dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z)
const box=(x,z,w,d)=>({x,z,w:w/2,d:d/2})
const overlap=(a,b,space=0)=>Math.abs(a.x-b.x)<a.w+b.w+space && Math.abs(a.z-b.z)<a.d+b.d+space
const inside=(p,b,r)=>Math.abs(p.x-b.x)<b.w+r && Math.abs(p.z-b.z)<b.d+r
const valid=p=>Number.isFinite(p?.x)&&Number.isFinite(p?.z)
const flat=(p)=>({x:p.x,z:p.z,y:0,room:roomAt(p)})
const same=(a,b)=>dist(a,b)<.022&&Math.abs((a.y||0)-(b.y||0))<.025
const index=(p)=>Math.round((p.x+10.5)/STEP)+COLS*Math.round((p.z+3)/STEP)
const grid=(i)=>flat({x:i%COLS*STEP-10.5,z:Math.floor(i/COLS)*STEP-3})
const cells=Array.from({length:COLS*ROWS},(_,i)=>grid(i))
const exits=centers.map(c=>centers.filter(next=>doorway(c.room,next.room)))

function boundaries() {
  const solid=[],occupied=[]
  for(const {room,x,z} of centers){
    for(const [key,dx,dz,w,d,,legs] of plan[room]){
      const owner=basicFor(key)?.id, bound={...box(x+dx,z+dz,w,d),owner}
      occupied.push(bound)
      if(legs) for(const [lx,lz,lw,ld] of legs) solid.push({...box(x+dx+lx,z+dz+lz,lw,ld),owner})
      else if(key==='food'||key==='water')solid.push(box(bound.x,bound.z,.34,.34))
      else solid.push(bound)
    }
    for (const [dx,dz] of [[1,0],[0,1]]){
      const next=centers.find(c=>c.x===x+dx*7&&c.z===z+dz*6)
      if(!next)continue
      const opening=doorway(room,next.room)?.82:0
      for(const s of [-1,1]){
        const half=dx?3:3.5,mid=s*(half+opening)/2
        solid.push(box(x+dx*3.5+dz*mid,z+dz*3+dx*mid,dx?.14:half-opening,dz?.14:half-opening))
      }
    }
  }
  return {solid,occupied}
}

// Wegraster für den ganzen Grundriss. Ein Flood-Fill validiert beim Einrichten
// alle Liegeplätze und beide Näpfe gemeinsam, bevor die Änderung sichtbar wird.
export function navigation(onChange=()=>{}){
  const home=makeSpots(), {solid,occupied}=boundaries()
  const spots={...home.spots},approaches={...home.approaches}
  const artSeat={...spots.sofa,yaw:Math.PI}
  const artFloor={...centers[0],yaw:Math.atan2(-2.56,-2.866)}
  const sillJump=point(2,1.83,-1.49)
  let stored=new Set()
  const isStored=key=>stored.has(basicFor(key)?.id)
  const placed=new Map()
  const passable=new Uint8Array(cells.length), prev=new Int32Array(cells.length), queue=new Int32Array(cells.length)
  let active=solid
  function free(p,r=R) {
    if(!valid(p)||r<0||!Number.isFinite(r)||Math.abs(p.x)>10.41-r||p.z< -2.91+r||p.z>8.91-r)return false
    for(const b of active)if(inside(p,b,r))return false
    return true
  }
  function rebuild(){
    active=solid.filter(b=>!stored.has(b.owner)).concat([...placed.values()].filter(v=>!v.item.mount&&v.item.type!=='rug').map(v=>v.bounds))
    for(let i=0;i<cells.length;i++)passable[i]=+free(cells[i])
  }
  rebuild()
  // Segment gegen die um Teds Radius erweiterten Grundrisse. Dadurch können
  // wir viele Rasterpunkte zu einer geraden Laufbewegung zusammenfassen.
  function clear(a,b) {
    const dx=b.x-a.x,dz=b.z-a.z
    for(const c of active){
      const x=c.x-a.x,z=c.z-a.z,w=c.w+R,d=c.d+R
      if(Math.abs(dx)<1e-8&&Math.abs(x)>=w || Math.abs(dz)<1e-8&&Math.abs(z)>=d)continue
      const x1=(x-w)/(dx||1e-10),x2=(x+w)/(dx||1e-10),z1=(z-d)/(dz||1e-10),z2=(z+d)/(dz||1e-10)
      if(Math.max(0,Math.min(x1,x2),Math.min(z1,z2))<Math.min(1,Math.max(x1,x2),Math.max(z1,z2)))return false
    }
    return true
  }
  function nearest(p) {
    const i=index(p)
    if(passable[i]&&clear(p,cells[i]))return i
    let closest=-1, best=.34
    for(let a=-2;a<=2;a++)for(let b=-2;b<=2;b++){
      const j=i+a+b*COLS
      if(passable[j]&&dist(p,cells[j])<best&&clear(p,cells[j])){best=dist(p,cells[j]);closest=j}
    }
    return closest
  }
  function flood(start,end=-1) {
    prev.fill(-1)
    if(start<0)return
    let head=0,tail=0
    prev[start]=start
    queue[tail++]=start
    while(head<tail){
      const n=queue[head++]
      if(n===end)break
      for(const d of [-1,1,COLS,-COLS]){
        const j=n+d
        if(passable[j]&&prev[j]===-1){prev[j]=n;queue[tail++]=j}
      }
    }
  }
  function walk(a,b) {
    if(!free(a)||!free(b))return null
    if(clear(a,b))return [flat(b)]
    const start=nearest(a), end=nearest(b)
    if(start<0||end<0)return null
    flood(start,end)
    if(prev[end]<0)return null
    const backwards=[b]
    for(let j=end;j!==start;j=prev[j])backwards.push(cells[j])
    backwards.push(cells[start])
    const out=[]
    let p=a, i=backwards.length-1
    while(i>=0){
      let j=0
      while(j<=i&&!clear(p,backwards[j]))j++
      if(j>i)return null
      p=backwards[j]
      out.push(flat(p))
      i=j-1
    }
    return out
  }
  function groundKey(p){
    return Object.keys(approaches).find(k=>same(spots[k],p))
  }
  function pathDown(p) {
    const chain=[p]
    let key=groundKey(p)
    if(!key&&p.y>.025){
      // Beim erneuten Rufen kann Ted gerade zwischen zwei Punkten derselben
      // Liegefläche stehen. Er muss weiterhin über deren Absprung absteigen.
      key=Object.keys(approaches).find(k=>{
        const prev=approaches[k],end=spots[prev],start=spots[k]
        return end&&start.y===end.y&&Math.abs(p.y-end.y)<.015&&
          dist(start,p)+dist(p,end)<dist(start,end)+.018
      })
    }
    if(key){
      while(key){
        const link=approaches[key]
        if(!link)break
        if(typeof link==='string'){key=link;chain.push(spots[key])}
        else{chain.push(link);break}
      }
    } else if(p.y>.025){
      // Ein älteres Ziel aus einer abgebrochenen Aktion darf nach dem
      // Einlagern keine unsichtbare Plattform in der Luft erzeugen.
      if(!free(p)||(!p.takeoff&&stored.size&&Object.keys(home.approaches).some(k=>!spots[k]&&same(home.spots[k],p))))return null
      const launch=p.takeoff||[[0,.5],[.5,0],[0,-.5],[-.5,0],[0,0]].map(([dx,dz])=>flat({x:p.x+dx,z:p.z+dz})).find(q=>free(q))
      if(!launch||p.y>1.12||dist(launch,p)>1.3)return null
      chain.push(launch)
    }
    return chain
  }
  function route(from,to) {
    if(!valid(from)||!valid(to)||!Number.isFinite(to.y??0)||!Number.isFinite(from.y??0)||(to.y??0)<0)return []
    if(same(from,to))return (free(to)||groundKey(to))?[{...flat(to),y:to.y||0}]:[]
    const down=pathDown(from),up=pathDown(to)
    if(!down||!up)return []
    const result=[]
    let a=from
    function push(p){
      if(same(a,p))return
      const jump=Math.abs((p.y||0)-(a.y||0))>.024
      result.push({...flat(p),y:p.y||0,...(jump?{jump:true}:{})})
      a=p
    }
    while(down.length>1&&up.length>1&&same(down.at(-1),up.at(-1))&&same(down.at(-2),up.at(-2))){
      down.pop();up.pop()
    }
    down.slice(1).forEach(push)
    const b=up.pop()
    if(!same(a,b)){
      const floor=walk(a,b)
      if(!floor)return []
      floor.forEach(push)
    }
    up.reverse().forEach(push)
    return result
  }
  function connected(cat){
    const goals=[...centers,...Object.values(spots).filter(p=>!p.y),...Object.values(approaches).filter(p=>typeof p!=='string')]
    if(cat)goals.push(pathDown(cat)?.at(-1)??cat)
    flood(index(centers[0]))
    return goals.every(p=>free(p)&&prev[nearest(p)]>=0)
  }
  function link(id,entry){
    // Wandbild und Liege bleiben auch ohne Sofa bzw. Wäschekorb nutzbar.
    // Bei der Liege wird der freie Absprungpunkt wie alle Wege geprüft.
    if(entry.item.type==='art'){
      entry.spot=spots.sofa?artSeat:artFloor
      entry.approach=spots.sofa?'sofa':null
    }else if(entry.item.type==='sill'){
      entry.approach=spots.laundry?'laundry':sillJump
    }
    spots[id]=entry.spot
    if(entry.approach)approaches[id]=entry.approach
    else delete approaches[id]
  }
  function attach(id,entry) {
    if(entry){
      placed.set(id,entry)
      link(id,entry)
    }else{
      placed.delete(id)
      delete spots[id]
      delete approaches[id]
    }
    rebuild()
  }
  function occupiedByCat(entry,cat) {
    if(!cat)return false
    if(entry.item.type==='art')return false
    if(entry.item.type==='sill')return cat.y>.76&&inside(cat,entry.bounds,.27)
    return inside(cat,entry.bounds,.32)
  }
  function mount(item,p,cat) {
    const {id,mount:m,type,w,d}=item
    if(p.x!==m.x||p.z!==m.z)return false
    const {x,z,room}=m
    const bounds=box(x,z,w,d)
    const old=[...placed.values()].find(e=>e.item.type===type)
    const entry={x,z,item,bounds}
    if(type==='bowls')entry.spot={...spots.food,yaw:0}
    if(type==='sill')entry.spot={x,z,room,y:item.h,yaw:0}
    if(occupiedByCat(entry,cat))return false
    if(type!=='art')for(const v of placed.values()){
      if(!v.item.mount&&overlap(bounds,v.bounds,.012))return false
    }
    // Erst die vollständige Konfiguration validieren. Ein misslungener
    // Austausch verändert weder das gerenderte Modell noch die alte Route.
    if(old)attach(old.item.id,null)
    attach(id,entry)
    if(!connected(cat)){
      attach(id,null)
      if(old)attach(old.item.id,old)
      return false
    }
    if(old&&old.item.id!==id)onChange(old.item.id,null)
    onChange(id,entry)
    return true
  }
  function place(id,p,cat){
    const item=furniture.find(f=>f.id===id)
    if(!item||!valid(p))return false
    if(item.mount)return mount(item,p,cat)
    const {x,z}=p, {w,d,type,h}=item, c=centers[roomAt(p)],dx=Math.abs(c.x-x),dz=Math.abs(c.z-z)
    const bounds=box(x,z,w,d), old=placed.get(id)
    if(dx+w/2>3.33||dz+d/2>2.83)return false
    // Nur echte Durchgänge freihalten. Eine ausgeräumte Fensterbank
    // etwa gibt ihre gesamte Fläche vor der geschlossenen Wand frei.
    for(const next of exits[c.room]){
      if(c.x===next.x){
        if(dx-w/2<1.04&&(z-c.z)*Math.sign(next.z-c.z)+d/2>2.08)return false
      }else{
        // Am bisherigen Tunnelplatz bleibt zwischen Möbel und Badtür
        // ein freier Gang. Die Wegprüfung unten gilt auch hier.
        const limit=c.room===4&&next.room===3&&stored.has('tunnel')?2.92:2.58
        if(dz-d/2<1.04&&(x-c.x)*Math.sign(next.x-c.x)+w/2>limit)return false
      }
    }
    if(c.room===4&&dx<1.56+w/2&&dz<1.41+d/2)return false
    if(cat&&(inside(cat,bounds,.45)||(old&&inside(cat,old.bounds,.32))))return false
    if(occupied.some(b=>!stored.has(b.owner)&&overlap(bounds,b,.06)))return false
    for(const [key,v] of placed)if(key!==id&&v.item.type!=='art'&&overlap(bounds,v.bounds,v.item.mount?.012:.06))return false
    for(const s of (type==='igloo'?[1,-1]:[1,-1,2,-2])){
      const side=(Math.abs(s)===1)?flat({x,z:z+s*(d/2+.36)}):flat({x:x+Math.sign(s)*(w/2+.36),z})
      const spot=type==='rug'||h?{...flat(p),y:h}:side
      const entry={x,z,item,bounds,spot,approach:h?side:null,flip:s===-1}
      attach(id,entry)
      if(connected(cat)){onChange(id,entry);return true}
    }
    attach(id,old)
    return false
  }
  function remove(id,cat){
    const entry=placed.get(id)
    if(!entry||occupiedByCat(entry,cat))return false
    attach(id,null)
    onChange(id,null)
    return true
  }
  function setStored(next){
    stored=next
    for(const item of basics){
      for(const key of [...item.keys,...(extraSpots[item.id]||[])]){
        if(stored.has(item.id)){
          delete spots[key]
          delete approaches[key]
        }else{
          if(home.spots[key])spots[key]=home.spots[key]
          if(home.approaches[key])approaches[key]=home.approaches[key]
        }
      }
    }
    for(const [id,entry] of placed)link(id,entry)
    rebuild()
  }
  function basicBlock(id,cat){
    if(!id||basicFor(id)?.id!==id)return 'space'
    for(const b of occupied){
      if(b.owner!==id)continue
      if(cat&&inside(cat,b,.23))return 'cat'
      if(stored.has(id))for(const entry of placed.values()){
        if(!entry.item.mount&&overlap(b,entry.bounds,.06))return 'space'
      }
    }
    return ''
  }
  function changeBasic(id,cat,hide){
    if(stored.has(id)===hide||basicBlock(id,cat))return false
    const before=stored,next=new Set(before)
    if(hide)next.add(id)
    else next.delete(id)
    setStored(next)
    if(connected(cat))return true
    setStored(before)
    return false
  }
  function restore(layout,hidden=[]){
    for(const id of placed.keys())remove(id)
    // Zuerst die freien Flächen der Grundausstattung wiederherstellen.
    // Sonst würden gespeicherte Käufe auf diesen Flächen verworfen.
    const ids=Array.isArray(hidden)?hidden.filter(id=>typeof id==='string'&&basicFor(id)?.id===id):[]
    setStored(new Set(ids))
    if(Array.isArray(layout))for(const row of layout.slice(0,furniture.length))place(row?.id,row)
    return placed.size
  }
  return {spots,centers,roomAt,free,route,place,remove,restore,connected,isStored,basicBlock,
    inUse:(id,cat)=>placed.has(id)&&occupiedByCat(placed.get(id),cat),
    storeBasic:(id,cat)=>changeBasic(id,cat,true),
    restoreBasic:(id,cat)=>changeBasic(id,cat,false),
    get stored(){return [...stored]},
    surface(p){for(const v of placed.values())if(v.item.type==='rug'&&inside(p,v.bounds,0))return 'carpet'
      const room=roomAt(p)
      if(stored.has('floor'+room))return room===1||room===3?'tile':'wood'
      if(room===1&&Math.abs(p.x-5.691)<.7835&&Math.abs(p.z-1.42)<.392)return 'carpet'
      return surface(p)},
    get layout(){return Array.from(placed,([id,{x,z}])=>({id,x,z}))}}
}
