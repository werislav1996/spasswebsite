import {stuetzmauer} from './stuetzmauern.js'
import {strauch} from './straeucher.js'
import {schnitthecke} from './schnitthecken.js'
import {naturboden} from './waldboden.js'
import {wegsaum} from './wegsaum.js'
import {westGarden} from './westgaerten.js'
import {atBaechPark} from './baechpark.js'
import {atWestbruecke} from './westbruecken.js'
import {daehlenWalls} from './neubaugaerten.js'
import {garagen,byGarage} from './eichenweg.js'
import {atAhorn} from './ahorn.js'
import {atOststeg} from './oststeg.js'
import {atHolzplatz} from './waldwege.js'
export const keepClear=(x,z,r)=>westGarden(x,z,r)||atAhorn(x,z,r)||atOststeg(x,z,r)||atHolzplatz(x,z,r)||atWestbruecke(x,z,r)||atBaechPark(x,z,r)
// Niedrige Hecken, Gras und Blüten folgen den Grünflächen aus dem
// Flächenimport. Das Laub ist im Stil der Druckgrafiken facettiert.
import {porches,connections} from './porches.js'
import {layers,makeSurfaceIndex} from './landscape.js'
const leaves=[0x557041,0x687f32,0x49734f,0x416548,0x74904b,0x587442]
const blossom=[0xf2cd40,0xfff8d8,0xde6475,0xc84839,0xc68bc4]
const wild=[0x70873e,0x97a741,0xa8b057,0x566e32]

// Nur Gehwegkanten in Reichweite des Laubs. Der Raster für die
// Kronen ist gröber als ein Fussweg, deshalb hier auf die tatsächliche
// AV-Kante projizieren. Die Normale weist von der Kante zur Pflanze.
function footEdges(areas){
 const cells=new Map(),cell=x=>Math.floor(x/8),reach=3
 for(const {type,rings} of areas){
   if(type!=='path'&&type!=='walk')continue
   for(const r of rings)for(let i=0,j=r.length-2;i<r.length;j=i,i+=2){
     const x=r[j],z=r[j+1],u=r[i],v=r[i+1],dx=u-x,dz=v-z
     const line={x,z,dx,dz,len2:dx*dx+dz*dz}
     if(!line.len2)continue
     for(let a=cell(Math.min(x,u)-reach);a<=cell(Math.max(x,u)+reach);a++)
       for(let b=cell(Math.min(z,v)-reach);b<=cell(Math.max(z,v)+reach);b++){
         const id=a*1024+b
         if(!cells.has(id))cells.set(id,[])
         cells.get(id).push(line)
       }
   }
 }
 return (x,z,r=reach)=>{
   const lines=cells.get(cell(x)*1024+cell(z))
   if(!lines)return
   let d2=r*r,nx,nz
   for(const l of lines){
     const u=x-l.x,v=z-l.z
     const t=Math.min(1,Math.max(0,(u*l.dx+v*l.dz)/l.len2))
     const a=u-l.dx*t,b=v-l.dz*t
     if(a*a+b*b<d2){d2=a*a+b*b;nx=a;nz=b}
   }
   if(nx===undefined||d2===0)return
   const d=Math.sqrt(d2)
   nx/=d;nz/=d
   // Nur die wegseitigen Blattspitzen stutzen. Die Rückseite, Höhe
   // und Lage der Pflanze bleiben erhalten. Oberhalb des freien
   // Durchgangs dürfen Äste wieder über den Weg wachsen.
   function prune(p,overhang=0){
     const excess=(x-p[0])*nx+(z-p[2])*nz-d+.083-overhang
     if(excess>0){
       const cut=excess*excess/(excess+.073)
       p[0]+=cut*nx;p[2]+=cut*nz
     }
   }
   return {d,nx,nz,prune}
 }
}

function generator(x,z){
 let seed=(Math.imul(x+3142,20149)^Math.imul(z-4287,175597))>>>0
 return ()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)
}

