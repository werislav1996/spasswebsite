import {black,charcoal,slate,steel,light,paper,white,red,ox,petrol} from './world-ink.js'
import {beleg,tischlicht} from './world-arbeitsplatz.js'
import {beratung,matten,endhalt,dachweg} from './einsatzorte.js'
const P=Math.PI,R=P/2,blau=0x1d5382,gold=0xe7af43,gruen=0x17483e

// Offene Arbeitsplätze werden an denselben Bezugspunkten wie ihre
// Kollisionskörper aufgebaut. Die kleinen Fundstücke bleiben optional.
export function arbeitsinsel(k,b,m,moving){
 const {box,cyl,wire,halo,sign,flat,poster,begin,end,shade}=k
 const {x,z,w,d,h,typ}=b
 shade(x,0,z,w+.62,d+.47)
 if(typ==='schreiber'){
  box(x,h/2,z,w,h,d,slate,6)
  for(const a of [-1,1]){
   box(x+a*1.69,1.03,z+.7,.12,2.06,.15,gold,11)
   for(let j=0;j<7;j++)box(x+a*.95,.22+.074*j,z+.69,1.08,.034,.04,black)
  }
  sign('SIHLPOST   /   PRÜFSTAND  R 17',x,1.92,z+.696,3.1,.236,0,black,gold)
  const X=x-.94
  cyl(X,1.31,z+.71,.875,.16,.875,black,0,R)
  cyl(X,1.31,z+.8,.758,.04,.758,paper,0,R)
  for(let i=-3;i<=3;i++){
   const a=i*.62
   box(X+.315*Math.sin(a),1.31+.315*Math.cos(a),z+.83,.019,.076,.017,i===3?red:black,0,0,0,-a)
  }
  sign('0   BAR   6',X,1.115,z+.84,.442,.096,0,black,paper)
  const nadel=begin(X,1.31,z+.856)
  box(X,1.443,z+.856,.025,.311,.026,red)
  end()
  box(x+.55,1.34,z+.716,1.68,.89,.088,black)
  sign('WEST      BOGEN      OST',x+.55,1.58,z+.77,1.49,.151,0,white,black)
  box(x+.56,1.32,z+.776,1.34,.032,.032,paper)
  const lampe=begin(x,1.32,z+.798)
  box(x,1.32,z+.798,.123,.144,.059,petrol,12)
  end()
  sign('2 SCHLÄGE  ·  10 m',x+.55,1.081,z+.77,1.31,.128,0,gold,black)
  // Ein Papierstreifen mit Druckkurve bleibt im Schlitz hängen.
  box(x,.63,z+.73,.79,.063,.12,black)
  flat(x,.023,z+1.1,.57,.76,paper,14)
  box(x,.33,z+.81,.57,.61,.018,paper)
  for(let i=0;i<12;i++)box(x+.09*Math.cos(i*.76),.6-i*.048,z+.826,.047,.05,.008,ox)
  // Sichtbarer Standplatz an der Aussenseite der Lichtschranke.
  for(let j=0;j<6;j++)flat(98.1,.034,13.3+j*1.78,.125,1.02,gold,11)
  flat(98.1,.035,25.05,2.2,.12,gold,11)
  sign('R 17',98.1,.044,24,1.68,.57,P,black,gold,0,-R)
  for(const q of m.kontakte){
   const [a,,b]=q.ort
   // Farbige Kontaktmarken liegen unter der Schiene, ohne die Fahrt zu sperren.
   flat(a,.025,b,1.95,1.95,gold,11)
   sign('R 17',a,.043,b+.67,1.02,.21,0,black,paper,0,-R)
  }
  moving.push(s=>{
   const bar=s.flags.verdichter?Math.min(1,Math.max(0,(s.t-(s.actionAt?.verdichter??0))/8)):0
   nadel.rotation.z=1.86-3.72*bar+.019*Math.sin(s.t*31)*bar
   lampe.visible=!s.flags.carriage
   const [west,bogen,ost]=m.kontakte
   lampe.position.x=x+.55+(s.lineTime<bogen.zeit?-.58:s.lineTime<ost.zeit?0:.58)
   if(s.lineTime<west.zeit)lampe.visible=false
  })
  return
 }
 const zoll=typ==='zoll'
 box(x,h/2,z,w,h,d,zoll?0x7d5838:blau,17)
 box(x,h-.043,z,w+.036,.093,d+.026,zoll?0xbc8954:steel)
 for(let j=0;j<3;j++){
  const u=x+(j-1)*w/3
  box(u,h*.46,z+d/2,w/3-.055,h-.22,.038,zoll?0x68482f:charcoal,6)
  box(u,h*.63,z+d/2+.033,.238,.036,.06,light)
 }
 if(zoll){
  // Um das Hafenbecken und die Container herum zum einzigen Nordsteg.
  // Eine glatte Linie auf der Fahrbahn bleibt auch im Regen lesbar.
  for(const X of [58,66]){
   flat(X,.059,10.95,.105,12.2,gold,11)
   flat(X+(X-62)*.81,.059,4.9,6.6,.105,gold,11)
  }
  flat(62,.059,17,8.1,.105,gold,11)
  sign('←  ZOLL',55.5,.64,7.953,2.18,.42,P,paper,gruen)
  sign('NORDSTEG  →',69,1.72,6.948,3.35,.58,P,paper,gruen)
  sign('ZOLL  ↑',66,.073,14.8,1.44,.44,0,paper,gruen,0,-R)
  sign('K 04  ↑',58,.073,14.8,1.44,.44,0,paper,gruen,0,-R)
  sign('ZOLL   /   NORDKAI',x,h*.344,z+.584,1.71,.258,0,white,gruen)
  tischlicht(k,x-1.1,h,z-.13,gruen)
  const uv=k.stamp('Zoll / Laufkarte',1.46,(c,W,H)=>{
   c.fillStyle='#eee6d1';c.fillRect(0,0,W,H)
   c.fillStyle='#284851';c.fillRect(14,55,W-28,10);c.fillRect(46,18,9,38)
   c.fillRect(W-60,60,9,H-72)
   c.font='bold 16px Arial';c.fillText('K 04',68,49);c.fillText('NORD',7,15)
   c.fillStyle='#a33020';c.fillText('SÜD',W-47,H-10)
   c.strokeStyle='#a33020';c.lineWidth=3;c.beginPath();c.arc(51,37,22,0,2*P);c.stroke()
  },144)
  poster(uv,x,h+.022,z,1.21,.83,.09,0,-R)
  for(let i=0;i<4;i++){
   const u=x+.85+.14*i,v=z+.19*Math.sin(3*i+1)
   wire(u-.08,h+.026,v,u+.025,h+.026,v-.23,.016,black)
   box(u,h+.041,v,.116,.068,.111,i===1?gold:red,0,.16*i)
  }
 }else{
  sign('9  /  HARDTURM',x,h*.38,z+.503,1.27,.239,0,white,blau)
  const zeitung=beleg(k,'MORGENROT',['NACHTDIENST','Ausfahrt Linie 9','Stellwerk besetzt','Ablösung am Halt'],'05.00',ox)
  for(const a of [-1,1])poster(zeitung,x+.281*a,h+.021,z,.559,.71,.019*a,0,-R)
  cyl(x+.94,h+.112,z,.189,.214,.189,white)
  cyl(x+.94,h+.221,z,.164,.007,.164,0x422715)
  halo(x+1.037,h+.117,z,.16,.156,.159,white)
  // Die beiden Türen und der hintere Einstieg am Halt.
  for(const offset of [-4.75,4.75,16.65])for(const a of [-1,1]){
   const X=54+2.24*a,Z=18+offset
   flat(X,.046,Z,.76,1.89,gold,11)
   for(let i=0;i<6;i++){
    const u=X+a*(.63+i*.287)
    flat(u,.042,Z+.119*(-1)**i,.23,.104,slate,0,a*.17)
    flat(u+a*.166,.04,Z+.119*(-1)**i,.055,.102,charcoal)
   }
  }
  const halt=begin()
  for(const a of [-1,1])for(const offset of [-4.75,4.75,16.65])
   flat(54+2.24*a,.056,18+offset,.54,1.8,petrol,12)
  end()
  moving.push(s=>{halt.visible=s.lineTime>=endhalt})
 }
}

