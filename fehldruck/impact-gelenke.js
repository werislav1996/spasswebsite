// Die ersten drei Kontakte behalten ihre alte Reihenfolge. Die übrigen
// Positionen liegen in Weltkoordinaten und beschreiben auch die Renderpose.
export const gelenke=['feet','hip','chest','head','shoulderL','shoulderR',
 'handL','handR','footL','footR','armL','armR','legL','legR']
export const radien=[.147,.217,.203,.17,.135,.135,.087,.087,.106,.106,.1,.1,.112,.112]
export function mitte(a,b){
 return {x:(a.x+b.x)/2,y:(a.y+b.y)/2,z:(a.z+b.z)/2}
}
export const ort=p=>({x:p.x,y:p.y,z:p.z})
export const ruhepunkt=(e,r,i)=>({x:e.x+r[i*3]/10000,y:e.y+r[i*3+1]/10000,z:e.z+r[i*3+2]/10000})

// Vier Nachkommastellen für die Endpose. Ein bewegtes Deck verschiebt
// nur den Bezugspunkt. Nach dem Laden sind alle Geometrien reproduzierbar.
export function ruheWerte(e,kn){
 return kn.flatMap(p=>[Math.round(1e4*(p.x-e.x)),Math.round(1e4*(p.y-e.y)),Math.round(1e4*(p.z-e.z))])
}

// Ausserhalb des Budgets führen die drei tragenden Kontakte den Körper.
// Die lockeren Enden bleiben an derselben Körperachse, ohne neue Kräfte.
export function ergaenzen(e,n){
 const [f,h,t]=n
 const d=Math.hypot(t.x-h.x,t.y-h.y,t.z-h.z)||1
 const u={x:(t.x-h.x)/d,y:(t.y-h.y)/d,z:(t.z-h.z)/d}
 const yaw=e.yaw+(e.bodyFall?.roll||0),x=Math.cos(yaw),z=Math.sin(yaw)
 const dot=x*u.x+z*u.z
 const norm=Math.sqrt(Math.max(.0001,1-dot*dot))
 const r=norm>.02?{x:(x-u.x*dot)/norm,y:-u.y*dot/norm,z:(z-u.z*dot)/norm}:
  {x:Math.sin(yaw),y:0,z:-Math.cos(yaw)}
 const at=(p,side,up=0)=>({x:p.x+side*r.x+up*u.x,y:Math.max(e.y+.085,p.y+side*r.y+up*u.y),z:p.z+side*r.z+up*u.z})
 const all=[...n,at(t,0,.29)]
 for(const side of [-1,1])all.push(at(t,.217*side))
 for(const side of [-1,1])all.push(at(h,.31*side,-.028))
 for(const side of [-1,1])all.push(at(f,.135*side))
 for(let i=0;i<2;i++)all.push(mitte(all[4+i],all[6+i]))
 for(let i=0;i<2;i++)all.push(mitte(h,all[8+i]))
 return all
}

export function ruhePose(e){
 const b=e.bodyFall
 if(!b)return null
 let n=b.nodes??b.simple
 if(!n&&!b.rest)return null
 if(b.rest)n=gelenke.map((_,i)=>ruhepunkt(e,b.rest,i))
 else if(n.length===3)n=ergaenzen(e,n)
 const result={}
 for(let i=0;i<gelenke.length;i++)result[gelenke[i]]=n[i]
 const d=result.shoulderR,a=result.shoulderL
 const f=1/Math.max(.24,Math.hypot(d.x-a.x,d.y-a.y,d.z-a.z))
 const anHose=w=>({x:result.hip.x+w*f*(d.x-a.x),y:result.hip.y+w*f*(d.y-a.y),z:result.hip.z+w*f*(d.z-a.z)})
 result.thighL=anHose(-.135);result.thighR=anHose(.135);result.holster=anHose(.23)
 return result
}

// Aufzug, Tram und abkuppelnder Wagen bewegen Person und Fundstücke
// getrennt. Die Waffe auf dem Bahnsteig fährt nicht mit ihrem Besitzer.
export function mitfuehren(s,achse,delta,anBord){
 if(!delta)return
 for(const q of s.abgelegt142||[])if(anBord(q))q[achse]+=delta
 if(s.p?.sohle51&&anBord(s.p.sohle51))s.p.sohle51[achse]+=delta
 for(const q of s.faehrte51??[])if(anBord(q))q[achse]+=delta
 for(const e of s.enemies){
  for(const q of [e.drop,e.sideDrop,e.stain,e.blut51,e.sohle51,e.impact?.lache,...(e.zeug51||[]),...Object.values(e.parts||{})])
   if(q&&anBord(q))q[achse]+=delta
  if(e.hp>0||!anBord(e))continue
  e[achse]+=delta
  const b=e.bodyFall
  for(const p of b?.nodes??b?.simple??[])p[achse]+=delta
  if(b?.stuetz52?.x!=null)b.stuetz52[achse]+=delta
  if(b?.stop&&achse!=='y')b.stop[achse]+=delta
 }
}
