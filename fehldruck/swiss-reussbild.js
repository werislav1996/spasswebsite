// Ausbau für Meggen und Luzern. Die Einrichtung bleibt an die vorhandenen
// Möbelkörper, Türöffnungen und Dachhöhen gebunden.
import {black,charcoal,slate,steel,paper,white,ox,red} from './world-ink.js'
import {sendung,teilbild} from './swiss-requisiten-bild.js'
const P=Math.PI,R=P/2,eiche=0xb68b58,nuss=0x604433,kupfer=0xbd7244,messing=0xc9994f,
 glas=0x8097a6,salbei=0x577769,kiefer=0x315549,see=0x45677d,licht=0xffdf9c,creme=0xe7d9ba
export function reussbild(k,m,bewegt){
 if(m.n===4)haus(k,m)
 if(m.n===5)altstadt(k,m,bewegt)
}
function leselicht(k,x,y,z,h){
 const {box:B,cyl:C,quad:Q}=k
 C(x,y+.031,z,.231,.064,.231,nuss)
 C(x,y+h/2,z,.031,h,.031,messing)
 k.shaft(x,y+h,z,.415,.282,.415,0xe6ae61)
 C(x,y+h-.092,z,.269,.085,.269,licht,12)
 Q(x,y+h-.097,z+.094,.771,.79,1,licht,13)
}
function kraut(k,x,y,z,scale){
 k.cyl(x,y+.118*scale,z,.258*scale,.241*scale,.258*scale,0xa85936)
 k.cyl(x,y+.218*scale,z,.285*scale,.063*scale,.285*scale,0xbd794a)
 for(let i=0;i<8;i++){
  const a=i*2.4,t=.097*scale,b=scale*(.295+.047*(i%4))
  k.ell(x+t*Math.cos(a),y+b,z+t*Math.sin(a),scale*.072,scale*.292,scale*.099,i%2?0x405e3c:0x7a9045,0,.26,-a,-.61)
 }
}
function leinen(k,x,y,z,breite,hoehe,f){
 const {box:B}=k,n=Math.ceil(breite/.111)
 for(let i=0;i<n;i++){
  const b=breite/n,X=x+(i-(n-1)/2)*b
  B(X,y,z+(i%2)*.047,b+.022,hoehe-.021*(i%4),.082,i%2?f:0xb59e87,14,0,i%2?.42:-.43)
 }
}
function haus(k,m){
 const {box:B,cyl:C,flat:F,wire:W}=k
 // In der Küche bleibt die gegnerische Sicht durch das Regal an die
 // beiden vorhandenen Sichtkörper gebunden. Die Abstellflächen sind schmal.
 for(const q of m.props.filter(b=>b.room==='Wohnküche'&&b.type==='kueche')){
  B(q.x+.372,5.177,q.z,.068,.491,q.d,0xb4c9c3,3)
  B(q.x+.374,5.435,q.z,.071,.033,q.d,steel)
  B(q.x,6.637,q.z,.664,.117,q.d,0x314748)
  B(q.x-.213,6.555,q.z,.127,.048,q.d-.214,licht,12)
  k.flat(q.x-.327,4.965,q.z,.98,2.04,0xffdb84,13)
  B(q.x+.102,5.254,q.z-.298,.024,.447,.02,0xa9dbdf,8)
  for(let j=0;j<5;j++){
   const z=q.z-.23+.089*j
   C(q.x-.107,5.073,z,.252,.037,.249,creme,0,R+.103)
   B(q.x-.171,4.997,z,.369,.092,.018,steel)
  }
 }
 for(let j=0;j<7;j++){
  const z=6.598+j*.729
  B(23.726,7.051,z,.472,.713,.715,j%3?0x3b6060:0x426563)
  B(23.482,6.811,z,.022,.036,.322,messing)
 }
 for(const z of [6.231,7.327,8.423]){
  W(20.54,7.791,z,20.54,6.597,z,.022,black)
  k.shaft(20.54,6.516,z,.487,.328,.487,kupfer)
  C(20.54,6.411,z,.281,.079,.281,licht,12)
  F(20.54,5.756,z,.96,.878,licht,13)
 }
 B(20.54,5.777,7.327,.276,.061,3.328,nuss,19)
 for(const z of [5.943,7.916])kraut(k,20.54,5.811,z,.78)
 for(let i=0;i<3;i++)C(20.734,5.392,6.198+i*.195,.123,.202,.123,i===2?ox:0xb49053)
 F(21.984,4.023,8.117,1.117,3.916,0x8b6651,14)
 for(let j=0;j<8;j++)F(21.984,4.027,6.411+j*.485,1.11,.036,0xe7c794,14)
 const ess=m.props.find(b=>b.room==='Wohnküche'&&b.type==='tisch')
 if(ess){
  F(ess.x,4.807,ess.z-.131,.657,.411,paper,14,.127)
  for(let i=0;i<3;i++)C(ess.x-.429,4.819+i*.033,ess.z,.322,.031,.322,paper)
  B(ess.x+.224,4.831,ess.z,.228,.069,.162,0x987858,19)
 }
 // Kleine Durchreiche mit drei gerahmten Familiendrucken an der Innenwand.
 for(let j=0;j<3;j++){
  const x=18.292+j*.688
  B(x,5.699,11.897,.574,.674,.054,nuss)
  B(x,5.699,11.858,.504,.606,.029,creme)
  B(x,5.729,11.838,.415,.421,.013,[salbei,see,kupfer][j])
  k.ell(x-.078,5.812,11.823,.131,.127,.027,licht)
  B(x,5.647,11.822,.381,.041,.013,paper)
 }
 // Die Lamellen folgen der versetzten Aussenkante des Wintergartens.
 for(let j=0;j<12;j++){
  const x=9.311+j*.846
  B(x,7.649,14.625,.117,.271,5.227,nuss,19)
  B(x,7.508,14.625,.062,.062,5.158,messing)
 }
 for(let j=0;j<3;j++)B(14,7.452,13.15+j*1.857,9.777,.061,.067,0x7c5944)
 B(14,6.703,17.012,9.852,.097,.116,nuss)
 for(const x of [9.884,18.091])leinen(k,x,5.398,16.969,1.302,2.681,0xd4bd9a)
 B(14,4.964,17.021,9.68,.079,.296,eiche,19)
 for(const [x,a] of [[10.96,.81],[11.247,.52],[12.87,.936],[13.205,.57],[16.927,1.23]])kraut(k,x,5.007,16.93,a)
 for(let i=0;i<2;i++){
  const X=15.507+i*.201
  B(X,5.319,16.803,.178,.621,.271,i?see:ox,19)
 }
 F(13.119,4.019,14.382,4.681,2.311,0x86654c,14,-.035)
 F(13.119,4.024,14.382,4.528,2.157,0xc6a174,14,-.035)
 for(let i=-5;i<=5;i++)F(13.123+i*.393,4.027,14.382+i*.014,.064,2.134,0x865741,14,-.035)
 leselicht(k,9.507,4.818,16.557,.449)
 // Zwei seitliche Leibungen am Fenster zur Bibliothek bleiben vom Boden frei.
 const buche=m.nodes.Bibliothek
 B(buche.x,10.641,15.816,10.27,.16,.217,nuss,19)
 for(const x of [9.381,18.339])leinen(k,x,9.461,15.836,1.097,2.291,0x94715e)
 F(13.928,8.016,12.942,6.12,3.682,0x883e36,14,.025)
 F(13.928,8.022,12.942,5.893,3.447,0xe1c195,14,.025)
 F(13.928,8.026,12.942,5.761,3.296,0x7b3732,14,.025)
 for(let i=-3;i<=3;i++)F(13.93+i*.641,8.029,12.942-.016*i,.431,.431,0xc18a59,14,.801)
 for(const x of [11.53,14.28,17.015]){
  C(x,10.154,15.869,.091,.226,.09,messing,0,R)
  W(x,10.158,15.769,x,10.303,15.347,.039,messing)
  B(x,10.306,15.282,.689,.098,.141,0x73513e)
  B(x,10.252,15.277,.604,.033,.107,licht,12)
  F(x,9.961,15.561,1.294,.457,licht,13)
 }
 for(const b of m.props.filter(b=>b.room==='Bibliothek'&&b.type==='regal'&&b.w>b.d)){
  B(b.x,9.968,b.z,b.w+.061,.061,b.d+.067,nuss,19)
  if(b.x<12.5||b.x>16)continue
  for(let j=0;j<3;j++)B(b.x-.189,10.03+j*.065,b.z,.466,.059,.292,[see,ox,salbei][j],14,0,j*.148)
 }
 leselicht(k,18.344,8.843,14.209,.531)
 F(18.165,8.87,14.61,.398,.571,paper,14,.148)
 for(let j=0;j<7;j++)F(18.017+j*.034,8.874,14.562,.009,.339,slate,0,.148)
 // Koffer hinter der Studiowand haben Filzunterlagen und Kabelbinder.
 for(const q of m.props.filter(p=>p.type==='koffer'&&p.y>12)){
  F(q.x,12.016,q.z,q.w+.402,q.d+.322,0x776354,14)
  F(q.x,12.022,q.z,q.w+.267,q.d+.199,0x4a3b37,14)
 }
}
function altstadt(k,m,bewegt){
 backstube(k,m)
 kornmarkt(k,m)
 handel(k,m)
 sender(k,bewegt)
}

