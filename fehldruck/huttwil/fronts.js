import {hotelFloor} from './sidewalks.js'
// Die Eckpunkte liegen auf den Wänden der jeweiligen EGID. Entlang der
// Kante wächst u nach rechts, v steht senkrecht vor der Wand. y ist absolut.
// Fenster, Läden und die Tiefe der Laibungen sind nach Ortsbildern modelliert.
const limestone=0xc7bba2, sand=0xc1b099, brass=0xc69b55, granite=0x8c897e
const dark=0x242328, fir=0x26483e, blue=0x2f5262, ox=0x88342c, paper=0xfff3db
const pi=Math.PI

// EGID, Wandanfang und -ende, Traufhöhe, Achsen, Fassade, Läden, Fronttyp.
// Bei Eckbauten erhalten beide Strassenseiten eine eigene Aufteilung.
const rows=[
 [9017433,154.29,-163.32,133.49,-170.92,17.44,14,0xcebfa3,0,'saal'],
 [9017433,133.49,-170.92,128.19,-156.41,17.44,10,0xcebfa3,0,'stadthaus'],
 [1441598,129.77,-187.64,154.46,-178.79,16.29,13,0xeee7d9,0,'gemeinde'],
 [1441598,133.38,-203.21,128.52,-189.63,16.29,6,0xeee7d9,0,'giebel'],
 [1441599,154.46,-178.79,176.21,-170.99,16.28,9,0xe3bd82,0x824238,'hotel'],
 [9017436,176.21,-170.99,184.25,-168.06,16.28,3,0xe8dfc5,fir,'gaststube'],
 [502116807,186.66,-174.69,195.26,-171.61,16.29,3,0xe4dbc4,fir,'wohnen'],
 [9017434,162.72,-160.27,154.29,-163.32,17.29,4,0xd6c3a4,0,'laden'],
 [1441602,170.59,-157.42,162.72,-160.27,17.96,4,0xe5d9ba,0,'laden'],
 [1441544,178.89,-154.39,170.59,-157.42,15.67,3,0xe8d3ad,fir,'laden'],
 [1441545,188.88,-150.81,178.89,-154.39,15.67,4,0xeae1d6,ox,'laden'],
 [1441545,183.66,-136.34,188.88,-150.81,15.67,6,0xeae1d6,ox,'apotheke'],
 [1441550,221.80,-138.84,216.56,-124.48,16.12,5,0xe7ddcb,blue,'laden'],
 [1441550,230.41,-135.80,221.80,-138.84,16.12,3,0xe7ddcb,blue,'laden'],
 [1441548,242.99,-131.14,230.49,-135.71,19.78,5,0xded0b9,0x884841,'laden'],
 [1441554,263.51,-123.64,242.99,-131.14,17.83,8,0xdcd2bb,fir,'laden'],
 [1441600,232.45,-167.67,226.96,-152.52,16.29,6,0xf1dfbc,fir,'wohnen'],
 [1441600,226.96,-152.52,235.11,-149.54,16.29,3,0xf1dfbc,fir,'optik'],
 [1441601,235.11,-149.54,245.15,-145.85,16.29,4,0xe9d0ae,0xb56040,'laden'],
 [1441603,245.15,-145.85,254.67,-142.36,16.29,3,0xeddec6,fir,'laden'],
 [1441546,178.73,-122.72,170.59,-125.67,15.92,3,0xced0b8,0x334b42,'laden'],
 [9017315,188.24,-119.21,178.73,-122.72,15.92,4,0xeacb99,0x764436,'bäckerei'],
 [1441549,193.15,-117.4,188.24,-119.21,15.92,2,0xd4d7cd,0x545c56,'blumen'],
 [1441547,203.82,-113.59,193.15,-117.4,15.92,4,0xe1bd85,fir,'laden'],
 [1441556,110.92,-194.52,119.38,-191.49,11.23,3,0xead4b7,0x6e3e38,'klein']
]
const table=new Map()
for(const [id,x,z,X,Z,top,n,tint,shutter,type] of rows){
 const len=Math.hypot(X-x,Z-z),dx=(X-x)/len,dz=(Z-z)/len
 if(!table.has(id))table.set(id,[])
 table.get(id).push({id,x,z,dx,dz,len,top,n,tint,shutter,type})
}
export function fronts(id){return table.get(id)}
export function dressed(rows,f){
 return rows?.some(s=>{
   const x=f.midX-s.x,z=f.midZ-s.z,u=x*s.dx+z*s.dz
   return u>-.05&&u<s.len+.05&&Math.abs(x*s.dz-z*s.dx)<.32&&f.dx*s.dx+f.dz*s.dz>.99
 })
}

