import {stoff} from './wind.js'
// Private Gartennutzung als Spielentwurf. Die Achse folgt einer seitlichen
// oder rückwärtigen Wand des Wohnhauses, die Aufstellfläche dem AV-Rasen.
import {homepoints} from './homepoints.js'

const motive=[
 ['Wäschespinne',2.42,2.42,.146],
 ['Holzunterstand',2.22,1.12,.206],
 ['Tomatenhaus',2.33,1.38,.166],
 ['Kompost',1.86,1.08,.184],
 ['Beerenspalier',2.59,1.08,.216]
]

function wandachsen(r,haus){
 const seiten=[]
 for(let i=0,j=r.length-2;i<r.length;j=i,i+=2){
   const x=r[j],z=r[j+1],len=Math.hypot(r[i]-x,r[i+1]-z)
   if(len<4.2)continue
   const dx=(r[i]-x)/len,dz=(r[i+1]-z)/len
   const blick=haus.dx*dx+haus.dz*dz
   if(blick>.33)continue
   for(const t of [.26,.74,.5]){
     const u=x+t*dx*len,v=z+t*dz*len
     // Von der Tür aus seitlich vorgezogene Anbauten überspringen.
     const tiefe=(u-haus.x)*haus.dz-(v-haus.z)*haus.dx
     if(tiefe<3.4)continue
     seiten.push({x:u,z:v,dx,dz,blick,tiefe})
   }
 }
 return seiten.sort((a,b)=>(a.blick-b.blick)*6+b.tiefe-a.tiefe)
}

export function nutzgaerten(model,beet,sperren){
 const {numbers,ways,ground,height,footEdge,kit}=model
 const wohnungen=new Map(model.buildings.map(b=>[b.id,b.rings[0]])),genutzt=new Set()
 const orte=[],gruppen=new Map()
 for(const [adresse,haus] of numbers){
   const {id,x,z}=haus
   if(genutzt.has(id)||!homepoints[id]||!wohnungen.has(id))continue
   if(x> -420&&x<318&&z> -398&&z< -80||x>138&&x<390&&z> -77&&z<224)continue
   genutzt.add(id)
   const seed=Math.imul(id,1327217885)>>>0
   const [motiv,w,d,limit]=motive[(seed>>>9)%motive.length]
   const seiten=wandachsen(wohnungen.get(id),haus)
   suche:for(const wand of seiten){
     const {dx,dz,blick}=wand
     // Der ganze Zugang zwischen Haus und Gerät bleibt breit genug.
     versuch:for(const abstand of [2.12,3.63,5.14]){
       const v=abstand+d/2,X=wand.x-dz*v,Z=wand.z+dx*v
       if(ways.cover(X,Z)!=='garden')continue
       if(orte.some(o=>(o.x-X)**2+(o.z-Z)**2<(o.motiv===motiv?53:14)**2))continue
       const platz=beet(wand,w,d,abstand)
       if(!platz)continue
       let low=Infinity,high=-Infinity
       // Vor der Kollisionskante ringsum einen freien Gehstreifen
       // sichern. Keine Wäsche quer über einen befestigten Hausweg.
       const a=w/2,b=d/2
       for(let i=-4;i<=4;i++)for(let j=-3;j<=3;j++){
         const u=a*i/4,v=b*j/3,x=X+dx*u-dz*v,z=Z+dz*u+dx*v
         if(ground.occupied(x,z,.92)||footEdge(x,z,.69))continue versuch
         const y=height(x,z)
         high=Math.max(high,y);low=Math.min(low,y)
       }
       if(high-low>limit)continue
       const ort={x:X,z:Z,dx:-dx,dz:-dz,low,high,w,d,seed,motiv,id,adresse,hinten:blick<-.5}
       const ring=[]
       if(motiv==='Wäschespinne'){
         // Die vier Arme stehen schräg zur Wand. Die äussere Leine
         // spannt das kleinere Quadrat innerhalb der Grundfläche auf.
         for(const i of [-1,1])for(const j of [-i,i])ring.push(X+dx*.807*i-dz*.807*j,Z+dz*.807*i+dx*.807*j)
       }else{
         for(const i of [-1,1])for(const j of [-i,i])ring.push(X+dx*a*i-dz*b*j,Z+dz*a*i+dx*b*j)
       }
       ground.block(ring)
       sperren(X,Z,4.8)
       orte.push(ort)
       const key=Math.floor(X/128)*512+Math.floor(Z/128)
       if(!gruppen.has(key))gruppen.set(key,[])
       gruppen.get(key).push(ort)
       break suche
     }
   }
 }
 for(const gruppe of gruppen.values()){
   const {x,z}=gruppe[0]
   kit.begin(x,0,z).name='Huttwil · Nutzgärten'
   for(const ort of gruppe)zeichnen(model,ort)
   kit.end()
 }
 return orte
}

