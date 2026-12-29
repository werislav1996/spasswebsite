// Kleine Ortsproben unabhängig vom Kampagnendurchlauf.
import assert from 'node:assert/strict'
import {newGame} from '../mission.js'
import {karte} from '../swiss-karte.js'
import {abfahrt,konvoiSchritt} from '../swiss-konvoi.js'
import {alltagBild} from '../swiss-alltag.js'
import {stand,clear,wall,smokeFree,move} from '../space.js'
import {floorAt} from '../layout.js'

function bau(s){
 const teile=[],gruppen=[],bewegt=[]
 const zeichne=(...werte)=>{
  assert(!werte.some(x=>typeof x==='number'&&!Number.isFinite(x)))
  teile.push(werte)
 }
 const k={begin(){const q={rotation:{}};gruppen.push(q);return q},end(){},
  box:zeichne,cyl:zeichne,flat:zeichne,ell:zeichne,halo:zeichne,wire:zeichne,sign:zeichne,shaft:zeichne}
 alltagBild(k,karte(s.op),bewegt)
 assert(teile.length>0)
 return {gruppen,teile,update:()=>bewegt.forEach(f=>f(s))}
}
function gang(s,x,y,z,x2,z2){
 const n=Math.ceil(Math.hypot(x-x2,z-z2)*4)
 for(let i=0;i<=n;i++){
  const u=x+(x2-x)*i/n,v=z+(z2-z)*i/n
  assert(Math.abs(floorAt(u,v,y,s)-y)<.2,s.op+' · Stufe '+u+'/'+v)
  assert(stand(s,u,y,v),s.op+' · Weg '+u+'/'+v)
 }
}
function schutz(s,id,x,y,z,u,v){
 const d=Math.hypot(x-u,z-v)
 const hit=wall(s,{x,y,z},{x:(u-x)/d,y:0,z:(v-z)/d},d)
 assert.equal(hit.body?.id,id,s.op+' · Deckung')
}
function stoff(s,x,y,z,u,v){
 const a={x,y,z},b={x:u,y,z:v}
 assert(clear(s,a,b)&&clear(s,b,a),'Geschosse müssen den Stoff durchqueren')
 assert(!smokeFree(s,a,b)&&!smokeFree(s,b,a),'Sichtschutz in beiden Richtungen')
}
function signal(s,bild,id,blick=()=>{}){
 const fahrzeug=s.sw.konvoi.find(q=>q.id===id)
 const zustand=()=>{bild.update();return bild.gruppen.map(q=>q.visible)}
 assert.deepEqual(zustand(),[true,false])
 const nichts=()=>{}
 blick()
 abfahrt(s,fahrzeug,nichts)
 assert.deepEqual(zustand(),[false,true])
 let dunkel=false
 while(s.t<6&&fahrzeug.strecke<22){
  s.t+=1/60
  konvoiSchritt(s,1/60,nichts,nichts,nichts)
  blick()
  if(fahrzeug.strecke<3&&!zustand()[1])dunkel=true
 }
 assert(dunkel,'Warnlampe muss blinken')
 assert(fahrzeug.strecke>=22,id+' an der Ausfahrt festgefahren')
 assert.deepEqual(zustand(),[false,false])
}
for(let i=1;i<=7;i++){
 const s=newGame(false,'swiss0'+i),bild=bau(s)
 switch(i){
  case 1:
   schutz(s,'Fahrplankasten',9.54,5.56,164,9.54,168)
   gang(s,-35,4,172,45,172)
   gang(s,11.24,4,167.6,11.24,170)
   break
  case 2:
   schutz(s,'Treppenwange 3',133,1.56,121,133,128)
   gang(s,104,0,116,201,116)
   gang(s,140,0,109,140,129)
   break
  case 3:
   // Von der Werkbank zum Werkzeugfenster und aussen am Fluter vorbei.
   gang(s,2855,0,72,2855,66)
   gang(s,2846,0,76,2856,76)
   schutz(s,'Polter 38',4525,5.56,88,4530,88)
   gang(s,4517,4,78,4517,91)
   gang(s,4513,4,88,4526,88)
   // Um die Stirnseite der Stämme, bis hinter die frühere unsichtbare Kante.
   gang(s,4525,4,91.45,4531,91.45)
   schutz(s,'Holzbrüstung Ost',4530,4.65,91.45,4534,91.45)
   schutz(s,'Holzbrüstung West',4514,4.65,88,4510,88)
   schutz(s,'Holzbrüstung Süd',4523,4.65,92,4523,95)
   for(const b of karte(s.op).solids.filter(b=>String(b.id).startsWith('Holzbrüstung'))){
    assert(!stand(s,b.x,4,b.z),b.id)
    assert(bild.teile.some(([x,y,z,w,h,d])=>x===b.x&&z===b.z&&w===b.w&&d===b.d&&y>4.5),b.id+' unsichtbar')
   }
   assert(!clear(s,{x:4522,y:5.56,z:88},{x:4550,y:5.56,z:82}))
   assert(clear(s,{x:4525,y:5.56,z:84},{x:4550,y:5.56,z:82}))
   break
  case 4:
   stoff(s,-5,5.56,40,-5,44)
   schutz(s,'Wäschewagen',-5,4.56,40,-5,44)
   assert(smokeFree(s,{x:-3,y:5.56,z:40},{x:-3,y:5.56,z:44}))
   gang(s,-9,4,40,2,40)
   bild.update()
   assert(bild.gruppen[0].rotation.x>0)
   break
  case 5:
   schutz(s,'Velohof',-53,5.56,30,-53,34)
   schutz(s,'Veloständer',-53,4.65,34.54,-53,31.5)
   // Die frühere Klemmstelle z=34.54 sowie die Mitte und die Hofseite des Streifens.
   for(const z of [33.56,34.04,34.54]){
    gang(s,-57.5,4,z,-48.5,z)
    const p={x:-57.5,y:4,z}
    for(const ziel of [-48.5,-57.5]){
     move(s,p,ziel-p.x,0,.32)
     assert(Math.abs(p.x-ziel)<.001,'Veloweg blockiert bei '+p.x+'/'+z)
    }
   }
   assert(!stand(s,-53,4,34.95),'Kaibrüstung muss geschlossen bleiben')
   gang(s,-61,4,27,-42,27)
   signal(s,bild,'swiss05/R3')
   break
  case 6:
   stoff(s,2928,1.56,4.2,2932,4.2)
   schutz(s,'Schiffsmotor',2921,1.56,3.78,2928,3.78)
   gang(s,2912,0,0,2946,0)
   gang(s,2912,0,-4,2946,-4)
   gang(s,2928,0,4.2,2932,4.2)
   break
  case 7:
   schutz(s,'Werkzeugwand',226,49.56,56,229,55.1)
   gang(s,212,48,61,228,61)
   assert(stand(s,225,48,56.8))
   signal(s,bild,'swiss07/R2',()=>assert(clear(s,{x:225,y:49.56,z:56.8},
    {x:154,y:43.56,z:61}),'Blick von der Werkbank zur Kehre'))
 }
 console.log(s.op,'· Ortsbild, Deckung und Wege bestanden')
}
