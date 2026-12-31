// Personenunterführung West. Die vier Aussparungen folgen den U-förmigen
// AV-Mauern © Kanton Bern. Lokale Meter wie in mittelperron.js. Die Kote
// des geschlossenen Durchgangs ist aus der Länge der Rampe abgeleitet.
const s=.024,c=Math.sqrt(1-s*s),yaw=-Math.asin(s)
export const westPunkt=(u,d)=>[-326+c*u-s*d,-258.9+s*u+c*d]
export const westKoordinaten=(x,z)=>[(x+326)*c+(z+258.9)*s,(z+258.9)*c-(x+326)*s]
export const westSohle=-5.935,westDeck=-1.592
const unten=westSohle,oben=westDeck,schiene=-2.386
// Gemeinsame AV-Kante Bahn / befestigte Fläche für Belag, Unterbau
// und Leitlinie. Am Westzugang liegt sie bei d=11.37. Ein konstanter
// Abstand von der Gleisachse würde an den Knicken Lücken lassen.
const schnitt=(x,a,b,u,v)=>[x,b+(v-b)*(x-a)/(u-a)]
export const hauskante=[schnitt(-372.53,-390.88,-248.98,-368.2,-248.41),
 [-368.2,-248.41],[-356.21,-248.19],[-299.95,-246.95],[-250.35,-245.76],
 schnitt(-220,-250.35,-245.76,-197.78,-244.5)]
const kante=hauskante.map(p=>westKoordinaten(...p)),fuge=12.86
const ring=(a,b,l,r)=>[...westPunkt(a,l),...westPunkt(a,r),...westPunkt(b,r),...westPunkt(b,l)]
const ort=(u,d,h)=>{const [x,z]=westPunkt(u,d);return [x,h,z]}
const clamp=t=>Math.min(1,Math.max(0,t))
const rampe=u=>oben+(unten-oben)*clamp((u+40.36)/36.24)
const treppen=[
 {a:-13.45,b:-3.76,l:14.94,r:17.40,podest:1.11},
 {a:12.64,b:4.03,l:-1.34,r:1.20,podest:.86}
]
const mitte=(oben+unten)/2
function laeufe({a,b,podest}){
 const m=(a+b)/2,p=podest*.5*Math.sign(b-a)
 return [[a,m-p,oben,mitte,13],[m-p,m+p,mitte,mitte,1],[m+p,b,mitte,unten,13]]
}

