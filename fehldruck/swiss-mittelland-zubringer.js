// Längen entlang der vorhandenen Fahrbahnachsen, positive Abstände nach
// rechts. Signale stehen lotrecht, Belag und Randbänder folgen der Neigung.
const weiss=0xf8f7ed,beton=0x968f81,stahl=0x52606a,anthrazit=0x243139,
 gruen=0x106043,blau=0x174b89,gras=0x41573a,licht=0xffdc9b,rot=0xb73526
const R=Math.PI/2
function achse(k,a,b){
 const x=b.x-a.x,z=b.z-a.z,L=Math.hypot(x,z),s=(b.y-a.y)/L
 const yaw=-Math.atan2(z,x),pitch=Math.atan(s)
 const ort=(t,r,h=0)=>[a.x+(x*t-z*r)/L,a.y+t*s+h,a.z+(z*t+x*r)/L]
 const B=(t,r,h,l,w,d,c,stil=0)=>k.box(...ort(t,r,h),l,w,d,c,stil,0,yaw)
 const band=(t,r,h,l,w,d,c,stil=0)=>k.box(...ort(t,r,h),l*Math.hypot(1,s),w,d,c,stil,0,yaw,pitch)
 const strich=(t,r,T,U,breite,c=weiss,h=.033)=>k.wire(...ort(t,r,h),...ort(T,U,h),breite,c,'beam')
 const text=(wort,t,r,h,w,v,f,b)=>k.sign(wort,...ort(t,r,h),w,v,yaw-R,f,b)
 return {L,ort,B,band,strich,text,yaw}
}

