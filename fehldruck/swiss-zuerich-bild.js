// Die Beleuchtung des Wohnhauses ist Teil des bestehenden Druckmaterials.
// Das Streulicht endet an Wand und Boden. Es braucht keine Schattenlampen.
import {black,slate,steel,charcoal,light,paper,white,ox,red} from './world-ink.js'
import {sendung} from './swiss-requisiten-bild.js'
import {hausdetails} from './swiss-zuerich-hausbild.js'
const P=Math.PI,R=P/2,holz=0x965a33,nuss=0x66361e,rahmen=0x563726,blech=0x355251,putz=0xeadfc7,
 messing=0xd6a252,licht=0xffda91,blau=0x285777,teal=0x21605f,sockel=0x779181,terrazzo=0xb7b5a7
export function wohnlicht(material){
 material.fragmentShader=material.fragmentShader
  .replace('c*=1.-.32*rule(uv.y*2.,.02);','c*=1.-.045*rule(uv.y*2.,.009);')
  .replace('c*=1.-.42*hatch*dots-.27*hatch*hatch*ticked;', 'c*=1.-.12*hatch*dots-.068*hatch*hatch*ticked;')
  .replace('c*=light;',`
  c*=light;
  if(d<38.&&mode!=1.&&mode!=12.&&mode!=13.){
   // Streulicht in der Durchfahrt und auf dem nassen Boden. Die
   // Reflexe brechen an der Rinnenkante, die Kiesfelder bleiben matt.
   if(world.y>3.97&&world.y<4.14&&n.y>.75&&world.z>160.){
    vec2 q=world.xz;
    float welle=details>.5?.38+.62*hash(floor(q*vec2(3.2,24.)+vec2(0.,.7*sin(tick*4.+q.x)))):.53;
    if(q.y<188.&&q.x>7.&&q.x<56.){
     float tram=1.-smoothstep(.12,2.64,abs(abs(q.x-20.5)-5.42));
     float dach=1.-smoothstep(1.8,12.4,abs(q.y-167.));
     float front=1.-smoothstep(1.2,10.7,abs(q.x-41.25));
     float l=1.-smoothstep(1.,10.,abs(q.y-187.48));
     c+=welle*(vec3(.126,.205,.26)*tram*dach+vec3(.244,.076,.033)*front*l);
    }
    if(q.x>38.5&&q.x<53.5&&q.y>=187.5&&q.y<211.7){
     float licht=1.-smoothstep(.23,3.55,abs(mod(q.y-188.4+3.92,7.84)-3.92));
     c*=vec3(.68,.72,.79);
     c+=vec3(.22,.147,.072)*licht*(1.-smoothstep(1.,6.7,abs(q.x-46.)));
    }
    if(q.x>46.8&&q.x<171.4&&q.y>235.5&&q.y<260.){
     float rinne=1.-smoothstep(.064,.135,abs(abs(q.y-245.29)-.74));
     float fenster=1.-smoothstep(.01,4.9,abs(abs(q.x-96.915)-5.605));
     float tor=1.-smoothstep(1.1,16.,abs(q.x-169.));
     c+=vec3(.33,.202,.062)*(tor+fenster*.67)*welle*(.43+rinne);
     c+=vec3(.07,.12,.151)*rinne*welle;
    }
   }
   if(world.z<13.&&world.z>-.05&&world.x>0.&&world.x<11.5&&world.y>=12.){
    vec3 p=world-vec3(3.25,13.28,.38);
    float tv=1.-smoothstep(.47,2.05,length(p*vec3(.72,1.,1.15)));
    float lampe=1.-smoothstep(.13,1.61,length(world-vec3(4.42,13.37,.43)));
    float arbeit=1.-smoothstep(.36,1.96,length((world-vec3(8.6,13.58,.34))*vec3(.49,1.,1.)));
    c+=tv*vec3(.065,.157,.27)*(.92+.079*sin(tick*3.13));
    c+=vec3(.37,.218,.048)*(lampe+arbeit*.69);
   }
   if(world.y>11.9&&world.z<8.2&&world.x>10.){
    float bett=1.-smoothstep(.15,2.3,length(world-vec3(12.05,14.58,5.03)));
    float hof=1.-smoothstep(.18,1.83,length(world-vec3(16.02,14.38,6.52)));
    c+=vec3(.335,.168,.047)*bett+vec3(.07,.156,.21)*hof;
   }
   if(world.x<0.&&world.x>-4.3&&world.z>3.59&&world.z<11.8&&world.y>=0.){
    float antritt=1.-smoothstep(.1,3.14,length(vec3(world.x+3.96,mod(world.y+.04,4.)-1.82,world.z-10.69)));
    float fenster=1.-smoothstep(.8,3.8,world.z-3.95);
    c=(.86+.11*grain)*c+vec3(.277,.159,.056)*antritt+vec3(.036,.109,.175)*fenster;
   }
  }`)
}
export function hausTeil(k,b){
 const {x,y,z,w,h,d,zuerich:q}=b,{box:B,cyl:C,quad:Q,sign:S}=k
 if(q==='parzelle'||q==='laden')return false
 if(['velodach','velo','wagen','foerderer'].includes(q))return true
 if(q==='beet'){
  B(x,y,z,w,h,d,0x8d8676,17)
  B(x,y+h/2,z,w-.25,.04,d-.25,0x483828)
  for(let i=0;i<13;i++){
   const a=2*P*i/13
   k.ell(x+Math.sin(a)*1.19,y+.354,z+Math.cos(a)*1.204,.779,.492+.22*(i%2),.711,i%3?0x486142:0x365844)
  }
  return true
 }
 if(q==='baum'){
  C(x,y,z,w,h,d,0x684433,19)
  for(let i=0;i<8;i++){
   const a=2.39*i,l=1.71+.46*(i%3),X=x+Math.sin(a)*l,Z=z+Math.cos(a)*l,Y=3.14+i*.349
   k.wire(x,2.05+i*.167,z,X,Y,Z,.172,nuss)
   k.ell(X,Y+.432,Z,3.45-i%2,2.47,3.561,[0x325039,0x3f674a,0x4a6d42,0x546747][i%4])
  }
  k.ell(x,5.75,z,3.78,3.03,3.173,0x4e703d)
  k.shade(x,.01,z,7.47,7.72)
  return true
 }
 if(q==='arkade'){
  B(x,y,z,w,h,d,0xcdad88,17)
  B(x,4.292,z,w+.194,.573,d+.208,0x846f5c,17)
  B(x,7.612,z,w+.098,.311,d+.129,0xe0c698)
  B(x,7.868,z,w+.302,.21,d+.285,0xc7a37f)
  return true
 }
 if(q==='schaufenster'){
  const s=x>143?-1:1
  B(x,y,z,w,h,d,0x293733,6)
  B(x+s*.19,7.169,z,.056,.426,d-.11,blech)
  const i=Math.floor(z)%3
  S(['REISEBÜRO','NÄHATELIER','BUCH & PAPIER'][i],x+s*.231,7.17,z,3.556,.277,s*R,paper,null)
  for(let j=0;j<4;j++){
   const Z=z+(j-1.5)*1.623
   B(x+s*.198,5.48,Z,.041,2.602,1.533,i?0x647477:0x546269,6)
   B(x+s*.244,4.184,Z,.12,.129,1.621,slate)
   B(x+s*.252,6.816,Z,.122,.142,1.623,light)
   if(i===1&&j===2)B(x+s*.263,5.48,Z,.032,.411,.662,0xc6b698)
  }
  return true
 }
 if(q==='mauer'){B(x,y,z,w,h,d,0x686966,17);return true}
 if(q==='zarge'||q==='schwelle'||q==='sturz'||q==='auflager'){
  const metall=b.mat==='metal'
  B(x,y,z,w,h,d,q==='schwelle'?steel:q==='sturz'||!metall?putz:blech,metall?6:17)
  if(q==='schwelle')for(const s of [-1,1]){
   const ost=d>w
   B(ost?x+s*.075:x,y+h/2,z+(ost?0:s*.075),ost?.013:w,.003,ost?d:.013,messing)
  }
  if(q==='auflager'&&metall)for(const s of [-1,1]){
   B(x+s*1.98,y,z,.188,.255,.246,steel)
   for(const a of [-1,1])C(x+s*2.081,y,z+a*.071,.047,.031,.047,charcoal,0,0,0,R)
  }
  return true
 }
 if(q==='glas'||q==='hoffenster'){
  const breit=w>d
  if(!b.fenster)B(x,y,z,w,h,d,0x789db6,8)
  const leiste=(v,H,l,t,col)=>B(x+(breit?v:0),H,z+(breit?0:v),breit?l:w+.061,t,breit?d+.061:l,col)
  const L=breit?w:d,n=Math.ceil(L/1.21)
  if(b.schaufenster)leiste(0,y-h/2+.32,L,.64,blech)
  if(q==='hoffenster'){
   // Ein breites mittleres Feld gibt die Sicht auf den Hofdurchgang frei.
   for(const v of [-2.02,-1.21,1.21,2.02])leiste(v,y,.066,h,blech)
   leiste(0,y+1.03,L,.084,blech)
  }else for(let j=0;j<=n;j++)leiste(L*(j/n-.5),y,.064,h,blech)
  for(const a of [-1,1])leiste(0,y+a*(h/2-.032),L,.067,charcoal)
  if(z<15&&h>1.78&&y-h/2>.1){
   leiste(0,y+h*.245,L,.061,blech)
   B(x,y-h/2-.017,z,w+.12,.069,d+.36,0xded4b7)
  }
 }else if(q==='putz'||q==='decke'||q==='dach'){
  B(x,y,z,w,h,d,q==='dach'?charcoal:putz,17)
  if(q==='putz'&&w<.32&&h>2){
   for(let t=0;t<y+h*.5;t+=4){
    const lo=Math.max(t,y-h*.5),hi=Math.min(t+1.09,y+h*.5)
    if(hi<=lo)continue
    B(x,(lo+hi)/2,z,w+.018,hi-lo,d,sockel)
    B(x,hi,z,w+.024,.05,d,blech)
    B(x,lo+.068,z,w+.043,.136,d,charcoal)
   }
  }
 }else if(q==='haustuer'||q==='diensttuer'){
  const personal=q==='diensttuer',sgn=personal?1:-1,T=z+sgn*d*.5
  B(x,y,z,w,h,d,personal?teal:holz,personal?6:19)
  for(const s of [-1,1])B(x+s*w*.5,y,z,.092,h+.02,d+.103,rahmen)
  B(x,y+h*.5,z,w+.105,.114,d+.103,rahmen)
  const U=y-h/2
  if(!personal){
   for(let i=0;i<2;i++)B(x,y-.374+i*1.011,T-.016,w-.23,.734,.044,0xb2794e,19)
   if(U===8)B(x,y+.638,T-.051,w-.286,.66,.038,0xadcec9,12)
   B(x,U+1.55,T-.043,.063,.062,.076,messing)
   C(x,U+1.56,T-.09,.029,.015,.029,black,0,R)
   B(x-.348,U+1.037,T-.073,.081,.211,.078,messing)
   B(x-.291,U+1.064,T-.135,.207,.031,.047,messing)
   B(x-.723,U+1.432,T-.043,.337,.125,.036,messing)
   S(['Vogt','Frei & Roth','R. Wyss'][Math.round(U/4)-1],x-.723,U+1.435,T-.065,.287,.071,P,black,null)
   B(x-.724,U+1.294,T-.046,.081,.082,.063,rahmen)
   C(x-.724,U+1.294,T-.085,.048,.034,.048,paper,0,R)
   k.flat(x,U+.018,z-.428,.88,.576,U===8?0x8c5233:0x425552,14,.028)
   if(U===4){
    B(x+.787,U+.142,z-.327,.386,.284,.342,0xb98a55)
    B(x+.79,U+.283,z-.329,.062,.012,.343,0xe0c08d)
   }
   if(U===12){
    const kind=k.stamp('Hauszeichnung',.83,(ctx,W,H)=>{
     ctx.fillStyle='#fffaeb';ctx.fillRect(0,0,W,H)
     ctx.fillStyle='#f5b93c';ctx.beginPath();ctx.arc(.2*W,.16*H,.109*W,0,2*P);ctx.fill()
     ctx.fillStyle='#b13d34';ctx.beginPath();ctx.moveTo(.09*W,.52*H);ctx.lineTo(.49*W,.2*H);ctx.lineTo(.92*W,.57*H);ctx.fill()
     ctx.fillStyle='#e6b156';ctx.fillRect(.2*W,.52*H,.61*W,.36*H);ctx.fillStyle='#388583';ctx.fillRect(.5*W,.58*H,.21*W,.25*H)
    },90)
    k.poster(kind,x+.78,U+1.62,T-.023,.283,.342,P,.12)
   }
  }else{
   for(let i=0;i<6;i++)B(x,y+.32+i*.057,T+.041,.6,.026,.06,slate)
   B(x+.39,y-.13,T+.045,.18,.04,.083,light)
  }
 }else if(q==='heizung'){
  for(let i=0;i<18;i++)B(x+w*(i-8.5)/18,y,z,w/18-.009,h,d,0xd7d0c0)
  for(const H of [y-.25,y+.25])B(x,H,z-.051,w+.117,.072,.083,light)
  C(x+w/2+.089,y-.01,z,.048,h+.23,.048,steel)
 }else if(q==='licht'){
  C(x,12.049,z,.312,.064,.312,black)
  C(x,12.719,z,.026,1.334,.026,messing)
  C(x,13.421,z,.39,.264,.39,0xffc06c,12)
  for(const h of [13.291,13.554])C(x,h,z,.405,.018,.405,0x855122)
  Q(x,13.42,z+.137,1.23,1.026,1,licht,13)
 }else if(q==='poller'){
  B(x,y,z,w,h,d,0xeaa944);B(x,y+h/2,z,w+.063,.089,d+.063,slate)
  B(x-.249,y+.292,z,.033,.125,.29,black)
  B(x-.274,y+.292,z,.022,.076,.163,red,12)
 }else B(x,y,z,w,h,d,blech,6)
 return true
}
export function haustreppe(k,m){
 const {box:B,wire:W,sign:S,cyl:C,quad:Q}=k
 // Ein nasses Paar Sohlen von der Hoftür bis zum ersten Absatz.
 const sohle=(x,y,z,i)=>{
  const a=i%2?.124:-.113,c=i<9?0x595b56:i<18?0x73766f:0x8c887c
  k.flat(x,y,z,.112,.132,c,7,a)
  k.flat(x+.124*Math.sin(a),y,z+.119,.089,.063,c,7,a)
 }
 for(let i=0;i<21;i++){
  const z=22.47-i*.635
  sohle(-2.23+.083*Math.cos(i)+(i%2?.119:-.113)+Math.max(0,13-z)*.31,.024,z,i)
 }
 for(const [x,z,u,v,H] of m.rails){
  const n=Math.ceil(Math.hypot(u-x,v-z)/2.1),innen=x<0
  for(let j=0;j<=n;j++)B(x+(u-x)*j/n,H+.483,z+(v-z)*j/n,.073,1.04,.073,blech)
  W(x,H+.98,z,u,H+.98,v,.083,innen?holz:light)
  W(x,H+.43,z,u,H+.43,v,.045,blech)
  W(x,H+.057,z,u,H+.057,v,.11,blech,'box')
 }
 for(const {a,b,hof,breite:w,zahl:n} of m.stiegen){
  const x=a.x,dy=b.y-a.y,dz=b.z-a.z,L=Math.hypot(dz,dy),rx=-Math.atan(dy/dz)
  const mitte=(a.z+b.z)/2,H=(a.y+b.y)/2,hand=hof?light:holz
  const farbe=hof?0x718381:terrazzo
  B(x,H-.202,mitte,w,.188,L,farbe,hof?7:17,rx)
  for(let i=0;i<n;i++){
   const v=(i+.5)/n,z=a.z+dz*v,y=a.y+dy*v,t=Math.abs(dz)/n
   B(x,y-.107,z,w,.215,t,farbe,hof?7:5)
   if(!hof&&b.y===0&&i%2===1)sohle(x+(i%4===1?.124:-.114),y+.011,z-.034,25-Math.floor(i/2))
   B(x,y-.006,z+Math.sign(dz)*(t*.5-.022),w,.017,.046,hof?messing:0xded9ce)
   for(const s of [-1,1]){
    B(x+s*(w/2-.088),y+.003,z,.065,.01,t-.002,hof?charcoal:blech)
    const X=x+s*w/2
    if(hof||Math.abs(X+2.07)<.3){
     B(X,y+.466,z,.031,1.087,.036,blech)
     if(!hof)B(X,y+.533,z-t*.42,.021,.912,.023,blech)
    }else if(i%3===0)B(X+s*.071,y+.878,z,.179,.033,.065,slate)
   }
  }
  for(const s of [-1,1]){
   const X=x+s*w/2
   B(X,H-.142,mitte,.104,.29,L,blech,0,rx)
   for(const h of [.88,1.023])W(X,a.y+h,a.z,X,b.y+h,b.z,h>1?.067:.038,h>1?hand:blech)
   for(const q of [a,b]){
    B(X,q.y+.46,q.z,.061,1.137,.061,blech)
    C(X,q.y+1.022,q.z,.081,.081,.081,hand)
   }
  }
 }
 for(let i=0;i<4;i++){
  const h=i*4
  B(-4.001,h+1.885,10.721,.11,.41,.272,blech)
  B(-4.012,h+1.08,10.722,.066,.137,.137,putz)
  B(-3.975,h+1.08,10.722,.021,.096,.096,blech,6)
  B(-3.962,h+1.083,10.722,.011,.038,.061,licht,12)
  B(-3.935,h+1.881,10.721,.089,.332,.228,licht,12)
  Q(-3.862,h+1.859,10.719,1.174,1.511,1,licht,13,0,R)
  S(i?String(i):'EG',-3.987,h+1.346,9.941,.288,.317,R,blech,null)
  if(i===1){
   B(-4.005,h+1.272,11.177,.088,.763,.623,steel,6)
   B(-3.95,h+1.264,11.177,.027,.688,.558,putz)
   B(-3.928,h+1.237,11.381,.026,.087,.023,black)
   S('230 V',-3.931,h+1.434,11.171,.262,.112,R,black,messing)
  }
  for(const [Z,y] of [[10.56,h],[5.05,h+2]]){
   if(y>12)continue
   for(const s of [-1,1])B(-2.07+s*1.897,y+.009,Z,.07,.014,1.92,blech)
   B(-2.07,y+.009,Z+(Z<8?-.81:.84),3.86,.014,.081,blech)
  }
 }
 // Auf dem Fensterbrett bleibt die ganze Wendefläche frei. Eine
 // Etage hat Ableger im Wasserglas, oben stehen die roten Geranien.
 for(const [h,X,topf,blatt,knospe] of [[2,-2.89,0x527985,0x3d7649,0],[6,-1.33,0x9c4e37,0x507133,0xf6ce63],[10,-2.24,0xb57549,0x355f38,0xc73736]]){
  const Z=4.215
  B(-2.07,h+.654,Z,2.93,.062,.31,0xd8cbb0,17)
  const pflanzen=h===10?[-.29,0,.29]:h===6?[-.18,.18]:[0]
  for(const dx of pflanzen){
   C(X+dx,h+.782,Z,.226,.2,.226,topf,h===2?8:0)
   C(X+dx,h+.875,Z,.244,.061,.244,topf)
   for(let l=0;l<4;l++){
    const a=l*1.92,x=X+dx+Math.sin(a)*.112,z=Z+Math.cos(a)*.072,y=h+.971+.071*l
    W(X+dx,h+.883,Z,x,y,z,.016,blatt)
    k.ell(x,y,z,.133,.083,.094,blatt)
    if(knospe&&l>1)k.ell(x,y+.066,z,.099,.102,.087,knospe)
   }
  }
 }
 for(const [h,name,f] of [[2,'HOF   /   VÉLOS',blech],[6,'1. OG   ↓   2. OG   ↑',blau],[10,'WOHNUNGEN',nuss]]){
  B(18.895,h+.705,20.486,1.31,.323,.046,f)
  S(name,18.895,h+.708,20.455,1.19,.214,P,paper,f,0,0,38)
  B(16.972,h+2.29,18.607,.172,.124,.317,blech)
  B(17.005,h+2.218,18.607,.137,.075,.239,h===6?0xc7eeff:licht,12)
 }
 for(const b of m.props)if(b.type==='maschine'&&b.room==='Waschküche'){
  W(b.x,1.009,b.z-.331,b.x,2.717,b.z-.331,.066,steel)
  B(b.x,1.274,b.z-.296,.092,.074,.084,red)
  B(b.x,1.074,b.z-.259,.218,.068,.072,slate)
 }
 W(-16.45,2.73,15.925,-11.049,2.73,15.925,.086,slate)
 W(-11.057,2.73,15.921,-11.057,2.73,18.945,.086,slate)
 S('WASCHKÜCHE',-10.294,2.541,18.95,1.468,.257,R,paper,blech)
 B(-4.683,2.775,18.95,.299,.671,3.75,blech)
 S('WASCHKÜCHE',-4.516,2.643,18.95,1.917,.287,R,paper,blech,0,0,42)
 // Über der offenen Servicetür leuchtet die gleiche Nummer wie am Hoftor.
 S('18   ·   HOF',20.802,2.827,14.05,1.01,.216,-R,paper,teal)
 S('18   ·   HAUS',21.028,2.827,14.05,1.19,.216,R,paper,teal)
 for(const x of [20.751,21.079])B(x,3.146,14.05,.125,.074,.68,licht,12)
 for(const z of [12.73,16.11,21.51]){
  B(-2.06,3.022,z,.68,.107,.28,licht,12)
  k.flat(-2.06,.016,z,3.56,3.05,licht,13)
 }
 B(-2.35,.027,22.15,2.31,.039,1.02,0x394e49,14)
 S('18',-3.98,1.82,23.079,.321,.371,0,paper,blech)
}

