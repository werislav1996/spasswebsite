// Generiert den lokal lesbaren Lageplan aus derselben Karte wie newGame.
// Die drei Simulationsproben zeichnen Anfahrten und Rundgänge getrennt auf.
import assert from 'node:assert/strict'
import {spawnSync} from 'node:child_process'
import {readFileSync,writeFileSync,mkdirSync,mkdtempSync,unlinkSync,rmdirSync} from 'node:fs'
import {fileURLToPath} from 'node:url'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {newGame} from '../mission.js'
import {karte,untergrund} from '../swiss-karte.js'
import {roehren} from '../swiss-roehren.js'
import {oeffnen,tueren,weg} from '../swiss-wege.js'
import {stand,len} from '../space.js'
const lokal=fileURLToPath(new URL('.',import.meta.url))
const ziel=join(lokal,'../previews/alpenrot/grundriss')
const neu=!process.env.SWISS_ATLAS
const tmp=process.env.SWISS_ATLAS||mkdtempSync(join(tmpdir(),'alpenrot-'))
if(neu)for(const probe of ['swiss-dienst','swiss-dienst-wege','swiss-dienst-runden']){
 const r=spawnSync(process.execPath,[join(lokal,probe+'.mjs')],{env:{...process.env,SWISS_ATLAS:tmp},stdio:'inherit'})
 assert.equal(r.status,0,probe)
}
const rund=x=>+x.toFixed(3)
const pos=q=>[rund(q.x),rund(q.z),rund(q.y)]
const daten=[],schichten=[]
let tuerzahl=0,verbindungen=0
function messung(s,art){
 const file=join(tmp,s.op+'-'+art+'.json'),inhalt=JSON.parse(readFileSync(file,'utf8'))
 if(neu)unlinkSync(file)
 return inhalt
}
function pruefen(s,m){
 for(const [i,gruppe] of m.links.entries())for(const [j,d] of gruppe){
  assert(m.links[j].some(([k,b])=>k===i&&Math.abs(b-d)<.01),s.op+' · Rückweg '+i+'/'+j)
  if(i<j)verbindungen++
 }
 for(const q of m.doors)oeffnen(s,q.id)
 tueren(s,1.3,()=>{})
 for(const q of m.doors){
  const ort=s.op+' · '+q.from+' / '+q.to
  assert.equal(s.sw.doors[q.id].open,1,ort)
  // Auch auf Rampen den Boden mitführen. Die nominelle Schwellenhöhe
  // gilt nur genau in der Wandebene, nicht auf dem Weg auf beiden Seiten.
  for(const v of [-1,1]){
   let y=q.y-q.h*.5
   for(let i=-10;i<=10;i++){
    const u=v*i*.075,x=q.x+(q.d>q.w?u:0),z=q.z+(q.w>q.d?u:0)
    const h=untergrund(m,x,z,i===-10?y+.55:y)
    assert(Math.abs(h-y)<(i===-10?.65:.235)&&stand(s,x,h,z,.31,1.76),ort+' · Boden oder Öffnung '+u)
    y=h
   }
  }
  tuerzahl++
 }
}
function verbindungsweg(s,folge){
 const a=[]
 for(let j=1;j<folge.length;j++){
  const vor=folge[j-1],nach=folge[j],abschnitt=weg(s,vor,nach)
  if(!abschnitt.length)continue // Luft- und Seilrouten besitzen eine eigene Ebene
  if(len(nach,abschnitt.at(-1))>.06)abschnitt.push(nach)
  const zuletzt=a.at(-1)
  if(zuletzt&&len(zuletzt.at(-1),vor)<.12)zuletzt.push(...abschnitt)
  else a.push([vor,...abschnitt])
 }
 return a.map(l=>l.map(pos))
}
for(let n=1;n<=12;n++){
 const s=newGame(false,'swiss'+String(n).padStart(2,'0')),m=karte(s.op)
 const reserve=messung(s,'reserve'),runden=messung(s,'runden')
 assert.equal(runden.spuren.length,s.enemies.filter(e=>e.sw.dienst&&e.sw.runde).length)
 assert.equal(reserve.rufe.length,3)
 for(const r of reserve.rufe)assert(r.ankunft>r.ab&&r.leute.length>0)
 const etagen=Array.from(new Set(m.rooms.map(q=>q.y))).sort((a,b)=>a-b)
 const flaechen=m.rooms.map(q=>[...pos(q),rund(q.w),rund(q.d),q.name,+q.inside,q.phase])
 const bau=m.solids.filter(q=>q.kind!=='sroof'&&q.kind!=='sdoor').map(q=>[
  rund(q.x),rund(q.z),rund(q.low),rund(q.w),rund(q.d),rund(q.high),q.kind==='swall'?0:q.kind==='sglass'?1:2])
 const rand=[...m.trottoirs,...(m.podeste||[]),...m.wiesen].map(q=>[...pos(q),rund(q.w),rund(q.d),q.name])
 const inseln=m.umläufe.map(q=>[q.b.taktik,q.arme.map(a=>a.map(pos))])
 const stollen=roehren(m).filter(b=>b.kind==='Tunnelwand').map(q=>{
  const l=q.form[5]/2,dx=Math.sin(q.winkel)*l*Math.cos(q.neigung),dz=Math.cos(q.winkel)*l*Math.cos(q.neigung)
  const dy=-l*Math.sin(q.neigung)
  return [-1,1].map(j=>pos({x:q.x+j*dx,y:q.y-q.form[4]*.5+j*dy,z:q.z+j*dz}))
 })
 const tueren=m.doors.map(q=>[q.x,q.z,rund(q.y-.5*q.h),q.w,q.d,q.from+' → '+q.to])
 const wege=m.ways.filter(q=>!['indoor','air','water','cable'].includes(q.kind)).map(q=>[pos(q.a),pos(q.b),q.w,q.kind])
 const figuren=s.enemies.map(e=>[...pos(e),e.posten,e.sw.arbeit,e.sw.gerät,e.sw.dienst?.pose,e.sw.reserve,e.board,e.seat,rund(e.yaw)])
 const fahrten=[...Object.entries(m.routes).map(([name,r])=>[name,r.map(pos)]),
  ...s.sw.konvoi.map(v=>[v.id,[v.ursprung,...v.kurs].map(pos)])]
 const spur=reserve.spuren.filter(([id])=>typeof id==='number')
 const anfahrt=reserve.spuren.filter(([id])=>typeof id==='string')
 // Im Lageplan gehören der Griff im Schlafraum und der Rückweg zur
 // gewählten Treppe zur Route. Beide Ausgänge öffnen erst nach dem Griff.
 if(n===1)s.sw.auftakt={tv:true,nei:true,ausgeruestet:true}
 const haupt=m.guides.map(g=>verbindungsweg(s,n===1?[g[0],m.nodes.Diele,m.nodes.Schlafzimmer,...g.slice(1)]:g))
 pruefen(s,m)
 daten.push({name:m.name,ort:m.zone,etagen,flaechen,bau,tueren,wege,rand,inseln,stollen,figuren,fahrten,anfahrt,
  start:pos(m.start),ende:pos(m.exit),spur,haupt,runden:runden.spuren,rufe:reserve.rufe,ereignisse:reserve.ereignisse})
 schichten.push(etagen.length)
 console.log(s.op,etagen.length,'Höhen',flaechen.length,'Räume',runden.spuren.length,'Rundgänge',tueren.length,'Türen')
}
if(neu)rmdirSync(tmp)
const form=n=>daten[n-1].flaechen.filter(q=>q[6]).map(q=>q[3]/q[4]).sort()
assert.notDeepEqual(form(8),form(11))
mkdirSync(ziel,{recursive:true})
writeFileSync(join(ziel,'lage.js'),'// Erzeugt durch tests/swiss-grundriss.mjs\nconst lage=[\n'+daten.map(q=>JSON.stringify(q)).join(',\n')+'\n]\n')
console.log(schichten.reduce((a,b)=>a+b),'Höhen,',tuerzahl,'Türen und',verbindungen,'beidseitige Graphverbindungen')
