// Die Nebenwege benutzen die vorhandenen Ziele, Wegkosten und Phasen.
// Neue Ausgänge liegen hinter derselben Missionsschwelle wie der Hauptweg.
import {passauftrag} from './swiss-werktross.js'
const blech=0x45616a,schwarz=0x27343c,stahl=0x819291,creme=0xefe3ba,gelb=0xefbc44,
 rot=0xb94832,gruen=0x296657,holz=0x986436,blau=0x2c506c,beton=0x827d72
const R=Math.PI/2

export function wegeSee54(m,{P,W,L,N}){
 if(![5,6,7,13].includes(m.n))return
 const abzweig=(kette,w=2.6)=>L(kette,w,'indoor')
 const neu=m.see54={wege:[],teile:[],knicke:[]}
 // Die unteren Hallenecken werden erst mit der Laufkatze angelegt.
 if(m.n===5||m.n===6)neu.anschluss=()=>anschluss(m,P,W)
 function raum(name,x,z,y,phase,w,d,h,aufDeck=false){
  const p=P(name,x,z,y,phase,aufDeck?0:w,aufDeck?0:d,true,null,h)
  if(aufDeck){
   Object.assign(p,{w,d,h,mat:'metal',inside:true,code:null})
   m.rooms.push(p)
  }
  Object.assign(p,{sealed:true,klang:'office',festeTore:true,sides:{}})
  return p
 }
 function durchgang(r,seite,mitte,breite,hoehe=3.1){
  ;((r.sides??={})[seite]??=[]).push([mitte-breite/2,mitte+breite/2])
  const quer='NS'.includes(seite),v='NW'.includes(seite)?-1:1
  ;(m.portale??=[]).push({r,seite,quer,w:breite,h:hoehe,last:true,
   x:quer?mitte:r.x+v*r.w/2,z:quer?r.z+v*r.d/2:mitte})
 }
 if(m.n===5){
  const h=raum('Bootswerkstatt',154,131,4,6,16,10,4.4,true)
  h.inventar='werkbankN23 regalN49 motorN78 kabelS23 kisteS84'
  for(const seite of ['W','E'])durchgang(h,seite,131,3)
  const tor=P('Sliptor',163.5,131,4,6),bucht=P('Reparaturbucht',182,131,4,6)
  // Die Öffnung zur Uferseite nicht mit jener des Fusszugangs verschmelzen.
  bucht.innenweg=true
  durchgang(N.Seehangar,'W',131,3,3.2)
  neu.wege.push(abzweig([N.Werfttor,P('Bootswinde',141,131,4,6),h,tor,bucht,N.Seehangar]))
 }
 if(m.n===6){
  const pumpe=raum('Werftpumpen',2882,52,0,5,13,19,4.6)
  const werk=raum('Motorenservice',2891,27.7,0,5,11,9.8,4.1)
  pumpe.inventar='kastenN22 steuerE54 kabelS81'
  werk.inventar='werkbankN33 regalN79 spindS17 werkzeugS76'
  durchgang(pumpe,'S',2882,3.6)
  durchgang(pumpe,'N',2882,2.4)
  durchgang(werk,'W',27.7,2.4)
  durchgang(werk,'E',27.7,2.4)
  durchgang(N.Umkleide,'W',27.7,2.15,2.5)
  neu.wege.push(abzweig([N.Unterführung,P('Pumpenhof',2882,68,0,5),pumpe,
   P('Leitungsgang',2882,36,0,5),P('Serviceknick',2882,27.7,0,5),werk,
   P('Spindzugang',2900,27.7,0,5),N.Umkleide],2))
 }
 if(m.n===7){
  // Die Strassenachse bleibt für den Konvoi unverändert. Der begehbare
  // Abzweig beginnt erst an der Fahrbahnkante der bereits gekürzten Rampe.
  const a=N['Obere Galerie'],b=N.Wendeplatz
  const dx=b.x-a.x,dz=b.z-a.z,D=Math.hypot(dx,dz)
  function bucht(y,name){
   const u=a.d/(-2*dz),v=1+b.d/(2*dz),t=u+(v-u)*(y-a.y)/(b.y-a.y)
   const ort=d=>[a.x+dx*t-d*dz/D,a.z+dz*t+d*dx/D]
   const einfahrt=P(name+' · Strasse',...ort(0),y,5),rand=P(name+' · Rand',...ort(6),y,5)
   const vor=P(name,...ort(12),y,5)
   W(einfahrt,rand,3,'indoor')
   W(rand,vor,3.2,'walk')
   return {einfahrt,vor}
  }
  const unten=bucht(57,'Pannenbucht'),oben=bucht(60,'Wartungsnische')
  const haus=raum('Passwerkstatt',294,unten.vor.z,57,5,14,9,4.1)
  haus.inventar='telefonN15 werkbankN46 spindN82 regalS13 kabelS85'
  durchgang(haus,'W',haus.z,2.9);durchgang(haus,'E',haus.z,2.9)
  const fuss=P('Kontrollstiege',311,unten.vor.z,57,5),kopf=P('Stollenaustritt',311,oben.vor.z,60,5)
  // Beide Längswege liegen auf der Passstrasse. Deren Rampe trägt auch
  // die Fussgänger. Als Indoor-Anstieg bekämen sie bei empore() eigene
  // Stufen und Geländer mitten auf der Fahrbahn.
  for(const [von,bis] of [[a,unten.einfahrt],[oben.einfahrt,b]]){
   const e=W(von,bis,3,'walk')
   e.nurWeg=e.aufPlatte=true
  }
  abzweig([unten.vor,haus,fuss])
  W(fuss,kopf,2.65,'stairs')
  W(kopf,oben.vor,2.8,'indoor')
  neu.wege.push([unten.einfahrt,N['Pannenbucht · Rand'],unten.vor,haus,fuss,kopf,oben.vor,N['Wartungsnische · Rand'],oben.einfahrt])
 }
 if(m.n===13){
  const oben=P('Prüfsteg',80,51,18,6),mitte=P('Kranpodest',88,51,14,6)
  const lauf=P('Einfahrtsstiege',91,51,14,6),unten=P('Hallenbucht Nord',99,51,10,6)
  W(N.Hallenpodest,oben,2.4,'indoor')
  W(oben,mitte,2.4,'stairs');W(mitte,lauf,2.4,'indoor');W(lauf,unten,2.4,'stairs')
  const gang=abzweig([unten,P('Achsenprüfung',102,51,10,6),P('Torbinder',102,72,10,6),N['Eingang Fahrzeughalle']])
  neu.wege.push([N.Hallenpodest,oben,mitte,lauf,...gang])
 }
}

