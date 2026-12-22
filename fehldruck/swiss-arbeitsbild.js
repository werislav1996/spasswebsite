// An den tatsächlichen Wandstücken und Arbeitstischen, nie über Türen und Glas.
// Lokale Achsen sind Querabstand, Höhe über Fussboden und Wandabstand.
import {steel,slate,black,charcoal,paper,white,red,ox} from './world-ink.js'
const P=Math.PI,R=P/2,creme=0xe3d5b8,gelb=0xefaf40,blau=0x245274,gruen=0x326864,
 holz=0xa36f46,rost=0x9e4931,chrom=0x98a8aa
function wand(k,m,r,aufgabe,anzahl=2){
 if(!r)return
 const stellen=[]
 for(const b of m.solids){
  if(b.kind!=='swall'||b.h<2.4||b.y-b.h*.5>r.y+.2||b.y+b.h*.5<r.y+2.38)continue
  const quer=b.w>b.d
  if(Math.abs(Math.abs(quer?b.z-r.z:b.x-r.x)-(quer?r.d:r.w)*.5)>.15)continue
  const mitte=quer?r.x:r.z,weite=(quer?r.w:r.d)*.5,achse=quer?b.x:b.z,rand=Math.max(b.w,b.d)*.5
  const min=Math.max(achse-rand,mitte-weite),max=Math.min(achse+rand,mitte+weite)
  if(max-min<2.5)continue
  const a=quer?b.z>r.z?P:0:b.x>r.x?-R:R
  stellen.push({a,x:quer?(min+max)/2:b.x,z:quer?b.z:(min+max)/2,L:max-min})
 }
 const seiten=new Set()
 for(const {x,z,a,L} of stellen.sort((a,b)=>b.L-a.L)){
  if(seiten.has(a))continue
  const sa=Math.sin(a),ca=Math.cos(a)
  const pos=(u,h,t)=>[x+u*ca+sa*(.088+t),h+r.y,z-u*sa+ca*(.088+t)]
  const B=(u,h,t,w,H,d,c,stil=0,neigung=0)=>k.box(...pos(u,h,t),w,H,d,c,stil,0,a,neigung)
  const W=(u,h,v,y,t,q,c)=>k.wire(...pos(u,h,t),...pos(v,y,t),q,c)
  const K=(u,h,t,rad,c)=>k.halo(...pos(u,h,t),rad,rad,.055,c,6,0,a)
  const S=(text,h,w,c)=>k.sign(text,...pos(0,h,.18),w,.32,a,paper,c)
  aufgabe({B,W,K,S,L:Math.min(L-.45,9),i:seiten.size})
  seiten.add(a)
  if(seiten.size>=anzahl)break
 }
}
function wartung({B,W,K,L,i}){
 const l=Math.min(L,4.4)
 B(0,1.55,.03,l,1.7,.057,i?0x40595e:0x374348,6)
 for(let j=0;j<2;j++)B(0,.82+1.49*j,.089,l,.066,.075,chrom)
 for(let j=0;j<7;j++){
  const x=(j-3)*l/8,h=1.22+j*.073
  K(x,2.06,.095,.146,chrom)
  W(x,2,x,h,.098,.041,chrom)
  B(x,h,.115,.094,.23,.078,j%2?rost:gelb)
 }
 B(0,2.43,.12,l,.064,.26,slate,6)
 B(0,2.372,.15,l-.14,.056,.16,0xffe4ab,12)
}
function wasser({B,W,K,L,i}){
 const l=Math.min(5.8,L)
 B(0,1.4,.046,l,2.28,.079,0x475556,6)
 for(let j=0;j<3;j++){
  const x=(j-1)*l*.32
  B(x,1.39,.118,.156,2.17,.127,j===0?rost:gruen,6)
  for(const y of [.42,1.81,2.22])B(x,y,.126,.24,.081,.172,chrom)
  K(x,1.23,.24,.43,j===i?gelb:red)
  for(let n=0;n<3;n++)W(x,1.23,x+.18*Math.cos(n*2.1),1.23+.18*Math.sin(n*2.1),.24,.036,steel)
  B(x,2.02,.19,.23,.222,.071,paper)
  W(x,1.94,x+.057*(j-1),2.08,.24,.019,black)
 }
}
function luftfracht(k,m){
 const {box:B,sign:S,wire:W}=k,N=m.nodes
 for(const [ort,code] of [['Ankunftshalle','ANKUNFT   /   04'],['Sortierband','GEPÄCK   B 14'],['Schalter','CHECK-IN    /    B'],['Abflughalle','GATES    B 14 – B 20']]){
  const r=N[ort]
  wand(k,m,r,({B,S,L,i})=>{
   const w=Math.min(6,L)
   B(0,1.61,.025,w,1.84,.066,blau,6)
   B(0,1.94,.07,w,.04,.048,gelb,12)
   S(i?'KLOTEN     |     ZRH':code,2.24,w*.87,blau)
   for(let j=0;j<4;j++){
    const n=(j-1.5)*w*.22
    B(n,1.39,.112,w*.194,.71,.076,0x172631)
    B(n,1.58,.163,w*.144,.065,.015,j===2?red:gelb,12)
    for(const h of [1.2,1.29,1.38])B(n,h,.163,w*.106,.029,.013,0xc4e3dc)
   }
  })
 }
 for(const [x,z] of [[-126,-61],[-101,-61],[-149,54]]){
  const a=z<0?6:0
  for(const i of [-1,1]){
   W(x,a+3.65,z+i*1.84,x,a+(a?9.76:6.88),z+i*1.84,.054,steel)
   S(a?(i<0?'B   14    /    ↑':'CHECK-IN    /    ↑'):'BAGGAGE    /    04',x+i*.108,a+3.5,z,4.11,.59,i*R,white,blau)
  }
  B(x,a+3.5,z,.19,.81,4.38,charcoal)
 }
 const h=N.Frachthangar
 for(const j of [-1,1]){
  const z=h.z+j*12
  for(const x of [h.x-14,h.x-8,h.x+5,h.x+13]){
   W(x,11.7,z,x,6.8,z,.074,black)
   B(x,6.8,z,1.07,.81,.77,charcoal,6)
   B(x,6.45,z,.97,.21,.76,0xffd393,12)
   k.flat(x,.048,z,6.74,7.06,0xeebe86,13)
  }
 }
 for(const naam of ['Motorenprüfung','Fahrzeughalle'])wand(k,m,N[naam],wartung)
}
function garage(k,m){
 const r=m.nodes.Servicehalle
 for(const j of [-1,1]){
  const z=r.z+j*9
  k.box(r.x,5.33,z,43,.32,.47,0xbe8230,6)
  for(let a=0;a<4;a++){
   const x=r.x-14.4+9.6*a
   k.box(x,6.57,z,.29,2.82,.24,slate)
   k.box(x,4.77,z,.9,.88,.88,slate,6)
   k.box(x,4.32,z,.87,.085,.76,0xffd284,12)
   k.flat(x,.044,z,6.1,8.6,0xffce7c,13)
   for(const s of [-1,1])k.box(x+2.23*s,.029,z,.116,.025,6.3,gelb)
   k.wire(x+.68,5.12,z,x+1,2.62,z,.06,black)
   k.halo(x+1,2.68,z,.42,.42,.073,rost)
  }
 }
 for(const r of [m.nodes.Servicehalle,m.nodes.Reifendienst,m.nodes.Ersatzteillager])wand(k,m,r,wartung,3)
 for(const r of m.props.filter(b=>b.type==='treibstoff')){
  for(const j of [-1,1]){
   const x=r.x+j*r.w*.44
   k.wire(x,r.y+.33,r.z,x+.084*j,r.y-.6,r.z,.051,black)
   k.halo(x,r.y-.53,r.z,.39,.45,.09,black)
   k.box(x,r.y+.33,r.z,.181,.253,.32,gruen,6)
  }
 }
}
function werft(k,m){
 const N=m.nodes
 // Das Tuch liegt mit lösbaren Ösen um den Saum an der Werkstattwand.
 for(const r of [N.Segelmacherei,N.Tauwerk])wand(k,m,r,({B,K,W,L,i})=>{
  const w=Math.min(L,5.1)
  if(i){
   B(0,2.23,.089,w,.14,.15,holz,19)
   for(let j=-2;j<=2;j++){
    const x=j*w*.187
    W(x,2.25,x,1.68,.156,.046,steel)
    for(let u=0;u<3;u++)K(x,1.39,.128+u*.025,.58+u*.083,j%2?creme:rost)
   }
   return
  }
  for(let j=0;j<18;j++){
   const x=w*(j/18-.46),h=2.68-j*.118
   B(x,1.01+h*.5,.069,w/18+.004,h,.044,j%6===0?0xc1aa82:j>12?0xb7482c:creme,19)
   if(j%3===0)K(x,1.094,.097,.061,steel)
  }
  W(-w*.49,3.74,w*.51,1.57,.11,.043,holz)
  W(-w*.49,1,w*.51,1,.11,.066,holz)
 },3)
 const a=N.Transporthof
 for(const j of [-1,1]){
  const x=a.x+j*19.6
  for(let i=0;i<4;i++){
   k.box(x,.023,a.z-9+i*6.1,9,.017,.14,gelb)
   k.box(x,.023,a.z-9+i*6.1,.142,.017,5.96,gelb)
  }
 }
 for(const obj of m.props.filter(b=>b.type==='tischreihe'&&b.room==='Segelmacherei')){
  const y=obj.y+obj.h*.5
  k.box(obj.x,y+.016,obj.z,obj.w*.79,.029,obj.d*.81,creme,19)
  for(let j=0;j<4;j++)k.box(obj.x+obj.w*.24,y+.053+j*.045,obj.z,.18,.046,.21,rost,6)
 }
}
function pass(k,m){
 const {box:B,wire:W}=k
 for(const id of ['Alte Strasse','Materiallager','Streckenposten','Strassengalerie','Felsgang']){
  const r=m.nodes[id]
  if(!r?.w)continue
  wand(k,m,r,({B,W,K,L,i})=>{
   const w=Math.min(L,4.32)
   if(!i){
    B(0,1.57,.041,w,1.61,.074,0x5c5140,19)
    B(0,1.57,.094,w-.12,1.48,.022,0xb2b29a,17)
    for(let j=-4;j<5;j++){
     const x=w*j*.095
     W(x,1.5+.37*Math.sin(j*.64),x+w*.095,1.5+.37*Math.sin((j+1)*.64),.127,.064,ox)
     if(j%2===0)K(x,1.5+.37*Math.sin(j*.64),.14,.126,black)
     B(x,1.58,.117,.012,1.42,.013,0x808276)
    }
    return
   }
   for(let j=0;j<3;j++){
    const y=.5+.84*j
    B(0,y,.072,w,.16,.131,0x525c59,6)
    for(const s of [-1,1])B((w*.5-.15)*s,y,.15,.22,.218,.09,gelb,11)
   }
   for(let j=-1;j<=1;j++)K(j*w*.3,1.75,.17,.63,rost)
  })
 }
 const w=m.ways.filter(q=>q.kind==='walk'&&(q.a.name==='Stollen'||q.b.name==='Stollen'))
 for(const {a,b,w:breite} of w){
  const dx=b.x-a.x,dz=b.z-a.z,d=Math.hypot(dx,dz),rot=Math.atan2(dx,dz)
  for(let j=4;j<d-3;j+=6.5){
   const x=a.x+dx*j/d,y=a.y+(b.y-a.y)*j/d,z=a.z+dz*j/d
   for(const s of [-1,1]){
    const x1=x+s*dz/d*breite*.5,z1=z-s*dx/d*breite*.5
    B(x1,y+2.18,z1,.23,4.39,.33,0x615e57,6,0,rot)
    W(x1,y+2.66,z1,x+(x1-x)*.4,y+4.25,z+(z1-z)*.4,.18,slate,'beam')
   }
   B(x,y+4.21,z,breite+.22,.28,.34,0x514d44,6,0,rot)
   B(x,y+4.39,z,breite+.46,.19,6.5,0x67635b,17,0,rot)
   B(x,y+3.99,z,1.18,.098,.24,0xffebac,12,0,rot)
  }
 }
}
function anlage(k,m){
 const N=m.nodes
 for(const r of [N.Wasserwerk,N.Pumpenraum,N.Werkstatt,N.Filterkammer,N.Rückkühler,N.Druckschleuse,N.Schaltgang])wand(k,m,r,wasser)
 for(const r of [N.Kantine,N.Spülküche,N.Schichtausgabe])wand(k,m,r,({B,L,i,S})=>{
  const w=Math.min(L,5.29)
  if(i===0){
   B(0,1.68,.039,w,1.43,.075,0x254135)
   for(const j of [-1,1]){
    B(w*.49*j,1.68,.097,.091,1.54,.05,holz,19)
    B(0,1.68+j*.71,.097,w,.097,.05,holz,19)
   }
   S(r===N.Spülküche?'RÜCKGABE  /  GESCHIRR':'RÖSTI    +    SUPPE     11.50',1.94,w*.81,0x254135)
   for(let j=0;j<3;j++)B((j-1)*.16,1.58-j*.17,.121,w*(.45-j*.067),.041,.012,creme)
  }else{
   for(let j=0;j<3;j++){
    const y=.81+j*.59
    B(0,y,.136,w,.072,.29,steel,6)
    for(let a=0;a<9;a++)B((a-4)*w*.101,y+.17,.141,w*.083,.25,.22,a%5===0?rost:paper,6)
   }
  }
 },3)
 // Pro Schicht liegen wirklich Schalen und Tabletts auf den Tischreihen.
 for(const b of m.props.filter(p=>p.type==='tischreihe'&&p.room==='Kantine')){
  for(const j of [-1,1]){
   const x=b.x+j*b.w*.29,z=b.z,y=b.y+b.h/2
   k.box(x,y+.033,z,.61,.035,.41,0x344547)
   k.cyl(x-.07,y+.072,z,.32,.069,.32,creme)
   k.cyl(x+.181,y+.11,z,.094,.156,.1,rost)
  }
 }
 wand(k,m,N.Regie,({B,L})=>{
  const w=Math.min(6.7,L)
  B(0,1.95,.062,w,1.68,.092,0x152325)
  for(let j=-1;j<=1;j++){
   const x=j*w*.32
   B(x,1.93,.13,w*.297,1.11,.092,0x253c48,6)
   for(let i=0;i<6;i++)B(x+(i-2.5)*w*.043,1.98,.19,w*.043,.84,.013,[paper,gelb,gruen,0x375d34,ox,blau][i],12)
   B(x,1.28,.161,.16,.068,.04,j?red:gelb,12)
  }
 })
}
function winter(k,m){
 const N=m.nodes
 for(const r of [N.Skikeller,N.Bergrettung,N.Gasthaus,N.Bergstation,N.Empfang,N.Hotelbar]){
  if(!r?.w)continue
  const rettung=r===N.Bergrettung
  wand(k,m,r,({B,W,K,L,i})=>{
   const w=Math.min(L,5.7)
   if(rettung&&!i){
    B(0,1.68,.043,1.47,1.48,.066,ox,6)
    B(0,1.68,.092,.31,1.07,.024,paper,12)
    B(0,1.68,.092,1.07,.31,.024,paper,12)
    for(const x of [-1,1])K(x*w*.342,1.63,.165,.63,gelb)
   }else if(r===N.Skikeller||r===N.Bergstation||rettung){
    for(const h of [.27,1.66])B(0,h,.109,w,.17,.18,holz,19)
    for(let j=-2;j<=2;j++)for(const t of [-1,1]){
     const x=j*w*.18+t*.081,h=2.01+.17*Math.cos(j*4)
     B(x,h/2+.17,.224,.139,h,.087,[rost,gelb,blau,gruen,red][j+2],6,.06)
     B(x,.94,.296,.13,.27,.093,black,6)
     B(x-.064,h+.15,.245,.14,.083,.084,white)
    }
   }else{
    for(let j=-4;j<=4;j++)B(j*w/9,1.47,.047,w/9-.018,2.85,.068,j%2?0xa16e49:0x8f5b3b,19)
    B(0,1.76,.106,w*.72,1.53,.074,holz,19)
    B(0,1.76,.157,w*.69,1.41,.043,0x769eae,6)
    for(let j=0;j<14;j++){
     const x=(j-6.5)*w*.048,h=.51+.37*Math.sin(j*1.115)+.29*Math.sin(j*.57)
     B(x,1.23+h*.5,.186,w*.048,h+.22,.017,0x4d6670)
     B(x,1.316+h,.2,w*.048,.097,.016,paper)
    }
    W(-w*.35,1.12,w*.35,1.12,.206,.082,holz)
   }
  },3)
  const y=r.y+r.h-.15
  for(let j=1.4;j<r.w-.68;j+=3.5)k.box(r.x-r.w/2+j,y,r.z,.24,.27,r.d-.18,0x6b4330,19)
 }
 for(const [r,vor] of [[N.Talperron,1],[N.Bergperron,-1]]){
  const x=r.x-3.7*vor
  k.box(x,r.y+5.54,r.z,7.87,.46,10.85,0x354555,6)
  k.box(x,r.y+5.88,r.z,7.93,.27,10.92,0xe6ecf2,21)
  for(const j of [-1,1]){
   k.box(x,r.y+2.7,r.z+4.96*j,.44,5.4,.43,0x814334,6)
   k.box(x,r.y+5.17,r.z+3.56*j,4.5,.116,.23,0xffedc8,12)
  }
 }
}
export function arbeitsbild(k,m){
 const bau={2:luftfracht,3:garage,6:werft,7:pass,8:anlage,9:winter}
 bau[m.n]?.(k,m)
}