function batch({THREE,material}){
 const xyz=[],pigment=[],biegung=[]
 function face(a,b,c,colour,mode=32,boden,hebel=115){
   xyz.push(...a,...b,...c)
   const red=(colour>>16)/255,green=(colour>>8&255)/255,blue=(colour&255)/255
   for(let i=0;i<3;i++)pigment.push(red,green,blue,mode)
   if(boden===undefined)biegung.push(0,0,0)
   else for(const p of [a,b,c]){
     const fuss=typeof boden==='function'?boden(p):boden
     biegung.push(Math.min(255,Math.max(0,Math.round((p[1]-fuss)*hebel))))
   }
 }
 function finish(name,shadow){
   if(!xyz.length)return null
   const g=new THREE.BufferGeometry()
   g.setAttribute('position',new THREE.Float32BufferAttribute(xyz,3))
   g.setAttribute('pigment',new THREE.Float32BufferAttribute(pigment,4))
   // Anders als bei Fassaden sind die Fensterkoordinaten hier frei.
   // Das erste Byte pro Eckpunkt enthält die Biegung über der Wurzel.
   const panel=new Uint8Array(pigment.length)
   for(let i=0;i<biegung.length;i++)panel[4*i]=biegung[i]
   g.setAttribute('panel',new THREE.BufferAttribute(panel,4))
   g.setAttribute('treatment',new THREE.BufferAttribute(new Uint8Array(2*xyz.length/3),2))
   g.computeVertexNormals()
   const mesh=new THREE.Mesh(g,material(0xffffff,30))
   mesh.name=name
   if(shadow)mesh.layers.enable(2)
   return mesh
 }
 return {face,finish}
}

function shrub(dreieck,x,y,z,h,r,rand,near,footEdge,hue){
 const face=(a,b,c,f)=>dreieck(a,b,c,f,32,y)
 const colour=hue??leaves[Math.floor(rand()*leaves.length)]
 const base=[],top=[],cap=[],count=near?7:5,phase=rand()*6
 const spire=h>1&&phase<1.34,wide=phase>4.6
 const peak=[x+.137*r*Math.sin(phase),y+h,z+.12*r*Math.cos(phase)]
 const shoulder=spire?.287:wide?.74:.56
 for(let i=0;i<count;i++){
   const a=phase+Math.PI*2*i/count,s=Math.sin(a)*r*(wide?.76:1),c=Math.cos(a)*r*(wide?1.27:spire?.82:1)
   base.push([x+c*.72,y-.18,z+s*.72])
   cap.push([x+c*shoulder,y+h*(.817+rand()*.135),z+s*shoulder])
   top.push([x+c*(.63+rand()*.42),y+h*((spire?.21:.46)+rand()*.31),z+s*(.63+rand()*.42)])
 }
 const edge=footEdge(x,z,1.35*r+.09)
 if(edge){
   edge.prune(peak)
   for(const p of base)edge.prune(p)
   for(const p of cap)edge.prune(p)
   for(const p of top)edge.prune(p)
 }
 for(let i=0,j=count-1;i<count;j=i++){
   face(base[j],top[j],top[i],colour);face(base[j],top[i],base[i],colour)
   face(top[j],cap[j],cap[i],colour);face(top[j],cap[i],top[i],colour)
   face(cap[j],peak,cap[i],colour)
   if(near&&h>.6&&phase>5.14&&i%3!==1){
     const [u,v,w]=cap[i],b=phase>5.72?0xf6e6cb:0xcf97aa
     face([u-.071,v,w],[u+.064,v+.024,w-.046],[u,v+.122,w+.081],b)
     face([u,v+.07,w-.065],[u+.045,v,w+.099],[u-.064,v+.082,w],0xf0c78b)
   }
 }
}