// Die Raummitte ist kein direkter Zugang, wenn am ersten Tritt ein
// Geländer steht. Nur die betreffende Indoor-Verbindung bekommt den
// Knick. Boden, Torbreite und sämtliche bisherigen IDs bleiben erhalten.
function anschluss(m,P,W){
 const {Kaiweg,Kaistiege,Stegaufgang,Abstieg}=m.nodes
 for(const e of m.ways.slice()){
  const {a,b,kind}=e
  if(kind!=='indoor')continue
  const kai=a===Kaiweg&&b===Kaistiege
  if(!kai&&(!(a===Stegaufgang||a===Abstieg)||a.x!==b.x))continue
  const x=kai?a.x-1.65:a.x+(a===Stegaufgang?-1.45:1.45)
  const p=P('',x,kai?29.35:(a.z+b.z)/2,a.y,a.phase)
  for(const [u,v] of [[a,b],[b,a]])m.links[u.i]=m.links[u.i].filter(([i])=>i!==v.i)
  m.ways.splice(m.ways.indexOf(e),1)
  for(const [u,v] of [[a,p],[p,b]])W(u,v,1.4,'indoor').nurWeg=true
  m.see54.knicke.push([a,p,b])
 }
}
function werkzeug(m){
 function bau(id,x,y,z,w,h,d,farbe=blech,mat='metal',stil=6){
  m.solids.push({kind:'sbau',bau:true,see54:true,id,x,y:y+h/2,z,w,h,d,farbe,mat,stil})
 }
 function deck(p,l,r,t,b,y=p.y){
  const o={name:p.name,phase:p.phase,x:(l+r)/2,z:(t+b)/2,y,w:r-l,d:b-t,mat:'metal'}
  ;(m.podeste??=[]).push(o)
  m.decks.push([l,r,t,b,y])
 }
 const detail=(art,...werte)=>m.see54.teile.push([art,werte])
 const box=(...a)=>detail('box',...a),schild=(...a)=>detail('sign',...a)
 return {bau,deck,box,schild,detail}
}
export function bauSee54(m){
 if(!m.see54)return
 const {deck}=werkzeug(m),N=m.nodes
 if(m.see54.anschluss){
  m.see54.anschluss()
  delete m.see54.anschluss
 }
 if(m.n===5)slip(m)
 if(m.n===6){
  pumpen(m)
  deck(N.Pumpenhof,2879.9,2884.1,61.5,76)
  deck(N.Leitungsgang,2880.15,2883.85,26.05,42.5)
  deck(N.Serviceknick,2883.85,2885.5,26.05,29.35)
  deck(N.Spindzugang,2896.5,2900,26.05,29.35)
 }
 if(m.n===7){
  // Dieser Verteiler stand auf der gemeinsamen Gehlinie von Strasse
  // und Wendeplatz. Beide Ansichten teilen das Objekt mit der Kollision.
  const schrank=m.strassenraum.find(q=>q.type==='strom'&&q.x===332&&q.z===-128)
  if(schrank)Object.assign(schrank,{x:336,z:-123.8})
  pass(m)
  const a=N.Pannenbucht,b=N.Wartungsnische
  deck(a,a.x-2.3,287,a.z-3.5,a.z+3.5)
  deck(a,301,313,a.z,a.z+3.5)
  deck(a,301,309.675,a.z-2.1,a.z)
  deck(b,b.x-2.3,313,b.z-3.6,b.z)
  deck(b,b.x-2.3,309.675,b.z,b.z+2)
 }
 if(m.n===13){
  galerie(m)
  deck(N.Prüfsteg,78,80,49.8,52.2)
  deck(N.Kranpodest,88,91,49.8,52.2)
 }
}
export function bildSee54(k,m,bewegt){
 if(!m.see54)return
 for(const [art,werte] of m.see54.teile)k[art](...werte)
 if(m.n===6)anzeiger(k,bewegt)
}

