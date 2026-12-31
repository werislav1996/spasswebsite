// Die sieben waagerechten Dachflächen am Abzweig des Krummackerwegs
// sind in swissBUILDINGS3D enthalten, der Unterbau fehlt. Seine Form
// ist angenähert. Die offenen Felder weisen zum tiefer liegenden Hof,
// die Rückwand folgt dem Steilhang unter dem Knick der Dachkante.
export function hangdach({kit:k,height,ground},roofs){
 const ort=[[755.13,-112.75],[765.62,-115.83],[777.87,-117.77],[756.64,-107.58]]
 // Bei abweichendem Datensatz keinen zweiten Unterbau ergänzen.
 if(!ort.every(([x,z])=>roofs.some((u,i)=>i%3===0&&Math.abs(x-u)<.002&&
   Math.abs(roofs[i+1]-16.26)<.002&&Math.abs(roofs[i+2]-z)<.002)))return
 const platte=16.04,stein=0xbaae97,eisen=0x41413c,holz=0x73513a
 function feld([x,z],[u,v]){
   const l=Math.hypot(u-x,v-z),dx=(u-x)/l,dz=(v-z)/l,a=-Math.atan2(dz,dx)
   const p=(s,d)=>[x+dx*s-dz*d,z+dz*s+dx*d]
   function box(s,d,y,w,h,t,c,art=0){
     const [X,Z]=p(s,d)
     k.box(X,y,Z,w,h,t,c,art,0,a)
   }
   function sperre(s,d,w,t){
     ground.block([...p(s-w/2,d-t/2),...p(s+w/2,d-t/2),...p(s+w/2,d+t/2),...p(s-w/2,d+t/2)])
   }
   function stuetze(s){
     const d=.41,b=height(...p(s,d))
     const fuss=Math.min(...[-.23,.23].flatMap(i=>[-.23,.23].map(j=>height(...p(s+i,d+j)))))-.13
     const kopf=platte-.32,sockel=b+.46
     box(s,d,(fuss+sockel)/2,.428,sockel-fuss,.428,0x978f80,37)
     box(s,d,sockel,.383,.082,.383,eisen)
     box(s,d,(kopf+sockel)/2,.285,kopf-sockel,.285,holz)
     box(s,d,kopf-.039,.424,.132,.332,eisen)
     sperre(s,d,.428,.428)
   }
   function traeger(l,r){
     box((l+r)/2,.41,platte-.166,r-l,.372,.306,holz,19)
     box((l+r)/2,.035,platte+.129,r-l,.13,.111,0x534e43)
   }
   function wand(){
     const n=Math.ceil(l/2.44),w=l/n
     for(let i=0;i<n;i++){
       const s=(i+.5)*w
       const fuss=Math.min(...[-.5,-.25,0,.25,.5].map(t=>height(...p(s+w*t,-.17))))-.58
       box(s,0,(fuss+platte)/2,w+.012,platte-fuss+.046,.29,stein,37)
       box(s,0,platte-.154,w+.011,.338,.367,0xa39480,37)
       if(i)box(i*w,-.142,(fuss+platte)/2,.035,platte-fuss,.024,0x736a59)
     }
     sperre(l/2,0,l,.29)
   }
   return {l,stuetze,traeger,wand}
 }
 const [a,b,c,d]=ort
 const links=feld(a,b),rechts=feld(b,c),stirn=feld(d,a)
 links.traeger(.21,links.l+.13)
 rechts.traeger(-.12,rechts.l-.27)
 stirn.traeger(.23,stirn.l-.27)
 for(const s of [.41,links.l/2,links.l-.08])links.stuetze(s)
 for(const s of [rechts.l/3,2*rechts.l/3,rechts.l-.43])rechts.stuetze(s)
 stirn.stuetze(.57)
 // Das bestehende Ende der niedrigen Gartenmauer bleibt vor dem Pfeiler.
 const knick=[765.84,-114.18],ecke=[756.19,-111.17]
 feld([756.96,-108.04],ecke).wand()
 feld(ecke,knick).wand()
 feld(knick,[777.56,-116.26]).wand()
}