// Im Bereich der offenen Zugänge überlappen sich die Stockwerke nur
// auf dem untersten Podest. Der Wechsel ist dort in beide Richtungen
// möglich. Oben bleiben die Wege quer zur Tunnelachse durchgängig.
export function westUnten(x,z){
 if(x< -331||x> -321||z< -261||z> -240)return false
 const [u,d]=westKoordinaten(x,z)
 return (d>=-1.04&&d<=.88&&u>=-4.10&&u<=4.02)||
        (d>=15.23&&d<=17.11&&u>=-3.75&&u<=2.66)||
        (d>=-1.04&&d<=17.11&&u>=-2.37&&u<=2.66)
}
export function westBett(edits,terrain){
 for(let x=-369;x<=-310;x++)for(let z=-263;z<=-239;z++){
   const [u,d]=westKoordinaten(x,z)
   if(u< -41.7||u>14.1||d< -2.55||d>18.53)continue
   let ziel
   if(Math.abs(u)<4.51||(u>4&&u<7.37&&d>13.52))ziel=unten-.48
   else if(d<2.49)ziel=u<0?rampe(u)-.37:unten-.46
   else if(u> -14.67&&u< -3&&d>13.72)ziel=unten-.48
   else if(u> -16.78&&u<7.93&&d>11.65)ziel=oben-.148
   else continue
   const key=x*8192+z,vorher=edits.get(key),h=terrain(x,z)
   edits.set(key,{a:x,b:z,target:Math.min(ziel,vorher?h+(vorher.target-h)*vorher.weight:h),weight:1})
 }
 // Das Messraster verbindet das tiefe Schotterbett schräg mit dem
 // Perron. Spitzen abnehmen und den Belag hinter der Randplatte
 // bis zur Fuge anheben. Die Aussparungen im Tunnel bleiben tief.
 for(let x=-374;x<=-219;x++)for(let z=-250;z<=-242;z++){
   const [u,d]=westKoordinaten(x,z)
   if(u<kante[0][0]-1||u>kante.at(-1)[0]+1||d<10.35||d>fuge+1.03)continue
   const key=x*8192+z,vorher=edits.get(key),y=terrain(x,z)
   const h=vorher?y+(vorher.target-y)*vorher.weight:y
   const anschluss=(u< -15.95||u>7.02)&&d>fuge-1.03&&h>oben-.31
   if(anschluss||h>oben-.014)edits.set(key,{a:x,b:z,target:oben-.014,weight:1})
 }
}
export function westGleis(height,x,z){
 if(x< -336||x> -316||z< -256||z> -247)return height(x,z)
 const [u,d]=westKoordinaten(x,z)
 if(d<3.52||d>11.29)return height(x,z)
 const w=clamp((8.8-Math.abs(u))/2.6)
 return w*schiene+(1-w)*height(x,z)
}
export function westBoden(add,base){
 const platte=(a,b,l,r,h,kind='perron')=>add(ring(a,b,l,r),kind,()=>h)
 add(ring(-40.36,-4.12,-1.33,1.17),'concrete',(x,z)=>rampe(westKoordinaten(x,z)[0]))
 platte(-4.12,-3.05,-1.33,1.17,unten,'concrete')
 platte(3.2,4.03,-1.34,1.2,unten,'concrete')
 platte(-3.76,-2.84,14.94,17.4,unten,'concrete')
 for(const f of treppen)for(const [a,b,h,y,n] of laeufe(f)){
   for(let j=0;j<n;j++){
     const t=(b-a)/n
     platte(a+t*j,a+t*(j+1),f.l,f.r,h+(j+.5)*(y-h)/n,'betontritt')
   }
 }
 // Durchgehende Randplatte bis zum Podest der PU Ost. Am Westzugang
 // schliesst die Decke über dem offenen Treppentrog an dieselbe Fuge an.
 for(let i=1;i<kante.length;i++){
   const [a,l]=kante[i-1],[b,r]=kante[i]
   add([...westPunkt(a,l),...westPunkt(a,fuge),...westPunkt(b,fuge),...westPunkt(b,r)],
     'perron',()=>oben)
 }
 platte(-16.99,8.06,fuge,14.94,oben)
 platte(-16.99,-13.45,14.94,17.40,oben)
 // Der Lift fährt durch eine eigene, ausgesparte Deckenöffnung.
 platte(-2.84,3.09,14.94,17.40,oben)
 platte(5.94,8.06,14.94,17.40,oben)
 platte(-16.99,8.06,17.40,17.82,oben)
 for(let j=0;j<17;j++){
   const a=-16.99+j*25.05/17,b=-16.99+(j+1)*25.05/17
   add(ring(a,b,17.82,19.64),'perron',(x,z)=>{
     const t=clamp((westKoordinaten(x,z)[1]-17.82)/1.82)
     return oben*(1-t)+base(...westPunkt(westKoordinaten(x,z)[0],19.64))*t
   })
 }
}

