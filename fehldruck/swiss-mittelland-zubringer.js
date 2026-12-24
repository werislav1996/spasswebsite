import {achse} from './swiss-mittelland-achse.js'
// Längen entlang der vorhandenen Fahrbahnachsen, positive Abstände nach
// rechts. Signale stehen lotrecht, Belag und Randbänder folgen der Neigung.
const weiss=0xf8f7ed,beton=0x968f81,stahl=0x52606a,anthrazit=0x243139,
 gruen=0x106043,blau=0x174b89,gras=0x41573a,licht=0xffdc9b,rot=0xb73526
const R=Math.PI/2

function bruecke(a,t,tafeln){
 const {B,text}=a
 for(const r of [-11.12,11.12]){
  B(t,r,3.74,.26,7.5,.28,stahl,6)
  B(t,r,.49,.61,1.15,.67,beton,17)
 }
 for(const h of [5.2,7.26])B(t,0,h,.24,.18,22.54,stahl,6)
 for(const [r,w,titel,c=gruen] of tafeln){
  B(t-.2,r,6.23,.19,2.26,w,anthrazit,6)
  B(t-.31,r,6.23,.07,2.15,w-.1,weiss)
  text(titel,t-.53,r,6.23,w-.32,1.94,weiss,c)
  B(t-.47,r,5.15,.33,.091,w-.4,stahl,6)
 }
}
function pfeil(a,t,r,seite){
 a.band(t,r,.033,5.8,.018,.25,weiss)
 a.strich(t+2.89,r,t+6,r+seite*1.99,.17)
 a.band(t+4.68,r+seite*1.99,.032,2.79,.021,.25,weiss)
 a.band(t+6,r+seite*1.05,.031,.25,.021,2.09,weiss)
}
function flughafen(k,m,{baum,felsen},bewegt){
 const {box:B,sign:S}=k
 // Die letzte Torreihe bleibt im Spiegel sichtbar. In Richtung Zubringer
 // wechselt das kalte Licht der Parkdecke zu den bernsteinfarbenen Masten.
 for(const s of [-1,1]){
  B(6,1.13,11.14*s,82,3.15,.58,beton,17)
  B(6,2.72,11.14*s,82,.17,.74,stahl,6)
  for(let i=0;i<7;i++){
   const x=-32+i*12
   B(x,3.63,10.99*s,1.08,7.54,1.14,0xa69e91,17)
   B(x,1.67,10.99*s,1.14,.54,1.2,0xc1642d)
   B(x,1.67,10.37*s,.86,.087,.039,weiss,12)
   if(i>5)continue
   B(x+6,4.23,14*s,11.94,3.42,.14,0x435868,6)
   for(const j of [1,3,5,7,9,11])B(x+j,5.14,13.86*s,1.82,1.16,.08,j%3===1?0xb5ddea:0x325064,12)
  }
 }
 B(1,7.64,0,81,.74,29,0x736e64,17)
 for(let j=0;j<=6;j++){
  const x=-32+12*j
  B(x,6.97,0,.78,.68,22.29,beton,17)
  for(const s of [-1,1]){
   B(x,6.56,s*5.3,.47,.13,5.4,0xd5f6ff,12)
   k.flat(x,.022,s*5.3,3.05,8,0x91b6cd,13)
  }
 }
 B(-26,3.1,0,.6,7.5,26,0x4c535c,6)
 for(const s of [-1,1]){
  B(-25.65,3.1,s*5.4,.18,6,8.7,0x657e89,6)
  B(-25.5,3.34,s*5.4,.11,1.21,8.45,0xfadd9b,12)
  for(let j=-3;j<=3;j++)B(-25.38,3.34,s*5.4+j*1.11,.14,1.35,.105,stahl)
 }
 S('ZRH   /   P 6',-25.41,5.39,0,5.3,1.04,R,weiss,blau)

 const {rampe,oben}=m.mittellandWege,an=achse(k,rampe),hoch=achse(k,oben)
 // Die Kameras über beiden Spuren lesen den Flughafenwagen am P6.
 bruecke(an,an.km('Ausfahrt P6'),[[0,14.63,'ZRH   /   P6    ·    Kontrolle',blau]])
 for(const i of [-1,1]){
  an.B(an.km('Ausfahrt P6'),4.64*i,4.82,.62,.46,.53,stahl,6)
  an.B(an.km('Ausfahrt P6')-.322,4.64*i,4.79,.075,.258,.312,anthrazit,6)
  an.B(an.km('Ausfahrt P6')-.37,4.64*i+.061,4.8,.033,.065,.065,rot,12)
 }
 for(const s of [-1,1]){
  for(const x of [16,36,87,115]){
   an.band(x,s*4.7,.026,5.5,.018,.23,weiss)
   for(const i of [-1,1])an.strich(x+.44,s*4.7+i*1.05,x+2.78,s*4.7,.153)
  }
  for(let t=13;t<135;t+=6)if(s<0||t<46||t>102)an.B(t,s*10.29,.67,.48,.11,.08,licht,12)
  // Vorfeldzaun, Lauflichter und Kabeltrasse am Flughafengelände.
  for(let j=52;j<an.km('Betriebsstrasse')-21;j+=7){
   an.B(j,s*15.2,1.33,.11,3.15,.13,stahl)
   an.band(j+3.5,s*15.2,1.3,7,2.75,.07,0x738078,8)
   an.band(j+3.5,s*15.2,2.79,7,.076,.09,stahl)
   if(j%21===10)an.B(j,s*15.2,3,.28,.23,.28,0xf6a94b,12)
  }
  pfeil(an,an.L-69,s*4.65,s);pfeil(an,an.L-31,s*4.65,s)
 }
 bruecke(an,an.L-125,[[-5.08,9.91,'↖  A4  Tunnel'],[5.02,9.58,'Uferstrasse  ↗',blau]])
 bruecke(hoch,118,[[0,13.4,'Limmattal   ↑']])
 bruecke(hoch,hoch.km('Viadukt')-66,[[0,13.3,'A4   Luzern   ↑']])
 const t=an.km('Betriebsstrasse'),q=an.platz(t,0)
 q.B(0,6.79,0,10,.89,109,beton,17)
 for(const s of [-1,1]){
  q.B(0,2.65,17*s,3.6,7.84,1.21,beton,17)
  q.B(s*4.9,7.68,0,.18,.98,109,stahl,6)
  q.B(s*4.89,8.2,0,.21,.11,109,licht,12)
  q.B(0,6.23,s*5,.45,.1,5,licht,12)
 }
 q.B(-5.02,6.78,0,.08,.81,11,blau,6)
 k.sign('BETRIEB   /   CARGO',...q.ort(-5.08,6.78,0),10.89,.72,q.winkel-R,weiss,blau)
 for(const [t,r,h] of [[146,46,14],[212,-49,12],[298,48,15],[324,-61,22],[385,52,11]]){
  const {B,ort,winkel}=an.platz(t,r),s=-Math.sign(r)
  B(0,h/2-3,0,47,h+6,22,0x536169,17)
  B(0,h,0,48,.74,23,anthrazit)
  for(let i=-3;i<=3;i++){
   B(i*6,h-2,11.09*s,5.58,2,.15,i%3===0?0xdbc196:0x253747,12)
   B(i*6,3,11.16*s,4,6,.28,0x34464a,6)
   B(i*6,6.2,11.4*s,3.84,.13,.28,licht,12)
  }
  k.sign('ZRH   /   Fracht',...ort(-23.6,h-2,0),12,1.6,winkel-R,weiss,blau)
 }
 for(let j=0;j<32;j++){
  const u=22+j*5
  hoch.band(u,-11.46,1.47,5,3.41,.26,j%3?0x48695c:0x50776a,6)
  hoch.B(u,-11.46,1.66,.16,4.24,.36,stahl,6)
  hoch.band(u,-11.46,3.45,5,.69,.19,0x567078,8)
  if(j>5&&j%2)baum(k,...hoch.ort(u,18+3*Math.cos(j),-1.12),1.17+.42*Math.cos(j*1.61))
 }
 for(const [x,z,s] of [[310,-142,56],[430,-170,52],[570,-192,55],[744,-227,56],[880,49,52],[1110,-124,64]])felsen(k,x,-4,z,s*2,.47*s,s)
 // Gegenverkehr auf getrennter Fahrbahn. Die Wagen pendeln nie im
 // Sichtfeld um, sondern verschwinden unter den beiden Überdeckungen.
 const von=hoch.km('Westkurve')-40,bis=hoch.km('Hochbogen')-51
 hoch.band((von+bis)/2,-18.4,-.35,bis-von,.56,11.1,0x474849,4)
 for(const seite of [-1,1])hoch.band((von+bis)/2,-18.4+seite*5.3,.34,bis-von,.85,.26,beton,17)
 for(const u of [von,bis]){
  hoch.B(u,-18.4,4.6,33,1.12,12,beton,17)
  hoch.B(u,-18.4,1.97,1,4.6,11,anthrazit)
 }
 for(let j=0;j<5;j++){
  const v=k.begin(0,0,0)
  B(0,.61,0,4.46,1.13,1.91,[0x943226,0x414f57,0x9c9fa4][j%3],6)
  B(0,1.37,0,2.54,.63,1.84,0x23363e,6)
  for(const i of [-1,1])B(-2.24,.71,i*.69,.045,.21,.36,licht,12)
  k.end()
  bewegt.push(s=>{
   const t=bis-(s.t*(19+j%3*3)+j*62)%(bis-von)
   v.visible=t>von+3&&t<bis-3
   v.position.set(...hoch.ort(t,j%2?-16.4:-20,-.04))
   v.rotation.y=hoch.bei(t).winkel
  })
 }
 for(let t=hoch.km('Westkurve');t<hoch.L-35;t+=55){
  hoch.B(t,0,-1.93,3.5,2,19.8,beton,17)
  hoch.B(t,0,-3.22,3.33,.97,14.8,0x716d64,17)
  for(const s of [-1,1])hoch.B(t,s*6.29,-9,2.21,14,1.99,beton,17)
 }
}

