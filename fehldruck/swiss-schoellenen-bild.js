import {pegelbild} from './swiss-schoellenen-steg.js'
import {tal} from './swiss-schoellenen-tal.js'
import {bergBild} from './swiss-schoellenen-berg.js'
import {bruecken} from './swiss-schoellenen-bruecken.js'
import {felswerk,fluss} from './swiss-schoellenen-fels.js'
import {felsen,baum} from './swiss-kulisse-orte.js'
import {wegAchse} from './swiss-roehren.js'
import {gleis} from './swiss-schoellenen.js'
const R=Math.PI/2

function unterbau(k,m,F){
 // Der Querschnitt folgt dem an Raumkanten gestutzten Weg, auch dort,
 // wo aus dem Spielplan mehrere aufeinander folgende Treppenläufe entstehen.
 for(const e of m.ways){
  if(e.pegel||e.aufPlatte||e.a.code||e.b.code||!['stairs','walk','road'].includes(e.kind))continue
  if(e.kind==='road'&&(e.a.name==='Unteres Portal'||e.nurWeg))continue
  const q=wegAchse(e)
  if(!q)continue
  const {a,x,y,z,L,w}=q,breit=e.kind==='road',A=Math.atan2(x,z)
  const p=(v,u,h)=>[a.x+x*u/L+v*z/L,a.y+y*u/L+h,a.z+z*u/L-v*x/L]
  if(a.name==='Brüstung'){
   const n=Math.ceil(y/.165)
   for(let i=0;i<n;i++){
    const u=L*(i+.5)/n
    k.box(...p(0,u,y/(2*n)-.162),w,.324,L/n+.006,0xa3967d,2,0,A)
   }
   for(const v of [-w/2,w/2]){
    for(const h of [.12,.54,1.04])k.wire(...p(v,0,h),...p(v,L,h),.084,0x554e41,'beam')
    for(let j=0;j<=12;j++)k.box(...p(v,L*j/12,.51),.109,1.08,.11,0x524c46,6)
   }
  }
  const dick=breit?1.82:1.09
  k.box(...p(0,L/2,-.106-dick/2),w,dick,Math.hypot(L,y),breit?0x857e71:0x786c5a,2,-Math.atan2(y,L),A)
  const n=Math.ceil(L/8.53)
  for(let i=0;i<n;i++){
   const l=i*L/n,r=(i+1)*L/n
   for(const s of [-1,1]){
    const v=s*(w/2-.23),a=p(v,l,-dick),b=p(v,r,-dick)
    const fuss=t=>[t[0]-s*z*2/L,-31,t[2]+s*x*2/L]
    F(a,b,fuss(b),fuss(a),i%3?0x686864:0x73716a)
    if(!i||i===n-1){
     const c=p(-v,i?r:l,-dick),d=i?b:a
     F(c,d,[d[0],-31,d[2]],[c[0],-31,c[2]],0x6e6b61)
    }
    if(breit&&L>18){
     const u=(l+r)/2
     k.wire(...p(v,u,-dick),...p(v*.78,u,-dick-3.84),.62,0x877d67,'beam',17)
    }
   }
  }
 }
 // Unter dem vorspringenden Nordflügel läuft der Sockel bis zum Fels.
 k.box(402,16.9,-150,7.1,96.2,11.9,0x6d6659,2)
 k.box(402,64.62,-150,7.46,.76,12.2,0x998e77,17)
 // Widerlager unter dem begehbaren Vorhof.
 for(const p of m.vorhof)k.box(p.x,16.9,p.z,p.w,95.8,p.d,0x6c6659,2)
 for(const [l,r,z] of [[358,374,-117],[374,388,-111.5],[388,401,-106.5]]){
  k.box((l+r)/2,64.48,z,r-l,.61,.54,0x958775,17)
  for(const x of [l+1.25,(l+r)/2,r-1.25]){
   k.box(x,58.7,z,.82,11.1,.72,0x756d62,17)
   k.box(x,63.9,z,1.29,.69,1.03,0x958775,2)
  }
 }
}

function talraum(k){
 // Die Kulisse liegt hinter den Strecken. Einzelne Vorsprünge schneiden
 // die langen Silhouetten ein, ohne die Fenster und Fahrspuren zu kreuzen.
 const rand=[
  [-358,-42,0,153,169,394],[-291,-41,-138,133,125,131],
  [-157,-41,-211,226,198,152],[-19,-41,-183,166,130,152],
  [94,-48,-203,162,200,189],[226,-46,-243,230,175,150],
  [387,-45,-241,172,222,127],[490,-41,-90,120,184,282],
  [-290,-43,180,201,157,126],[-117,-40,176,242,191,135],
  [19,-38,144,149,154,136],[119,-41,199,179,197,138],
  [267,-40,161,219,188,174],[373,-40,78,215,172,150]]
 for(const p of rand)felsen(k,...p,true)
 for(const p of [
  [-293,-32,31,62,76,125],[-244,-32,98,68,60,43],[-162,-32,7,62,67,81],
  [-134,-31,-21,42,68,59],[-122,-31,36,71,63,40],[-39,-35,-71,86,93,97],
  [4,-36,-42,57,107,56],[12,-34,61,94,101,65],[42,-33,41,53,63,39],
  [45,-32,11,29,51,38],[54,-32,15,28,54,25],
  [44,-33,-69,69,126,74],[127,-37,-104,45,110,101],
  [161,-36,114,102,104,74],[268,-35,27,51,148,87],
  [329,-37,-3,109,123,118],[385,-36,-46,92,122,89],
  [345,-34,-187,95,132,43],[398,-33,-176,87,159,48],
  [450,-36,-140,47,164,125],[419,-37,-73,55,142,46]
 ])felsen(k,...p)
 // Geröll am Fuss der Schlucht verdeckt die gemeinsame ferne Wasserfläche.
 k.box(46,-30.44,-17,1010,1.52,739,0x4e5754,23)
 for(const [x,y,z,w] of [[-236,1,40,7],[-226,3,56,10],[-150,5,-61,6],[-134,7,-54,7],[-79,13,-58,10],[53,21,31,6],[127,24,32,8],[127,24,-31,7],[136,31,-35,10],[314,58,-146,9]]){
  k.box(x,(y-31)/2,z,w,y+31,w*.78,0x696855,17,0,.19)
  k.box(x,y-.18,z,w+.24,.43,w*.81,0x656b42,23,0,.19)
  baum(k,x-.4,y,z,.62+w*.076)
  if(w>8)baum(k,x+2,y,z+1,.75)
  for(let j=0;j<5;j++)k.ell(x+(k.random()-.5)*w*.82,y+.31,z-1+2*k.random(),1.48,1.03,1.23,0x41553e,23)
 }
}

