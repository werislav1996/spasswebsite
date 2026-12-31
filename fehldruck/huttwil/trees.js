import {westGarden} from './westgaerten.js'
import {atBaechPark} from './baechpark.js'
import {atWestbruecke} from './westbruecken.js'
import {byGarage} from './eichenweg.js'
import {atAhorn} from './ahorn.js'
import {atOststeg} from './oststeg.js'
import {atHolzplatz} from './waldwege.js'
// Kronenspitzen im zentralen Quadrat aus swissSURFACE3D / swissALTI3D und
// SWISSIMAGE ©swisstopo. Weitere Bäume nur in vermessenen Waldflächen.
// Amtliche Vermessung vereinfacht © Amt für Geoinformation des Kantons Bern.
function cover(areas, x0, z0, width, depth, step) {
  const canvas=document.createElement('canvas')
  canvas.width=width/step
  canvas.height=depth/step
  const ctx=canvas.getContext('2d',{alpha:false,willReadFrequently:true})
  ctx.fillStyle='#777'
  ctx.fillRect(0,0,canvas.width,canvas.height)
  ctx.setTransform(1/step,0,0,1/step,-x0/step,-z0/step)
  // Weiss = Wald, Grau = unbestimmt, Schwarz = Verkehrsfläche oder Gewässer.
  ctx.strokeStyle='#000'
  ctx.lineWidth=2.5
  ctx.lineJoin='round'
  for (const {type,rings} of areas) {
    if (type==='garden') continue
    const forest=type==='forest'
    ctx.fillStyle=forest?'#fff':'#000'
    ctx.beginPath()
    for (const ring of rings) {
      ctx.moveTo(ring[0],ring[1])
      for (let i=2;i<ring.length;i+=2) ctx.lineTo(ring[i],ring[i+1])
      ctx.closePath()
    }
    ctx.fill('evenodd')
    if (!forest) ctx.stroke()
  }
  const w=canvas.width
  const pixels=ctx.getImageData(0,0,w,canvas.height).data
  canvas.width=canvas.height=1
  return (x,z)=>pixels[4*(Math.floor((x-x0)/step)+w*Math.floor((z-z0)/step))]
}

// Kleinere Zellen begrenzen die Zahl der detaillierten Baumkronen
// entlang dicht bewachsener Waldränder und in engen Vegetationsgürteln.
const size=128
const verkehr=new Set(['rail','path','road','walk','island','parking','platform','bus','water',
  'court','trackred','runout','turf','drive','apron','parkfeld','blaubelag','altbelag'])
