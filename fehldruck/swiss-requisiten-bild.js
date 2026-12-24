import {standort,nadelbaum} from './swiss-varianten.js'
import {standBild} from './swiss-marktstand.js'
import {anschriften} from './swiss-zuerich-r17.js'
import {ausgabe} from './swiss-zuerich-ausgabe.js'
import {ostregal} from './swiss-ostregal.js'
import {sonderformat} from './swiss-inventar.js'
import {blache} from './swiss-zuerich-markt.js'
import {sonderbild} from './swiss-inventar-bild.js'
import {personenkraftwagen} from './swiss-fahrbild.js'
import {modell} from './swiss-cockpit-modelle.js'
import {black,charcoal,slate,steel,light,paper,white,red,ox,petrol} from './world-ink.js'
const P=Math.PI,R=P/2,holz=0x99603c,eiche=0xc79761,messing=0xd7ac62,blau=0x20516b,
 tann=0x275a4a,blatt=0x568452,honig=0xffc265,gelb=0xf9bf3a
export function teilbild(s,status=0,lokal=false){
 const {sw,t}=s
 if(sw.n===12){
  if(!sw.connected)return 0
  if(lokal)return sw.sendeschritt===1?1:2
  if(sw.unterbruch||sw.sendeschritt===1)return 0
  return 2
 }
 if(!sw.signal)return status
 if(sw.signal<1)return sw.n===5||sw.signal<.58?1:2
 return sw.n===5&&t-sw.sendestart<3?1:2
}
export function sendung(k,status,ort=0){
 const schnitt=status===2&&ort===12,pass=status===2&&ort===5
 const kennung=schnitt?'vergleich':pass?'pass':status
 return k.stamp('R17/'+kennung,16/9,(g,w,h)=>{
  const rect=(x,y,a,b,col)=>{g.fillStyle=col;g.fillRect(x*w,y*h,a*w,b*h)}
  const text=(t,x,y,n,col)=>{g.fillStyle=col;g.font='bold '+(n*h)+'px Arial';g.fillText(t,x*w,y*h)}
  rect(0,0,1,1,'#151a23')
  g.save()
  if(schnitt){
   g.translate(w*.017,h*.183);g.scale(.59,.74)
  }else if(status){
   // Der weitere Bildausschnitt legt die Technik der Inszenierung frei.
   g.translate(w*.131,h*.136);g.scale(.761,.823)
  }
  for(let i=0;i<18;i++)rect(.027+i*.055,0,.032,.83,i%3?'#674437':'#784d38')
  rect(.087,0,.193,.618,'#a3212a');rect(.118,.247,.13,.072,'#fff5e3');rect(.164,.163,.041,.24,'#fff5e3')
  rect(.765,0,.042,.82,'#151d23');rect(.824,0,.015,.82,'#caaf72')
  // Der fehlende Winkel im Bild begegnet Martin erst wieder zwischen den Kulissenteilen.
  rect(.765,.38,.055,.046,'#ffd270')
  rect(.5,.46,.092,.16,'#ba8661')
  const pfad=(p,col)=>{g.fillStyle=col;g.beginPath();for(const [x,y] of p)g.lineTo(w*x,h*y);g.closePath();g.fill()}
  pfad([[.32,.9],[.37,.59],[.504,.508],[.55,.59],[.596,.51],[.704,.59],[.75,.9]],'#213444')
  pfad([[.5,.517],[.55,.754],[.6,.517],[.55,.583]],'#fff8e3')
  pfad([[.528,.589],[.55,.665],[.578,.589]],'#b22230')
  pfad([[.474,.21],[.58,.152],[.633,.245],[.616,.448],[.571,.513],[.508,.477],[.478,.36]],'#e6ab70')
  pfad([[.475,.34],[.454,.204],[.54,.109],[.624,.183],[.638,.31],[.572,.21],[.495,.252]],'#514039')
  for(const x of [.5,.565])rect(x,.316,.036,.017,'#2f2e30')
  rect(.533,.427,.049,.011,'#784838')
  rect(.3,.692,.5,.19,'#a78a56')
  g.restore()
  if(status===1){
   rect(.013,.276,.111,.39,'#916346')
   for(let i=0;i<5;i++)rect(.015,.31+i*.076,.107,.009,'#634329')
   pfad([[.73,0],[.755,0],[.673,.266],[.654,.264]],'#49493f')
   rect(.613,.225,.116,.064,'#151820')
   rect(.083,.642,.272,.201,'#17191d');rect(.083,.626,.272,.034,'#f7d986')
   text('17   /   B',.112,.778,.094,'#fff')
  }else if(status===2&&!schnitt&&!pass){
   for(let j=0;j<5;j++){
    const x=.077+j*.2
    rect(x,.028,.098,.072,'#343c42');rect(x+.004,.101,.089,.022,'#f5d78e')
   }
   for(const x of [.104,.847]){
    rect(x,.606,.129,.111,'#21282b');rect(x+.012,.586,.039,.039,'#ed3e32')
    pfad([[x+.05,.718],[x+.072,.718],[x+.117,.986],[x+.104,.986]],'#151719')
    pfad([[x+.051,.718],[x+.071,.718],[x+.033,.986],[x+.019,.986]],'#151719')
   }
  }
  if(schnitt){
   // Gleiche Lamellen, Kreuz, Messingwinkel und Transportnummer wie in der Werkhalle.
   rect(0,0,1,.169,'#132633')
   text('MEGGEN   /   ORIGINAL',.194,.117,.071,'#fff4d6')
   rect(.618,.173,.365,.286,'#596571')
   for(let i=0;i<6;i++)rect(.63+i*.055,.18,.019,.265,'#313d44')
   rect(.656,.22,.25,.169,'#161f27')
   for(let i=0;i<3;i++)rect(.666+i*.08,.24,.071,.081,['#bfd4c3','#bd8658','#a33131'][i])
   rect(.676,.36,.175,.012,'#f2d890')
   rect(.618,.443,.365,.079,'#126562')
   text('RÉDUIT   /   MONTAGE',.632,.506,.052,'#fff')
   rect(.618,.53,.365,.225,'#674437')
   for(let i=0;i<10;i++)rect(.625+i*.035,.53,.015,.225,'#996543')
   rect(.659,.53,.07,.225,'#ae2733')
   rect(.668,.609,.052,.031,'#fff');rect(.685,.578,.018,.094,'#fff')
   rect(.877,.531,.018,.222,'#132633');rect(.888,.623,.037,.023,'#f6d780')
   pfad([[.771,.54],[.802,.54],[.866,.75],[.84,.75]],'#d9ab76')
   rect(.618,.755,.365,.08,'#126562')
   text('THUN   /   KULISSE 17',.636,.819,.052,'#fff')
   rect(.016,.849,.967,.151,'#1d6e62')
   text('DIE INSZENIERUNG   /   KEINE KAPITULATION',.048,.951,.068,'#fffbea')
  }else if(pass){
   rect(0,0,1,1,'#203a50')
   pfad([[0,.43],[.21,.21],[.46,.54],[.71,.26],[.91,.12],[1,.3],[1,1],[0,1]],'#8fa7b1')
   pfad([[0,.43],[.21,.21],[.32,.353],[.23,.332],[.16,.412],[.123,.375]],'#eef1ed')
   pfad([[.71,.26],[.91,.12],[1,.3],[.9,.242],[.79,.336]],'#eef1ed')
   pfad([[0,.46],[.33,.58],[.58,.9],[.8,.54],[1,.42],[1,1],[0,1]],'#2d4f55')
   rect(.16,.521,.669,.061,'#f3d8a1')
   for(const x of [.216,.717])rect(x,.578,.05,.241,'#ccb890')
   rect(0,.813,1,.187,'#962c32');text('SIGNAL ÜBERNOMMEN   /   PASS',.074,.94,.088,'#fffbea')
  }else if(status===2){rect(.285,.85,.668,.15,'#1d6e62');text('ORIGINAL  •  KEINE KAPITULATION',.306,.953,.063,'#fffbea')}
  else if(status===1){rect(.33,.816,.64,.157,'#d4b156');text('TAKE 17    «NOCH EINMAL!»',.35,.922,.077,'#161a26')}
  else {rect(.285,.85,.667,.15,'#922027');text('SONDERMELDUNG   /   KAPITULATION',.3,.954,.057,'#fffbea')}
  rect(.025,.046,.122,.09,'#c52931');text('R17',.049,.116,.073,'#fff')
  for(let i=0;i<55;i++)rect(0,i/55,1,.0043,'rgba(0,0,0,.18)')
 },schnitt?384:176)
}
export function mobiliar(k,b,m,bewegt){
 const {x,y,z,h,type:t,angle:A}=b,lo=y-h*.5,ca=Math.cos(A),sa=Math.sin(A),w=Math.abs(ca)>.5?b.w:b.d,d=Math.abs(ca)>.5?b.d:b.w
 const ort=standort(x,z,y),ton=ort%4
 const punkt=(a,b,c)=>[x+a*ca+c*sa,lo+b,z+c*ca-a*sa]
 const form=fn=>(a,b,c,u,v,l,col,mode=0,rx=0,ry=0,rz=0)=>fn(...punkt(a,b,c),u,v,l,col,mode,rx,A+ry,rz)
 const B=form(k.box),C=form(k.cyl),E=form(k.ell),O=form(k.halo)
 const W=(a,b,c,u,v,l,d,col)=>k.wire(...punkt(a,b,c),...punkt(u,v,l),d,col)
 const S=(text,a,b,c,u,v,fg=paper,bg=black)=>k.sign(text,...punkt(a,b,c),u,v,A,fg,bg)
 const bein=(H,col=black)=>{for(const s of [-1,1])for(const j of [-1,1])B(s*(w*.5-.085),H*.5,j*(d*.5-.078),.071,H,.071,col)}
 const becher=(v,H,D,col=ox)=>{
  C(v,H+.067,D,.119,.135,.119,col);C(v,H+.139,D,.102,.009,.102,0x412d20)
  O(v+.066,H+.07,D,.081,.077,.079,col)
 }
 const regal=(i,n,H,weite,F)=>{
  for(let a=0;a<n;a++){
   const X=(a-(n-1)*.5)*weite/n,hoch=.187+.029*((i+2*a)%5)
   B(X,H+hoch*.5,F,weite/n-.009,hoch,.216,[blau,eiche,ox,tann,slate,paper][(a+2*i)%6])
   B(X,H+.071,F+.109,weite/n-.024,.022,.004,messing)
  }
 }
 function tv(a,H,c,L,status=0){
  const v=L*.5625
  B(a,H,c,L+.047,v+.062,.079,black)
  B(a,H-v*.5-.019,c+.041,.056,.009,.009,petrol,12)
  const bild=(u)=>k.poster(sendung(k,u,m.n),...punkt(a,H,c+.042),L,v,A)
  if(m.n===4&&b.room==='Regie'){
   // Beim Abschalten bleibt die schwarze, physische Front stehen.
   // Das Original im Schnitt hat eine eigene Wiedergabe.
   const signal=k.begin(x,lo,z)
   bild(status);k.end()
   bewegt.push(s=>signal.visible=!s.sw.nachtspur?.gestoppt)
  }else if(m.n===12||m.n===5){
   const g=[]
   for(const u of [0,1,2]){
    const q=k.begin(x,lo,z)
    bild(u);k.end();g.push(q)
   }
   bewegt.push(s=>{const f=teilbild(s,status,b.room==='Bildtechnik'||b.room==='Projektorgang');g.forEach((q,i)=>q.visible=i===f)})
  }else bild(status)
 }
 k.shade(x,lo,z,b.w+.56,b.d+.52)
 if(m.n===1&&b.room==='Einkaufshalle'&&t==='obst'){
  B(0,.418,0,w,.836,d,holz,19)
  return blache({B,W},w,d,false)
 }
 if(sonderformat[t])return sonderbild(t,w,h,d,{B,C,E,O,S,W,becher},m)
 switch(t){
 case 'auto':personenkraftwagen(k,x,lo,z,A,ort%6);break
 case 'ausgabe':{
  const van=t==='ausgabe',v={kind:van?'van':'car',id:van?'R17/rot':'parkiert',x,y:lo,z,yaw:-A,hp:1,maxHP:1}
  const fahr=modell(k,v)
  fahr.update(v,{sw:{}})
  if(van&&m.n===1)for(const q of anschriften(b)){
   k.sign('R17',q.x,q.y+.17,q.z,q.w,.64,q.a,white,red)
   k.sign('ZÜRICH FLUGHAFEN',q.x,q.y-.326,q.z,q.w,.33,q.a,white,black)
  }
  else if(van){
   B(0,1.692,d*.5+.031,1.98,1.091,.076,ox)
   S('R17',0,1.896,d*.5+.081,1.42,.517,white,red)
   S('ZRH   ·   KLOTEN',0,1.412,d*.5+.083,1.76,.239,white,black)
  }
  break
 }
 case 'einzelbett':
  bein(.36,holz);B(0,.331,0,w,.235,d,holz,19);B(0,.492,0,w-.03,.194,d-.04,paper)
  B(.328,.618,0,1.366,.124,d-.02,blau,14);B(-.131,.68,0,.161,.032,d-.02,white,14)
  E(-.698,.667,0,.478,.198,.826,paper);B(-w*.469,.471,0,.103,.729,d,holz,19)
  break
 case 'pfeiler':
  B(0,h/2,0,w,h,d,light,5);B(0,.306,0,w+.01,.61,d+.01,slate)
  B(0,1.24,0,w+.025,.54,d+.025,honig,11)
  break
 case 'wagenzug':
  B(0,.42,0,w,.131,d,steel);B(0,.846,0,w-.2,.78,d-.28,0x76513d,6)
  for(const i of [-1,1])for(const j of [-1,1])C(i*.391,.201,j*.858,.391,.13,.391,black,0,0,0,R)
  for(const i of [-1,1])B(0,.966,i*.979,w,1.06,.081,steel)
  break
 case 'tischreihe':
  B(0,.748,0,1.22,.089,.86,eiche,19);B(0,.353,0,.32,.706,.32,charcoal)
  for(const i of [-1,1]){
   B(i*.928,.431,0,.53,.083,.526,slate);B(i*1.165,.67,0,.087,.511,.546,holz)
   for(const j of [-1,1])B(i*.928,.228,j*.198,.437,.41,.054,steel)
   // Die Tabletts sitzen in lokalen Tischkoordinaten, einschliesslich
   // gedrehter Tischgruppen und ihrer Unterkante auf der Platte.
   if(b.room==='Kantine'){
    B(i*.322,.81,0,.512,.035,.466,0x344547)
    C(i*.312,.862,-.042,.286,.069,.286,paper)
    C(i*.312,.897,-.042,.239,.006,.239,0xae633b)
    becher(i*.438,.828,.151)
   }else if(b.room!=='Segelmacherei')becher(i*.389,.793,.13)
  }
  if(b.room==='Segelmacherei'){
   B(0,.805,0,1.13,.025,.736,0xe3d5b8,14)
   for(let j=0;j<4;j++)B(.39,.839+j*.044,0,.18,.044,.21,ox,14)
   B(-.089,.827,.199,.66,.018,.047,eiche,19)
   C(-.415,.908,-.146,.104,.18,.104,blau,14)
  }
  break
 case 'fernseher':
  B(0,.305,0,w,.52,d,holz,19)
  for(let j=-1;j<=1;j++){B(j*.538,.303,.236,.517,.389,.023,j?eiche:charcoal);B(j*.538,.4,.257,.16,.023,.017,messing)}
  B(0,.59,0,w,.05,d,0x503731);B(0,.663,0,.14,.15,.081,black);tv(0,1.199,.025,1.58)
  break
 case 'sofa':case 'leseecke':case 'stuhl':case 'bank':{
  const park=t==='bank',holzstuhl=park||t==='stuhl',polster=(m.n===4?[0x825043,0x935d3e,0x456150,0x914637]:[0x345566,0x435457,0x2e615c,0x794c42])[ton]
  bein(.4,holzstuhl?slate:holz)
  B(0,.42,0,w,holzstuhl?.06:.17,d,holzstuhl?eiche:polster,holzstuhl?19:14)
  if(holzstuhl&&ton%2){
   for(const j of [-1,1])B(0,h*(.61+j*.125),-d*.37,w,h*.212,.148,ton===1?holz:eiche,19,-.09)
   for(const j of [-1,1])B((w/2-.073)*j,h*.61,-d*.43,.068,h*.6,.06,slate,6,-.09)
  }else B(0,h*.71,-d*.37,w,h*.55,.19,holzstuhl?holz:polster,holzstuhl?19:14,-.11)
  if(!holzstuhl)for(const s of [-1,1]){
   B(s*(w*.5-.09),.497,0,.17,.465,d,polster,14)
   if(t==='sofa')B(s*.657,.65,-.116,.43,.47,.21,s===1?eiche:0xaf9b7f,14,-.2,0,s*.19)
  }
  if(park)for(let i=0;i<5;i++)B(0,.468,-.246+i*.12,w,.04,.101,holz,19)
  break
 }
 case 'tisch':case 'schreibtisch':case 'pult':case 'werkbank':case 'steuer':case 'fern':case 'tresen':{
  const hoch=t==='tresen',u=hoch?h:.8,werk=t==='werkbank',konsole=['steuer','fern','pult'].includes(t)
  bein(u,werk?blau:charcoal)
  if(hoch||konsole||werk)B(0,u*.5,-d*.27,w*.96,u-.13,.16,werk?blau:konsole?slate:holz,6)
  B(0,u-.064,0,w,.118,d,werk?steel:konsole?charcoal:eiche,werk?7:konsole?0:19)
  if(werk){
   B(.61,.884,-.108,.742,.19,.313,ox);B(.61,.992,-.11,.259,.041,.07,black)
   for(let j=0;j<4;j++)B(-.74+j*.164,.82,.026,.045,.037,.34,steel,0,0,.15*j)
   B(-.953,.91,0,.19,.225,.203,slate)
  }else if(konsole){
   if(t==='fern'){
    for(let j=-1;j<=1;j++){
     B(j*.794,.914,-.257,.076,.246,.061,black)
     tv(j*.794,1.201,-.253,.72,m.n===4?1:0)
    }
   }else{
    B(0,.858,-.238,.099,.129,.074,black)
    B(0,1.095,-.247,.834,.49,.092,black);B(0,1.125,-.191,.75,.363,.018,0x243d40,12)
    for(let i=0;i<7;i++)B(-.14+.076*Math.sin(i*3),1.258-i*.045,-.18,.26+.122*Math.sin(i),.015,.008,i===1?honig:petrol,12)
   }
   if(t==='pult'&&/Korrektur|Redaktion|Reisebüro|Empfang|Schalter|Rezeption|dienst|büro|Zeitung/i.test(b.room)){
    // Lampe mit zwei Gelenken, ein abgelegter Korrekturstift und Anschluss
    // unter der Tischkante. Der Arm sitzt auf der freien Seite des Monitors.
    C(.735,.815,-.244,.215,.047,.215,blau)
    W(.735,.839,-.244,.817,1.184,-.173,.032,steel)
    W(.817,1.184,-.173,.65,1.286,.04,.032,steel)
    C(.65,1.262,.04,.176,.114,.176,blau)
    C(.65,1.198,.04,.135,.02,.135,0xffcf82,12)
    B(-.792,.803,.235,.218,.014,.019,ox,0,0,.21)
    W(0,.764,-.267,.61,.44,-.258,.019,black)
    W(.61,.44,-.258,.79,.071,-.249,.022,black)
   }
   const andruck=m.n===1&&b.room==='Korrekturplatz'&&t==='pult'
   if(m.n===1&&t==='steuer'&&b.room==='Drucksaal'){
    C(.964,.812,.169,.221,.047,.221,gelb)
    C(.964,.865,.169,.093,.072,.093,black)
    C(.964,.917,.169,.143,.061,.143,red)
   }
   const offset=andruck?-.214:0
   B(offset,.832,.127,w*(andruck?.482:.72),.074,.361,slate)
   for(let i=0;i<11;i++){
    const stelle=offset+(i-5)*(andruck?.077:.092)
    B(stelle,.873,.128,.026,.009,.253,black)
    B(stelle,.881,.128+.081*Math.sin(i),.052,.015,.036,i%4?white:red)
   }
   becher(-w*.416,.8,.039)
   if(t==='fern')S(m.n===10?'SICHT  /  W – S':'R17  ·  VIDEO',0,.635,.003,1.32,.18,paper,ox)
  }else{
   if(m.n===1&&hoch&&b.room==='Zeitungsverkauf'){
    // Rechts liegen die gebänderten Ausgaben. Nur die Kasse steht
    // links neben der freien Durchreiche.
    B(-w*.37,u+.174,-.04,.531,.35,.31,charcoal)
    B(-w*.37,u+.247,.119,.44,.121,.012,0x7dd5ad,12)
    break
   }
   if(m.n!==1||!['Wohnzimmer','Küche'].includes(b.room)){
    B(-.15,u+.004,.01,.428,.017,.336,paper,14,0,.128)
    for(let i=0;i<5;i++)B(-.154,u+.015,-.094+i*.039,.307,.003,.01,i?slate:ox)
   }
   becher(m.n===1&&b.room==='Wohnzimmer'?.514:.32,u-.005,-.03)
   if(hoch){B(-w*.37,u+.174,-.04,.531,.35,.31,charcoal);B(-w*.37,u+.247,.119,.44,.121,.012,0x7dd5ad,12)}
  }
  break
 }
 case 'mischpult':
  bein(.76);B(0,.72,0,w,.1,d,slate);B(0,.81,.14,w,.071,.33,charcoal)
  B(0,1,-.21,.14,.42,.1,black);tv(0,1.132,-.142,.932,1)
  for(let j=0;j<10;j++){B((j-4.5)*.112,.862,.129,.069,.018,.272,steel);B((j-4.5)*.112,.879,.14+.083*Math.sin(j),.069,.042,.046,j%2?black:ox)}
  break
 case 'bett':case 'doppelbett':case 'liege':
  bein(.36,steel);B(0,.27,0,w,.25,d,holz);B(0,.468,0,w*.97,.185,d,paper)
  B(0,.5,-d*.469,w,.8,.11,holz,19)
  for(const i of t==='doppelbett'?[-1,1]:[0])E(i*.447,.62,-.669,.79,.221,.431,white)
  B(0,.571,.295,w*.986,.107,d-.614,t==='liege'?0x99b5b0:0x677d88,14)
  B(0,.636,-.155,w*.985,.026,.129,light,14)
  break
 case 'regal':case 'schrank':case 'spind':case 'akten':{
  if(m.n===1&&t==='regal'&&b.room==='Schlafraum')return ostregal(k,b,bewegt,{B,C,regal})
  const offen=t==='regal',farbe=t==='spind'?0x596e75:t==='akten'?steel:holz
  B(0,h*.5,0,w,h,d-.044,farbe,offen?19:0)
  if(offen)for(let i=0;i<4;i++){
   const y=.08+i*.43
   B(0,.27+i*.43,d*.27,w*.93,.38,.18,0x372d28)
   if(b.einbau==='Weinkiste'&&i===0){
    B(0,y+.154,.123,1.069,.305,.213,eiche,19)
    for(const a of [-.433,.433])B(a,y+.16,.232,.043,.311,.021,holz,19)
    B(0,y+.15,.238,.364,.124,.02,paper)
    B(0,y+.17,.251,.207,.031,.009,ox)
   }else if(/^(Keller|Gewölbe|Speisekammer|Vorrat|Hotelbar|Gasthaus|Kühlraum)$/.test(b.room)){
    for(let j=0;j<6;j++){
     const u=(j-2.5)*.173,glas=i%2?tann:j%3?0x65362a:0x537254
     C(u,y+.123,.157,.117,.244,.117,glas)
     C(u,y+.277,.157,.056,.089,.056,glas)
     C(u,y+.324,.157,.065,.033,.065,eiche)
     B(u,y+.117,.218,.083,.1,.012,j%3?paper:honig)
    }
   }else if(/(Küche|küche|Café|Markt|markt|Kiosk|Mehllager|Einkaufs|Schichtausgabe|Pausenraum)/.test(b.room)){
    for(let j=0;j<5;j++){
     const u=(j-2)*.212,v=.178+(i+j)%3*.061
     B(u,y+v/2,.12,.173,v,.194,[ox,paper,tann,blau,gelb][(i+j)%5])
     B(u,y+.087,.222,.14,.064,.011,paper)
    }
   }else if(/(Werkzeug|Werkstatt|Requisite|Material|lager|Setzerei|Gartenhaus|Schnitt|Filmarchiv)/.test(b.room)){
    for(let j=0;j<3;j++){
     const u=(j-1)*.36
     B(u,y+.126,.111,.331,.247,.22,j%2?blau:steel,6)
     B(u,y+.13,.226,.175,.072,.021,paper)
     B(u,y+.213,.231,.215,.024,.032,black)
    }
   }else regal(i,11,y,w*.87,d*.253)
  }else{
   const n=t==='spind'?4:2
   for(let j=0;j<n;j++){
    const a=(j-(n-1)*.5)*w/n
    B(a,h*.5,d*.5-.021,w/n-.025,h-.092,.036,t==='schrank'?eiche:farbe,t==='schrank'?19:0)
    B(a-.114,h*.485,d*.5,.047,.161,.026,black)
    if(t==='spind')for(let i=0;i<4;i++)B(a,h-.19-i*.043,d*.5,.179,.013,.012,charcoal)
    if(t==='akten')for(let i=0;i<3;i++)B(a,.199+i*.32,d*.5,.218,.063,.01,paper)
   }
  }
  break
 }
 case 'bad':case 'kueche':{
  B(0,.45,0,w,.9,d,light,3)
  for(let i=0;i<4;i++){
   B(w*(i-1.5)/4,.432,d*.5,w/4-.026,.747,.03,t==='bad'?0xdcd6c1:0x456566)
   B(w*(i-1.5)/4,.724,d*.5+.029,.149,.031,.037,messing)
  }
  B(0,.897,0,w,.076,d,white,3);B(-.239,.937,0,.519,.015,.332,steel)
  W(-.19,.942,-.18,-.19,1.18,-.18,.038,slate);W(-.19,1.165,-.18,-.19,1.165,.022,.036,steel)
  if(t==='kueche'){
   const klein=w<2,a=klein?.553:.63
   if(klein){
    // Der Unterbaukühlschrank bleibt bündig zur schmalen Spüle neben der
    // Balkontür und verengt den Durchgang nicht.
    B(-.637,.447,d/2+.026,.387,.753,.029,0xd9dfd6,6)
    B(-.63,.699,d/2+.044,.214,.028,.044,steel)
    B(-.646,.22,d/2+.042,.291,.061,.011,charcoal,7)
   }
   B(a,.942,0,klein?.59:.681,.027,.537,black)
   for(const i of [-1,1])for(const j of [-1,1])O(a+i*.143,.96,j*.124,.211,.211,.211,steel,0,R)
   C(a+.112,1.029,.109,.219,.145,.219,ox);B(a+(klein?-.056:.267),1.086,.11,.187,.033,.045,black)
  }
  break
 }
 case 'machine':case 'maschine':case 'waschturm':
  B(0,h*.5,0,w,h,d,white)
  for(const u of t==='waschturm'?[0,.94]:[0]){
   C(0,u+.408,.345,.486,.055,.486,slate,0,R);C(0,u+.408,.374,.39,.029,.39,u?0x4a7371:blau,0,R)
   B(0,u+.823,.352,.53,.086,.027,charcoal);C(.146,u+.829,.374,.089,.023,.089,light,0,R)
   if(u)B(0,u,.346,w,.033,.032,slate)
  }
  break
 case 'waesche':
  C(0,.23,0,.45,.471,.45,eiche,6);for(let i=0;i<4;i++)E(.089*Math.sin(i*5.2),.455,.071*Math.cos(i),.21,.141,.24,i%2?white:blau)
  break
 case 'mantel':case 'stange':
  if(b.einbau==='Kostümschrank'){
   B(0,h*.5,-d*.45,w,h,.052,holz,19)
   B(0,h-.033,0,w,.066,d,eiche,19)
   B(0,.054,0,w,.108,d,eiche,19)
   for(const i of [-1,1])B(i*(w*.5-.04),h*.5,0,.077,h,d,holz,19)
   B(-w*.258,h*.51,d*.44,w*.445,h-.131,.067,eiche,19)
   B(-w*.09,1.01,d*.51,.031,.287,.039,messing)
  }
  for(const s of [-1,1])B(s*(w*.5-.04),h*.5,0,.061,h,.061,slate)
  B(0,h-.065,0,w,.052,.052,steel)
  for(let j=0;j<5;j++){const a=(j-2)*w*.18;B(a,h-.747,0,.158,1.235,d*.68,[ox,blau,slate,eiche,charcoal][j],14,0,.16);W(a,h-.17,0,a,h-.04,0,.022,steel)}
  break
 case 'brief':
  B(0,h*.5,0,w,h,d,slate)
  for(let j=0;j<4;j++)for(let i=0;i<6;i++){
   const X=(i-2.5)*.375,H=.247+j*.371
   B(X,H,.168,.354,.345,.04,steel);B(X,H+.085,.197,.272,.063,.023,black)
   B(X,H-.07,.198,.153,.051,.018,i===2&&j===2?red:paper)
   if(m.n===1&&[2,6,16,21].includes(i+6*j)){
    B(X,H+.106,.221,.241,.111,.032,i===4?0xc9b58b:paper,0,-.21,0,.08*(i-2))
    B(X+.063,H+.125,.243,.049,.03,.009,i===3?blau:ox)
   }
  }
  S('M.  /  REDAKTION',-.185,.919,.208,.29,.051,white,ox);break
 case 'wagen':case 'velo':{
  const bike=t==='velo'
  if(bike){
   for(const i of [-1,1]){
    O(i*.519,.338,0,.648,.648,.624,black)
    W(i*.515,.337,0,0,.418,0,.066,ox);W(i*.509,.337,0,i*.308,.862,0,.059,ox)
   }
   W(0,.4,0,-.302,.847,0,.06,ox);W(-.32,.797,0,.33,.824,0,.055,ox)
   B(.346,.888,0,.242,.079,.146,black);W(-.302,.849,0,-.339,1.107,.006,.039,steel);B(-.341,1.095,0,.091,.055,.399,steel)
  }else{
   for(const i of [-1,1])for(const j of [-1,1])C(i*.276,.144,j*.387,.281,.059,.281,black,0,0,0,R)
   B(0,.524,0,.573,.367,.924,blau);E(0,.674,-.22,.566,.532,.511,0x658091)
   for(const i of [-1,1])W(i*.255,.186,.357,i*.249,.977,-.483,.038,steel)
   B(0,.978,-.486,.61,.073,.086,black)
  }
  break
 }
 case 'pflanze':case 'palme':case 'blumen':case 'hecke':case 'tanne':{
  if(t==='tanne'){
   nadelbaum(k,x,lo,z,1,m.n===9,true)
   break
  }
  if(t==='hecke'){
   B(0,.675,0,w,1.15,d,[0x315844,0x334c32,0x3e5b3c,0x426144][ton],17)
   for(let j=0;j<7;j++)E((j-3)*w/7,1.204,0,w/5.67,.25+.086*Math.sin(j+ton),d,[0x50744a,0x487041,0x54793d][(j+ton)%3])
   break
  }
  B(0,.218,0,w,.435,d,t==='blumen'?0x837770:0x975136,17)
  for(let i=0;i<11;i++){
   const a=w*.36*Math.sin(i*6.97+ton),v=d*.336*Math.cos(i*2.7+ton)
   E(a,h*.673+.071*Math.sin(i),v,w*.248,h*.523,.174,i%2?blatt:tann,0,0,i,i*.21)
   if(t==='blumen')E(a,h*.942,v,.163,.114,.153,i%2?red:paper)
  }
  break
 }
 case 'uhr':case 'telefon':
  B(0,h*.5,0,w,h,d,t==='uhr'?holz:blau,19);C(0,h-.4,d*.5,.564,.048,.564,paper,0,R)
  if(m.n===4&&t==='uhr'){
   // Villa um 02.17 Uhr. Die kurze Hand steht bereits zwischen 2 und 3.
   for(const [a,r,c] of [[17/60,.243,black],[(2+17/60)/12,.181,ox]])
    W(0,h-.4,d*.5+.031,r*Math.sin(2*P*a),h-.4+r*Math.cos(2*P*a),d*.5+.031,.024,c)
  }else{
   W(0,h-.4,d*.5+.026,.028,h-.159,d*.5+.026,.021,black)
   W(0,h-.4,d*.5+.026,.208,h-.497,d*.5+.026,.03,ox)
  }
  if(t==='telefon')S('TELEFON',0,.709,d*.5+.02,w*.91,.153)
  break
 default:werk(t,w,h,d,B,C,E,O,S,W,tv,m,k,bewegt,punkt,b)
 }
}

