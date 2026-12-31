// Aufbauten in der geschnittenen Karosserie, im selben Koordinatensystem
// wie die vier Radaufstände. Sie brauchen keine eigenen Zeichenaufrufe.
const dunkel=0x252b2e,alu=0xbac3c0,stahl=0x646f75,creme=0xdad6bd
const seiten=[-1,1]

function velohalter({car,box,haut,nah},x,h){
 const farbe=[0xa7402b,0x24728a,0x456249,0xd6a039][car.nr%4]
 for(const d of seiten)box(x+d*.469,h+.093,0,.077,.055,1.286,stahl)
 box(x,h+.146,0,1.95,.063,.103,dunkel)
 // Vierkantrohre zwischen zwei Punkten in der Rahmenebene.
 function rohr(a,b,w,c,z=0){
   const [u,v]=a,[r,s]=b
   const t=.5*w/Math.hypot(u-r,v-s),i=(s-v)*t,j=(u-r)*t
   const e=(a,b,k,l)=>[x+a+i*k,h+b+j*k,z+w*.5*l]
   for(const d of seiten){
     haut(e(u,v,d,d),e(u,v,-d,d),e(r,s,-d,d),e(r,s,d,d),c,0)
     haut(e(u,v,d,-d),e(u,v,d,d),e(r,s,d,d),e(r,s,d,-d),c,0)
   }
 }
 const reifen=.341,n=nah?20:12
 for(const d of seiten){
   const u=d*.544
   const rand=(a,r,z)=>[x+u+Math.cos(a)*r,h+.506+Math.sin(a)*r,z]
   for(let i=0;i<n;i++){
     const a=i*Math.PI*2/n,b=(i+1)*Math.PI*2/n
     haut(rand(a,reifen,.025),rand(b,reifen,.025),rand(b,reifen,-.025),rand(a,reifen,-.025),dunkel,0)
     for(const s of seiten)haut(rand(a,reifen,.025*s),rand(b,reifen,.025*s),rand(b,.299,.022*s),rand(a,.299,.022*s),dunkel,0)
     if(nah&&i%2===0)haut(rand(a,.31,0),rand(a+.034,.31,0),rand(a+.34,.015,0),rand(a,.015,0),alu,0)
   }
   box(x+u,h+.509,0,.064,.05,.083,stahl)
 }
 const vorn=[.544,.506],hinten=[-.544,.506],lager=[-.111,.441],sitz=[-.248,.946],kopf=[.324,1.011]
 for(const [a,b] of [[hinten,lager],[hinten,sitz],[lager,sitz],[lager,[.373,.901]],[sitz,kopf]])
   rohr(a,b,.038,farbe)
 rohr(vorn,kopf,.043,dunkel)
 rohr([-.28,1.089],sitz,.029,alu)
 rohr(kopf,[.292,1.131],.034,alu)
 rohr([-.136,.172],[.088,.628],.042,stahl,.061)
 box(x-.278,h+1.102,0,.196,.045,.137,dunkel)
 box(x+.348,h+1.14,0,.141,.035,.039,alu)
 box(x+.409,h+1.14,0,.031,.03,.622,dunkel)
 if(nah){
   box(x-.111,h+.441,0,.131,.131,.065,stahl)
   for(const s of seiten){
     box(x+.409,h+1.14,s*.27,.045,.043,.147,dunkel)
     box(x-.111,h+.441+s*.08,s*.051,.025,.18,.03,alu)
     box(x-.111,h+.441+s*.154,s*.107,.077,.024,.097,dunkel)
   }
 }
}

export function dachlast(bau){
 const {car,box,haut,nah}=bau
 const {id,h,rf,rb,w}=car.typ
 const x=(rf+rb)/2
 if(car.aufsatz==='Tourenvelo')velohalter(bau,x,h)
 if(id===29){
   // Zusammengefaltetes Hubdach mit umlaufender schwarzer Dichtung.
   box(x,h+.019,0,3.248,.065,1.493,dunkel)
   box(x-.104,h+.119,0,2.982,.157,1.46,creme)
   for(const d of seiten){
     box(x,h+.08,d*.757,3.041,.093,.085,alu)
     for(const t of [-.91,.93])box(x+t,h-.009,d*.747,.109,.143,.072,dunkel)
   }
   box(x-.517,h+.207,0,.573,.053,.637,stahl)
   box(x-.517,h+.238,0,.54,.035,.599,0x56676e,34)
 }
 if(car.aufsatz==='Rohrträger'){
   for(const d of seiten)box(x+d*.796,h+.088,0,.083,.055,1.43,dunkel)
   for(const d of [-1,0,1]){
     const f=(u,i,r)=>[x+u,h+.198+Math.sin(i*Math.PI/4)*r,d*.225+Math.cos(i*Math.PI/4)*r]
     for(let j=0;j<8;j++){
       haut(f(-1.604,j,.088),f(1.604,j,.088),f(1.604,j+1,.088),f(-1.604,j+1,.088),d===1?0xad6637:alu,0)
       for(const s of seiten)haut(f(s*1.604,j,.088),f(s*1.604,j+1,.088),f(s*1.604,j+1,.062),f(s*1.604,j,.062),stahl,0)
     }
   }
   for(const d of seiten)box(x+d*.798,h+.204,0,.052,.183,.647,0xba5322)
 }
 if(id===33)for(const d of seiten){
   box(x,h-.045,d*(w*.5-.09),rf-rb,.033,.045,alu)
   if(nah)for(let i=0;i<5;i++)box(rb+.23+i*.029,h-.485,d*(w*.5-.04),.015,.128,.028,dunkel)
 }
}

export function ladegut({car,box,nah}){
 const {g,back,l,w,id}=car.typ
 const x=(back-l/2)/2,b=w/2-.164,len=l/2+back-.108
 if(id===30){
   // Pflanzen auf Transportpaletten. Topf, Stamm und Kronen über dem Bord.
   for(const d of seiten){
     box(x,g+.115,d*.34,len-.067,.105,.603,0x9d7546,19)
     for(const i of [-1,0,1]){
       const u=x+i*.542,v=d*.326,s=.37+.09*((car.nr+2*i+d)%4)
       box(u,g+.301,v,.337,.282,.337,0x403a2f)
       box(u,g+.424,v,.366,.057,.366,0x665041)
       box(u,g+.58,v,.059,.356,.056,0x66513b)
       box(u,g+.612+s*.5,v,.38,s,.374,0x46603a,32)
       box(u+.021,g+.609+s,v-.04,.276,.242,.251,0x687c42,32)
       if(nah)box(u-.064,g+.663+s*.45,v+.065,.36,.23,.308,0x536d35,32)
     }
   }
 }else if(id===34){
   for(const d of seiten){
     for(const j of seiten)box(x+d*(len/2-.078),g+.572,j*b,.062,1.051,.069,alu)
     box(x+d*(len/2-.078),g+1.002,0,.077,.093,2*b,alu)
     box(x,g+.297,d*(b-.15),len-.185,.411,.269,stahl)
     box(x,g+.509,d*(b-.15),len-.166,.034,.272,alu)
   }
   for(let j=0;j<4;j++)box(x+.58,g+1.097+j*.058,.085,2.936,.053,.387,j%2?0xcda572:0xcd985f,19)
   for(const d of seiten)box(x+d*(len/2-.075),g+1.149,.085,.057,.344,.416,0xb75426)
 }else{
   for(let i=0;i<3;i++)box(x,g+.124,(i-1)*.377,.717,.211,.321,0xa0855e,19)
 }
}
