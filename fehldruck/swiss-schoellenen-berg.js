// Der Kurvenscheitel ist zugleich die ebene Ausstiegsbucht. Die Leitplanke
// geht dort in den durchgehenden Aussenrand der Bergstrasse über. Die Mitte
// der Bucht bleibt für die drei Sitze und die Fussroute zum Brückenkopf frei.
import {holm} from './swiss-schoellenen-profil.js'
import {wegAchse} from './swiss-roehren.js'
import {felsen} from './swiss-kulisse-fels.js'

const grau=0x77766d,beton=0xa19a87,blech=0xa3a9a6,teer=0x505254,elfenbein=0xf4ecd6
const ort=(x,y,z)=>({x,y,z})
const hoch=(p,h)=>ort(p.x,p.y+h,p.z)
const mitte=(a,b,t=.5)=>ort(a.x+(b.x-a.x)*t,a.y+(b.y-a.y)*t,a.z+(b.z-a.z)*t)
const mass=(a,b)=>Math.hypot(b.x-a.x,b.z-a.z)
function achse(e){
 const {a,x,y,z,L,w}=wegAchse(e)
 return {L,w,p:(s,t)=>ort(a.x+x*t+s*z/L,a.y+y*t,a.z+z*t-s*x/L)}
}
function kurve(a,b,c,d){
 const punkte=[a]
 for(let i=1;i<=12;i++){
  const t=i/12,f=mitte(b,c,t)
  punkte.push(mitte(mitte(mitte(a,b,t),f,t),mitte(f,mitte(c,d,t),t),t))
 }
 return punkte
}
function folge(punkte,f){
 for(let j=1;j<punkte.length;j++)f(punkte[j-1],punkte[j],j)
}

