// Ausrüstung, Signale, Bewegung und lichte Wege in derselben Szene prüfen.
import assert from 'node:assert/strict'
import {newGame} from '../mission.js'
import {karte} from '../swiss-karte.js'
import {move,stand} from '../space.js'
import {seecafe} from '../swiss-luzern-stadt.js'
import {winterdienst} from '../swiss-oberalp-dorf.js'
import {wartung} from '../swiss-schattenried-bild.js'
import {buehnendienst} from '../swiss-thun-glas.js'
import {nachbau} from '../swiss-bildbeweis.js'
import {aussenring,ringboden,ringteil} from '../werkhof-ringbild.js'
import {werkhof} from '../werkhof-plan.js'
import {werkhofStart} from '../werkhof.js'

function zeichnung(s,aufbau){
 const bewegt=[],gruppen=[],schilder=[],teile=[]
 let g
 const k={
  begin(x=0,y=0,z=0){
   assert(!g)
   g={position:{x,y,z},rotation:{x:0,y:0,z:0},visible:true}
   gruppen.push(g)
   return g
  },
  end(){g=null},
  sign(text,x,y,z){schilder.push({text,x,y,z,g})}
 }
 for(const art of ['box','ell','cyl','shaft','halo','wire','flat']){
  k[art]=(...v)=>{
   assert(v.slice(0,art==='flat'?5:6).every(Number.isFinite),art+' '+v)
   teile.push({art,v})
  }
 }
 aufbau(k,bewegt)
 assert(!g)
 function schritt(motion=false){
  for(const bewegung of bewegt)bewegung(s,{motion})
  return gruppen.map(o=>[...Object.values(o.position),...Object.values(o.rotation)])
 }
 const sichtbar=wort=>schilder.some(q=>q.text.includes(wort)&&(!q.g||q.g.visible))
 s.t=1
 const ruhig=schritt(true),vormals=schritt()
 s.t=2
 if(s.op!=='swiss11')assert.notDeepEqual(schritt(),vormals,s.op+' Bewegung')
 assert.deepEqual(schritt(true),ruhig,s.op+' Reduzierte Bewegung')
 // Zusätzlich zur Physik dürfen auch die neuen Bildkörper die
 // Mittelachse nicht belegen. Ebene Abziehbilder haben keine Höhe.
 function gang(x,y,z,X,Z){
  const p={x,y,z}
  const nahe=teile.filter(({art,v:[a,b,c,w,h,d]})=>art!=='flat'&&art!=='wire'&&
   b+h/2>y+.19&&b-h/2<y+1.77&&Math.max(x,X)+.29>a-w/2&&Math.min(x,X)-.29<a+w/2&&
   Math.max(z,Z)+.29>c-d/2&&Math.min(z,Z)-.29<c+d/2)
  for(const [u,v] of [[X,Z],[x,z]]){
   const n=Math.ceil(Math.hypot(p.x-u,p.z-v)/.11),dx=(u-p.x)/n,dz=(v-p.z)/n
   for(let i=0;i<n;i++){
    move(s,p,dx,dz,.32)
    assert(stand(s,p.x,y,p.z,.32),s.op+' '+[p.x,y,p.z])
    for(const {art,v:[a,b,c,w,h,d]} of nahe){
     assert(Math.abs(a-p.x)>=w/2+.29||Math.abs(c-p.z)>=d/2+.29,s.op+' '+art+' im Weg '+[a,b,c])
    }
   }
   assert(Math.hypot(p.x-u,p.z-v,p.y-y)<.025,s.op+' Halt '+[p.x,p.y,p.z]+' statt '+[u,y,v])
  }
 }
 return {schritt,sichtbar,gang}
}
{
 const s=newGame(false,'swiss05')
 const {sichtbar,gang}=zeichnung(s,seecafe)
 assert(sichtbar('CAFÉ')&&sichtbar('HANGAR')&&sichtbar('ALTSTADT'))
 gang(41,0,58,41,131)
 gang(41,0,131,104,131)
 gang(-230,0,-109,-222.4,-109)
 console.log('Luzern · Bootssteg, Seecafé und Werftquai')
}
{
 const s=newGame(false,'swiss09')
 const {sichtbar,gang}=zeichnung(s,(k,b)=>winterdienst(k,karte(s.op),b))
 assert(sichtbar('BERGRETTUNG')&&sichtbar('TROCKENRAUM'))
 gang(-164,0,60,-164,2)
 gang(435,136,-7,435,-19)
 console.log('Oberalp · Räumspur und Steg zur Bergrettung')
}
{
 const s=newGame(false,'swiss10')
 const {sichtbar,gang,schritt}=zeichnung(s,wartung)
 const p2=s.sw.konvoi.find(v=>v.id==='swiss10/panzer2')
 assert(sichtbar('NUR SÜD')&&!sichtbar('NORD FREI'))
 gang(138.5,0,103.5,151,103.5)
 assert(!stand(s,148,0,81))
 p2.hp=0;p2.hit=s.t
 schritt(true)
 assert(sichtbar('NUR SÜD'))
 s.t+=2
 schritt(true)
 assert(!sichtbar('NUR SÜD')&&sichtbar('NORD FREI'))
 gang(138.5,0,81,151,81)
 console.log('Schattenried · Wartung, Anzeige und beide Frachttore')
}
{
 const s=newGame(false,'swiss11'),m=karte(s.op)
 // Die Regietafel reagiert auf die Aufnahme, unabhängig von der Uhr.
 const {sichtbar,gang,schritt}=zeichnung(s,(k,b)=>buehnendienst(k,m,b))
 assert(sichtbar('VORLAGE')&&!sichtbar('AUSFALLTOR'))
 gang(1226,6,0,1255,0)
 for(const [x,z,yaw,ort] of [[1258.51,-.04,0,'Atelier'],[1278.83,-5.75,Math.PI/2,'Montage']]){
  Object.assign(s.p,{x,y:6,z,yaw,pitch:0})
  assert(stand(s,x,6,z,.32))
  assert.equal(nachbau(s,m),ort)
 }
 s.sw.evidence=true
 schritt(true)
 assert(!sichtbar('VORLAGE')&&sichtbar('AUSFALLTOR'))
 console.log('Thun · Probentor, beide Aufnahmepunkte und Regie')
}
{
 const s=werkhofStart(newGame(),31)
 const {sichtbar,gang}=zeichnung(s,(k,b)=>{
  ringboden(k)
  for(const q of werkhof.solids)ringteil(k,q)
  b.push(aussenring(k))
 })
 assert(sichtbar('ALTSTETTEN')&&sichtbar('KÜHLUNG')&&sichtbar('HQ'))
 for(const i of [-1,1]){
  gang(-115,0,i*92,115,i*92)
  gang(i*115,0,-92,i*115,92)
 }
 console.log('Werkhof West · alle vier Seiten des Aussenrings')
}