function roehre(k,m,{baum,felsen}){
 const ein=achse(k,m.mittellandWege.tunnel)
 ein.band(ein.L/2,0,7.55,ein.L,5.08,28,0x534f47,17)
 ein.band(ein.L/2,0,10.09,ein.L,.59,30,gras,23)
 for(const s of [-1,1]){
  ein.band(ein.L/2,s*12.43,1.63,ein.L,7.42,3.58,beton,17)
  ein.band(ein.L/2,s*10.35,.39,ein.L,.67,.14,0x54575a,17)
  ein.band(ein.L/2,s*10.33,2.69,ein.L,.056,.14,0xd0ccb3)
  for(let t=5;t<ein.L;t+=13){
   ein.B(t,s*10.24,.82,.39,.18,.16,licht,12)
   if(t%104===57){
    ein.B(t,s*10.25,1.88,2.97,2.53,.18,0x285246,6)
    ein.B(t,s*10.11,3.07,2.85,.16,.08,0x88ecae,12)
    ein.B(t,s*10.09,1.69,1.24,1.94,.07,anthrazit,6)
    ein.text('SOS',t-.79,s*9.93,2.51,.79,.44,weiss,gruen)
   }
  }
  for(let t=16;t<ein.L;t+=57){
   const [x,y,z]=ein.ort(t,s*39,-11.55)
   felsen(k,x,y,z,47,23+4*Math.cos(t),42)
  }
  for(let t=56;t<ein.L-55;t+=118){
   const u=ein.platz(t,s*3.52)
   k.cyl(...u.ort(0,3.98,0),1.01,3.89,1.01,stahl,6,0,u.winkel,R)
   k.cyl(...u.ort(-1.96,3.98,0),.81,.063,.81,anthrazit,6,0,u.winkel,R)
   u.B(-1.99,3.98,0,.05,.81,.069,beton)
   u.B(-1.99,3.98,0,.05,.069,.81,beton)
  }
 }
 for(const [a,t,sinn] of [[ein,0,1],[ein,ein.L,-1]]){
  a.B(t,0,6.83,1.56,4.12,32.15,beton,17)
  a.B(t,0,8.91,1.75,.28,32.78,0x63625b,6)
  a.B(t,0,5.05,1.92,.29,21.51,anthrazit,6)
  for(const s of [-1,1]){
   // Innen reissen die Spuren des Wasserfilms nach wenigen Metern ab.
   for(let j=0;j<4;j++){
    const r=s*(4.85+.18*Math.sin(2.63*j))
    a.band(t+sinn*(1.64+j*3.23),r,.023,3.01-.51*j,.008,.46-.071*j,0x42484c,6)
    a.band(t+sinn*(1.33+j*3.23),r+s*1.84,.023,2.45-.4*j,.008,.146,0x737e80,6)
   }
   a.B(t,s*13.23,1.3,1.55,7.95,5.55,beton,17)
   a.B(t,s*10.66,2.34,1.88,4.77,.43,0x5e6061,17)
   a.B(t,s*10.34,1.93,1.99,2.93,.08,0xe2d6a8,12)
   for(let i=0;i<3;i++){
    a.B(t+sinn*(3+i*5),s*6.44,4.14,.21,.16,4.41-i*.91,0xffe5b6,12)
    a.B(t+sinn*(20+i*7),s*6.41,4.14,.19,.12,1.76,0xd7e3e5,12)
   }
   for(let j=0;j<3;j++){
    if(sinn<0&&s===1&&j>0)break // Blickfenster auf die nahe Uferstrasse
    const [x,y,z]=a.ort(t+sinn*(14+j*17),s*(31+j*11),-10)
    felsen(k,x,y,z,29+j*8,22+4*j,29+j*11)
   }
   for(let j=0;j<5;j++){
    a.B(t+sinn*(2+j*3.4),s*(19.18+j*.42),.18,4.12,14+j*1.26,6.93+j*.84,0x5c6b4a,23)
    baum(k,...a.ort(t+sinn*(5+j*3.2),s*(17.53+1.24*j),6.42+j*.46),.87+.28*(j%2))
   }
   a.B(t-sinn*.88,s*4.61,5.87,.32,.75,1.37,anthrazit,6)
   a.B(t-sinn*1.06,s*4.61,5.87,.08,.31,.38,0x62ea99,12)
  }
  // Der Wald über der Decke schliesst den Horizont von beiden Portalen.
  for(let j=-4;j<=4;j++){
   const w=4.5+1.2*Math.sin(j)
   baum(k,...a.ort(t+sinn*(7+w*2),j*3.9,10.04),.78+w*.135)
  }
  const titel='Islisberg'
  k.sign(titel,...a.ort(t-sinn*1.44,0,7.04),9.63,1.6,a.bei(t).winkel-sinn*R,weiss,gruen)
 }

 const hang=achse(k,m.mittellandWege.hang)
 // Offene Arkaden rechts, links die bergseitige Stützmauer.
 hang.band(68,-10.78,2.2,136,5.8,1.07,beton,17)
 hang.band(68,0,5.41,136,.83,23.1,beton,17)
 for(let t=4;t<136;t+=12){
  hang.B(t,10.23,2.36,1.41,5.41,.68,beton,17)
  hang.B(t,10.23,1.14,1.48,.28,.71,licht,12)
  hang.B(t,0,4.97,.38,.1,10,0xb2c6c3,12)
 }
}
function nebenstrecke(k,m,{baum,felsen}){
 const ab=achse(k,m.mittellandWege.ufer),km=ab.km
 // Hinter der Seemauer bleibt der See unabhängig von der Fahrbahnhöhe
 // waagrecht. Ein Zufluss liegt quer unter der kurzen Hafenbrücke.
 const an=km('Badeplatz')-36,aus=km('Haltebucht')+43
 for(const e of ab.seg)if(e.t>an-25&&e.t<aus){
  const u=e.t+e.L/2,[x,,z]=ab.ort(u,89)
  k.box(x,-.386,z,e.L+66,.143,182,0x264654,20,0,e.winkel)
 }
 for(const [i,j] of [[an,km('Haltebucht')-25],[km('Haltebucht')+25,aus]]){
  ab.band((i+j)/2,9.24,.086,j-i,.97,.61,0x857f71,17)
  ab.band((i+j)/2,9.24,.604,j-i,.11,.72,0xb1ad9d,17)
  ab.band((i+j)/2,9.24,1,j-i,.085,.093,stahl,6)
  for(let t=i+3;t<j;t+=14){
   ab.B(t,9.23,.867,.13,.5,.14,stahl,6)
   ab.B(t,9.23,1.08,.19,.115,.17,weiss,12)
  }
 }
 const h=km('Hafenbrücke')
 for(const s of [-1,1]){
  const [x,,z]=ab.ort(h,-28)
  k.box(x,-.387,z,43,.14,87,0x264654,20,0,ab.bei(h).winkel)
  ab.B(h+s*19,0,-2.42,3.25,4.35,16.5,beton,17)
  ab.band(h,s*9.15,-.31,54,1.41,.39,beton,17)
 }
 for(let j=0;j<4;j++){
  const t=h+43+j*49,[x,,z]=ab.ort(t,29),winkel=ab.bei(t).winkel
  k.box(x,.35,z,2.66,.44,38,0x745137,19,0,winkel)
  for(const u of [-11,0,12,18]){
   const [x,,z]=ab.ort(t,29+u)
   k.cyl(x,.31,z,.26,2.62,.26,0x69492e,19)
   if(u===18)k.cyl(x,1.59,z,.34,.24,.34,licht,12)
  }
  const [bx,,bz]=ab.ort(t,37)
  k.box(bx,2.29,bz,10.2,4.89,7.43,j%2?0x84432d:0x75563a,19,0,winkel)
  for(const s of [-1,1])k.box(bx+s*1.98*Math.sin(winkel),5.42,bz+s*1.98*Math.cos(winkel),11,.27,4.55,anthrazit,6,s*.32,winkel)
  k.box(bx-3.78*Math.sin(winkel),3.43,bz-3.78*Math.cos(winkel),4.89,1.03,.14,j%2?licht:anthrazit,12,0,winkel)
  for(const length of [13,23,30]){
   const [x,,z]=ab.ort(t+4,length)
   k.ell(x,-.22,z,4.85,1.04,1.94,j%2?rot:weiss,6,0,winkel)
   k.ell(x,.16,z,3.97,.42,1.51,anthrazit,6,0,winkel)
  }
 }
 for(let t=an+38;t<aus-80;t+=86){
  const [x,,z]=ab.ort(t,136)
  felsen(k,x,-3,z,135,13+3*Math.cos(t),42)
  for(let j=-3;j<=3;j++){
   const [x,,z]=ab.ort(t+j*5,103+j%3*2)
   k.box(x,2.92,z,1.75,.91,.39,j%2?licht:weiss,12)
   k.box(x,-.299,z-7,.32,.023,4.2+1.5*Math.sin(j),0xc69952,12)
  }
  for(let j=-4;j<=4;j++){
   const [x,,z]=ab.ort(t+j*1.5,12+Math.cos(j))
   k.box(x,.19,z,.114,1.27,.09,0x847842,23,.19*Math.sin(j))
  }
 }
 for(let j=135;j<ab.L-100;j+=83){
  if(Math.abs(j-h)>63){
   const f=ab.ort(j,-37,-6)
   felsen(k,...f,46,23+6*Math.sin(j),38)
   for(let v=0;v<4;v++)baum(k,...ab.ort(j+v*5,-16-2*Math.cos(v),-.84),1.14+.26*Math.sin(v+j))
  }
  if(j<an||j>aus)for(let v=0;v<4;v++)baum(k,...ab.ort(j+4.5*v,17+2*Math.sin(j+v),-.92),1.05+.23*Math.cos(v))
 }
 for(let j=16;j<ab.L-14;j+=36){
  ab.B(j,8.35,.021,.78,.047,.38,stahl,7)
  for(let v=-2;v<3;v++)ab.B(j+v*.127,8.35,.049,.067,.019,.36,anthrazit)
 }
 ab.B(59,12.18,1.5,.17,3.62,.17,stahl)
 ab.text('Uferstrasse',58.88,12.18,2.58,5.44,1.16,weiss,blau)
 for(let j=0;j<4;j++){
  const t=km('Seemauer')-40+j*9
  ab.B(t,10.57,1.35,.13,2.72,.13,stahl)
  ab.text('❮',t-.1,10.57,2.18,1.31,1.21,rot,weiss)
 }
}