// Die Bildvorlage auf dem Tisch benutzt exakt das Motiv des laufenden Fernsehers.
function wohnung(k,m){
 const {box:B,cyl:C,wire:W,flat:F,quad:Q,sign:S}=k
 const tv=m.props.find(p=>p.type==='fernseher'),tisch=m.props.find(p=>p.type==='tisch'&&p.room==='Wohnzimmer')
 const t=12
 for(const x of [9.979,11.088])B(x,t+1.15,.028,.067,2.302,.193,blech)
 B(10.54,t+2.304,.026,1.18,.083,.171,blech)
 B(10.54,t+.015,.026,1.05,.031,.186,steel)
 B(9.473,t+1.16,-.11,1.05,2.231,.059,0x7298b2,8)
 for(const h of [.087,1.026,2.231])B(9.473,t+h,-.112,1.082,.06,.078,blech)
 for(let i=0;i<13;i++)B(.471+i*.85,t+.017,-1.902,.804,.016,.461,0x6a797a,5)
 for(let i=0;i<11;i++)B(.496+i*1.015,t+.511,-2.232,.061,.939,.052,blech)
 B(3.24,t+1.35,.109,2.19,2.207,.064,0x37474d)
 for(let i=0;i<14;i++)B(2.284+i*.146,t+1.35,.148,.083,2.178,.018,0x465b61)
 W(tv.x-.29,t+.7,.391,tv.x-.49,t+.363,.177,.019,black)
 W(tv.x-.49,t+.363,.177,2.089,t+.249,.176,.017,black)
 B(2.145,t+.246,.109,.161,.097,.062,paper)
 F(2.792,t+.012,2.634,3.22,2.085,0x984030,14,.083)
 F(2.792,t+.017,2.634,3.091,1.951,0xe7c697,14,.083)
 F(2.792,t+.021,2.634,2.946,1.818,0x753b37,14,.083)
 for(let i=-4;i<=4;i++){
  const x=2.792+i*.281
  F(x,t+.024,2.634-i*.023,.179,.179,i%2?messing:0xb96d4d,14,.865)
 }
 for(const p of m.props)if(p.z<14&&p.y>12){
  k.shade(p.x,t,p.z,p.w*1.33+.23,p.d*1.33+.23)
  if(p.type==='tisch'||p.type==='stuhl')for(const i of [-1,1])for(const j of [-1,1]){
   k.shade(p.x+i*(p.w/2-.086),t+.003,p.z+j*(p.d/2-.086),.26,.31)
  }
 }
 const x=tisch.x,z=tisch.z
 B(x-.096,t+.811,z+.056,.821,.032,.504,paper,14,0,-.09)
 k.poster(sendung(k,0),x-.219,t+.836,z+.109,.447,.249,-.09,0,-R)
 S('MORGENROT',x-.141,t+.838,z-.116,.608,.08,-.09,black,null,0,-R)
 for(let j=0;j<7;j++)F(x+.136,t+.84,z-.016+j*.042,.183,.008,slate,0,-.09)
 // Angelehnter Abzug mit sichtbarer Passermarke, neben der liegenden Zeitung.
 B(x-.22,t+1.056,z-.288,.628,.493,.029,paper,0,-.16)
 k.poster(sendung(k,0),x-.22,t+1.096,z-.278,.544,.308,0,0,-.16)
 S('R17    /    ANDRUCK',x-.22,t+.885,z-.236,.496,.064,0,ox,paper,0,-.16)
 for(let i=0;i<7;i++)B(.983,t+2.762-i*.067,.128,1.77,.051,.074,0xc5b597,0,.27)
 W(1.922,t+2.712,.148,1.922,t+1.143,.153,.009,nuss)
 for(const n of [1,2])B(1.914,t+1.142-n*.068,.147,.04,.121,.054,rahmen)
 for(const [X,U] of [[7.2,.43],[8.588,2.264],[9.846,.305]])B(X,t+1.319,.108,U,.78,.112,0xcdddd5,3)
 B(8.62,t+.88,.144,2.251,.13,.179,0xeaddc4)
 for(let i=0;i<5;i++){
  const X=7.309+i*.581
  B(X,t+1.987,.265,.565,.735,.353,i===4?0x315052:0x356166)
  B(X,t+1.754,.449,.21,.029,.043,messing)
  B(X,t+1.589,.327,.541,.05,.14,licht,12)
 }
 B(9.152,t+1.612,.553,.827,.148,.311,steel,6)
 B(9.152,t+1.521,.553,.57,.039,.28,white,12)
 for(const j of [0,1,2]){
  C(7.816+j*.137,t+1.022,.469,.123,.174,.125,j===1?0xe1c399:0x6d4841)
  C(7.816+j*.137,t+1.119,.469,.127,.019,.126,charcoal)
 }
 W(5.518,t+3.801,.807,5.518,t+2.038,.807,.027,black)
 k.shaft(5.518,t+2.121,.807,.488,.355,.488,0xd19a57)
 C(5.518,t+1.968,.807,.288,.095,.288,licht,12)
 Q(5.518,t+1.955,.876,.81,.56,1,licht,13)
 // Klinken und Teppich im eigentlichen Stockflur.
 for(const d of m.doors)if(d.phase===1){
  const gross=d.w>d.d,u=d.y-1.2
  B(d.x,u-.008,d.z,gross?d.w:.242,.033,gross?.242:d.d,0x785033)
 }
 B(8.12,t+.02,8.624,1.035,.029,.688,0x796049,14)
 const garderobe=m.props.find(b=>b.type==='mantel'&&b.room==='Garderobe')
 if(garderobe){
  B(garderobe.x,t+.098,garderobe.z,.988,.089,.452,nuss,19)
  for(let i=0;i<4;i++)k.ell(garderobe.x-.31+i*.187,t+.186,garderobe.z-.037,.142,.131,.291,i<2?0x482d26:charcoal)
 }
 S('M. MARTI',7.329,t+1.489,8.223,.372,.088,0,black,0xe1cf9a)
 B(7.331,t+1.361,8.242,.075,.076,.089,slate)
 S('SCHMID',11.281,t+1.527,9.749,.37,.09,-R,black,0xe1cf9a)
 B(11.257,t+1.388,9.755,.108,.106,.076,slate)
}
export function wohnbild(k,m){
 haustreppe(k,m)
 wohnung(k,m)
 hausdetails(k,m)
}