function tuft(dreieck,x,y,z,rand,field,bloom,frei){
 const face=(a,b,c,f)=>dreieck(a,b,c,f,32,y,468)
 const size=(field?.22:.11)*(.47+rand()*.64)
 const hue=wild[Math.floor(rand()*wild.length)]
 for(let i=0;i<4;i++){
   const dx=(rand()-.5)*.33,dz=(rand()-.5)*.33,r=.017+.023*rand()
   const a=x+dx,b=z+dz
   const h=size*rand()+.045
   if(frei&&!frei(a,b))continue
   face([a-r,y-.04,b-r],[a+r,y-.04,b+r],[a+.061,y+h,b-.034],hue)
 }
 if(!bloom||frei&&!frei(x,z))return
 const u=y+size+.092
 face([x-.013,y-.03,z],[x+.019,y-.03,z],[x+.014,u,z-.018],0x34653d)
 const left=[x-.054,u,z],right=[x+.064,u,z],front=[x,u-.031,z+.065],back=[x,u+.027,z-.05]
 face(left,front,right,bloom);face(right,back,left,bloom)
 face([x-.028,u-.016,z+.018],[x+.024,u-.016,z+.018],[x,u+.052,z],0xeab235)
}

// Mauern aus der amtlichen Vermessung erhalten ein Geländerelief und
// eine abgesetzte Deckplatte. Die tatsächlichen Mauerhöhen sind unbekannt.
export function addWalls(model){
 const {ways,ground,kit,height}=model
 garagen({ground,kit,height})
 daehlenWalls({ground,kit})
 let count=0
 for(const [ring] of ways.land.walls){
   if(ring.length<6)continue
   // Wangen am Ahornweg folgen den einzelnen Stufen.
   if(ring.some((v,i)=>i%2===0&&keepClear(v,ring[i+1],.52)))continue
   const x=ring[0],z=ring[1]
   // Blumenweg 4a. Der kleine Ring zeichnet die drei Wände der
   // zurückversetzten Vorhalle nach. Sie stecken bereits im Gebäude.
   // Seine Schlusskante würde quer vor der Eingangstür stehen.
   if(x===189.3&&z===197.4&&ring.length===8)continue
   // Die Brüstung über der Eisenbahn folgt der Fahrbahn in luzernbruecke.js.
   if(x===1208&&z===-266.7)continue
   // Die vier Abgänge am Haus- und Mittelperron der PU West.
   if((x===-339.8&&z===-244.3)||(x===-323.4&&z===-243.9)||
      (x===-366.3&&z===-261.2)||(x===-323.1&&z===-257.3))continue
   // Die sechs Wangen am Ostzugang inklusive der Perrontreppe.
   if(x> -215&&x< -130&&z> -270&&z< -236)continue
   // Wangen der Unterführung werden in langenthal.js einzeln modelliert.
   if((x===-813.5&&z===-365.8)||(x===-840.7&&z===-370.9))continue
   if(x>70&&x<280&&z> -209&&z< -98)continue
   if(stuetzmauer(model,ring,(x,z)=>!keepClear(x,z,.88)&&!byGarage(x,z,.85))){
     ground.block(ring);count++
     continue
   }
   const h=.49+(Math.floor(Math.abs(x+z))%5)*.098
   for(let i=0,j=ring.length-2;i<ring.length;j=i,i+=2){
     const x0=ring[j],z0=ring[j+1],u=ring[i]-x0,v=ring[i+1]-z0
     const len=Math.hypot(u,v)
     if(len<.08)continue
     const n=Math.ceil(len/1.56),a=-Math.atan2(v,u),width=len/n
     for(let k=0;k<n;k++){
       const t=(k+.5)/n,X=x0+u*t,Z=z0+v*t
       if(keepClear(X,Z,.88)||byGarage(X,Z,.85))continue
       const y=height(X,Z)
       kit.box(X,y+(h-.44)/2,Z,width+.025,h+.44,.145,0x9b8e78,37,0,a)
       kit.box(X,y+h,Z,width+.02,.097,.186,0xc8bca2,5,0,a)
     }
   }
   ground.block(ring);count++
 }
 return count
}