// Ein Aufschnitt durch den Laden an der Nordwand. Backbleche, Auslage
// und Kühlgitter werden aus den vorhandenen Tresen und Brotkästen bemessen.
function backstube(k,m){
 const {box:B,cyl:C,wire:W,flat:F,sign:S}=k
 const r=m.nodes.Konditorei,z=r.z-r.d/2+.121
 B(-75.46,5.543,z,12.673,3.078,.091,0x477169,17)
 B(-75.46,4.479,z+.046,12.661,.936,.07,0x324c48,19)
 B(-75.46,6.729,z+.087,12.712,.487,.122,0xd3b177)
 S('KONDITOREI    AM   KORNMARKT',-75.461,6.736,z+.169,6.508,.338,0,nuss,null)
 for(let i=0;i<4;i++){
  const x=-80.119+i*3.03
  B(x,5.67,z+.078,2.892,1.432,.091,nuss)
  B(x,5.658,z+.138,2.688,1.292,.065,0x322622)
  B(x,6.272,z+.193,2.612,.043,.103,licht,12)
  for(let j=0;j<3;j++){
   const y=5.069+j*.379
   B(x,y,z+.178,2.618,.055,.257,eiche,19)
   for(let a=0;a<8;a++){
    const X=x+(a-3.5)*.312
    if(i===3){
     B(X,y+.156,z+.152,.248,.252,.182,[ox,kiefer,see][(a+j)%3])
     B(X,y+.147,z+.255,.192,.094,.018,creme)
    }else{
     const braun=[0xd79544,0xb05c2e,0xd6a05c,0xd9b385][(i+j+a)%4]
     k.ell(X,y+.123,z+.191,.279,.197,.215,braun,0,0,.22)
     for(const s of [-1,1])B(X+.043*s,y+.177,z+.272,.067,.017,.043,creme,0,.36,0,-.64)
    }
   }
  }
 }
 for(const x of [-81.441,-77.484,-73.939,-70.113]){
  W(x,7.792,-76.96,x,6.717,-76.96,.021,nuss)
  k.shaft(x,6.667,-76.96,.531,.341,.531,0xb65d34)
  C(x,6.558,-76.96,.346,.101,.346,licht,12)
  F(x,4.029,-77.037,3.661,4.102,licht,13)
 }
 for(const a of m.props.filter(b=>b.room==='Konditorei')){
  if(a.type==='tisch'){
   const y=a.y+a.h*.5
   C(a.x,y+.016,a.z+.27,.244,.033,.244,creme)
   C(a.x,y+.078,a.z+.27,.161,.142,.164,0x995936)
   C(a.x,y+.157,a.z+.27,.137,.017,.137,creme)
   F(a.x+.091,y+.024,a.z-.265,.196,.293,paper,14,.17)
  }
  if(a.type==='tresen'){
   for(let i=0;i<5;i++){
    const Z=a.z+(i-2)*.576
    C(a.x,5.123,Z,.485,.074,.485,paper)
    C(a.x,5.26,Z,.412,.221,.412,i%2?0x935b44:0xe8c892)
    for(let j=0;j<7;j++)k.ell(a.x+Math.sin(j*.9)*.139,5.387,Z+Math.cos(j*.9)*.139,.083,.059,.083,ox)
   }
   B(a.x+.351,5.328,a.z,.036,.531,3.244,glas,8)
   B(a.x,5.61,a.z,.753,.042,3.244,glas,8)
  }
 }
 // Ofentüren neben den Wärmeschränken, weit weg von der Osttür.
 for(const x of [-82.9,-80.66,-78.44]){
  B(x,5.441,-67.124,2.172,2.842,.138,0x55565b,6)
  for(let j=0;j<3;j++){
   const y=4.731+j*.769
   B(x,y,-67.212,1.899,.646,.084,0x342821)
   B(x,y,-67.271,1.764,.418,.033,j===1?0xd98e41:0x503930,12)
   B(x,y+.177,-67.338,1.433,.049,.059,steel)
   B(x+.936,y,-67.282,.054,.056,.034,j===1?0x88bb8a:ox,12)
  }
 }
 for(const q of m.props.filter(b=>b.room==='Bäckergasse'&&b.type==='brot')){
  for(let j=0;j<3;j++){
   const X=q.x+(j-1)*.611
   B(X,5.592,q.z,.582,.281,.454,0xc48c55,19)
   for(let i=0;i<3;i++)k.ell(X-.177+i*.179,5.755,q.z,.18,.09,.302,0xe8b05f)
  }
  W(q.x,8.148,q.z-.124,q.x,6.856,q.z-.124,.042,slate)
  B(q.x,6.829,q.z-.124,1.482,.136,.349,kiefer)
  B(q.x,6.749,q.z-.124,1.303,.047,.297,licht,12)
 }
}
function giebel(k,x,z,y,breite,stock,richtung,ton,marke,obergeschoss=false){
 const {box:B,wire:W,sign:S}=k,cs=Math.cos(richtung),sn=Math.sin(richtung)
 const pos=(u,h,v)=>[x+u*cs+sn*v,y+h,z-u*sn+cs*v]
 const b=(u,h,v,w,H,d,c,m=0,r=0)=>B(...pos(u,h,v),w,H,d,c,m,0,richtung,r)
 const H=stock*3.012+.36,F=obergeschoss?0:3.416,gesims=H+F
 b(0,H/2+F,-3.33,breite,H,6.684,ton,17)
 b(0,gesims-.106,.064,breite+.18,.228,.51,0xb49370)
 b(0,F+.101,.128,breite+.095,.206,.41,0xddbd88)
 for(const s of [-1,1])b(s*(breite*.5-.152),F+H/2,.044,.289,H,.164,0xc4a674,17)
 // Vom Kleinmarkt und vom Backhof sieht man die schmalen Seiten und
 // die rückwärtige Wohnfassade über den gewerblichen Erdgeschossen.
 for(let j=0;j<stock;j++){
  const Y=F+1.671+j*3.012
  for(const s of [-1,1])for(const t of [-4.951,-1.895]){
   const X=s*(breite*.5+.039)
   b(X,Y,t,.11,1.767,1.418,0x85725c)
   b(X+s*.082,Y,t,.076,1.537,1.242,(j+Math.round(x+t))%4?0x304853:licht,12)
   b(X+s*.131,Y,t,.072,1.581,.066,creme)
   b(X+s*.094,Y-.913,t,.423,.106,1.726,eiche)
  }
  for(const i of [-1,0,1]){
   const u=i*breite*.287
   b(u,Y,-6.701,1.529,1.858,.147,0x8e745b)
   b(u,Y,-6.789,1.274,1.614,.049,(j+i+Math.round(x))%4?0x324853:licht,12)
   b(u,Y,-6.83,.074,1.632,.037,creme)
   b(u,Y-.96,-6.82,1.778,.11,.388,eiche)
  }
 }
 const anz=Math.ceil(breite/3.14),dx=(breite-.781)/anz
 for(let j=0;j<stock;j++)for(let i=0;i<anz;i++){
  const u=(i-(anz-1)*.5)*dx,Y=F+1.661+j*3.012,erker=j===0&&i===1
  const t=erker?.967:.156
  if(erker){
   b(u,Y,.57,1.941,2.36,1.076,0xc8a269,19)
   b(u,Y+1.196,.527,2.192,.143,1.469,nuss)
   for(const s of [-1,1])W(...pos(u+s*.602,Y-1.61,.028),...pos(u+s*.602,Y-1.17,.947),.109,nuss,'box')
  }
  b(u,Y,t,1.508,1.861,.261,0x96714c)
  const an=(Math.round(Math.abs(z))+i*9+j*19)%7===2
  b(u,Y,t+.143,1.272,1.609,.088,an?licht:0x3e515a,an?12:0)
  b(u,Y,t+.217,.071,1.623,.059,creme)
  b(u,Y+.364,t+.217,1.31,.063,.068,creme)
  b(u,Y-.931,t+.144,1.784,.095,.451,eiche)
  if(!erker&&dx>2.21)for(const s of [-1,1])b(u+s*.903,Y,t,.377,1.701,.106,kiefer,6)
  b(u,Y+1.025,t,1.716,.074,.169,0x74473e)
  for(const s of [-1,1])b(u+s*.221,Y+1.195,t,.637,.074,.131,0x74473e,0,-s*.383)
 }
 for(let j=0;j<12;j++)b(0,gesims+breite*(j+.5)*.021,-3.321,breite*(1-(j+.5)/12),breite*.023,6.527,ton,17)
 for(const s of [-1,1])b(s*breite*.257,gesims+breite*.123,-3.282,breite*.617,.196,7.767,0x783b2f,6,-s*.469)
 b(breite*.236,gesims+breite*.173,-5.224,.709,2.207,.716,0x8b6147,2)
 if(obergeschoss)return
 b(0,1.684,-4.398,breite,3.42,4.524,0x674538)
 b(0,1.418,-1.986,breite*.79,2.796,.263,0x31494d)
 for(let i=0;i<6;i++){
  const u=breite*(i-2.5)*.113
  b(u,.763,-1.404,breite*.107,1.382,.951,nuss,19)
  b(u,1.512,-1.426,breite*.089,.178,.368,i%2?0xa75736:eiche)
  b(u,2.596,-1.906,breite*.099,.121,.312,licht,12)
 }
 b(0,1.424,-.842,breite*.791,2.768,.079,glas,8)
 for(const s of [-1,1]){
  b(s*breite*.241,1.449,-.751,.097,2.827,.124,nuss)
  b(s*(breite/2-.304),1.72,-.871,.65,3.457,2.014,0x9b856c,17)
  b(s*(breite/2-.304),.228,-.828,.861,.467,2.118,0x816f5b)
 }
 b(0,.076,-.768,breite,.134,1.614,0x887860,5)
 b(0,3.046,-.274,breite-.811,.562,.32,kiefer)
 if(marke)S(marke,...pos(0,3.037,-.087),Math.min(breite*.69,5.1),.435,richtung,creme,null)
}
function kornmarkt(k,m){
 // Die Schneisen zu Backhof, Konditorei, Arkaden und Laubengang bleiben frei.
 for(const a of [
  [-133.6,-80.4,8.533,3,P,0xc4a271,'ZUR MÜNZE'],[-94.781,-76.43,10.43,3,P,0xd3a56f,'TUCHHAUS'],
  [-75.8,-85.041,8.332,4,-R,0xc18c6d,'EISENWAREN'],[-75.8,-94.632,10.749,3,-R,0xc1ad87,'BUCHBINDEREI'],
  [-75.8,-104.049,7.766,4,-R,0xd6b993,'MÜHLE'],[-123.946,-86.614,9.876,3,R,0xc7906b,'BLUMEN']
 ])giebel(k,a[0],a[1],4,...a.slice(2))
 for(const [x,w,n] of [[-81.6,8.792,3],[-72.61,8.722,4]])giebel(k,x,-79,7.901,w,n,P,0xd5ad79,'',true)
 for(let i=0;i<3;i++)giebel(k,-94.33+i*7.261,-44,7.601,7.236,2+i%2,P,[0xc8a777,0xc0986a,0xc48c69][i],'',true)
 const {box:B,wire:W,sign:S}=k
 B(-99.96,4.047,-107,20.6,.082,.164,0x998368,5)
 for(let j=0;j<10;j++){
  const x=-122.083+j*4.882
  B(x,4.023,-78.742,4.787,.046,.112,0x97856f,5)
 }
 for(const q of m.props.filter(q=>q.room==='Kornmarkt'&&q.type==='kiosk')){
  const n=q.z<-99
  B(q.x,6.484,q.z,.087,.341,2.395,kiefer)
  for(const s of [-1,1])W(q.x,6.515,q.z+s*.923,q.x,6.734,q.z,.039,nuss)
  if(n)S('FRÜHMARKT',q.x+.065,6.49,q.z,1.717,.211,R,paper,kiefer)
 }
}