export function baumbestand(ways,ground,trees,footEdge) {
  const forms=ways.land?.forms
  if(forms&&forms.central!==trees.length)throw Error('Huttwil · Kronenprofile passen nicht zum Baumbestand')
  const groups=new Map()
  let state=954
  function random(){
    state=(Math.imul(state,1664525)+1013904223)>>>0
    return state/4294967296
  }
  function add(x,z,h,forest,profile,kind) {
    if(westGarden(x,z,1.26)||byGarage(x,z,1)||atAhorn(x,z,1)||atOststeg(x,z,2.65)||atHolzplatz(x,z,1.75)||atWestbruecke(x,z,2.65)||atBaechPark(x,z,1.6))return
    if(ground.occupied(x,z,1))return
    const untergrund=ways.cover(x,z)
    if(verkehr.has(untergrund))return
    const ox=Math.floor(x/size)*size, oz=Math.floor(z/size)*size
    const key=ox+'/'+oz
    if (!groups.has(key)) groups.set(key,{ox,oz,items:[],lod:0,mesh:null})
    if(!kind&&!forest){
      if(x> -294&&x< -155&&z> -380&&z< -355&&h>8&&x%3< -1.52)kind='weide'
      if(x> -175&&x<12&&z>115-.2*x-32&&z<165-.2*x&&h<10.5)kind=(x+z)%5<.82?'bluete':'obst'
      if(Math.hypot(x-630.25,z+66.25)<1.1){h=8.3;kind='weide'}
    }
    const tree=treeForm(x,z,h,forest,profile,kind)
    const edge=footEdge(x,z,Math.min(3,tree.r*1.4))
    if(edge){
      tree.edge=edge
      tree.cover=ways.cover
    }
    groups.get(key).items.push(tree)
  }

  const inside=cover(ways.areas,-1000,-1000,2000,2000,1)
  for (const [i,[e,s,H]] of trees.entries()) {
    const x=e/4, z=s/4, h=H/4, k=inside(x,z)
    if (k>110 && h>3 && h<42) add(x,z,h,k>240,forms?.profiles[i])
  }

  // Jede ausgewertete Luftbildkachel hat eigene Kronen. Wälder nur
  // jenseits der tatsächlich abgedeckten Quadrate ergänzen.
  const outside=cover(ways.areas,-3200,-2400,6000,5200,2)
  const scanned=new Set(ways.land?.tiles.map(([i,j])=>i*16+j))
  if(ways.land){
    for(const [i,[e,s,H]] of ways.land.crowns.entries()){
      const x=e/4,z=s/4,h=H/4,k=outside(x,z)
      if(k>110&&h>3&&h<42)add(x,z,h,k>240,forms?.profiles[forms.central+i])
    }
  }
  for (let i=-3194;i<2797;i+=10) {
    for (let j=-2394;j<2797;j+=10) {
      const x=i+6*random()-3, z=j+6*random()-3
      if (scanned.has(Math.floor(x/1000)*16+Math.floor(z/1000))||Math.abs(x)<1000&&Math.abs(z)<1000) continue
      if(outside(x,z)<=248)continue
      // Erst die Höhe ziehen, dann den Standort prüfen. Eine neue
      // Wegkante verschiebt so keinen der nachfolgenden Waldstandorte.
      const h=9+16*random()
      if(ways.cover(x,z)!=='forest'||footEdge(x,z,.82))continue
      add(x,z,h,true)
    }
  }
  // Uferbereich und die kleinen Solitäre, die der Höhenfilter auslässt.
  for(const [x,z,h,k] of [[-248.1,-365.66,4.38,'obst'],[-277.85,-359.32,4.67,'bluete'],
    [-216.9,-350.65,5.18,'weide'],[-223.43,-346.92,4.94,'linde'],[-156.58,-336.53,5.14,'birke'],
    [-179.25,-359.94,5.53,'buche'],[-281.89,-323.71,4.43,'bluete'],[-343.85,-113.55,6.84,'linde'],
    [-337.14,-138.27,4.32,'birke'],[-107.25,135.25,3.89,'obst'],[616.09,-67.2,5.4,'linde'],
    [695.42,-89.49,6.28,'linde'],[698.41,-90.26,8.54,'birke'],[701.21,-86.84,8.92,'birke'],
    [704.33,-90.64,7.1,'linde'],[707.41,-88.45,5.43,'linde']]){
    if(ways.cover(x,z)==='garden'||ways.cover(x,z)==='field')add(x,z,h,false,0,k)
  }
  return [...groups.values()]
}

