// Die Stege und der Rang liegen im selben Hallenvolumen wie das Erdgeschoss.
// Auch der Dienst geht über die Antritte, Türen werden mit dem Podest versetzt.
const höhen={
 6:{b:3.1},
 7:{b:1.45,c:2.9,d:1.45,e:1.45,f:2.9,g:1.45,h:1.45,i:2.9},
 8:{b:3.1},
 12:{a:3,b:3,c:3}
}
export function empore(m){
 const plan=höhen[m.n]
 if(!plan)return
 const oben=new Map()
 for(const [i,r] of m.rooms.entries()){
  const anstieg=plan[r.code]
  if(!anstieg)continue
  r.y+=anstieg;r.h-=anstieg;m.decks[i][4]=r.y
  for(const p of m.posts)if(p.room===r.name)p.y=r.y
  for(const [j] of m.links[r.i]){
   const p=m.points[j]
   oben.set(p,Math.max(oben.get(p)||p.y,r.y))
  }
  // Vom Steg aus hat die Wache freien Einblick in die Halle bzw. auf die Bühne.
  if(r.code==='b'&&m.n!==7){
   const z=r.z+r.d*.5
   const wand=m.solids.find(q=>q.kind==='swall'&&Math.abs(q.x-r.x)<.01&&Math.abs(q.z-z)<.01&&q.w>r.w-.2)
   if(wand){
    wand.h=anstieg;wand.y=r.y-anstieg/2
    m.rails.push([r.x-r.w/2,z,r.x+r.w/2,z,r.y])
   }
  }
 }
 for(const [p,y] of oben){
  const dy=y-p.y
  p.y=y
  if(p.door==null)continue
  const i=m.solids.findIndex(b=>b.door===p.door),sturz=m.solids[i+1]
  m.doors[p.door].y+=dy;m.solids[i].y+=dy
  sturz.h-=dy;sturz.y+=dy/2
 }
 for(const e of m.ways){
  const {a,b}=e
  if(a.y===b.y)continue
  if(e.kind==='indoor'){
   e.kind='stairs';e.w=3.25
  }
  const d=Math.hypot(a.x-b.x,a.z-b.z,a.y-b.y)
  e.length=d
  for(const [p,q] of [[a,b],[b,a]])for(const link of m.links[p.i])if(link[0]===q.i)link[1]=d
 }
}
