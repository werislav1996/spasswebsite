// Bepflanzung der Eingangsgärten. Ausgangspunkte sind die am Haus
// ausgerichteten Zugangspunkte und die Kanten der erfassten Grünflächen.
// Die einzelnen Beete sind Entwürfe, keine eingemessenen Grundstücke.
import {nutzgaerten} from './nutzgarten.js'
import {freiraum} from './grundstuecke.js'
import {byGarage} from './eichenweg.js'
import {keepClear} from './gardens.js'

const muster=['Lavendel','Hortensien','Kiesgarten','Sonnenhut','Buchs','Gräser','Stockrosen']
const raster=(x,z)=>Math.floor(x/8)*1024+Math.floor(z/8)
const versatz=({x,z,dx,dz},u,v)=>[x+u*dx-v*dz,z+u*dz+v*dx]

function standorte(model,guide,homes){
 const {ways,height,ground,footEdge,numbers}=model
 const frei=freiraum(model),geschuetzt=new Map(),kandidaten=new Map()
 function eintragen(feld,p){
   const k=raster(p.x,p.z)
   if(!feld.has(k))feld.set(k,[])
   feld.get(k).push(p)
 }
 function sperren(x,z,r){eintragen(geschuetzt,{x,z,r})}
 function besetzt(x,z,r){
   const k=raster(x,z)
   for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++){
     const reihe=geschuetzt.get(k+i*1024+j)
     if(reihe?.some(p=>(x-p.x)**2+(z-p.z)**2<(r+p.r)**2))return true
   }
   return false
 }
 // Den Blick vom Hausziel bis zur Tür, die Zugänge und bereits
 // aus dem Luftbild abgeleitete Beete durchgehend frei lassen.
 for(const reihe of homes.values())for(const {axis,site} of reihe){
   const x=axis.x-site.x,z=axis.z-site.z,n=Math.ceil(Math.hypot(x,z)/.68)
   for(let i=0;i<n;i++)sperren(site.x+i*x/n,site.z+i*z/n,.74)
 }
 for(const {site} of guide.list)sperren(site.x,site.z,2.16)
 for(const a of numbers.values())for(let j=0;j<8;j++)sperren(...versatz(a,0,.45*j),.86)
 for(const [x,z] of ways.land.beds)sperren(x,z,.57)
 for(const e of model.edges){
   const {len,kind,bed}=e
   if(kind===1||bed){
     for(let t=.12;t<len+.21;t+=.39)sperren(...versatz(e,t,.49),kind===1?.7:.49)
     continue
   }
   if(len<.63)continue
   const [x,z]=versatz(e,len/2,0)
   const aussen=ways.cover(...versatz(e,len/2,-.43))
   const zugang=aussen==='yard'||aussen==='paved'
   if(!zugang&&!['road','path','walk'].includes(aussen))continue
   eintragen(kandidaten,{x,z,dx:e.dx,dz:e.dz,zugang,mauer:kind===2})
 }

 // Erst eine ausgedehnte Rabatte an der Hauszufahrt versuchen,
 // dann prüfen, ob eine kürzere an der Strassenseite Platz hat.
 function beet(p,w,d,abstand){
   const [x,z]=versatz(p,0,abstand+d*.5)
   if(besetzt(x,z,.44)||!frei(x,z,.44)||ground.occupied(x,z,.57))return
   const r=.5*Math.hypot(w,d)
   if(keepClear(x,z,r+.32)||byGarage(x,z,r+.32))return
   const q={x,z,dx:p.dx,dz:p.dz,w,d,zugang:p.zugang,mauer:p.mauer}
   const n=Math.ceil(w/.29),m=Math.ceil(d/.27)
   const h=height(x,z)
   const laengs=(height(...versatz(q,w/2,0))-height(...versatz(q,-w/2,0)))/w
   const quer=(height(...versatz(q,0,d/2))-height(...versatz(q,0,-d/2)))/d
   if(Math.abs(laengs)>.179||Math.abs(quer)>.151)return
   for(let i=0;i<=n;i++)for(let j=0;j<=m;j++){
     const a=w*(i/n-.5),b=d*(j/m-.5),[X,Z]=versatz(q,a,b)
     if(ways.cover(X,Z)!=='garden'||ground.occupied(X,Z,.35)||footEdge(X,Z,.34)||
       !frei(X,Z,.14)||besetzt(X,Z,.14))return
     if(Math.abs(height(X,Z)-h-laengs*a-quer*b)>.054)return
   }
   // Auch spitze Einbuchtungen der Hauswege abfangen. Die Kiesel und
   // überstehenden Blattränder benötigen einen schmalen Saum ringsum.
   const a=w/2+.076,b=d/2+.076
   for(const s of [-1,1]){
     for(let u=-a;u<a+.041;u+=.054)if(ways.cover(...versatz(q,u,s*b))!=='garden')return
     for(let v=-b;v<b+.041;v+=.054)if(ways.cover(...versatz(q,s*a,v))!=='garden')return
   }
   // Kurze Rasenlücke zwischen zwei befestigten Hauswegen nicht
   // quer zustellen. Die Platten können im Bildbestand fehlen.
   for(const u of [-w*.27,0,w*.27]){
     let seiten=0
     for(const s of [-1,1]){
       for(const t of [.25,.58,.91,1.24]){
         const typ=ways.cover(...versatz(q,u,s*(b+t)))
         if(typ==='paved'||typ==='yard'||typ==='path'){seiten++;break}
         if(typ!=='garden')break
       }
     }
     if(seiten===2)return
   }
   return {...q,laengs,quer}
 }
 const result=[],genutzt=new Set()
 for(const [adresse,haus] of numbers){
   const {x,z,id}=haus
   if(genutzt.has(id)||x> -420&&x<318&&z> -398&&z< -80||x>138&&x<390&&z> -77&&z<224)continue
   const seed=Math.imul(id,2654435761)>>>0
   const k=raster(x,z),auswahl=[]
   // Kleine Rabatten an der Schmalseite privater Hauswege. Die
   // Grenzlinie zur befestigten Fläche beidseits der Tür abtasten.
   for(const t of [2.15,3.64,5.13,6.62,8.11,9.6]){
     const [a,b]=versatz(haus,0,t)
     if(!['yard','paved'].includes(ways.cover(a,b))||ground.occupied(a,b,.32))continue
     for(const s of [-1,1])for(let u=.57;u<5.36;u+=.275){
       const [X,Z]=versatz(haus,s*u,t),art=ways.cover(X,Z)
       if(art==='yard'||art==='paved')continue
       if(art==='garden'){
         const p={x:X,z:Z,dx:s*haus.dz,dz:-s*haus.dx,zugang:true,mauer:false}
         auswahl.push({p,wert:.13*Math.abs(t-3.6)+.28*u})
       }
       break
     }
   }
   for(let i=-2;i<=2;i++)for(let j=-2;j<=2;j++){
     for(const p of kandidaten.get(k+i*1024+j)??[]){
       const u=p.x-x,v=p.z-z,t=haus.dx*v-haus.dz*u
       if(t< -2.4||p.dx*v-p.dz*u>3.96)continue
       const dist=Math.hypot(u,v)
       if(dist<1.39||dist>13.5)continue
       auswahl.push({p,wert:Math.abs(dist-5.1)+(p.zugang?0:1.17)+(p.mauer?.51:0)})
     }
   }
   // Bei unregelmässigen Rasenflächen auch parallel zum Haus
   // suchen. Der spätere Grundrisstest gilt für die ganze Rabatte.
   for(const t of [1.48,3.26,5.04,6.82])for(const s of [1,-1]){
     for(const u of [2.61,4.7]){
       const [X,Z]=versatz(haus,s*u,t)
       if(ways.cover(X,Z)!=='garden'||ground.occupied(X,Z,.38))continue
       const p={x:X,z:Z,dx:haus.dx,dz:haus.dz,zugang:false,mauer:false}
       auswahl.push({p,wert:5.1+.16*t+.23*u})
     }
   }
   auswahl.sort((a,b)=>a.wert-b.wert)
   suche:for(const [w,d] of [[2.71+(seed>>>16)%5*.241,1.19],[2.21,.974],[1.55,.803]]){
     for(const {p} of auswahl){
       const stand=beet(p,w,d,p.mauer?.683:p.zugang?.28:.46)
       if(!stand)continue
       // Im selben Strassenzug das Muster der Nachbarhäuser wechseln.
       let art=seed%muster.length
       for(let t=0;t<muster.length;t++){
         if(!result.some(g=>g.art===art&&(g.x-stand.x)**2+(g.z-stand.z)**2<29**2))break
         art=(art+1)%muster.length
       }
       const g={...stand,art,motiv:muster[art],seed,id,adresse}
       result.push(g)
       genutzt.add(id)
       sperren(g.x,g.z,4.9)
       break suche
     }
   }
 }
 model.nutzgaerten=nutzgaerten(model,beet,sperren)
 return result
}

