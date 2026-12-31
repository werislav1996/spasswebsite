// Mittelperron Huttwil, Gleise 2 und 3. Dieselben lokalen Meter wie
// an der Unterführung West. u steigt entlang der Gleise nach Osten,
// d quer in Richtung Hausperron. Kanten nach MOPUBE © Kanton Bern.
import {charcoal,slate,steel,white} from '../druckbogen.js'

const s=.024,c=Math.sqrt(1-s*s),yaw=-Math.asin(s),boden=-1.592
const at=(u,d)=>[-326+c*u-s*d,-258.9+s*u+c*d]
const pt=(u,d,y)=>{const [x,z]=at(u,d);return [x,y,z]}
const nord=[[-81.441,-1.766],[-75.675,-2.224],[-69.903,-2.623],[-64.129,-2.942],
 [-58.344,-3.201],[-53.326,-3.361],[-48.297,-3.472],[-43.277,-3.542],[-38.257,-3.563],
 [-18.031,-3.568],[18.370,-3.572],[32.845,-3.539],[37.938,-3.472],[43.032,-3.344],
 [48.118,-3.166],[53.205,-2.938],[68.942,-1.995],[84.669,-1.072],[89.675,-.852],
 [94.671,-.682],[99.675,-.562],[104.678,-.492],[116.682,-.481],[125.64,-.515]]
const sued=[[-81.441,3.446],[-34.477,3.438],[-2.738,3.447],[7.295,3.436],[30.591,3.437],
 [51.597,3.433],[62.820,3.433],[86.627,3.432],[97.831,3.433],[125.64,3.425]]
function rand(line,u){
 for(let j=1;j<line.length;j++)if(u<=line[j][0]){
   const [a,l]=line[j-1],[b,r]=line[j]
   return l+(r-l)*(u-a)/(b-a)
 }
 return line.at(-1)[1]
}

// Rasterspitzen des Geländes unter den durchgehenden Belag legen.
// Die tieferen Tröge der beiden Unterführungen bleiben unverändert.
export function mitteBett(edits,terrain){
 for(let x=-409;x<=-199;x++)for(let z=-265;z<=-251;z++){
   const u=(x+326)*c+(z+258.9)*s,d=(z+258.9)*c-(x+326)*s
   if(u< -82.5||u>126.9||d<rand(nord,u)-1.2||d>4.65)continue
   const key=x*8192+z,old=edits.get(key),y=terrain(x,z)
   if((old?y+(old.target-y)*old.weight:y)>boden-.078)
     edits.set(key,{a:x,b:z,target:boden-.078,weight:1})
 }
}

// Auf jeder Seite der beiden Aussparungen bleiben knapp zwei Meter.
// Am Ostende übernimmt das schon vorhandene Podest der PU Ost.
export function mitteBoden(add){
 const cut=(line,a,b)=>typeof line==='number'?[[a,line],[b,line]]:
   [[a,rand(line,a)],...line.filter(([u])=>u>a&&u<b),[b,rand(line,b)]]
 const platte=(a,b,l,r)=>add([...cut(l,a,b),...cut(r,a,b).reverse()]
   .flatMap(([u,d])=>at(u,d)),'perron',()=>boden)
 // 6 mm Überdeckung am Antritt vermeiden Rundungslöcher in der
 // Punktprobe genau auf der gemeinsamen Kante mit dem Treppenlauf.
 platte(-81.441,-40.354,nord,sued)
 platte(-40.36,-3.05,nord,-1.33)
 platte(-40.36,-3.05,1.17,sued)
 platte(-3.05,3.2,nord,sued)
 platte(3.2,12.64,nord,-1.34)
 platte(3.2,12.64,1.20,sued)
 platte(12.634,125.64,nord,sued)
}