// Beete, geschnittene Hecken und niedrige Stützmauern an der vermessenen
// Grenze des Hausumschwungs. Die Segmente enden jeweils vor der nächsten
// befestigten Fläche. Der Kranz wächst zur Gartenseite der Kante.
function verge(face,segment,near,height,footEdge){
 const {x,z,dx,dz,len,kind,h}=segment
 const rand=generator(Math.round(x*13),Math.round(z*13))
 const y0=height(x,z),y1=height(x+dx*len,z+dz*len)
 const at=(u,v,y)=>[x+dx*u-dz*v,y0+(y1-y0)*u/len+y,z+dz*u+dx*v]
 function prism(u,r,v,t,low,top,c,cap,mode=37,schub=0,einzug=0){
   const a=at(u,v,low),b=at(r,v,low),m=at(r,t,low),n=at(u,t,low)
   const l=u+schub+einzug,h=r+schub-einzug
   const A=at(l,v,top),B=at(h,v,top),M=at(h,t,top),N=at(l,t,top)
   face(a,b,B,c,mode);face(a,B,A,c,mode);face(n,N,M,c,mode);face(n,M,m,c,mode)
   face(a,A,N,c,mode);face(a,N,n,c,mode);face(b,m,M,c,mode);face(b,M,B,c,mode)
   face(A,B,M,cap,mode);face(A,M,N,cap,mode)
   if(low>0){face(a,m,b,c,mode);face(a,n,m,c,mode)}
 }
 if(kind===1){
   schnitthecke(face,segment,near,at,rand,height)
   if(near)prism(0,len,.06,.2,-.16,.155,0x7c7868,0xa9a08b)
   return
 }
 if(kind===2){
   prism(0,len,.08,.266,-.245,.266,0x9b8972,0xb5aa8d)
   if(near)prism(-.015,len+.015,.05,.29,.26,.324,0x746758,0xc3b69d)
   // Die Pfosten bleiben auf dem massiven Mauerkern. Jede Teilfläche
   // folgt ihrem eigenen Gefälle bis zur gemeinsamen Stosskante.
   if(segment.zaun){
     const {typ,c,kappe,hoch}=segment.zaun
     const metall=typ===3||typ===5
     const post=metall?.028:.041
     for(const t of segment.anschluss?[0]:[0,len]){
       prism(t-post,t+post,.142,.212,.25,hoch+.039,c,kappe)
       if(near)prism(t-post-.006,t+post+.006,.136,.218,hoch+.035,hoch+.058,kappe,kappe)
     }
     if(typ===1||typ===5){
       const n=metall?5:3,h=(hoch-.408)/n
       for(let i=0;i<n;i++){
         const y=.379+i*h
         prism(0,len,.116,.15,y,y+h*(metall?.27:.81),c,kappe)
       }
     }else if(typ===4||typ===6){
       // Kreuzstreben liegen auf unterschiedlichen Seiten der Holme.
       // Oben und unten verbinden durchgehende Riegel die Teilfelder.
       prism(0,len,.148,.193,hoch-.121,hoch-.053,c,kappe)
       prism(0,len,.148,.193,.38,.441,c,kappe)
       if(near||typ===4){
         const n=typ===4?1:Math.ceil(len/.311),w=typ===4?.107:.055
         const d=len/n-w
         for(let j=0;j<n;j++){
           const u=len*j/n
           prism(u,u+w,.114,.15,.374,hoch-.046,c,kappe,37,d)
           prism(u+d,u+d+w,.191,.222,.374,hoch-.046,c,kappe,37,-d)
         }
       }
     }else{
       const oben=typ===7?hoch-.154:hoch
       prism(0,len,.14,.214,oben-.052,oben,c,kappe)
       prism(0,len,.154,.191,.381,.422,c,kappe)
       if(near){
         const n=Math.ceil(len/(typ===2?.135:.167)),w=metall?.013:.043
         for(let i=0;i<n;i++){
           const t=len*(i+.5)/n
           if(typ===7){
             const spitze=hoch-.069*Math.sin(Math.PI*(i+.5)/n)
             prism(t-w,t+w,.122,.16,.342,spitze-.048,c,kappe)
             prism(t-w,t+w,.122,.16,spitze-.048,spitze,c,kappe,37,0,w-.004)
           }else prism(t-w,t+w,.122,.16,.348,typ===2?hoch+.031:hoch-.015,c,kappe)
         }
       }
     }
   }
   return
 }
 if(!near)return
 prism(0,len,.065,.168,-.127,.056,0x786a54,0xb8ad92)
 if(!segment.bed)return
 prism(0,len,.164,.813,-.115,.041,0x615038,0x725139,32)
 const colour=blossom[Math.floor(rand()*blossom.length)]
 for(let t=.093;t<len;t+=.20+rand()*.085){
   const [X,Y,Z]=at(t,.27+rand()*.42,.032)
   if(rand()<.32)shrub(face,X,Y,Z,.214+rand()*.22,.156+rand()*.084,rand,false,footEdge)
   else tuft(face,X,Y,Z,rand,true,rand()>.22?colour:blossom[1])
 }
}