function plane(model,f){
 const {kit:k,height,ground}=model
 const {x,z,dx,dz,len}=f,a=Math.atan2(-dz,dx)
 const p=(u,y,v)=>[x+dx*u-dz*v,y,z+dz*u+dx*v]
 const at=(u,v=.18)=>height(x+dx*u-dz*v,z+dz*u+dx*v)
 const box=(u,y,v,w,h,d,c,m=0,rx=0)=>k.box(...p(u,y,v),w,h,d,c,m,rx,a)
 const poster=(stamp,u,y,v,w,h)=>k.poster(stamp,...p(u,y,v),w,h,a)
 const block=(u,w,v)=>{
   if(!ground)return
   ground.block([[u-w/2,0],[u+w/2,0],[u+w/2,v],[u-w/2,v]].flatMap(([t,r])=>{
     const [X,,Z]=p(t,0,r)
     return [X,Z]
   }))
 }
 // Ein tiefer Sockel statt schwebender Kisten an geneigten Vorplätzen.
 const slab=(u,w,lip,depth,c,mode=0,back=0)=>{
   const low=Math.min(at(u-w/2,depth),at(u+w/2,depth),at(u,depth),lip)-.3
   box(u,(low+lip)*.5,(back+depth)/2,w,lip-low,depth-back,c,mode)
 }
 const label=(str,u,y,v,w,h,col=dark)=>{
   const stamp=k.stamp('Schrift '+str+col,w/h,(g,W,H,css)=>{
     g.fillStyle=css(col);g.textBaseline='middle';g.textAlign='center'
     g.font='bold '+Math.round(H*.91)+'px Georgia, serif'
     g.translate(W/2,H*.54);g.scale(.94*W/g.measureText(str).width,1)
     g.fillText(str,0,0)
   },95)
   poster(stamp,u,y,v,w,h)
 }
 return {...f,k,a,p,at,box,poster,block,slab,label,len}
}

export function blooms(k,purple){
 return k.stamp('Geranien '+purple,3.25,(g,W,H)=>{
   let seed=purple?30:55
   const next=()=>((seed=1664525*seed+1013904223>>>0)/4294967296)
   function spot(x,y,r,c){
     g.beginPath();g.arc(x,y,r,0,2*pi);g.fillStyle=c;g.fill()
   }
   for(let i=0;i<112;i++){
     const x=.08+next()*.84,y=.48+next()*.32
     spot(W*x,y*H,(.06+.065*next())*H,next()<.48?'#264631':'#466438')
   }
   for(let i=0;i<56;i++){
     const x=(.08+next()*.84)*W,y=(.17+next()*.52)*H
     for(let j=0;j<5;++j)spot(x+H*.042*Math.cos(j*1.26),y+H*.042*Math.sin(j*1.26),.046*H,
       purple?(i%2?'#aa66a9':'#ce80c5'):(i%2?'#ce2427':'#fa4439'))
     spot(x,y,H*.034,purple?'#492053':'#811e10')
   }
 },96)
}
function boxFlowers(s,u,lip,w,purple=false,v=.35){
 s.box(u,lip+.08,v,w,.17,.22,0x644a3d)
 s.box(u,lip+.158,v,w+.04,.046,.24,0x926b53)
 s.poster(blooms(s.k,purple),u,lip+.235,v+.13,w*1.12,.48)
}
function windowBay(s,u,y,w,h,shutter,flowers=false){
 // Der mittlere Teil der Apotheke springt 25 cm in den Platz vor.
 const inset=s.type==='apotheke'&&Math.abs(u-s.len/2)<1.96?.249:0
 const box=(x,y,v,...args)=>s.box(x,y,v+inset,...args)
 box(u,y,.055,w+.175,h+.18,.16,0x948977)
 box(u,y,.135,w+.052,h+.064,.046,0x564c43)
 box(u,y,.162,w,h,.024,0x314959,36)
 box(u,y-h/2-.09,.143,w+.26,.114,.35,limestone)
 if(shutter){
   const sw=Math.min(w*.48,(s.len/s.n-w-.25)*.44)
   if(sw>.19)for(const i of [-1,1]){
     const x=u+i*(w/2+.108+sw/2)
     box(x,y,.086,sw,h+.072,.109,shutter,35)
     for(const j of [-1,1])box(x-i*(sw*.48),y+j*h*.36,.148,.052,.12,.043,dark)
   }
 }
 if(flowers)boxFlowers(s,u,y-h/2-.037,w*.89,false,.35+inset)
}