// Arten sind Interpretationen. Das Kronenprofil liefert Breite,
// Schulter und Helligkeit. Alle Wuchsmerkmale hängen am Standort.
const arten={
 // Farbe im Schatten, Farbe der oberen Krone, Borke, Verhältnis Radius
 // zu Höhe, Ansatz der Krone, Astzahl, Längsausdehnung der Astbüschel.
 fichte:   [0x1c4338,0x50775b,0x524232,.166,.11,7,.41],
 tanne:    [0x244747,0x5d8567,0x70614d,.196,.19,5,.46],
 laerche:  [0x34593a,0x96a84d,0x75482d,.157,.28,7,.29],
 foehre:   [0x25473e,0x607c4d,0x874f36,.231,.51,6,.47],
 buche:    [0x325135,0x83a341,0x766e5f,.283,.31,7,.68],
 rotbuche: [0x482938,0xa05241,0x776955,.311,.26,7,.71],
 eiche:    [0x334e2c,0x8c9943,0x574833,.359,.29,8,.59],
 linde:    [0x425d32,0xa1af4b,0x564931,.276,.19,6,.79],
 esche:    [0x385634,0x8eae54,0x776649,.251,.38,7,.54],
 ahorn:    [0x3e6233,0xb5b648,0x71573a,.327,.29,6,.74],
 birke:    [0x486b47,0xb4c75f,0xdccfb6,.191,.28,7,.72],
 erle:     [0x2e553c,0x738d40,0x604535,.228,.22,6,.66],
 pappel:   [0x325744,0x91a351,0x82765d,.121,.14,6,.74],
 kastanie: [0x314e30,0x7a9a3f,0x564136,.351,.22,8,.78],
 nussbaum: [0x435832,0xa9a94f,0x74604d,.368,.35,6,.66],
 obst:     [0x42623b,0x98ab4d,0x65442c,.368,.34,5,.71],
 apfel:    [0x40613c,0x8d9b45,0x58412f,.389,.37,5,.65],
 birne:    [0x365738,0x94a948,0x594331,.253,.24,6,.75],
 weide:    [0x497052,0xa4b461,0x786345,.365,.16,9,.98],
 bluete:   [0x946053,0xf4d1c2,0x64402e,.369,.33,6,.72]
}
const tau=Math.PI*2
const clip=v=>Math.min(1,Math.max(0,v))
const colour=(c,q)=>Math.min(255,Math.round((c>>16)*q))<<16|
 Math.min(255,Math.round((c>>8&255)*q))<<8|Math.min(255,Math.round((c&255)*q))
function mischen(a,b,p){
 const h=1-p
 return (Math.round((a>>16)*h+(b>>16)*p)<<16)|
   (Math.round((a>>8&255)*h+(b>>8&255)*p)<<8)|Math.round((a&255)*h+(b&255)*p)
}
function zufall(s){
 return ()=>{
   s=(s+0x6d2b79f5)|0
   let t=Math.imul(s^s>>>15,1|s)
   t^=t+Math.imul(t^t>>>7,61|t)
   return ((t^t>>>14)>>>0)/4294967296
 }
}

function typ(h,forest,narrow,tone,rand){
 const p=rand(),q=rand()
 if(h>6&&p<(forest?(narrow?.93:tone===0?.7:.31):(narrow?.53:.075))){
   if(narrow)return q<.63?'fichte':q<.83?'tanne':'laerche'
   return q<.4?'tanne':q<.68?'foehre':q<.84?'fichte':'laerche'
 }
 if(!forest&&h<8.3){
   if(narrow)return q<.46?'birne':q<.75?'birke':q<.9?'erle':'linde'
   return q<.092?'bluete':q<.36?'apfel':q<.51?'obst':q<.64?'nussbaum':
     q<.78?'ahorn':q<.92?'linde':q<.966?'rotbuche':'kastanie'
 }
 if(narrow)return q<(forest?.18:.46)?'pappel':q<.69?'birke':q<.85?'erle':'esche'
 if(forest)return q<.51?'buche':q<.67?'eiche':q<.78?'esche':q<.88?'ahorn':q<.94?'birke':'erle'
 return q<.044?'rotbuche':q<.21?'linde':q<.33?'ahorn':q<.51?'buche':q<.63?'kastanie':
   q<.7?'nussbaum':q<.8?'eiche':q<.92?'esche':'birke'
}
export function treeForm(x,z,h,forest,profile,kind){
 const seed=Math.imul(Math.round(x*4),73856093)^Math.imul(Math.round(z*4),19349663)
 const rand=zufall(seed),known=profile>0
 const tone=known?profile>>6:Math.floor(rand()*(forest?3:4))
 const shoulder=known?(profile>>4)&3:Math.floor(rand()*4)
 const width=known?(profile&15)/2:0
 const narrow=shoulder===0||shoulder===1&&width<h*.22
 if(!kind)kind=typ(h,forest,narrow,tone,rand)
 const [shade,sun,wood,radius,base,count,span]=arten[kind]
 const fir=['fichte','tanne','laerche'].includes(kind)
 const slim=kind==='pappel'
 const old=['obst','apfel','birne','bluete'].includes(kind)
 const age=clip(h/(old?12:29)+rand()*.52-.17)
 const size=h*radius*(.81+age*.19+rand()*.229)
 // In dichtem Wald begrenzt der Nachbar die gemessene Breite.
 const estimate=width?size*.38+.62*Math.max(size*.62,Math.min(size*1.41,width)):size
 const r=Math.min(slim?2.74:fir?4.92:6.45,estimate)
 const hue=mischen(shade,sun,(tone+.15+.72*rand())/4)
 const tint=colour(mischen(hue,rand()>.5?0x7d993b:0x495d47,rand()*.13),.92+rand()*.16)
 const bark=colour(wood,.83+rand()*.27)
 return {x,z,h,r,kind,fir,slim,old,forest,tint,bark,seed,age,shoulder,span,
   base:base+(.5-rand())*.109+(forest?.082*age:0),
   count:count+Math.floor(3*rand())-1,
   phase:rand()*tau,aspect:.735+.264*rand(),fork:rand(),sway:rand()*.17+.04}
}