const zinngrau=0x95978e,schiefer=0x424943,lehm=0x604731,erde=0x4a3528
const holz=[0x836244,0xa47c51,0x95623f,0x936947,0x80563b,0xa7865c]
const waesche=[0xeae9d8,0xb5534a,0x45837c,0x526d92,0xbc9849,0xe0c49c,0x899bb5]
const laub=[0x6a893b,0x386834,0x5a7538,0x809240,0x477237]
const blech=[0x3b6251,0x606b6f,0x794641]

function zeichnen({kit,height},{x,z,dx,dz,seed,high,low,motiv}){
 const winkel=-Math.atan2(dz,dx)
 const punkt=(u,y,v)=>[x+u*dx-v*dz,high+y,z+u*dz+v*dx]
 const box=(u,y,v,w,h,d,c,m=0,neigung=0,drehung=0)=>kit.box(...punkt(u,y,v),w,h,d,c,m,neigung,winkel+drehung)
 const rohr=(u,y,v,w,h,c,neigung=0)=>kit.cyl(...punkt(u,y,v),w,h,w,c,0,neigung,winkel)
 const blatt=(u,y,v,w,h,d,c)=>kit.ell(...punkt(u,y,v),w,h,d,c,32,0,winkel)
 const stab=(a,b,w,c)=>kit.wire(...punkt(...a),...punkt(...b),w,c,'box')
 function pfosten(u,v,h,w,c){
   const [X,,Z]=punkt(u,0,v),fuss=height(X,Z)-high-.044
   box(u,(fuss+h)/2,v,w,h-fuss,w,c)
 }
 const farbe=blech[(seed>>>6)%blech.length],brett=holz[(seed>>>18)%holz.length]
 let s=seed
 const rnd=()=>((s=(Math.imul(s,1664525)+1013904223)>>>0)/4294967296)
 const dicke=high-low+.164
 const kiste=(w,d)=>{
   box(0,.12-dicke/2,0,w,dicke,d,brett,19)
   box(0,.132,0,w-.098,.063,d-.098,erde,4)
 }
 const werkzeug={box,rohr,blatt,stab,pfosten,kiste,brett,farbe,rnd,seed}
 if(motiv==='Wäschespinne')spinne(werkzeug)
 if(motiv==='Holzunterstand')unterstand(werkzeug)
 if(motiv==='Tomatenhaus')tomaten(werkzeug)
 if(motiv==='Kompost')kompost(werkzeug)
 if(motiv==='Beerenspalier')beeren(werkzeug)
}

// Die Textilien hängen an den äusseren Leinen. Das Band um den Saum
// trägt die jeweilige Kontrastfarbe, zwei Klammern greifen über die Schnur.
function spinne({pfosten,rohr,box,stab,rnd,seed,farbe}){
 pfosten(0,0,1.864,.068,zinngrau)
 rohr(0,.083,0,.173,.143,schiefer)
 rohr(0,1.054,0,.143,.168,farbe)
 rohr(0,1.881,0,.111,.121,farbe)
 for(let i=0;i<4;i++){
   const a=i*Math.PI/2,C=Math.cos(a),S=Math.sin(a)
   const at=(u,y,v)=>[C*u-S*v,y,S*u+C*v]
   stab([0,1.01,0],at(.8,1.77,.8),.04,zinngrau)
   stab([0,1.86,0],at(.529,1.51,.529),.024,schiefer)
   for(let j=0;j<4;j++){
     const t=.785-j*.126,y=1.01+.95*t
     stab(at(t,y,-t),at(t,y,t),.011,0x546357)
   }
   if(i===seed%4)continue
   const n=1+Math.floor(rnd()*3)
   for(let j=0;j<n;j++){
     const u=1.37*((j+.5)/n-.5),w=(1.17+.11*rnd())/n,h=.24+w*.32+.284*rnd()
     const farbe=waesche[Math.floor(rnd()*waesche.length)]
     const band=farbe===waesche[0]?waesche[(seed>>>2)%5+1]:waesche[0]
     const rand=1.779
     box(...at(.783,rand-h/2,u),w,h,.038,farbe,stoff(h/2),0,-a-Math.PI/2)
     for(const s of [-1,1]){
       box(...at(.783,rand-.013,u+s*w*.39),.037,.087,.066,0xc0954c,0,0,-a-Math.PI/2)
       box(...at(.783,rand-h+.061+s*.024,u),w+.002,.013,.047,band,stoff(h-.061-s*.024),0,-a-Math.PI/2)
     }
   }
 }
}