// Das kleine Boot sitzt längs auf dem Slipwagen. Auf beiden Seiten
// bleibt Platz zum Ausweichen. Die Laufschienen enden an der Torwange.
function slip(m){
 const {bau,box,schild,detail}=werkzeug(m)
 for(const z of [130.03,131.97]){
  box(158.4,4.018,z,42.2,.036,.115,stahl,6)
  for(let x=138;x<179;x+=1.6)box(x,4.015,z,.16,.031,.26,schwarz,6)
 }
 for(const [x,b] of [[146,'BOOTSSERVICE'],[162,'ZUM HANGAR'],[163.5,'SLIP 02']]){
  schild(b,x-.182,7.53,131,3.21,.47,-R,creme,gruen)
  for(const j of [-1,1])box(x-.15,4.6,131+1.63*j,.16,1.2,.21,gelb,11)
 }
 for(const x of [147.25,153.7,160.62]){
  box(x,8.12,131,.21,.32,9.84,gruen,6)
  box(x,7.921,131,.19,.074,3.13,creme,12)
 }
 // Die mittlere Trommel steht vor dem Motor an der Werkstattwand.
 for(const [x,z] of [[140,134.5],[158,128.25],[175,127.98]]){
  bau('Leinentrommel',x,4,z,1.48,1.25,.96,blech)
  for(const y of [4.23,4.85])box(x,y,z,1.52,.115,.995,stahl,6)
  for(let j=0;j<8;j++)detail('halo',x-.46+j*.132,4.7,z-.02,1.1,1.1,.21,holz,19,0,R)
 }
 const x=154,z=133.43
 for(const a of [-1,1]){
  box(x+a*1.92,4.36,z,.17,.46,1.7,stahl,6)
  for(const b of [-1,1])detail('cyl',x+a*1.92,4.17,z+b*.74,.34,.15,.34,schwarz,6,R)
 }
 bau('Wagen',x,4.29,z,5.62,.27,1.48,schwarz)
 for(let i=-4;i<=4;i++){
  const d=1.71-Math.max(0,Math.abs(i)-1)**2*.119
  const X=x+.662*i
  bau('Rumpf',X,4.56,z,.663,.62,d,gruen)
  box(X,5.074,z,.667,.078,d+.06,creme)
  box(X,5.239,z,.56,.118,d*.92,holz,19)
  for(const s of [-1,1])box(X,5.239,z+s*d*.49,.666,.23,.11,gruen)
 }
 schild('LU   73',155.95,4.88,132.8,1.14,.24,Math.PI,creme,gruen)
 // Die linke Öffnung des Seehangars bleibt parallel erreichbar.
 for(let j=0;j<3;j++){
  const x=166.76+j*3.14
  bau('Rumpfauflage',x,4,128.76,2.43,.75,.59,holz,'wood',19)
  box(x,4.79,128.76,2.59,.114,.646,schwarz,6)
 }
}

