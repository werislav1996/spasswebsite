// Die AV liefert bei schmalen Mauern zwei gegenüberliegende Linien.
// Das Höhenraster verschleift den Sprung dazwischen über mehrere Meter.
// Die Oberkante folgt dem höheren, der Sockel dem tieferen Gelände.
// Material, Entwässerung und Überstand der Decksteine sind angenähert.
const mix=(a,b,t)=>a+(b-a)*t
const sanft=x=>x<0?0:x>1?1:x*x*(3-2*x)

// Der lange gerade Abschnitt am Höhenweg verläuft an der Grenze von
// Fahrbahn und Wiese. Hinter der Mauer den Einschnitt der Strassenebnung
// schliessen. An beiden Ausläufen auf die vorhandene Grasnarbe ausziehen.
export function hoehenweg(add,base){
 const x=311.4,z=-384.2,len=Math.hypot(33.8,16.2),dx=-33.8/len,dz=-16.2/len
 const p=(s,t)=>[x+dx*s-dz*t,z+dz*s+dx*t]
 const feld=(u,v)=>{
   const s=(u-x)*dx+(v-z)*dz,t=(v-z)*dx-(u-x)*dz
   const y=base(u,v),fuss=base(...p(s,-.86))
   const h=fuss+1.87+t*.96
   const f=sanft((s-.48)/3.5)*sanft((len-s-.44)/4.6)*sanft((2.15-t)/.88)
   return mix(y,Math.max(y,h),f)
 }
 // Nur ein schmales Bankett hinter der amtlichen Mauerkante. Die
 // Darstellung und der begehbare Boden verwenden dieselbe Dreiecksebene.
 const n=Math.ceil(len/.52),w=len/n
 for(let i=0;i<n;i++)for(const [l,r] of [[-.066,.47],[.47,.92],[.92,1.27],[1.27,1.68],[1.68,2.15]]){
   const a=p(i*w,l),b=p((i+1)*w,l),c=p((i+1)*w,r),d=p(i*w,r)
   for(const [A,B,C] of [[a,b,c],[a,c,d]]){
     const h=feld(...A),j=feld(...B)-h,k=feld(...C)-h
     if(h===base(...A)&&feld(...B)===base(...B)&&feld(...C)===base(...C))continue
     const [u,v]=[B[0]-A[0],B[1]-A[1]],[m,q]=[C[0]-A[0],C[1]-A[1]]
     const d=u*q-m*v
     const ebene=(x,z)=>h+((q*j-v*k)*(x-A[0])+(u*k-m*j)*(z-A[1]))/d
     add([...A,...B,...C],'hangbank',ebene)
   }
 }
}

export function mauerzug(ring,height,frei){
 const n=ring.length/4
 if(!Number.isInteger(n)||n<2)return
 const paare=[]
 for(let i=0;i<n;i++){
   const j=ring.length-2-i*2
   const a=ring[i*2],b=ring[i*2+1],u=ring[j],v=ring[j+1]
   const breite=Math.hypot(a-u,b-v)
   if(breite<.075||breite>.82)return
   paare.push([a,b,u,v])
 }
 const werte=[]
 for(let i=1;i<n;i++){
   const von=paare[i-1],bis=paare[i]
   const [dx,dz,ux,uz]=bis.map((v,j)=>v-von[j])
   const l=Math.hypot(dx,dz),r=Math.hypot(ux,uz)
   // Verzweigte oder stark geknickte Mauerpolygone behalten die
   // ursprüngliche Kontur. Keine Brücke quer durch einen Durchgang.
   if(Math.min(l,r)<.14||dx*ux+dz*uz<.88*l*r)return
   const count=Math.ceil(Math.max(l,r)/.59)
   for(let j=i===1?0:1;j<=count;j++){
     const [a,b,u,v]=von.map((v,k)=>mix(v,bis[k],j/count))
     const breite=Math.hypot(u-a,v-b)
     if(breite<.074||!frei(a,b)||!frei(u,v))return
     const nx=(u-a)/breite,nz=(v-b)/breite
     const h1=height(a,b),h2=height(u,v)
     const oben=Math.max(h1,h2,height(a-.22*nx,b-.22*nz),height(u+.22*nx,v+.22*nz))
     const unten=Math.min(h1,h2,height(a-.2*nx,b-.2*nz),height(u+.2*nx,v+.2*nz))
     werte.push({a,b,u,v,nx,nz,h1,h2,oben,unten})
   }
 }
 for(let i=0;i<werte.length;i++){
   const m=werte[i],links=werte[i-1]??m,rechts=werte[i+1]??m
   const mittel=(2*m.oben+links.oben+rechts.oben)/4
   const vorstand=.16+.30*sanft(1-(m.oben-m.unten)/.72)
   m.kopf=Math.max(m.oben+.114,mittel+vorstand)
   m.sohle=Math.min(m.unten,links.unten,rechts.unten)-.24
 }
 return werte
}