// Die Bohlen und Stahlbinder setzen über den Standreihen an. Die Halle
// behält die Kreuzung in der Mitte für Lieferverkehr und Gegenverkehr.
function handel(k,m){
 const {box:B,cyl:C,wire:W,flat:F,sign:S}=k
 for(let j=0;j<6;j++){
  const x=-96.074+j*3.621
  for(let i=0;i<19;i++){
   const a=(i+.5)*P/19,z=-40+Math.cos(a)*3.808,y=6.302+Math.sin(a)*1.084
   const L=Math.hypot(3.808*Math.sin(a),1.084*Math.cos(a))
   B(x,y,z,.474,.293,L*P/19+.037,i%3?0xb8a17f:0x96856d,17,Math.atan2(1.084*Math.cos(a),3.808*Math.sin(a)))
  }
  for(const s of [-1,1]){
   B(x,5.157,-40+s*3.856,.457,2.321,.24,0x92775b,17)
   B(x,6.229,-40+s*3.756,.636,.274,.419,0xbfa987)
  }
  if(j%2===0){
   W(x,7.376,-40,x,6.791,-40,.031,charcoal)
   C(x,6.68,-40,.283,.37,.286,licht,12)
   for(const y of [6.467,6.917])C(x,y,-40,.326,.081,.331,kiefer)
   F(x,4.039,-40,6.192,5.626,licht,13)
  }
 }
 for(const z of [-37.771,-42.229])B(-87,4.013,z,21.653,.017,.076,nuss)
 const r=m.nodes['Alte Markthalle']
 for(let j=0;j<6;j++){
  const x=r.x-21.007+j*8.382
  B(x,9.574,r.z,.191,.152,36.627,0x334d48,6)
  for(let a=0;a<14;a++)W(x,9.574+(a%2)*1.042,r.z-18.21+a*2.603,x,9.574+((a+1)%2)*1.042,r.z-18.21+(a+1)*2.603,.118,kiefer,'box')
  for(const s of [-1,1]){
   const z=r.z+s*17.969
   B(x,8.17,z,.281,3.638,.363,kiefer)
   W(x,7.474,z,x,9.532,z-s*3.882,.208,kiefer,'box')
  }
 }
 for(let i=0;i<12;i++){
  const x=-47.154+i*4.204
  for(const s of [-1,1]){
   const z=r.z+s*18.269
   B(x,8.298,z,3.832,1.576,.098,0x554635,19)
   for(let j=0;j<4;j++)B(x+(j-1.5)*.922,8.287,z-s*.097,.868,1.421,.083,(i+2*j)%7===0?0xf3cb88:0x48616d,12)
  }
 }
 for(const x of [-42,-24,-6]){
  const z=x===-24?-143.87:-154
  for(const s of [-1,1])W(x+s*1.443,10.708,z,x+s*1.443,8.479,z,.034,slate)
  B(x,8.467,z,3.916,.707,.155,kiefer)
  for(const s of [-1,1])S(x===-24?'GEMÜSE   ·   A':x===-6?'ABHOLUNG':'KÜHLRAUM',x,8.477,z+s*.093,3.447,.419,s>0?0:P,creme,null)
 }
 for(let i=0;i<9;i++)for(const s of [-1,1]){
  const x=-46+i*5.413
  B(x,4.024,-154+s*3.131,4.631,.019,.109,0xd2ac6b)
 }
 for(const p of m.props){
  if(p.room!==r.name)continue
  const {x,z}=p
  if(p.type==='kiosk'){
   const quer=p.w>p.d
   for(const i of [-1,1]){
    const X=x+(quer?i*.866:0),Z=z+(quer?0:i*.866)
    W(X,6.363,Z,X,6.671,Z,.032,steel)
    C(X,6.663,Z,.183,.125,.181,licht,12)
   }
   F(x,4.037,z,3.653,3.023,licht,13)
  }else if(p.type==='palette'){
   const h=p.y+p.h*.5
   for(let i=0;i<2;i++)for(let j=0;j<3;j++){
    const X=x+(j-1)*.439,Z=z+(i-.5)*.465
    B(X,h+.122,Z,.401,.246,.426,0x927354,19)
    for(let a=0;a<5;a++)k.ell(X+Math.sin(a*1.27)*.137,h+.254,Z+Math.cos(a*1.27)*.133,.128,.159,.128,(i+j)%2?0xcf6741:0x95ae58)
   }
  }
 }
}
// Der Wagen selbst und seine Kollision gehören dem Fuhrpark. Das schmale
// Anschlussfeld sitzt auf dessen rechter Aussenhaut und folgt seinem Aufbau.
function sender(k,bewegt){
 const {box:B,cyl:C,wire:W,sign:S}=k
 const g=k.begin(19,4,12.2),x=20.137,z=12.741
 B(x,5.466,z,.148,1.651,2.578,0x233336,6)
 B(x+.097,6.327,z,.311,.085,2.736,slate)
 B(x+.231,6.282,z,.057,.06,2.432,white,12)
 B(x+.121,4.825,z,.353,.13,2.684,steel,7)
 for(let i=0;i<3;i++){
  const Z=z+(i-1)*.811
  B(x+.088,5.803,Z,.061,.473,.755,black)
  if(i!==1){
   B(x+.129,5.803,Z,.027,.371,.661,i?0x162923:0x1e2b3c)
   for(let j=0;j<12;j++){
    const h=.107+.091*Math.sin(j*1.61)+.093*(j%2)
    B(x+.161,5.663+h*.5,Z+(j-5.5)*.05,.013,h,.029,i?0x5fe5ab:0x82b5d8,12)
   }
  }
  B(x+.133,5.496,Z,.013,.045,.686,steel)
  for(let j=0;j<5;j++){
   const h=4.962+j*.099
   B(x+.183,h,Z,.115,.075,.685,0x39484c)
   for(let u=0;u<6;u++)C(x+.265,h,Z+(u-2.5)*.092,.035,.063,.035,u%3===0?0x53edb5:u===4?0xf1b34c:black,u%3===0?12:0,0,0,R)
  }
 }
 B(x+.195,6.152,z,.051,.122,1.736,ox)
 S('REGIE     /     R17',x+.238,6.149,z,1.473,.102,R,paper,null)
 B(20.28,4.812,13.901,.227,.223,.263,black)
 C(20.433,4.802,13.898,.187,.122,.187,kupfer,0,0,0,R)
 W(20.494,4.793,13.898,20.541,4.298,14.443,.069,ox)
 B(19,6.496,12.19,1.258,.102,.552,slate)
 for(const t of [-.6,.6])W(19+t,6.366,12.2,19,6.933,12.19,.093,steel,'box')
 k.end()
 const lampen=[]
 for(let i=0;i<3;i++){
  const lampe=k.begin(19,4,12.2)
  k.poster(sendung(k,i,5),x+.129,5.803,z,.661,.371,R)
  B(x+.252,5.519,z,.048,.046,.36,i===2?red:0x79f8a1,12)
  k.end()
  lampen.push(lampe)
 }
 bewegt.push(s=>{
  const v=s.sw.konvoi?.find(q=>q.id==='swiss05/bildwagen')
  const stand=v&&v.hp>0
  g.visible=!!stand
  const bild=teilbild(s)
  for(let i=0;i<3;i++)lampen[i].visible=stand&&bild===i
  if(!stand)return
  for(const q of [g,...lampen]){
   q.position.set(v.x,v.y,v.z)
   q.rotation.y=-v.yaw
  }
 })
 // Zwei zusammenhängende Häuserzeilen stehen auf dem gegenüberliegenden
 // Quai. Die Lücke zwischen ihnen gehört zum tiefer liegenden Ufergang.
 for(const [x0,count] of [[-18.42,5],[61.1,7]]){
  const laenge=count*10.72,X=x0+laenge*.5-5.36
  B(X,1.18,-96.27,laenge,5.622,13.47,0x816c56,2)
  B(X,3.861,-89.397,laenge,.28,.383,0xab9880,17)
  for(let i=0;i<count;i++){
   const x=x0+i*10.72
   giebel(k,x,-90.883,4,10.658,2+i%2,0,[0xbc8868,0xc2ab88,0x93745a][i%3],'')
  }
 }
}