function pumpen(m){
 const {bau,box,schild,detail}=werkzeug(m)
 // Statusanzeige vom Landeplatz aus lesbar. Das Fundament steht neben
 // dem Fahrkorridor und der Tür zum Werkportal.
 bau('Meldetafel Fahrdienst',2846,0,-4.91,.29,2.72,3.86,schwarz)
 schild('KAI  /  PASSVERKEHR',2845.84,2.32,-4.91,3.41,.46,-R,creme,blau)
 for(const [j,b] of ['FRACHT','BEGLEITUNG'].entries()){
  schild(b,2845.84,1.66-j*.6,-5.69,1.58,.32,-R,creme,blech)
 }
 // Die Rohrleitung verbindet die Maschinen im Gebäude mit dem Zufluss.
 for(const [j,x] of [2878.58,2885.42].entries()){
  const z=51.85+j*3.4,c=j?gruen:blau
  bau('Pumpensockel',x,0,z,2.14,.46,4.72,beton,'concrete',17)
  for(const s of [-1,1]){
   box(x+s*.69,.52,z,.12,.17,4.6,stahl,6)
   box(x+s*.62,1.04,z,.18,1.14,.131,schwarz,6)
  }
  // Separate Hüllen decken den Motor und den hochgeführten Flansch ab.
  bau('Antrieb',x,.48,z,1.14,1.16,3.5,c)
  detail('cyl',x,1.11,z,1.44,3.67,1.44,c,6,R)
  for(let k=0;k<6;k++)detail('cyl',x,1.11,z-.34+.2*k,1.58,.059,1.58,stahl,6,R)
  const Z=z-1.36
  bau('Druckrohr',x,1.58,Z,.43,1.94,.43,c)
  detail('cyl',x,2.6,Z,.58,2.23,.58,c,6)
  for(const y of [2.02,3.02])detail('cyl',x,y,Z,.77,.132,.77,stahl,6)
  detail('cyl',x,3.65,(Z+65)/2,.54,65-Z,.54,c,6,R)
  detail('cyl',x,1.85,65,.54,3.7,.54,c,6)
  bau('Zulauf',x,0,65,.36,3.8,.36,c)
  const s=j?-1:1
  detail('cyl',x+s*.42,2.46,Z,.098,.62,.098,stahl,6,0,0,R)
  detail('halo',x+s*.75,2.46,Z,.78,.78,.49,rot,6,0,R)
  box(x+s*.76,2.46,Z,.072,.674,.058,rot,6)
  box(x+s*.76,2.46,Z,.072,.058,.674,rot,6)
  schild('P 0'+(j+1),x,1.1,z+1.86,.61,.29,0,creme,schwarz)
 }
 for(const z of [44,49,54,59]){
  box(2882,4.32,z,12.92,.22,.21,blech,6)
  box(2882,4.143,z,2.78,.116,.19,creme,12)
  box(2882,.016,z,3.53,.032,.15,stahl,7)
 }
 schild('WERFTPUMPEN',2882,3.64,61.66,5.8,.72,0,creme,gruen)
 schild('MOTOREN   /   HALLE',2882,3,42.68,4.23,.58,0,creme,blau)
 schild('WERFT   →',2882,2.52,26.17,2.7,.49,0,creme,blau)
 for(const s of [-1,1]){
  const x=2882+s*1.81
  bau('Leitungsgang',x,0,36, .16,3.73,12.87,blech)
  for(const y of [.84,1.15,1.53])detail('cyl',x-s*.153,y,36,.121,12.88,.121,y>1.4?gruen:stahl,6,R)
  for(let j=0;j<4;j++)box(x-s*.11,1.2,30.52+j*3.73,.199,1.32,.088,schwarz,6)
 }
 bau('Leitungsgang',2880.19,0,27.83,.16,3.73,3.53,blech)
 bau('Leitungsgang',2882.8,0,26.13,5.4,3.73,.16,blech)
 bau('Leitungsgang',2884.75,0,29.27,1.55,3.73,.16,blech)
 bau('Leitungsgang',2882,3.72,36,3.84,.164,12.84,blech)
 bau('Leitungsgang',2882.8,3.72,27.82,5.4,.164,3.53,blech)
 for(const z of [28.58,33.71,40.71])box(2882,3.64,z,1.36,.093,.25,creme,12)
 for(const z of [26.12,29.28])bau('Motorgang',2898.25,0,z,3.43,3.46,.16,blech)
 bau('Motorgang',2898.25,3.46,27.7,3.5,.16,3.32,blech)
 for(const [l,r,t,b,h] of [[2880.11,2883.89,26,42.5,3.72],[2896.5,2900,26.1,29.3,3.46]]){
  m.schutz.push({x:(l+r)/2,z:(t+b)/2,w:r-l,d:b-t,h,y:h/2,klang:'office'})
 }
 schild('SPINDE',2896.28,3,27.7,2.02,.42,-R,creme,blech)
 for(const x of [2888.6,2892.21]){
  bau('Getriebe',x,0,29.68,1.84,1.04,1.08,rot)
  box(x,1.11,29.68,1.92,.14,1.15,stahl,6)
  detail('cyl',x,1.35,29.68,.78,1.1,.78,blech,6,R)
  detail('cyl',x,1.35,29.041,.33,.27,.33,stahl,6,R)
 }
}

