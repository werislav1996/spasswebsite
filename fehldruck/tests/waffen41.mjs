// In der tatsächlichen Handkamera prüfen, auch ohne WebGL-Kontext.
import assert from 'node:assert/strict'
import {probe,rig,hand,nah,V} from './animationsprobe.mjs'
const {benchModel}=await import('../arms.js')
const renderer={domElement:{},compile(){},clearDepth(){},render(){}}
const kleidung=[]
rig.scene.traverse(o=>{
 if(/^(Arbeitsärmel|Manschette-[LR]|Hand-[LR])$/.test(o.name))kleidung.push(o)
})
assert.equal(kleidung.length,6)
function bild(p,pruefen){
 for(const [width,height] of [[1280,720],[390,844]]){
  renderer.domElement={width,height}
  rig.render(renderer,p.s,p.dt)
  rig.scene.updateMatrixWorld(true)
  rig.camera.updateMatrixWorld()
  pruefen(p.id+' '+width+'×'+height)
  for(const seite of ['L','R']){
   const bund=rig.scene.getObjectByName('Manschette-'+seite)
   nah(bund.getWorldScale(new V()).y,1)
  }
 }
}
// Eine Sichtlinie von der Kamera zum freien Teil der Patrone oder des
// Magazins darf weder Unterarm noch Manschette oder Finger schneiden.
function frei(o,ort,kontext){
 assert(o.visible,kontext+' · '+o.name)
 const v=o.localToWorld(new V(...ort))
 const z=v.clone().project(rig.camera)
 assert(Math.abs(z.x)<.97&&Math.abs(z.y)<.95&&Math.abs(z.z)<1,kontext+' · Bildrand')
 const strahl=new THREE.Raycaster(new V(),v.clone().normalize(),.1,v.length()-5)
 assert(!strahl.intersectObjects(kleidung,true).length,kontext+' · Hand im Sichtweg')
}
for(const id of ['xm25','g11','g28','svd','m14ebr','sg550sn']){
 const p=probe(id),oben=id==='g11'
 p.fill(p.cap-1);p.step({reload:true})
 const r=p.w.reload
 const alt=p.b.getObjectByName('mag'),neu=p.b.getObjectByName('Ersatzmagazin')
 for(const t of [.32,.411,.57,.619,.69]){
  p.phase(r,t)
  bild(p,kontext=>{
   if(t===.411){
    assert(!alt.visible&&!neu.visible)
    // Kein Sprung beim Tausch. Auch die lange Kassette ist vollständig
    // unter dem Bildrand, wenn das Ersatzmagazin den Platz übernimmt.
    const v=new V()
    for(const teil of [alt,neu])for(const kind of teil.children)kind.traverseVisible(o=>{
     if(!o.isMesh)return
     const pos=o.geometry.attributes.position
     for(let i=0;i<pos.count;i++){
      v.fromBufferAttribute(pos,i).applyMatrix4(o.matrixWorld).project(rig.camera)
      assert(v.y < -1,kontext+' · Magazinwechsel im Bild')
     }
    })
    return
   }
   const magazin=t===.32||t===.69?alt:neu
   frei(magazin,oben?[0,0,-79]:[0,-34,0],kontext+' · '+t)
   if(oben)frei(magazin,[0,0,-320],kontext+' · Kassettenende')
  })
 }
 assert.equal(p.g.mag,p.cap)
}
for(const aktiv of [0,1]){
 const p=probe('ksg')
 if(aktiv)p.step({alt:true})
 assert.equal(p.g.ksg.aktiv,aktiv)
 p.fill(p.cap-1);p.step({reload:true})
 const r=p.w.reload,patrone=p.b.getObjectByName('Ladepatrone')
 const klappen=['A','B'].map(k=>p.b.getObjectByName('Ladeklappe '+k))
 const bis=r.marks.find(m=>m[1]==='shell')[0]
 p.step({},bis-.16)
 bild(p,text=>frei(patrone,[0,0,0],text))
 assert(klappen[aktiv].rotation.x<0)
 nah(klappen[1-aktiv].rotation.x,0)
 p.step({},.16)
 assert(!patrone.visible)
 nah(klappen[aktiv].rotation.x,0)
 nah(patrone.position.x,aktiv?21:-21)
}
for(const n of [1,2,3]){
 const p=probe('g11',120)
 p.g.fireMode='burst';p.fill(n);p.draw()
 const teile=['Laufgruppe','Mündungslicht','mag'].map(k=>p.b.getObjectByName(k))
 const start=teile.map(o=>o.position.z)
 p.step({fire:true,pressed:true})
 for(let j=1;j<n;j++)p.step({},.034)
 p.step({},.026)
 assert.equal(p.shots().length,n)
 const hub=f=>teile.forEach((o,i)=>nah(o.position.z-start[i],f*(8+6*n)))
 hub(1)
 p.draw();hub(1)
 p.draw({motion:true});hub(.29)
 p.step({},.14);hub(0)
}
{
 const p=probe('xm25',60,{magazine:'long'})
 const knoechel=hand('L').getObjectByName('Mittelfinger')
 const daumen=hand('R').getObjectByName('Daumenkuppe')
 p.fill(2);p.step({reload:true})
 const r=p.w.reload
 p.phase(r,.075)
 assert(knoechel.rotation.y<-.6&&daumen.rotation.y<-.1)
 p.phase(r,.19)
 nah(knoechel.rotation.y,0)
 p.phase(r,1)
 nah(daumen.rotation.y,0)
 const bank=luft=>benchModel('xm25',{luft}).getObjectByName('Zündungsanzeige')
 const aufschlag=bank(false),zeit=bank(true)
 assert(aufschlag.position.x<0&&zeit.position.x>0)
}
console.log('Ladewege, Sichtlinien, Handgelenke, KSG-Röhren, G11-Salven und XM25-Anzeige geprüft.')