const vier=(out,a,b,c,d)=>out.push(...a,...b,...d,...b,...c,...d)
export function stuetzmauer({THREE:T,material,root,kit,height},ring,frei){
 if(!T||!root||!material)return false
 const werte=mauerzug(ring,height,frei)
 if(!werte)return false
 const kern=[],platte=[],schatten=[]
 const ton=Math.abs(Math.round(ring[0]*.72+ring[1]*.31))%3
 const farben=[0x9d9787,0x938679,0x8d9087]
 let vorher,strecke=0
 for(let j=0;j<werte.length;j++){
   const {a,b,u,v,nx,nz,h1,h2,kopf,sohle}=werte[j]
   const schnitt=(x,z,s)=>[[x,sohle,z],[x,kopf-.13,z],[x,kopf-.083,z],
     [x+s*nx*.03,kopf-.083,z+s*nz*.03],[x+s*nx*.03,kopf-.012,z+s*nz*.03],
     [x+s*nx*.018,kopf,z+s*nz*.018]]
   const A=schnitt(a,b,-1),B=schnitt(u,v,1)
   const jetzt=[...A,...B.reverse()]
   if(vorher){
     for(let i=0;i<jetzt.length;i++){
       const k=(i+1)%jetzt.length
       const ziel=i<1||i>=10?kern:i===1||i===9?schatten:platte
       vier(ziel,vorher[i],vorher[k],jetzt[k],jetzt[i])
     }
     // Entwässerung nur an hohen Wänden, mit Auslass zur Talseite.
     strecke+=Math.hypot(a-vorher[0][0],b-vorher[0][2])
     if(strecke>4.35&&Math.abs(h1-h2)>.61){
       const [x,z,fuss,s]=h1<h2?[a,b,h1,-1]:[u,v,h2,1]
       const winkel=Math.atan2(s*nx,s*nz)
       const y=fuss+.249
       kit.box(x+s*nx*.008,y,z+s*nz*.008,.174,.154,.057,0x655e50,0,0,winkel)
       kit.box(x+s*nx*.039,y,z+s*nz*.039,.119,.086,.029,0x262a27,0,0,winkel)
       kit.box(x+s*nx*.038,y-.069,z+s*nz*.038,.176,.026,.104,0x8a8671,6,0,winkel)
       strecke=0
     }
   }
   if(j===0||j===werte.length-1)for(let i=0;i<5;i++)
     vier(i<2?kern:platte,jetzt[i],jetzt[i+1],jetzt[10-i],jetzt[11-i])
   vorher=jetzt
 }
 for(const [name,position,c,m] of [['Fuss',kern,farben[ton],37],['Stein',platte,0xc3bda9,5],['Fuge',schatten,0x615c50,0]]){
   const g=new T.BufferGeometry()
   g.setAttribute('position',new T.Float32BufferAttribute(position,3))
   g.computeVertexNormals()
   const mesh=new T.Mesh(g,material(c,m))
   mesh.name='Stützmauer '+name
   mesh.layers.enable(2)
   root.add(mesh)
 }
 return true
}