// Kurze Sehnen folgen dem äusseren Radius, auch an der runden Endkappe
// zweier Fahrbahnplatten. Die seitliche Sicherung schneidet keine Kurve ab.
function bogenrand(k,a,b,r,profil){
 const schritte=5
 for(let i=0;i<schritte;i++){
  const y=a.yaw+(b.yaw-a.yaw)*(i+.5)/schritte
  const alpha=Math.abs(b.yaw-a.yaw)/(2*schritte)
  const [x,h,z]=b.ort(0,0)
  for(const [lage,hoehe,tiefe,farbe] of profil)
   k.box(x+r*Math.sin(y),h+lage,z+r*Math.cos(y),2*r*Math.tan(alpha)+.032,hoehe,tiefe,farbe,17,0,y)
 }
}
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
  text(titel,t-.36,r,6.23,w-.32,1.94,weiss,c)
  B(t-.47,r,5.15,.33,.091,w-.4,stahl,6)
 }
}
function pfeil(a,t,r,seite){
 a.band(t,r,.033,5.8,.018,.25,weiss)
 a.strich(t+2.89,r,t+6,r+seite*1.99,.17)
 a.band(t+4.68,r+seite*1.99,.032,2.79,.021,.25,weiss)
 a.band(t+6,r+seite*1.05,.031,.25,.021,2.09,weiss)
}
function flughafen(k,m,{baum,felsen}){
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
 const [start,vorsortierung,zubringer,west,viadukt,portal]=m.routes.car1
 const rampe=achse(k,start,vorsortierung),an=achse(k,vorsortierung,zubringer)
 for(const s of [-1,1]){
  for(const x of [16,36,87,115]){
   rampe.band(x,s*4.7,.026,5.5,.018,.23,weiss)
   for(const i of [-1,1])rampe.strich(x+.44,s*4.7+i*1.05,x+2.78,s*4.7,.153)
  }
  // Leitlinien am niedrigen Betonsockel, 50 m Notrufbucht freihalten.
  for(let t=13;t<135;t+=6)if(s<0||t<46||t>102)B(t,.67,s*10.29,.48,.11,.08,licht,12)
 }
 // Direkt am Punkt der Wahl genügt die Pfeilfläche. Die Vorankündigung
 // ist bereits aus der Steigung zu lesen und steht klar vor der Verzweigung.
 bruecke(an,166,[[-5.08,9.91,'↖  A4  Luzern'],[5.02,9.58,'Uferstrasse  ↗',blau]])
 for(const s of [-1,1]){
  pfeil(an,203,s*4.65,s);pfeil(an,232,s*4.65,s)
  for(let i=0;i<12;i++)an.band(140+i*8,s*9.79,.029,4.7,.011,.127,weiss,12)
 }
 const oben=achse(k,zubringer,west),bogen=achse(k,west,viadukt),hoch=achse(k,viadukt,portal)
 // Das kleine Dreieck zwischen den Ästen liegt jenseits beider Randlinien.
 // Keine Betonspitze im nutzbaren Korridor des Zubringers.
 for(let i=0;i<7;i++){
  const x=412+i*2.31,z=-51.5+.106*i
  B(x,4.53,z,.22,1.42,.24,stahl)
  B(x,4.94,z,.23,.36,.25,i%2?weiss:0xffad39,12)
 }
 for(const [a,r,von,anzahl] of [[oben,-11.41,11,34],[oben,11.43,54,14],[bogen,-11.45,4,21]]){
  for(let j=0;j<anzahl;j++){
   const t=von+j*4
   a.band(t,r,1.41,3.989,3.28,.23,j%3?0x476a60:0x577369,6)
   a.band(t,r,3.42,3.989,.765,.21,0x60848d,8)
   a.B(t-1.97,r,1.67,.12,4.24,.37,stahl,6)
  }
 }
 // Die Silhouetten auf beiden Seiten lassen die obere Strecke aus
 // der Gabel herauslesen. Der untere Arm taucht zwischen Bäumen ab.
 for(const [x,z,s] of [[310,-142,56],[430,-170,52],[542,-36,49],[665,-12,65],[880,49,52],[1110,-94,64]]){
  felsen(k,x,-4,z,s*2,.47*s,s)
 }
 for(let j=0;j<17;j++){
  const t=58+j*6.2
  baum(k,...oben.ort(t,21+3*Math.cos(j),-2),1.17+.42*Math.cos(j*1.61))
 }
 for(const [x,z,h] of [[138,56,14],[219,39,11],[323,25,15],[271,-93,18],[389,-124,22],[529,-184,20]]){
  B(x,h/2-1,z,39,h+2,17,0x536169,17)
  B(x,h,z,40,.64,18,anthrazit)
  for(let i=-3;i<=3;i++)for(let j=0;j<3;j++){
   B(x+i*5,h-2.25-j*3,z+Math.sign(-z)*8.57,4.68,1.62,.18,(x+i*7+j)%7?0x253747:0xdeb579,12)
  }
 }
 bruecke(oben,157,[[0,13.4,'Limmattal   ↑']])
 bruecke(hoch,109,[[0,13.3,'A4   Luzern   ↑']])
 // Gegenfahrbahn hinter der Lärmschutzwand. Nur die fernen Lichtpaare
 // bewegen sich optisch mit der Perspektive, kein neuer Verkehr im Fahrweg.
 oben.band(110,-18.4,-.36,209,.53,10.4,0x454547,4)
 for(const t of [26,51,94,102,117,157,193]){
  const r=t%2?-16.4:-20
  oben.B(t,r,.59,4.6,1.29,1.95,0x394850,6)
  oben.B(t,r,1.36,2.54,.63,1.84,0x23363e,6)
  for(const i of [-1,1])oben.B(t-2.32,r+i*.69,.71,.045,.21,.36,licht,12)
 }
 for(const a of [bogen,hoch]){
  // Durchgehender Randträger, breite Hammerköpfe auf bestehenden Pfeilern.
  for(const s of [-1,1]){
   const l=a.L-(a===hoch&&s===-1?55:0)
   a.band(l/2,s*10.37,-.5,l,1,.58,0x93938a,17)
  }
  for(let t=27;t<a.L-24;t+=58){
   a.B(t,0,-2.02,3.6,1.54,19.8,beton,17)
   a.B(t,0,-3.22,3.33,.97,14.8,0x716d64,17)
   for(const s of [-1,1])a.B(t,s*6.29,-8,2.21,10.3,1.99,beton,17)
  }
 }
}

