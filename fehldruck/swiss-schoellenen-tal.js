// Talstrasse, Werkstollen und Treppenturm. Einheiten wie im Ortsplan.
// Unterbauten liegen unter der bestehenden Wegdecke. Der Fensterdurchbruch
// und die Brüstungen stammen aus der beim Kartenbau erzeugten Kollisionsliste.
import {black,charcoal,slate,steel,paper,ox} from './world-ink.js'
import {felsen,baum} from './swiss-kulisse-orte.js'
import {laengs} from './swiss-schoellenen-talbau.js'
const P=Math.PI,R=P/2,gelb=0xefab36,licht=0xffedb9,kupfer=0xaf4c2b,moos=0x4e613c

function pannenstelle(k,m){
 const {box:B,cyl:C,wire:W,sign:S}=k
 const {x,y,z}=m.nodes['Unteres Portal']
 // Rückblick zur Talpforte. Die Wand dahinter ist die westliche
 // Kartenkante. Die Felspfeiler sitzen ausserhalb der Stellfläche.
 B(x-10.72,y+2.77,z,.14,5.53,10.72,0x30393b,6)
 for(const s of [-1,1]){
  B(x-10.51,y+2.9,z+s*5.67,.65,5.9,.64,0x888070,2)
  B(x-10.57,y+2.72,z+s*2.59,.16,5.43,5.11,0x465451,6)
  B(x-10.45,y+.83,z+s*2.59,.16,.32,5.11,gelb,11)
  B(x-10.48,y+3.28,z+s*3.49,.085,.78,1.96,0x283844,8)
  B(x-10.21,y+5.24,z+s*3.17,.31,.18,2.1,licht,12)
  felsen(k,x-19,-25,z+s*16,23,58+s*9,22,true)
  felsen(k,x-1.7,-33,z+s*29,33,58,23,true)
 }
 B(x-10.63,y+6.13,z,.81,1.26,12.43,0x817d70)
 S('GÖSCHENEN',x-10.19,y+6.03,z,4.59,.61,R,paper,0x38584e)
 B(x-13,y+7.17,z,6,.85,19.6,0x716d66)
 felsen(k,x-28,-24,z,30,83,51,true)
 // Spritzfahnen der beiden Hinterachsen enden genau am R-17-Wagen.
 for(const s of [-1,1]){
  for(let i=0;i<14;i++){
   const f=i/14,u=x-9+10.65*f,t=z+3+s*1.05-.6*(1-f)**2
   k.flat(u,y+.009,t,.5+k.random()*.49,.15+k.random()*.21,0x453b32,16,-.13*(1-f))
   if(i%3)k.flat(u+.14,y+.012,t+s*(.18+k.random()*.13),.32,.12,0x393938,16,.17)
  }
  // Das Grundmodell liefert Wartungsklappe, platten Reifen und Warnblinker.
  // Die leicht eingeschlagene Lauffläche sitzt am selben Achszapfen.
  const h=s===-1?.369:.474
  C(-257,y+h,-21+s*1.115,.971,.37,h*2,black,0,R,-.22)
  C(-257,y+h,-21+s*1.139,.534,.409,.534,0x7b7469,6,R,-.22)
  for(let i=0;i<5;i++){
   const a=i*2*P/5
   C(-257+.169*Math.sin(a)-s*.047,y+h+.169*Math.cos(a),-21+s*1.348+.041*Math.sin(a),.064,.045,.064,charcoal,0,R,-.22)
  }
  B(-259.93,y+1.03,-21+s*1.197,4.34,.146,.051,0x67432e,19)
  for(const i of [-1,0,1])B(-260.27+i*1.42,y+1.4,-21+s*1.203,.097,.72,.042,kupfer,6)
  for(let i=0;i<11;i++)B(-262.07+3.83*k.random(),y+1.18+.77*k.random(),-21+s*1.192,.19+k.random()*.29,.023,.014,0x94836a,0,0,0,k.random()*.3-.15)
 }
 for(const x of [-259.28,-258.25])W(x,1.78,-22.21,x,2.37,-22.71,.025,steel)
 S('R 17',-260.9,2.66,-22.211,1.1,.45,P,paper,ox)
 // Zwei physische Wege sind bereits am Portal sichtbar, auch bei abgeschalteter Zielanzeige.
 B(-253.07,2.42,-26.76,.12,2.93,.125,slate,6)
 for(const [h,wort,ton] of [[3.62,'↖  GALERIE',0x315c49],[3.12,'BAUHOF  ↗',0x2c5061]]){
  B(-253.11,h,-26.76,.091,.46,2.23,charcoal)
  S(wort,-253.17,h,-26.76,2.13,.395,-R,paper,ton)
 }
}
// Durchgehende Bruchkanten. Benachbarte Querschnitte teilen ihre Eckpunkte
// auch in den verdeckten Kehlen. Die Töne wechseln quer zur Falllinie.
function granit(F,profile){
 const ton=[0x727778,0x858376,0x666e70,0x949081,0x767774]
 for(let i=1;i<profile.length;i++){
  const a=profile[i-1],b=profile[i]
  for(let j=1;j<a.length;j++)F(a[j-1],b[j-1],b[j],a[j],ton[(3*i+j)%ton.length])
 }
}
function hoehentransport(k,bewegt,F){
 const {box:B,cyl:C,sign:S}=k,x=-202,y=16
 // Der Fernverkehr liegt hinter dem Absturz in einem eigenen Strassenschnitt.
 // Nur das gezeichnete Teilstück ist sichtbar. Sein Ende verschwindet im Fels.
 B(x,y-1.11,-7.5,8.1,2.22,73,0x87847c,17)
 B(x+1.65,y-22,-7.5,6.15,41,72.88,0x6f6556,2)
 B(x-3.91,y+.19,-7.5,.36,.41,73,0x867e73)
 B(x-3.94,y+.74,-7.5,.12,.132,73,steel,6)
 for(let i=0;i<19;i++){
  const z=-43+i*3.96
  B(x-3.93,y+.46,z,.14,.69,.146,slate)
  B(x-2.55,y-3.91,z,2.9,4.17,.8,0x6d706d,17,0,0,.48)
 }
 for(const z of [-41,26]){
  for(const s of [-1,1])B(x+s*4.49,y+2.91,z,1.5,6.62,9.24,0x777166,2)
  B(x,y+6.37,z,10.11,1.38,9.23,0x8c8981,17)
  B(x,y+2.8,z+Math.sign(z)*4.3,8.2,6.14,.43,0x202329)
  B(x,y+5.56,z-Math.sign(z)*4.4,4.17,.13,.28,licht,12)
  B(x-.95,y-19,z,12.17,39,10.42,0x645f52,2)
  const dir=Math.sign(z)
  granit(F,[[-6,-7,19,33],[-4.28,-11,26,46],[.3,-14,35,42],[5.4,-9,28,54],[11,-13,23,59],[15.8,-6,16,33]].map(([t,u,f,h])=>[
   [x-7,-31,z+t*dir],[x+u,7,z+t*dir],[x+u*.64,f,z+t*dir],
   [x-4,h,z+(t+1)*dir],[x+9,h-6,z+(t+1)*dir],[x+10,-31,z+t*dir]
  ]))
 }
 granit(F,[[-58,11,42,54],[-46,8,37,61],[-40,7.6,24,47],[-35,5.5,28,40],[-27,7.1,26,46],[-17,5.2,33,49],[-13,5.4,29,56],[-9,6,27,47],[2,4.8,31,54],[10,7,29,62],[16,6,33,51],[25,9,36,56],[41,8,20,44]].map(([u,v,l,h])=>[
  [x+v,-31,u],[x+v-.6,16,u],[x+v+.48,l,u-1.27],[x+v+4.2,h-7,u-3.5],
  [x+v+9.3,h,u-.62],[x+19,17,u],[x+17,-31,u]
 ]))
 // Die vorspringenden Platten reichen bis unter das Strassenfundament.
 const stufen=[[-38,8,6],[-34,8,9],[-30,5.7,7],[-20,2.1,8],[-11,4,6],[-6,8,10],[4,7.4,7],[9,11.6,8],[16,6,8],[23,7,6]]
 granit(F,stufen.map(([z,h,w])=>[
  [x-w-3,-31,z],[x-w,h-1.8,z-.85],[x-w+.6,h,z],[x-.44,h+.32,z+1.1]
 ]))
 for(const [z,h,w] of stufen.slice(1,-1))k.ell(x-w+1.26,h-.14,z,.93,.41,1.36,moos,23)
 // Die Kennung und das Rot der Kabinen sind am Pannenwagen in swiss-fahrbild
 // ablesbar. Die letzte Fuhre hält vor dem Portal, damit der Bezug bestehen bleibt.
 const gruppe=k.begin(x,y,0)
 for(const z of [4,-9.4,-22.8]){
  B(x,y+.78,z,2.42,.47,8.45,charcoal)
  B(x,y+2.07,z+1.22,2.51,2.32,5.94,0x726849,6)
  B(x,y+1.46,z-3,2.52,1.26,2.4,ox,6)
  B(x,y+2.46,z-3,2.43,.86,2.27,0x2c4858)
  B(x,y+2.99,z-3,2.58,.21,2.41,0xc33025)
  for(const s of [-1,1]){
   B(x+s*1.26,y+2.02,z+1.24,.053,.87,5.88,ox)
   S('R 17',x+s*1.301,y+2.03,z+1.24,2.19,.79,s*R,paper,ox)
   B(x+s*1.246,y+2.46,z-3.9,.10,.92,.11,ox)
   for(const v of [-2.86,1.87,3.14])C(x+s*1.11,y+.496,z+v,1,.42,1,black,0,0,0,R)
  }
 }
 k.end()
 bewegt.push(({t})=>{
  const u=Math.min(1,t/15)
  gruppe.position.z=-16*u*(2-u)
 })
}
function galerie(k,m,bewegt){
 const {box:B,wire:W,sign:S}=k
 const einfahrt=m.ways.find(e=>e.a.name==='Unteres Portal'&&e.kind==='road')
 const q=laengs(einfahrt)
 const {L,w,punkt,winkel,neigung}=q,v=w/2
 const balken=(s,u,h,b,H,d,farbe,stil=0,a=neigung)=>B(...punkt(s,u,h),b,H,d,farbe,stil,a,winkel)
 balken(0,L/2,-.83,w+.25,1.36,Math.hypot(L,L*q.steigung),0x817f76,17)
 // Aus dem Hang gemauerter Sockel mit kurzen Konsolen zu den Talfenstern.
 for(let u=3;u<L;u+=6){
  const [x,y,z]=punkt(1.18,u)
  B(x,(y-32.93)/2,z,w-.61,y+29.81,6.24,0x716656,2,0,winkel)
  W(...punkt(-v,u,-1.31),...punkt(-v+1.96,u,-5.62),.89,0x847e73,'beam',17)
 }
 for(let u=8.46;u<L;u+=7.04){
  balken(0,u,6.02,w+1.13,.72,.77,0x938a79,17,0)
  W(...punkt(-v,u,3.84),...punkt(-v+2.84,u,6.14),.42,0x8d8b7d,'beam')
  balken(-v-.26,u,1.24,.91,.52,.89,gelb,11,0)
  balken(0,u,5.68,3.56,.14,.45,charcoal)
  balken(0,u,5.58,3.39,.065,.36,licht,12)
  balken(v-.18,u,2.69,.28,5.61,.28,0x68655b,17,0)
 }
 // Zwischen dem schrägen Zufahrtsdach und dem ebenen Galeriedach liegt ein Keil.
 const flach=laengs(einfahrt.austritt)
 B(...flach.punkt(0,flach.L*.5,6.67),w+1.26,.99,flach.L+.1,0x706b5e,17,0,winkel)
 B(...flach.punkt(0,flach.L*.5,-.83),w+.25,1.36,flach.L+.03,0x817f76,17,0,winkel)
 balken(0,8.12,6.38,w+1.66,1.68,.8,0x77736c,17,0)
 S('SCHÖLLENEN  ·  GALERIE',...punkt(0,7.68,6.44),6.24,.71,winkel+P,paper,0x2e4c45)
 for(const s of [-1,1])balken(s*5.26,7.67,6.44,.33,.31,.14,licht,12,0)
 for(const b of m.solids.filter(b=>b.id==='Galeriepfeiler')){
  B(b.x,13.47,b.z,.61,.66,.78,gelb,11)
  W(b.x,16.43,b.z,b.x,18.64,b.z-2.04,.39,0x8f897f,'beam')
  B(b.x,18.81,-96,.51,.38,18,0x8b8175)
 }
 B(-176,19.54,-96,68.48,.84,19.68,0x696a62,17)
 for(const x of [-201,-177,-152])felsen(k,x,-32,-121,46,78+13*k.random(),30)
 // Eine Arbeitsleuchte auf dem Druckluftaggregat. Die Kabeltrommeln und
 // der Kipper bleiben die regulären Möbel der Strassengalerie.
 const antrieb=m.solids.find(b=>b.id==='Druckluftversorgung')
 const {x,y,z,h}=antrieb
 B(x,y+h/2+.22,z,.094,.44,.094,slate)
 const warnung=k.begin(x,y+h/2+.55,z)
 k.cyl(x,y+h/2+.55,z,.26,.28,.26,0xff9a22,12)
 k.end()
 bewegt.push(({t},o)=>warnung.visible=!!o?.motion||t%.88<.46)
 S('FELSSICHERUNG',-161.1,13.66,-97.96,3.25,.44,0,paper,0x703222)
}
function stollen(k,m,F){
 const {box:B,wire:W,sign:S}=k
 const ufer=m.nodes.Uferpfad
 const breite=m.ways.find(e=>e.kind==='road'&&e.b===ufer).w-.08
 k.cyl(ufer.x,(ufer.y-31.18)/2,ufer.z,breite,ufer.y+30.82,breite,0x736e63,2)
 for(const e of m.ways.filter(e=>e.kind==='tunnel')){
  const q=laengs(e),{w,L,punkt,winkel,neigung,steigung}=q,h=w/2
  const teil=(s,u,y,b,H,d,f,stil=17,rz=0)=>B(...punkt(s,u,y),b,H,d,f,stil,neigung,winkel,rz)
  teil(0,L/2,-1.23,w+.45,2.09,L*Math.hypot(1,steigung),0x716958,2)
  const links=e.a.name==='Bauhof',von=links?0:3.55,bis=L-(links?3.5:.25)
  // Die bestehenden Schuss- und Laufwände bleiben die Innenkante. Die
  // gebrochenen Laibungen beginnen erst über einem springenden Spieler.
  for(const s of [-1,1]){
   const d=(bis-von)*Math.hypot(1,steigung),u=(von+bis)/2
   teil(s*(h+.37),u,2.23,.74,5.38,d,0x625f55,2)
   teil(s*(h-.32),u,4.17,.39,1.72,d,0x6c6c63,17,s*.67)
   teil(s*(h-.16),u,.103,.22,.23,d,0x625c4e,2)
   if(s===1)teil(h-.346,u,.004,.158,.025,d,0x375660,20)
   W(...punkt(s*(h-.162),von,2.79),...punkt(s*(h-.162),bis,2.79),.061,kupfer)
   for(let t=von+2.27;t<bis;t+=6.35){
    teil(s*(h-.169),t,2.93,.076,.58,.185,0x403e3b)
    if(s===1){
     teil(h-.159,t,2.27,.092,.34,1.34,0x343637)
     teil(h-.219,t,2.27,.035,.18,1.14,licht,12)
    }
    // Bohrspuren und versetzte Bruchflächen an der Kalotte.
    const mitte=Math.max(von+3.21,Math.min(bis-3.21,t))
    for(let i=0;i<3;i++)teil(s*(h-.44-i*.44),mitte,4.15+i*.29,.61,.27+k.random()*.33,6.45,[0x646560,0x5a5c5d,0x726d65][i],17,s*(.63-.17*i))
   }
  }
  const grat=[]
  for(let i=0,n=Math.ceil(L/7.9);i<n;i++){
   const u=(i+.5)*L/n
   const [x,y,z]=punkt(0,u)
   B(x,(y-33.6)/2,z,w+1.26,y+29.46,L/n+.42,0x686357,2,0,winkel)
   // Am Knick und an den Ausgängen bleiben die äusseren Schalen hinter
   // dem Profil der letzten Laibung. Der First folgt dem Lauf bergauf.
   const t=Math.min(bis-.6,u),a=6+k.random()*5,hoehe=10+11*k.random()
   grat.push([punkt(-a,t,-38),punkt(-5.9,t,3),punkt(-4.6,t,6.24),
    punkt(-a*.55,t,hoehe*.83),punkt(1.79,t,hoehe),punkt(5.4,t,6.33),punkt(a,t,-36)])
  }
  granit(F,grat)
  for(const s of [-1,1]){
   const t=links?0:bis
   F(punkt(s*3.38,t,-9),punkt(s*3.38,t,5.48),punkt(s*5.41,t,7.11),punkt(s*8.17,t,-13),0x676a65)
   F(punkt(s*5.41,t,7.11),punkt(s*3.38,t,5.48),punkt(0,t,5.48),punkt(0,t,9.61),0x797a6e)
   const p=grat[links?0:grat.length-1]
   F(punkt(0,t,9.61),punkt(s*5.41,t,7.11),p[s===1?5:2],p[s===1?4:3],0x83816f)
  }
  const u=links?0:bis
  for(const s of [-1,1]){
   teil(s*(h+.55),u,2.59,1.17,5.49,.89,0x86857d)
   teil(s*(h+.54),u,1.08,1.21,.64,.95,gelb,11)
  }
  teil(0,u,5.21,w+2.76,1.14,.99,0x7f817a)
  teil(0,u,4.62,2.9,.14,.58,licht,12)
  if(links)S('WERKSTOLLEN',...punkt(0,-.63,5.28),3.9,.58,winkel+P,paper,0x2e5057)
 }
 // Die Reussseite des Bauhofs fällt in zwei bewachsene Absätze ab.
 for(const [x,z,Y] of [[-229,68,3.1],[-203,85,5.4],[-184,81,4.4]]){
  B(x,Y-16,z,13,32,11,0x67624e,2)
  B(x,Y,z,13.1,.14,11.1,0x566142,23)
  baum(k,x,Y,z,1.02)
  baum(k,x+3.8,Y,z+1.71,.68)
 }
}
function treppenturm(k,m){
 const {box:B,wire:W}=k
 // Die Innenläufe sind aus geschlossenen Werksteintritten aufgebaut.
 for(const e of m.ways){
  if(e.kind!=='stairs'&&!e.talpodest||e.a.x>=30)continue
  const {L,w,punkt,winkel}=laengs(e)
  if(e.talpodest){
   B(...punkt(0,L/2,-1.21),w+.03,2.01,L+.021,0x71695d,2,0,winkel)
   B(...punkt(0,L/2,-(e.a.y+33)/2),w-.25,e.a.y+29,L,0x6d695e,2,0,winkel)
  }
  if(e.a.code){
   const n=e.treppe.n
   for(let j=1;j<=n;j++){
    const u=L*(j-.5)/n,H=(e.b.y-e.a.y)*j/n
    const [x,,z]=punkt(0,u)
    B(x,e.a.y+(H-.048)/2,z,w,H-.048,L/n,0x948574,2,0,winkel)
    B(x,e.a.y+H-.024,z,w,.048,L/n,0xb6ab94,17,0,winkel)
   }
  }
  if(e.a.code||e.a.y===e.b.y){
   const von=e.holmanfang,bis=e.holmende
   if(von>=bis)continue
   for(const s of [-1,1]){
    const v=s*w/2
    for(const h of [.08,1.055])W(...punkt(v,von,h),...punkt(v,bis,h),.083,h>1?0x844431:slate,'beam')
    const n=Math.ceil((bis-von)/2.21)
    for(let i=0;i<=n;i++)W(...punkt(v,von+(bis-von)*i/n,0),...punkt(v,von+(bis-von)*i/n,1.07),.088,slate,'beam')
   }
  }
 }
 const r=m.nodes.Fensternische
 B(r.x+r.w/2,r.y+1,r.z,.68,.083,r.d,0xbaa88e,17)
 for(const s of [-1,1])W(r.x+r.w/2-.11,r.y+3.69,r.z+s*4.22,r.x+r.w/2-.11,r.y+5,r.z+s*2.91,.51,0x82796b,'beam',2)
 for(const b of m.props){
  if(b.room==='Werkbude'&&b.type==='werkbank'){
   const x=b.x+.079,y=b.y-b.h/2+.795,z=b.z+.11
   k.cyl(x,y+.071,z,.132,.142,.132,paper)
   k.cyl(x,y+.145,z,.109,.006,.109,0x432716)
   k.halo(x+.074,y+.079,z,.086,.081,.026,paper)
   k.cyl(x-.17,y+.002,z,.133,.004,.119,0x795232,16)
  }
  if(b.room==='Streckenposten'&&b.type==='tisch'){
   const y=b.y-b.h/2+.81
   B(b.x,y,b.z,.373,.035,.062,steel,6,0,.63)
   k.halo(b.x+.145,y,b.z-.105,.101,.101,.034,steel,0,R)
   B(b.x-.32,y,b.z,.062,.052,.26,gelb,6,0,-.42)
  }
 }
 // Der Schnitt reicht unter die sichtbaren Wangen. Kleinere Felsplatten
 // decken den Übergang des Antritts zur steilen Bergflanke.
 for(const [x,y,z,w,h,d] of [[-55,8,-7,25,28,14],[-34,12,-8,32,31,17],[-13,8,-9,24,37,18],[-37,2,13,52,18,17],[-10,3,16,18,21,23]]){
  felsen(k,x,y,z,w,h,d)
 }
 for(const [x,y] of [[-53,22.35],[-39,24.7],[-14,27]]){
  for(let i=0;i<6;i++)k.ell(x+i*.29,y-.142,5.97,.64,.35,.55,moos,23)
 }
}
export function tal(k,m,bewegt,F){
 for(const b of m.solids)if(b.modell==='tal')k.box(...b.form)
 pannenstelle(k,m)
 hoehentransport(k,bewegt,F)
 galerie(k,m,bewegt)
 stollen(k,m,F)
 treppenturm(k,m)
}
