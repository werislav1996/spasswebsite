import {wochenplan} from './ladenzeiten.js'
import {passageAuslage} from './postzaentrum.js'
import {sonderauslage,innendetails} from './sonderauslage.js'
import {ladendetails} from './ladendetails.js'
import {bahnhofshops} from './bahnhofshops.js'
import {marktshops} from './marktshops.js'
import {brunnenshops} from './brunnenshops.js'
import {display,rack} from './displays.js'
import {entrances} from './entrances.js'

const ivory=0xf5edd9,bronze=0xc69e5e,shadow=0x232327,stone=0xb5a792
export const shops=[...bahnhofshops,...marktshops,...brunnenshops]
export const shopsByHouse=new Map()
for(const shop of shops){
 if(!shopsByHouse.has(shop.id))shopsByHouse.set(shop.id,[])
 shopsByHouse.get(shop.id).push(shop)
}

// Eine Schaufensterfront kann sich über mehrere kollineare Kanten erstrecken.
export function matchingShop(id,f){
 return shopsByHouse.get(id)?.find(({wall:[x,z,X,Z]})=>{
   const a=X-x,b=Z-z,len=Math.hypot(a,b)
   const u=(f.midX??(f.x+f.dx*f.len/2))-x,v=(f.midZ??(f.z+f.dz*f.len/2))-z
   const along=(u*a+v*b)/len
   return Math.abs(u*b-v*a)<len*.42&&f.dx*a+f.dz*b>len*.97&&along>-.05&&along<len+.05
 })
}

// D und DD haben feste lichte Breiten. Positive Werte teilen die verbleibende
// Fläche zwischen den Scheiben auf, negative kennzeichnen die Mauerpfeiler.
export function panes(shop){
 const {wall:[x,z,X,Z],from=0,to=1,bays,id}=shop
 const len=Math.hypot(X-x,Z-z),start=len*from+.147,width=len*(to-from)-.294
 const doors=bays.map(b=>b==='D'?1.22:b==='DD'?1.92:0)
 const free=width-doors.reduce((a,b)=>a+b,0)
 const ratio=free/bays.reduce((a,b)=>a+(typeof b==='number'?Math.abs(b):0),0)
 const spans=bays.map((b,i)=>doors[i]||Math.abs(b)*ratio)
 const entry=entrances[id],ix=doors.findIndex(Boolean)
 // GWR-Eingänge können auch das Treppenhaus oder einen anderen Laden
 // meinen. Nur die eindeutige, nahe Tür im gleichen Wandabschnitt anpassen.
 if(entry&&!shop.photo&&ix>0&&ix+1<bays.length&&doors.lastIndexOf(1.22)<=ix&&
   doors.lastIndexOf(1.92)<=ix&&bays[ix-1]>0&&bays[ix+1]>0){
   const a=entry[0]-x,b=entry[1]-z
   const u=(a*(X-x)+b*(Z-z))/len,v=(a*(Z-z)-b*(X-x))/len
   const delta=u-(start+spans.slice(0,ix).reduce((a,b)=>a+b,0)+spans[ix]*.5)
   if(Math.abs(v)<2&&Math.abs(delta)<1.4&&Math.min(spans[ix-1]+delta,spans[ix+1]-delta)>.83){
     spans[ix-1]+=delta
     spans[ix+1]-=delta
   }
 }
 let edge=start
 return bays.map((type,i)=>{
   const w=spans[i],u=edge+w*.5
   edge+=w
   return {u,w,type}
 })
}

function title(s,text,x,y,v,w,h,color,style){
 const uv=s.k.stamp(['Laden',text,color,style,w.toFixed(1)].join('/'),w/h,(g,W,H,css)=>{
   g.fillStyle=css(color)
   g.font=(style==='script'?'italic 700 ':'700 ')+Math.round(H*.91)+'px '+
     (style==='serif'||style==='script'?'Georgia, serif':'Arial, sans-serif')
   g.textAlign='center';g.textBaseline='middle';g.translate(W*.5,H*.53)
   g.scale(.95*W/Math.max(1,g.measureText(text).width),1)
   g.fillText(text,0,0)
 },72)
 s.poster(uv,x,y,v,w,h)
}