function anzeiger(k,bewegt){
 const saetze=[]
 for(let j=0;j<2;j++){
  const id=j?'swiss06/streife':'swiss06/rampe'
  const zeilen=['IM ZULAUF','BEREIT','AUSFALL'].map((text,i)=>{
   const y=1.66-.6*j,q=k.begin(2845.803,y,-4)
   k.sign(text,2845.803,y,-4,1.49,.31,-R,[creme,0x93ecb3,0xffc37a][i],schwarz)
   k.box(2845.8,y,-3.176,.08,.22,.117,[stahl,0x4ee896,rot][i],12)
   k.end();q.visible=false
   return q
  })
  saetze.push({id,zeilen})
 }
 // Das Folgeszenario verwendet exakt dieselbe Prüfung auf Fahrer,
 // Fahrzeugzustand und Ankunft. Ein leerer Wagen gilt nicht als Transport.
 bewegt.push(s=>{
  if(!s.sw?.konvoi)return
  if(Math.abs(s.p.x-2846)>140)return
  const liste=passauftrag(s)
  for(const {id,zeilen} of saetze){
   const v=s.sw.konvoi.find(a=>a.id===id)
   const zustand=liste.some(a=>a.id===id)?1:
    !v||v.defekt||!v.hp||v.zustand==='Posten'&&v.fahrt===v.kurs.length?2:0
   for(let j=0;j<3;j++)zeilen[j].visible=j===zustand
  }
 })
}

