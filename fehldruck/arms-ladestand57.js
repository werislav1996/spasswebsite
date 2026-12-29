import {bake,group,cyl,brass,nickel,iron} from './arms-mesh.js'

// Pro Sorte nur eine Vorlage. Auch die beiden Magazine bei der Übergabe
// dürfen unterschiedliche Laufbelegungen und Zeichenspannen zeigen.
const vorlagen=new Map()
const sorten={normal:nickel,hard:iron,tracer:0xefa839,fire:0xdb5022,explosive:0x934735}
function stapel(k,glas){
 const key=k+(glas?'Glas':'Deckel')
 if(!vorlagen.has(key)){
  const q=group()
  q.name='Ladung · '+k
  const farbe=sorten[k]??nickel
  if(glas){
   const schritt=88/6
   for(let i=0;i<6;i++){
    const y=(i+.5)*schritt
    cyl(q,brass,0,y,0,17,schritt-1)
    cyl(q,farbe,0,y+schritt*.32,0,18,3)
    if(!i)q.userData.indices=q.userData.build.i.length
   }
  }else{
   cyl(q,farbe,0,14,0,12,4)
   cyl(q,brass,0,16,0,5,2)
  }
  vorlagen.set(key,bake(q))
 }
 const o=vorlagen.get(key).clone()
 if(glas){
  const src=o.children[0].geometry
  // Die Spanne ist pro Lauf unabhängig. Die Vertexdaten bleiben geteilt.
  const b=new THREE.BufferGeometry()
  b.setIndex(src.index)
  for(const [name,data] of Object.entries(src.attributes))b.setAttribute(name,data)
  for(const m of o.children)m.geometry=b
 }
 return o
}

export function ladebild57(g,parts,n,cap,zahl){
 const {rounds,round}=parts,{boden,felder}=rounds.userData
 if(g.id==='gletscher'){
  // Auch ein halbes Segment hat Volumen. Am unteren Tankrand verankern.
  if(boden!=null){
   const h=zahl?n*felder/(cap*zahl):1
   rounds.scale.y=h
   rounds.position.y=boden*(1-h)
  }
  return
 }
 const plan=g.bau53?.rohre
 if(!plan&&!parts.mix)return
 const glas=g.magazine==='clear'
 if(glas&&plan)rounds.visible=false
 if(!parts.mix)parts.mix=Array.from({length:4},()=>({}))
 for(let j=0;j<4;j++){
  const fach=parts.mix[j],k=plan?.[j]
  if(fach.aktiv&&fach.aktiv!==fach[k])fach.aktiv.visible=false
  if(!k)continue
  if(!fach[k]){
   const q=fach[k]=stapel(k,glas)
   q.position.set(j%2?22:-22,glas?-97:0,j<2?-25:25)
   const parent=glas?rounds.parent:round
   parent.add(q)
  }
  // Die Reihe beginnt nach einem teilweisen Wechsel am nächsten Lauf.
  const rest=Math.floor((n+3-((j-g.count)&3))/4)
  const q=fach.aktiv=fach[k]
  q.visible=rest>0
  if(glas)q.children[0].geometry.setDrawRange(0,rest*q.userData.indices)
 }
}