function signboard(s,shop,mid,w,cap){
 const {name,sub,style,frame,ink,sign,kind,id}=shop
 const {box,k,p,a}=s,h=.49,y=cap+h/2
 const narrow=id===1441547
 const span=narrow?w*.57:w
 box(mid,y,.182,w,h,.358,narrow?shop.stone:sign)
 box(mid,y,.285,span,h,.238,sign)
 box(mid,y+h/2,.209,w+.06,.078,.458,frame)
 box(mid,cap+.02,.24,w,.048,.45,frame)
 const front=(word,u,dy,sw,sh,face=style)=>title(s,word,u,y+dy,.415,sw,sh,ink,face)
 if(narrow){
   for(const side of [-1,1])front(name,mid+side*span*.388,0,span*.179,.27)
   front(sub,mid,0,span*.592,.253,'serif')
 }else if(id===9017315){
   for(const side of [-1,1])front(side===1?'naturel':'boutique',mid+side*1.16,0,1.59,.315)
   k.cyl(...p(mid,y,.424),.691,.048,.691,0x445b65,0,Math.PI/2,a)
   box(mid,y+.092,.454,.168,.21,.021,0x8cacca)
   box(mid,y-.104,.454,.168,.16,.021,0xbac843)
   for(const side of [-1,1]){
     const u=mid+side*1.84
     k.wire(...p(u,y+4.62,.145),...p(u,y+4.62,1.12),.029,shadow)
     box(u,y+2.91,.863,.659,3.39,.027,ivory)
     k.cyl(...p(u,y+2.38,.893),.541,.027,.541,0x445b65,0,Math.PI/2,a)
     box(u,y+2.46,.913,.14,.14,.023,0x8cacca)
     box(u,y+2.29,.913,.14,.14,.023,0xbac843)
   }
 }else if(id===191751391&&kind==='food'){
   const entry=panes(shop).find(p=>p.type==='DD')
   const colors=[0xdb462a,0xe66720,0xf18f1f,0xf5b218]
   for(let i=0;i<4;i++)title(s,name[i],entry.u+(i-1.5)*.49,y+.027,.423,.57,.52,colors[i])
 }else{
   if(name)front(name,mid,sub?.079:id===1441526?.064:0,Math.min(w*.89,Math.max(1.34,name.length*(sub?.21:.265))),sub?.313:.404)
   if(sub)front(sub,mid,-.132,Math.min(w*.84,sub.length*.108),.152,'sans')
 }
 if(!shop.blade&&kind!=='pharmacy')return
 const u=mid+w*.5-.386
 k.wire(...p(u,y+.36,.18),...p(u,y+.36,1.28),.056,shadow)
 k.wire(...p(u,y+.63,.1),...p(u,y+.36,1.08),.036,shadow)
 if(kind==='pharmacy'){
   for(const side of [-1,1]){
     box(u+side*.025,y-.12,.941,.135,.77,.267,0x52a638)
     box(u+side*.025,y-.12,.941,.132,.259,.771,0x52a638)
   }
 }else if(id===1441544){
   const gold=0xe8b346,brown=0x632e21
   box(u,y-.04,.93,.131,.68,.801,brown)
   k.cyl(...p(u,y+.178,.93),.673,.126,.673,brown,0,Math.PI/2,a+Math.PI/2)
   for(const side of [-1,1]){
     const angle=a+side*Math.PI/2
     k.sign('BECK',...p(u+side*.077,y+.084,.93),.737,.237,angle,gold,brown)
     k.sign('Birrer',...p(u+side*.077,y-.177,.93),.71,.235,angle,brown,gold)
   }
 }else{
   box(u,y-.029,.93,.131,.641,.74,frame)
   const blade=k.stamp('Ausleger '+name,1.2,(g,W,H,css)=>{
     g.fillStyle=css(sign);g.fillRect(0,0,W,H)
     g.translate(W/2,H/2)
     g.strokeStyle=g.fillStyle=css(ink)
     g.lineWidth=5
     if(kind==='optics'){
       for(const side of [-1,1]){
         g.beginPath();g.ellipse(side*28,2,23,19,0,0,Math.PI*2);g.stroke()
       }
       g.fillRect(-7,-6,14,5)
     }else if(kind==='watches'){
       g.beginPath();g.arc(0,0,43,0,Math.PI*2);g.stroke()
       for(let i=0;i<12;i++){g.fillRect(-2,-38,4,7);g.rotate(Math.PI/6)}
       g.beginPath();g.moveTo(-16,-10);g.lineTo(0,0);g.lineTo(21,-11);g.stroke()
     }else{
       const word=({1441456:'Bahnhof',1441568:'Masala',1441541:'Schürch',1441550:'Pizza',1441554:'Sonne'})[id]??
         (name==='DIE POST'?'POST':name)
       g.font='bold '+(word.length<=4?46:31)+'px Arial'
       g.textAlign='center';g.textBaseline='middle'
       g.fillText(word,0,2,W*.906)
     }
   },106)
   for(const side of [-1,1])k.poster(blade,...p(u+side*.071,y-.029,.93),.677,.563,a+side*Math.PI/2)
 }
}