// Seitenbucht auf Tragstützen. Die Schwerfahrzeuge bleiben auf der
// Fahrbahn. Bergseitig gelangt man über die Werkstatt auf den oberen Absatz.
function pass(m){
 const {bau,box,schild,detail}=werkzeug(m)
 const a=m.nodes.Pannenbucht,b=m.nodes.Wartungsnische
 const z=a.z
 for(const [x,Z,W,D,y] of [[295,z,36,6.6,57],[305.6,b.z-.8,14.8,4.44,60]]){
  box(x,y-.57,Z,W,.86,D,beton,17)
  for(let i=-1;i<=1;i++){
   const X=x+i*(W/2-1.88)
   box(X,y-1.23,Z,.96,.68,D,blech,6)
   for(const s of [-1,1])box(X,(y-33)/2,Z+s*(D/2-.65),.76,y+30,.86,beton,17)
  }
 }
 const zaun=(x,Z,w,d,Y)=>{
  const n=Math.ceil(Math.hypot(w,d)/2.5)
  for(let k=0;k<=n;k++)bau('Leitpfosten',x+w*k/n,Y,Z+d*k/n,.14,1.07,.14,stahl)
  for(const y of [.39,.93])bau('Leitplanke',x+w/2,Y+y,Z+d/2,w+.09,.12,d+.09,gelb)
 }
 zaun(277.3,z+3.4,9.58,0,57);zaun(301.1,z+3.4,11.8,0,57)
 zaun(312.9,z,0,3.4,57);zaun(301.1,z-2,8.41,0,57)
 zaun(297.82,b.z+1.95,11.74,0,60);zaun(312.94,b.z-3.45,0,3.45,60)
 zaun(300.14,b.z-3.45,12.8,0,60)
 for(const X of [278.8,285.9]){
  bau('Signalbock',X,57,z+2.13,.6,.35,.54,schwarz)
  detail('shaft',X,57.76,z+2.13,.49,.91,.49,rot,6)
  detail('cyl',X,57.75,z+2.13,.33,.135,.33,creme,6)
 }
 // Pannenfahrzeug auf der Hebebühne, Rad auf dem Boden davor.
 const X=282.66,Z=z+2.07
 bau('Pannenwagen',X,57.29,Z,5.06,.97,1.87,rot)
 bau('Kabine',X+1.18,58.26,Z,1.69,1.19,1.77,blech)
 for(const s of [-1,1]){
  box(X+1.2,58.91,Z+s*.903,1.28,.78,.044,0x1e3644,6)
  box(X-.97,58.41,Z+s*.86,2.95,.38,.103,holz,19)
  box(X+2.493,57.94,Z+.61*s,.125,.279,.378,creme,12)
  for(const k of [-1,1]){
   if(s<0&&k>0)continue
   detail('cyl',X+k*1.57,57.43,Z+s*.9,.856,.35,.856,schwarz,6,R)
   detail('cyl',X+k*1.57,57.43,Z+s*1.089,.46,.062,.46,stahl,6,R)
  }
 }
 box(X+1.48,57.21,Z-.81,.39,.42,.42,gelb,6)
 detail('cyl',X+2.92,57.176,Z-.3,.86,.35,.86,schwarz,6)
 detail('cyl',X+2.92,57.342,Z-.3,.46,.051,.46,stahl,6)
 box(X+1.14,59.47,Z,1.98,.127,1.96,rot,6)
 box(X+1.14,59.6,Z,.37,.156,.89,gelb,12)
 schild('BERGUNG',286.87,60.48,z,3.82,.5,-R,creme,gruen)
 schild('ZUM PASS  →',300.834,60.47,z,3.81,.49,-R,creme,blau)
 for(const x of [290,294,298]){
  box(x,60.83,z,.237,.28,8.75,schwarz,6)
  box(x,60.62,z,.121,.113,2.32,creme,12)
 }
 for(let i=0;i<3;i++){
  const x=303.38+i*1.74
  bau('Sperrbock',x,60,b.z-2.21,1.63,1.14,1.53,beton,'concrete',17)
  box(x,60.92,b.z-1.432,1.44,.23,.04,gelb,11)
 }
}