const tau=Math.PI*2
const stein=[0xb1a091,0x998b7a,0xbcb098,0x8b8980,0x746b65,0xcaba9d]
const gruen=[0x577e36,0x618344,0x3b6549,0x43682c,0x789437,0x697d35]
const rosen=[0xab3344,0xe36173,0xf3ab81,0xffeecb,0xd98fbe]

function gestalten(face,height,g){
 const {w,d,art,seed}=g
 let state=seed
 function zufall(){return (state=(Math.imul(state,1664525)+1013904223)>>>0)/4294967296}
 function wahl(f){return f[Math.floor(zufall()*f.length)]}
 // Lokale Punkte für Pflanzen sind lotrecht. Bei der Einfassung
 // wird hingegen jede einzelne Ecke auf das Gelände gelegt.
 function boden(u,v,h){
   const [x,z]=versatz(g,u,v)
   return [x,height(x,z)+h,z]
 }
 function ab([x,y,z],a,h,b){return [x+a,y+h,z+b]}
 const punkt=(p,r,h,a)=>ab(p,r*Math.cos(a),h,r*Math.sin(a))
 function feld(a,b,c,d,ton,modus){
   face(a,b,d,ton,modus);face(b,c,d,ton,modus)
 }
 function mantel(a,b,ton,modus){
   for(let j=0,i=a.length-1;j<a.length;i=j++)feld(a[i],b[i],b[j],a[j],ton,modus)
 }
 function deckel(a,c,modus){
   for(let i=1;i<a.length-1;i++)face(a[0],a[i+1],a[i],c,modus)
 }
 function stab(von,bis,r,ton,modus){
   const a=[],b=[]
   for(let i=0;i<3;i++){
     a.push(punkt(von,r,0,i*tau/3))
     b.push(punkt(bis,r,0,i*tau/3))
   }
   mantel(a,b,ton,modus)
   deckel(a.reverse(),ton,modus);deckel(b,ton,modus)
 }
 function knolle(p,r,h,ton,modus=32,n=6){
   const a=[],b=[],phase=zufall()*tau,top=ab(p,.07*r,h,0)
   for(let i=0;i<n;i++){
     const winkel=phase+i*tau/n
     a.push(punkt(p,r*(.79+zufall()*.23),h*(.22+zufall()*.14),winkel))
     b.push(punkt(p,r*(.55+zufall()*.28),h*(.63+zufall()*.17),winkel))
   }
   mantel(a,b,ton,modus)
   for(let j=0,i=n-1;j<n;i=j++){
     face(p,a[i],a[j],ton,modus);face(b[i],top,b[j],ton,modus)
   }
 }
 function laub(p,r,h,n,schilf=false){
   const phase=zufall()*tau
   for(let i=0;i<n;i++){
     const a=phase+2.399*i,w=schilf?.019:.055,b=h*(.65+.36*zufall())
     const ende=punkt(p,r*(.61+.39*zufall()),b,a)
     const l=punkt(p,r*.33,b*.55,a+w/r),m=punkt(p,r*.29,b*.61,a)
     const q=punkt(p,r*.33,b*.51,a-w/r)
     face(p,l,m,wahl(gruen));face(p,m,q,gruen[3]);face(p,q,l,gruen[2])
     face(ende,m,l,gruen[1]);face(ende,q,m,gruen[4]);face(ende,l,q,gruen[0])
   }
 }
 // Gedrehte Schuppen um den Blütenboden. Jedes Blütenblatt hat
 // einen Knick, eine eigene Spitze und eine dunklere Unterseite.
 function blume(p,r,c,mitte,hang){
   const phase=tau*zufall(),n=hang?8:5
   const kern=ab(p,0,r*.31,0),fuss=ab(p,0,-.015,0)
   for(let i=0;i<n;i++){
     const a=phase+i*tau/n,delta=.43*tau/n
     const spitze=punkt(p,r,hang?-r*.44:r*.36,a)
     const l=punkt(p,.61*r,hang?-.003:r*.33,a-delta)
     const m=punkt(p,.61*r,hang?-.003:r*.33,a+delta)
     face(kern,l,m,mitte);face(l,spitze,m,c)
     face(fuss,spitze,l,c);face(fuss,m,spitze,c)
     face(fuss,l,kern,c);face(fuss,kern,m,c)
   }
 }
 // Die abgerundeten Beete haben breitere Mitten. Lehmboden und
 // Kies laufen unter die Randsteine und reichen ins Erdreich hinein.
 const kies=art===2||art===5
 const breit=w/2-.071,tief=d/2-.061,ohneKante=art===1||art===3
 const n=Math.ceil(w/(kies?.192:.31)),bodenfarbe=kies?0xa4937b:art===1?0x593d2b:0x60462e
 const teile=[],tiefen=[]
 for(let i=0;i<=n;i++){
   const t=i/n,u=breit*(2*t-1)
   const r=tief*(ohneKante?.48+.52*Math.sqrt(1-(2*t-1)**2):kies?.74+.26*Math.sin(Math.PI*t):1)
   const rand=[boden(u,-r,.052),boden(u,0,.058),boden(u,r,.052)]
   const grund=rand.map(q=>ab(q,0,-.153,0))
   if(i){
     const alt=teile.at(-1),fuss=tiefen.at(-1)
     for(let j=0;j<2;j++){
       feld(alt[j],alt[j+1],rand[j+1],rand[j],bodenfarbe,32)
       feld(fuss[j],grund[j],grund[j+1],fuss[j+1],bodenfarbe,32)
     }
   }
   teile.push(rand);tiefen.push(grund)
 }
 const umriss=[...teile.map(q=>q[0]),teile.at(-1)[1],...teile.map(q=>q[2]).reverse(),teile[0][1]]
 const unten=umriss.map(p=>ab(p,0,-.153,0))
 mantel(unten,umriss,bodenfarbe,32)
 const rahmen=art===0?0x9b593e:art===4?0x536363:0x77533a
 for(let j=0,i=umriss.length-1;j<umriss.length;i=j++){
   const a=umriss[i],b=umriss[j]
   if(kies){
     const p=a.map((t,l)=>(t+b[l])*.5)
     knolle(ab(p,0,-.073,0),.092,.143,wahl(stein),37,5)
   }else{
     const dx=b[0]-a[0],dz=b[2]-a[2],dicke=ohneKante?.068:art===4?.022:.053
     const q=dicke/Math.hypot(dx,dz)
     const rahmenstueck=h=>[ab(a,0,h,0),ab(b,0,h,0),ab(b,-dz*q,h,dx*q),ab(a,-dz*q,h,dx*q)]
     const unter=rahmenstueck(-.109),oben=rahmenstueck(ohneKante?.024+zufall()*.022:.065)
     const ton=ohneKante?wahl(stein):rahmen,modus=art===6?32:37
     mantel(unter,oben,ton,modus)
     deckel(oben,ton,modus);deckel(unter.reverse(),ton,modus)
   }
 }

 const farbe=wahl(rosen),hoch=g.d*.74,gruppen=Math.max(2,Math.round(g.w/.65))
 for(let i=0;i<gruppen;i++){
   const u=(w-.231)*((i+.5)/gruppen-.5),v=(i%2?1:-1)*d*.087
   const p=boden(u,v,.029),r=Math.min(tief*.61,.269)
   const h=hoch*(.48+zufall()*.33)
   // Bodendecker zu den höheren Stauden, je nach Pflanze auf einer
   // oder beiden Seiten. Zwischen den Horsten bleibt Erde sichtbar.
   if(art!==2&&art!==5){
     const vor=art===4?.086:.14
     for(let j=-1;j<=1;j++){
       const q=boden(u+j*r*.68,-v-tief*.36,.026)
       const e=art===0?0x667947:wahl(gruen)
       knolle(q,vor,vor*(.72+zufall()*.58),e,32,5)
       if(j&&art===6){
         laub(q,vor*.9,.128,6)
         knolle(ab(q,0,.124,0),.043,.057,0xecce79,32,4)
       }
     }
   }
   if(art===0){
     knolle(p,r*.89,.214,0x4a653f)
     laub(p,r,.27,13)
     for(let j=0;j<8;j++){
       const t=6.28*j/8,a=punkt(p,.071,0,t),b=punkt(p,r*.82,.1+h*(.52+.43*zufall()),t)
       stab(a,b,.011,0x588342,32)
       knolle(b,.034,.152,wahl([0x745b9a,0xab87bf,0x9787c8]),32,4)
     }
   }else if(art===1){
     knolle(p,r,h,wahl(gruen),32,8)
     for(let j=0;j<5;j++){
       const q=punkt(p,r*.47,h*(.53+.21*zufall()),tau*j/5)
       knolle(q,r*.46,.22,farbe)
       for(let s=0;s<3;s++){
         const b=punkt(q,r*.24,.133,s*tau/3)
         knolle(b,.054,.089,s===0?0xfcdbce:farbe,32,4)
       }
     }
   }else if(art===2){
     const a=punkt(p,-r*.42,-.062,1.17)
     knolle(a,r*.76,.18+zufall()*.19,wahl(stein),37,6)
     for(let j=0;j<3;j++){
       const q=punkt(p,r*.61,.006,1.14+(j-1)*1.13)
       laub(q,.105,.119,8)
       if(!j){
         const b=ab(q,.039,h*.74,.015)
         stab(q,b,.013,gruen[1],32)
         blume(b,.062,farbe,0xd98f35,false)
       }
     }
   }else if(art===3){
     laub(p,r,.32,12)
     for(let j=0;j<4;j++){
       const b=punkt(p,.14,h*(.74+.56*zufall()),j*1.571)
       stab(p,b,.012,gruen[3],32)
       blume(b,.103,j===0?0xfff1bd:seed%2?0xfaba31:0xce5170,0x5b371d,true)
     }
   }else if(art===4){
     // Kegel und Kugeln bleiben auch am Hang lotrecht.
     const stamm=ab(p,0,.142,0)
     stab(p,stamm,.052,0x754927,19)
     knolle(stamm,r,.29+r*.64,0x385f34,32,9)
     if(i%2===seed%2)knolle(ab(stamm,0,.214,0),r*.79,.475,0x487239,32,8)
     for(let j=0;j<6;j++){
       const q=punkt(p,r*.89,.008,j*tau/6)
       knolle(q,.071,.108,wahl([0xa67276,0xc79679,0xffecda]),32,4)
     }
   }else if(art===5){
     laub(p,r,h*1.32,21,true)
     for(let j=0;j<4;j++){
       const a=punkt(p,r*.67,h*(.93+.46*zufall()),j*1.571)
       stab(p,a,.011,0x8c933e,32)
       knolle(a,.032,.173,wahl([0xb9885c,0xe6c792,0xa39065]),32,5)
     }
   }else{
     laub(p,r,.39,12)
     const hoehe=.52+h*.72
     stab(p,ab(p,0,hoehe,0),.021,gruen[1],32)
     for(let j=0;j<6;j++){
       const y=.28+(hoehe-.32)*j/5
       const q=punkt(p,.083,y,j*2.4)
       stab(ab(p,0,y-.064,0),q,.013,gruen[2],32)
       if(j<3){
         const l=punkt(p,.067,y-.086,j*2.4+Math.PI)
         knolle(l,.085,.126,wahl(gruen),32,5)
       }
       blume(q,.108-j*.009,farbe,0xe1a554,false)
     }
   }
 }
 // Kleine Gruppen heller und dunkler Splitter zwischen den Stauden.
 for(let i=0;i<(kies?63:27);i++){
   const u=(zufall()-.5)*breit*1.78,v=tief*(zufall()-.5)*(ohneKante?1.27:1.52)
   const p=boden(u,v,.053)
   knolle(p,kies?.025+zufall()*.04:.023,kies?.049:.036,kies?wahl(stein):wahl([0x44352a,0x715640]),37,4)
 }
}

export function hausgarten(model,guide,homes){
 const result=standorte(model,guide,homes),{height}=model
 const felder=new Map()
 let breite
 // Dieselben Nahkacheln wie Gras und Hecken. Beim Wechsel der
 // Detailstufe gehen diese Dreiecke mit dem Garten-Mesh wieder frei.
 model.hausgaerten=(face,i,j,size)=>{
   if(breite!==size){
     felder.clear()
     breite=size
     for(const g of result){
       const k=Math.floor(g.x/size)*512+Math.floor(g.z/size)
       if(!felder.has(k))felder.set(k,[])
       felder.get(k).push(g)
     }
   }
   for(const g of felder.get(i*512+j)??[])gestalten(face,height,g)
 }
 return result
}
