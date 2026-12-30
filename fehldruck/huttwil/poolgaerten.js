// Das Wasser bleibt innerhalb der AV-Konturen. Auf den in SWISSIMAGE
// erkennbaren Randflächen werden Platten, Rollabdeckungen und einzelne
// Möbel ergänzt. Die Möbel und der Öffnungsgrad sind nachempfunden.
// Jeweils Beginn und Ende der Längsseite mit Platz im Garten davor.
const ivory=0xe0ded1,silver=0x747d82
const pools=[
 [914.18,-56.37,918.73,-63.26,2.79,0xc3bca7,0x875440,4.42],
 [912.53,-521.09,922.15,-520.97,1.55,0x9e9287,0xf0e1bb,4.63],
 [950.03,150.89,957.39,146.64,1.61,0xa78b6c,0x44615c,4.50],
 [1138,-485.14,1141.77,-493.34,1.42,0xccc5ac,0x5072a2,4.21],
 [1098.79,-559.47,1105.37,-553.78,1.14,0xb1a693,0x607480,4.20],
 // Die Haube überspannt auch die beiden abgerundeten Stirnseiten.
 [1225.98,-554.58,1232.31,-561.85,1.17,0xcbc6b2,0x829899,4.67,1227.64,-556.49],
 // Rotbachweg 11 mit Aussentreppe, Bäch 3 mit ovalen Stirnseiten
 // und Buchenweg mit seitlichem Zugang vom Sitzplatz.
 [-1301.17,-489.36,-1303.57,-481.5,1.276,0xc7bca8,0x516b79,4.401],
 [-1362.91,46.71,-1354.43,41.88,1.483,0xbdb5a2,0x546878,4.76,-1360.83,45.53],
 [-1091.84,-124.74,-1096.03,-132.86,1.507,0xbaafa0,0x304c7f,5.003]
].map(([x,z,u,v,d,stone,fabric,width,x0=x,z0=z],i)=>{
 const len=Math.hypot(u-x,v-z),dx=(u-x)/len,dz=(v-z)/len
 const p=(s,t)=>[x+dx*s-dz*t,z+dz*s+dx*t]
 const strip=(l,r,b,e)=>[...p(l,b),...p(r,b),...p(r,e),...p(l,e)]
 return {x0,z0,i,d,stone,fabric,p,strip,len,width,dx,dz}
})

export function poolSurfaces(){
 const sites=pools.map(({strip,len,d})=>({type:'yard',surface:'slabs',rings:[strip(-.24,len+.24,0,d)]}))
 // Verbindung der Terrasse mit dem Weg an der Hausecke am Lerchenweg.
 sites.push({type:'yard',surface:'slabs',rings:[[919.1,-60.73,919.85,-61.83,930.66,-55.27,929.77,-54.07]]})
 return sites
}

