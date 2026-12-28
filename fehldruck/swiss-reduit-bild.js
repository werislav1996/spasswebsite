import {black,charcoal,slate,steel,light,paper,ox} from './world-ink.js'
import {sendung} from './swiss-requisiten-bild.js'
import {filmgeraet,schalter} from './swiss-reduit-einsatz.js'
import {felsen} from './swiss-kulisse-fels.js'
const P=Math.PI,R=P/2,gruen=0x23564f,zink=0x8d9999,orange=0xd58b2c,eis=0xd9f6ff

// Gleiche Leitsprache auf Kanaldeckeln und Türschildern. Die kleinen
// Schriftzüge belegen nur einen 36 Pixel hohen Streifen des Druckbogens.
function tafel(k,text,x,y,z,w,h,a=0,bg=gruen,fg=paper){
 const uv=k.stamp('werk-b/'+text+bg,w/h,(g,W,H,css)=>{
  g.fillStyle=css(bg);g.fillRect(0,0,W,H)
  g.fillStyle=css(fg);g.font='900 '+H*.81+'px Arial'
  g.textAlign='center';g.textBaseline='middle';g.fillText(text,W*.5,H*.53,W*.95)
 },36)
 k.poster(uv,x,y,z,w,h,a)
}
function stollen(k,m){
 const {box:B,wire:W,cyl:C}=k
 for(const {a,b,wangen} of m.reduitGaenge){
  const x=b.x-a.x,z=b.z-a.z,h=b.y-a.y,L=Math.hypot(x,z)
  if(L<2)continue
  const pos=(u,v,t)=>[a.x+x*u+v*z/L,a.y+h*u+t,a.z+z*u-v*x/L]
  const A=Math.atan2(x,z),neigung=-Math.atan2(h,L),d=Math.hypot(h,L)
  // Wandband, Sockel und Fugen enden mit der tatsächlichen Wange.
  for(const {u,v,l} of wangen){
   const j=Math.sign(v)*(z?Math.sign(z):-Math.sign(x))
   const abstand=Math.abs(v)-.131
   B(...pos(u,abstand*j,1.18),.045,.26,l*d/L,gruen,6,neigung,A)
   B(...pos(u,(abstand+.01)*j,.14),.061,.25,l*d/L,slate,17,neigung,A)
   for(let i=2;i<l;i+=4.5)B(...pos(u+(i-l/2)/L,j*(abstand+.025),2.23),.024,4.33,.055,0x47524f,17,0,A)
  }
  for(const v of [1.2,1.57]){
   B(...pos(.5,v,3.64),.26,.24,d,zink,6,neigung,A)
   for(let l=1;l<L;l+=3)B(...pos(l/L,v,3.64),.32,.31,.068,slate,6,neigung,A)
  }
  const n=Math.ceil(L/7)
  for(let i=0;i<n;i++){
   const u=(i+.5)/n
   B(...pos(u,0,3.9),3.86,.14,.21,slate,6,neigung,A)
   B(...pos(u,0,3.78),1.6,.14,.33,black,6,neigung,A)
   B(...pos(u,0,3.69),1.51,.063,.268,a.y>3?0xffe9bd:eis,12,neigung,A)
  }
 }
 tafel(k,'↓  MASCHINEN  /  –10 m',2.49,13.89,-18.37,4.9,.6,P)
 tafel(k,'WERKDIENST  →',2.48,9.4,-5.135,3.3,.46,P)
 tafel(k,'↓  KABELGANG',-26,5.86,-8.85,3.14,.43)
 tafel(k,'01    DRUCKLEITUNG',-126,8.75,31.82,5,.51,P)
 tafel(k,'↓  SERVICE   /   KABELGANG',-116.27,9.25,27,4.3,.51,-R)
 // Die Leitungen verlassen den Rohrschacht durch zwei geflanschte Muffen.
 for(const i of [-1,1]){
  const x=-126+2.45*i
  C(x,9.68,23.87,.47,15.86,.47,0x478685,6,R)
  for(const z of [16.17,19,23,27,31.82]){
   C(x,9.68,z,.68,.174,.68,steel,6,R)
   B(x,10.14,z,.16,.92,.12,slate,6)
   for(let n=0;n<6;n++)C(x+.284*Math.cos(n*P/3),9.68+.284*Math.sin(n*P/3),z,.052,.216,.052,black,6,R)
  }
 }
 // Der zweiflüglige Auslass liegt über der alten Revisionsöffnung.
 for(const y of [4.14,5.32]){
  B(175.8,y,-17.91,3.18,1.08,.14,slate,6)
  for(let i=0;i<10;i++)B(175.8,y-.45+.1*i,-17.812,3.06,.059,.11,zink,6,.31)
  for(const j of [-1,1])for(const t of [-1,1])C(175.8+j*1.49,y+t*.45,-17.74,.061,.08,.061,black,0,R)
 }
 tafel(k,'ABLUFT   /   TOR B   ↑',181.3,6.85,-17.83,3.68,.48)
 for(const j of [-1,1]){
  B(160,1.4,27+1.91*j,3.62,.077,.1,orange,11)
  for(const y of [0,12]){
   B(160,y+.015,27+j*2.08,4.18,.03,.22,orange,11)
   tafel(k,y?'12 m':'0 m',160+ (y?2.12:-2.12),y+1.62,27+2.12*j,.79,.42,y?R:-R,charcoal)
  }
 }
}
function maschinen(k,m,bewegt){
 const {box:B,cyl:C,wire:W}=k
 tafel(k,'↑  WASSERWERK',4.5,3.28,22.17,3.59,.49)
 tafel(k,'MONTAGE   →',7.63,2.7,22.17,2.42,.44)
 tafel(k,'SCHALTWARTE   →',39,3.02,31.87,5.2,.62,P)
 // Trogseiten unter dem Bestandssteg. Die Kante b–e bleibt gesichert.
 B(24,2.91,9.62,28,.33,.2,slate,6)
 for(let i=0;i<7;i++){
  const x=12+4*i
  B(x,1.53,9.65,3.85,2.47,.16,0x334342,17)
  for(const t of [.54,.91,1.24])C(x,t,9.79,.237,4,.237,t===.91?0x9d5a39:steel,6,0,0,R)
  W(x-1.92,.18,9.96,x+1.92,2.75,9.96,.17,zink,'beam')
  B(x-1.94,1.48,9.98,.21,2.91,.23,slate,6)
  for(const v of [-1,1])B(x+1.57*v,2.9,9.75,.15,.15,.12,orange,11)
 }
 tafel(k,'RÜCKWASSER    /    02',24,2.07,9.89,4,.47,0,charcoal)
 // Instrumentenwand. Bei gesenktem Blick zeigen die beiden Druckkreise
 // verschiedene Betriebszustände. Hinter Glas bleibt der Pumpenraum lesbar.
 B(1.9,2.05,-.77,6.25,2.72,.19,0x45615c,6)
 B(1.9,3.46,-.55,6.36,.11,.45,eis,12)
 for(let i=0;i<6;i++){
  const x=-.6+i
  C(x,2.16,-.619,.881,.12,.881,charcoal,6,R)
  C(x,2.16,-.535,.756,.056,.756,0xf7f1d9,12,R)
  const a=.57+((i*3)%7)*.31
  W(x,2.16,-.474,x+.318*Math.cos(a),2.16+.318*Math.sin(a),-.474,.039,ox)
  for(let t=0;t<11;t++)B(x+.32*Math.cos(t*.32),2.16+.32*Math.sin(t*.32),-.49,.024,.055,.012,black)
  B(x,1.48,-.62,.42,.12,.09,i===4?orange:0x7de7a6,12)
 }
 tafel(k,'WASSERWERK    ·    bar',1.9,2.99,-.65,4.1,.37)
 for(const q of m.props.filter(q=>q.room==='Pumpenraum'&&q.type==='motor')){
  B(q.x,.131,q.z,2.05,.26,1.38,0x92918a,17)
  const x=q.x,z=q.z+.69
  k.halo(x,1.12,z,.63,.63,.64,ox,6)
  for(let i=0;i<3;i++)W(x,1.12,z,x+.282*Math.cos(i*2.094),1.12+.282*Math.sin(i*2.094),z,.039,ox)
 }
 for(const [x,z,offen] of [[17.56,18.75,true],[31,17.62,false]]){
  const v=z+1.04
  B(x,2.22,z,4.12,.18,2.04,offen?slate:gruen,6)
  B(x,1.3,v,2.23,1.71,.09,black,6)
  C(x,1.3,v+.072,1.44,.15,1.44,0x45675f,6,R)
  const rad=k.begin(x,1.3,v+.16)
  for(let n=0;n<8;n++){
   const a=n*P/4
   B(x+.4*Math.cos(a),1.3+.4*Math.sin(a),v+.16,.61,.14,.07,offen?0xaa673e:zink,6,0,0,a+.29)
  }
  k.end()
  C(x,1.3,v+.24,.37,.24,.37,orange,6,R)
  if(offen){
   B(x,2.49,z+.565,2.38,1.55,.14,gruen,6,-.72)
   for(const i of [-1,1])W(x+i,1.85,v,x+i,2.85,z+.19,.057,steel)
  }else{
   for(let j=-8;j<=8;j++)B(x+j*.119,1.3,v+.34,.038,1.65,.046,steel,6)
   for(let j=-3;j<=3;j++)B(x,1.3+j*.236,v+.35,2.1,.039,.044,steel,6)
   bewegt.push((s,o)=>{if(Math.abs(s.p.x-x)<42&&Math.abs(s.p.z-z)<36)rad.rotation.z=o?.motion?0:-s.t*3.08})
  }
  tafel(k,offen?'M 1   /   WARTUNG':'M 2   /   BETRIEB',x,2.175,v+.115,2.32,.26,0,offen?ox:gruen)
 }
 // Durchlaufende verzinkte Kabelwanne bis zur Schaltwarte.
 for(const z of [24.1,24.57])B(27,3.86,z,41,.25,.12,zink,6)
 for(let x=7;x<48;x+=1.15)B(x,3.77,24.33,.099,.075,.58,steel)
}