function galerie(m){
 const {bau,box,schild,detail}=werkzeug(m)
 // Laufkatze über der Bucht, gelbe Begrenzungen an den offenen Podesten.
 for(const [x,w,y] of [[79,2,18],[89.5,3,14]])for(const s of [-1,1]){
  const z=51+s*1.2
  for(const h of [.46,1.01])bau('Bühnenholm',x,y+h,z,w,.083,.09,gelb)
  for(const X of [x-w*.4,x+w*.4])bau('Bühnenständer',X,y,z,.113,1.03,.118,blech)
  box(x,y-.358,z,w,.44,.19,stahl,6)
  if(x>80)bau('Auflager',x,10,z,.26,3.63,.34,blech)
 }
 for(const z of [49.8,52.2]){
  // Kein Zugang unter die untersten offenen Treppentritte.
  for(let j=0;j<10;j++){
   const h=4-(j+.5)*.4-.26
   if(h>.1)bau('Wange Lastentreppe',91+(j+.5)*.8,10,z,.8,h,.105,blech)
  }
 }
 bau('Stegträger',78,21.04,51,.23,.6,3.6,blech)
 schild('PRÜFHALLE   /   NORD',77.868,21.32,51,3.1,.4,-R,creme,gruen)
 box(89.53,13.16,72,.115,.61,3.03,gruen,6)
 for(const z of [70.9,73.1])box(89.53,14.52,z,.056,2.29,.056,stahl,6)
 schild('AUSFAHRT',89.603,13.16,72,2.69,.48,R,creme,gruen)
 // Die beiden Schienen und Leuchten stammen aus dem Bestand der Halle.
 box(103.5,20.64,50.59,.48,.49,6.36,gelb,6)
 box(103.5,20.04,50.5,.88,.69,1.17,rot,6)
 for(const x of [103.32,103.68])box(x,18.43,50.5,.051,2.93,.051,schwarz,6)
 detail('halo',103.51,16.91,50.5,.54,.65,.7,gelb,6)
 // Rollenprüfstand im seitlichen Hallenschiff. Das Tor zum Fahrzeug
 // ist auf jeder Route dasselbe. Keine zweite Missionsauslösung.
 for(const x of [101,103]){
  box(x,10.016,60,.65,.032,7.62,schwarz,7)
  for(const z of [58,61.4])for(let i=0;i<6;i++)detail('cyl',x,9.972,z+i*.182,.165,.669,.165,stahl,6,0,0,R)
  box(x+(x<102?-.88:.88),10.024,60,.116,.048,9.54,gelb,6)
 }
 bau('Messpult',105.21,10,61.7,1.34,1.34,2.27,blech)
 box(105.21,11.41,61.7,1.41,.158,2.35,stahl,6)
 for(const z of [61.19,62.21]){
  box(105.36,11.93,z,.17,.74,.9,schwarz,6)
  box(105.267,11.94,z,.047,.64,.793,0x427269,12)
 }
 for(const [x,y,z] of [[62.2,18,49.58],[58.2,18,49.58],[43.62,26,28.57],[104.4,10,48.13]]){
  bau('Prüfmittel',x,y,z,1.32,1.08,.79,gruen)
  box(x,y+1.11,z,1.39,.11,.85,stahl,6)
  for(let j=0;j<4;j++){
   box(x,y+.22+j*.21,z+.403,1.236,.183,.037,blech,6)
   box(x,y+.22+j*.21,z+.429,.65,.052,.051,stahl,6)
  }
 }
}