function awning(s,shop,u,w,y){
 const {k,p,box}=s
 const color=shop.awning,small=shop.id===9017436||shop.id===502116807
 const n=small?Math.ceil(w/.135):1,amount=small?.79:1.12
 const depth=Math.hypot(amount,.234)
 for(let i=0;i<n;i++){
   const x=u+((i+.5)/n-.5)*w,c=i%2?ivory:color
   box(x,y-.142,.4+amount/2,w/n+.003,.044,depth,c,0,Math.atan2(.234,amount))
   box(x,y-.319,.4+amount,w/n+.002,.151,.033,c)
 }
 for(const side of [-1,1]){
   const x=u+side*(w/2-.116)
   k.wire(...p(x,y-.41,.39),...p(x,y-.26,.39+amount),.038,shadow)
 }
}

function door(s,shop,x,w,cap,pair,first){
 const {box,at,slab}=s,metal=shop.frame
 const y=at(x,.57)+.046,h=cap-y,n=pair?2:1
 slab(x,w+.045,y,.559,0x9a9486,5)
 box(x,y+h/2,.106,w,h,.236,metal)
 // Rahmen in der Tiefe, Oberlicht, Sockelleiste, Stossplatte und Griff.
 const top=Math.min(cap-.07,y+2.25)
 if(cap-top>.17)box(x,(cap+top)/2,.234,w-.13,cap-top-.1,.04,0x365468,34)
 if(first&&shop.name&&!shop.passage){
   const num=shop.address.split(' ')[1]
   s.k.sign(num,...s.p(x-w/2+.11,cap-.177,.444),.208,.148,s.a,ivory,0x374853)
 }
 const wood=!shop.passage&&!pair&&['cafe','bakery','pizza','gifts','books'].includes(shop.kind)
 const glass=shop.kind==='bank'?0x5d7780:wood?0x414749:0x314753
 for(let j=0;j<n;j++){
   const u=x+w*((j+.5)/n-.5),width=w/n
   box(u,(y+top)/2,.244,width-.034,top-y,.051,metal)
   const bottom=y+(wood?.67:.22)
   box(u,(bottom+top-.093)/2,.268,width-.158,top-bottom-.093,.046,glass,34)
   if(wood){
     for(const side of [-1,1]){
       box(u+side*width*.221,y+.358,.278,width*.392,.486,.033,0x503832,19)
       box(u+side*width*.221,y+.358,.301,width*.326,.408,.029,metal,19)
     }
     box(u,top-.381,.297,width-.088,.044,.041,metal)
   }else box(u,y+.119,.282,width-.138,.109,.032,0x938778)
   if(shop.passage){
     // Schiebetüren der Post und der Bank mit Antrieb und Sichtband.
     // Die schmaleren Verkaufstüren haben abgesetzte Griffstangen.
     const automat=shop.kind==='bank'||shop.kind==='office'
     if(automat){
       box(u,top-.068,.299,width-.041,.123,.197,0x656561,6)
       box(u,y+1.118,.313,width-.143,.049,.021,shop.sign)
       box(u,y+1.025,.313,width-.143,.026,.021,shop.ink)
       if(!j)box(x,top-.049,.421,.164,.074,.076,shadow)
     }else{
       const v=u+width*.336
       box(v,y+1.047,.383,.042,.883,.042,bronze,6)
       for(const d of [-1,1])box(v,y+1.047+d*.379,.336,.036,.038,.101,bronze)
     }
     if(!j&&first&&wochenplan(s,shop,u,y+1.511))continue
     box(u,y+1.499,.311,.282,.376,.024,ivory)
     box(u,y+1.62,.333,.239,.077,.022,shop.sign)
     for(let k=0;k<4;k++)box(u,y+1.51-k*.041,.334,.188,.012,.021,shadow)
     continue
   }
   const side=j===0?1:-1
   const hand=u+side*(width*.5-.135)
   box(hand,y+1.044,.364,.034,.547,.055,bronze)
   for(const sign of [-1,1])box(hand,y+1.044+sign*.208,.314,.032,.043,.108,bronze)
   if(pair)box(u,y+1.23,.301,width-.143,.074,.016,shop.ink)
   if(shop.kind==='pharmacy'){
     box(u,y+1.455,.315,.104,.32,.014,0x83be40)
     box(u,y+1.455,.315,.32,.104,.014,0x83be40)
   }else if(!j&&first&&shop.name){
     if(wochenplan(s,shop,u,y+1.529))continue
     // Eigener kleiner Aushang ohne erfundene Öffnungszeiten.
     box(u,y+1.49,.304,.271,.326,.016,ivory)
     box(u,y+1.593,.316,.227,.048,.012,metal)
     for(let k=0;k<5;k++)box(u,y+1.53-k*.035,.316,.184,.011,.012,0x585451)
   }
 }
}