export function dachspur(k,moving){
 const {flat,box,begin,end,sign}=k
 // Vom Ostaufgang an der Lüfterbank vorbei zum Mast.
 const weg=dachweg
 for(let i=1;i<weg.length;i++){
  const [x,z]=weg[i-1],[X,Z]=weg[i],dx=X-x,dz=Z-z,n=Math.ceil(Math.hypot(dx,dz)/1.11)
  for(let j=0;j<n;j++){
   const u=(j+.5)/n,a=x+dx*u,b=z+dz*u
   flat(a,15.022,b,dx?Math.abs(dx/n)-.04:1.18,dz?Math.abs(dz/n)-.04:1.18,charcoal,7)
   for(const f of [-1,1])flat(a+(dx?0:f*.51),15.029,b+(dz?0:f*.51),dx?.69:.053,dz?.69:.053,gold)
  }
 }
 for(const [x,z] of [[51,38],[37.5,25],[29,16]])sign('↑  MAST',x,15.04,z,1.02,.383,0,paper,black,0,-R)
 for(const [x,z] of [[46.55,34],[35.09,24],[18.56,34]]){
  box(x,17.6,z,.076,.15,.475,black)
  const streifen=begin(x,17.64,z)
  for(let i=0;i<6;i++)box(x+.1+i*.18,17.64,z,.185,.038,.161,i%2?white:red)
  end()
  moving.push(s=>{
   streifen.rotation.z=-.37+.21*Math.sin(x+s.t*6)+.112*Math.sin(s.t*23)
   streifen.rotation.y=.15*Math.sin(z+s.t*3.15)
  })
 }
}

