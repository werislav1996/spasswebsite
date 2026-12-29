// Drei wiederverwendbare Segmente pro Material. Die Sichtbarkeit folgt
// dem Schaden des aktuellen Einzelbildes, auch beim Rückwärtssprung.
export function laborBild55(root){
 const T=globalThis.THREE,geometrie=new T.BoxGeometry(1,1,1),materialien=new Map(),teile=new Map()
 const farben={glass:0x98e4ed,metal:0x495d67,concrete:0x9b9990,wood:0xb98051}
 function segment(b){
  const g=new T.Group(),{mat,w,h,d}=b
  g.name='Übungsdeckung · '+mat
  function block(x,y,z,a,l,t,color,glas=false){
   const key=glas?'glas':color
   if(!materialien.has(key))materialien.set(key,new T.MeshBasicMaterial({color,transparent:glas,opacity:glas?.31:1,depthWrite:!glas}))
   const m=new T.Mesh(geometrie,materialien.get(key))
   m.position.set(x,y,z);m.scale.set(a,l,t);g.add(m)
  }
  const schwarz=0x1b2426,glas=mat==='glass'
  block(0,h/2,0,w,h,d,farben[mat],glas)
  for(const i of [-1,1]){
   const z=(d/2+.003)*i
   block(0,h-.037,z,w,.074,.009,schwarz)
   for(let n=-3;n<4;n++)block(n*.183,h-.037,z+i*.006,.112,.045,.005,glas?0xade8eb:0xf1c050)
   if(glas){
    block(0,.038,z,w,.028,.008,0xbbe2e5)
    for(const k of [-1,1])block(k*(w/2-.013),h/2,z,.026,h,.008,0x406470)
   }else if(mat==='wood'){
    for(let n=1;n<6;n++)block(0,.2*n,z,w,.013,.013,0x533929)
    for(const side of [-1,1])block(side*.49,.59,z,.074,1.18,.025,0x855537)
   }else if(mat==='metal'){
    for(let n=-3;n<=3;n++)block(n*.185,.594,z,.023,1.19,.018,0x263437)
   }else{
    block(0,.17,z,w,.27,.012,0x706e66)
    for(let n=-1;n<=1;n++)for(const y of [.51,1])block(n*.49,y,z,.036,.036,.012,0x484841)
   }
  }
  root.add(g)
  return g
 }
 return s=>{
  for(const g of teile.values())g.visible=false
  s.platten55?.forEach((b,i)=>{
   if(b.damageId&&s.damage[b.damageId]?.level)return
   const key=b.mat+i
   if(!teile.has(key))teile.set(key,segment(b))
   const g=teile.get(key)
   g.position.set(b.x,0,b.z);g.visible=true
  })
 }
}