function ausfahrt(k,m,{baum,felsen}){
 const {hang,abfahrt}=m.mittellandWege
 const offen=achse(k,hang),an=achse(k,abfahrt,'Uferstrasse','Leuchttafel'),hof=achse(k,abfahrt,'Leuchttafel','Halten')
 for(const a of [offen,an]){
  for(let j=43;j<a.L;j+=96){
   felsen(k,...a.ort(j,-75,-5.5),94,15+3*Math.sin(j),64)
   for(let i=0;i<3;i++)baum(k,...a.ort(j+i*5,-22-4*Math.cos(j+i),-1.5),1.32+.43*Math.cos(i))
  }
  a.band(a.L/2,-27,-3.18,a.L,5.93,33,0x485f38,23)
 }
 // An der flachen Gabel bleiben die letzten Meter offen. Die gestrichelte
 // rechte Spur läuft erst hinter dem gemeinsamen Nullniveau aus.
 for(let j=0;j<7;j++)an.band(7+j*8,4.68+.55*j,.028,3.71,.012,.15,weiss)
 for(let j=0;j<4;j++)an.strich(67+j*5,7+j*.52,70+j*5,9.8,.134)
 bruecke(an,126,[[-4.82,10.12,'Affoltern  /  Obfelden'],[5.44,8.76,'P   Raststätte   ↗',blau]])
 bruecke(hof,21,[[-4.28,5.42,'P   ↑',blau],[3.1,8.61,'Raststätte   ↑']])
 for(let j=0;j<6;j++)hof.band(66+j*9,0,.017,.37,.027,15.5,0xd2b56e)
 for(const [x,z,w,h,d] of [[2338,-104,160,24,91],[2476,120,149,23,67],[2608,-107,124,18,71],[2670,93,127,21,53],[2820,-158,175,27,76],[3107,109,154,29,72]]){
  felsen(k,x,-4,z,w,h,d)
  for(let j=0;j<7;j++)baum(k,x-21+j*6.35,-.44,z*.58+4*Math.sin(j),1.1+.54*Math.cos(j*1.37))
 }
 // Ausserhalb der begehbaren Werkflächen endet das Gewerbegebiet am
 // bewaldeten Hang. Keine neue Wand vor der Waschstrasse oder am Ring.
 for(const [x,z] of [[2778,152],[2870,168],[2964,153],[3005,-141]]){
  felsen(k,x,-5,z,145,22,78)
  for(let j=0;j<9;j++)baum(k,x-31+7.51*j,-.38,z-Math.sign(z)*(46+2*Math.sin(j)),1.61+.54*Math.cos(j))
 }
 for(let t=23;t<107;t+=18)for(const r of [-9.82,9.82])hof.B(t,r,.71,.41,.071,.21,licht,12)
}


// Alle Objekte im befahrbaren Bereich haben ihre Aufstandsfläche im Plan.
// Pfeiler und Leuchten stehen vollständig hinter den äusseren Randlinien.
export function zubringer(m){
 m.schutz.push({x:1,y:3.51,z:0,w:81,h:7.35,d:22,klang:'rotary'})
}
export function zubringerBild(k,m,landschaft,bewegt){
 flughafen(k,m,landschaft,bewegt)
 roehre(k,m,landschaft)
 nebenstrecke(k,m,landschaft)
 ausfahrt(k,m,landschaft)
}
