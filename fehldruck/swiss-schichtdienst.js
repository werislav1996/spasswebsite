// Lokale Betriebseinrichtungen der zweiten Alpenhälfte. Nur Zustände im
// laufenden Einsatz speichern, die Karte teilen sich auch geladene Partien.
import {frachtFrei54,torhub} from './swiss-schattenried-feld.js'

// Nur die neu belegten Stellen in alten Spielständen freiräumen.
// Insbesondere dürfen die anderen Frachtkisten und das Rolltor nie
// für die Suche nach einem freien Standort ausgeblendet werden.
export function altSchichtdienst(b,n){
 switch(n){
 case 10:return b.id==='Transportkiste'&&b.x===144.23&&b.z===97.8
 case 11:return b.id==='Tunnelnische'||b.id==='Stapel Bühnenböden'
 case 13:return b.auslage==='swiss13/Verteiler West/auslage'||
   b.kind==='sprop'&&b.room==='Ostschleuse'&&b.type==='telefon'||
   b.kind==='swall'&&b.x===24&&b.z===7.5&&b.w===6
 default:return false
 }
}
export function alteOstschleuse(s){
 // Zwischen alter und neuer Wand gibt es einen 21 cm breiten Streifen,
 // der heute frei, aber auf der falschen Seite liegt. Auch ihn erfasst
 // die anschliessende Platzsuche ab der zurückgesetzten Wand.
 for(const p of [s.p,...s.enemies]){
  if(p.board||!p.hp||p.y!==36||p.x<21.395||p.x>26.605)continue
  if(p.z>=6.895&&p.z<=7.105)p.z=7.5
 }
}
export function zielSchichtdienst(q,x,z,n){
 // Die Trennwand wurde von z=6,5 auf 7,5 zurückgesetzt. Wer auf dem
 // alten Schleusenboden stand, muss südlich der neuen Wand bleiben.
 if(n===13&&q.x>=21&&q.x<=27&&q.z>6.5&&q.z<8&&Math.abs(q.y-36)<2)
  return x>=21&&x<=27&&z>7.5
 return true
}