// Vorbild für Platten, Sitzschalen und T-Träger sind die Perronbilder
// der BLS (01.12.2016) und von neo1 zur Bahnhofseröffnung. Abmessungen
// der Ausstattung und deren genaue Standorte sind nachempfunden.
const blue=0x163659,frame=0x586369,alu=0xbfc6bf,trim=0x9aa5a5
const half=Math.PI/2
function bau({kit:k,ground}){
 const p=(u,h,d)=>pt(u,d,boden+h)
 const box=(u,h,d,w,b,t,col,m=0,rx=0,rz=0)=>k.box(...p(u,h,d),w,b,t,col,m,rx,yaw,rz)
 const wire=(start,end,r,col=frame,form='tube')=>k.wire(...p(...start),...p(...end),r,col,form)
 const block=(u,d,w,t)=>ground.block([[-1,-1],[1,-1],[1,1],[-1,1]].flatMap(
   ([a,b])=>at(u+a*w/2,d+b*t/2)))
 const linie=(a,l,b,r,h,t,breite,col,m=4)=>{
   const len=Math.hypot(b-a,r-l)
   k.box(...p((a+b)/2,h,(l+r)/2),len+.005,t,breite,col,m,0,yaw-Math.atan2(r-l,b-a))
 }
 return {k,p,box,wire,block,linie}
}

// Eine tragende Stirnwand, auskragende Randplatten mit feiner Fuge
// und drei leicht vorstehende Rippen an jeder Sicherheitslinie.
// Positives Vorzeichen weist hier von der Nordkante zum Perroninnern.
function kante({box,linie},line,side){
 for(let i=1;i<line.length;i++){
   const [a,l]=line[i-1],[b,r]=line[i],n=Math.ceil((b-a)/2.46)
   const parallel=(shift,h,t,w,col,m)=>linie(a,l+side*shift,b,r+side*shift,h,t,w,col,m)
   parallel(.151,-.534,.984,.247,0x958f85,50)
   parallel(.098,-.173,.061,.258,0x706f67)
   parallel(.145,-.067,.141,.301,0xbfbbae)
   parallel(.04,.004,.012,.079,0xe2dcca)
   parallel(.307,.002,.011,.035,0x393f43)
   for(let j=0;j<n;j++){
     const u=a+j*(b-a)/n,d=l+j*(r-l)/n
     box(u,-.072,d+side*.138,.023,.16,.307,0x6e716c,4)
     box(u-.003,-.366,d+side*.027,.022,.362,.012,0x706c63,4)
   }
   parallel(.83,-.009,.027,.286,0xdbd8be)
   for(const d of [.744,.83,.916])parallel(d,.002,.022,.037,0xf9f6e4)
 }
 // Der kurze Rest bis zur Osttreppe liegt auf dem 8 mm tieferen
 // Podest. Dort ist die Betonkante schon Teil der Treppengeometrie.
 const d=line.at(-1)[1]
 linie(125.64,d+.83*side,127.89,d+.83*side,-.017,.027,.286,0xdbd8be)
 for(const r of [.744,.83,.916])
   linie(125.64,d+r*side,127.89,d+r*side,-.006,.022,.037,0xf9f6e4)
}

function belag({box}){
 // Schmale Schattenfugen unter dem Dach. Quer zur Gehlinie enden
 // sie an den Wangen. Keine Stege über die Treppenöffnung zeichnen.
 const joint=0x434747
 for(const [a,b,l,r] of [[-59.49,-40.36,-3.1,3.07],[-40.36,-3.05,-3.1,-1.56],
   [-40.36,-3.05,1.39,3.07],[-3.05,3.2,-3.1,3.07],[3.2,12.64,-3.1,-1.56],
   [3.2,12.64,1.39,3.07],[12.64,45.26,-3.1,3.07]]){
   for(let d=-2.97;d<r;d+=.54)if(d>l)
     box((a+b)/2,-.006,d,b-a,.020,.014,joint,4)
   for(let u=-58.65;u<b;u+=1.61)if(u>a)
     box(u,-.006,(l+r)/2,.012,.020,r-l,joint,4)
 }
 // Abzweige zum Rampenmund, zum Treppenanfang und zur PU Ost.
 for(const u of [-41.13,13.33,127.92]){
   const l=rand(nord,u)+.83,r=rand(sued,u)-.83,t=u>125?-.008:0
   box(u,t-.011,(l+r)/2,.31,.029,r-l,0xe0ddcc,4)
   for(const d of [-.1,0,.1])box(u+d,t,(l+r)/2,.04,.022,r-l,white,4)
 }
 // Kurze Rinnen auf der erhöhten Standfläche, seitlich der Rippen.
 for(const u of [-63,-43.02,16.03,37.02,60.026,84.05]){
   const d=rand(sued,u)-.493
   box(u,-.011,d,.54,.034,.228,steel,6)
   for(let i=-4;i<=4;i++)box(u+i*.054,.005,d,.026,.012,.163,charcoal,6)
 }
}

