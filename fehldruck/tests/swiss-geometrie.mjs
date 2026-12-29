// Wandprofile, echte Renderaufrufe, begehbare Ausweichwege und die
// auf dieselben Grundrisse angewendete Sicht- und Trefferprüfung.
import assert from 'node:assert/strict'
import {newGame} from '../mission.js'
import {roehrenBild,roehren} from '../swiss-roehren.js'
import {einbauBild} from '../swiss-gefechtsbild.js'
import {karte,untergrund,abschnitt} from '../swiss-karte.js'
import {stand,clear,wall,len,add} from '../space.js'
const fehler=[],ok=(test,...args)=>{if(!test)fehler.push(args.join(' · '))}
const augen=p=>({...p,y:p.y+1.58})
let meter=0,arme=0,profile=0,bauten=0
for(let n=1;n<=12;n++){
 const s=newGame(false,'swiss'+String(n).padStart(2,'0')),m=karte(s.op)
 for(const d of s.sw.doors)d.open=d.ziel=1
 function fussweg(ort,a,b){
  const schritte=Math.ceil(len(a,b)/.15)
  for(let i=0;i<=schritte;i++){
   const [x,y,z]=['x','y','z'].map(k=>a[k]+(b[k]-a[k])*i/schritte)
   const h=untergrund(m,x,z,y)
   if(Math.abs(y-h)>.235||!stand(s,x,h,z,.34,1.76)){
    const block=m.solids.filter(q=>Math.abs(q.x-x)<q.w/2+.34&&Math.abs(q.z-z)<q.d/2+.34&&q.low<y+1.76&&q.high>y+.23)
    ok(false,n,ort,'Durchgang',x.toFixed(2),y.toFixed(2),z.toFixed(2),h,block.map(b=>b.taktik||b.id||b.type||b.kind))
    return
   }
   assert(untergrund(m,x,z,y,true)?.phase)
  }
  meter+=len(a,b)
 }
 for(const {b,arme:seiten} of m.umläufe){
  const ort=b.taktik
  assert.equal(seiten.length,2)
  for(const a of seiten){
   for(let i=1;i<a.length;i++){
    assert(m.links[a[i-1].i].some(([j])=>j===a[i].i))
    fussweg(ort,a[i-1],a[i])
   }
   arme++
  }
  const a=seiten[0],von=augen(a[0]),bis=augen(a.at(-1))
  ok(!clear(s,von,bis,.03,true),n,ort,'ungedeckte Mitte')
  assert(!m.links[a[0].i].some(([i])=>i===a.at(-1).i))
 }
 if(n===2){
  for(const w of m.ways)if(w.a.phase===2&&w.b.phase===2&&/Nord|Süd/.test(w.a.name+w.b.name)){
   fussweg(w.a.name+' → '+w.b.name,w.a,w.b)
   fussweg(w.b.name+' → '+w.a.name,w.b,w.a)
  }
  // Neben den vier Galeriepodesten gibt es drei neue Bodenfelder im Zollbereich.
  const podeste=m.podeste.filter(p=>!p.ortsbelag)
  assert.deepEqual(podeste.map(p=>p.name).sort(),[
   'Podest Nord','Ostpodest Nord','Podest Süd','Ostpodest Süd','Sperrgepäck','Zollkontrolle','Dienstausgang'
  ].sort())
  for(const p of podeste){
   const q=m.nodes[p.name]
   assert(q.y===p.y&&q.phase===p.phase,p.name+' · Anschluss')
   for(const {x,z} of [p,q]){
    assert.equal(untergrund(m,x,z,p.y),p.y,p.name+' · Boden')
    assert(stand(s,x,p.y,z,.34),p.name+' · begehbar')
   }
  }
  assert(m.ortsfelder.some(p=>p.name==='Personalflur'))
 }
 const achse={2:['Schalter','Fluggastbrücke'],5:['Laubengang','Laderampe'],
  8:['Druckschleuse','Sanität'],10:['Entwässerung','Werkstiege'],12:['Marktgasse','Hoftreppe']}[n]
 if(achse){
  const [a,b]=achse.map(k=>augen(m.nodes[k]))
  assert(len(a,b)>100)
  for(const h of [.99,1.58,1.8]){
   const q=p=>({...p,y:p.y-1.58+h})
   assert(!clear(s,q(a),q(b),.03,true)&&!clear(s,q(b),q(a),.03,true),n+' Sichtachse '+achse)
  }
 }
 const umbau=m.solids.filter(b=>b.taktik)
 assert(umbau.length>0)
 for(const b of umbau){
  const grund=b.y-b.h/2,ort=b.taktik
  // Bewegungsraum für den Gegenpanzer und seine Begleitung östlich des Westtors.
  if(n===11&&b.x>135)for(const w of m.ways.filter(e=>['road','tunnel'].includes(e.kind))){
   const u=abschnitt(w,b.x,b.z),x=w.a.x+(w.b.x-w.a.x)*u,z=w.a.z+(w.b.z-w.a.z)*u
   ok(Math.hypot(x-b.x,z-b.z)-Math.hypot(b.w,b.d)*.5>4.5,n,ort,'Fahrgasse',w.a.name,w.b.name)
  }
  const bild=[],teil=(...p)=>bild.push(p)
  einbauBild({box:teil,ell:teil,cyl:teil,shade(){},sign(){},
   stamp(name,format){assert(name&&format>0);return name},
   poster(uv,x,y,z,w,h){assert(uv&&w>0&&h>0&&[x,y,z].every(Number.isFinite))}},b)
  ok(bild.length>=2&&bild.every(p=>p.slice(0,6).every(Number.isFinite)&&p[3]>0&&p[4]>0&&p[5]>0),n,ort,'Bildkörper')
  ok(Math.abs(untergrund(m,b.x,b.z,grund)-grund)<.03,n,ort,'Boden')
  ok(!stand(s,b.x,grund,b.z,.31),n,ort,'begehbar')
  const dir=b.w>b.d?{x:0,y:0,z:1}:{x:1,y:0,z:0}
  const p=add(b,dir,-Math.min(b.w,b.d)/2-.04)
  ok(wall(s,p,dir,.2).d<.08,n,ort,'Fehlender Einschlag')
  for(const q of m.solids){
   if(q===b||q.floor||q.high<grund+.24||q.low>grund+b.h-.05)continue
   if(Math.abs(q.x-b.x)<(b.w+q.w)/2-.025&&Math.abs(q.z-b.z)<(b.d+q.d)/2-.025)
    ok(false,n,ort,'Überlappung',q.taktik||q.id||q.type||q.kind,q.x,q.z)
  }
  bauten++
 }
 const bild=[]
 roehrenBild({box:(...p)=>bild.push(p)},m,{accent:0x881911})
 for(const b of roehren(m)){
  const decke=b.kind==='Tunneldecke'
  const p=bild.shift()
  assert.deepEqual(p.slice(0,6),b.form)
  assert.equal(p[8],b.neigung);assert.equal(p[9],b.winkel)
  if(!decke)bild.shift()
  const c=Math.cos(b.winkel),t=Math.sin(b.winkel),j=Math.sign(b.v)
  const v=decke?{x:-t*Math.sin(-b.neigung),y:Math.cos(b.neigung),z:-c*Math.sin(-b.neigung)}:{x:c*j,y:0,z:-t*j}
  const halb=b.form[decke?4:3]*.5
  for(const u of [-.39,0,.39]){
   const mitte=add(b,{x:t*Math.cos(b.neigung),y:-Math.sin(b.neigung),z:c*Math.cos(b.neigung)},b.form[5]*u)
   const a=add(mitte,v,-halb-.19),z=add(mitte,v,halb+.19)
   assert(Math.abs(b.strahl(a,v,1)-.19)<.0001)
   ok(!clear(s,a,z,.01,true)&&!clear(s,z,a),n,b.kind,'freie Sicht',b.x,b.z)
   ok(wall(s,a,v,.95).d<.201,n,b.kind,'kein Kontakt',b.x,b.z)
   if(!decke)ok(!stand(s,mitte.x,mitte.y-1.2,mitte.z),n,b.kind,'Durchgang')
  }
  profile++
 }
 assert.equal(bild.length,0)
}
console.log({arme,meter:Math.round(meter),profile,bauten})
assert(arme>=40&&profile>=130&&bauten>=75)
assert.equal(fehler.length,0,fehler.join('\n'))