// Die Öffnung hat einen halbkreisförmigen Abschluss. Gezeichnete Sprossen
// und Laibungen sitzen auf der Steinfront, Sohlbänke und Blumenkästen davor.
function arch(k,entry){
 return k.stamp('Stadthaus Rundbogen '+entry,entry?.57:.76,(g,W,H)=>{
  const r=W*.46,cx=W/2,cy=r+W*.04
  function profile(inset,color){
    const R=r-inset
    g.beginPath();g.moveTo(cx-R,H);g.arc(cx,cy,R,pi,2*pi)
    g.lineTo(cx+R,H);g.closePath();g.fillStyle=color;g.fill()
  }
  profile(0,'#918370');profile(.035*W,'#534738');profile(.066*W,'#272a2a')
  profile(.087*W,'#344452');g.clip()
  g.fillStyle='#54636b';g.fillRect(0,H*.52,W,H*.48)
  g.fillStyle='#adb0a0';g.fillRect(0,cy,W,H*.028)
  for(let i=1;i<10;++i)g.fillRect(i*W/10,0,i===5?5:1.5,H)
  for(let y=cy*.45;y<H;y+=W*.24)g.fillRect(0,y,W,1.5)
  if(entry){
   g.fillStyle='#4a3529';g.fillRect(0,H*.78,W,H*.22);g.fillRect(cx-5,cy,10,H)
   g.fillStyle='#d5bc7a';g.fillRect(cx+12,H*.62,4,H*.13)
  }
 },340)
}

function stadthaus(s){
 const {k,len:w,n,top,type,box,poster,label,at,slab}=s
 const west=type==='stadthaus',count=n/2,dist=(w-.55)/count
 slab(w/2,w,10.61,.032,0xbcaa91,37,-.06)
 box(w/2,10.64,.085,w,.126,.226,limestone)
 for(let i=0;i<count;i++){
   const u=.275+(i+.5)*dist,entry=west&&i===2
   const bottom=entry?6.5:7.34,width=dist*.88
   poster(arch(k,entry),u,(bottom+10.25)/2,.056,width,10.25-bottom)
   if(entry){
     box(u,7.714,.079,.085,2.46,.13,0x4d3522)
     for(const side of [-1,1])box(u+.155*side,7.49,.141,.033,.45,.074,brass)
     slab(u,width+.44,6.49,.78,limestone,5)
     if(at(u,.83)<6.34)slab(u,width+.69,6.33,1.04,granite,5,.77)
   }else{
     box(u,7.345,.15,width*.92,.122,.356,limestone)
     boxFlowers(s,u,7.416,width*.78,true)
   }
 }
 for(let j=0;j<n;j++){
   const u=.275+(j+.5)*dist/2
   windowBay(s,u,12.01,dist*.325,1.89,0,!west)
   windowBay(s,u,top-1.9,dist*.325,2.45,0)
 }
 label(west?'R E S T A U R A N T':'R E S T A U R A N T    S T A D T H A U S',w/2,10.39,.073,w*.57,.425,0x594232)
 if(west)label('S T A D T H A U S',w/2,13.64,.046,6.8,.54,0x9d8566)
}

function kirchgemeinde(s){
 const {n,len:w,box,slab,type,top}=s
 if(type==='giebel'){
   slab(w/2,w,6.37,.059,0xb3a99b,37)
   box(w/2,6.36,.105,w,.185,.272,granite)
   box(w*.51,11.13,.08,.31,5.72,.14,0xb29a74)
   box(w*.51,12.36,.08,2.34,.31,.145,0xb29a74)
   return
 }
 slab(w/2,w,6.51,.07,0x9b9488,37)
 box(w/2,9.03,.09,w,.23,.235,granite)
 for(let i=0;i<n;i++){
   const u=.5+(i+.5)*(w-1)/n
   windowBay(s,u,top-1.76,1.11,2.06,0,true)
   windowBay(s,u,10.83,1.13,1.91,0,true)
   if(i===n-3){
     const y=s.at(u,.41)
     box(u,(9.01+y)/2,.082,1.67,9.01-y,.17,0x584b41)
     box(u,(8.89+y)/2,.18,1.41,8.89-y,.041,0x513b2e,19)
     box(u,8.22,.212,1.03,.79,.045,0x41515a,34)
     box(u+.49,y+1.06,.26,.045,.42,.09,brass)
     slab(u,1.94,y+.06,.47,limestone,5)
   }else windowBay(s,u,7.72,1.16,1.65,0)
 }
 // Steinsockel der senkrechten Lisene zum Eingang
 for(const u of [.24,w-.24,w-6.13,w-3.52]){
   const y=s.at(u)
   box(u,(9.12+y)*.5,.136,.275,9.42-y,.31,0xb6afa1,37)
 }
}