function sonnrain(k,m){
 const {box:B,sign:S}=k,{x,y,z}=m.nodes.Festungstor,licht=0xffe9b2
 // Durch den offenen Bogen sieht man die quer verlaufenden Schienen.
 for(const s of [-1,1]){
  if(s<0)B(x-9,y+4,z+s*16,4.92,11.5,10.52,0x676962,2)
  B(x-9,y+2.3,z+s*9.44,3.33,4.6,1.54,0x474f4e,17)
  B(x-9,y+1.11,z+s*9.44,3.36,.33,1.57,0xd6953b,11)
  B(x-9,y+7.14,z+s*8.91,3.13,2.63,1.76,0x948c78,17,Math.PI/4*s)
  B(x-10.63,y+4.24,z+s*9.85,.28,.82,.41,0x2e3534)
  B(x-10.79,y+4.24,z+s*9.85,.09,.61,.24,0x8ac495,12)
  B(x+5,y+4,z+s*10.99,14.21,8.2,.24,0x454a46,17)
  B(x+5,y+1.43,z+s*10.83,14.1,.24,.1,0xedba61,11)
  if(s<0)B(x-4.81,y+1.43,z-10.77,5.49,.24,.1,0xedba61,11)
  // Drainage und die durchgezogene weisse Anfahrtlinie enden am Gleis.
  B(385,y+.008,z+s*4.62,56,.016,.13,0xd5ccaf)
  B(378.4,y+.01,z+s*5.78,39.8,.022,.29,0x49504d,7)
 }
 B(x-9,y+8.83,z,4.8,3.21,39.6,0x79766a,17)
 B(x-9,y+10.66,z,5.54,.57,41.13,0xa29989,2)
 B(x-11.49,y+8.62,z,.24,2.15,16.5,0x273736,6)
 S('SONNRAIN  ·  WERKSBAHN',x-11.632,y+8.65,z,15.9,1.48,-R,0xffedcf,0x263a38)
 for(let i=-2;i<=2;i++){
  const X=x+1+i*4.86
  B(X,y+7.54,z,.46,.51,19.58,0x4c524f,6)
  for(const s of [-1,1]){
   B(X,y+7.17,z+s*4.41,.38,.24,3.14,0x333936)
   B(X,y+7.02,z+s*4.41,.28,.09,2.87,licht,12)
   k.flat(X,y+.024,z+s*4.41,3.4,5.31,0xfdda83,13)
  }
 }
 S('PFÖRTNERHAUS',x-4.2,y+4.71,z+10.79,4.28,.54,Math.PI,0xffe5ad,0x2b4343)
 for(let j=0;j<7;j++)B(363+j*7.5,y+.009,z,3.17,.018,.14,0xeee6cf)
 for(let i=-12;i<=12;i++){
  B(gleis.x,y+.012,z+i*.85,2.61,.04,.27,0x51483e,19)
  for(const s of [-1,1])B(gleis.x+s*.72,y+.053,z+i*.85,.31,.069,.17,0x2d3435,6)
 }
 for(const s of [-1,1])B(gleis.x+s*.72,y+.091,z,.125,.14,21.89,0xb7b7ae,6)
 for(let i=-3;i<=3;i++){
  B(x+11.98,y+3.81,z+i*3,.28,7.62,.42,0x59615b,17)
  B(x+11.83,y+2.11,z+i*3,.14,.51,.48,0xd59b38,11)
 }
 B(x+11.64,y+3.7,z,.46,1.84,9.56,0x273331,6)
 B(x+11.35,y+4.71,z,.71,.17,9.74,licht,12)
 S('WERKSBAHN   →',x+11.391,y+3.72,z,9.34,1.44,-R,0x263337,0xffedc7)
 S('GLEIS   2',x+11.36,y+2.24,z-3,2.67,.64,-R,0xffefd3,0x424a43)
 for(const [X,Z,w,h,d] of [[414,-137,43,23,38],[424,-154,43,31,28],[423,-115,33,27,34]])felsen(k,X,74.62+.202*h,Z,w,h,d,true)
}

export function passbild(k,m,c){
 const bewegt=[],werk=felswerk(k,c,bewegt)
 tal(k,m,bewegt,werk.flaeche)
 bergBild(k,m)
 unterbau(k,m,werk.flaeche)
 talraum(k)
 pegelbild(k)
 fluss(k,werk.flaeche)
 bruecken(k,m,werk.flaeche)
 sonnrain(k,m)
 werk.bauen()
}