function fernsehwerk(k,m){
 const {box:B,cyl:C,wire:W}=k
 tafel(k,'←  SCHNITT  /  ARCHIV',66.87,2.94,27.01,3.64,.41,-R)
 tafel(k,'REGIE  /  LIFT  ↑',66.87,2.39,27.01,3.64,.42,-R,charcoal)
 // Aufgelegte Matten und Gummileitungen sind flach. Die lose Ecke ist
 // nur ein Bildteil und erzeugt keine eigene Kante für die Bewegung.
 for(const [x,z,w,d] of [[82,27,34,1.16],[108,27,18,1.16],[109,6,1.13,43],[128,-16,42,1.16]]){
  B(x,.018,z,w,.036,d,0x252c2e,7)
  for(const t of [-.36,-.12,.16,.32]){
   B(x+(d>w?t:0),.059,z+(w>d?t:0),w>d?w:.058,.054,d>w?d:.058,black)
  }
  for(let a=1;a<Math.max(w,d);a+=3.1)B(x+(w>d?a-w/2:0),.086,z+(d>w?a-d/2:0),w>d?.18:w,.036,d>w?.18:d,0x515752,7)
 }
 B(100.1,.093,27.42,.67,.037,.38,0x2a3031,7,.28)
 for(const z of [16.51,-8]){
  for(const j of [-1,1])B(109+j*1.76,1.57,z,.139,3.14,.19,zink,6)
  B(109,3.13,z,3.64,.19,.28,slate,6)
 }
 tafel(k,'SCHALTSTELLE   17',101.44,2.54,16.63,5.92,.49,0,0x62756f)
 B(103.7,2.25,16.75,.76,3.87,.26,slate,6)
 for(let i=0;i<4;i++)C(103.45+.15*i,2.24,16.93,.119,3.83,.119,black)
 const bern=sendung(k,0)
 for(const b of m.props.filter(filmgeraet)){
  const {x,z,type,room}=b,archiv=type==='koffer',a=archiv?P:0,j=archiv?-1:1
  const h=archiv?1.345:type==='fern'?1.81:1.47,w=archiv?1.05:type==='fern'?1.88:1.38
  const tiefe=z+(archiv?.19:type==='fern'?-.22:.22)
  if(archiv){
   B(x,.973,z,1.51,.087,.73,steel,6)
   B(x,.998,z-.224,1.47,.077,.57,black,6)
   for(const u of [-.43,0,.43]){
    C(x+u,1.073,z-.255,.364,.078,.364,slate,6)
    C(x+u,1.117,z-.255,.144,.018,.144,paper)
   }
   for(const t of [-1,1])B(x+.705*t,1.324,z+.219,.063,.75,.089,zink)
  }else{
   B(x,h-.29,tiefe,.19,.69,.127,steel)
   W(x,.81,z,x,.074,z+1.05,.063,black)
  }
  B(x,h,tiefe,w+.12,w*.5625+.104,.117,black,6)
  k.poster(bern,x,h,tiefe+j*.067,w,w*.5625,a)
  tafel(k,'BERN   /   MORGEN   ·   09.40',x,h+w*.281+.131,tiefe+j*.073,w+.12,.178,a,ox)
  B(x,h-w*.281-.033,tiefe+j*.079,.26,.028,.021,eis,12)
  if(room==='Schnittplatz')B(x,2.62,z-.43,2.6,.076,.22,0xaec7d1,12)
 }
 for(const b of m.props)if(b.room==='Filmarchiv'&&b.type==='regal'&&b.z>-22){
  B(b.x,.073,b.z,.51,.129,1.31,steel,6)
  for(const j of [-1,1])C(b.x,.098,b.z+.523*j,.192,.447,.192,black,0,0,0,R)
 }
}