const beton=0xbab6ab,krone=0xd6d1bf,grau=0x647077,stahl=0x425359,chrom=0xc2c7c1
const weiss=0xf2efdf,blau=0x123354,glas=0x91b6bb
export function westBau(model){
 const {kit:k,ground}=model
 const box=(u,d,y,w,h,t,col,m=0,rz=0)=>k.box(...ort(u,d,y),w,h,t,col,m,0,yaw,rz)
 const wand=(a,b,l,r,y,h,col=beton,m=52)=>box((a+b)/2,(l+r)/2,(y+h)/2,b-a,h-y,r-l,col,m)
 const stab=(a,b,w,col=stahl,form='tube')=>k.wire(...ort(...a),...ort(...b),w,col,form)
 const block=(a,b,l,r)=>ground.block(ring(a,b,l,r))
 // Die Decke trägt die Perrons. Nur über dem Mittelstück läuft
 // der Schotter weiter. Keine ebenerdigen Sperren im Tunnelinnern.
 wand(-3.05,3.20,-1.69,3.47,-3.195,-1.703)
 wand(-2.84,3.13,11.53,17.71,-3.195,-1.703)
 wand(-6.64,6.64,3.43,11.78,-3.206,-2.631)
 wand(-6.64,6.64,3.43,11.78,-2.631,schiene,0x736e62,41)
 wand(-3.05,3.20,-1.74,-1.33,unten-.42,-3.19)
 wand(-2.84,3.06,17.40,17.80,unten-.42,-3.19)
 wand(-3.05,-2.68,1.17,14.94,unten-.42,-3.19)
 wand(2.98,3.20,1.20,14.94,unten-.42,-3.19)
 wand(-2.85,2.99,-1.34,17.41,unten-.266,unten,0x9d978d,53)
 wand(-3.07,-2.84,-1.33,1.17,unten-.263,unten)
 wand(2.99,3.21,-1.34,1.20,unten-.263,unten)
 // Unterfütterung, vorkragende Randsteine und Einlage. Die drei
 // Rippen zeichnet perronweg.js durchgehend über die ganze Länge.
 for(let i=1;i<hauskante.length;i++){
   const [x,z]=hauskante[i-1],[u,v]=hauskante[i],dx=u-x,dz=v-z
   const l=Math.hypot(dx,dz),a=-Math.atan2(dz,dx),n=Math.round(l/2)
   const band=(d,h,b,t,col,m=0)=>k.box((x+u)/2-d*dz/l,oben+h,(z+v)/2+d*dx/l,l,b,t,col,m,0,a)
   band(.827,-.488,.706,1.504,0x928e81,50)
   band(.155,-.528,.98,.258,0x958f85,50)
   band(.149,-.066,.144,.302,0xc7c4b4)
   band(.046,.004,.012,.071,0xe5ddc7)
   band(.311,.002,.011,.036,0x393f43)
   band(.83,-.004,.017,.279,0xd5cfb9,4)
   for(let j=0;j<n;j++){
     k.box(x+dx*j/n-.15*dz/l,oben-.066,z+dz*j/n+.15*dx/l,.019,.151,.31,0x656562,4,0,a)
   }
 }
 box(2.13,14.65,oben-.004,.276,.017,4.93,0xd5cfb9,4)
 for(const [a,b,l,r] of [[-40.36,-2.75,-1.33,1.17],[2.96,12.64,-1.34,1.20],[-13.45,-2.56,14.94,17.4]]){
   for(const [v,t] of [[l-.3,l],[r,r+.3]]){
     wand(a,b,v,t,unten-.42,-1.492)
     wand(a,b,v-.017,t+.017,-1.492,-1.386,krone)
     block(a,b,v,t)
     gelaender(a,b,(v+t)/2)
   }
   const u=a>0?a+.132:b-.135
   wand(u-.129,u+.129,l,r,-3.204,-1.492)
   wand(u-.152,u+.152,l,r,-1.492,-1.386,krone)
   block(u-.133,u+.133,l,r)
   for(const h of [.122,.592,1.072])stab([u,l-.15,h-1.386],[u,r+.15,h-1.386],h>1?.069:.039,h>1?chrom:stahl)
   for(let i=0;i<=16;i++)box(u,l-.135+(r-l+.27)*i/16,-.80,.044,.965,i%8?.021:.06,stahl)
 }
 function gelaender(a,b,d){
   const n=Math.ceil((b-a)/1.592)
   for(let i=0;i<=n*7;i++){
     const u=a+.06+(b-a-.12)*i/(n*7)
     if(i%7)box(u,d,-.796,.018,.954,.022,stahl)
     else{
       box(u,d,-.856,.052,1.073,.054,stahl)
       box(u,d,-1.367,.171,.052,.128,grau)
     }
   }
   for(const h of [.112,.593,1.071])stab([a,d,h-1.386],[b,d,h-1.386],h>1?.063:.04,h>1?chrom:stahl)
 }
 function handlauf(a,b,l,r,y,v){
   const n=Math.ceil(Math.abs(b-a)/1.477)
   for(const [d,f] of [[l,1],[r,-1]]){
     const q=d+.126*f
     stab([a,q,y+.927],[b,q,v+.927],.057,chrom)
     for(let i=0;i<n;i++){
       const t=(i+.5)/n,u=a+t*(b-a),h=y+t*(v-y)+.927
       if(h> -1.29){
         box(u,q,h-.52,.042,1.053,.046,stahl)
         box(u,q,h-.921,.112,.174,.094,grau)
       }else{
         stab([u,q,h],[u,q,h-.128],.038)
         stab([u,d,h-.128],[u,q,h-.128],.038)
       }
     }
   }
 }
 handlauf(-40.36,-4.12,-1.33,1.17,oben,unten)
 const winkel=Math.atan2(unten-oben,36.24)
 for(const d of [-1.258,1.098]){
   box(-22.24,d,mitte-.017,36.24/Math.cos(winkel),.052,.146,krone,4,winkel)
   box(-22.24,d,mitte+.013,36.24/Math.cos(winkel),.013,.053,stahl,4,winkel)
 }
 for(let i=0;i<=12;i++){
   const u=-40.04+i*2.958
   box(u,-.08,rampe(u)+.003,.019,.009,2.215,0x737678)
 }
 for(const f of treppen){
   for(const [a,b,h,v,n] of laeufe(f)){
     handlauf(a,b,f.l,f.r,h,v)
     if(n===1)continue
     for(let j=0;j<n;j++){
       const step=(b-a)/n,u=a+step*(j+1),y=h+(v-h)*(j+.5)/n
       box(u-Math.sign(step)*.043,(f.l+f.r)/2,y,.084,.011,f.r-f.l-.04,j===0||j===n-1?weiss:0x777976,4)
     }
   }
 }
 westAusbau(model,{box,wand,stab,block})
}