function swissFlag(s,u,y,blueField=false){
 const {k,p,a}=s
 k.wire(...p(u,y,.1),...p(u,y+.57,1.97),.05,0x5d5245)
 const stamp=k.stamp('Fahne '+blueField,1,(g,W,H)=>{
   g.scale(W,H);g.fillStyle=blueField?'#347396':'#d4252a';g.fillRect(0,0,1,1)
   g.fillStyle='#fff8e9'
   if(blueField){
     // Gekreuzte Schlüssel und goldener Stern des Ortswappens.
     for(const i of [-1,1]){
       g.save();g.translate(.5,.52);g.rotate(i*.81)
       g.fillRect(-.031,-.42,.062,.76);g.fillRect(-.01,-.405,.16,.146)
       g.beginPath();g.arc(0,.33,.102,0,pi*2);g.lineWidth=.049;g.strokeStyle='#fff8e9';g.stroke()
       g.restore()
     }
     g.fillStyle='#edc44c'
     for(let i=0;i<3;i++){
      g.save();g.translate(.5,.195);g.rotate(i*pi/3);g.fillRect(-.024,-.107,.048,.214);g.restore()
     }
   }else{g.fillRect(.18,.405,.64,.19);g.fillRect(.405,.18,.19,.64)}
   g.fillStyle='#23150c26';g.fillRect(.56,0,.14,1)
 },144)
 for(const i of [-1,1])k.poster(stamp,...p(u,y-.26,1.26),1.37,1.37,a+i*pi/2,i*.297)
}

function hotel(s){
 const {k,len:w,n,box,poster,label,p,a,top,block}=s
 for(let i=0;i<n;i++){
   const u=(i+.5)*w/n
   windowBay(s,u,top-1.56,1.13,1.79,s.shutter)
   windowBay(s,u,top-4.42,1.13,1.86,s.shutter)
 }
 // Die Auftritte sind eigene Lauf- und Zeichenflächen in sidewalks.js.
 // Nur die Glasfront und die Pflanztröge sperren den Weg auf dem Podest.
 block(w/2,w-.15,.267)
 block(w*.667,w*.65,1.24)
 for(let i=0;i<6;i++){
   const u=(i+.5)*w/6,door=i===1
   box(u,8.365,.095,w/6-.25,2.736,.24,0x563d2d,19)
   box(u,door?8.54:8.69,.225,w/6-.55,door?2.21:1.54,.055,0x293b41,34)
   if(door){
     box(u,8.37,.261,.094,2.69,.107,0x775744)
     box(u+.181,hotelFloor+1.04,.349,.045,.421,.067,brass)
   }
   for(const x of [-.9,0,.9])box(u+x,8.65,.267,.062,2.13,.078,0x75503a)
   box(u,9.17,.267,w/6-.28,.079,.095,0x714d35)
   box(u,9.72,.62,w/6-.028,.09,1.19,0x784c33,19,.16)
   box(u,9.58,1.2,w/6-.028,.16,.079,0xb4855b)
   if(i>1)boxFlowers(s,u,hotelFloor,1.86,false,1.077)
 }
 label('Hotel   Restaurant   Mohren',w*.29,10.193,.077,w*.54,.58,0x4c382c)
 for(const [u,blue] of [[3.4,true],[11.96,false],[19.4,true]])swissFlag(s,u,10.31,blue)
 // Aushängeschild mit vergoldetem Ring und schmiedeeisernen Streben.
 k.wire(...p(7.51,11.15,.07),...p(7.51,11.15,2.18),.057,dark)
 k.wire(...p(7.51,11.8,.07),...p(7.51,11.15,1.97),.036,dark)
 k.cyl(...p(7.51,10.49,1.51),1.21,.13,1.21,brass,0,pi/2,a+pi/2)
 const disk=k.stamp('Hotelring',1,(g,W,H)=>{
   g.translate(W/2,H/2);g.fillStyle='#302a27'
   g.beginPath();g.arc(0,0,W*.495,0,pi*2);g.fill()
   g.textAlign='center';g.fillStyle='#e9c27c';g.font='bold 72px Georgia';g.fillText('M',0,14)
   g.font='bold 23px Georgia';g.fillText('HOTEL',0,41)
 },156)
 for(const i of [-1,1])k.poster(disk,...p(7.51+.078*i,10.49,1.51),1.14,1.14,a+i*pi/2)
 for(const u of [8.9,16.13]){
   box(u,hotelFloor+.217,1.02,.72,.438,.43,0x8e523c,19)
   poster(blooms(k,false),u,hotelFloor+.608,1.27,1.4,.64)
 }
}