const farben=[gruen,blau,ox,0x644476,0x885430]
const kunden=[
 ['SPARBUCH',['Einlage','Schalter 4','Zinsnachtrag'],'NACHTRAG'],
 ['TERMIN',['Emil Keller','Pensionierung','Unterlagen fehlen'],'VERTAGT'],
 ['DEPOT',['Laufzeit','Fälligkeit','Bestand prüfen'],'GESPERRT'],
 ['VOLLMACHT',['Unterschrift','Beglaubigung','Kopie fehlt'],'OFFEN'],
 ['NACHTTRESOR',['Abgabe','Quittung','Schlüssel zurück'],'QUITTUNG']
]
export function beratungstisch(k,x,y,z){
 const {box,cyl,poster,sign}=k,i=beratung.indexOf(z+1)
 const [name,inhalt,stempel]=kunden[i]
 tischlicht(k,x+.79,y,z-.19,gruen)
 const blatt=beleg(k,name,inhalt,stempel,farben[i])
 poster(blatt,x-.05,y+.012,z,.412,.526,.051*i,0,-R)
 if(i===0){
  box(x-.714,y+.14,z,.63,.28,.56,slate,6)
  box(x-.714,y+.33,z-.14,.63,.042,.51,light,0,-1.08)
  box(x-.714,y+.131,z+.32,.43,.029,.219,paper)
 }else if(i===1){
  cyl(x-.681,y+.098,z,.176,.196,.176,white)
  cyl(x-.681,y+.197,z,.145,.009,.145,0x573e26)
  sign('14.30',x-.74,y+.126,z+.28,.4,.23,0,black,paper)
 }else if(i===2){
  for(let j=0;j<5;j++)box(x-.73,y+.06+j*.116,z,.454,.113,.292,j%2?steel:gold,6)
 }else if(i===3){
  box(x-.74,y+.033,z,.521,.066,.434,ox)
  cyl(x-.74,y+.14,z,.132,.182,.123,black)
  box(x-.74,y+.238,z,.254,.061,.106,0x894934)
 }else{
  box(x-.718,y+.067,z,.618,.137,.431,gruen,17)
  box(x-.718,y+.139,z,.125,.008,.424,gold)
 }
}

export function saalschwellen(k){
 // Die Nordwand ist geschlossen. Der Durchlass liegt im Zählraum
 // um die Ecke und ist vom Personalgang aus nicht zu sehen.
 k.sign('NORDTOR   →',109.8,2.14,23.85,4.36,.74,P,paper,gruen)
 for(const [x,y,z,w,d] of matten){
  const i=beratung.indexOf(z),farbe=farben[i]
  k.flat(x,y+.019,z,w,d,farbe,17)
  for(const a of [-1,1])k.flat(x+a*(w*.5-.062),y+.024,z,.046,d,gold)
  k.sign('↑  SAAL',101.76,y+.033,z,1.55,.381,R,paper,farbe,0,-R)
  k.sign('PERSONAL',111.846,1.62,z+1.54,1.15,.268,-R,paper,farbe)
  // Von beiden Zugängen aus erkennt man den Vorgang schon vor der Tür.
  for(const [X,a] of [[100.84,-R],[112.16,R]]){
   k.box(X,1.51,z-1.93,.05,1.33,1.85,farbe,6)
   const v=X+Math.sign(a)*.034
   k.sign('0'+(i+1),v,1.68,z-1.93,.82,.7,a,paper,farbe)
   k.sign(kunden[i][0],v,1.1,z-1.93,1.69,.314,a,black,gold)
  }
 }
}