function dach({box,wire,block,k,p}){
 // Achsen der bestehenden Querträger und Uhren in landmarks.js.
 // Über der Rampe und Treppe sitzen die Stützen paarweise auf den
 // Mauerkronen statt mitten im Durchgang.
 const haube=2.0-boden
 for(let i=0;i<13;i++){
   const t=(i+.5)*104.8/13,u=-59.51454+.99999992*t,d=.10838+.0003977*t
   const rampe=i>=2&&i<=6,treppe=i===8
   const rows=rampe?[-1.48,1.32]:treppe?[-1.49,1.35]:[d]
   for(const v of rows){
     const paired=rows.length===2,base=paired?-1.386-boden:0
     const h=haube-base,depth=paired?.187:.396
     const w=paired?.177:.375,mid=base+h/2
     box(u,mid,v,w,h+.034,depth,paired?frame:0x939693,6)
     for(const dir of [-1,1]){
       box(u,mid,v+dir*(depth-.012)/2,w+.067,h,.034,trim,6)
       box(u,base+.095,v+dir*(depth+.025)/2,w+.083,.165,.039,slate)
     }
     box(u,base+.021,v,w+.112,.066,depth+.074,frame)
     box(u,haube-.054,v,w+.13,.126,depth+.107,charcoal)
     if(!paired)block(u,v,w+.069,depth+.014)
   }
   box(u,haube-.006,d,.349,.039,5.248,steel,6)
   box(u,haube+.143,d,.351,.044,5.247,slate)
   // Gegenüberliegende Nummern mit beidseitigem Druck und Rahmen.
   if(i===0||i===11)for(const dir of [-1,1]){
     const v=d+dir*1.924
     box(u,3.338,v,.077,.476,.077,trim)
     box(u,2.96,v,.096,.64,.69,blue)
     for(const f of [-1,1]){
       box(u+f*.044,2.96,v,.026,.61,.657,blue)
       k.sign(dir>0?'2':'3',...p(u+f*.062,2.962,v),.304,.457,yaw+f*half,white,blue)
     }
   }
   // Fallrohre führen auf den vollen Podesten an einer Stütze hinab.
   if(i===1||i===9||i===12){
     wire([u+.244,.118,d],[u+.244,haube,d],.091,alu)
     for(const h of [.33,1.81,3.22])box(u+.218,h,d,.168,.033,.121,slate)
     box(u+.249,.093,d,.132,.203,.139,trim)
   }
 }
}

export function mittelperron(model){
 const b=bau(model)
 kante(b,nord,1)
 kante(b,sued,-1)
 belag(b)
 dach(b)
 gesims(b)
 bank(b,-44.96,.032,1,false)
 bank(b,21.164,.186,-1,true)
 bank(b,36.675,.065,1,true)
 korb(b,-46.53,.033)
 korb(b,22.894,.075)
 plan(b,29.112,.08)
 freierTeil(b)
}