function bay(s,shop,u,w,cap,sill,seed){
 const {box,slab}=s,{frame,kind,id}=shop
 const h=cap-sill,mid=(sill+cap)*.5
 slab(u,w,sill,.38,shop.stone??stone,37)
 box(u,sill,.24,w,.073,.455,frame)
 box(u,mid,.012,w,h,.092,shadow)
 if(kind==='vacant'){
   box(u,mid,.096,w-.035,h,.07,0x4e5756,34)
   box(u,sill+.165,.23,w-.046,.25,.213,0x7c796c)
 }else if(shop.passage){
   passageAuslage(s,shop,u,w-.082,sill+.038,cap-.055,seed-id)
 }else if(id===1441545&&s.len>12&&Math.abs(u-s.len/2)<2.7){
   // Kleiner Mauervorsprung auf der Platzseite. Regale flacher setzen,
   // damit die Putzfläche die Auslage nicht überdeckt.
   const shallow={...s,flach:true,
     box:(x,y,v,b,h,d,...rest)=>box(x,y,.26+.33*v,b,h,.33*d,...rest),
     poster:(stamp,x,y,v,b,h)=>s.poster(stamp,x,y,.26+.33*v,b,h)}
   display(shallow,kind,u,w-.079,sill+.039,cap-.063,seed,frame)
 }else if(id!==1441538&&!sonderauslage(s,shop,u,w-.079,sill+.039,cap-.063,seed-id)){
   display(s,kind,u,w-.079,sill+.039,cap-.063,seed,frame)
   innendetails(s,shop,u,w-.079,sill+.039,cap-.063,seed-id)
 }
 // Die Glaskante verschwindet im Rahmen. Der Shader zeigt jeweils nur
 // die dem Betrachter zugewandte Aussenseite des Glaskörpers.
 if(!(shop.passage&&kind==='office'))s.k.box(...s.p(u,mid,.38),w-.034,h,.014,0x8bc5d6,8,0,s.a)
 box(u,cap-.044,.224,w-.086,.034,.075,0xffe8b2,12)
 if(id===1441551||id===1441547||kind==='books'){
   box(u,cap-.342,.39,w,.046,.051,frame)
   const n=Math.ceil(w/.864)
   for(let j=1;j<n;j++)box(u+w*(j/n-.5),cap-.176,.39,.036,.314,.051,frame)
 }
 if((kind==='bank'&&!shop.passage)||kind==='pharmacy'){
   box(u,sill+h*.205,.394,w-.058,.104,.013,kind==='pharmacy'?0x8fb930:shop.sign)
   box(u,sill+h*.205-.097,.394,w-.058,.047,.013,kind==='pharmacy'?0x31a234:shop.ink)
 }
 if(kind==='pharmacy'&&w>1.9){
   const green=seed%3!==0,x=u+w*(green?-.224:.205)
   const flyer=s.k.stamp('Apotheke Plakat '+green,.683,(g,W,H)=>{
     g.fillStyle=green?'#e4efd0':'#eee5cf';g.fillRect(0,0,W,H)
     g.fillStyle=green?'#428e4b':'#464184';g.fillRect(0,0,W,H*.209)
     g.fillRect(.166*W,.867*H,W*.68,H*.031)
     g.fillStyle=green?'#8dc044':'#e7b548'
     g.beginPath();g.arc(W*.52,H*.532,W*.36,0,Math.PI*2);g.fill()
     g.fillStyle='#fff';g.fillRect(.445*W,.373*H,W*.114,H*.298)
     g.fillRect(.281*W,.488*H,W*.44,H*.074)
   },132)
   s.poster(flyer,x,sill+h*.56,.362,.57,.836)
 }
 if(shop.arch||id===1441545&&s.len<12||id===1441602){
   const uv=s.k.stamp('Fensterbogen'+frame,5,(g,W,H,css)=>{
     g.fillStyle=css(frame)
     g.beginPath();g.moveTo(0,H);g.lineTo(0,0);g.lineTo(W,0);g.lineTo(W,H)
     g.quadraticCurveTo(.5*W,-.74*H,0,H);g.fill()
   },64)
   s.poster(uv,u,cap-.136,.412,w,.276)
 }
}