export function maschinenbild(k,m,bewegt){
 const {x,y,z}=schalter
 tafel(k,'NOTSTROM   /   STEG',x,y+.41,z,.78,.13,0,charcoal)
 for(const an of [false,true]){
  const gruppe=k.begin(x,y,z)
  k.box(x,y+.19,z,.45,.068,.03,an?0x65ffaf:orange,12)
  k.box(x,y+(an?.06:-.1),z+.04,.27,.074,.09,paper,6)
  k.end()
  bewegt.push(s=>{gruppe.visible=!!s.sw.umleitung===an})
 }
 stollen(k,m)
 maschinen(k,m,bewegt)
 fernsehwerk(k,m)
}

// Die Steinlaibung fasst die nachträglich eingeschobene Stahlzarge ein.
// Die schräge Ablufttreppe mündet nördlich neben dem Widerlager.
export function bergportal(k,c,bewegt){
 const {box:B,cyl:C,ell:E}=k
 Object.assign(c,{sky:0x5587ab,fog:0xc9dde3,sun:0xffedc9})
 const granit=[0x697476,0x4b595e,0x748184,0x586165,0x5c6a6d]
 B(222.03,19.79,27,2.48,5.68,15.58,0x353f43,17)
 // Das zweite Mundloch trifft die Front schräg. Die Futterwand reicht
 // seitlich bis an den Stollen, der Sturz sitzt oberhalb seiner Decke.
 B(223.21,14.21,19.22,.72,4.58,1.28,0x4d5555,17)
 B(223.21,14.21,12.07,.72,4.58,1.27,0x525e5e,17)
 B(223.23,16.71,15.62,1.02,1.12,7.03,0x555e5d,17)
 B(223.82,16.11,15.63,.31,.24,6.15,slate,6)
 // Die Stollenachse verschiebt sich je Meter Tiefe um 0,88 m.
 for(let n=0;n<4;n++){
  const x=223.85-n*.25,z=15.59+(x-224)*43/49
  for(const j of [-1,1])B(x,14.04,z+j*2.95,.28,4.13,.55,slate,6)
  B(x,15.96,z,.28,.37,5.92,slate,6)
 }
 tafel(k,'ABLUFT    /    02',223.82,16.66,15.65,3.68,.5,R,gruen)
 for(const j of [-1,1]){
  const z=27+j*5.02
  B(223.8,14.4,z,.35,4.8,.32,slate,6)
  for(let i=0;i<7;i++)C(224,12.43+i*.66,z,.091,.12,.091,light,6,0,0,R)
  B(223.74,15.09,z,.44,.229,1.01,0x455458,6,0,0,-j*.12)
  if(j===1)for(let i=0;i<3;i++)B(220.4+i*1.26,16.62,27,.28,.29,9.86,zink,6)
  for(let i=0;i<7;i++){
   const w=1.14+.23*(i%2)
   B(223.39,12.25+i*.495,z+j*w/2,.97,.479,w,granit[(i+2)%5],17)
  }
  for(let i=0;i<9;i++){
   const x=218.4-3.8*(i%3),Z=27+j*(12.2+2.71*Math.floor(i/3))
   felsen(k,x,j<0?17.75:10.9,Z,8.24+i%2,12+i%4,10.7+i%3,true)
  }
  for(let i=0;i<5;i++){
   const x=231.7+i*3.87
   E(x,11.97,27+j*(11.76+.45*Math.sin(i)),4.88,.58+.18*(i%2),3.17,0xd6e7ef,21)
  }
  for(const x of [222,236,252,266])k.flat(x,12.04,27+j*1.02,14.02,.355,0x343d43,4)
 }
 // Versetzte Lagerfugen. Der Anfang jedes Kurses folgt dem Bogenradius.
 for(let i=0;i<14;i++){
  const h=12.376+i*.753
  for(const j of [-1,1]){
   let start=h<15.47?5.36:Math.sqrt(Math.max(0,5.44**2-(h-15.47)**2))
   const ende=j>0?12.86:h>17?15.5:8.37
   for(let n=0;start<ende-.05;n++){
    const l=Math.min(ende-start,1.18+((i*13+n*23)%15)*.108)
    B(223.37-(i%3)*.031,h,27+j*(start+l*.5),.88,.732,l-.034,granit[(n+i)%5],17)
    if(n===1&&i%3)B(223.825,h-.03,27+j*(start+.29),.022,.736,.21,0x3a4b4d,17)
    start+=l
   }
  }
 }
 for(let i=0;i<25;i++){
  const a=(i+.5)*P/25,r=5.58
  B(223.83,15.31+r*Math.sin(a),27+r*Math.cos(a),1.13,i===12?1.48:1.17,.705,
   i===12?0xa6ada9:granit[(i*7)%5],17,R-a)
 }
 B(223.96,16.77,27,.29,.36,10.39,slate,6)
 tafel(k,'SONNRAIN    /    B',224.16,17.69,27,6.78,.72,R,charcoal)
 for(let i=-2;i<=2;i++)felsen(k,217.2,22.76,27+i*5.7,14,13+3*Math.cos(4*i),14,true)
 // Das Ende der Kolonne liegt jenseits der vorhandenen Passsperre. Ein
 // fahrender Kleinbus verschwindet in der gedeckten Galerie der Passstrasse.
 const x=255,z=27.9,wagen=k.begin(x,12,z)
 B(x,12.89,z,5.46,1.03,2.2,0x27485a,6)
 B(x,13.92,z,5.32,1.23,2.13,0xd4d8d2,6)
 B(x-2.681,14.03,z,.057,.71,1.93,0x25333d,8)
 for(const j of [-1,1]){
  for(const v of [-1.62,1.68])C(x+v,12.39,z+j*1.04,.79,.3,.79,black,0,R)
  for(let i=0;i<4;i++)B(x-1.91+i*1.25,14.02,z+j*1.073,1.14,.71,.044,0x233944,6)
  B(x-2.752,12.88,z+j*.93,.064,.37,.166,0xef3b21,12)
  E(x-2.53,13.99,z+.5*j,.314,.443,.34,0xc9966c)
 }
 tafel(k,'TV   /   CREW',x-2.755,13.19,z,1.29,.33,-R,0xf6edda,black)
 k.end()
 let folge,beginn
 bewegt.push(s=>{
  if(folge!==s.sw){folge=s.sw;beginn=null}
  if(beginn==null&&s.p.x>205&&s.p.y>8)beginn=s.t
  const t=beginn==null?0:Math.max(0,s.t-beginn)
  wagen.visible=t<10.5
  if(wagen.visible)wagen.position.x=x+.2*t*t
 })
}
