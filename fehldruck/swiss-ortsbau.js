// Die begehbaren Räume stehen in swiss-karte. Die Ortsdetails verwenden die
// fertigen Kanten dieser Räume, einschliesslich versetzter Flügel und Portale.
import {black,charcoal,slate,steel,light,paper,white,red,ox,petrol} from './world-ink.js'
import {reussbild} from './swiss-reussbild.js'
import {arbeitsbild} from './swiss-arbeitsbild.js'
import {werkbild} from './swiss-werkbild.js'
import {ortskanten} from './swiss-ortskanten.js'
import {baum} from './swiss-kulisse-orte.js'
const P=Math.PI,R=P/2,rost=0x874536,eiche=0xb98650,stein=0xaaa28a,luft=0x9ebed4,
 honig=0xf5af39,blau=0x234d65,licht=0xffd9a1,eis=0xdaf0f1,smaragd=0x366058
// Fronten jenseits der begehbaren Gassen. Die Schaufenster liegen im Rücksprung.
function front(k,x,y,z,w,n,a,putz,schild,typ){
 const ca=Math.cos(a),sa=Math.sin(a),H=n*3.1+3.9
 const pos=(u,h,t)=>[x+u*ca+t*sa,y+h,z-u*sa+t*ca]
 const B=(u,h,t,b,l,d,f,m=0,r=0)=>k.box(...pos(u,h,t),b,l,d,f,m,0,a,r)
 const alpin=typ==='hang',werk=typ==='werk',bern=typ==='laube'
 const sockel=alpin?0x81796b:bern?0x888a74:werk?0x743e30:0xad997c
 B(0,H/2,-5.3,w,H,7.9,putz,werk?2:17)
 B(0,1.83,-.712,w,3.65,1.34,sockel,werk?2:17)
 B(0,3.96+(H-3.96)/2,-.57,w,H-3.96,1.56,putz,alpin?19:werk?2:17)
 // Hinter den Platzfassaden schliessen die Giebelseiten mit eigenen
 // Öffnungen ab. Aus der Seitengasse bleibt der Gebäudezweck ablesbar.
 if(!werk)for(const side of [-1,1]){
  const X=side*(w*.5+.075)
  for(let j=0;j<n;j++)for(const t of [-7.66,-4.61,-1.93]){
   const Y=5.41+j*3.1
   B(X,Y,t,.171,1.832,1.612,sockel)
   B(X+side*.129,Y,t,.104,1.611,1.387,(Math.round(x+t)+j)%3?0x2c4351:licht,12)
   B(X+side*.173,Y,t,.189,1.653,.066,alpin?eiche:paper)
   B(X+side*.117,Y-.89,t,.479,.108,1.717,alpin?eiche:stein)
  }
 }
 if(typ==='hof'||typ==='haus'||bern){
  // Die Rückgiebel sind vom nächsten Platz und von der Uferpromenade sichtbar.
  for(let j=0;j<n;j++)for(const i of [-1,0,1]){
   const X=i*w*.274,Y=5.26+j*3.1
   B(X,Y,-9.318,1.365,1.68,.155,0x756251)
   B(X,Y,-9.414,1.198,1.54,.053,(j+i+Math.round(z))%5?0x37454c:licht,12)
   B(X,Y,-9.456,.071,1.51,.049,paper)
   B(X,Y-.914,-9.42,1.587,.132,.37,sockel,17)
  }
  B(0,1.46,-9.376,2.415,2.93,.262,0x513934,19)
  B(0,3.037,-9.549,3.11,.173,.762,slate)
 }
 const count=Math.max(2,Math.floor(w/3))
 for(let j=0;j<n;j++)for(let i=0;i<count;i++){
  const X=(i+.5-count/2)*w/count,Y=5.33+j*3.1,b=werk?w/count-.54:alpin?1.67:1.3
  B(X,Y,.25,b+.28,1.96,.17,werk?charcoal:sockel)
  const warm=(3*i+j+Math.abs(Math.round(z+x)))%7<2
  B(X,Y,.35,b,1.7,.09,warm?licht:0x294054,warm?12:6)
  B(X,Y,.414,.064,1.71,.055,werk?steel:paper)
  B(X,Y+.38,.417,b,.063,.046,werk?steel:paper)
  B(X,Y-.93,.46,b+.37,.12,.37,bern?stein:paper)
  if(!alpin&&!werk&&i%2)for(const d of [-1,1])B(X+d*(b*.5+.36),Y,.32,.48,1.85,.084,bern?smaragd:0x5e4a41)
 }
 if(alpin){
  B(0,4.17,.9,w+.56,.25,1.72,0x61402e,19)
  B(0,5.16,1.71,w+.51,.14,.17,eiche)
  for(let u=.15-w*.5;u<w/2;u+=.24)B(u,4.71,1.7,.153,.91,.12,0x704936,19)
 }
 B(0,H+.04,-4.41,w+.85,.32,10.52,charcoal,6)
 for(const s of [-1,1]){
  const steil=alpin&&n===3?.301:.46
  B(s*w*.244,H+w*Math.tan(steil)*.26,-4.4,w*(steil<.4?.573:.61),.23,10.97,alpin?eis:werk?slate:0x723d32,alpin?21:6,-s*steil)
  B(s*(w/2-.23),1.88,.17,.44,3.76,.52,sockel,17)
  B(s*(w/2-.41),H*.48,.37,.099,H*.96,.093,slate,6)
 }
 const hoehe=w*(alpin&&n===3?.019:.03)
 for(let j=0;j<8;j++)B(0,H+hoehe*(j+.5),.31,w*(1-(j+.53)/8),hoehe+.01,.25,putz,alpin?19:17)
 if(alpin){
  B(w*.26,H+1.31,-3.79,.769,3.32,.792,0x756450,2)
  B(w*.26,H+3.019,-3.79,1.02,.215,1.04,eis,21)
  if(w>10)B(0,5.256,1.716,w+.54,.113,.221,eis,21)
 }
 B(0,.27,.14,w-.57,.51,.36,sockel,17)
 B(-w*.1,1.61,.054,w*.62,2.02,.087,0x372c26)
 B(-w*.1,2.47,.19,w*.62,.13,.33,licht,12)
 for(let i=0;i<7;i++){
  const X=w*(-.34+.078*i)
  B(X,.87,.22,.56,.57,.33,[eiche,ox,steel][i%3],19)
  B(X,1.21,.22,.48,.094,.34,licht)
 }
 B(-w*.1,1.61,.424,w*.63,2.02,.068,0x83a4ba,8)
 B(-w*.1,1.61,.485,.07,2.11,.074,black)
 B(w*.34,1.36,.09,w*.184,2.7,.21,charcoal)
 B(w*.28,1.18,.228,.04,.51,.063,honig)
 B(0,3.58,.433,w+.17,.19,1.33,werk?charcoal:alpin?eiche:smaragd)
 if(schild)k.sign(schild,...pos(0,3.047,.365),Math.min(w*.84,5.35),.54,a,paper,werk?ox:charcoal)
 if(bern){
  for(const s of [-1,1])B(s*(w*.5-.41),1.74,3.29,.76,3.48,1.33,sockel,17)
  B(0,4.08,1.78,w,.68,4.06,sockel,17)
  for(let i=0;i<15;i++){
   const q=(i+.5)*P/15
   B(Math.cos(q)*(w*.5-.41),2.33+Math.sin(q)*1.37,3.25,w*.109,.481,1.39,stein,0,Math.atan2(1.37*Math.cos(q),-(w*.5-.41)*Math.sin(q)))
  }
 }
}
function geruest(k,x,y,z,w,h,d){
 const {box:B,wire:W}=k
 for(const i of [-1,1]){
  B(x+i*w/2,y+h/2,z,.27,h,.32,slate,6)
  B(x+i*w/2,y+.4,z,.52,.8,.62,0x866452,17)
 }
 for(const i of [0,1])B(x,y+h-i*.88,z,w+.47,.14,.29,steel,6)
 for(let i=0;i<12;i++)W(x-w*.5+w*i/12,y+h-.88*(i%2),z,x-w*.5+w*(i+1)/12,y+h-.88*((i+1)%2),z,.135,slate,'beam')
 if(d)B(x,y+h+.18,z,w+.83,.19,d,charcoal,6)
}
function parzelle(k,m,namen){
 for(const [name,typ] of namen){
  const r=m.nodes[name]
  const {x,y,z,w,d,h}=r
  const {box:B,wire:W}=k
  if(typ==='atelier'){
   for(const l of [-1,1])for(let i=1;i<w-1;i+=2.3){
    const X=x-w/2+i
    B(X,y+h-.36,z+l*(d/2-.15),1.76,.32,.125,0x96bbc0,8)
    B(X,y+h-.63,z+l*(d/2-.13),2.21,.106,.11,slate)
   }
   for(let i=2;i<d-1;i+=4.6){
    const Z=z-d/2+i
    B(x,y+h-.81,Z,w-.11,.13,.15,0x514539,6)
    for(const j of [-1,1])W(x+j*(w/2-.15),y+h-1.56,Z,x+j*w*.25,y+h-.13,Z,.14,steel,'beam')
   }
  }else if(typ==='leitung'){
   for(const s of [-1,1]){
    const X=x+s*(w/2-.43)
    for(const i of [0,1,2])B(X,y+h-.46-i*.197,z,.119,.145,d-.37,i===1?rost:steel,6)
    for(let j=1;j<d;j+=3.25)B(X,y+h-.54,z-d/2+j,.31,.94,.077,charcoal)
   }
  }else if(typ==='stein'){
   for(let u=1;u<w-1;u+=4){
    const X=x-w/2+u
    for(const j of [-1,1])B(X,y+h-.79,z+j*(d/2-.144),.28,1.5,.21,stein,17)
    B(X,y+h-.18,z,.28,.258,d,0xb8a282,17)
   }
  }
 }
}
function kloten(k,m,bewegung){
 const {box:B,cyl:C,sign:S,wire:W}=k
 const r=m.nodes.Parkdeck
 for(let j=0;j<12;j++){
  const x=r.x-21+j*3.64
  for(const z of [-106.3,-86.7])B(x,12.019,z,.08,.023,5.86,0xe3d6b4)
 }
 for(const z of [-104.17,-98.74]){
  B(-254,12.017,z,15,.02,.097,paper)
  for(let i=0;i<4;i++)B(-265+i*4,12.017,z,.125,.022,.88,black,7)
 }
 B(-256,15.9,-101,10,.26,6.8,blau,6)
 for(const x of [-260.6,-252.3]){
  B(x,13.91,-104.1,.31,3.97,.31,steel)
  B(x,15.71,-101,.28,.09,5.32,eis,12)
 }
 S('AUSFAHRT  /  SORTIE',-261.08,15.49,-101,5.28,.69,-R,paper,blau)
 S('P 3',-248.17,14.11,-91.72,2.08,.53,-R,white,blau)
 for(let i=0;i<11;i++){
  const x=-245+i*3.48
  for(const z of [-108.5,-98.3]){
   B(x,12.59,z,.138,1.183,.137,light)
   if(i<10)W(x,13.17,z,x+3.48,13.17,z,.085,steel)
  }
 }
 // Durchlaufende Oberlichtbinder und Passagiergalerie.
 for(let j=0;j<13;j++){
  const x=-141+j*4.62,y=16.15+1.93*Math.sin(j*P/12)
  B(x,y,-62,4.64,.183,39.6,0x8197a5,6,0,0,.117*Math.cos(j*P/12))
  B(x,y-.46,-81.44,4.39,1.02,.093,0x9dcede,8)
  B(x,15.35,-62,.134,.57,38,0x455e70,6)
  B(x,14.986,-62,.11,.05,37,0xe1effd,12)
 }
 for(let i=0;i<5;i++){
  const X=-179+i*3.96
  B(X,9.32,-69,.07,3.1,.087,slate)
  B(X,8.87,-69,3.44,1.07,.108,black)
  if(i===2)S('R17   /   SPERRGUT',X,8.87,-68.93,3.17,.56,0,white,ox)
 }
 for(const s of [-1,1]){
  for(let x=-139;x<-86;x+=4.6)if(Math.abs(x+120)>1.8)B(x,10.08,-62+11.55*s,.064,.93,.1,steel)
 }
 const b=m.props.find(b=>b.type==='band'&&b.room==='Sortierband')
 if(b){
  const koffer=k.begin(b.x,b.y+b.h/2,b.z)
  B(b.x,b.y+b.h/2+.213,b.z,.75,.41,.45,0xb95d34,6)
  B(b.x,b.y+b.h/2+.213,b.z,.11,.427,.46,licht)
  k.end()
  bewegung.push((s,o)=>{koffer.position.x=b.x+(o.motion?0:1.92*Math.sin(s.t*.65))})
 }
 for(let u=0;u<7;u++)B(20.6+u*.38,2.82,11.23,.36,1.2,.064,u%2?0xbc9374:0x805830,8)
 parzelle(k,m,[['Frachthangar','atelier'],['Gepäcktunnel','leitung'],['Werkstatt','leitung']])
 for(let i=0;i<4;i++)geruest(k,286,0,178+i*12.6,59,10.61,0)
 S('R17  ·  SENDEBILD',267,4.2,218.9,5.2,.7,P,paper,ox)
}
function rast(k,m){
 // Die Vorsortierung trennt Zubringer und Uferroute vor dem ersten Bogen.
 for(const j of [-1,1])k.box(54,3.92,j*11.4,.36,7.84,.36,steel,6)
 k.box(54,7.53,0,.58,.5,23.16,charcoal,6)
 for(const j of [-1,1]){
  k.box(53.57,6.71,j*4.98,.21,2.23,8.98,smaragd,6)
  k.sign(j<0?'A4   LUZERN   ↑':'KÜSSNACHT   ↗',53.44,6.89,j*4.98,7.86,1.22,-R,white,smaragd)
  k.box(53.38,5.74,j*4.98,.16,.073,8.47,paper,12)
 }
 for(let i=0;i<8;i++){
  k.box(8+i*5.48,.34,-10.54,.5,.67,.26,steel,6)
  k.box(10.74+i*5.48,.58,-10.48,5.47,.3,.17,light,6)
 }
 const {box:B,cyl:C,wire:W,sign:S}=k
 const g=m.nodes.Gastraum
 for(const r of [g,m.nodes.Windfang,m.nodes.Küche,m.nodes.Café]){
  const X=r.x+r.w*.29,Y=r.y+r.h-.21,Z=r.z
  W(X,Y,Z,X,Y-1.16,Z,.03,black)
  C(X,Y-1.27,Z,.553,.19,.553,0xd46632)
  C(X,Y-1.381,Z,.526,.03,.526,licht,12)
  k.flat(X,.019,Z,6,6,0xe39731,13)
 }
 for(const t of m.props.filter(b=>b.type==='tischreihe'&&b.room==='Gastraum')){
  k.shade(t.x,0,t.z,t.w+.25,t.d+.25)
  B(t.x,.953,t.z,.39,.026,.29,0x8c9eb1)
  C(t.x+.08,1.016,t.z,.096,.117,.096,paper)
 }
 const p=m.nodes.Halten
 for(const i of [-1,1]){
  B(p.x+i*6,2.38,-6,.4,4.76,.4,steel,6)
  B(p.x+i*6,4.39,0,.39,.12,14.21,licht,12)
 }
 B(p.x,4.89,0,18,.38,19,0x943b24,6)
 S('RASTHOF   /   IM FELD',p.x-9.03,4.859,0,9.2,.49,-R,white,ox)
 for(const j of [-1,1]){
  B(2787+j*1.39,.023,83,.093,.022,5.4,honig)
  B(2787+j*1.56,1.31,83.92,.11,2.62,.115,steel)
 }
 B(2787,.014,83,2.64,.025,5.27,black)
 for(let i=0;i<13;i++)B(2787,.033,80.53+i*.4,2.58,.044,.261,slate,7)
 for(const x of [313,509,813,1081,2230,2550,3470,3880,4180])for(let i=0;i<4;i++){
  const z=x<2240?-260:187
  front(k,x+i*13,-1,z,10+(i%3),i%2+1,z<0?0:P,i%2?0xa99879:0x978d7c,'','haus')
 }
 for(let i=0;i<3;i++){
  const X=760+i*5
  B(X,18.62,-89,4.98,.89,93,0x635951,6)
  for(const j of [-1,1])B(X,8,-101+19*j,3.42,20,.84,0x767773,17)
 }
 for(const i of [-1,1])for(let j=1;j<8;j++)B(2716+j*1.35,.046,i*2.7,.52,.027,.122,licht,12)
 parzelle(k,m,[['Servicehalle','atelier'],['Reifendienst','leitung']])
 S('MEGGEN   ›',4729,2.05+4,54,3.5,.62,-R,paper,blau)
 for(let i=0;i<6;i++)C(4737,5.1,54+i*2.67,.128,2.19,.128,i%2?licht:stein,i%2?12:0)
}
function villa(k,m){
 const {box:B,sign:S,cyl:C,wire:W}=k
 S('38',-52.155,5.188,-44.77,.29,.32,-R,paper,black)
 for(const z of [-44.83,-44.72])C(-52.16,4.94,z,.076,.043,.076,honig,12,0,0,R)
 for(const s of [-1,1])for(let i=0;i<10;i++){
  const x=-52.7+i*2.78
  B(x,4.035,-41+s*.94,.88,.018,.234,0x4b4c4b,4)
 }
 for(let i=0;i<10;i++)B(9.4+i*.98,7.82,17.31,.109,.239,1.57,0x8a5c35,19)
 for(const x of [9.17,18.9])B(x,5.95,17.35,.17,3.91,.194,eiche,19)
 B(14,7.947,17,10.62,.147,2.39,0x5b453b,19)
 for(const q of m.doors.filter(d=>d.storm)){
  const quer=q.w>q.d
  for(const a of [-1,1])for(const v of [-.83,.83]){
   const u=(quer?q.w:q.d)/2
   B(q.x+(quer?u:a*.091),q.y+v,q.z+(quer?a*.091:u),.075,.17,.075,0xbd8d54,6)
  }
 }
 const r=m.nodes.Aufnahmeraum
 B(r.x+.96,12.016,r.z+1.32,4.7,.028,2.83,0x594837,19)
 for(let j=0;j<12;j++)B(23.82,13.71,5.47+j*.51,.16,3.33,.468,j%3===0?0x41383a:0x34383d,17)
 for(const z of [6.4,10.5]){
  W(23.65,15.52,z,15.43,15.52,z,.073,charcoal,'beam')
  for(const x of [17,20,22]){
   C(x,15.23,z,.44,.53,.44,black)
   C(x,14.951,z,.419,.032,.419,licht,12)
  }
 }
 B(17.8,12.035,10.47,6.48,.065,.186,black,7)
 B(17.8,12.084,10.47,6.48,.029,.097,honig,11)
 for(let i=0;i<3;i++)B(1.72+i*.42,5.62,5.18,.421,3.17,.062,0xa48b73,19)
 for(let j=0;j<6;j++)B(15.3+j*.24,4.92,16.93,.102,1.81,.035,0x9d8262,19)
 k.flat(19.75,4.02,7.45,4.16,4.1,0xe8b55b,13)
 parzelle(k,m,[['Haustechnik','leitung'],['Doppelgarage','leitung']])
}
function reuss(k,m,bewegt){
 const {box:B,cyl:C,sign:S,wire:W}=k
 for(let j=0;j<6;j++){
  k.halo(-232.91,.04+j*.035,-120.82,.88,.88,.096,0xc39866,0,R)
  const z=-131+j*9.1
  if(j<2)front(k,-191,4,z,8.91,j%3+2,-R,[0xb29674,0x9b6951][j],j?'BÄCKEREI  /  FRÜH':'','haus')
 }
 // Am Knoten bleiben die acht Meter breite Gasse und die beiden Lauben getrennt.
 for(const [x,w,n,f,s] of [[-117.8,9.4,3,0xb29871,'TUCH'],[-109,7.8,4,0xb39683,'ZUNFT'],[-90.1,8.4,3,0xb88054,'KORNHAUS'],[-81.3,8.9,2,0xac8259,'SAATGUT']])
  front(k,x,4,-116,w,n,0,f,s,'laube')
 // Der Bäckergasse folgen zwei Abzweige nach Nordosten und einer in den Backhof.
 for(const [x,z,w,n,a,s] of [[-164,-37.8,10,3,P,'ZOPF   ·   BROT'],[-153.4,-37.8,10.6,2,P,''],[-141.8,-32,10.7,3,P,''],[-132.1,-28.8,8.1,2,P,'KAFFEE'],[-165,-77,9.8,4,0,'MÜLLEREI'],[-151.8,-71.4,12.5,3,0,'']])
  front(k,x,4,z,w,n,a,n===3?0xc39c69:0xa98b6b,s,'haus')
 for(const q of m.props.filter(b=>b.type==='brot'))k.flat(q.x,q.y-q.h/2+.029,q.z,4.22,3.83,honig,13)
 const u=m.nodes.Bildwagen
 for(const z of [-.08,.08])for(let i=0;i<3;i++)W(u.x,u.y+.032,u.z+z,u.x-3.4,u.y+.028,u.z+1.43+z+.09*i,.039,black)
 for(let j=0;j<3;j++)B(u.x-.47+j*.45,4.023,u.z-.93,.33,.028,.092,honig)
 const blinker=k.begin(u.x,4.08,u.z)
 k.flat(u.x,4.08,u.z,4,4,0xe1ad53,13);k.end()
 bewegt.push((s,o)=>blinker.visible=!!s.sw.unterbruch&&(o.motion||s.t%.76<.4))
 parzelle(k,m,[['Gewölbe','stein'],['Arkaden','stein'],['Alte Markthalle','atelier']])
 for(let j=0;j<6;j++){
  const x=-43+j*7.5
  B(x,11.37,-154,3.2,.69,32,0x88664c,6)
  B(x,11.77,-154,3.04,.14,31.87,licht,12)
 }
 S('WOCHENMARKT',-24,9.3,-135.25,8.4,.79,0,paper,0x33574e)
 for(let j=0;j<15;j++)B(-215+j*1.6,1.64+j*.119,-100,.72,1.53,1.18,0x827464,17)
}
function flugbucht(k,m,bewegt){
 const {box:B,cyl:C,wire:W,sign:S}=k
 for(const s of [-1,1]){
  for(let j=0;j<4;j++){
   B(-82.34-j*.4,5.07,s*(6.8+.21*j),.32,10.19,1.221,0x3e616b,6,0,s*(.14+j*.037))
   B(-82.56-j*.4,2.91,s*(6.8+.21*j),.27,1.111,1.093,0x92b9c1,8)
  }
  B(-82.34,4.97,s*6.289,.31,9.91,.12,honig,11)
  B(-90.3,.028,s*3.3,19,.028,.09,honig)
  for(let i=0;i<7;i++){
   const x=-121+i*5.95
   B(x,10.24,s*7.6,.28,.25,15.6,slate)
   W(x,10.14,s*15.76,x,11.92,s*4,.159,steel,'beam')
   B(x,11.91,s*7.55,3.78,.078,12.5,0xaed8ec,12)
  }
 }
 B(-82.29,10.86,0,.457,2.72,13.79,0x31515e,6)
 S('SEEFLUG   4',-82.553,10.19,0,5.21,.71,-R,paper,0x234d65)
 S('WERFT  /  SÜD',-101.21,2.66,4.88,1.67,.23,-R,paper,0x305262)
 B(-101.31,2.89,0,.21,.234,10.83,0x4b6e78)
 for(const z of [-3.5,3.5]){
  B(-106.4,3.09,z,5.1,.154,.24,black)
  B(-106.4,2.993,z,4.97,.05,.173,0xffe5b1,12)
 }
 for(let i=0;i<9;i++)B(-99+i*2,.024,-3.84,1.2,.019,.083,paper)
 k.flat(-95,.033,.07,15,11,0xffbb56,13)
 for(let i=0;i<9;i++)C(17,.12,-24+6.18*i,.8,.71,.8,0xb33824,6)
 C(-32,3.33,5,.14,6.68,.14,steel)
 const sack=k.begin(-32,6.63,5)
 for(let i=0;i<8;i++)C(-32,6.6-i*.067,5+i*.347,.66-i*.052,.371,.66-i*.052,i%2?paper:0xd0673d,0,R+.19)
 k.end();bewegt.push((s,o)=>sack.rotation.y=o.motion?.45:.45+.24*Math.sin(s.t*1.25))
 for(const z of [20,35])geruest(k,2819,0,z,18,13,0)
 for(const x of [2810,2828])B(x,12.8,27.5,.83,.98,21,0xad4329)
 for(const j of [-1,1])W(2819+j*1.9,12.42,29,2819,5.41,29,.074,black)
 k.halo(2819,5.09,29,.75,1.04,.13,honig)
 parzelle(k,m,[['Segelmacherei','atelier'],['Tauwerk','leitung'],['Werkzeugraum','leitung']])
 for(const r of m.props.filter(v=>v.type==='werkbank'))for(let j=0;j<5;j++)B(r.x-.47+j*.24,r.y+.52,r.z,.117,.094,.41,j%2?steel:ox,6)
}
function schoe(k,m){
 const {box:B,wire:W,cyl:C}=k
 for(let i=0;i<17;i++){
  const t=i/16,u=-265+70*t,v=-38-56*t
  for(const a of [-1,1]){
   const x=u+a*(13+2*Math.sin(i*1.27)),z=v+a*(a>0?21:28)
   if(a>0&&i<4)continue
   const h=a<0?24+Math.sin(i*1.16)*9:1.4+Math.cos(i*1.41)*2.8
   B(x,-13+h*.46+t*9,z,8,28+h,9,0x6a6a65+i%3*0x070605,17,.047*i,1.23,.073)
   if(i%4===1&&a<0)baum(k,x,h*.7+t*9,z,.94)
  }
 }
 const q=m.nodes.Messkanzel
 for(const s of [-1,1]){
  B(q.x+5*s,q.y-11,q.z,.81,22,6.8,0x76736d,17)
  C(q.x+5*s,q.y+1.52,q.z-3,.12,3.05,.12,steel)
 }
 B(q.x,q.y+3.15,q.z-2,10.51,.19,3.75,slate)
 for(const u of [0,1])for(let j=0;j<21;j++){
  const a=(j+.5)*P/21
  B(91+28.3*Math.cos(a),6.27+28.3*Math.sin(a),13.18+u*7.48,4.33,1.52,1.53,0x978c77,17,0,0,a+R)
 }
 for(const x of [63,119])B(x,10.5,16.875,5.5,41,9.39,0x736b60,17)
 for(let x=75;x<114;x+=8)W(x,35.8,17,x,6.27+Math.sqrt(28.3**2-(x-91)**2),17,.73,stein,'beam')
 parzelle(k,m,[['Strassengalerie','stein'],['Obere Galerie','stein']])
}
function reduit(k,m){
 const {box:B,cyl:C,wire:W,sign:S}=k
 // Torsturz mit versenkten Bolzen, Schutzrahmen und gelbem Prüfstreifen.
 for(const x of [-285.24,-283.94,-282.1,-275.38,-266.12]){
  for(const s of [-1,1]){
   const z=-141.8+s*5.01
   B(x,11.85,z,.44,3.72,.456,0x354542,6)
   B(x-.03,11.01,z,.49,.71,.51,0xcea13f,11)
   W(x,12.89,z,x,13.58,z-s*.86,.31,steel,'beam')
   for(let i=1;i<5;i++)C(x-.242,10+i*.79,z,.131,.091,.131,light,6,0,0,R)
  }
  B(x,13.59,-141.8,.49,.33,10.42,0x465454,6)
  B(x,13.391,-141.8,.21,.072,2.1,0xd0e0bc,12)
 }
 S('FZ    /    PRÜFSTAND',-284.08,12.61,-136.04,2.62,.462,-R,paper,0x234337)
 for(const s of [-1,1])for(let i=0;i<5;i++){
  B(-280+i*3.32,10.023,-145+s*.77,3.26,.024,.39,0x535451,4)
  B(-280+i*3.32,10.031,-145+s*1.49,2.31,.026,.077,honig)
 }
 B(-276,10.03,-145,6.28,.042,.96,charcoal,7)
 for(let u=0;u<20;u++)B(-278.95+u*.3,10.062,-145,.123,.024,.91,steel,6)
 for(let j=0;j<5;j++){
  if(!j)B(-280.17,11.2,-136.43,.51,.81,.039,0x252e31)
  C(-283.5,14.25+j*.21,-140,.17,15,.17,j%2?0x362829:0x354440,6,R)
 }
 for(const r of m.props.filter(p=>p.type==='einzelbett'||p.type==='bett')){
  B(r.x,r.y+r.h/2+.058,r.z,.41,.106,.56,0x796f52,19)
 }
 const kant=m.nodes.Kantine
 S('ESSENSAUSGABE',kant.x,kant.y+2.85,kant.z-14.26,4,.44,0,paper,smaragd)
 parzelle(k,m,[['Filterkammer','leitung'],['Rückkühler','leitung'],['Schachtende','leitung'],['Druckschleuse','leitung'],['Schlaftrakt','leitung'],['Schaltgang','leitung']].filter(([name])=>m.nodes[name].w))
 for(let i=0;i<7;i++){
  B(12+i*3.77,7.23,15.75,.34,.56,12.29,slate,6)
  B(12+i*3.77,6.91,15.75,.18,.083,5.78,0xaddbc2,12)
 }
}
function oberalp(k,m){
 const {box:B,cyl:C,sign:S}=k
 // Jedes Chalet besitzt eine eigene Traufe. Am Holzerweg und am diagonalen
 // Skischuhweg bleiben breite, von der Talstation aus lesbare Ausgänge.
 for(const [x,z,a,n,w,ton,s] of [[-182,42,0,2,12.3,0x915f3e,'GASTHOF  POST'],[-172.6,41,0,3,6.2,0x775139,''],[-154.9,39.3,0,2,9.2,0x995c30,'BERGSPORT'],[-181,24,0,2,11.6,0x754d32,''],[-136,58,-R,3,10.8,0x98744d,'KÄSEREI'],[-178,79,P,3,10.6,0x7d4936,''],[-165,79,P,2,13.1,0x8b683f,'DORFLADEN'],[-151.5,80,P,3,11.1,0x956542,'']])
  front(k,x,-.21,z,w,n,a,ton,s,'hang')
 S('MIETE  /  SERVICE',-152.42,3.018,57.49,4.38,.455,0,paper,ox)
 B(-152.42,3.423,55.2,6.57,.15,4.8,paper,21)
 for(let j=0;j<13;j++){
  const t=j/12,x=-163+t*45,z=60-t*36
  for(const s of [-1,1]){
   k.ell(x+s*3.4,.024,z+s*3.41,4.64,.32+.24*Math.sin(j*2.15)**2,2.78,0xc9ceca,21,0,-.67)
   B(x+s*.76,.019,z+s*.87,.27,.026,4.8,0xb2bbc1,21,0,-.897)
  }
 }
 const platz=m.nodes.Dorfplatz
 B(platz.x-5,.135,platz.z+4,2.02,.27,.9,0x8b7255,19)
 for(const x of [-170.03,-167.97])C(x,.519,64,.17,1.038,.17,0x694529,19)
 for(let j=0;j<8;j++)B(479+j*1.83,138.12,22.54,.1,4.18,.22,0x5a3922,19)
 B(486,136.024,14.21,3.32,.034,1.51,0x5f3b32,7)
 const g=m.nodes.Gasthaus
 for(const x of [g.x-12,g.x+12])B(x,1.91,g.z-8.33,2.35,.13,.067,0xffd693,12)
 parzelle(k,m,[['Talstation','atelier'],['Skikeller','leitung']])
}
function schattenried(k,m){
 const {box:B,cyl:C,wire:W,sign:S}=k
 B(-209.5,1.78,-95.841,3.02,1.21,.064,0x938b6d,8)
 B(-209.5,2.52,-95.86,3.12,.116,.16,licht,12)
 for(let j=-1;j<=1;j++)B(-209.5+1.45*j,1.75,-95.89,.11,1.46,.1,steel)
 S('WERK   10',-209.5,.695,-95.88,2.38,.43,P,paper,smaragd)
 k.flat(-209.5,.041,-96.1,5.61,5.2,0xf49e53,13)
 for(const z of [-120.6,-113.6,-109.4]){
  for(let i=0;i<4;i++)k.shaft(-208,5.17+i*1.26,z,4.9-i,4.7,4.8-i,0x304e3f)
 }
 // Die drei Stämme im offenen Saum kommen aus swiss-bau. Die zweite
 // Baumgruppe steht jenseits des Wegs und überdeckt keine Spielkamera.
 for(const [x,z,s] of [[-238,-122,1.26],[-236,-114,1.1],[-242,-106,1.52],[-233,-98,1.27],[-228,-94,.97],[-231,-84,1.41],[-223,-79,1.57],[-222,-68,1.11],[-227,-62,1.52],[-202,-129,1.09],[-193,-124,1.38],[-187,-128,1.73],[-190,-102,1.08],[-194,-97,1.21],[-186,-87,1.2],[-195,-78,1.42],[-192,-69,.91],[-186,-66,1.51]])baum(k,x,-.53,z,s)
 for(let i=0;i<13;i++){
  const z=-103+i*5.25
  C(-198,.94,z,.088,2.79,.088,steel)
  if(i)for(const h of [.38,1.97,2.29])W(-198,h,z,-198,h,z-5.25,.042,steel)
  if(i%4===0)C(-198,2.418,z,.167,.23,.167,honig,12)
 }
 for(let i=0;i<11;i++)B(-214+i*.6,-.043,-95+i*4,1.1,.052,4.08,0x375b60,20,0,.151)
 for(let i=0;i<3;i++)geruest(k,-135,0,-41+i*13.5,65.8,10.61,0)
 for(const x of [-140,-130])B(x,4.16,-50.62,.215,8.38,.34,honig,11)
 B(-135,8.39,-50.62,10.31,.33,.474,0xffc879,12)
 k.flat(-135,.018,-54,12,18,0xe9a141,13)
 for(let i=0;i<6;i++){
  const x=-11.25+i*4.55
  B(x,10.22,1.15,.092,4.39,.15,steel,6)
  W(x,7.86,.14,x-1.95,5.77,0,.19,0x776344,'beam')
 }
 for(const y of [8.24,10.78,11.27])B(-.45,y,.853,12.6,.102,.093,0x35464a,6)
 S('ROLLWEG   B',-78,4.98,-16.29,5.2,.57,0,paper,blau)
 parzelle(k,m,[['Werkbucht','atelier'],['Verbindungsgang','leitung'],['Nordhalle','atelier']])
}
function montage(k,m){
 const {box:B,cyl:C,wire:W,sign:S}=k
 for(const [i,x] of [-106,-92,-78,-64].entries())
  front(k,x,0,42-i*6.8,13.22,2+i%2,0,i%2?0x7a4632:0x894934,i===0?'WERK  /  OST':'','werk')
 for(const z of [54.26,57.25]){
  B(-115.43,1.42,z,.152,2.71,.152,steel)
  B(-111.57,1.42,z,.152,2.71,.152,steel)
 }
 S('PORTIER',-115.63,2.297,55.86,2.16,.276,-R,paper,0x1b453c)
 k.flat(-113.71,.013,55.6,4.13,3.68,0xfdd183,13)
 for(let i=0;i<13;i++){
  const x=-119+i*5.9
  B(x,1.04,65,.12,2.12,.12,charcoal)
  if(i>1)for(const y of [.21,1.12,2.03])W(x-5.9,y,65,x,y,65,.072,steel)
 }
 for(let j=0;j<6;j++){
  const x=8+j*10
  B(x,16.65,25,10.7,.245,47.64,0x733f31,6,0,0,.196)
  B(x+5,16.31,25,.14,2.17,47.3,0xa2bcbd,8)
  for(const z of [5,18,32,43])W(x-5,15.21,z,x+5,17.41,z,.143,slate,'beam')
 }
 for(const z of [17.2,30.5])B(36,13.43,z,59.8,.293,.46,0xd29431,6)
 B(31,13.21,24,.99,.823,13.8,0xa95523,6)
 for(const z of [24,24.8])C(31,11.82,z,.063,2.73,.063,black)
 k.halo(31,10.31,24.4,.88,1.19,.19,honig)
 for(let j=0;j<39;j++)B(8+j*1.57,6.029,28.7,1.38,.056,2.12,charcoal,7)
 for(const z of [27.6,29.8])B(38,6.057,z,61,.09,.138,honig,11)
 for(const x of [677,683,689])B(x,8.9,42.9,.76,6.4,1.13,0x968779,17)
 for(const j of [-1,1])B(624,10,-249.8+19*j,3.5,9.36,1.56,0xb25b25,6)
 B(624,15.01,-249.8,1.64,1.11,40.51,0xac5828)
 S('OSTRING   /   LIEFERUNG',623.15,15,-249.8,14,.77,-R,white,0x974424)
 for(let j=0;j<3;j++)geruest(k,1190,6,-18+j*18,53,9,0)
 for(let j=0;j<8;j++)B(1190,15.12,-21+j*6,54,.126,5.9,luft,8)
 parzelle(k,m,[['Kulissenbau','atelier'],['Requisite','atelier']])
}
function bern(k,m){
 const {box:B,wire:W,sign:S,cyl:C}=k
 for(let i=0;i<11;i++){
  const z=70+i*11.8,x=-301+2.7*Math.cos(i*.54)
  front(k,x,0,z,11.76,2+i%3,R,[0x807e69,0xb0a17e,0x949684][i%3],'','laube')
 }
 for(const [x,z] of [[-260,138],[-261,123],[-260,106],[-242,128],[-242,96]]){
  C(x,3.2,z,.426,6.5,.43,0x49362b,19)
  for(const a of [-1,1])W(x,3.33,z,x+1.34*a,5.4,z+.43,.189,0x49362b)
  k.ell(x,6.2,z,6.8,4.6,7.34,0x496435)
  k.ell(x-1.3,7.2,z+1.12,4.19,3.9,4.18,0x637438)
 }
 for(let j=0;j<11;j++){
  const z=146-j*5.6,x=-262.42+Math.cos(j*.41)*1.2
  B(x,-.295,z,13.22,.436,6.11,0x8f8c7b,22)
  B(x-5.89,.16,z,.42,.64,6.09,0x777762,17)
 }
 for(const i of [-1,1])for(let j=0;j<5;j++)if(i>0||j!==2)front(k,-108.56+j*9.28,12,142+i*17.64,9.12,3+j%2,i<0?0:P,0x9e987d,j===0?'BUND  /  BUCH':'','laube')
 const r=m.nodes.Bühne
 for(let j=0;j<6;j++){
  const x=r.x-7.71+j*3.05
  W(x,12.035,9.74,x,12.035,18.37,.059,steel)
  B(x,19.05,10.63,.19,3.15,.19,black)
 }
 for(const s of [-1,1]){
  for(let j=0;j<10;j++)B(r.x+8.95*s,16.1,9.17+j*.34,.43,6.86,.38,j%2?0x762633:0x541626,19)
 }
 for(const r of m.props.filter(p=>p.room==='Setzerei'&&p.type==='regal')){
  for(let j=0;j<11;j++)B(r.x,12.31+j*.12,r.z,.31,.072,.9,eiche,19)
 }
 parzelle(k,m,[['Setzerei','stein'],['Lauben','stein'],['Publikumsfoyer','atelier']])
 S('ALTSTADT   ·   RATHAUS',-230.71,12.78,142,4.43,.47,-R,paper,smaragd)
}
function anschluss(k,r,bewegt){
 const {x,y,z}=r
 k.box(x,y+.034,z,.55,.068,.36,charcoal,6)
 for(const i of [-1,1])k.wire(x+i*.165,y+.047,z,x+i*.165,y+.041,z-1.02,.04,i===1?ox:black)
 for(const [i,f] of [honig,0x50ed9c,0xff4c36].entries()){
  const q=k.begin(x,y,z)
  k.box(x,y+.079,z,.29,.032,.084,f,12)
  k.flat(x,y+.097,z,.97,.69,f,13)
  k.end()
  bewegt.push(s=>q.visible=i===(s.sw.unterbruch?2:s.sw.signal||s.sw.connected?1:0))
 }
}
export function ortsbau(k,m,bewegt){
 ortskanten(k,m,front)
 if(m.n===1)return
 const bauen=[null,null,kloten,rast,villa,reuss,flugbucht,schoe,reduit,oberalp,schattenried,montage,bern]
 bauen[m.n](k,m,bewegt)
 werkbild(k,m,bewegt)
 arbeitsbild(k,m,bewegt)
 if(m.n===4||m.n===5)reussbild(k,m,bewegt)
 if(m.n===5||m.n===12)anschluss(k,m.nodes[m.n===5?'Bildwagen':'Bildtechnik'],bewegt)
 for(const b of m.solids.filter(b=>b.bau&&!b.boden&&b.mat==='glass')){
  const quer=b.w>b.d
  for(const d of [-.5,0,.5])k.box(b.x+d*(quer?b.w:0),b.y,b.z+d*(quer?0:b.d),.17,b.h,.17,steel,6)
 }
 for(const b of m.props)if(b.h>.45&&b.w<8&&b.d<8)k.shade(b.x,b.y-b.h/2+.005,b.z,b.w+.37,b.d+.37)
}