function gardenEdges(model){
 const {ways,ground,footEdge}=model,segments=[]
 for(const [x,z,u,v,kind,high] of ways.land.borders){
   // Platz für die Oberdorftreppe und die einzeln gesetzten Betonblöcke.
   if((x===216.58&&z===-2.13)||(x===225.4&&z===70.35)||(x===245.57&&z===66.1))continue
   const d=Math.hypot(u-x,v-z),dx=(u-x)/d,dz=(v-z)/d
   const length=d/Math.ceil(d/1.29)
   // Die Form bleibt am ganzen Mauerabschnitt gleich, unabhängig
   // von Kacheln, Detailstufe oder Reihenfolge der geladenen Gärten.
   const key=(Math.imul(Math.round(x*4),13787)^Math.imul(Math.round(z*4),719))>>>0
   const typ=1+(key>>>2)%7
   const zaun=kind===2&&d>2.48&&key%5<3?{
     typ,hoch:.843+(key>>>7)%5*.058,
     c:typ===3?0x344644:typ===5?0x546169:[0x795639,0x8c6942,0x565343,0x643f2b,0x43554b][(key>>>11)%5],
     kappe:typ===3||typ===5?0x85908e:0xb19467
   }:null
   const bed=kind===3||kind===0&&Math.abs(Math.round(x*101+z*7))%5===1
   // Die AV-Kante und das vereinfachte Gartenpolygon können sich
   // leicht überschneiden. Die ganze Einfassung parallel zurücksetzen,
   // damit Deckplatte und Kollisionskante gemeinsam im Garten liegen.
   let setback=0
   const n=Math.ceil(d/.52)
   for(let i=0;i<=n;i++){
     const edge=footEdge(x+dx*d*i/n-dz*.19,z+dz*d*i/n+dx*.19,.17)
     if(!edge)continue
     const side=dx*edge.nz-dz*edge.nx
     if(side>.8)setback=Math.max(setback,(.17-edge.d)/side)
   }
   // Alle Teilstücke derselben Kante zuerst einpassen. Andernfalls
   // sperrt der Kollisionsradius des Vorgängers jedes zweite Stück.
   const wide=kind===1||bed,blocks=[]
   // Endet ein Beet an einer Auffahrt, bleibt der freie Rest des
   // letzten Abschnitts erhalten. Keine Hecke über den Hauszugang ziehen.
   function trim(t,len){
     const X=x+t*dx-dz*setback,Z=z+t*dz+dx*setback,mid=len/2
     const at=(a,b)=>[X+dx*a-dz*b,Z+dz*a+dx*b]
     const inside=(a,b)=>ways.cover(...at(a,b))
     if(keepClear(...at(mid,0),1.18)||byGarage(...at(mid,0)))return
     const clear=a=>inside(a,.19)==='garden'&&(!wide||inside(a,.85)==='garden')&&
       (!setback||!footEdge(...at(a,.19),.15))&&!ground.occupied(...at(a,.4),.34)
     if(!['road','walk','paved','yard','path','parking','bus'].includes(inside(mid,-.43))||
        !clear(.03)||!clear(mid)||!clear(len-.03)){
       if(len>.88){
         trim(t,mid)
         trim(t+mid,mid)
       }
       return
     }
     if(kind===1||kind===2){
       const w=kind===1?.75:.255
       blocks.push([at(0,.127),at(len,.127),at(len,w),at(0,w)].flat())
     }
     if(zaun){
       const last=segments.at(-1)
       if(last?.zaun===zaun&&Math.hypot(last.x+dx*last.len-X,last.z+dz*last.len-Z)<.001)last.anschluss=true
     }
     const teil={x:X,z:Z,dx,dz,len,kind,h:high,bed,zaun}
     if(kind===1){
       const vor=segments.at(-1)
       teil.reihe=key
       teil.anfang=vor?.reihe!==key||Math.hypot(vor.x+dx*vor.len-X,vor.z+dz*vor.len-Z)>.001
       if(!teil.anfang)vor.ende=false
       teil.ende=true
     }
     segments.push(teil)
   }
   for(let t=0;t<d-.01;t+=length)trim(t,length)
   for(const r of blocks)ground.block(r)
 }
 return segments
}