// Ein Puffer pro Kachel, vier Bytes Farbe und Material pro Eckpunkt.
// Die Dreiecke teilen keine Normalen. Die Facetten bleiben damit auch
// bei den kleinen Trieben als einzelne Druckflächen lesbar.
export function treeGeometry(THREE,items,height,lod){
 const xyz=[],col=[],biegen=[]
 let boden=0,hebel=0
 const biegsam=y=>Math.min(255,Math.round(hebel*Math.max(0,y-boden-.39)**2))
 const near=lod===3,far=lod===1
 function tri(a,b,c,t,m=32){
   xyz.push(...a,...b,...c)
   const r=t>>16,g=t>>8&255,v=t&255
   col.push(r,g,v,m,r,g,v,m,r,g,v,m)
   biegen.push(biegsam(a[1]),biegsam(b[1]),biegsam(c[1]))
 }
 for(const tree of items){
   const {x,z,h,r,kind,fir,slim,old,forest,tint,bark,phase,aspect,fork,edge,seed,
     age,shoulder,span,base,count,sway}=tree
   const y=height(x,z),rand=zufall(seed^35277),twigs=zufall(seed^22595),trieb=zufall(seed^47606)
   // Verjüngte Stämme und Äste verwenden dieselbe Biegelinie wie die
   // Laubkörper. In allen drei Detailstufen bleibt die Wurzel fest.
   boden=y
   hebel=Math.min(255,h*(fir?10:16))/(h*h)
   const birch=kind==='birke',willow=kind==='weide',pine=kind==='foehre'
   const laerche=kind==='laerche',oak=kind==='eiche',beech=kind==='buche'
   const tall=kind==='esche'||birch||slim||kind==='birne'
   const open=pine||kind==='esche'||birch||oak||old
   const w=Math.max(.061,Math.min(.423,h*(tall?.011:old?.022:oak?.02:.015)*(.77+.41*age+.19*fork)))
   const pos=(a,f,d)=>[x+r*d*Math.cos(a),y+h*f,z+r*aspect*d*Math.sin(a)]
   const clearance=edge?height(x-edge.nx*edge.d,z-edge.nz*edge.d)+2.55:0
   function trim(p){
     if(!edge)return p
     edge.prune(p,Math.max(0,p[1]-clearance)*1.3)
     // An Kurven und steilen Böschungen kann ein tiefer Trieb trotz
     // korrektem Lot auf die nächste Kante den Weg berühren. Nur dort
     // bis in den freien Kreis um den Standort zurückschneiden.
     if(tree.cover&&p[1]<clearance+4){
       const dx=p[0]-x,dz=p[2]-z,d2=dx*dx+dz*dz
       if(d2>=edge.d*edge.d&&p[1]<height(p[0],p[2])+2.55){
         const type=tree.cover(p[0],p[2])
         if(type==='path'||type==='walk'){
           const scale=Math.max(.5*edge.d,edge.d-.083)/Math.sqrt(d2)
           p[0]=x+scale*dx;p[2]=z+scale*dz
         }
       }
     }
     return p
   }
   // Abstandsreserve unter der Krone. Auch die Aussenseite eines
   // schrägen Astes bleibt neben dem Gehweg und den Trottoirkanten.
   // Zwei zusammenhängende Aststücke teilen sich den Querschnitt an
   // der Gabel. Das hält die Rinde auch in der Nahansicht geschlossen.
   function limb(a,b,w1,w2,n,c=bark,joint=null){
     const dx=b[0]-a[0],dy=b[1]-a[1],dz=b[2]-a[2]
     const L=Math.hypot(dx,dy,dz)
     if(L<.002)return
     const k=1/Math.max(.000001,L*(L+dy)),ring=[]
     let p,q,first
     for(let j=0;j<n;j++){
       const u=phase+tau*j/n,U=Math.cos(u),V=Math.sin(u)
       const s=U*dx+V*dz
       const X=U-s*dx*k,Y=-s/L,Z=V-s*dz*k
       const A=joint?joint[j]:trim([a[0]+X*w1,a[1]+Y*w1,a[2]+Z*w1])
       const B=trim([b[0]+X*w2,b[1]+Y*w2,b[2]+Z*w2])
       if(j){tri(p,q,A,c,19);tri(A,q,B,c,19)}else first=A
       ring.push(B)
       p=A;q=B
     }
     tri(p,q,first,c,19);tri(first,q,ring[0],c,19)
     return ring
   }
   // Ein sehr dünner, zum Ende auslaufender Zweig. Der Ansatz steckt
   // im tragenden Ast. Die Spitze reicht in das zugehörige Blattbüschel.
   function zweig(v,e,a,R){
     const u=R*Math.cos(a),s=R*Math.sin(a)
     const P=trim([v[0]-u,v[1]-.51*R,v[2]-s])
     const Q=trim([v[0]+u,v[1]-.51*R,v[2]+s])
     const S=trim([v[0],v[1]+R,v[2]])
     tri(P,Q,e,bark,19);tri(Q,S,e,bark,19);tri(S,P,e,bark,19)
     tri(Q,P,S,bark,19)
   }
   // Geschlossene Blattkörper mit zwei versetzten Umringen, oder ein
   // spitzer Nadelquirl mit gesenktem Saum. Der oberste Trieb behält
   // in jeder Detailstufe dieselbe Höhe und die gemessene Lage.
   function krone(a,offset,lo,hi,width,t,n,profil=0,leader=false){
     const [X,,Z]=pos(a,0,offset),R=r*width
     const cone=profil===1,klein=profil===2
     const hang=willow||birch,seite=Math.sin(a*3+phase)
     const oben=cone?.06:hang?-.17:.27+.16*seite
     const top=leader?[x,y+h,z]:trim([X+oben*R*Math.cos(a),y+h*hi,Z+oben*R*Math.sin(a)*aspect])
     const fuss=hang?.29:klein?-.27:-.11
     const foot=trim([X+R*fuss*Math.cos(a),y+h*lo,Z+R*fuss*Math.sin(a)*aspect])
     const bottom=colour(t,.762),bright=colour(t,1.112)
     const shoulderR=leader?.563+.117*shoulder:willow?.89:open?.78:.837
     const lower=cone?.149:klein?.42+.132*seite:willow?.55:.276
     const upper=willow?.816:pine?.734:slim?.68:.761
     const twist=tau*.258/n,ct=Math.cos(twist),st=Math.sin(twist)
     let p,q
     for(let j=0;j<=n;j++){
       const i=j%n,u=a+i*tau/n
       const b=phase*1.413+i*3.835+a*1.869
       const scale=R*(.943+(cone?.246:.21)*Math.cos(b))*(cone&&i%2&&n>6?.825:1)
       const dx=scale*Math.cos(u),dz=scale*Math.sin(u)
       const v=(cone?.107:.141)*Math.sin(.56*a+i*2.61+phase)
       const A=trim([X+dx,y+h*(lo+(hi-lo)*(lower+v)),Z+dz*aspect])
       const k=shoulderR*(.994-.17*Math.cos(b+1.46))
       const B=cone||klein?A:trim([X+(dx*ct-dz*st)*k,
          y+h*(lo+(hi-lo)*(upper-v*.71)),Z+(dx*st+dz*ct)*aspect*k])
       if(j){
         tri(A,foot,p,bottom)
         if(B!==A){tri(p,q,A,t);tri(A,q,B,t)}
         tri(q,top,B,near&&Math.sin(b*1.35)<-.22?t:bright)
       }
       p=A;q=B
     }
   }
   const root=[x,y-.49,z]
   if(edge&&edge.d<w+.11){
     root[0]+=(w+.11-edge.d)*edge.nx
     root[2]+=(w+.11-edge.d)*edge.nz
     root[1]=height(root[0],root[2])-.49
   }
   const split=Math.max(.12,base*(fir?.86:willow?1.04:open?.69:.83))
   const trunk=pos(phase,split,sway*(old?.56:.27))
   const head=pos(phase+1.52,.68,sway*.4)
   if(far){
     limb(root,head,w,w*.51,3)
     if(fir){
       krone(phase,0,base,.818,.99,colour(tint,.89),4,1)
       krone(phase+1,0,base+(1-base)*.456,1,.606,tint,4,1,true)
     }else krone(phase,sway*.41,base,1,slim?.872:.981,tint,slim||fork<.55?4:5,0,true)
     continue
   }
   const joint=limb(root,trunk,w*1.195,w*.81,near?6:4)
   limb(trunk,head,w*.81,w*.36,near?6:4,bark,joint)
   if(near&&!forest&&age>.28&&w>.086&&!edge){
     for(let j=0;j<3;j++){
       const a=phase+j*2.20,L=w*(1.36+.85*fork)
       const X=x+Math.cos(a)*L,Z=z+Math.sin(a)*L
       limb([X,height(X,Z)-.086,Z],[x,y+.5*w+.131,z],w*.333,w*.71,4,colour(bark,.82))
     }
   }
   if(fir){
     const n=near?count:3,low=base
     for(let i=0;i<n;i++){
       const f=i/n,a=phase+2.4*i
       const hi=i===n-1?1:Math.min(.985,low+(1-low)*(f+(laerche?1.73:2.08)/n))
       const R=1-(kind==='tanne'?.776:.861)*f
       const t=colour(tint,.805+.315*f+.053*Math.sin(i+a))
       const lo=low+(.887-low)*f
       krone(a,sway*(1-f)*.37,lo,hi,R*(near&&i<n-1?.716:1),t,near?7:5,1,i===n-1)
       // Die unteren Nadeläste senken sich unter ihrem Gewicht.
       // Jeder Ast läuft vom Stamm durch einen gefalteten Nadelfächer.
       // Der nächste Kranz ist versetzt, so bleibt die Spitze schmal.
       if(near&&i<n-1){
         const nA=forest?3:4
         for(let j=0;j<nA;j++){
           const phi=a+tau*(j+.23*trieb())/nA
           const d=R*(.86+.34*trieb()),breit=laerche?.334:.428
           const alt=lo+(hi-lo)*(.39+.21*trieb())
           const tief=Math.max(.049,lo-R*(.012+.058*trieb()))
           const spitze=trim(pos(phi,tief,d))
           const kern=trim(pos(phi,alt,.131*d))
           const links=trim(pos(phi+breit,lo+.018*trieb(),.688*d))
           const rechts=trim(pos(phi-breit,lo+.034*trieb(),.681*d))
           const grat=trim(pos(phi,lo+.35*(alt-lo),d*.718))
           const unten=trim(pos(phi,tief-.014,d*.574))
           const T=colour(t,.96+.196*trieb()),B=colour(t,.715+.127*trieb())
           tri(kern,links,grat,t);tri(kern,grat,rechts,T)
           tri(links,spitze,grat,T);tri(spitze,rechts,grat,t)
           tri(kern,unten,links,B);tri(kern,rechts,unten,B)
           tri(spitze,links,unten,B);tri(rechts,spitze,unten,B)
           zweig(pos(phase,alt-.013,.26*sway),unten,phi+1.571,w*(.18+.13*R))
         }
       }
     }
     continue
   }
   // Eine hoch angesetzte Schirmkrone, ein schlanker Leittrieb oder
   // ein breit gegabelter Obstbaum haben verschiedene Astansätze.
   const core=pine?.528:open?.493:slim?.761:beech?.782:.682
   const start=base+(1-base)*(open?.248:.091)
   krone(phase,sway*.49,start,1,core,tint,near?7:5,0,true)
   const n=near?count:3
   for(let j=0;j<n;j++){
     const a=phase+2.39996*j+.36*rand(),p=rand(),q=rand()
     const side=1+sway*Math.cos(a-phase)
     const d=(slim?.287:pine||oak?.65:.53)*side*(.82+.41*q)
     const mid=base+(1-base)*(.327+.41*p)
     const half=.5*span*(1-base)*(.69+.26*q)
     const lo=willow?.068+.239*p:Math.max(base*.71,mid-half)
     const hi=willow?.753+.151*q:Math.min(.978,mid+half)
     const W=(.371+rand()*.136)*(slim?.88:pine?1.07:1)
     const t=colour(tint,.796+.29*p+.107*rand())
     krone(a,d,lo,hi,near?W:W*1.17,t,near&&j%2?5:4)
     if(!near)continue
     const end=pos(a,(lo+hi)*.5,d)
     const elbow=pos(a-.17+.26*twigs(),split+(mid-split)*(old||oak?.337:.54),d*.51)
     const from=trunk.map((v,i)=>v+(head[i]-v)*p*.41)
     if(forest&&!oak)limb(from,end,w*.45,w*.135,3)
     else{
       const bend=limb(from,elbow,w*.56,w*.342,3)
       limb(elbow,end,w*.342,w*.106,3,bark,bend)
     }
     const satellite=willow?3:forest?1:2
     for(let k=0;k<satellite;k++){
       const b=a+(k-.5)*(.34+.19*trieb()),u=twigs()
       const low=willow?.051+u*.212:lo+(hi-lo)*(.022+.32*u)
       const high=willow?hi-.061:low+(hi-low)*(.54+twigs()*.415)
       const width=W*(willow?.284:.33+twigs()*.23)
       const C=kind==='bluete'&&q>.53?0xf6ddd1:colour(t,.92+u*.244)
       const auslage=d+W*(willow?.69:.52+.35*trieb())
       krone(b,auslage,low,high,width,C,4,willow&&k===0?0:2)
       if(!k){
         const ast=forest&&!oak?from.map((v,i)=>v+(end[i]-v)*.55):elbow
         const spitze=trim(pos(b,low+(high-low)*(willow?.87:.44),auslage))
         zweig(ast,spitze,b+1.571,w*(.16+.18*trieb()))
       }
     }
   }
 }
 const g=new THREE.BufferGeometry()
 g.setAttribute('position',new THREE.Float32BufferAttribute(xyz,3))
 g.setAttribute('biegsam',new THREE.BufferAttribute(new Uint8Array(biegen),1,true))
 g.setAttribute('laub',new THREE.BufferAttribute(new Uint8Array(col),4,true))
 g.computeVertexNormals()
 return g
}