const steg={name:'Technikerbrücke',x:125.75,y:12,z:84,w:10.5,d:2.35,mat:'metal',phase:6}
export function dienstBau(m,solid){
 if(m.n!==12)return
 // Der Steg liegt ausserhalb der statischen Wege der Reserve. Auch die
 // Geschossprobe erhält ihn erst nach der Freigabe durch den Ü-Wagen.
 m.technikersteg={...steg}
 m.podeste.push(m.technikersteg)
 const {x,y,z,w,d}=steg
 solid('sbau',x,y-.12,z,w,.23,d,'metal',{bau:true,modell:true,floor:true,technikersteg:true})
}
const waschspur=x=>192-(x-371)*79/467
const platte=730,duesen=754
function dampf(s,emit){
 const q=s.sw
 if(q.seat!=='tank'||q.dampfAb!=null)return
 const v=q.ride.flotte.find(v=>v.id===q.seat)
 if(!v||v.state!=='fahrt'||Math.abs(v.x-platte)>3.4||Math.abs(v.z-waschspur(v.x)-5)>1.8||s.clouds.length>3)return
 // Einmalige Entlastung vor dem Innenhof. Keine fremde Rauchladung
 // verdrängen. Die unmarkierte Fahrbahn bleibt in beiden Richtungen frei.
 q.dampfAb=s.t
 const x=duesen,z=waschspur(x)+.8
 for(let j=-2;j<=2;j++)s.clouds.push({x,y:7.67,z:z+4*j,until:s.t+6,steam:true})
 emit({type:'sound',name:'steam',pos:{x,y:7.67,z}})
 emit({type:'hint',text:'Dampfventil offen · Sicht für beide Seiten 6 s eingeschränkt',duration:2.5})
}
function ausgerueckt(s){
 const r=s.sw.reserve.find(r=>r.id==='R3')
 if(!r||r.status==='bereit')return false
 // R3 steigt im Stand aus. Der leere Wagen bleibt am Fernsehplatz,
 // die letzten besetzten Sitze und Abmarschierenden halten den Weg zu.
 return !r.ids.some(i=>{
  const e=s.enemies[i]
  return e.hp>0&&!e.ko&&!e.disarmed&&!e.escaped&&!e.resigned&&e.x>=95&&e.x<=122&&Math.abs(e.z-87)<6
 })
}
const tor={id:'Frachtost',x:148,y:2.36,z:81}
function funk(emit,text){
 emit({type:'sound',name:'radio'})
 emit({type:'hint',text,duration:4})
}
const kamera={x:224.69,y:15.4,z:31.61}
export function schichtSchritt(s,emit,clear){
 const {sw:q,p}=s
 switch(q.n){
 case 8:
  // Die Pförtnerkamera protokolliert nur die offene Fläche vor dem
  // Mundloch, in festen Zeitabständen. Keine laufende Personenortung.
  if(q.kameraprobe>s.t)return
  q.kameraprobe=s.t+8
  if(s.enemies.some(e=>e.hp>0&&!e.board&&!e.ko&&!e.disarmed&&!e.escaped&&!e.resigned&&
   e.x>224&&e.x<241&&Math.abs(e.y-12)<.5&&Math.abs(e.z-27)<7.5&&
   clear(s,kamera,{x:e.x,y:e.y+1.36,z:e.z},.02)))q.patrouille=s.t
  break
 case 9:
  if(!q.anflugfunk&&q.seat==='heli'&&!q.passed.heli&&p.x>2670){
   q.anflugfunk=true
   funk(emit,'Schattenried · Dreifachfeuer am Flugplatzrand. Wir setzen zwischen den weissen Balken auf.')
  }
  break
 case 10:{
  const frei=frachtFrei54(s),laeuft=torhub(s,tor)>0
  if(q.frachttor===false&&laeuft)emit({type:'sound',name:'gateOpen',pos:tor})
  q.frachttor=laeuft
  if(!q.bodenruf&&!q.seat&&p.y<3&&Math.hypot(p.x-138.5,p.z-62)<13){
   q.bodenruf=true
   funk(emit,frei?'Bodencrew · Beide Tore zur Hallengasse frei.':'Bodencrew · Nordtor durch P2 gesperrt. Geradeaus zum freien Südtor.')
  }
  break
 }
 case 11:
  dampf(s,emit)
  break
 case 12:
  if(q.signal===1&&!q.technikersteg&&ausgerueckt(s)){
   q.technikersteg=true
   emit({type:'sound',name:'chainLoad',pos:steg})
   if(Math.hypot(p.x-steg.x,p.z-steg.z)<30)emit({type:'hint',text:'Technikerbrücke zum Ladehof frei · offen einsehbar',duration:3})
  }
 }
}
export function dienstStand(s){
 const q=s.sw
 const zahl=(n,t,bis=s.t)=>t===undefined||q.n===n&&Number.isFinite(t)&&t>=0&&t<=bis
 const gesetzt=(n,t)=>t===undefined||q.n===n&&t===true
 return zahl(8,q.patrouille)&&zahl(8,q.kameraprobe,s.t+8)&&gesetzt(9,q.anflugfunk)&&gesetzt(10,q.bodenruf)&&
  (q.frachttor===undefined||q.n===10&&typeof q.frachttor==='boolean')&&zahl(11,q.dampfAb)&&
  (q.technikersteg===undefined||gesetzt(12,q.technikersteg)&&q.signal===1&&q.sendeschritt===3&&q.reserve.some(r=>r.id==='R3'&&r.status!=='bereit'))
}

