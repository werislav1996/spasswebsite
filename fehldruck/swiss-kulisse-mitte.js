import {black,charcoal,slate,steel,light,paper,white,red,ox,petrol} from './world-ink.js'
import {felsen,baum,huette} from './swiss-kulisse-orte.js'
import {sendung,teilbild} from './swiss-requisiten-bild.js'
const P=Math.PI,R=P/2,honig=0xf4af36,see=0x244653,messing=0xd8aa61,ziegel=0x834130

export function signaltafel(k,bewegt,x,y,z,A,w){
 const ka=Math.cos(A),sa=Math.sin(A),h=w*.5625
 k.box(x,y,z,w+.19,h+.16,.175,black,0,0,A)
 const bilder=[]
 for(let i=0;i<3;i++){
  const g=k.begin(x,y,z)
  k.poster(sendung(k,i),x+.16*sa,y,z+.16*ka,w,h,A)
  k.end();bilder.push(g)
 }
 const pegel=[]
 for(let i=0;i<3;i++){
  const g=k.begin(x,y,z),u=(i-1)*w/3
  k.box(x+u*ka+.18*sa,y-h*.468,z-u*sa+.18*ka,w*.321,.057,.02,petrol,12,0,A)
  k.end();pegel.push(g)
 }
 bewegt.push(s=>{
  const q=s.sw.signal
  const frame=teilbild(s)
  for(let i=0;i<3;i++){bilder[i].visible=frame===i;pegel[i].visible=q>i/3}
 })
}
function luzern(k,m,bewegt,stadt){
 const {box:B,cyl:C,wire:W,sign:S}=k
 // Stegbohlen, Pfähle, Weiden und eine Segeljolle unterhalb des historischen Kais.
 for(const s of [-1,1]){
  for(let j=0;j<6;j++){
   const X=-236+s*4.87,Z=-130+j*3.93
   if(s===1&&j>3)continue
   C(X,.35,Z,.271,1.61,.271,0x754935)
   C(X,.683,Z,.314,.162,.314,0xede4c7)
   if(j<3)W(X,.733,Z,X,.733,Z+3.93,.041,0xb7ab83)
  }
 }
 for(let j=0;j<24;j++)B(-236,.012,-129.95+.85*j,9.65,.023,.824,0x916244,19)
 for(const [x,z] of [[-221,-133],[-237,-140],[-250,-132],[-247,-111]]){
  k.ell(x,-.31,z,3.36,1.7,9.4,0xb2c4c9);k.ell(x,.16,z,2.65,.67,7.4,0x664632)
  C(x,4.93,z-.4,.085,9.15,.085,white)
  W(x,9.24,z-.4,x,.323,z+4.49,.034,charcoal)
  for(let j=0;j<7;j++)B(x,1.477+j*.95,z+1.257-j*.221,.08,.963,3.26-j*.433,j===3?ox:paper)
 }
 for(let j=0;j<7;j++){
  B(-200,1.73,-129+j*5.26,1.89,4.37,1.33,0x88715d,2)
  if(j%2){C(-199.63,6.38,-130+j*5.26,.146,5.17,.146,charcoal);C(-199.63,8.93,-130+j*5.26,.48,.75,.48,0xffde9c,12)}
 }
 // Erhöhte Altstadt auf der Nordseite, Uferböschung, Gewölbe und Brückenturm.
 for(const [x,z,w,d] of [[-148,-146,107,27],[-128,-95,140,56],[-111,-48,139,32],[-38,-148,131,74],[8,-42,37,25],[92,14,49,72],[132,139.8,147,43.4],[168,108,74,23]]){
  B(x,1.418,z,w,4.87,d,0x7b7564,17)
  B(x,3.858,z,w+.16,.13,d+.16,0x958d79,22)
 }
 for(let i=0;i<13;i++){
  stadt(k,-219+i*12.86,-1,-209,12.79,15+i%3*3,15.3,[0xc99661,0xb08766,0x9d7657,0x95785d][i%4],[2],true)
  stadt(k,-241+i*12.5,-1,-4,12.4,12+i%3*3,12.1,[0xd5b998,0xb38b69,0xcca982][i%3],[0,2],true)
 }
 for(let j=0;j<7;j++)stadt(k,131+j*13.7,-1,26,13.24,13+j%2*4,15,0xb99c74,[0,2],true)
 // Die Bogensteine werden radial gesetzt. Kein Balken ragt in den Kaiweg.
 for(let j=0;j<4;j++){
  for(let i=0;i<=17;i++){
   const a=P*i/17
   B(6+j*12+5.8*Math.cos(a),-.91+4.13*Math.sin(a),32.02,1.29,.883,1.4,0xa39178,0,0,0,a-P/2)
  }
  B(j*12+.16,1.4,32.37,.73,5.32,1.28,0x847666,17)
 }
 C(-26,7.4,67,13,17,13,0x926f52,2)
 k.shaft(-26,21.68,67,16,13,16,0x61332e)
 for(let i=0;i<8;i++)B(-26+6.48*Math.sin(i*P/4),12.37,67+6.48*Math.cos(i*P/4),1.75,2.76,.15,black,0,0,i*P/4)
 for(const a of [m.nodes.Arkaden,m.nodes['Alte Markthalle'],m.nodes.Zollhalle]){
  for(let i=0;i<7;i++)B(a.x-a.w*.409+i*a.w*.136,a.y+a.h+.783,a.z,2.23,1.72,a.d-1,ziegel,6,0,0,-.17)
 }
 const kabelei=[[19.72,4.8,13.81],[20.77,4.12,14.62],[20.94,4.019,16.44],[22.59,4.018,16.76],[23.93,4.02,16]]
 for(let i=1;i<kabelei.length;i++)W(...kabelei[i-1],...kabelei[i],.064,ox)
 B(24,4.021,16,1.82,.04,1.12,slate,7)
 S('BILDEINSPEISUNG',24,4.051,16,1.49,.237,0,paper,ox,0,-R)
 // Die Sicht vom Standplatz fällt auf die Anzeige des tatsächlichen Bildwagens.
 signaltafel(k,bewegt,19.01,7.65,12.19,.99,3.18)
 B(19,6.9,12.19,.143,1.12,.15,steel)
 B(89,8.32,72,21,.34,14,slate,6)
 for(const i of [-1,1])for(const j of [-1,1])B(89+i*10,6.06,72+j*6.66,.24,4.12,.24,slate)
}
function seeufer(k,m,c,bewegt,stadt){
 const {box:B,cyl:C,wire:W,sign:S}=k
 // Form der Ufer nach den zwei Fahrtbereichen. Die Wasserfläche ist das
 // Sichtdatum aller vier Boote und liegt unmittelbar unter ihrer Wasserlinie.
 B(1630,-.224,40,7440,.41,5190,see,20)
 B(-210,-1,-5,445,1.72,203,0x727674,5)
 B(3100,-1,0,674,1.72,289,0x7d8071,5)
 for(let i=0;i<18;i++){
  const x=-201+i*12.9
  stadt(k,x,-.81,86,12.76,10+(i%4)*3,14.1,[0x927761,0x8e8174,0xb69f80][i%3],[0,2],true)
 }
 // Inseln mit Bootshäusern und unregelmässigen Felsbändern.
 const inseln=[[165,267,127,105],[430,429,209,142],[736,257,187,104],[918,-78,102,62],[1269,489,452,181],[1951,728,310,193],[2340,856,189,79],[2710,638,245,102],[3096,422,213,74],[3410,96,211,133],[2793,-451,337,185]]
 for(const [x,z,w,d] of inseln){
  k.ell(x,-2,z,w,23,d,0x4d6951,17)
  for(let i=0;i<16;i++){
   const a=i*P/8,u=x+Math.cos(a)*w*.29,v=z+Math.sin(a)*d*.28
   baum(k,u,5,v,1.78+k.random())
  }
  huette(k,x,8,z);huette(k,x+19,7,z+8)
 }
 // Diese Nase steht zwischen beiden Seen, seitlich des Flugkorridors.
 for(const [x,z,r,h,d] of [[1440,75,238,167,168],[1395,132,243,99,243],[1470,203,228,116,194],[1510,312,174,63,297],[1518,11,146,75,99],[1920,-300,341,183,292]]){
  felsen(k,x,-33,z,r,h,d)
 }
 for(let i=0;i<22;i++)for(const v of [-1,1]){
  const x=-386+i*195,z=v*(804+245*Math.cos(i*.51))
  if(v===1&&x>2000)continue
  felsen(k,x,-51,z,448,181+143*k.random(),346,i%4===1)
 }
 for(let i=0;i<21;i++)C(382+i*5,.478,69+Math.cos(i*.58)*5,.34,1.46,.34,0x78925a)
 for(const x of [2726,2767,2822,2852])for(const side of [-1,1]){
  B(x,-.86,side*35,18,1.31,5,0x685440)
  for(let i=-2;i<=2;i++)C(x+3.7*i,.41,side*36,.35,1.26,.35,0x533a2c)
 }
 for(const num of [-1,1])for(const x of [2790,2840,2890]){
  B(x,17,104*num,2.77,34,2.77,0xa27934,6);B(x,34,104*num,54,1.47,1.87,honig,11)
  W(x,39,104*num,x-20,34,104*num,.157,charcoal)
  W(x,39,104*num,x+23,34,104*num,.157,charcoal)
 }
 // Der Brückenkran läuft oberhalb der Stützen in derselben Werfthalle.
 const q=m.nodes.Werfthalle
 for(const i of [-1,1])B(q.x,8.09,q.z+6.65*i,35,.32,.33,slate)
 const kran=k.begin(q.x,0,q.z)
 B(q.x,7.65,q.z,1.39,.66,14.12,honig,11)
 for(const i of [-1,1])W(q.x+.196*i,7.33,q.z,q.x+.196*i,4.176,q.z,.037,black)
 k.halo(q.x,3.991,q.z,.464,.464,.464,honig)
 k.end();bewegt.push(s=>kran.position.x=q.x+9.75*Math.sin(s.t*.112))
 for(const a of [m.nodes.Seeausflug,m.nodes.Landefeld]){
  C(a.x,a.y+.011,a.z,13.4,.027,13.4,0x51625a,5)
  k.halo(a.x,a.y+.042,a.z,12.12,12.12,.27,paper,0,R)
  S('H',a.x,a.y+.073,a.z,5.31,5.31,0,paper,null,0,-R)
 }
 B(2880,5.13,84,32,.65,15,slate,5)
 S('WERFT    •    7',2900,7.6,4,10,1.38,-R,white,0x354955)
}
function galerien(k,m){
 const {box:B,cyl:C,wire:W,sign:S}=k
 for(const {a,b,kind,w} of m.ways){
  if(!['road','walk','tunnel','stairs'].includes(kind)||a.code||b.code)continue
  const dx=b.x-a.x,dz=b.z-a.z,dy=b.y-a.y,L=Math.hypot(dx,dz)
  if(L<12)continue
  const pos=(s,u,y)=>[a.x+u*dx/L+s*dz/L,a.y+u*dy/L+y,a.z+u*dz/L-s*dx/L]
  const angle=Math.atan2(dx,dz),pitch=-Math.atan2(dy,L)
  const Bogen=(s,t,y,W,H,D,f,art=0,rot=pitch)=>B(...pos(s,t,y),W,H,D,f,art,rot,angle)
  // Stärke und Ansatz der Krone folgen der sichtbaren Fahrbahn.
  // Die letzten Meter an einer Verzweigung teilen sich ein niedrigeres Widerlager.
  const an=a.name==='Gischt'?13:0,ab=b.name==='Steig'?12:b.name==='Gischt'&&kind==='stairs'?13:0
  if(L>an+ab)Bogen(0,(L+an-ab)*.5,-1.06,w+.133,1.98,Math.hypot(dy,L)*(1-(an+ab)/L),0x756f64,2)
  for(let j=5;j<L;j+=11.8){
   const [x,y,z]=pos(0,j,0)
   const h=y+30
   B(x,y-h*.5-1.86,z,w*.72,h,3.41,0x75695d,17,0,angle)
   B(x,y-3.04,z,w+.62,1.96,5.91,0x8a7e6d,2,0,angle)
   if(kind==='road'&&j<L-5){
    for(const i of [-1,1])Bogen(i*w*.495,j,.276,.274,.638,12.01,0x97846b,2)
   }
  }
  if(a.name!=='Unteres Portal'||kind!=='road')continue
  // Auskragende Lawinengalerie. Links gegen den Felsen, rechts freie
  // Ausblicke zur Reuss zwischen den einzelnen schrägen Rippen.
  const V=w*.5+.293
  Bogen(-V,34,3.19,.887,6.75,48.23,0x897d69,2)
  Bogen(0,34,6.77,w+1.57,.91,48.2,0x76766c,17)
  for(let i=0;i<8;i++){
   const u=10.44+i*6.66
   Bogen(V,u,3.16,.79,6.61,.91,0x897d69,2,0)
   Bogen(0,u,6.21,w+.92,.619,.918,slate)
   Bogen(0,u,5.79,3.17,.2,.48,0xffeabe,12)
   W(...pos(V,u,4.018),...pos(V-2.63,u,6.01),.302,steel,'beam')
   for(const s of [-1,1]){
    Bogen(s*V,u,1.142,.85,.754,.988,0xe3ac37,11,0)
    Bogen(s*V,u,.323,.91,.597,1.127,slate,5,0)
   }
  }
  Bogen(0,9.98,6.22,w+1.48,1.87,.63,0x70695f,17,0)
  S('SCHÖLLENEN  ·  WERK  B',...pos(-3.17,9.61,6.16),3.24,.42,angle+P,paper,slate)
  for(const side of [-1,1])C(...pos(side*(V-.746),9.53,6.23),.361,.246,.361,honig,12,R,angle)
  for(let u=9;u<=53;u+=5.5){
   const [x,y,z]=pos(-11.91,u,0)
   felsen(k,x,y-12,z,13,18+6*k.random(),11)
   const q=pos(14.82,u,0)
   felsen(k,q[0],q[1]-17,q[2],17,16,14)
   baum(k,q[0],q[1]-3.7,q[2],.91+.451*k.random())
  }
 }
 const q=m.nodes.Festungstor
 B(q.x+15,q.y+4,q.z,4.63,10.1,14.52,slate,17)
 for(let i=-4;i<=4;i++)B(q.x+12.65,q.y+4,q.z+i*1.114,.31,8.1,.973,0x3e5551,6)
 B(q.x+12.4,q.y+2,q.z,.22,.45,10.19,honig,11)
 B(q.x+12.4,q.y+5.33,q.z,.19,.074,6.6,0xffe6bd,12)
}
function schlucht(k,m,c){
 galerien(k,m)
 const {box:B,cyl:C,wire:W,sign:S}=k
 for(const [x,z,w,h,d] of [[-335,4,112,114,343],[-291,-105,94,89,70],[-168,-158,172,163,87],[-129,8,71,64,70],[-33,-57,128,84,63],[14,77,83,85,58],[158,125,148,97,92],[42,-89,74,94,199],[251,39,44,103,69],[305,-37,40,97,73],[356,45,221,104,109],[219,-189,141,181,76],[380,-213,156,193,75],[447,-74,54,194,151]]){
  felsen(k,x,-38,z,w,h,d,true)
 }
 for(let i=0;i<11;i++){
  felsen(k,-298+i*62,-42,219,123,108+k.random()*82,137,true)
  felsen(k,-289+i*62,-42,-288,126,138+k.random()*74,143,true)
 }
 // Ein durchgehender Mauerbogen trägt den Oberbau auf beiden Talseiten.
 for(let i=0;i<35;i++){
  const a=P*(i+.5)/35
  for(const z of [12.4,21.35]){
   const y=-.12+33.32*Math.sin(a)
   B(92+31*Math.cos(a),y,z,3.19,2.36,.723,0x897866,2,0,0,a-P*.5)
   if(i%3===0)B(92+31*Math.cos(a),(y+35.58)*.5,z,.919,35.58-y,.723,0x7a7066,2)
  }
 }
 B(92,35.338,16.875,64,.97,9.31,0x847a6a,2)
 for(const i of [-1,1]){
  B(92,36.37,16.875+4.53*i,64,.727,.22,0x867867,2)
  for(let j=0;j<12;j++)B(62+j*5.4,36.756,16.875+4.53*i,.27,.078,.265,light)
 }
 // Todwasser und Gischt unter den tatsächlich bespielten Läufen.
 for(let i=0;i<24;i++){
  const x=89+5.91*Math.sin(i*3.14+.141*i)
  k.ell(x,.161,4*i-46,3.4,.85,6.271,i%3?0x9cb9b7:0x849c9f,17)
 }
 const f=m.nodes.Festungstor
 for(const s of [-1,1])B(f.x+12,f.y+5,f.z+s*14,8,10,5.32,0x5b6762,5)
 B(f.x+12,f.y+9.83,f.z,8,3.62,32,0x5b6762,5)
 S('SONNRAIN    /    08',f.x+7.94,f.y+9.45,f.z,12.4,1.54,-R,paper,charcoal)
}
function festung(k,m,c,bewegt){
 const {box:B,cyl:C,wire:W,sign:S}=k
 // Hoher, geschlossener Förderraum mit Wartungsschächten. Auf der Westseite
 // steht das Tor zum Regieraum auf 0 m, im Osten der Ausstieg auf 12 m.
 for(const z of [17.21,36.79]){
  B(160,8.69,z,23,18.07,.46,0x6f7777,17)
  for(let j=0;j<6;j++){
   const x=149.43+j*4.216
   B(x,8.73,z+(z>30?-.25:.25),.236,17.482,.31,0x3c4546,6)
   for(const y of [1.24,13.24])B(x,y,z+(z>30?-.27:.27),.268,.74,.355,0xe1a634,11)
  }
  for(const y of [3.4,7.51,11.72,15.76]){
   B(160,y,z+(z>30?-.31:.31),22.03,.159,.235,slate)
   B(160,y-.137,z+(z>30?-.31:.31),3.13,.089,.227,0xcde4dd,12)
  }
 }
 B(160,17.87,27,23.32,.41,20.07,slate,6)
 for(const wall of [-1,1]){
  const x=160+wall*11.26,top=wall>0?12:0
  for(const s of [-1,1])B(x,8.81,27+s*6.61,.44,17.67,5.66,0x647371,17)
  B(x,wall>0?5.95:11.43,27,.44,wall>0?12.11:12.84,7.76,0x767f75,17)
  S(wall>0?'02  /  BERGPORTAL':'01  /  REGIE',x-wall*.29,top+4.02,27,4.68,.63,-wall*R,paper,0x28544e)
 }
 for(let i=0;i<7;i++)C(162.43+i*.764,8.339,18.14,.46,17.19,.46,i%3?steel:ox)
 B(123,8.2,-47,189,21,3.82,0x68716a,17)
 B(109,8.41,49,181,20.83,2.17,0x68716a,17)
 B(114,20.03,-4,188,.42,107,0x454a47,17)
 // Rohrregister laufen oberhalb des Wartungsstegs, Rücklauf tief am Schaltfeld.
 for(const i of [0,1,2,3]){
  C(24,6.9,2.5+i*1.2,.57,45,.57,[steel,ox,0x397c6d,slate][i],0,0,0,R)
  for(const x of [7,14,21,28,35,42])C(x,6.9,2.5+i*1.2,.723,.122,.723,black,0,0,0,R)
 }
 for(const q of [m.nodes.Wasserwerk,m.nodes.Pumpenraum,m.nodes.Kabelgang,m.nodes.Maschinensaal,m.nodes.Schaltgang]){
  C(q.x,7,q.z,1.89,.232,1.89,black)
  const lauf=k.begin(q.x,6.74,q.z)
  for(let i=0;i<4;i++)B(q.x+.43*Math.cos(i*R),6.74,q.z+.43*Math.sin(i*R),.81,.06,.227,slate,0,0,-i*R)
  k.end();bewegt.push(s=>lauf.rotation.y=s.t*2.61)
 }
 const st=m.nodes.Schnittplatz
 signaltafel(k,bewegt,st.x,st.y+2.8,st.z-st.d*.5+.16,0,3.91)
 S('BERN   •   ÜBERGABE   /   09.40',st.x,st.y+1.34,st.z-st.d*.5+.19,4.64,.48,0,paper,ox)
 for(const r of [m.nodes.Druckschleuse,m.nodes.Prüfstand,m.nodes.Schlaftrakt,m.nodes.Kantine]){
  for(const i of [-1,1])B(r.x+i*r.w*.46,r.y+3.456,r.z,.152,.155,r.d,0x346a51)
 }
}
export function mitte(k,m,c,bewegt,stadt){
 if(m.n===5)luzern(k,m,bewegt,stadt)
 if(m.n===6)seeufer(k,m,c,bewegt,stadt)
 if(m.n===7)schlucht(k,m,c)
 if(m.n===8)festung(k,m,c,bewegt)
}
