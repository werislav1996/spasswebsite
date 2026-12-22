// Für jedes Bauteil zuerst eine unabhängige Standprobe, dann die echte
// Eingabe mit Schwerkraft. Durchläufe vom Dorf bis ins Tal in oberalp-wege.
import assert from 'node:assert/strict'
import {writeFileSync} from 'node:fs'
import {join} from 'node:path'
import {newGame,step} from '../mission.js'
import {karte,untergrund} from '../swiss-karte.js'
import {stand,wall,move,face,dist,clear,vec} from '../space.js'
import {weg} from '../swiss-wege.js'
const s=newGame(false,'swiss09'),m=karte(s.op),p=s.p,dt=1/120,N=m.nodes
s.difficulty='normal'
for(const e of s.enemies)e.drillAbsent=true
assert.equal(m.name,'Weisser Tod')
const r=x=>+x.toFixed(3),xyz=p=>[p.x,p.y,p.z].map(r)
const boden=(q=p)=>untergrund(m,q.x,q.z,q.y)
const stellen=q=>Object.assign(p,{x:q.x,y:q.y,z:q.z,ground:true,vy:0,crouch:false,yaw:0,pitch:0})
const arm=(q,dx,dz)=>move(s,q,dx,dz,.32)
// Je ein Strahl auf den Rahmenausschnitt und auf die beiden freien Tore.
// Der Sehstrahl darf Glas durchqueren, der reguläre Treffer endet dort.
for(const [x,z,X,Z,glas] of [[458,2.6,458,3.4,true],[458,-2.6,458,-3.4,true],
 [419,-4,420,-4,true],[450,-4,451,-4,true],[419,0,420,0,false],[450,0,451,0,false],[459,0,468,0,false]]){
 const a={x,y:139.5,z},b={x:X,y:139.5,z:Z}
 assert(clear(s,a,b,.03,true))
 const hit=wall(s,a,vec(face(a,b),0),dist(a,b))
 assert.equal(hit.body?.kind,glas?'sglass':undefined)
 assert.equal(stand(s,(x+X)/2,136,(z+Z)/2,.32),!glas)
}
console.log('Vier Glasfelder und drei Durchgänge geprüft')
for(const name of ['Bergperron','Terrasse','Dachgarten','Helideck','Kameraplatz']){
 const q=N[name],zahlen={frei:0,kontakt:0,schacht:0}
 for(let x=q.x-q.w/2+.125;x<q.x+q.w/2;x+=.25)for(let z=q.z-q.d/2+.125;z<q.z+q.d/2;z+=.25){
  if(boden({x,y:q.y,z})!==q.y){
   assert(name==='Bergperron'&&x<404&&Math.abs(z)<2.05,'Boden '+[name,x,z])
   zahlen.schacht++
  }else zahlen[stand(s,x,q.y,z,.32)?'frei':'kontakt']++
  if(q.y===144){
   const decks=m.decks.filter(([a,b,c,d,y])=>x>a&&x<b&&z>c&&z<d&&y===144)
   assert.equal(decks.length,1,'Deck '+[x,z])
  }
 }
 console.log(name,zahlen)
}
for(const [a,b] of [['Aufgang','Dachabsatz'],['Terrassentür','Terrassenstieg']]){
 for(const [von,nach] of [[a,b],[b,a]]){
  const q={...N[von]}
  const route=weg(s,q,N[nach])
  for(const t of route){
   for(let j=0;dist(q,t)>.008&&j<500;j++){
    const d=dist(q,t),f=Math.min(1,.032/d)
    arm(q,f*(t.x-q.x),f*(t.z-q.z))
    assert(dist(q,t)<d-.0001,'Hänger '+von+' '+xyz(q)+' → '+xyz(t))
   }
   assert(Math.abs(q.y-t.y)<.021,'Höhe '+xyz(q)+' → '+xyz(t))
  }
  console.log(von,nach,xyz(q))
 }
}
let licht=100,proben=0
for(const {a,b} of m.oberalpTreppen){
 for(let j=0;j<=64;j++)for(const dx of [-1.46,0,1.46]){
  const u=j/64,x=a.x+dx,z=a.z+(b.z-a.z)*u,y=a.y+u*2
  assert(Math.abs(untergrund(m,x,z,y)-y)<.021,'Stufe '+[x,y,z])
  assert(stand(s,x,y,z,.32,2.39),'Kopfraum '+[x,y,z])
  licht=Math.min(licht,wall(s,{x,y:y+.16,z},{x:0,y:1,z:0},6).d+.16)
  proben++
 }
}
console.log('Stufenproben',proben,'minimale lichte Höhe',r(licht))
assert(licht>2.4)
function sprung(name,q,yaw,seite,film=false){
 stellen(q)
 p.yaw=yaw
 assert(stand(s,p.x,p.y,p.z,.32,2.12),'Start '+name+' '+xyz(p))
 if(film&&process.argv[2])writeFileSync(join(process.argv[2],'sprung.json'),JSON.stringify(s))
 let kontakt,scheitel=p.y
 const tick=(x,z,jump=false)=>step(s,{x,z,jump},dt,()=>{})
 for(let j=0;j<140;j++){
  tick(seite,1,!j)
  if(!j)assert(!p.ground&&p.vy>0)
  scheitel=Math.max(scheitel,p.y)
  const a=yaw+Math.atan2(seite,1)
  stand(s,p.x+.065*Math.sin(a),p.y,p.z-.065*Math.cos(a),.32,1.76,b=>{kontakt=b.id||b.kind;return false})
  if(p.ground)break
 }
 tick(0,0)
 const ort={...p}
 tick(-seite,-1)
 console.log(name,JSON.stringify({start:xyz(q),eingabe:[seite,1],scheitel:r(scheitel),landung:xyz(ort),boden:r(boden(ort)),
  kontakt:kontakt||'frei',schritt:[r(p.x-ort.x),r(p.z-ort.z)]}))
 assert(ort.ground&&stand(s,ort.x,ort.y,ort.z,.32)&&dist(ort,p)>.008,'Landung '+name)
}
for(const [j,{a,b,innen}] of m.oberalpTreppen.entries()){
 const t=(j%4===3?.5:.69),z=a.z+(b.z-a.z)*t
 for(const seite of [-.77,.77]){
  sprung(a.name,{x:a.x+Math.sign(seite)*(innen?.94:-.94),y:a.y+2*t,z},innen?0:Math.PI,seite,j===1&&seite>0)
 }
}
for(const [name,x,z,X,Z] of [['Terrasseneck',484,20.1,482.66,22.54],['Pfosten',397,2.9,398.84,3.46],
 ['Kabine',405,2.7,405.7,4.96],['Tresen',485,-1.44,485,-4],['Tisch',488.6,17.91,489.1,15.53]]){
 sprung(name,{x,y:136,z},face({x,z},{x:X,z:Z})-Math.atan(.47),.47)
}