export function poolDeck(model,r,top){
 const touches=(x,z)=>r.some((q,i)=>!(i%2)&&Math.hypot(q-x,r[i+1]-z)<.02)
 if(touches(1225.23,-512.79)){
   roundSteps(model,top)
   return
 }
 const site=pools.find(({x0,z0})=>touches(x0,z0))
 if(!site)return
 const {kit:k,ground,ways,height}=model,{p,strip,dx,dz,len,d,stone,fabric,width,i}=site
 const a=-Math.atan2(dz,dx),ink=0x585652
 function box(s,h,t,w,b,l,c,m=0,tilt=0){
   const [x,z]=p(s,t)
   k.box(x,top+h,z,w,b,l,c,m,0,a,tilt)
 }
 const fit=(s,t)=>{
   const [x,z]=p(s,t)
   return !ground.occupied(x,z,.075)&&!['walk','rail','path','road','parking','water'].includes(ways.cover(x,z))&&
          Math.abs(height(x,z)-top)<.53
 }
 const items=[],bay={i,items,panels:0}
 ;(model.poolDecks??=[]).push(bay)
 const n=Math.round(len/.768),l=len/n
 for(let j=0;j<n;j++){
   const s=(j+.5)*l
   if(![s-.34,s,s+.34].every(u=>[.23,d*.5,d].every(t=>fit(u,t))))continue
   // Platten knapp unter dem Beckenrand. Die Aussenseite greift in
   // den Rasen, damit am Übergang kein Spalt sichtbar wird.
   box(s,-.298,(d+.163)/2,l-.012,.606,d-.163,stone,5)
   box(s,-.306,d,l,.596,.072,ink)
   bay.panels++
 }
 const available=(u,t,w,b)=>[u-w/2,u,u+w/2].every(s=>[t-b/2,t,t+b/2].every(q=>fit(s,q)))
 if(i===6||i===7){
   // Zwei unterschiedliche Weiten. Der obere Rand der eingeschobenen
   // Schale bleibt unter der nächsten Schale, auch an der Mittellinie.
   const n=i===6?9:12,step=len/n
   for(const t of [.196,-width-.196]){
     box(len/2,-.236,t,len+.419,.562,.376,stone,37)
     box(len/2,.081,t,len+.419,.064,.139,silver,6)
   }
   for(let j=0;j<n;j++){
     const s=(j+.5)*step,e=Math.floor(j/3)*.048
     const rise=i===6?.437:.573,side=i===6?.727:1.512
     const wide=width/2+.119+e
     for(const sign of [-1,1]){
       const slope=Math.atan2(rise,wide),at=-width/2+sign*wide
       box(s,(side+e)/2,at,step-.018,side+e,.052,0x90bac5,8)
       const [x,z]=p(s,-width/2+sign*wide/2)
       k.box(x,top+side+e+rise/2,z,step-.016,.046,Math.hypot(wide,rise),0x96bac4,8,sign*slope,a)
       for(const m of j===n-1?[j,n]:[j]){
         const [x,z]=p(m*step,at),[u,v]=p(m*step,-width/2)
         box(m*step,(side+e)/2,at,.077,side+e,.081,ivory,6)
         k.wire(x,top+side+e,z,u,top+side+rise+e,v,.079,ivory,'box')
       }
     }
     box(s,side+e+rise,-width/2,step+.034,.083,.074,ivory,6)
   }
   for(const side of [0,len]){
     box(side,.381,-width/2,.052,.759,width+.282,0x8eb5bc,8)
     box(side,.776,-width/2,.081,.069,width+.331,ivory)
   }
   items.push('Schiebehaube')
   return
 }
 if(i===4||i===5){
   // Teilweise zusammengeschobene Überdachung. Transparente
   // Segmente liegen auf zwei Schienen über dem Beckenrand.
   for(const t of [.109,-width-.109]){
     if(i===5)box(len/2,-.249,t,len,.582,.275,stone,37)
     box(len/2,.093,t,len,.078,.057,ink)
   }
   const spans=i===4?3:6
   for(let j=0;j<spans;j++){
     const s=.41+j*.756
     for(let side=-1;side<=1;side+=2){
       const t=-width/2+side*(width/4+.05)
       const [x,z]=p(s,t)
       k.box(x,top+.654,z,.761,.059,width/2+.183,0x97c4cf,8,side*.226,a)
       box(s,.26,-width/2+side*(width/2+.116),.765,.393,.061,0xa8c3bd,8)
     }
   }
   for(let q=0;q<=spans;q++){
     const s=.034+q*.756
     for(const side of [-1,1]){
       const t=-width/2+side*(width/2+.116)
       const [x,z]=p(s,t),[X,Z]=p(s,-width/2)
       k.wire(x,top+.403,z,X,top+.904,Z,.049,ink)
       box(s,.242,t,.053,.397,.077,ink)
     }
   }
   items.push('Schiebehaube')
 }else{
   // Aufrollvorrichtung auf der dem Einstieg abgewandten Stirnseite.
   const s=i===2?len-.38:.38
   const [x,z]=p(s,.061),[X,Z]=p(s,-width-.061)
   for(const t of [.061,-width-.061])box(s,.211,t,.132,.368,.118,ink)
   k.wire(x,top+.38,z,X,top+.38,Z,.336,fabric)
   items.push('Rolle')
 }
 if(i===4||i===5)return
 for(const t of i===0?[1.05,2.04]:[.926]){
   const u=i===2?len*.37:len*.61
   if(!available(u,t,2.06,.77))continue
   for(const f of [-.62,.62])for(const j of [-.258,.258])
     box(u+f,.134,t+j,.083,.27,.086,ink)
   box(u,.276,t,1.937,.095,.704,ink)
   box(u+.314,.368,t,1.32,.133,.662,fabric)
   box(u-.636,.517,t,.716,.126,.66,fabric,0,-.487)
   box(u-.75,.655,t,.212,.121,.55,0xf1e7d0,0,-.487)
   const ring=strip(u-1.02,u+1.02,t-.372,t+.372)
   ground.block(ring)
   items.push('Liege')
 }
}

// Aussenleiter an der Ostseite des Rundbeckens. Jede Stütze beginnt
// am tatsächlichen Rasen, die innere Leiter endet unter dem Wasserspiegel.
function roundSteps({kit:k,ground,height},top){
 const x=1228.465,z=-513.82
 const point=(u,v,h)=>[x+v,top+h,z+u]
 const bar=(a,b)=>k.wire(...a,...b,.055,0xd5d6c8)
 for(const s of [-.28,.28]){
   const low=height(x+4.17,z+s)-top-.08
   let a=point(s,4.17,low)
   for(let j=0;j<=10;j++){
     const phi=j*Math.PI/10
     const b=point(s,3.425+.347*Math.cos(phi),.62+.32*Math.sin(phi))
     bar(a,b);a=b
   }
   bar(a,point(s,3.06,-.87))
 }
 for(let i=0;i<4;i++){
   const v=4.063-i*.111
   const h=height(x+4.17,z)-top
   k.box(...point(0,v,h+(i+1)*(.28-h)/4),.21,.062,.625,0xb2b9b0,6)
   bar(point(-.28,3.06,-.72+.245*i),point(.28,3.06,-.72+.245*i))
 }
 ground.post(x+3.871,z,.365)
}