export function prepareGardens(model){
 const {ways}=model
 ways.aprons=connections(model)
 ways.layers=layers(ways)
 ways.cover=makeSurfaceIndex(ways.layers)
 model.footEdge=footEdges(ways.areas)
 model.porches=porches(model)
 model.edges=gardenEdges(model)
 return model.edges
}

// Steile Grasborde am Höhenweg, an der Fluhstrasse und am Ahornweg.
// Links und rechts der vermessenen Achse suchen, damit auch der
// Richtungswechsel einer Linie keinen Bewuchs in die Fahrbahn legt.
function boeschungen({ways,ground,height,footEdge},size,key){
 const pflanzen=new Map(),belegt=new Set()
 const gebiete=new Map([['Höhenweg',[294,-390,32]],['Fluhstrasse',[-58,-532,46]],['Ahornweg',[824,-527,38]]])
 const gruen=(x,z)=>['field','garden'].includes(ways.cover(x,z))
 for(const {name,lines} of ways.land.streets){
   if(!gebiete.has(name))continue
   const [a,b,r]=gebiete.get(name)
   for(const line of lines)for(let j=2;j<line.length;j+=2){
     const l=line[j-2],t=line[j-1],len=Math.hypot(line[j]-l,line[j+1]-t)
     if(len<.05)continue
     const dx=(line[j]-l)/len,dz=(line[j+1]-t)/len
     const rand=generator(Math.round(l*17),Math.round(t*53))
     const n=Math.ceil(len/.39)
     for(let i=0;i<n;i++){
       const m=(i+rand()*.83)*len/n,u=l+dx*m,v=t+dz*m
       if(Math.hypot(u-a,v-b)>r)continue
       const h=height(u,v)
       for(const s of [-1,1]){
         const x0=u-dz*s*7,z0=v+dx*s*7
         if(height(x0,z0)-h<1.4)continue
         for(let d=2+rand()*.48;d<7;d+=.36+rand()*.24){
           const x=u-dz*s*d,z=v+dx*s*d,y=height(x,z)
           if(y<h+.34||!gruen(x,z)||!gruen(x+dz*s*.51,z-dx*s*.51))continue
           const rise=height(x-dz*s*.38,z+dx*s*.38)-height(x+dz*s*.38,z-dx*s*.38)
           if(rise<.274||ground.occupied(x,z,.299)||footEdge(x,z,.6))continue
           const id=key(Math.floor(x/size),Math.floor(z/size))
           const ort=Math.round(x*3)*65536+Math.round(z*3)
           if(belegt.has(ort))continue
           belegt.add(ort)
           if(!pflanzen.has(id))pflanzen.set(id,[])
           const dicht=Math.sin(.58*x+.27*z)+Math.cos(z*.81-x*.14)+rand()
           pflanzen.get(id).push({x,y,z,dicht,rise,nx:dz*s,nz:-dx*s})
         }
       }
     }
   }
 }
 function zeichne(id,face,near){
   for(const {x,y,z,dicht,rise,nx,nz} of pflanzen.get(id)??[]){
     const rand=generator(Math.round(x*137),Math.round(z*159))
     if(dicht>1.32&&rand()>.28){
       // An steilen Stellen bildet die Polsterpflanze einen flachen
       // Fächer. Sein Rand folgt der Böschung auf der ganzen Breite.
       const ton=[0x516633,0x73813e,0x505c34,0x748946][Math.floor(rand()*4)]
       const r=.203+.207*rand(),h=.169+rand()*.26
       const mitte=[x+nx*.099,y+h,z+nz*.099]
       const randpunkte=[],kranz=[]
       for(let j=0;j<8;j++){
         const t=Math.PI*j*.25,m=(.74+rand()*.26)*r
         const a=m*Math.cos(t),b=m*Math.sin(t)*Math.min(1,.78/rise)
         const u=x+a*nz+b*nx,v=z-a*nx+b*nz,k=height(u,v)
         randpunkte.push([u,k-.074,v])
         kranz.push([u+nx*.042,k+h*(.34+.35*rand()),v+nz*.042])
       }
       for(let i=0,j=7;i<8;j=i++){
         face(randpunkte[i],randpunkte[j],kranz[i],ton)
         face(randpunkte[j],kranz[j],kranz[i],ton)
         face(kranz[i],kranz[j],mitte,ton+0x070706)
       }
     }else if(near){
       // Die Halme fussen einzeln im geneigten Gelände, auch bei über
       // zwei Metern Höhenunterschied je Meter horizontaler Distanz.
       const ton=wild[Math.floor(rand()*4)]
       for(let i=0;i<7;i++){
         const u=x+(rand()-.5)*.33,v=z+(rand()-.5)*.33,h=height(u,v)
         const w=.018+rand()*.014
         const oben=[u+nx*.09+.147*(rand()-.5),h+.113+.229*rand(),v+nz*.09+.164*(rand()-.5)]
         face([u-w,h-.089,v],[u+w,h-.089,v],oben,ton,32,h,440)
         face([u,h-.089,v+w],[u,h-.089,v-w],oben,ton,32,h,440)
         if(i===0&&rise<.89&&rand()<.213){
           const [X,Y,Z]=oben,farbe=rand()>.54?0xeecb50:0xfff8d8
           face([X-.06,Y,Z],[X,Y+.028,Z-.066],[X+.062,Y,Z],farbe,32,h,440)
           face([X-.06,Y,Z],[X+.062,Y,Z],[X,Y+.042,Z+.061],farbe,32,h,440)
         }
       }
     }
   }
 }
 zeichne.hat=id=>pflanzen.has(id)
 return zeichne
}