export function drawTrees({THREE,root,material,height,ways,ground,trees,footEdge,kontakt}){
 const groups=baumbestand(ways,ground,trees,footEdge),ink=material(0xffffff,48)
 kontakt?.staemme(groups,size)
 let lastX=Infinity,lastZ=Infinity
 function setzen(g,lod){
   g.changed=false
   if(g.mesh){
     root.remove(g.mesh)
     g.mesh.geometry.dispose()
     g.mesh=null
   }
   const items=g.sicht??g.items
   if(lod&&items.length){
     g.mesh=new THREE.Mesh(treeGeometry(THREE,items,height,lod),ink)
     g.mesh.name='Bäume '+g.ox+'/'+g.oz
     g.mesh.layers.enable(2)
     root.add(g.mesh)
   }
   g.lod=lod
 }
 function updateTrees(x,z,luft){
   if(!luft&&Math.abs(x-lastX)+Math.abs(z-lastZ)<12)return
   lastX=luft?Infinity:x;lastZ=z
   for(const g of groups){
     const d=Math.hypot(Math.max(0,g.ox-x,x-g.ox-size),Math.max(0,g.oz-z,z-g.oz-size))
     // Kronen behalten, während der Sensor weiterzieht. Die feinsten
     // Zweige sind nur vom Boden aus sichtbar.
     const lod=luft&&!luft.boden?
       d>1140?0:(d<175&&luft.stufe)||d<luft.vorlauf?2:d<380&&g.lod>=2?g.lod:1:
       d>(g.lod?1060:1000)?0:d<(g.lod===3?86:65)?3:d>=(g.lod>=2?253:224)?1:2
     if(g.lod===lod&&!g.changed)continue
     if(luft&&lod)luft.merken(d+(g.lod?48:0),()=>setzen(g,lod))
     else setzen(g,lod)
   }
 }
 // Nur auf Anforderung der Mission. Keine Datenänderung am Bestand.
 // Ausserhalb der Sichtstrahlen bleiben die vorhandenen Kacheln im GPU-Puffer.
 updateTrees.baumsicht=(eye,points=[])=>{
   const rays=points.map(p=>{
     const dx=p.x-eye.x,dy=p.y-eye.y,dz=p.z-eye.z
     return {dx,dy,dz,k:1/Math.max(1,dx*dx+dz*dz)}
   })
   const x=points.map(p=>p.x),z=points.map(p=>p.z)
   const l=Math.min(...x,eye?.x??Infinity)-20,r=Math.max(...x,eye?.x??-Infinity)+20
   const n=Math.min(...z,eye?.z??Infinity)-20,s=Math.max(...z,eye?.z??-Infinity)+20
   function frei(tree){
     const dx=tree.x-eye.x,dz=tree.z-eye.z
     const radius=1.5*tree.r+5.5
     let base
     for(const v of rays){
       const f=clip((dx*v.dx+dz*v.dz)*v.k)
       if((dx-f*v.dx)**2+(dz-f*v.dz)**2>radius*radius)continue
       base??=height(tree.x,tree.z)
       const y=eye.y+f*v.dy
       if(base<y+3&&base+tree.h>y-3)return false
     }
     return true
   }
   for(const g of groups){
     let next
     if(g.ox<r&&g.ox+size>l&&g.oz<s&&g.oz+size>n){
       const list=g.items.filter(frei)
       if(list.length<g.items.length)next=list
     }
     if(next===g.sicht||next&&g.sicht&&next.length===g.sicht.length&&next.every((v,i)=>v===g.sicht[i]))continue
     g.sicht=next
     g.changed=true
     lastX=Infinity
   }
 }
 return updateTrees
}