const P=Math.PI,R=P/2,licht=0xfff3d5,schwarz=0x192731,blau=0x245777,gruen=0x126859
const warn=0xf9c453,rot=0x9e312c,stahl=0x62747b
function anzeige(k,bewegt,test,zeichne){
 const gruppe=k.begin()
 zeichne()
 k.end()
 bewegt.push(s=>gruppe.visible=test(s))
}
function fluchtplan(k,m,bewegt){
 const {box:B,sign:S}=k
 B(19,37.77,4.65,3.2,1.15,.081,schwarz,6)
 // Frontansicht des Zuges mit beiden Scheinwerfern und zwei Schienen.
 B(17.92,37.79,4.7,.52,.59,.035,licht,12)
 B(17.92,37.86,4.72,.424,.216,.02,schwarz)
 for(const j of [-1,1]){
  B(17.92+j*.15,37.6,4.728,.07,.065,.02,warn,12)
  B(17.92+j*.15,37.42,4.7,.05,.18,.02,licht,12,0,0,j*.53)
 }
 S('OST  /  PERSONAL',19.41,38.04,4.703,2.12,.23,0,licht,schwarz)
 // Vom Kabelstollen bis zur Schwelle dieselbe freie Laufachse markieren.
 for(const x of [21.6,26.4,31.2,36]){
  B(x,36.019,6,1.79,.028,.64,schwarz,7)
  for(const d of [-1,1])B(x,36.036,6+d*.25,1.73,.013,.044,stahl,6)
 }
 for(let i=0;i<10;i++)B(38.24,36.023,4.92+i*.24,.32,.027,.235,i%2?warn:schwarz,6)
 const zustand=s=>!s.sw.adlerauge.zug.gesichert?0:s.sw.doors[m.wartung].open===1?2:1
 for(const [i,text] of ['ZUG RETTEN','TOR ÖFFNET','WERKSTATT  →'].entries())anzeige(k,bewegt,s=>zustand(s)===i,()=>{
  const farbe=i===2?0x94ffbc:warn
  B(19,38.31,4.702,3.18,.074,.032,farbe,12)
  S(text,19.41,37.63,4.704,2.12,.36,0,licht,i===2?gruen:rot)
  for(let j=0;j<8;j++)B(21.5+2.25*j,37.19,4.637,1.87,.043,.02,farbe,12)
  for(const x of [21.6,26.4,31.2,36]){
   if(i===2)S('↑',x,36.049,6,.61,.43,-R,farbe,schwarz,0,-R)
   else B(x,36.047,6,.13,.014,.39,farbe,12)
  }
 })
}
function pult(k,bewegt){
 const {sign:S,box:B}=k
 // Die Kamera ist erst hinter der Durchreiche sichtbar. Der Wegweiser
 // hängt von beiden Zugängen aus lesbar über der freien Verladegasse.
 B(199.86,15.14,16.6,.08,.73,3.66,blau,6)
 S('PFÖRTNER  /  KAMERA',199.81,15.14,16.6,3.42,.43,-R,licht,blau)
 S('PORTALSTATUS  →',180,12.052,16.65,3.67,.91,0,licht,gruen,0,-R)
 for(let i=0;i<7;i++)B(182.83+2.41*i,12.027,16.6,1.63,.026,.093,warn,4)
 for(const [x,n] of [[184.2,'17'],[187.38,'24'],[190.56,'31']]){
  S('GOTTHARD  /  '+n,x,13.03,13.745,1.44,.32,0,licht,schwarz)
  for(let i=0;i<4;i++)B(x-.51,12.76-i*.066,13.746,.39+i*.14,.024,.028,licht)
 }
 // Zwei getrennte Geräte zeigen Freigabe und Zeitpunkt der letzten
 // Stichprobe. Am Gotthard beginnt der Einsatz um 09.00 Uhr.
 const z=19.814
 S('BERGPORTAL',201.43,13.606,z,1.04,.206,P,licht,schwarz)
 for(const frei of [false,true])anzeige(k,bewegt,s=>s.sw.evidence===frei,()=>{
  S(frei?'ABZUG FREI':'KOPIE FEHLT',201.43,13.327,z,1.04,.284,P,licht,frei?gruen:rot)
 })
 S('LETZTE STREIFE',202.93,13.606,z,1.04,.206,P,licht,schwarz)
 S(':',202.93,13.327,z,.064,.26,P,licht,schwarz)
 // Die vier Stellen liegen in der Ebene der Röhre. Pro Stelle bleibt
 // jeweils nur eine Ziffer sichtbar, auch nach einem Spielstandwechsel.
 const stellen=[0,1,2,3].map((_,i)=>Array.from({length:11},(_,j)=>{
  const g=k.begin()
  S(j===10?'–':String(j),202.93+[.375,.155,-.155,-.375][i],13.327,z,.2,.26,P,licht,schwarz)
  k.end()
  return g
 }))
 let alt
 bewegt.push(s=>{
  const t=s.sw.patrouille,minute=t==null?-1:Math.floor(t/60)
  if(alt===minute)return
  alt=minute
  const zeit=(9+Math.floor(minute/60))%24*100+minute%60
  for(const [i,ziffern] of stellen.entries()){
   const n=minute<0?10:Math.floor(zeit/10**(3-i))%10
   ziffern.forEach((g,j)=>g.visible=n===j)
  }
 })
 // Die Kamera blickt vom Portal aus ausschliesslich auf den Vorplatz.
 B(224.09,15.35,31.74,.26,.42,.19,stahl,6)
 B(224.38,15.48,31.74,.61,.24,.26,licht,6,0,.4,-.2)
 B(224.67,15.42,31.62,.091,.17,.16,schwarz,6,0,.4,-.2)
}
function schwellen(k,m){
 const {box:B,ell:E,sign:S}=k
 // Vom Trockenraum aus auf die seitlich versetzte zweite Tür verweisen.
 S('BETRIEB  /  MATERIAL   ↑',417.4,136.046,-26,3.92,.91,R,licht,rot,0,-R)
 for(const x of [422,420.7,414.8,413.6])B(x,136.029,-26,.67,.021,.082,warn,6)
 for(const r of [m.nodes.Landepiste,m.nodes.Flugplatzrand]){
  const {x,y,z,w}=r,platz=r===m.nodes.Flugplatzrand
  for(const d of [-1,1]){
   const ende=x+d*(w/2-.6)
   B(ende,y+.032,z,1.7,.027,19.68,schwarz,4)
   B(ende,y+.066,z,1.16,.028,19.24,licht,12)
   for(const j of [-1,1]){
    for(let i=0;i<(platz?3:1);i++)B(ende-d*i*1.57,y+.14,z+j*10.4,.88,.32,.91,platz?0x87ffbc:warn,12)
    // Die Zufahrt von der Wendebucht bleibt auch optisch frei.
    for(let i=0;i<4;i++){
     const a=w/2+6+i*(88-w/2)/4
     E(x+d*a,y-.23,z+j*(10.9+.85*Math.sin(a)),14,.98+.28*(i%3),3.7,0xd3e0ea,21)
    }
   }
  }
 }
}
function fracht(k,bewegt){
 const {box:B,sign:S}=k
 // Vom Rollweg aus schon vor Betreten des Sortierhofs lesbar.
 B(144.91,2.61,70.85,4.93,1.56,.094,schwarz,6)
 S('↑   SÜD   /   FREI',144.91,2.92,70.78,4.66,.55,P,licht,gruen)
 for(const frei of [false,true])anzeige(k,bewegt,s=>frachtFrei54(s)===frei,()=>{
  S(frei?'←   NORD   /   FREI':'NORD   /   P2 SPERRT',144.91,2.27,70.78,4.66,.55,P,licht,frei?gruen:rot)
 })
 for(const z of [73,85,94])S('SÜD   ↑',138.5,.036,z,3.1,.83,P,licht,gruen,0,-R)
 // Auf dem Vorfeld bleibt die östliche Umfahrung der Hallengasse frei.
 for(const x of [162,182,202]){
  B(x,.034,86,6.3,.023,2.23,schwarz,4)
  S('OST  /  AUSFAHRT   ↑',x,.055,86,5.88,1.33,-R,licht,gruen,0,-R)
 }
 for(let i=0;i<9;i++)B(165+i*4.9,.034,83.6,3.14,.03,.167,warn,4)
 for(let i=0;i<6;i++)B(214,.034,88+i*4.9,.167,.03,3.14,warn,4)
 S('AUSFAHRT   ↑',210,.055,96,5.26,1.33,P,licht,gruen,0,-R)
}
export function dienstBild(k,m,bewegt){
 switch(m.n){
 case 13:return fluchtplan(k,m,bewegt)
 case 8:return pult(k,bewegt)
 case 9:return schwellen(k,m)
 case 10:return fracht(k,bewegt)
 case 11:return waschplatz(k,bewegt)
 case 12:return ladekante(k,bewegt)
 }
}
function waschplatz(k,bewegt){
 const {box:B,sign:S,cyl:C,halo:H}=k
 const a=Math.atan2(79,467)
 for(const [x,name,farbe] of [[466,'01   VORWÄSCHE',blau],[531,'02   SPÜLBOGEN',gruen],
   [609,'03   DAMPF',rot],[694,'04   WERKSTATT',schwarz]]){
  const z=waschspur(x)
  B(x-.49,13.45,z,.22,1.63,8.65,farbe,6)
  S(name,x-.61,13.45,z,8.27,1.07,-R,licht,farbe)
  for(const j of [-1,1]){
   const edge=z+j*9.6
   B(x,10.37,edge,.65,3.74,.769,farbe,6)
   if(x===466){
    // Die umlaufenden Bürsten bleiben in der Kontur der Stützen.
    for(let i=0;i<15;i++)C(x,8.38+i*.258,edge,.83,.227,.87,i%3?blau:licht,6)
   }else if(x===531){
    for(let i=0;i<6;i++)B(x,8.82+i*.51,edge-j*.456,.54,.27,.21,stahl,6,-j*.42)
   }else if(x===609){
    H(x-.43,9.5,edge,1.32,1.32,1.32,warn,6,0,-R)
    for(let i=0;i<3;i++)B(x-.43,9.5,edge,.098,1.21,.096,warn,6,i*P/3)
   }else{
    for(let i=0;i<4;i++)B(x,10.28+i*.52,edge,.68,.24,.79,warn,11)
    S('TH  /  04',x-.357,9.81,edge,.78,.34,-R,schwarz,warn)
   }
   // Schlitzrinnen im Nassbereich, Doppelleitung an der Dampfzone
   // und gelbe Stellplatznummern vor dem Hof.
   for(let i=0;i<5;i++){
    const X=x+i*12,Z=waschspur(X)+j*8.27
    if(x<609){
     B(X,6.019,Z,9,.024,.58,schwarz,7,0,a)
     for(let n of [-3,0,3])B(X+n,6.032,Z-n*79/467,.089,.016,.59,stahl,6,0,a)
    }else if(x===609){
     for(const b of [-.27,.27])B(X,6.023,Z+b,11.8,.029,.24,rot,6,0,a)
    }else if(j<0){
     B(X,6.021,Z,7,.024,.17,warn,11,0,a)
     S('W  /  '+(i+1),X,6.033,Z+1.58,3.1,1,-R,schwarz,warn,0,-R)
    }
   }
  }
 }
 const z=waschspur(platte)+5
 // Die gelbe Linie lässt sich bereits aus der tiefen Fahrerposition
 // zwischen den Bögen verfolgen. Zwei Pfeilspitzen weisen zur Platte.
 for(const x of [687,701,714]){
  const f=waschspur(x)+5
  for(const j of [-1,1]){
   B(x,6.036,f+j*1.95,10.8,.025,.14,warn,11,0,a)
   B(x,6.064,f+j*.62,2.63,.028,.42,warn,11,0,a+j*.48)
  }
 }
 // Die Platte öffnet das Ventil nur auf dem rechten Streifen.
 B(platte,6.021,z,6.96,.036,3.71,warn,11,0,a)
 B(platte,6.045,z,6.42,.025,3.31,schwarz,7,0,a)
 for(const j of [-1,1])B(platte+j*2.73,6.065,z-j*.467,.43,.027,3.28,warn,11,0,a)
 S('DAMPF',platte,6.079,z,2.9,1.26,a-R,licht,schwarz,0,-R)
 for(const frei of [false,true])anzeige(k,bewegt,s=>(s.sw.dampfAb==null)===frei,()=>{
  S(frei?'DAMPF  /  PLATTE RECHTS  ↗':'DAMPF ABGELASSEN',693.38,12.27,waschspur(694),8.36,.76,-R,schwarz,frei?warn:stahl)
  for(let i=1;i<6;i++)B(platte-i*5,6.042,waschspur(platte-i*5)+5,2,.025,.54,frei?warn:stahl,12,0,a)
 })
 for(let j=-2;j<=2;j++)B(duesen,6.032,waschspur(duesen)+.8+4*j,.5,.048,3.68,stahl,7)
}
function ladekante(k,bewegt){
 const {box:B,sign:S,halo:H}=k
 const {x,y,z,w,d}=steg
 // Die kabelbestückte Rinne unter dem Übergang hebt sich vom hellen
 // Pflaster des Hofs ab. Die Stahlplatten decken sie erst bei Freigabe.
 B(x,y-.088,z,w,.061,11.1,schwarz,7)
 for(let i=0;i<8;i++){
  const X=x-4.48+i*1.28
  B(X,y-.043,z,.12,.055,11.1,stahl,6)
  for(const j of [-1,1])B(X+j*.23,y-.034,z,.083,.064,11.1,i%3?schwarz:rot,6)
 }
 for(const j of [-1,1]){
  B(x,y-.026,z+j*5.57,w,.12,.27,stahl,6)
  for(const i of [-1,1])for(let t=0;t<3;t++)
   B(x+i*5.08,y+.018,z+j*(2.11+1.27*t),.37,.07,.46,warn,11)
 }
 // Der Weg vom Aareufer knickt schon am oberen Podest nach rechts.
 S('SETZEREI   →',-251,12.044,79.67,3.03,.76,0,licht,gruen,0,-R)
 for(let i=0;i<6;i++)B(-247.83+3.85*i,12.025,80,2.57,.021,.09,0xd5c9a2,17)
 for(const j of [-1,1]){
  const X=x+j*w/2
  B(X,y-.19,z,.16,.38,3.63,schwarz,6)
  for(let i=-5;i<=5;i++)B(X,y+.016,z+i*.305,.31,.033,.303,i%2?warn:schwarz,11)
  // Aufgerollte Kabel auf den Ladeflächen markieren die beiden Auflager.
  const a=X+j*1.56
  for(let i=0;i<5;i++)H(a,y+.071+i*.046,z+2.52,1.33-i*.045,1.33-i*.045,.48,i===3?rot:schwarz,6,-R)
  B(a,y+.102,z+1.98,.095,.23,.156,warn,6)
 }
 S('←  KABELTRASSE',117.7,12.041,85.7,3.66,.64,0,licht,blau,0,-R)
 S('KABELTRASSE  ↑',137.2,12.041,83.34,4.26,.77,0,licht,blau,0,-R)
 // Vom Wagen aus ist schon vor der Freigabe klar, was fehlt.
 const zustand=s=>s.sw.technikersteg?2:s.sw.signal===1?1:0
 for(const [i,text] of ['STEG NACH SENDUNG','AUSRÜCKWEG BELEGT','LADEHOF  ↑'].entries()){
  anzeige(k,bewegt,s=>zustand(s)===i,()=>S(text,119.19,12.046,84,2.05,.45,-R,licht,i===2?gruen:rot,0,-R))
 }
 // Das Wegschild nutzt den vorhandenen Verteiler neben der Ladekante.
 for(const frei of [false,true])anzeige(k,bewegt,s=>!!s.sw.technikersteg===frei,()=>{
  S(frei?'LADEHOF  →':'STEG GESPERRT',119.92,13.312,82.818,.74,.166,0,licht,frei?gruen:rot)
  S(frei?'ZUR REGIE  ↑':'STEG GESPERRT',132.4,12.044,84,2.42,.58,R,licht,frei?gruen:rot,0,-R)
  for(const j of [-1,1])for(const u of [-1,1]){
   const X=x+j*(w/2-.14),Z=z+u*1.52
   B(X,12.23,Z,.18,.55,.18,stahl,6)
   B(X,12.59,Z,.23,.21,.23,frei?0x94ffbc:0xff5529,12)
  }
  if(!frei)return
  B(x,y-.12,z,w,.23,d,stahl,7)
  for(let i=-7;i<=7;i++)B(x+i*.675,y+.003,z,.036,.014,d,schwarz,6)
  for(const j of [-1,1]){
   B(x,y+.022,z+j*1.07,w,.058,.123,warn,11)
   B(x,y-.28,z+j*1.04,w,.18,.15,schwarz,6)
  }
 })
}
