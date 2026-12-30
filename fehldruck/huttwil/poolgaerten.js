// Das Wasser bleibt innerhalb der AV-Konturen. Auf den in SWISSIMAGE
// erkennbaren Randflächen werden Platten, Rollabdeckungen und einzelne
// Möbel ergänzt. Die Möbel und der Öffnungsgrad sind nachempfunden.
// Jeweils Beginn und Ende der Längsseite mit Platz im Garten davor.
const pools=[
 [914.18,-56.37,918.73,-63.26,2.79,0xc3bca7,0x875440,4.42],
 [912.53,-521.09,922.15,-520.97,1.55,0x9e9287,0xf0e1bb,4.63],
 [950.03,150.89,957.39,146.64,1.61,0xa78b6c,0x44615c,4.50],
 [1138,-485.14,1141.77,-493.34,1.42,0xccc5ac,0x5072a2,4.21],
 [1098.79,-559.47,1105.37,-553.78,1.14,0xb1a693,0x607480,4.20]
].map(([x,z,u,v,d,stone,fabric,width],i)=>{
 const len=Math.hypot(u-x,v-z),dx=(u-x)/len,dz=(v-z)/len
 const p=(s,t)=>[x+dx*s-dz*t,z+dz*s+dx*t]
 const strip=(l,r,b,e)=>[...p(l,b),...p(r,b),...p(r,e),...p(l,e)]
 return {x,z,i,d,stone,fabric,p,strip,len,width,dx,dz}
})

export function poolSurfaces(){
 const sites=pools.map(({strip,len,d})=>({type:'yard',surface:'slabs',rings:[strip(-.24,len+.24,0,d)]}))
 // Verbindung der Terrasse mit dem Weg an der Hausecke am Lerchenweg.
 sites.push({type:'yard',surface:'slabs',rings:[[919.1,-60.73,919.85,-61.83,930.66,-55.27,929.77,-54.07]]})
 return sites
}

export function poolDeck(model,r,top){
 const site=pools.find(({x,z})=>r.some((q,i)=>!(i%2)&&Math.hypot(q-x,r[i+1]-z)<.02))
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
 if(i===4){
   // Teilweise zusammengeschobene Überdachung. Drei transparente
   // Segmente liegen auf zwei Schienen über dem Beckenrand.
   for(const t of [.109,-width-.109])box(len/2,.093,t,len,.078,.057,ink)
   for(let j=0;j<3;j++){
     const s=.41+j*.756
     for(let side=-1;side<=1;side+=2){
       const t=-width/2+side*(width/4+.05)
       const [x,z]=p(s,t)
       k.box(x,top+.654,z,.761,.059,width/2+.183,0x97c4cf,8,side*.226,a)
       box(s,.26,-width/2+side*(width/2+.116),.765,.393,.061,0xa8c3bd,8)
     }
   }
   for(let q=0;q<=3;q++){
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
 if(i===4)return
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
