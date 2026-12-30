// Geschlossene Rohrwand mit echtem Querschnitt. Nach dem Segment
// 'closed' folgt die offene Rinne. Für offene Rutschen ist closed = -1.
export function chute({THREE:T,material,root},path,tone,name,N,closed,radius=.492){
 const out=[],S=20
 const band=(a,b,c,d)=>out.push(...a,...b,...c,...a,...c,...d)
 let prev
 for(let i=0;i<=N;i++){
   const p=path.getPointAt(i/N),dir=path.getTangentAt(i/N)
   const right=new T.Vector3().crossVectors(dir,new T.Vector3(0,1,0)).normalize()
   const up=new T.Vector3().crossVectors(right,dir).normalize()
   const row=[radius,radius-.042].map(r=>Array.from({length:S+1},(_,j)=>{
     const a=2*Math.PI*j/S
     return p.clone().addScaledVector(right,r*Math.sin(a)).addScaledVector(up,r*Math.cos(a)).toArray()
   }))
   const opening=i>closed?5:0
   for(let j=opening;j<S-opening;j++){
     const [a,b]=row
     if(!prev||i===N)band(a[j],b[j],b[j+1],a[j+1])
     if(prev){
       for(let f=0;f<2;f++)band(prev[f][j],row[f][j],row[f][j+1],prev[f][j+1])
       if(opening&&(j===opening||j===S-opening-1)){
         const m=j===opening?j:j+1
         band(prev[0][m],prev[1][m],b[m],a[m])
       }
     }
   }
   if(i===closed)for(let j=0;j<S;j++)if(j<5||j>=15)band(row[0][j],row[1][j],row[1][j+1],row[0][j+1])
   prev=row
 }
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(out,3))
 geo.computeVertexNormals()
 const mesh=new T.Mesh(geo,material(tone,0))
 mesh.name=name;mesh.layers.enable(2);root.add(mesh)
}
