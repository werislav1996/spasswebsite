// Alle Masse beziehen sich auf die gemeinsame Position der Wagenkästen.
// Die Dachplatten und vier Treppen erzeugt die allgemeine Geschossdarstellung.
import {black,charcoal,slate,steel,light,paper,white,red,ox,petrol} from './world-ink.js'
import {bahn,wagen,luken} from './gueterzug.js'
import {tunnelBand,tunnelVorlauf} from './soundscape.js'
const P=Math.PI,R=P/2,gold=0xe8b747,blau=0x214559,gruen=0x285249,holz=0x845132
export function zugTeil(k,b){
 const {kind,x,y,z,w,h,d}=b,{box,sign,wire,cyl,halo}=k
 const j=x<bahn.mitte?1:-1
 if(kind==='zugbank'){
  box(x,.27,z,w,.52,d,holz,14)
  box(x,.56,z,w,.12,d,gruen)
  box(x-j*w*.43,.74,z,.13,.41,d,gruen)
  for(const n of [-1,0,1])box(x,.612,z+n*d/3,w,.026,.03,black)
 }else if(kind==='zugwerkbank'||kind==='zugpost'){
  box(x,y,z,w,h,d,kind==='zugwerkbank'?gruen:holz,14)
  box(x,h-.06,z,w+.04,.12,d+.02,steel,6)
  const X=x+j*(w/2+.021)
  for(let i=-1;i<=1;i++){
   box(X,.43,z+i*.58,.036,.64,.53,blau)
   box(X+j*.026,.65,z+i*.58,.042,.048,.25,steel)
  }
  if(kind==='zugwerkbank'){
   box(.175,1.8,z,.1,1.38,2.9,blau,10)
   for(let n=0;n<5;n++){
    const Z=z-.92+.45*n
    wire(.27,1.51,Z,.27,2.1,Z,.083,steel)
    cyl(.27,2.11,Z,.22,.084,.22,n%2?gold:ox,0,0,0,R)
   }
   box(x,1.09,z+1.22,.55,.37,.65,ox,6)
   for(const i of [-1,1])box(x+i*.14,1.32,z+1.22,.13,.14,.48,steel)
   sign('WERKZEUG   /   07',.263,2.32,z,2.47,.25,R,paper,blau)
  }else{
   for(const n of [-1,0,1]){
    box(x,1.09,z+.63*n,.84,.35,.55,n===0?paper:holz,14)
    box(x,1.095,z+.63*n,.847,.361,.058,ox)
    box(x+.15,1.274,z+.63*n-.141,.23,.017,.15,white)
   }
  }
 }else if(kind==='zugbremse'){
  box(x,y,z,w,h,d,gruen,6)
  for(const n of [-1,1]){
   const Z=z+n*.64
   cyl(1.24,.91,Z,.42,.14,.42,black,0,0,0,R)
   cyl(1.32,.91,Z,.345,.03,.345,paper,0,0,0,R)
   wire(1.35,.91,Z,1.35,1.04,Z-.096*n,.035,ox)
  }
  cyl(.73,1.52,z,.107,.58,.107,steel)
  halo(.73,1.79,z,.9,.9,.74,red,0,R)
  for(let i=0;i<3;i++)box(.73,1.79,z,.84,.074,.067,ox,0,0,P*i/3)
  sign('BREMSE  /  4,9 BAR',1.23,.38,z,1.72,.21,R,paper,black)
 }else if(kind==='zugluefter'){
  box(x,y,z,w,h,d,slate,6)
  box(x,y+h*.48,z,w+.036,.069,d+.036,steel)
  for(let n=0;n<6;n++)box(x,y-.32+.118*n,z+d/2+.019,w-.28,.061,.047,black)
  for(const a of [-1,1])box(x+a*w*.43,y,z,.078,h+.12,d+.052,gold,11)
 }else return false
 return true
}
export function zugBild(k,moving,lauf){
 const {box,cyl,wire,begin,end,sign,flat}=k
 const {mitte:x,breite:w,kupplung:ab,ende:d,dach:y}=bahn
 // Zwischen den Wagen sind die gelben Stahlbleche kürzer als ein Schritt.
 // Jedes Schott setzt die Nummer, einen anderen Farbstreifen und Handläufe fort.
 box(x,-1.31,d/2,85,.29,560,0x303b39,4)
 for(const a of [-1,1])box(x+.82*a,-1.07,d/2,.13,.23,540,steel)
 function untergestell(a,b,farbe){
  const z=(a+b)/2,L=b-a
  box(x,-.19,z,w,.38,L-.057,0x735640,14)
  box(x,-.54,z,w-.33,.36,L-.61,black)
  for(const j of [-1,1]){
   const X=x+j*(x-.13)
   box(X,.66,z,.12,.69,L-.18,farbe,6)
   box(X,1.063,z,.19,.09,L-.09,gold)
   box(X,2.33,z,.16,.12,L-.09,farbe)
   for(let i=0;i<L;i+=3)box(X,1.51,a+i+.19,.19,2.94,.15,charcoal)
   for(const n of [-1,1])for(const o of [-1,1])
    cyl(x+j*.91,-.69,z+n*(L*.5-2.09)+o*.69,.78,.18,.78,black,0,0,0,R)
  }
 }
 for(const [i,name] of wagen.entries()){
  const a=i*24,b=a+24,farbe=[blau,gruen,ox,blau,holz,ox,gruen,blau][i]
  untergestell(a,b,farbe)
  // Stempel und Innenbeschriftung verwenden dieselbe Wagennummer. Neben
  // den offenen Luken liegt die Schablone auf dem linken Laufblech.
  const nr='0'+(i+1)
  sign(nr,1.18,y+.033,b-2.4,1.54,1.28,0,paper,farbe,0,-R)
  sign(name,1.18,y+.033,b-1.48,1.75,.367,0,paper,farbe,0,-R)
  if(i===7)sign(nr+'  /  '+name,x,2.677,b-.17,3.17,.42,P,paper,farbe)
  for(const j of [-1,1]){
   const X=x+j*(x-.23)
   for(let u=1;u<=4;u++){
    const z=a+u*4.8
    box(X,2.8,z,.15,.14,4.64,steel)
    wire(X,.8,z,X,2.5,z,.069,black)
   }
   sign('0'+(i+1)+'   /   '+name,X-j*.063,2.58,a+10,2.8,.27,-j*R,paper,farbe)
   flat(x+j*1.89,.016,a+12,.079,23.72,gold,11)
   if(i>0&&i<7)flat(x+j*1.97,y+.013,a+12,.105,23.85,gold,11)
  }
  if(i){
   flat(x,.021,a,w-.28,.6,black,7)
   for(const dir of [-1,1])flat(x,.032,a+dir*.31,w-.24,.092,gold)
   for(const j of [-1,1])for(let t=-2;t<=2;t++)box(x+j*2.127,1.42,a+t*.11,.19,2.84,.065,black)
  }
  if(i>0&&i<7)for(let n=1;n<6;n++){
   const z=a+n*4,loch=luken.some(([u,v])=>z>u&&z<v)
   flat(loch?1.25:x,y+.008,z,loch?2.48:w,.054,black)
  }
 }
 for(const [a,b,hin] of luken){
  const oben=hin?a:b,j=hin?-1:1
  flat(3.5,y+.023,oben+j*.43,1.93,.53,gold,11)
  sign('↓  INNEN',3.5,y+.038,oben+j*.79,1.72,.44,hin?P:0,black,gold,0,-R)
  // Stationärer Hinweis am Rand der Luke. Im Tunnel bleibt das Signal
  // an. Es richtet sich wie das Profil nach der reduzierten Bewegung.
  const warn=begin()
  for(const dir of [-1,1])box(3.51+dir*.895,y+.05,oben+j*.84,.082,.037,1.6,gold,12)
  sign('TUNNEL',3.5,y+.041,oben+j*1.313,1.61,.38,hin?P:0,white,ox,0,-R)
  end()
  moving.push((s,_,u,o)=>warn.visible=tunnelVorlauf(o.motion?s.t*.16:s.t,oben)<1.8)
 }
 // Der hintere Wagen bewegt Dach, Seiten, Radsätze und die zweite Hälfte
 // der Übergänge in derselben Gruppe. Postnetze folgen derselben Fahrkurve.
 const post=begin(x,0,ab+5)
 untergestell(ab,d,gruen)
 box(x,3.08,ab+5,w,.24,10,gruen,6)
 sign('09',1.18,y+.033,ab+5,1.54,1.28,0,paper,gruen,0,-R)
 sign('POST',1.18,y+.033,ab+5.92,1.75,.367,0,paper,gruen,0,-R)
 box(x,1.48,d,w,2.96,.22,blau,6)
 for(const a of [0,w]){
  box(a,.57,ab+5,.22,1.14,10,gruen,6)
  box(a,1.71,ab+5,.17,1.14,10,0x6c919d,8)
  box(a,2.61,ab+5,.22,.66,10,slate)
 }
 for(const a of bahn.bruecken){
  flat(a,.029,ab+.57,1.68,1.15,gold,11)
  for(let n=0;n<4;n++)flat(a,.038,ab+.11+n*.27,1.69,.079,black)
  // Die Wegmarken rollen mit dem Postabteil zurück.
  for(const z of [194,195.61]){
   for(const j of [-1,1])flat(a+j*.167,.026,z,.456,.087,gold,11,j*-.733)
  }
 }
 box(x,2.89,198,2.81,.104,.36,white,12)
 end();moving.push(s=>post.position.z=ab+5+(s.wagenWeg??0))
 const warn=begin()
 for(const a of bahn.bruecken)box(a,2.55,ab+.19,1.66,.11,.12,red,12)
 end()
 moving.push((s,_,u,o)=>warn.visible=s.trennWarnung!=null&&!s.flags.wagenAb&&(o.flash||s.t%1<.66))
 for(const a of bahn.bruecken){
  flat(a,.022,ab-.52,1.71,1.04,gold,11)
  sign('↑  UMSTIEG',a,2.79,ab+.157,1.63,.29,0,black,gold)
 }
 sign('09  /  POST',x,2.2,ab+.181,.79,.19,0,paper,ox)
 box(x,1.55,1.33,1.09,.63,.31,charcoal)
 sign('MS MÖWE   /   40',x,1.57,1.495,1,.25,0,black,gold)
 for(let i=0;i<8;i++)box(x-.35+.1*i,1.4,1.52,.06,.042,.029,i<5?petrol:gold,12)
 // Tunnelprofile und Signale laufen mit dem Schallfenster aus soundscape.
 // 5,89 m lichte Höhe über dem Boden lassen selbst auf dem Dach Luft.
 for(let n=0;n<3;n++){
  const band=begin()
  for(let i=0;i<10;i++){
   const z=i*8.71
   for(const dir of [-1,1]){
    const X=x+dir*3.94
    box(X,2.31,z,.43,7.96,8.74,0x423c36,2)
    box(X,2.3,z,.62,7.99,.51,charcoal)
    box(X-dir*.39,3.45,z,.21,.21,2.17,gold,12)
   }
   box(x,6.34,z,8.32,.42,8.74,charcoal,2)
   box(x,bahn.tunnel+.15,z,8.34,.3,.53,slate)
  }
  for(let i=0;i<12;i++){
   const z=89+i*7.21,dir=i%2?-1:1,X=x+dir*7.2
   box(X,2.49,z,.33,7.63,.36,holz);box(X,5.66,z,3.59,.24,.23,slate)
   if(i%3===0){
    box(X+dir*8,2,z,8,6,11,0x3b4f58,2)
    for(const j of [-1,0,1])box(X+dir*3.92,2.46,z+3*j,.15,1.28,1.77,gold,12)
   }else for(let j=0;j<4;j++)box(X+dir*4,2.95+j*1.41,z,6-j*1.27,1.99,6-j*1.27,gruen,17,0,j*.54)
   box(X+dir*25,2.6,z,18,14+k.random()*17,21,0x283951,17,0,.12*i)
  }
  end();moving.push((s,_,u,o)=>{band.position.z=tunnelBand(o.motion?s.t*.16:s.t,n)})
 }
 return (camera,s,u,o)=>lauf(k,camera,[1.11,2.2,5.8],[3.32,1.98,3.4],[x,1.47,1.48],u,o)
}