function roehre(k,m,{baum,felsen}){
 const [,,,,,portal,knick,aus,ab]=m.routes.car1
 const ein=achse(k,portal,knick),ende=achse(k,knick,aus)
 // Ihre Unterkante liegt exakt an der Decke aus swiss-roehren. Der Riegel
 // bleibt auch von der Portalrückseite und schräg über die Kurve geschlossen.
 for(const a of [ein,ende]){
  a.band(a.L/2,0,7.55,a.L+1,5.08,28,0x534f47,17)
  a.band(a.L/2,0,10.09,a.L+1,.59,30,gras,23)
  for(const s of [-1,1]){
   a.band(a.L/2,s*12.43,1.63,a.L+1,7.42,3.58,beton,17)
   a.band(a.L/2,s*10.35,.39,a.L,.67,.14,0x54575a,17)
   a.band(a.L/2,s*10.33,2.69,a.L,.056,.14,0xd0ccb3)
   for(let t=5;t<a.L;t+=13){
    a.B(t,s*10.24,.82,.39,.18,.16,licht,12)
    if(t%52===5){
     a.B(t,s*10.25,1.88,1.63,1.97,.18,0x285246,6)
     a.B(t,s*10.11,2.73,1.55,.16,.08,0x88ecae,12)
     a.B(t,s*10.09,1.74,.71,1.43,.07,anthrazit,6)
    }
   }
   for(let t=12;t<a.L;t+=47){
    const [x,y,z]=a.ort(t,s*32,-11.55)
    felsen(k,x,y,z,39,21+4*Math.cos(t),42)
   }
  }
 }
 // Die äussere Ecke zweier gerader Röhren schliesst mit einer vertikalen
 // Wange und einer Deckscheibe. Der innere Durchfahrtsraum bleibt unverändert.
 k.cyl(knick.x,knick.y+7.56,knick.z,28,5.14,28,0x444948,17)
 bogenrand(k,ein,ende,10.7,[[2.44,4.97,.44,0x858584]])
 for(const [a,t,sinn] of [[ein,0,1],[ende,ende.L,-1]]){
  a.B(t,0,6.83,1.56,4.12,32.15,beton,17)
  a.B(t,0,8.91,1.75,.28,32.78,0x63625b,6)
  a.B(t,0,5.05,1.92,.29,21.51,anthrazit,6)
  for(const s of [-1,1]){
   a.B(t,s*13.23,1.3,1.55,7.95,5.55,beton,17)
   a.B(t,s*10.66,2.34,1.88,4.77,.43,0x5e6061,17)
   a.B(t,s*10.34,1.93,1.99,2.93,.08,0xe2d6a8,12)
   for(let i=0;i<3;i++){
    a.B(t+sinn*(3+i*5),s*6.44,4.14,.21,.16,4.41-i*.91,0xffe5b6,12)
    a.B(t+sinn*(20+i*7),s*6.41,4.14,.19,.12,1.76,0xd7e3e5,12)
   }
   for(let j=0;j<5;j++){
    a.B(t+sinn*(2+j*3.4),s*(19.18+j*.42),.18,4.12,14+j*1.26,6.93+j*.84,0x5c6b4a,23)
    baum(k,...a.ort(t+sinn*(5+j*3.2),s*(16.93+3*j),7.26+j*.46),.87+.28*(j%2))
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
  k.sign(titel,...a.ort(t-sinn*.84,0,7.04),9.63,1.6,a.yaw-sinn*R,weiss,gruen)
 }
 // Gestaffelte Waldkante an der Galerie. Links bleibt der Blick über die
 // Felder bis zur Zusammenführung mit dem Zubringer des Rasthofs frei.
 const hang=achse(k,aus,ab)
 for(let j=0;j<21;j++)baum(k,...hang.ort(5+j*5,15+Math.sin(j)*2,-1.4),1.24+.3*Math.sin(j*2))
}


function nebenstrecke(k,m,{baum,felsen}){
 const [,,ast,kehre,kurve,mauer,ein]=m.routes.ufer
 const ab=achse(k,ast,kehre),hin=achse(k,kehre,kurve),weg=achse(k,kurve,mauer),ende=achse(k,mauer,ein)
 // Hinter der niedrigen Ufermauer liegt nur der kleine Weiher. Die
 // Wasserfläche liegt über dem Landschaftsboden und klar unter dem Asphalt.
 for(const [a,von,bis] of [[hin,hin.L-224,hin.L],[weg,0,262]]){
  const t=(von+bis)/2,l=bis-von
  const [x,,z]=a.ort(t,54)
  k.box(x,-.397,z,l+.3,.14,90,0x264654,20,0,a.yaw)
  a.band(t,9.24,.086,l+.19,.97,.61,0x857f71,17)
  a.band(t,9.24,.604,l+.28,.11,.72,0xb1ad9d,17)
  for(let j=von+3;j<bis;j+=14){
   a.B(j,9.23,.867,.13,.5,.14,stahl,6)
   a.B(j,9.23,1.08,.19,.115,.17,weiss,12)
  }
  a.band(t,9.24,1,l,.085,.093,stahl,6)
  for(let i=0;i<13;i++){
   const u=von+8+i*(l-16)/13,r=12+3.5*Math.cos(i*1.39)
   if(i%3===0)continue
   for(let v=0;v<9;v++){
    const [x,,z]=a.ort(u+v*.38,r+Math.sin(v)*1.24)
    k.box(x,.02,z,.086,.74+.51*Math.sin(i+v),.082,0x847842,23,.17*Math.sin(v))
   }
   const [x,,z]=a.ort(u,18+i%4*7)
   k.box(x,-.316,z,2+i%5,.01,.19,0x66838a,12,0,a.yaw)
  }
  for(let i=0;i<6;i++){
   const t=von+(i+.5)*l/6
   felsen(k,...a.ort(t,94,-2),59,14+i%3*3,36)
   for(let j=0;j<4;j++)baum(k,...a.ort(t+j*4,95+2.5*Math.sin(j+i),-.54),.83+(j%3)*.25)
  }
 }
 // Der Kreisbogen überbrückt den offenen Aussenwinkel am Knick, ohne
 // eine gerade Leitplanke durch die Kurve zu ziehen.
 // Nur das äussere Segment braucht Wasser. Kein Gewässer auf der Hangseite.
 const [mitte,,ufer]=hin.ort(hin.L+25,48)
 k.cyl(mitte,-.399,ufer,94,.135,94,0x264654,20)
 // Kleiner, bewaldeter Damm am Scheitel des Weihers. Die Schilfspitzen
 // bleiben über der niedrigen Mauer erkennbar.
 for(let i=0;i<5;i++){
  const t=hin.L+8+i*10
  felsen(k,...hin.ort(t,84-i*1.4,-2),39,13+3*Math.sin(i),32)
  for(let j=0;j<3;j++)baum(k,...hin.ort(t+j*3,76-i*1.4,0),1.38+.42*Math.cos(i+j))
 }
 for(const a of [hin,weg])for(let j=0;j<3;j++)for(let i=0;i<13;i++){
  const t=a===hin?hin.L-27+j*9+i*.36:3+j*12+i*.43
  const [x,,z]=a.ort(t,13+j*1.9+.73*Math.sin(i))
  const h=1.68+.46*Math.cos(i*1.32)
  k.box(x,h*.5-.38,z,.087,h,.071,i%3?0x8e873d:0x657340,23,.16*Math.sin(i))
 }
 bogenrand(k,hin,weg,9.24,[[.077,.99,.62,beton],[.61,.106,.74,0xb1ad9d],[1,.084,.091,stahl]])
 for(const [a,start,stop] of [[ab,62,ab.L],[hin,0,hin.L],[weg,0,weg.L],[ende,0,ende.L-100]]){
  for(const seite of [-1,1]){
   // Abgesetzte Randstreifen verschmälern die sichtbare Nebenfahrbahn.
   a.band((start+stop)/2,seite*7.69,.013,stop-start,.018,1.52,0x686151,5)
   a.band((start+stop)/2,seite*6.89,.027,stop-start,.012,.126,weiss)
  }
  for(let j=start+18;j<stop-30;j+=109){
   a.band(j+17,-9.66,.74,34,1.87,.65,0x827962,17)
   a.band(j+17,-9.66,1.71,34,.14,.78,beton,17)
   for(let v=0;v<4;v++)baum(k,...a.ort(j+v*5,-13.42-3*Math.cos(v),-.84),.98+.26*Math.sin(v+j))
   felsen(k,...a.ort(j+26,-39,-4),43,14+5*Math.cos(j),37)
   // Die helle Kieszufahrt endet auf dem Feld vor einer Baumgruppe.
   a.band(j+48,-16.5,-.093,4.26,.14,15.16,0x948574,5)
  }
  for(let j=start+5;j<stop-28;j+=89){
   if(a===hin&&j>hin.L-252||a===weg&&j<290)continue
   for(let i=0;i<4;i++)baum(k,...a.ort(j+4.5*i,17+2*Math.sin(j+i),-.92),1.05+.23*Math.cos(i))
  }
 }
 // Blaue Ortstafel und Kurvenbaken ohne zusätzliche Sperren oder Ziele.
 ab.B(59,12.18,1.5,.17,3.62,.17,stahl)
 ab.B(59,12.18,2.58,.19,1.26,5.59,weiss)
 ab.text('Uferstrasse',58.88,12.18,2.58,5.44,1.16,weiss,blau)
 for(let j=0;j<4;j++){
  const t=weg.L-40+j*9
  weg.B(t,10.57,1.35,.13,2.72,.13,stahl)
  weg.B(t,10.57,2.18,.14,1.26,1.45,weiss)
  weg.text('❮',t-.1,10.57,2.18,1.31,1.21,rot,weiss)
 }
 for(let i=0;i<6;i++){
  const t=ende.L-82+i*11
  ende.strich(t,-6,t+5,-6.9,.135)
  ende.B(t,9.44,.89,.17,1.81,.17,stahl)
  ende.B(t,9.44,1.81,.19,.21,.2,licht,12)
 }
}

function ausfahrt(k,m,{baum,felsen}){
 const [,,,,,,,galerie,aus,naht,tafel,halt]=m.routes.car1
 const offen=achse(k,galerie,aus),rampe=achse(k,aus,naht),an=achse(k,naht,tafel),hof=achse(k,tafel,halt)
 for(const a of [offen,rampe,an]){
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
 bruecke(an,126,[[0,15.62,'Affoltern a. A.   /   Obfelden']])
 bruecke(hof,21,[[-4.28,5.42,'P   ↑',blau],[3.1,8.61,'Raststätte   ↑']])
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
export function zubringerBild(k,m,landschaft){
 flughafen(k,m,landschaft)
 roehre(k,m,landschaft)
 nebenstrecke(k,m,landschaft)
 ausfahrt(k,m,landschaft)
}