export function drawGardens(model){
 const {ways,root,height,ground,footEdge}=model
 // An der Bahnhofstrasse und im Städtli reicht die Pflästerung über
 // die vermessene Trottoirkante hinaus. Auf den tatsächlichen Vorplätzen
 // wachsen auch dann keine Grashorste, wenn der Untergrund Garten ist.
 const rasen=(x,z)=>ways.cover(x,z)==='garden'&&(!model.basis||height(x,z)-model.basis(x,z)<.006)
 const shrubs=new Map(),beds=new Map(),edges=new Map(),loaded=new Map(),size=32
 const key=(i,j)=>i*512+j
 const boeschung=boeschungen(model,size,key)
 const saum=wegsaum(model,size,key)
 const natur=naturboden(model,size,(x,z,r)=>!keepClear(x,z,r)&&!byGarage(x,z,r))
 for(const edge of model.edges??[]){
   const id=key(Math.floor(edge.x/size),Math.floor(edge.z/size))
   if(!edges.has(id))edges.set(id,[])
   edges.get(id).push(edge)
 }
 for(const [x,z,h] of ways.land.beds){
   if(keepClear(x,z,.55)||byGarage(x,z))continue
   const id=key(Math.floor(x/size),Math.floor(z/size))
   if(!beds.has(id))beds.set(id,[])
   beds.get(id).push([x,z,h])
 }
 for(const [e,s,h] of ways.land.shrubs){
   const x=e/4,z=s/4
   // Pool, Trockenplatz und Wiese vor der Holzlaube bleiben offen.
   if(x> -973&&x< -954&&z>140&&z<160)continue
   if(keepClear(x,z,.55)||byGarage(x,z))continue
   const id=key(Math.floor(x/size),Math.floor(z/size))
   if(!shrubs.has(id))shrubs.set(id,[])
   shrubs.get(id).push([x,z,h/10])
 }
 function plant(i,j,near){
   const {face,finish}=batch(model)
   boeschung(key(i,j),face,near)
   for(const edge of edges.get(key(i,j))??[])verge(face,edge,near,height,footEdge)
   if(near)for(const [x,z,h] of beds.get(key(i,j))??[]){
     if(!rasen(x,z)||ground.occupied(x,z,.36))continue
     const blossoms=generator(Math.round(x*37),Math.round(z*13))
     const flower=blossom[Math.floor(blossoms()*blossom.length)],rise=Math.min(.55,.112+h*.48)
     const y=height(x,z)
     shrub(face,x,y,z,rise,.282+blossoms()*.092,blossoms,true,footEdge,0x4b733a)
     for(let t=0;t<12;t++){
       const angle=t*2.399,r=.306*Math.sqrt(t/12)
       const X=x+Math.cos(angle)*r,Z=z+Math.sin(angle)*r
       tuft(face,X,y+rise*(.81-r),Z,blossoms,false,t%4?flower:blossom[1])
     }
   }
   for(const [x,z,h] of shrubs.get(key(i,j))??[]){
     if(!rasen(x,z)||ground.occupied(x,z,.38))continue
     if(x>203&&x<272&&z>5&&z<153||x> -276&&x< -243&&z> -344&&z< -313)continue
     strauch(face,model,x,z,h,near)
   }
   if(near){
     saum(face,i,j)
     natur(face,i,j)
     model.hausgaerten?.(face,i,j,size)
     const seeds=generator(i*71,j*67)
     // Kleine freie Inseln bleiben zwischen den Blumen stehen.
     for(let n=0;n<60;n++){
       const x=(i+seeds())*size,z=(j+seeds())*size
       const type=ways.cover(x,z)
       if(type!=='garden'&&type!=='grove')continue
       const colour=blossom[Math.floor(seeds()*blossom.length)]
       for(let q=0;q<10;q++){
         const X=x+(seeds()-.5)*2.8,Z=z+(seeds()-.5)*2.8
         if(keepClear(X,Z,.55)||ways.cover(X,Z)!==type||ground.occupied(X,Z,.2))continue
         const y=height(X,Z)
         if(type==='grove'){
           if(!model.basis||y-model.basis(X,Z)<.006)shrub(face,X,y,Z,.7+seeds()*2.2,.78,seeds,true,footEdge)
         }else tuft(face,X,y,Z,seeds,false,seeds()>.57?colour:0,rasen)
       }
     }
   }
   return finish(near?'Gärten · Laub und Blüten':'Gärten · Hecken',true)
 }
 let lastX=Infinity,lastZ=Infinity
 return function updateGardens(x,z,luft){
   if(!luft&&Math.hypot(x-lastX,z-lastZ)<7)return
   lastX=luft?Infinity:x;lastZ=z
   const active=new Set()
   for(let i=Math.floor((x-178)/size);i<=Math.floor((x+178)/size);i++){
     for(let j=Math.floor((z-178)/size);j<=Math.floor((z+178)/size);j++){
       const id=key(i,j),d=Math.hypot((i+.5)*size-x,(j+.5)*size-z)
       const old=loaded.get(id),near=(!luft||luft.boden)&&d<(old?.near?79:65)
       if(d>178||(!near&&!shrubs.has(id)&&!edges.has(id)&&!boeschung.hat(id)))continue
       active.add(id)
       if(old?.near===near||luft&&!luft.boden&&old)continue
       const bauen=()=>{
         if(old?.mesh){root.remove(old.mesh);old.mesh.geometry.dispose()}
         const mesh=plant(i,j,near)
         if(mesh)root.add(mesh)
         loaded.set(id,{near,mesh})
       }
       if(luft)luft.merken(d+50,bauen)
       else bauen()
     }
   }
   for(const [id,{mesh}] of loaded)if(!active.has(id)){
     if(mesh){root.remove(mesh);mesh.geometry.dispose()}
     loaded.delete(id)
   }
 }
}
