// Ortsfeste Einbauten. Der Grundkörper steht in swiss-gefechtsraum, alle
// Beschläge und Schatten verwenden die Breite und die Höhe dieses Körpers.
import {charcoal,steel,black,paper,light,slate,ox} from './world-ink.js'
import {rotation} from './swiss-zuerich-rotation.js'
const R=Math.PI/2,gelb=0xe9aa35,salbei=0x536858,eiche=0x955d37,rot=0xab402f
export function einbauBild(k,b){
 const {x,z,w,d,art,h,taktik}=b,y=b.y-h/2,quer=w<d,L=quer?d:w,T=quer?w:d,A=quer?R:0
 const opus=b.farbe||0x376472
 const pos=(u,v,t)=>[x+(quer?t:u),y+v,z+(quer?-u:t)]
 const B=(u,v,t,l,g,a,c,m=0,rx=0)=>k.box(...pos(u,v,t),l,g,a,c,m,rx,A)
 const S=(text,u,v,t,l,g,bg=charcoal)=>k.sign(text,...pos(u,v,t),l,g,A,paper,bg)
 const C=(u,v,t,D,H,c)=>k.cyl(...pos(u,v,t),D,H,D,c,6,R,A)
 const kern=(c,m=6)=>B(0,h/2,0,L,h,T,c,m)
 k.shade(x,y,z,w+.35,d+.35)
 switch(art){
 case 'plan':{
  kern(0x344647)
  for(const s of [-1,1]){
   const t=s*(T/2+.028)
   B(0,h*.475,t,L-.2,h*.73,.05,0xe0d4b9,17)
   for(const [j,farbe] of [0xc04927,0x576c46,0x257f95].entries()){
    const v=h*(.24+j*.22)
    B(0,v,t+s*.035,L*.77,.047,.026,farbe)
    for(let i=0;i<5;i++)B((i-2)*L*.17,v,t+s*.06,.135,.135,.033,farbe)
   }
   k.sign(taktik.includes('Stadtplan')?'REUSS   /   SCHIFFFAHRT':'PRÜFSTRECKE  03',...pos(0,h-.21,t+s*.05),L-.29,.26,s>0?0:Math.PI,paper,charcoal)
  }
  B(0,h-.046,0,L+.15,.092,T+.31,steel)
  break
 }
 case 'sitzreihe':{
  const s=z<-62?1:-1,n=Math.round(L/.77)
  B(0,.29,0,L-.1,.21,.41,slate,6)
  for(let i=0;i<n;i++){
   const u=L*((i+.5)/n-.5)
   B(u,.45,0,.705,.152,T-.09,opus,14)
   B(u,.797,-.347*s,.702,.757,.159,opus,14,-s*.12)
   B(u,.99,-.249*s,.531,.199,.045,light,14)
   B(u-.351,.586,.031,.052,.37,.093,steel,6)
   B(u-.351,.727,.036,.078,.066,.53,charcoal)
   if(!i||i===n-1||i===Math.floor(n/2)){
    B(u,.17,0,.108,.34,.18,charcoal)
    B(u,.044,0,.17,.088,.77,steel,6)
   }
  }
  break
 }
 case 'presse':
  if(taktik==='Vierfarbwerk'){rotation(k,b);break}
  B(0,.28,0,L,.56,T,slate,6)
  for(let j=0;j<4;j++){
   const u=(j-1.5)*L/4,tinte=[0x42aac7,0xb7386d,0xd9a531,0x18242a][j]
   B(u,h/2,0,L/4-.06,h,T-.13,0x345654,6)
   for(const s of [-1,1]){
    B(u,1.46,s*(T/2-.038),L/4-.24,1.93,.088,0x182830,6)
    for(let i=0;i<4;i++)B(u,.87+i*.385,s*T/2,L/4-.31,.29,.09,i===2?tinte:steel,6)
    B(u,h-.18,s*T/2,L/4-.11,.21,.03,tinte)
   }
   S('CMYK'[j],u,h-.18,T/2+.026,.21,.21)
  }
  break
 case 'band':
  B(0,h*.45,0,L-.11,h*.9,T-.1,slate,6)
  for(const s of [-1,1])B(0,h-.12,s*(T/2-.05),L,.24,.12,steel,7)
  for(let i=-L/2+.12;i<L/2;i+=.26)C(i,h-.1,0,.18,T-.14,light)
  B(L*.32,h*.66,T*.49,.45,.32,.08,gelb,11)
  break
 case 'kipper':
  B(0,.66,0,L,.51,T-.12,0x363a38,7)
  B(-L/2+1.23,1.79,0,2.46,1.96,T,0xcd682c,6)
  B(-L/2+1.23,2.1,0,2.49,.96,T+.016,0x243239)
  B(-L/2+1.69,2.12,0,.116,1.14,T+.079,0xbf6829)
  B(-L/2-.057,1.26,0,.12,.65,T*.64,charcoal,7)
  for(const s of [-1,1])B(-L/2-.055,1.15,s*1.25,.13,.22,.42,0xffdf89,12)
  B(1.35,1.75,0,L-2.7,1.76,T-.13,0x935236,6)
  for(const s of [-1,1]){
   for(let i=0;i<6;i++)B(-1.44+i*1.09,1.75,s*T/2,.13,1.8,.13,gelb,6)
   for(const u of [-3,1.8,3.24]){
    C(u,.566,s*(T/2-.18),1.13,.39,black)
    C(u,.566,s*(T/2+.02),.58,.08,steel)
   }
  }
  break
 case 'motor':{
  const turbine=taktik.startsWith('Triebwerk'),r=Math.min(h*.76,T*.92,2.82)
  B(0,.23,0,L,.46,T,charcoal,7)
  B(0,h*.45,0,L-.29,h*.69,T-.32,0x3f565c,6)
  const nb=Math.max(2,Math.round(L/1.7))
  for(let i=0;i<nb;i++){
   const u=((i+.5)/nb-.5)*L
   B(u,h*.78,0,L/nb-.15,h*.44,T-.21,steel,6)
   B(u,h*.69,0,.099,h*.62,T-.12,gelb,11)
  }
  for(const s of [-1,1]){
   B(0,.498,s*T/2,L,.123,.063,gelb,11)
   if(turbine){
    C(0,h-r*.5,s*(T/2-.15),r,.33,slate)
    C(0,h-r*.5,s*(T/2+.012),r*.84,.04,black)
    for(let j=0;j<9;j++)k.box(...pos(0,h-r*.5,s*(T/2+.038)),r*.82,.07,.06,steel,6,0,A,j*Math.PI/9)
    C(0,h-r*.5,s*(T/2+.043),r*.26,.17,steel)
   }else{
    for(let j=0;j<5;j++)B(-L*.21,h*(.42+.097*j),s*(T/2-.055),L*.38,.052,.1,charcoal)
    B(L*.27,h*.687,s*(T/2-.035),L*.29,h*.38,.077,slate,7)
   }
  }
  break
 }
 case 'markt':
  B(0,.5,0,L,1,T,0x765237,19)
  B(0,h*.5,-T*.13,L-.12,h-.17,T*.74,opus,19)
  for(const s of [-1,1])B(s*(L/2-.055),h*.5,0,.11,h,T,0x543b2d,19)
  for(let i=0;i<8;i++){
   const u=L*((i+.5)/8-.5)
   B(u,h-.094,0,L/8,.18,T+.24,i%2?opus:paper,14)
   B(u,h-.273,T/2+.097,L/8,.28,.073,i%2?opus:paper,14)
   B(u,1.19,T*.36,L/8-.031,.39,T*.28,eiche,19)
   for(let j=-1;j<=1;j++)k.ell(...pos(u+j*.146,1.43,T*.36),.16,.14,.19,[gelb,rot,0x77a04b][i%3])
  }
  S(taktik.toUpperCase(),0,.63,T/2+.013,Math.min(3.25,L-.4),.42,opus)
  break
 case 'spiel':
  kern(0x98633c,19)
  for(let i=0;i<8;i++)B((i-3.5)*L/8,h/2,T/2,L/8-.025,h-.08,.072,i%2?0x97562d:0xb28243,19)
  for(let i=0;i<5;i++)B(.19*(i%2?1:-1)-.8,.39+i*.367,T/2+.088,.29,.13,.15,[gelb,0x376056,ox][i%3])
  C(.62,1.52,T/2+.053,.83,.16,gelb);C(.62,1.52,T/2+.17,.63,.09,0x253e4d)
  B(0,h-.043,0,L+.29,.129,T+.24,0x457364)
  break
 case 'beet':
  kern(0x918774,17)
  B(0,h-.06,0,L+.09,.12,T+.09,0xc3b699,17)
  B(0,h+.004,0,L-.39,.023,T-.38,taktik.includes('brunnen')?0x578988:0x573d2d,20)
  if(!taktik.includes('brunnen'))for(let j=0;j<L-.52;j+=.47){
   k.ell(...pos(.38+j-L*.5,h+.068,Math.sin(j*9)*.16),.57,.4,.57,j%2>1?0x65814a:salbei)
  }
  break
 case 'hecke':
 case 'schnee':{
  const schnee=art==='schnee'
  B(0,h*.415,0,L,.83*h,T,schnee?0xcbdbe0:0x365135,schnee?21:15)
  const count=Math.ceil(L/.72)
  for(let i=0;i<count;i++)k.ell(...pos((i+.5)*L/count-L/2,h*.75,0),1.02,h*(.47+.12*Math.cos(i*3)),T,schnee?0xe8f2f4:i%2?0x516b3f:0x405b37)
  break
 }
 case 'sperre':
 case 'mauer':
  kern(art==='mauer'?0x9d9484:0xaaa895,17)
  B(0,h-.047,0,L+.02,.094,T+.022,art==='mauer'?0xc1b59b:steel,6)
  if(art==='sperre')for(const s of [-1,1]){
   for(let j=-L/2+.38;j<L/2-.13;j+=1.22)B(j,h*.66,s*T/2,.56,.36,.043,gelb,11)
  }
  break
 case 'papier':
 case 'holz':
  kern(art==='papier'?paper:eiche,19)
  for(let j=-L/2+.08;j<L/2;j+=1.03)B(j,h*.5,0,.089,h,T+.036,art==='papier'?0x596772:0x563a2a,6)
  for(let j=.11;j<h;j+=.32)B(0,j,0,L,.025,T+.024,art==='papier'?0xbab69f:0x59412e)
  break
 case 'fracht':
  kern(opus)
  for(const s of [-1,1]){
   for(let j=-L/2+.125;j<L/2;j+=.37)B(j,h/2,s*T/2,.103,h-.15,.06,opus,6)
   for(const v of [.072,h-.072])B(0,v,s*T/2,L,.14,.09,slate)
   for(const j of [-.34,.34])B(s*L/2,h/2,j*T,.062,h-.21,.073,light,6)
  }
  S('CH  '+Math.abs(Math.round(x*11)),L*.26,h*.74,T/2+.046,L*.29,.45,slate)
  break
 case 'schott':
  kern(0x4c645c)
  for(const s of [-1,1]){
   B(0,h*.56,s*T/2,L-.38,h*.78,.092,0x2b3f3b,7)
   B(0,h*.56,s*(T/2+.049),L-.62,h*.68,.065,0x597169,6)
   B(0,.32,s*(T/2+.066),L-.37,.23,.094,gelb,11)
   C(.2,1.26,s*(T/2+.089),.66,.13,ox);C(.2,1.26,s*(T/2+.17),.49,.055,steel)
  }
  S('DRUCKZONE',0,h-.58,T/2+.11,1.83,.28,ox)
  break
 case 'kulisse':
  kern(black)
  for(const s of [-1,1])for(let j=0;j<4;j++)B(0,.5+.51*j,s*T/2,L-.14,.41,.08,j%2?0x20374a:0x447386,12)
  S('ALPENROT',0,h*.5,T/2+.053,L-.21,.45,ox)
  break
 case 'trennwand':
  kern(opus,14)
  for(const s of [-1,1])B(s*L*.49,h*.5,0,.11,h,T+.062,steel)
  B(0,h*.76,0,L,.132,T+.024,paper,11)
  break
 case 'kontrolle':
 case 'automat':
 case 'strom':
 case 'spind':
 case 'kuehl':{
  const fenster=art==='kontrolle',kalt=art==='kuehl',spind=art==='spind',wahl=art==='automat'
  const farbe=b.farbe??(kalt?0xb8c3bc:spind?0x5e725d:fenster?0x395772:wahl?0x1f4456:slate)
  kern(farbe)
  const n=Math.max(1,Math.round(L/(spind?.72:wahl?1.25:2.1)))
  for(let j=0;j<n;j++){
   const u=L*((j+.5)/n-.5)
   for(const s of [-1,1]){
    const t=s*T/2
    B(u-L/n*.48,h/2,t,.043,h,.07,charcoal)
    if(fenster||wahl){
     B(u,h*.625,t,L/n-.14,h*.35,.08,fenster?0x162530:0x12232a,6)
     for(let a=0;a<(fenster?1:4);a++)B(u,h*(.51+.071*a),t+s*.05,L/n*(a===3?.35:.68),.04,.025,a===1?gelb:0x9bdbce,12)
    }else{
     B(u+.26*L/n,h*.49,t,.058,.27,.12,charcoal)
     for(let a=0;a<3;a++)B(u,h*.82-.064*a,t,L/n*.59,.022,.042,slate)
    }
   }
  }
  B(0,h-.088,0,L+.056,.15,T+.075,fenster?gelb:steel)
  B(0,.085,0,L,.17,T+.061,charcoal)
  if(L>3&&!spind)S(taktik.toUpperCase(),0,h*.32,T/2+.085,Math.min(L*.78,4.37),Math.min(.42,h*.24))
  break
 }
 default:throw Error('Unbekannter Einbau '+art)
 }
}