function westAusbau(model,{box,wand,stab,block}){
 const k=model.kit
 // Zweischalige Wand, dunkler Sockel und bündige Edelstahlleisten.
 for(const u of [-2.665,2.965]){
   const side=Math.sign(u)
   box(u,8.072,unten+.162,.046,.328,13.696,0x5a6262)
   box(u,8.072,unten+.384,.035,.085,13.696,0x759b84)
   for(let i=0;i<=10;i++){
     const d=1.265+1.355*i
     box(u+.01*side,d,unten+1.535,.025,2.386,.012,0x8b8c84)
     if(i%2===0){
       box(u-side*.057,d,unten+2.294,.16,.17,.858,stahl)
       box(u-side*.141,d,unten+2.29,.024,.115,.80,0xfff8e1,12)
     }
   }
 }
 for(let i=0;i<6;i++){
   const d=.21+3.134*i
   for(const u of [-1.48,1.78]){
     box(u,d,-3.282,.193,.156,2.39,stahl)
     box(u,d,-3.372,.157,.038,2.316,weiss,12)
   }
   box(.14,d+1.284,-3.227,5.63,.046,.093,grau)
 }
 for(const d of [-1.224,17.274]){
   box(.12,d,unten+.127,5.64,.253,.178,0x555c5e)
   box(.12,d,unten+.937,5.64,.047,.045,chrom)
   for(let j=0;j<5;j++)box(-2.46+j*1.26,d,unten+.858,.056,.177,.063,grau)
 }
 // Der Wegweiser ist von beiden Seiten lesbar. Der kleine Pfeil ist
 // selbst gezeichnet, damit die Symbole auch ohne lokale Fonts stimmen.
 function tafel(u,d,y,a,w,h,label,richtung=0,rueck=false){
   const r=yaw+a
   if(!rueck)k.box(...ort(u,d,y),w+.046,h+.052,.119,stahl,0,0,r)
   const bild=k.stamp('West/'+label+'/'+richtung+'/'+w,w/h,(ctx,W,H)=>{
     ctx.fillStyle='#123459';ctx.fillRect(0,0,W,H)
     ctx.fillStyle='#fffef3';ctx.strokeStyle='#fffef3'
     const rechts=richtung===1
     const x=rechts?W-H*.53:H*.53
     ctx.textAlign='center';ctx.textBaseline='middle'
     ctx.font='bold '+Math.floor(H*.64)+'px Arial, sans-serif'
     ctx.fillText(label,W/2+(rechts?-.44:.44)*H,H*.527,W-1.34*H)
     ctx.translate(x,.5*H)
     ctx.rotate(richtung*Math.PI/2)
     ctx.lineWidth=H*.078;ctx.beginPath()
     ctx.moveTo(0,.29*H);ctx.lineTo(0,-.268*H)
     ctx.moveTo(-.255*H,-.03*H);ctx.lineTo(0,-.293*H);ctx.lineTo(.255*H,-.03*H);ctx.stroke()
   },110)
   k.poster(bild,...ort(u+Math.sin(a)*.062,d+Math.cos(a)*.062,y),w,h,r)
 }
 for(const [u,d,h,w,obenText,untenText] of [
   [-40.02,-.08,1.18,2.024,'1    Bus','2    3'],[12.22,-.07,1.18,2.02,'1    Bus','2    3'],
   [-13.081,16.14,1.186,2.163,'2    3','1    Bus']]){
   const a=Math.sign(u)*Math.PI/2
   tafel(u,d,h,a,w,.478,obenText,2)
   tafel(u,d,h,a+Math.PI,w,.478,untenText,0,true)
   for(const t of [-.69,.69])box(u,d+t,(h+2.165)/2,.046,2.165-h,.046,grau)
 }
 tafel(-1.14,-1.248,unten+1.724,0,2.27,.418,'2  3   Rampe',-1)
 tafel(1.397,-1.248,unten+1.724,0,2.27,.418,'2  3   Treppe',1)
 tafel(-1.26,17.32,unten+1.744,Math.PI,2.21,.428,'1   Bus',1)
 tafel(1.284,17.32,unten+1.744,Math.PI,2.209,.428,'Lift',-1)
 // Belichtete Bahnhofstafeln mit abstrahiertem Linienplan und
 // zwei verschiedenen Aushängen, ohne erfundene Abfahrtszeiten.
 for(const [seite,d,art] of [[1,4.23,0],[-1,8.02,1],[1,11.35,2]]){
   const u=seite<0?-2.591:2.89
   const uv=k.stamp('Westkasten'+art,2.38,(ctx,W,H)=>{
     ctx.scale(W/500,H/210)
     ctx.fillStyle='#f1eddb';ctx.fillRect(0,0,500,210)
     ctx.fillStyle='#15395a';ctx.fillRect(0,0,500,41)
     ctx.fillStyle='#fffdf2';ctx.font='bold 25px Arial, sans-serif'
     ctx.fillText(['Huttwil','Bahnhof Huttwil','Oberaargau'][art],14,30)
     if(art===1){
       ctx.fillStyle='#a5c7c0'
       ctx.fillRect(8,52,484,145)
       ctx.fillStyle='#efe8ce'
       for(const y of [90,159])ctx.fillRect(13,y-18,471,34)
       ctx.fillStyle='#16445d'
       for(const y of [62,123,136])ctx.fillRect(14,y,465,3)
       ctx.fillRect(144,86,9,83);ctx.fillRect(387,86,9,110)
       ctx.fillStyle='#bc341f';ctx.beginPath();ctx.arc(149,126,10,0,Math.PI*2);ctx.fill()
       ctx.fillStyle='#122d47';ctx.font='bold 20px Arial'
       ctx.fillText('2   3',199,96);ctx.fillText('1    Bus',199,170)
     }else{
       for(let i=0;i<4;i++){
         ctx.fillStyle=['#c4d7cd','#e2bb7b','#73978e','#536f65'][i]
         ctx.beginPath();ctx.moveTo(0,210)
         for(let j=0;j<21;j++)ctx.lineTo(j*25,91+i*29+Math.sin(j*.47+i+art)*23+Math.sin(j*.95-i)*8)
         ctx.lineTo(500,210);ctx.fill()
       }
       ctx.fillStyle='#b43b28';ctx.beginPath();ctx.arc(art===0?368:112,82,23,0,Math.PI*2);ctx.fill()
     }
   },176)
   box(u,d,unten+1.481,.162,1.22,2.796,grau)
   box(u-.076*seite,d,unten+2.024,.066,.039,2.598,weiss,12)
   k.poster(uv,...ort(u-.085*seite,d,unten+1.46),2.624,1.058,yaw-seite*Math.PI/2)
   box(u-.094*seite,d,unten+1.46,.014,1.068,2.644,glas,8)
 }
 // An den beiden Knicken den Belag quer rippen.
 for(const d of [1.724,14.337]){
   for(let i=0;i<7;i++)box(.148,d+i*.054,unten+.005,.85,.013,.031,weiss,4)
 }
 for(const u of [.074,.151,.228])box(u,8.175,unten+.005,.034,.014,12.24,weiss,4)
 for(let j=0;j<6;j++){
   const u=-38.75+6.534*j
   for(const d of [-1.301,1.141]){
     box(u,d,rampe(u)+.511,.347,.186,.049,grau)
     box(u,d-Math.sign(d)*.03,rampe(u)+.511,.249,.118,.018,weiss,12)
   }
 }
 westSchacht(model,{box,wand,stab,block})
}