export function bergBau(m){
 const N=m.nodes,ast=name=>m.ways.find(e=>e.kind==='road'&&e.a.name===name)
 const berg=m.berg07={bahnen:[],rand:[],licht:[],ablauf:[],steig:[],treppen:[]}
 const trasse=name=>{
  const e=ast(name)
  // Der reguläre Korridor bleibt der Untergrund. Nur seine Standardzeichnung
  // entfällt, damit die Markierung im Scheitel auf dem Radius weiterläuft.
  e.nurWeg=true
  const q=achse(e)
  berg.bahnen.push(q)
  return q
 }
 const an=trasse('Steinbrücke'),ab=trasse('Kehre'),r2=trasse('Talfahrt')
 // Die runde Endkappe der ebenen Zufahrt ragte vom Gefällsknick 5,5 m
 // in die Rampe. Die Parkfläche endet nun an einer geraden Schwelle.
 // Fahrbefehl, Fussgraph und alle vier Bezugspunkte bleiben identisch.
 const park=ast('Parktasche'),x=N.Talfahrt.x,ende=N.Parktasche.x-N.Parktasche.w/2
 park.kind='indoor'
 const lippe={x:(x+ende)/2,z:N.Talfahrt.z,y:N.Talfahrt.y,w:ende-x,d:park.w,phase:4,mat:'concrete'}
 ;(m.podeste??=[]).push(lippe)
 m.decks.push([x,ende,lippe.z-lippe.d/2,lippe.z+lippe.d/2,lippe.y])
 // Die Parktasche schliesst mit einer in den Fels gesetzten Remise ab.
 const P=N.Parktasche,u=P.x+P.w/2
 const remise=(x,y,z,w,h,d,farbe,stil=17)=>m.solids.push({kind:'sbau',bau:true,
  id:'Remise',mat:'concrete',x,y,z,w,h,d,farbe,stil})
 remise(u+1,P.y+3,P.z,2.05,6.35,P.d+1.02,grau,2)
 remise(u-3.7,P.y+5.52,P.z,9.5,.8,P.d+1.13,beton)
 for(const s of [-1,1])remise(u-7.7,P.y+2.58,P.z+s*(P.d/2-.15),.68,5.24,.64,grau)
 trasse('Bremsstreifen')
 trasse('Kurvenauslauf')
 const rand=(linie,art='planke')=>{
  folge(linie,(a,b)=>{
   berg.rand.push({a,b,art})
   if(art==='stein')holm(m,'Brüstung Kanzel',hoch(a,.435),hoch(b,.435),.32,.87,'concrete')
   else if(art==='schnitt')holm(m,'Felsanschnitt',hoch(a,.6),hoch(b,.6),.31,1.38,'concrete')
   else if(art==='sockel')holm(m,'Rinnenbord',hoch(a,.08),hoch(b,.08),.31,.28,'concrete')
   else holm(m,'Leitplanke Kehre',hoch(a,.615),hoch(b,.615),.16,.32)
  })
 }
 const ein=an.p(-an.w/2,1),aus=ab.p(-ab.w/2,0)
 // Freier Bereich der Kurvenaufweitung bis an den bestehenden Sammelplatz.
 // Der nördliche Sporn endet vor der R2-Spur. Auf der anderen Seite liegt
 // der äussere Radius auf dem 23 x 16 m grossen, gemauerten Kehrenkopf.
 const k=N.Kehre,seite=k.z+k.d/2-.31
 rand([an.p(-an.w/2,0),ein])
 rand(kurve(ein,ort(ein.x+.25,k.y,seite-2),ort(k.x-7,k.y,seite),ort(k.x,k.y,seite)))
 rand([ort(k.x,k.y,seite),r2.p(r2.w/2,1),r2.p(r2.w/2,0),ort(211,48,68),ort(231,48,68)])
 rand([ort(231,48,54),ort(211,48,54),r2.p(-r2.w/2,0),r2.p(-r2.w/2,1),aus,ab.p(-ab.w/2,1)])
 // Im Fächer der Kurve läuft die angestemmte Stützwand auf ein
 // niedriges Rinnenbord aus. So ist der einfahrende Wagen früh sichtbar.
 const links=an.p(an.w/2,.62),rechts=ab.p(ab.w/2,.24)
 rand([an.p(an.w/2,0),links],'schnitt')
 rand([links,an.p(an.w/2,1),ab.p(ab.w/2,0),rechts],'sockel')
 rand([rechts,ab.p(ab.w/2,1)],'schnitt')
 berg.ablauf=[an.p(an.w/2-.26,0),an.p(an.w/2-.26,1),ab.p(ab.w/2-.26,0),ab.p(ab.w/2-.26,1)]
 berg.bogen=kurve(an.p(0,1),ort(152,42,58.45),ort(155.5,42,59.1),ab.p(0,0))
 // Die an den Schwellen bereits gekürzten Fusswege bestimmen die Handläufe.
 for(const e of m.ways){
  if(e.kind!=='walk'||e.aufPlatte||!['Steinbrücke','Kanzel','Obere Galerie','Grat'].includes(e.a.name))continue
  // Ein gerader Ansatz lässt die ansteigende Brückenzufahrt auch
  // bergab begehbar. Eine runde Kappe erzeugt dort 49 cm Absatz.
  if(e.a===N.Kanzel)e.geraderAnfang=true
  const q=achse(e)
  for(const i of [-1,1]){
   const v=i*(q.w/2-.065)
   let start=0,ende=q.L
   if(e.b===N.Kanzel&&i===-1)ende-=1.6
   if(e.a===N.Kanzel)start=2
   if(e.a.name==='Obere Galerie'){
    // Am Tor münden Messkanzel, Steig und Strasse nebeneinander.
    start=i===1?7:14
    if(i===1)ende-=8
   }
   if(e.b===N.Wendeplatz)ende-=.6
   rand([q.p(v,start/q.L),q.p(v,ende/q.L)],'stein')
  }
 }
 // Kurze Ecken und spitze Einmündungen: nur dort einen Holm zeichnen und
 // sperren, wo seine Achse den anschliessenden Lauf bereits verlassen hat.
 for(const e of m.ways)if(e.kind==='stairs'&&e.a.x>150){
  if(e.a===N.Steig&&e.b===N.Grat){
   // Erst das letzte ebene Stück dreht in Richtung Wendeplatz. Die
   // 3-m-Kappe des anschliessenden Wegs reicht genau bis zum Antritt.
   const q=achse(e),r=m.ways.find(w=>w.a===N.Grat&&w.b===N.Wendeplatz).w/2
   const a={...q.p(0,1-r/q.L),y:e.b.y,name:'Gratpodest',phase:e.b.phase}
   e.austritt={a,b:e.b,w:e.w,kind:'walk',geraderAnfang:true,nurWeg:true}
   berg.grat={...achse(e.austritt),r}
   // Auf der Bergseite folgt die Brüstung dem Viertelkreis. Der
   // kürzere Gegenbogen verbindet direkt mit dem anderen Treppenholm.
   const {p,w}=berg.grat,R=r-.065,g=N.Grat
   for(const v of [w/2,-w/2]){
    const b=p(v,1-Math.sqrt(R*R-v*v)/r)
    const winkel=Math.atan2(b.z-g.z,b.x-g.x),ziel=v>0?1.5*Math.PI:Math.PI/2
    const n=Math.ceil(Math.abs(ziel-winkel)/.32),linie=[p(v,0),b]
    for(let j=1;j<=n;j++){
     const t=winkel+j*(ziel-winkel)/n
     linie.push(ort(g.x+R*Math.cos(t),g.y,g.z+R*Math.sin(t)))
    }
    rand(linie,'stein')
   }
   e.b={...e.b,x:a.x,z:a.z}
  }
  if(e.a.name==='Messkanzel'&&e.b===N.Steig){
   // Der breite Weg von der Galerie überdeckt das Ende der Treppe
   // schräg. Die letzten fünf Meter bilden ein flacheres Austrittspodest
   // in der Neigung des Wegs. Der Graph behält seinen Knoten am Steig.
   const q=achse(e),g=wegAchse(m.ways.find(w=>w.a.name==='Obere Galerie'&&w.b===e.b))
   const ende={...q.p(0,1-5/q.L),phase:e.b.phase,name:e.b.name}
   ende.y=g.a.y+g.y*((ende.x-g.a.x)*g.x+(ende.z-g.a.z)*g.z)/(g.L*g.L)
   const podest={...e,a:ende,kind:'walk',geraderAnfang:true,nurWeg:true,length:mass(ende,e.b)}
   e.austritt=podest
   berg.treppen.push(achse(podest))
   e.b={...e.b,...ende}
  }
  const q=achse(e)
  berg.treppen.push(q)
  e.nurWeg=true
  function anschluss(seite,ende){
   const i=ende?e.b.i:e.a.i
   const list=m.ways.filter(r=>r!==e&&(r.a.i===i||r.b.i===i)).map(wegAchse).filter(Boolean)
   for(let d=0;d<q.L/3;d+=.08){
    const p=q.p(seite,ende?1-d/q.L:d/q.L)
    if(!list.some(({a,x,y,z,w,L})=>{
     const t=Math.max(0,Math.min(1,((p.x-a.x)*x+(p.z-a.z)*z)/(L*L)))
     return Math.abs(p.y-a.y-y*t)<1.4&&Math.hypot(p.x-a.x-x*t,p.z-a.z-z*t)<w/2+.02
    }))return p
   }
   return q.p(seite,ende?2/3:1/3)
  }
  for(const s of [q.w/2,-q.w/2]){
   const a=anschluss(s,false),b=anschluss(s,true)
   berg.steig.push({a,b})
   ;(e.holme??=[]).push({a,b,v:s})
   for(const h of [.48,1.04])holm(m,'Steigholm',hoch(a,h),hoch(b,h),.07,.07)
  }
 }
 const M=N.Messkanzel,steg=(x,z)=>ort(M.x+x,M.y,M.z+z)
 for(const [x,l,r] of [[-5.5,-4,-1.35],[-5.5,2.2,4],[5.5,-.25,4]])rand([steg(x,l),steg(x,r)],'stein')
 rand([steg(-5.5,-4),steg(5.5,-4)],'stein')
 for(const i of [-1,1])rand([steg(5.5*i,4),steg(1.65*i,4)],'stein')
 // Die Stürze sitzen auf den tatsächlich ausgesparten Torseiten.
 const g=N['Obere Galerie']
 // Die Standardöffnung misst acht Meter. Die schräg ankommende
 // Zwölfmeterstrasse braucht an der Wand ihre projizierte Breite.
 for(const [seite,e] of [['S',ast('Kehre')],['N',ast('Obere Galerie')]]){
  const p=seite==='S'?e.b:e.a,dx=e.b.x-e.a.x,dz=e.b.z-e.a.z
  const rand=e.w/2*Math.hypot(dx,dz)/Math.abs(dz)+.72
  const l=p.x-rand,r=p.x+rand
  g.sides[seite].push([l,r])
  for(const b of m.solids){
   if(b.kind!=='swall'||Math.abs(b.z-p.z)>.01||Math.abs(b.x-g.x)>g.w/2)continue
   const von=b.x-b.w/2,bis=b.x+b.w/2
   if(von<l&&bis>l){b.x=(von+l)/2;b.w=l-von}
   if(von<r&&bis>r){b.x=(bis+r)/2;b.w=bis-r}
  }
 }
 for(const side of ['N','S','W']){
  const west=side==='W',z=g.z+(side==='S'?1:-1)*g.d/2
  const l=Math.min(...g.sides[side].map(q=>q[0])),r=Math.max(...g.sides[side].map(q=>q[1]))
  const lage=(t,h)=>ort(west?g.x-g.w/2:t,g.y+h,west?t:z)
  const mauer=(t,h,w,hoehe,d,farbe,stil=2)=>{
   const p=lage(t,h)
   m.solids.push({...p,id:'Passportal '+side,kind:'sbau',bau:true,mat:'concrete',w:west?d:w,h:hoehe,d:west?w:d,farbe,stil})
  }
  for(const t of [l-.47,r+.47]){
   mauer(t,3.06,.94,6.12,1.29,grau)
   mauer(t,.48,1,1.05,1.38,beton,17)
   mauer(t,4.72,1.18,.39,1.5,beton,17)
  }
  mauer((l+r)/2,5.49,r-l+2.04,1.22,1.53,0x857b69)
  berg.licht.push([lage((l+r)/2,4.79),west])
 }
}

