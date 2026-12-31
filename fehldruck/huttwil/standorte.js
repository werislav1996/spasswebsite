// Auf jeder benannten Strasse fünf räumlich verteilte Standorte.
// Die seitlichen Proben bevorzugen ein durchgehendes Trottoir. In den
// Kurven bleiben beide Blickrichtungen parallel zur lokalen Achse.
// Am oberen Höhenweg verläuft die amtliche Strassenlinie als Schleife
// auf dem befestigten Vorplatz. Nur dort zulassen, wo die Linie selbst
// auf dem Belag liegt und ein freier Weg in beide Richtungen besteht.
const weg=new Set(['road','walk','path','paved'])
const abstand=(p,q)=>Math.hypot(p.x-q.x,p.z-q.z)
const blick=(h,x,z,dx,dz)=>Math.max(-.235,Math.min(.185,
 Math.atan2(h(x+dx*9,z+dz*9)-h(x,z),9)-.021))
export function ansicht(p,zurueck=false){
 return {x:p.x,z:p.z,yaw:p.yaw+(zurueck?Math.PI:0),pitch:zurueck?p.gegen:p.hin}
}
export function standorte({ways,ground,height},guide,{name,chain}){
 const basis=[],alle=[]
 const laenge=chain.reduce((s,e)=>s+e.len,0)
 const schritt=Math.max(.72,Math.min(4.8,laenge/49))
 const ok=(x,z)=>weg.has(ways.cover(x,z))&&!ground.occupied(x,z,.41)&&ground.valid(x,z)
 for(const {x,z,dx,dz,len} of chain){
   const n=Math.ceil(len/schritt)
   for(let j=0;j<n;j++){
     const t=(j+.5)*len/n
     const X=x+t*dx,Z=z+t*dz
     if(ground.inside(X,Z))basis.push({x:X,z:Z,dx,dz})
   }
 }
 for(const p of basis){
   const {dx,dz}=p
   const vorplatz=ways.cover(p.x,p.z)==='paved'
   let best
   for(const r of [0,1.36,-1.36,2.39,-2.39,3.26,-3.26,4,-4,4.8,-4.8,5.55,-5.55,6.25,-6.25]){
     const x=p.x-r*dz,z=p.z+r*dx
     const typ=ways.cover(x,z)
     if(typ==='paved'&&(!vorplatz||Math.abs(r)>1.4))continue
     if(!weg.has(typ)||typ==='road'&&Math.abs(r)>2||!ok(x,z))continue
     let punkte=0,trottoir=0
     for(const s of [1,-1]){
       let frei=0
       for(const d of [1.6,3,5,8,13,21]){
         const X=x+dx*d*s,Z=z+dz*d*s
         if(!ok(X,Z))break
         frei++
         if(typ==='walk'&&ways.cover(X,Z)==='walk')trottoir++
       }
       if(frei<3){punkte=-1;break}
       punkte+=frei
     }
     if(punkte<0)continue
     const wert=punkte+(typ==='walk'?2+.75*trottoir:typ==='path'?3:typ==='paved'?-1:r===0?0:1.6)-.14*Math.abs(r)
     if(best&&best.wert>=wert||guide.nearest(x,z)!==name)continue
     let frei=true
     for(const s of [-5,5]){
       const q={x,z}
       ground.walk(q,dx*s,dz*s)
       if(Math.hypot(q.x-x-dx*s,q.z-z-dz*s)>.005){frei=false;break}
     }
     if(frei)best={x,z,typ,wert,yaw:Math.atan2(dx,-dz),hin:blick(height,x,z,dx,dz),gegen:blick(height,x,z,-dx,-dz)}
   }
   if(best)alle.push(best)
 }
 // Enden und längste Lücken der begehbaren Teile zuerst. Auch wenn
 // Teilstücke getrennt sind, werden ihre Zwischenräume nie interpoliert.
 const auswahl=[]
 for(let i=0;i<5;i++){
   let beste,wert=-Infinity
   for(const p of alle){
     const dist=i?Math.min(...auswahl.map(q=>abstand(p,q))):-abstand(p,{x:199.1,z:-126.2})
     if(i&&dist<Math.min(5,laenge/14))continue
     const score=dist+p.wert*Math.min(2.7,laenge*.0037)
     if(score>wert){wert=score;beste=p}
   }
   if(!beste)break
   auswahl.push(beste)
 }
 const kern={x:199.1,z:-126.2}
 return auswahl.sort((a,b)=>abstand(a,kern)-abstand(b,kern))
}