// Das Nordgesims des 3D-Dachs -9842944 folgt der Kurve in sieben
// Messpunkten. Die zusätzliche Blende führt um die beiden Stirnseiten.
function gesims({linie,box}){
 const n=[[-59.511,-3.063],[-51.504,-3.315],[-43.869,-3.608],[34.654,-3.573],[45.38,-3.06]]
 const e=[...n,[45.381,3.262],[-59.51,3.229],n[0]]
 for(let j=1;j<e.length;j++){
   const [a,l]=e[j-1],[b,r]=e[j],len=Math.hypot(b-a,r-l)
   linie(a,l,b,r,3.901,.271,.083,trim,6)
   linie(a,l,b,r,4.023,.052,.111,alu,6)
   linie(a,l,b,r,3.773,.039,.095,frame,6)
   const count=Math.ceil(len/3.52)
   for(let i=1;i<count;i++){
     const u=a+(b-a)*i/count,d=l+(r-l)*i/count
     box(u,3.89,d,.094,.227,.094,steel,6)
   }
 }
 // Profilverlängerungen bis an die seitliche Holzuntersicht.
 for(let i=0;i<13;i++){
   const t=(i+.5)*104.8/13,u=-59.51454+.99999992*t
   const l=rand(n,u)+.132,r=3.105+.033*i/12
   box(u,3.623,(l+r)/2,.174,.176,r-l,frame,6)
   box(u,3.543,(l+r)/2,.28,.04,r-l,charcoal)
 }
}

// Drei einzeln gekantete Metallsitze auf einem gemeinsamen Holm.
function bank({box,wire,block,k,p},u,d,seite,glas){
 const v=t=>d+t*seite
 for(const j of [-.738,.738]){
   box(u+j,.204,v(.22),.108,.441,.158,steel)
   box(u+j,.043,v(.22),.263,.096,.451,alu,6)
   box(u+j,.37,v(.22),.16,.097,.394,frame,6)
 }
 box(u,.344,v(.236),2.013,.103,.104,slate)
 for(const j of [-1,0,1]){
   const x=u+j*.682
   box(x,.419,v(.27),.635,.058,.457,alu,6,-.069*seite)
   box(x,.452,v(.493),.634,.079,.046,trim,6)
   box(x,.701,v(.013),.634,.573,.06,alu,6,-.131*seite)
   box(x,.982,v(-.024),.633,.051,.085,trim,6)
   for(let a=0;a<4;a++)box(x,.564+.095*a,v(.064-.0125*a),.525,.011,.019,steel,6)
 }
 for(const j of [-1.5,-.5,.5,1.5]){
   const x=u+j*.682
   wire([x,.421,v(.394)],[x,.674,v(.394)],.035,slate)
   wire([x,.664,v(.39)],[x,.664,v(.055)],.047,frame)
 }
 if(glas){
   for(const i of [-1,0,1]){
     const x=u+i*1.183
     box(x,1.051,v(-.194),.064,2.139,.072,slate)
     box(x,.073,v(-.194),.151,.152,.171,trim)
   }
   for(const h of [.235,2.121])box(u,h,v(-.194),2.425,.068,.086,trim)
   for(const i of [-1,1]){
     box(u+i*.592,1.18,v(-.194),1.152,1.849,.024,0xa0bac3,8)
     for(const h of [1.29,1.354])
       box(u+i*.592,h,v(-.194),1.141,.021,.032,0xd0d6cf)
   }
 }
 block(u,v(.14),glas?2.441:2.09,glas?.747:.638)
}

function korb({box,block},u,d){
 box(u,.086,d,.414,.185,.38,frame)
 box(u,.481,d,.457,.743,.42,alu,6)
 box(u,.913,d,.471,.177,.423,charcoal)
 box(u,1.031,d,.528,.077,.474,trim)
 for(const side of [-1,1]){
   box(u+.2*side,.918,d,.075,.17,.438,steel)
   box(u,.537,d+.215*side,.265,.056,.017,blue)
   box(u,.797,d+.22*side,.447,.025,.039,trim)
 }
 block(u,d,.48,.458)
}