function unterstand({box,pfosten,rohr,brett,rnd,farbe}){
 for(const i of [-1,1]){
   for(const j of [-1,1])pfosten(i*.942,j*.384,1.649-j*.056,.097,brett)
   for(let j=0;j<5;j++)box(i*.986,.339+j*.265,0,.04,.13,.792,brett,19)
   box(0,.189,i*.294,1.914,.109,.153,lehm,19)
 }
 box(0,.259,0,1.9,.072,.839,brett,19)
 box(0,1.681,0,2.17,.084,1.079,farbe,0,.143)
 for(let i=-3;i<=3;i++)box(i*.323,1.724,0,.032,.027,1.072,zinngrau,0,.143)
 // Die Entnahme erfolgt von einer Seite her. Jede Reihe bleibt auf
 // beiden Holzscheiten darunter abgestützt.
 const abfall=rnd()<.5?1:-1
 const n=4+Math.floor(4*rnd())
 for(let j=0;j<n;j++){
   const m=10-(j%2)-Math.max(0,j-2)
   for(let i=0;i<m;i++){
     const u=abfall*(.787-.175*i-.0875*(j%2)),y=.384+.152*j
     const tiefe=.697+rnd()*.143,r=.161+rnd()*.016
     rohr(u,y,0,r,tiefe,holz[Math.floor(rnd()*6)],Math.PI/2)
     rohr(u,y,-tiefe/2,r-.029,.015,rnd()<.5?0xd3ab72:0xb89260,Math.PI/2)
   }
 }
}

function tomaten({box,pfosten,kiste,rohr,blatt,rnd,farbe,seed}){
 kiste(1.96,.96)
 const holm=seed%2?0x825e40:zinngrau
 for(const i of [-1,1]){
   for(const j of [-1,1])pfosten(i*1.02,j*.49,1.795-j*.085,.056,holm)
   box(i*1.02,1.795,0,.067,.061,1.245,holm,0,.171)
   box(i*1.02,.853,0,.021,1.664,.956,0xabc9c3,8)
   box(0,1.795+i*.085,-i*.49,2.11,.063,.061,holm)
 }
 box(0,.847,.49,2.03,1.68,.021,0x9dc2b9,8)
 box(0,1.83,0,2.248,.042,1.252,0xbad2cb,8,.171)
 box(0,1.75,.598,2.24,.082,.099,farbe)
 for(let i=0;i<4;i++){
   const u=(i-1.5)*.46,v=i%2?.129:-.133
   rohr(u,.906,v,.035,1.549,0xa68b59)
   const n=4+Math.floor(rnd()*3)
   for(let j=0;j<n;j++){
     const h=.34+.219*j,s=j%2?1:-1
     blatt(u+.078*s,h,v,.266,.294,.289,laub[Math.floor(5*rnd())])
     if(j%2)continue
     for(const k of [-1,1]){
       blatt(u+.047*k,h-.063+.037*k,v-.125,.105,.093,.094,j===n-1?0x839549:rnd()<.7?0xc53524:0xe47b2b)
     }
   }
 }
}

function kompost({box,pfosten,stab,rnd,brett,farbe}){
 for(const i of [-1,0,1])for(const j of [-1,1])pfosten(.822*i,.411*j,.993,.079,lehm)
 for(const i of [-1,1]){
   const h=.482+.38*rnd()
   box(i*.411,h/2-.083,0,.754,h+.142,.782,erde,4)
   for(let j=0;j<8;j++){
     const y=.079+.114*j
     box(i*.86,y,0,.048,.09,.889,brett,19)
     box(0,y,i*.449,1.723,.09,.04,brett,19)
   }
 }
 // Deckel und Griff links, ein aus dem offenen Fach ragender Spaten rechts.
 box(-.414,1.026,0,.911,.069,.987,farbe)
 box(-.414,1.069,-.349,.224,.048,.044,schiefer)
 box(.414,.794,0,.213,.347,.044,zinngrau,0,.24)
 stab([.414,.887,.02],[.414,1.618,.189],.041,0xb18b50)
 for(const i of [-1,1])stab([.414,1.587,.18],[.414+.094*i,1.74,.21],.029,farbe)
 box(.414,1.743,.21,.224,.044,.041,farbe)
}

function beeren({kiste,box,pfosten,blatt,stab,rnd,brett,seed}){
 kiste(2.46,.779)
 for(const i of [-1,1]){
   pfosten(1.12*i,0,1.529,.081,brett)
   box(1.12*i,1.529,0,.101,.046,.101,schiefer)
 }
 for(let j=0;j<3;j++)box(0,.58+j*.411,.054,2.289,.013,.013,zinngrau)
 const ton=seed%2?0xae2a38:0x55334c
 for(let j=0;j<5;j++){
   const u=(j-2)*.432,n=3+Math.floor(rnd()*3)
   stab([u,.14,0],[u-.091,n*.231+.213,0],.036,lehm)
   for(let i=0;i<n;i++){
     const x=u+(i%2?.052:-.121),y=.321+.235*i
     blatt(x,y,0,.344,.304,.386,laub[Math.floor(5*rnd())])
     if(!i||rnd()<.29)continue
     for(const t of [-1,1])blatt(x+t*.04,y+t*.048-.071,-.164,.079,.102,.084,ton)
   }
 }
}