// Maschinen und Ladungen. Der Lauf der Transportrollen folgt ausschliesslich der Weltuhr.
function werk(t,w,h,d,B,C,E,O,S,W,tv,m,k,bewegt,punkt,b){
 const f=d*.5
 switch(t){
 case 'kiosk':standBild(k,b,m,S,W);break
 case 'brot':
  B(0,.41,0,w,.82,d,holz,19);B(0,.82,0,w,.085,d,eiche)
  for(let i=0;i<5;i++)for(let j=0;j<3;j++)
   E((i-2)*.36,.951,(j-1)*.231,.335,.172,.184,honig,0,0,-.36)
  B(0,1.16,.414,w,.41,.028,0x9cdef5,8);B(0,1.368,0,w,.054,d,paper)
  S('GIPFELI    1.80',.316,.59,f+.014,.91,.23,paper,charcoal)
  break
 case 'brunnen':
  C(0,.386,0,w,.77,d,0x928778,17);C(0,.779,0,w*.859,.013,d*.859,0x449aaa,20);C(0,.823,0,.43,.163,.43,light)
  O(0,.835,0,w,.145,w,steel,0,R)
  break
 case 'kiste':case 'palette':case 'koffer':case 'kasten':case 'container':
  if(t==='container'){
   B(0,h*.5,0,w,h,d,blau,6)
   for(let i=0;i<18;i++)B((i-8.5)*.321,h*.5,f,.121,h,.03,0x315971)
   S(m.n===2?'ZRH     ·     CH  2416':'R17     ·     CH  2416',0,1.61,f+.024,2.7,.51,white,blau);break
  }
  if(t==='palette'){
   for(let j=-1;j<=1;j++)B(j*.697,.079,0,.161,.151,d,holz)
   for(let i=0;i<5;i++)B(0,.212,(i-2)*.236,w,.114,.221,eiche)
   for(let j=0;j<3;j++)for(let i=-1;i<=1;i++){
    B(i*.512,.445+j*.345,0,.499,.433,d-.051,j%2?eiche:0xb89468,14)
    B(i*.512,.445+j*.345,f-.023,.111,.331,.016,paper)
   }
  }else{
   const variante=standort(b.x,b.z,b.y)%4,clip=t==='koffer'||t==='kasten',c=clip?charcoal:[holz,0x97643f,0xb78752,0x844d2e][variante]
   B(0,h*.5,0,w-.029,h,d-.044,c,clip?7:19)
   if(!clip&&variante===1)W(-w*.42,.084,f-.014,w*.42,h-.084,f-.014,.068,eiche)
   if(!clip&&variante===2)for(const j of [-1,1])B(w*.29*j,h*.5,0,.051,h,d-.007,steel,6)
   if(!clip&&variante===3)for(const j of [-1,1])B(w*.364*j,h*.31,f-.019,.124,.092,.023,0x593820,19)
   for(const a of [-1,1]){
    B(a*(w*.5-.05),h*.5,0,.092,h,d,clip?steel:eiche)
    B(0,h*.5+a*(h*.5-.05),0,w,.087,d,clip?steel:eiche)
    if(clip)B(a*w*.274,h*.71,f,.081,.104,.036,light)
   }
   if(clip)B(0,h*.69,0,w,.046,d,steel)
  }
  if(m.n===2){
   const ziel=b.room==='Abgang'?'B14  /  03':b.room==='Geräteausgabe'?'W 2':b.room==='Ankunftshalle'?'ZRH 04':t==='palette'?'ZRH  /  CARGO':'ZRH'
   S(ziel,0,h*.516,f+.014,w*.74,.224,paper,blau)
  }else S(t==='palette'?'R17   /   KLOTEN':'R 17',0,h*.516,f+.014,w*.56,.245,paper,ox)
  break
 case 'band':case 'presse':{
  for(let j=0;j<4;j++)B((j-1.5)*1.386,.333,0,.186,.666,d-.18,slate)
  B(0,.641,0,w,.228,d,t==='band'?blau:ox)
  B(0,.784,0,w-.08,.09,d*.86,black,18)
  if(t==='presse'){
   for(const i of [-1,1]){
    B(i*1.706,1.607,0,.976,1.56,d,0x315770,6)
    B(i*1.706,1.383,f,.911,1.15,.053,charcoal)
    for(let j=0;j<3;j++)C(i*1.706,1.06+j*.393,f+.014,.29,.072,.29,steel,0,R)
   }
   for(let j=0;j<3;j++)C(0,1.13+j*.474,0,.469,2.578,.469,j%2?paper:charcoal,0,0,0,R)
   B(0,2.294,0,w,.219,d,ox);S('MORGENROT   •   16 000',0,2.29,f+.016,2.35,.181)
  }else{
   for(let i=-1;i<2;i++){
    if(m.n===1){
     ausgabe(k,...punkt(1.347*i,.829,0),.74,.55,b.angle,.094)
     continue
    }
    B(1.347*i,.849,0,.607,.072,.692,i?0xb6a98b:paper,14)
    B(1.347*i,.887,.132,.186,.011,.31,red)
   }
  }
  break
 }
 case 'rollen':
  C(0,.68,0,d,w,d,0xe2d2b2,14,0,0,R)
  for(const i of [-1,1]){
   C(i*.774,.679,0,d+.021,.047,d+.021,ox,0,0,0,R)
   C(i*.829,.679,0,.293,.026,.293,black,0,0,0,R)
   if(m.n===1){
    // Beidseitige Keilleisten greifen bis an den Wickel. Die
    // Vorderkante bleibt innerhalb der Stellfläche des Rollenlagers.
    B(0,.075,i*.515,w-.065,.15,.22,holz,19)
    B(0,.164,i*.45,w-.075,.085,.195,eiche,19,-i*.59)
    C(i*.845,.679,0,.391,.018,.391,eiche,0,0,0,R)
    C(i*.857,.679,0,.235,.009,.235,black,0,0,0,R)
   }
  }
  break
 case 'fass':case 'treibstoff':case 'reifen':case 'kabel':{
  if(t==='reifen'){for(let i=0;i<5;i++)O(0,.12+i*.213,0,.913,.913,1.713,black,7,R);break}
  if(t==='kabel'){
   C(0,.71,0,1.178,1.56,1.178,black,6,0,0,R)
   for(const i of [-1,1])C(i*.781,.71,0,1.397,.094,1.397,holz,19,0,0,R)
   break
  }
  if(t==='treibstoff'){B(0,.92,0,w,1.822,d,ox);B(0,1.39,f,w*.89,.49,.043,slate);S('95     1.78',0,1.418,f+.031,.633,.176);break}
  const variante=standort(b.x,b.z,b.y)%4
  C(0,.558,0,.873,1.11,.873,[0x782d2b,0x8b542c,0x355660,0x35524f][variante])
  const ringe=variante%2?3:4
  for(let i=0;i<ringe;i++)C(0,.074+i*.998/(ringe-1),0,.909,.044,.909,slate)
  if(variante>1)C(0,.6,0,.878,.134,.878,variante===2?eiche:light)
  C(.21,1.12,-.138,.125,.019,.125,variante?steel:charcoal)
  break
 }
 case 'buehne':case 'kulisse':{
  const mirror=1,scaled=w/4
  B(0,.102,0,w,.204,d,holz,19)
  for(let i=0;i<16;i++)B((i-7.5)*w/16,h*.5,-f+.135,w/16-.009,h,.232,i%3?0x674437:0x784d38)
  B(-w*.298*mirror,h*.56,-f+.297,w*.184,h*.84,.054,ox)
  B(-w*.298*mirror,h*.648,-f+.334,w*.118,.17*scaled,.023,paper,12)
  B(-w*.298*mirror,h*.648,-f+.334,.17*scaled,.526*scaled,.023,paper,12)
  B(w*.296*mirror,h*.55,-f+.294,.156,h*.88,.121,charcoal)
  B(w*.321*mirror,h*.576,-f+.37,.23,.095,.039,honig,12)
  if(t==='buehne'){
   if(m.n===11||m.n===12){
    // Die unterbrochene Messingleiste und dieselbe Tafelfuge im Original.
    B(w*.324,h*.55,-f+.319,.047,h*.88,.067,messing,6)
    B(0,.63,.616,.75,.46,.032,ox)
    for(const [a,b] of [[.35,.107],[.107,.35]])B(0,.63,.639,a,b,.021,paper)
   }
   if(m.n===11&&b.room==='Kulissenbau'){
    B(0,1.73,-f+.27,1.73,1.12,.04,charcoal)
    k.poster(sendung(k,0),...punkt(0,1.73,-f+.296),1.65,.928,b.angle)
    S('BERN   /   VORLAGE 17',0,2.32,-f+.292,1.72,.163,paper,petrol)
    for(const u of [-1.53,1.53]){
     W(u,.22,.58,u,2.15,-f+.236,.08,holz)
     C(u,.118,.42,.21,.08,.21,black,6,0,0,R)
    }
   }
   B(0,.739,.391,.904,1.069,.437,0xa78a56)
   B(0,1.263,.39,1.074,.09,.523,holz)
   for(const i of [-1,1])W(i*.33,1.316,.41,i*.233,1.573,.372,.021,black)
  }
  break
 }
 case 'kamera':
  for(let j=0;j<3;j++)W(.332*Math.sin(2*P*j/3),.042,.332*Math.cos(2*P*j/3),0,1.171,0,.04,slate)
  if(b.schwenk!=null){
   const a=b.schwenk,s=Math.sin(a),c=Math.cos(a)
   B(0,1.277,0,.341,.314,.477,charcoal,0,0,a)
   C(s*.265,1.313,c*.265,.224,.225,.224,black,0,R,a)
   C(s*.367,1.316,c*.367,.144,.043,.144,blau,0,R,a)
   B(c*.121+s*.267,1.423,c*.267-s*.121,.045,.043,.029,red,12,0,a)
  }else{
   B(0,1.277,0,.341,.314,.477,charcoal)
   C(0,1.313,.265,.224,.225,.224,black,0,R);C(0,1.316,.367,.144,.043,.144,blau,0,R);B(.121,1.423,.267,.045,.043,.029,red,12)
  }
  break
 case 'motor':case 'turbinen':case 'rohr':
  if(b.einbau==='Wartungskasten'){
   B(0,.451,.096,.85,.339,.384,ox,6)
   B(0,.574,.279,.845,.022,.073,steel)
   for(const i of [-1,1])B(i*.265,.558,.287,.058,.097,.053,messing)
   B(0,.493,.299,.18,.052,.033,charcoal)
  }
  B(0,.143,0,w,.279,d,slate,7)
  for(const j of [-1,1]){
   B(w*.351*j,h*.525,0,w*.183,h*.899,d-.08,0x35656a)
   B(w*.351*j,h*.741,f,.283,.259,.049,black)
   C(w*.351*j,h*.741,f+.019,.173,.044,.173,paper,0,R);W(w*.351*j,h*.741,f+.052,w*.351*j+.041,h*.741+.047,f+.055,.012,ox)
  }
  C(0,h*.574,0,d*.843,w*.949,d*.843,steel,0,0,0,R)
  for(let i=0;i<8;i++)C((i-3.5)*w*.059,h*.574,0,d*.91,.037,d*.91,i%3?0x315254:messing,0,0,0,R)
  break
 case 'skistand':case 'skibank':
  B(0,.143,0,w,.276,d,holz,19)
  if(t==='skistand')for(let j=0;j<9;j++){
   B((j-4)*.154,1.019,0,.133,1.72,.085,[ox,blau,gelb,paper][j%4],0,-.12)
   B((j-4)*.154,.808,.124,.136,.34,.112,black)
  }
  else for(let i=0;i<4;i++)B((i-1.5)*.431,.382,0,.324,.277,.45,i%2?ox:blau)
  break
 case 'boot':
  for(let i=0;i<16;i++){
   const a=(i-7.5)/7.5,s=1-.86*a*a
   B(a*5,1.271,0,.683,1.21,d*s,tann);B(a*5,1.924,0,.693,.16,d*s,paper)
   for(const j of [-1,1])B(a*5,2.14,j*(d*s*.5-.068),.692,.363,.111,ox)
  }
  for(const i of [-1,1])B(i*2.974,.378,0,.53,.781,2.66,holz)
  break
 case 'sand':
  for(let i=0;i<3;i++)for(let j=0;j<4;j++)E((j-1.5)*.53,.158+i*.291,0,.688,.346,1.16,0xbb9a6c,14)
  break
 case 'schild':case 'brett':
  for(const i of [-1,1])B(i*w*.33,.728,0,.061,1.456,.061,slate)
  B(0,h-.364,0,w,.73,.103,blau)
  if(m.n===8&&b.room==='Liftvorraum'){
   for(const i of [-1,1])B(i*w*.33,.031,0,.214,.062,d,slate,6)
   S('←  SCHACHT',0,h-.299,.068,w*.91,.212,paper,blau)
   B(0,h-.572,.061,w-.067,.069,.032,gelb,11)
  }else S(m.zone.split(' · ')[0].toUpperCase(),0,h-.368,.061,w*.91,.244,paper,blau)
  break
 default:throw Error('Unbekanntes Inventar '+t)
 }
}