// Glas liegt vor einer echten, flachen Auslage. Bei Gefälle bekommt jeder
// Eingang ein eigenes, an beiden Enden in den Boden eingelassenes Podest.
function store(s,u,w,header,left,kind){
 const {box,slab,at,block,id}=s
 const metal=[0x384541,0x373b3c,0x654130,0x63625e,0x526063][Math.abs(id)%5]
 const edge=l=>u+l*w/2
 const door=u+(left?-1:1)*(w/2-.83),display=u+(left?.77:-.77)
 const y=at(door,.49)+.067,bottom=at(display,.32)+.33
 const cap=Math.max(y+2.26,header-.4),glass=w-1.99
 const doorH=cap-y,showH=cap-bottom
 if(showH<1||glass<.6)return
 slab(u,w,cap,.128,metal,0,-.12)
 slab(display,glass+.25,bottom,.346,0xaca18e,37)
 box(display,(cap+bottom)/2,.14,glass,showH,.05,0x293032)
 const divs=Math.ceil(glass/1.69)
 const colors=[0xdacfac,0x8e5844,0x386559,0xba9061,0x94413a,0x628492]
 for(let j=0;j<2;j++){
   const plinth=bottom+.07+j*.578
   box(display,plinth,.247,glass,.053,.228,0x947046)
   const count=Math.max(1,Math.floor(glass/.45))
   for(let i=0;i<count;i++){
     const seed=(Math.abs(id)+i*13+j*17)%6
     const x=display+glass*((i+.5)/count-.5),h=.156+.048*seed
     if(kind==='blumen')boxFlowers(s,x,plinth,.29,i%2===0,.237)
     else if(kind==='bäckerei')s.k.ell(...s.p(x,plinth+.102,.246),.38,.171,.162,0xd6a05d,0,0,s.a)
     else if(kind==='optik'){
        for(const side of [-1,1])s.k.halo(...s.p(x+side*.073,plinth+.10,.30),.138,.109,.13,0xe4bf78,0,0,s.a)
     }else{
       box(x,plinth+.024+h/2,.252,.285,h,.132,colors[seed])
       box(x,plinth+.018+h*.6,.323,.222,.04,.015,0xe0d4bd)
     }
   }
 }
 box(display,bottom+showH*.5,.374,glass,showH,.027,0x80aec1,8)
 for(let j=0;j<=divs;++j)box(display+(j/divs-.5)*glass,bottom+showH*.5,.365,.055,showH,.071,metal)
 box(display,cap-.35,.36,glass,.049,.098,metal)
 box(display,cap-.08,.24,glass-.16,.033,.057,0xffe3a0,12)
 box(door,y+doorH*.5,.176,1.28,doorH,.146,metal)
 box(door,y+doorH*.554,.261,1.097,doorH*.793,.046,0x334654,34)
 box(door,y+doorH-.335,.31,1.14,.059,.069,metal)
 box(door+(left?.446:-.446),y+1.071,.334,.042,.591,.069,brass)
 slab(door,1.45,y,.535,granite,5)
 for(const side of [-1,1])box(edge(side)-side*.058,(y+cap)/2,.18,.109,cap-y+.19,.421,limestone)
 box(u,cap+.19,.208,w+.02,.425,.445,s.tint)
 box(u,cap+.428,.222,w+.07,.076,.52,granite)
 block(u,w,.39)
 const sign=({apotheke:'Apotheke',blumen:'BLUMEN',optik:'OPTIK',bäckerei:'Bäckerei'})[kind]
 if(sign)s.label(sign,u,cap+.19,.443,Math.min(w*.8,3.61),.359,kind==='apotheke'?0x843527:0x372d26)
 if((id%3===2||kind==='bäckerei')&&w>4.8){
    const stripes=Math.ceil(glass/.214)
    for(let j=0;j<stripes;j++){
       const sw=glass/stripes,x=display+sw*(j+.5-stripes*.5),fabric=j%2?metal:0xe7dbbd
       box(x,cap-.132,.84,sw+.002,.055,1.083,fabric,0,.274)
       box(x,cap-.346,1.349,sw+.003,.147,.054,fabric)
    }
 }
}