// Eigenes Orientierungsschema des Bahnhofs. Die gelben Felder dienen
// als grafischer Aushang ohne Liniennummern oder Abfahrtszeiten.
function plan({box,block,p,k},u,d){
 const stamp=k.stamp('Bahnhofplan Mittelperron',1.48,(ctx,w,h)=>{
   ctx.scale(w/300,h/203)
   ctx.fillStyle='#eee9d6';ctx.fillRect(0,0,300,203)
   ctx.fillStyle='#153455';ctx.fillRect(0,0,300,36)
   ctx.fillStyle='#fffdf3';ctx.font='bold 21px Arial, sans-serif'
   ctx.fillText('Huttwil',12,25)
   ctx.fillStyle='#82966b';ctx.fillRect(8,42,192,28)
   ctx.fillStyle='#434a4c';ctx.fillRect(64,161,71,25)
   for(let i=0;i<3;i++){
     const y=[73,121,133][i]
     ctx.fillStyle='#697479'
     for(const v of [0,4])ctx.fillRect(8,y+v,192,2)
     for(let j=0;j<24;j++)ctx.fillRect(12+j*8,y-1,1,8)
   }
   ctx.fillStyle='#bcc3bf'
   for(const y of [84,144])ctx.fillRect(19,y,171,13)
   ctx.fillStyle='#187283'
   ctx.fillRect(71,92,6,63);ctx.fillRect(173,54,6,119)
   for(const y of [92,151])ctx.fillRect(34,y,143,4)
   ctx.fillStyle='#b94334';ctx.beginPath();ctx.arc(105,97,6,0,Math.PI*2);ctx.fill()
   ctx.fillStyle='#f3d36b';ctx.fillRect(207,42,85,151)
   ctx.fillStyle='#414449';ctx.fillRect(212,47,74,7)
   for(let j=0;j<4;j++)for(let i=0;i<34;i++)
     ctx.fillRect(211+j*20,61+i*3.71,11+((j+i)%5),i%7?.95:1.97)
 },170)
 for(const side of [-1,1]){
   box(u+side*.868,1.144,d,.083,2.327,.14,frame)
   box(u+side*.868,.036,d,.161,.092,.212,trim)
   k.poster(stamp,...p(u,1.573,d+side*.073),1.598,1.079,side>0?yaw:yaw+Math.PI)
   box(u,1.573,d+side*.086,1.602,1.08,.019,0x95b3c2,8)
 }
 box(u,1.573,d,1.711,1.194,.137,trim)
 box(u,2.255,d,1.92,.158,.275,slate)
 box(u,2.166,d,1.69,.035,.243,white,12)
 block(u,d,1.88,.196)
}

function freierTeil({box,wire,block,k,p}){
 // Geländer an der stumpfen Westkante zwischen den beiden Gleisen.
 box(-81.352,-.422,.839,.193,.882,5.219,0xbdb7a8,50)
 for(let i=0;i<=24;i++){
   const d=-1.297+.18*i
   if(i%6===0){
     box(-81.225,.549,d,.074,1.166,.071,frame)
     box(-81.225,.042,d,.187,.114,.166,trim)
   }else box(-81.225,.632,d,.023,.898,.023,steel)
 }
 for(const h of [.199,1.111])wire([-81.225,h,-1.32],[-81.225,h,3.05],.064,frame)
 box(-81.176,.692,.915,.079,.366,1.536,blue)
 k.sign('Gleise nicht betreten',...p(-81.131,.692,.915),1.411,.163,yaw+half,white,blue)
 block(-81.225,.865,.171,4.421)

 // Unter freiem Himmel stehen Leuchten in der breiten Mitte.
 // Die letzten Meter zur PU Ost bleiben über die ganze Breite offen.
 for(const [u,d] of [[-70.84,.202],[54.7,.273],[71.54,.428],[86.25,.506]]){
   k.cyl(...p(u,2.386,d),.13,4.8,.13,steel,6)
   k.cyl(...p(u,.172,d),.239,.38,.239,frame)
   box(u,.043,d,.367,.103,.343,trim)
   box(u,4.752,d,.16,.138,1.428,frame)
   for(const side of [-1,1]){
     box(u,4.736,d+side*.8,.534,.121,.431,trim)
     box(u,4.663,d+side*.8,.431,.038,.348,white,12)
   }
   block(u,d,.308,.307)
 }
}