// Transformiert den horizontalen Stationsabstand auf die geneigte Fahrbahn.
// Auch Sockel, Gullys und Holme folgen dieser einen Achse.
function band(k,a,b,h,w,d,farbe,stil=0){
 const p=mitte(a,b),L=mass(a,b),dy=b.y-a.y,l=Math.hypot(L,dy)
 k.box(p.x,p.y+h,p.z,w,d*L/l,l+.015,farbe,stil,-Math.atan2(dy,L),Math.atan2(b.x-a.x,b.z-a.z))
}
function strassenbild(k,g){
 const B=k.box
 for(const {L,w,p} of g.bahnen){
  const a=p(0,0),b=p(0,1)
  band(k,a,b,-.119,w,.21,teer,4)
  band(k,a,b,-.83,w+.12,1.31,beton,17)
  band(k,a,b,-1.53,w-.36,2.63,grau,2)
  if(L<2)continue
  // Der überstehende Rand liegt auf einem eingeschnittenen Mauersockel.
  // In der Schräge bleiben dessen Enden lotrecht.
  const n=Math.ceil(L/6.8)
  for(let j=0;j<n;j++){
   const f=p(0,j/n),t=p(0,(j+1)/n),q=mitte(f,t),oben=Math.min(f.y,t.y)-.83
   B(q.x,(oben-32)*.5,q.z,w-.51,oben+32,L/n+.05,0x716f63,2,0,Math.atan2(t.x-f.x,t.z-f.z))
  }
  for(const i of [-1,1]){
   const v=i*(w/2-.61)
   band(k,p(v,0),p(v,1),.001,.115,.014,elfenbein)
  }
  for(let j=2;j<L-2;j+=7.2)band(k,p(0,(j-1.46)/L),p(0,(j+1.46)/L),.005,.13,.018,elfenbein)
 }
 // Nur der Halbkreis hinter der Schwelle ist eben. Eine ganze Scheibe
 // würde sich am oberen Ende vor die letzten Meter der Steigung schieben.
 for(const {p,L,w} of g.bahnen.slice(0,2))for(const t of [0,1]){
  const a=p(0,t),n=12,schritt=w/(2*n),b=p(0,1-t),winkel=Math.atan2(b.x-a.x,b.z-a.z)
  for(let j=0;j<n;j++){
   const v=(j+.5)*schritt,q=p(0,t+(2*t-1)*v/L),breite=2*Math.sqrt(w*w/4-v*v)
   B(q.x,a.y-.117,q.z,breite,.206,schritt+.01,teer,4,0,winkel)
   B(q.x,a.y-1.02,q.z,breite+.05,1.8,schritt+.01,grau,17,0,winkel)
  }
 }
 folge(g.bogen,(a,b,j)=>{
  if(j%4<2)band(k,a,b,.012,.14,.017,elfenbein)
 })
 folge(g.ablauf,(a,b)=>{
  band(k,a,b,.001,.29,.015,0x404342,5)
  const L=mass(a,b)
  for(let u=3;u<L;u+=8.1)for(let j=0;j<6;j++){
   const t=(u+j*.083)/L
   band(k,mitte(a,b,t),mitte(a,b,t+.024/L),.014,.31,.022,blech)
  }
 })
 for(const {a,b,art} of g.rand){
  if(art==='stein'){
   band(k,a,b,.36,.31,1.21,0x897d6c,2)
   band(k,a,b,.853,.37,.12,0xb0a58e,17)
  }else if(art==='sockel'){
   band(k,a,b,.08,.31,.28,beton,17)
  }else if(art==='schnitt'){
   band(k,a,b,.6,.31,1.38,0x6f6b61,2)
   band(k,a,b,1.28,.35,.101,beton,17)
  }else{
   band(k,a,b,-.16,.39,.6,beton,17)
   band(k,a,b,.615,.16,.32,blech,6)
   band(k,a,b,.64,.183,.056,0xd2d4c9)
   const n=Math.ceil(mass(a,b)/3.3)
   for(let j=0;j<n;j++){
    const p=mitte(a,b,j/n)
    B(p.x,p.y+.37,p.z,.125,.79,.125,0x485155)
    if(j%3===0)B(p.x,p.y+.803,p.z,.134,.073,.137,0xf5ca88,12)
   }
  }
 }
}
export function bergBild(k,m){
 const g=m.berg07,B=k.box
 strassenbild(k,g)
 const f=m.nodes.Felsweg
 k.cyl(f.x,f.y-.124,f.z,3.4,.227,3.4,grau,5)
 const {p,L,w,r}=g.grat,an=p(0,0),podest=p(0,.5),ab=p(0,1)
 k.cyl(ab.x,ab.y-.32,ab.z,r*2,.58,r*2,grau,5)
 B(podest.x,podest.y-.31,podest.z,w,.62,L,beton,5,0,Math.atan2(ab.x-an.x,ab.z-an.z))
 for(const {p,L,w} of g.treppen){
  const a=p(0,0),b=p(0,1),n=Math.ceil(Math.abs(b.y-a.y)/.165),winkel=Math.atan2(b.x-a.x,b.z-a.z)
  for(let i=0;i<n;i++){
   const q=p(0,(i+.5)/n)
   B(q.x,q.y-.117,q.z,w,.234,L/n,beton,5,0,winkel)
   B(q.x,q.y+.002,q.z,w,.011,.06,i%7?grau:elfenbein,0,0,winkel)
  }
 }
 for(const {a,b} of g.steig){
  for(const h of [.48,1.04])band(k,a,b,h,.07,.07,h>1?0xaa4939:0x303439)
  const count=Math.ceil(mass(a,b)/2.75)
  for(let j=0;j<=count;j++){
   const q=mitte(a,b,j/count)
   B(q.x,q.y+.51,q.z,.09,1.06,.09,0x303439)
  }
 }
 // Der Rückblick von der Kanzel bleibt nach Westen über die Reuss offen.
 // Die Einbuchtung unter dem Grat schliesst hinter dem Spieler wieder.
 for(const f of [
  [153,-30,31,24,55,44],[179,-30,37,31,57,34],[196,-33,17,46,59,67],
  [212,-33,29,44,71,41],[226,-33,7,36,72,42],[208,-33,-15,37,62,46],
  [231,-33,42,35,86,18],[254,-34,62,38,108,61],[241,-34,77,39,98,16],
  [220,59.5,-24,45,13,17],[207,58.7,-25,18,8,17],[246,-32,-9,32,83,40],
  [192,-24,-56,38,78,44],[245,-29,-70,22,65,31],[266,-29,-89,31,70,37],
  [293,-31,-105,37,74,28],[284,-33,-164,72,107,41]
 ])felsen(k,...f)
 const P=m.nodes.Parktasche,u=P.x+P.w/2
 B(u+3.6,(P.y-32)/2,P.z,8.2,P.y+32,P.d+1.6,0x696a63,2)
 B(u-.08,P.y+2.17,P.z,.13,4.31,7.22,0x4e6060,6)
 for(const s of [-1,1]){
  B(u-.16,P.y+2.22,P.z+s*3.68,.26,4.44,.2,0x33383b)
  B(u-7.7,P.y+1.32,P.z+s*6.85,.71,.76,.69,0xdaa53b,11)
  B(u-4.2,P.y+5.08,P.z+s*2.31,3.84,.12,.28,0xffedc6,12)
 }
 B(u-.17,P.y+1.31,P.z,.11,.12,7.2,0xe8ae43)
 k.sign('STRASSENDIENST',u-8.48,P.y+5.52,P.z,6.84,.61,-Math.PI/2,elfenbein,0x344a46)
 for(const [p,west] of g.licht){
  B(p.x,p.y,p.z,west?.32:3.7,.18,west?3.7:.32,0x393d40)
  B(p.x,p.y-.09,p.z,west?.21:3.48,.06,west?3.48:.21,0xffdf9c,12)
 }
 const G=m.nodes['Obere Galerie']
 B(G.x,G.y+G.h+.33,G.z,G.w+.6,.64,G.d+.77,0x6f7068,2)
 for(let i=0;i<6;i++){
  const x=G.x-16.5+i*6.6
  B(x,G.y+G.h-.24,G.z,.69,.48,G.d,0x877d6b,2)
  B(x,G.y+G.h-.56,G.z,.38,.19,2.6,0x444542,6)
  B(x,G.y+G.h-.67,G.z,.21,.08,2.45,0xffedc9,12)
 }
 // Schalungsfugen und ablaufendes Wasser an der angeschnittenen Felsseite.
 for(let z=-31;z<-18;z+=3){
  B(241.83,54,z,.19,6,.11,grau,17)
  B(241.73,54,z,.08,5.89,.055,0x393a39)
 }
 const M=m.nodes.Messkanzel
 B(M.x-3.9,M.y+.927,M.z+4,1.24,.078,.351,0x57686b)
 k.sign('REUSS ↓',M.x-3.9,M.y+.969,M.z+4,1.12,.246,Math.PI,elfenbein,0x38514e,0,-Math.PI/2)
}