function townhouse(s){
 const {len:w,n,top,type,shutter,box,at,slab}=s
 const base=at(w/2,.55)
 const stores=!['gaststube','wohnen'].includes(type)
 const floors=type==='klein'?1:top-base>11.2?3:2
 const line=base+(type==='klein'?2.91:3.08)
 const pitch=(top-line)/floors,spacing=(w-.48)/n
 slab(w/2,w,base+.475,.075,granite,37)
 box(w/2,line,.091,w,.12,.216,limestone)
 for(let i=0;i<n;i++){
    const u=.24+(i+.5)*spacing
    for(let j=0;j<floors;j++)windowBay(s,u,line+pitch*(j+.49),Math.min(1.14,spacing*.55),
     Math.min(1.69,pitch*.603),shutter,s.id%3===0&&j===0)
    if(!stores){
      const y=at(u,.356)
      if(i===1){
        slab(u,1.68,y+.065,.44,granite,5)
        box(u,(line+y)/2,.13,1.57,line-y,.26,0x594539)
        box(u,(line+y)/2,.27,1.32,line-y-.15,.06,0x8f6349,19)
        box(u,y+1.85,.318,1.103,.74,.032,0x32464f,34)
        box(u+.5,y+1.146,.36,.06,.39,.082,brass)
      }else windowBay(s,u,line-1.36,1.17,1.52,shutter,true)
    }
 }
 if(stores){
    const count=Math.max(1,Math.round(w/8.9))
    for(let i=0;i<count;i++)store(s,w*(i+.5)/count,w/count-.49,line,(s.id+i)%2===0,i===0?type:'laden')
 }
 if(type==='apotheke'){
   // Der schmale Eisenbalkon am Brunnenplatz steht auf Konsolen.
   const x=w*.48
   box(x,line+.09,.54,4.94,.175,1.13,limestone)
   for(let j=0;j<31;j++)box(x-2.39+j*.159,line+.634,1.042,.026,.95,.026,dark)
   box(x,line+1.106,1.04,4.85,.074,.066,dark)
   for(const side of [-1,1])box(x+side*2.38,line+1.106,.59,.053,.07,.93,dark)
 }
 if(s.id===1441550&&s.x===221.8){
    swissFlag(s,3.15,line+1.84);swissFlag(s,7.91,line+1.84,true)
 }
}

export function dress(model,f){
 const s=plane(model,f),w=f.len,{type,at,box,top}=s
 if(type==='stadthaus'||type==='saal')stadthaus(s)
 else if(type==='gemeinde'||type==='giebel')kirchgemeinde(s)
 else if(type==='hotel')hotel(s)
 else townhouse(s)
 // Hohlkehle unter der Traufe, Regenrohr und einzelne Schellen.
 box(w/2,top-.205,.109,w,.174,.254,sand)
 box(w/2,top-.073,.184,w,.108,.37,granite)
 const u=.163,foot=at(u,.283)
 s.k.cyl(...s.p(u,(top+foot)/2,.26),.111,top-foot+.18,.111,0x544b43)
 for(let y=foot+.385;y<top-.12;y+=2.61)box(u,y,.221,.157,.062,.25,0x302d2a)
 s.k.wire(...s.p(u,top-.22,.26),...s.p(u,top-.016,1.29),.104,0x554c43)
}

export function streetLights({kit:k}){
 // Schlanke Seilleuchten über der Strassenachse. Die Aufhängepunkte
 // sitzen paarweise an der Flucht der beiden Häuserreihen.
 for(const [x,z,y] of [[139.4,-176.5,12.32],[168.3,-166.55,13.17],[195.1,-156.13,13.99],
   [237.52,-141.24,14.09]]){
   const dx=-.34,dz=.94
   for(const sign of [-1,1])k.wire(x,y,z,x+dx*sign*10.4,y+.683,z+dz*sign*10.4,.027,0x29272a)
   k.cyl(x,y-.082,z,.064,.206,.064,dark)
   k.ell(x,y-.213,z,.676,.176,.676,0x52524b)
   k.cyl(x,y-.279,z,.453,.057,.453,0xfff7d9,12)
 }
}