// Glaslift am 3-m-Umriss des Hausperrons. Schacht, Kabine und beide
// Türpaare sind getrennte Körper. Die Türblätter gleiten in die Zargen.
function westSchacht(model,{box,wand,stab,block}){
 const {kit:k}=model
 const d=16.17
 block(2.98,6.086,14.632,17.707)
 for(const v of [14.78,17.56]){
   wand(2.99,6.09,v-.148,v+.148,unten-.31,oben+.136)
   box(4.54,v,oben+1.751,2.986,3.24,.055,glas,8)
   for(const u of [3.09,4.51,5.963])box(u,v,oben+1.731,.106,3.436,.115,stahl)
   for(const h of [.23,1.134,2.46,3.257])box(4.537,v,oben+h,3.025,.062,.112,grau)
 }
 wand(5.9,6.074,14.87,17.48,unten-.29,oben+.147)
 box(5.974,d,oben+1.71,.059,3.248,2.767,glas,8)
 for(const h of [oben+.194,oben+1.143,oben+2.462,oben+3.271])
   box(5.967,d,h,.103,.07,2.806,grau)
 box(4.545,d,oben+3.391,3.232,.212,3.118,grau)
 box(4.545,d,oben+3.501,3.094,.057,3.005,0x969c93)
 box(3.125,d,unten+3.279,.235,2.135,2.487,beton)
 const doors=[]
 for(const y of [unten,oben]){
   box(3.099,d,y+2.318,.238,.24,2.724,stahl)
   box(2.964,d,y+2.316,.048,.173,1.351,blau)
   k.sign('Lift',...ort(2.935,d,y+2.316),.334,.13,yaw-Math.PI/2,weiss,blau)
   box(3.195,d,y-.025,.622,.052,1.613,chrom)
   for(const f of [-1,1]){
     box(3.1,d+f*.992,y+1.117,.202,2.228,.656,grau)
     box(2.99,d+f*.683,y+1.116,.086,2.224,.092,chrom)
     const g=k.begin(...ort(3.202,d+f*.321,y))
     box(3.194,d+f*.321,y+1.092,.085,2.181,.646,0x919c9c)
     box(3.145,d+f*.321,y+1.51,.023,.804,.427,0x263d4c)
     box(3.124,d+f*.321,y+1.514,.027,.749,.376,glas,8)
     box(3.135,d+f*.029,y+1.09,.039,2.18,.031,stahl)
     k.end()
     doors.push({g,y,f})
   }
   box(2.982,d+.939,y+1.069,.072,.392,.149,stahl)
   box(2.936,d+.939,y+1.136,.023,.082,.09,0xcce475,12)
   k.cyl(...ort(2.934,d+.939,y+1.012),.088,.034,.088,chrom,0,0,yaw,Math.PI/2)
 }
 const cab=k.begin(...ort(4.542,d,oben))
 box(4.542,d,oben-.083,2.528,.166,2.381,grau)
 box(4.542,d,oben+2.36,2.556,.131,2.382,stahl)
 box(4.542,d,oben+2.274,1.566,.033,1.559,0xfffaec,12)
 box(5.748,d,oben+1.146,.103,2.296,2.269,0xb1bbb5)
 for(const f of [-1,1]){
   const v=d+f*1.097
   box(4.54,v,oben+1.128,2.334,2.268,.056,glas,8)
   for(const u of [3.371,5.696])box(u,v,oben+1.154,.067,2.324,.084,grau)
   for(const h of [.19,1,2.108])box(4.541,v,oben+h,2.352,.065,.082,grau)
   stab([3.511,v-.078*f,oben+.99],[5.586,v-.078*f,oben+.99],.052,chrom)
 }
 k.end()
 model.westLift=(y,low,high)=>{
   cab.position.y=y
   for(const {g,y:level,f} of doors){
     const [x,z]=westPunkt(3.202,d+f*(.321+.622*(level===oben?high:low)))
     g.position.set(x,level,z)
   }
 }
}
