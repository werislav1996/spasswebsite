// Raumprotokoll aus dem geladenen Missionsplan. Alle Koordinaten in Metern.
import {writeFileSync} from 'node:fs'
import {resolve} from 'node:path'
import {pathToFileURL} from 'node:url'
const root=process.argv[3]?pathToFileURL(resolve(process.argv[3])+'/'):new URL('../',import.meta.url)
const {newGame}=await import(new URL('mission.js',root))
const {karte,untergrund}=await import(new URL('swiss-karte.js',root))
const {stand}=await import(new URL('space.js',root))
const listen=[]
for(let n=1;n<=12;n++){
 const id='swiss'+String(n).padStart(2,'0'),s=newGame(false,id),m=karte(id)
 const räume=m.rooms.map((r,i)=>{
  const innen=q=>Math.abs(q.x-r.x)<r.w/2+.02&&Math.abs(q.z-r.z)<r.d/2+.02
  const nah=b=>innen(b)&&b.y+b.h/2>r.y+.39&&b.y-b.h/2<r.y+1.45
  const objekte=m.solids.filter(b=>nah(b)&&!['swall','sdoor','sglass','sroof'].includes(b.kind))
  const wache=s.enemies.filter(e=>!e.board&&!e.sw.reserve&&innen(e)&&Math.abs(e.y-r.y)<1.5)
  const weg=new Set(),gesehen=new Set([r.i])
  for(const v of gesehen)for(const [p] of m.links[v]){
   if(gesehen.has(p))continue
   const a=m.points[p]
   if(a.name)weg.add(a.name)
   else gesehen.add(p)
  }
  let frei=0,proben=0
  const dx=Math.min(1.5,r.w/4),dz=Math.min(1.5,r.d/4)
  for(let a=-r.w/2+dx/2;a<r.w/2;a+=dx)for(let b=-r.d/2+dz/2;b<r.d/2;b+=dz){
   const x=r.x+a,z=r.z+b
   if(Math.abs(untergrund(m,x,z,r.y)-r.y)<.23&&stand(s,x,r.y,z,.32,1.75))frei++
   proben++
  }
  return {i,name:r.name,x:r.x,y:r.y,z:r.z,phase:r.phase,w:r.w,d:r.d,innen:r.inside,zugang:[...weg],
   details:r.ausbau,elemente:objekte.map(q=>q.taktik||q.type||q.id||q.kind),stellung:objekte.filter(q=>q.h>=.82).map(q=>q.taktik||q.type||q.id||q.kind),
   deckung:objekte.filter(b=>b.h>=.84&&Math.max(b.w,b.d)>=.9&&!['pflanze','spielturm','rosen','ampel','linde','baum','laterne','schild','brunnen','tanne','steig','dachmast','kaigitter'].includes(b.type)).map(q=>q.taktik||q.type||q.id||q.kind),
   bauten:m.solids.filter(b=>b.taktik&&b.room===r.name).map(b=>b.taktik),
   umweg:m.umläufe?.filter(q=>q.ort===r.name).map(q=>q.b.taktik),
   personen:wache.map(e=>e.posten),
   posten:wache.map(e=>[e.sw.rolle,e.sw.arbeit,!!e.sw.runde]),frei,proben}
 })
 const regulär=s.enemies.filter(e=>!e.sw.reserve&&!e.board)
 listen.push({n,id,name:m.name,ort:m.zone,innen:räume.filter(r=>r.innen).length,ebenen:new Set(räume.map(q=>q.y)).size,
  türen:m.doors.length,räume,rollen:regulär.map(e=>e.sw.rolle),runden:regulär.filter(e=>e.sw.runde).length,
  gruppen:s.sw.reserve.map(g=>({von:g.ort,ziel:g.ziel,zahl:g.ids.length,fahrzeug:g.wagen})),
   reserve:s.enemies.filter(e=>e.sw.reserve).length,besatzung:s.enemies.filter(e=>!e.sw.reserve&&e.board).length,
  haupt:m.guides[0].map(a=>a.name),alternativ:m.guides[1].map(a=>a.name)})
 console.log(n,räume.length,listen.at(-1).innen,listen.at(-1).ebenen,regulär.length,listen.at(-1).runden,listen.at(-1).reserve,räume.filter(r=>!r.frei).map(r=>r.name))
}
writeFileSync(process.argv[2],JSON.stringify(listen,null,1)+'\n')
