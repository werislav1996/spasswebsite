// Jedes Manöver startet mit einer Kopie eines regulär zu Fuss erreichten Takts.
// Keine künstlichen Spawnorte, Gegnerfilter oder Änderungen am Bewegungsmodell.
import assert from 'node:assert/strict'
import {newGame,step} from '../mission.js'
import {karte,untergrund} from '../swiss-karte.js'
import {angle,face,dist,stand,vec,wall} from '../space.js'
import {spielen} from './swiss-weg.mjs'
const s=newGame(false,'swiss05'),m=karte(s.op),dt=1/120
const ort=p=>[p.x,p.y,p.z].map(x=>+x.toFixed(2))
const faelle=[
 ['Antritt Boot',-222,-109,[],0],['Austritt Kai',-205,-109,[],0],
 ['Pfeiler',-164,-109,[[-164,-103]],Math.PI/2],
 ['Laubentreppe',-156,-90,[],0],
 ['Brunnen',-100,-94,[[-104,-97],[-108.55,-97]],-Math.PI/2],
 ['Marktstand',-100,-94,[[-97,-97],[-92,-97]],-Math.PI/2],
 ['Holzknick',-173,-14,[],.36],['Rathaussteg',-76,-9,[],-Math.PI/2],
 ['Kiste',-114,-34,[[-109,-34],[-106.68,-33]],Math.PI/2],
 ['Laderampe',38,-145,[],Math.PI/2],['Kühlkai',38,-120,[],Math.PI/2],
 ['Platzkante',26,-42,[],Math.PI],['Reussbrücke',7,-13,[],Math.PI/2],
 ['Kaistiege',40.5,34,[],Math.PI/2],['Schiffskai',40.5,54,[],Math.PI/2],
 ['Werftquai',105,131,[],0],['Hangarrampe',129,131,[],0]
]
const offen=new Set(faelle),fehler=[]
let zahl=0
function takt(s,a,x=0,z=1,jump=false){
 const p=s.p
 step(s,{dx:angle(a-p.yaw),dy:-p.pitch,x,z,jump,crouch:p.crouch},dt)
 assert.equal(s.mode,'play')
}
function pruefe(standbild,[name,,,weg,richtung]){
 for(const [x,z] of weg){
  const q={x,z},p=standbild.p
  for(let j=0;dist(p,q)>.07;j++){
   assert(j<400,'Anlauf '+name+' '+ort(p))
   takt(standbild,face(p,q))
  }
 }
 for(const [art,drehung,lateral,vor] of [['gerade',0,0,1],['diagonal',-Math.PI/4+.21,1,1],['seitlich',-Math.PI/2,1,0],['rückwärts',Math.PI,0,-1]]){
  const q=structuredClone(standbild),p=q.p,a=richtung+drehung+Math.PI/2,ab=ort(p)
  const grund=()=>untergrund(m,p.x,p.z,p.y)
  const objekt=()=>{const b=wall(q,{...p,y:p.y+.57},vec(a),1.5).body;return b?.id||b?.type||b?.kind}
  const protokoll={name,art,ab,boden:grund(),objekt:objekt()}
  try{
   let luft=false
   for(let j=0;j<165;j++){
    takt(q,a,lateral,vor,!j)
    if(!p.ground||q.transit)luft=true
    if(luft&&p.ground&&!q.transit)break
   }
   Object.assign(protokoll,{landung:ort(p),grund:grund(),kontakt:objekt()})
   assert(luft&&p.ground&&!q.transit&&grund()>=0&&Math.abs(grund()-p.y)<.02)
   assert(stand(q,p.x,p.y,p.z,.32,1.76))
   const land={...p}
   for(let j=0;j<33;j++)takt(q,a,-lateral,-vor)
   assert(dist(p,land)>.38,'Lösen von der Kante')
   zahl++
  }catch(e){fehler.push({...protokoll,ende:ort(p),fehler:e.message})}
 }
 console.log(name,zahl,fehler.length)
}
const leitweg=['Bootssteg','Arkaden','Waschplatz','Arkaden','Kornmarkt','Bäckergasse','Kapellplatz','Kapellknick',
 'Kapellkai','Theaterplatz','Rathaus Süd','Rathaus Nord','Reussgasse','Backhof','Kornmarkt','Laubengang',
 'Alte Markthalle','Laderampe','Ufergang','Kopfsteinplatz','Brückenbogen','Bildwagen','Kehrplatz','Kaiweg','Schiffskai','Hangarrampe','Seehangar']
spielen(s,0,()=>{},{leitweg,nachTakt(q,i,t){
 if(t%4||!q.p.ground||q.p.crouch||q.transit||q.pose)return
 for(const f of offen){
  if(dist(q.p,{x:f[1],z:f[2]})>.48)continue
  offen.delete(f)
  pruefe(structuredClone(q),f)
 }
}})
assert.deepEqual([...offen],[])
assert.deepEqual(fehler,[])
console.log(zahl,'Landungen und Rückwege')