// Das Café hinter den neun Scheiben des Erkers hat einen durchgehenden
// Gastraum. Die Sprossen setzen sich über das schräge Glasdach fort.
function veranda(s,parts,mid,w,cap,sill,frame){
 const high=cap+.512
 display(s,'cafe',mid,w-.107,sill+.041,cap-.032,s.id,frame)
 const slope=Math.atan2(.425,.512)
 const length=Math.hypot(.512,.425)
 s.k.box(...s.p(mid,(cap+high)/2,.217),w,length,.022,0x9cbcbe,8,-slope,s.a)
 for(const {u,w} of parts)for(const side of [-1,1]){
   const x=u+side*(w*.5-.017)
   s.k.wire(...s.p(x,cap,.431),...s.p(x,high,.008),.043,frame)
 }
 s.box(mid,cap,.414,w,.074,.082,frame)
}

function benches(s,parts){
 for(const {type,u,w} of parts){
   if(!(type>0))continue
   const width=Math.min(w-.19,2.09),y=s.at(u,.86)
   for(const side of [-1,1]){
     const x=u+side*(width/2-.146)
     for(const v of [.667,1.038])s.box(x,y+.194,v,.079,.525,.079,shadow)
     s.box(x,y+.592,.639,.054,.493,.054,shadow)
   }
   for(let i=0;i<3;i++){
     const paint=i===0?0x932439:0xb23542
     s.box(u,y+.449,.716+i*.153,width,.067,.143,paint,19)
     s.box(u,y+.625+i*.125,.68,width,.109,.054,paint,19)
   }
   s.block(u,width,1.109)
 }
}

export function shopWindow(s,shop){
 const {box,slab,at,block}=s,{id,frame,from=0,to=1}=shop
 const w=s.len*(to-from)-.222,mid=s.len*(to+from)/2
 const parts=panes(shop)
 let level=at(mid,.55)
 for(const {u} of parts)level=Math.max(level,at(u,.55)-.15)
 const line=level+(shop.height??3.08)-.5
 const cap=id===1441538?line-.512:line
 const first=parts.findIndex(({type})=>typeof type==='string')
 const wall=shop.stone??stone
 slab(mid,w,cap,.018,wall,37,-.12)
 for(const [index,{u,w,type}] of parts.entries()){
   if(type<0){
     slab(u,w,cap,.393,wall,37)
     continue
   }
   if(typeof type==='string')door(s,shop,u,w,cap,type==='DD',index===first)
   else{
     const sill=Math.max(level+(shop.sill??.31),at(u,.44)+.12)
     bay(s,shop,u,w,cap,sill,id+index)
   }
   const bottom=at(u,.34)-.126
   for(const side of [-1,1])box(u+side*(w/2-.023),(cap+bottom)/2,.198,.063,cap-bottom,.45,frame)
 }
 for(const side of [-1,1])slab(mid+side*w/2,.132,cap,.439,wall,37)
 block(mid,w+.13,.44)
 if(!ladendetails(s,shop,parts,level,cap))signboard(s,shop,mid,w,line)
 if(id===1441538)veranda(s,parts,mid,w,cap,level+shop.sill,frame)
 if(id===1441547)benches(s,parts)
 if(id===9017436||id===502116807){
   // Die Steinpfeiler und das gemeinsame Portal bleiben frei.
   for(const {u,w,type} of parts)if(type>0){
     box(u,cap+.022,.443,w+.107,.123,.191,0x544f4d)
     awning(s,shop,u,w+.037,cap)
   }
   const u=mid+(id===9017436?1:-1)*.99
   rack(s,u,at(u,.982),.982)
   block(u,1.22,1.26)
 }else if(shop.awning)awning(s,shop,mid,w,cap)
}
