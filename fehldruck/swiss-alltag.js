import {nadelbaum} from './swiss-varianten.js'

// Ortsdetails abseits der befahrenen Achsen. Die Stoffe stehen getrennt
// von den festen Körpern, weil sie nur die Sicht unterbrechen.
const velowand=31.38
// Die Bohlen liegen auf dem äusseren Rand der verbreiterten Schotterfläche.
// Die kurzen Seiten enden jeweils an der schräg verlaufenden Fahrbahn.
const forstrand=[
 ['Holzbrüstung West',4511.7,4.41,88.22,.4,.82,10.96,'wood'],
 ['Holzbrüstung Ost',4531.8,4.41,91.11,.4,.82,5.18,'wood'],
 ['Holzbrüstung Süd',4521.75,4.41,93.7,20.5,.82,.4,'wood']
]
export function altAlltag(b,n){
 if(n===3)return b.type==='laterne'&&b.x===2848.5&&b.z===75.1||forstrand.some(([id])=>id===b.id)
 // Beide Teile sind gemeinsam in den alten Vorplatz gerückt.
 if(n===5&&(b.id==='Velohof'||b.id==='Veloständer'))return 'Velohof'
 return false
}
export function zielAlltag(q,x,z,n){
 // Auf dem Hof bleiben, nicht durch die Mauer ans Ufer wechseln.
 return n!==5||z<velowand
}
const deckung={
 1:[['Fahrplankasten',9.54,5.16,165.43,1.59,2.14,.26],
    ['Frühausgabe',10.08,4.44,165.99,.83,.88,.71,'paper']],
 2:[['Treppenwagen',132,.69,124,6.05,1.02,2.38],
    ...Array.from({length:5},(_,i)=>['Treppenwange '+i,130.05+i*.92,1.35+i*.19,124,.92,.3+i*.38,2.18])],
 3:[['Polter 38',4528,4.88,88,2.16,1.76,5.68,'wood'],...forstrand],
 4:[['Wäschewagen',-5,4.47,42.2,2.42,.94,.82]],
 5:[['Velohof',-53,5.03,velowand,7.4,2.06,.18,'concrete'],
    ['Veloständer',-53,4.53,velowand+.94,4.28,1.06,1.64]],
 6:[['Schiffsmotor',2925,.87,3.78,3.36,1.74,1.72]],
 7:[['Werkbank',226.52,48.51,55.36,3.35,1.02,1.11],
    ['Werkzeugwand',228.11,49.12,55.36,.17,2.24,1.11]]
}
export function alltagBau(m,solid){
 for(const [id,x,y,z,w,h,d,mat='metal'] of deckung[m.n]||[]){
  solid('sbau',x,y,z,w,h,d,mat,{id,bau:true,modell:true,alltag:true})
 }
 if(m.n===3){
  const q={name:'Forstbucht',x:4521.75,z:85.95,y:4,w:20.5,d:15.9,phase:6,
   mat:'concrete',ortsbelag:true,stil:23,farbe:0x948471}
  m.podeste.push(q)
  m.decks.push([q.x-q.w/2,q.x+q.w/2,q.z-q.d/2,q.z+q.d/2,q.y])
 }
 if(m.n===4)m.sichtstoff=[{x:-5,y:5.48,z:42.2,w:2.36,h:1.14,d:.052}]
 if(m.n===6)m.sichtstoff=[{x:2930.4,y:1.42,z:4.2,w:.056,h:2.46,d:3.8}]
}

const P=Math.PI,R=P/2,papier=0xe9e4d3,stahl=0x889499,dunkel=0x2b363b,gummi=0x202326,
 gelb=0xe7ad38,rot=0x953c32,blau=0x1c5874
function tramhalt(k){
 const [kasten,bund]=deckung[1]
 k.box(...kasten.slice(1,7),dunkel,6)
 for(const s of [-1,1]){
  const z=kasten[3]+s*.14,a=s>0?0:P
  k.box(9.54,5.29,z,1.47,1.73,.024,papier)
  k.sign('4    ESCHER-WYSS-PLATZ',9.54,5.99,z+s*.015,1.4,.26,a,papier,blau)
  k.sign('05   07   17   27   37   47   57',9.54,5.72,z+s*.015,1.32,.11,a,blau,papier)
  for(let j=0;j<9;j++){
   const y=5.55-j*.106
   k.box(9.54,y,z+s*.018,1.29,.016,.01,stahl)
   for(let i=0;i<4;i++)k.box(9.06+i*.32,y-.045,z+s*.018,.21,.026,.01,i?dunkel:blau)
  }
  k.box(9.54,4.52,z+s*.017,1.32,.04,.02,blau)
 }
 const [,x,,z,w,,d]=bund
 for(let i=0;i<5;i++){
  const u=x+.012*Math.sin(1.3*i)
  k.box(u,4.09+i*.174,z,w,.17,d,i%2?papier:0xd2c8ae)
  for(let j=0;j<3;j++)k.box(u,4.04+i*.174+j*.045,z,w+.004,.006,d+.005,0x9a9482)
 }
 for(const u of [x-.29,x+.29])k.box(u,4.44,z,.032,.9,d+.02,0x865c3a,19)
 k.sign('FRÜHAUSGABE',x,4.803,z+.361,.51,.09,0,rot,papier)
 k.sign('ZÜRICH',x,4.895,z,.52,.17,0,dunkel,papier,0,-R)
}
function treppenwagen(k){
 const [rahmen,...stufen]=deckung[2]
 k.box(...rahmen.slice(1,7),0xd8d6c4,6)
 k.box(132,.4,124,6.07,.18,2.42,blau,6)
 // Für den Transport ist der unterste Treppenlauf hochgeklappt.
 for(let j=0;j<6;j++)k.box(129.039,.339+j*.183,124,.198,.073,1.87,stahl,6)
 for(const s of [-1,1])k.box(128.972,.792,124+s*.934,.128,1.11,.073,gelb)
 for(const [,x,y,z,w,h,d] of stufen){
  for(const s of [-1,1]){
   const hoch=h-(s<0?.19:0),u=x+s*w/4
   k.box(u,1.2+hoch/2,z,w/2,hoch,d,papier,6)
   k.box(u,1.18+hoch,z,w/2,.04,d-.14,stahl,6)
   k.box(u-.202,1.205+hoch,z,.056,.011,d-.12,gelb)
  }
 }
 k.box(134.62,2.11,124,.86,1.82,2.18,papier,6)
 for(const s of [-1,1]){
  const z=124+s*1.04
  k.wire(129.25,2.18,z,134.08,4.09,z,.085,gelb)
  k.wire(134.08,4.09,z,135,4.09,z,.085,gelb)
  for(let j=0;j<4;j++)k.box(129.36+1.54*j,1.68+j*.602,z,.068,1.12,.068,stahl,6)
  k.box(134.96,3.55,z,.068,1.09,.068,stahl)
  k.sign('ZRH   •   18',132,.817,124+1.199*s,1.32,.42,s>0?0:P,blau,papier)
  for(const x of [129.82,134.29]){
   k.cyl(x,.409,124+1.128*s,.82,.21,.82,gummi,0,R)
   k.cyl(x,.409,124+1.249*s,.44,.07,.44,stahl,6,R)
   const u=x+(x>132?.45:-.45)
   k.box(u,.083,124+1.16*s,.35,.164,.315,gelb)
   k.box(u,.139,124+1.16*s,.28,.069,.305,gummi,0,0,0,x>132?-.48:.48)
  }
  for(let j=0;j<9;j++)if(j!==3)k.flat(128.65+j*.84,.018,124+s*1.65,.64-(j%3)*.1,.112,0xc5a458)
 }
 // Stromkabel, in zwei Schleifen um den Stecker zurückgelegt.
 for(let j=0;j<2;j++)k.halo(136.3+j*.11,.05+j*.045,124,1.61,1.28,.39,gummi,0,R)
 k.wire(135.02,.79,124,135.72,.053,123.84,.063,gummi)
 k.wire(136.74,.069,124.47,137.66,.061,124.71,.068,gummi)
 k.cyl(137.68,.079,124.71,.153,.28,.153,gelb,0,0,0,R)
}
// Gleiche Anschlusspunkte auf beiden Seiten der Kurve vermeiden Lücken im Abrieb.
function abrieb(k,y,punkte,farbe){
 for(const s of [-.89,.89]){
  let x,z
  for(const [i,p] of punkte.entries()){
   const a=punkte[i-1]||p,b=punkte[i+1]||p,winkel=Math.atan2(b[1]-a[1],b[0]-a[0])
   const u=p[0]-s*Math.sin(winkel),v=p[1]+s*Math.cos(winkel)
   if(i)k.flat((x+u)/2,y,(z+v)/2,Math.hypot(u-x,v-z)+.052,.197,farbe,0,-Math.atan2(v-z,u-x))
   x=u;z=v
  }
 }
}
// Der Damm schliesst die offene Fläche zwischen Verladeplatz und
// Forstzufahrt. Die Grasnarbe beginnt unter der Fahrbahndecke und
// läuft bis unter den Talboden aus, auch am schrägen Seitenast.
function forstdamm(k){
 const ast=-Math.atan2(41,24)
 function damm(x,z,breite,tiefe,winkel,auslauf,farbe){
  k.box(x,1.64,z,breite,4.44,tiefe,farbe,23,0,winkel)
  const a=Math.atan2(4.5,auslauf),r=tiefe/2+auslauf/2-Math.sin(a)-.12
  k.box(x+r*Math.sin(winkel),3.86-2.25-Math.cos(a),z+r*Math.cos(winkel),
   breite,2,Math.hypot(auslauf,4.5),farbe,23,a,winkel)
 }
 damm(4523,83,68,22,0,15.5,0x50633d)
 damm(4562,102.5,54,13.8,ast,18.8,0x455d3b)
 for(const [x,z,g] of [[4506,87,.92],[4510,96,1.38],[4517,100,.75],
   [4524,103,1.23],[4532,96,.86],[4537,94,1.16],[4543,99,.84],[4549,105,1.42]]){
  const y=3.66-Math.max(0,z-94)*4.5/15.5
  nadelbaum(k,x,y,z,g)
  k.ell(x-.51,y+.27,z-.54,2.4*g,1.34*g,2.15*g,0x47633c,23)
  k.ell(x+.62,y+.29,z-.23,1.94*g,.97*g,1.66*g,0x727260,17)
 }
}
function holzbruestung(k){
 for(const [,x,y,z,w,h,d] of forstrand){
  const quer=w>d,l=Math.max(w,d),n=Math.ceil(l/2.6)
  // Zwei Schwellen übereinander, an den Stössen verzinkte Klammern.
  for(const s of [-1,1])k.box(x,y+s*h/4,z,w,h/2-.008,d,s>0?0x936739:0x6c482b,19)
  for(let j=0;j<=n;j++){
   const u=(j/n-.5)*(l-.32),px=x+(quer?u:0),pz=z+(quer?0:u)
   k.box(px,y,pz,quer?.125:w+.024,h+.032,quer?d+.024:.125,stahl,6)
   k.cyl(px,y+h/2+.024,pz,.077,.047,.077,dunkel,6)
   if(!quer&&!j)k.box(px,y+.153,pz-.074,.29,.083,.019,gelb,12)
  }
 }
 k.sign('HOLZLAGER   /   38',4521.75,4.615,93.475,1.83,.247,P,papier,0x295346)
}
function forstbucht(k){
 forstdamm(k)
 holzbruestung(k)
 abrieb(k,4.025,[[4511,78],[4515,80],[4518,83],[4520,86],[4522,87.6],[4525.4,88]],0x574f40)
 for(let j=0;j<32;j++)k.flat(4526.4+1.17*Math.cos(j*1.6),4.013,88+3.34*Math.sin(j*2.61),.14+j%4*.075,.065,j%3?0xa47b47:0x69482d,19,j)
 for(let j=0;j<2;j++)k.box(4528,4.077,86.35+j*3.3,2.15,.15,.26,0x69482d,19)
 for(let i=0;i<3;i++)for(let j=0;j<3;j++){
  const x=4527.32+i*.68,y=4.42+j*.535,d=5.58+.09*Math.cos(i*3+j)
  k.cyl(x,y,88,.69,d,.56,(i+j)%2?0x593f2b:0x755137,19,R)
  for(const s of [-1,1]){
   const z=88+s*d*.5
   k.cyl(x,y,z,.56,.026,.478,0xc49965,19,R)
   k.halo(x,y,z+s*.016,.31,.26,.053,0xa17645)
   if(j!==1&&i!==j)k.sign('38',x,y,z+s*.022,.25,.15,s>0?0:P,rot,null)
  }
 }
}

export function alltagBild(k,m,bewegt){
 switch(m.n){
  case 1:tramhalt(k);break
  case 2:treppenwagen(k);break
  case 3:forstbucht(k);break
  case 4:waesche(k,m,bewegt);break
  case 5:velohof(k,bewegt);break
  case 6:reparatur(k,m);break
  case 7:remise(k,bewegt);break
 }
}
function waesche(k,m,bewegt){
 const [,x,,z,w,,d]=deckung[4][0]
 const stoff=m.sichtstoff[0]
 k.box(x,4.567,z,w,.714,d,0x537c81,6)
 for(const s of [-1,1]){
  k.box(x,4.88,z+s*.41,w,.063,.05,papier)
  k.box(x+s*1.17,5.1,z,.06,1.94,.06,stahl,6)
  for(const j of [-1,1])k.cyl(x+s*1.07,4.129,z+j*.321,.258,.107,.258,gummi,0,R)
 }
 k.wire(x-1.2,6.04,z,x+1.2,6.04,z,.062,stahl)
 k.box(x,stoff.y,z,stoff.w,stoff.h,stoff.d,0xc7c3ab)
 // Nur der lose Saum weht. Die Blickprobe liegt auf der durchgehenden Rückseite.
 const saum=k.begin(x,5.22,z)
 for(let i=0;i<3;i++){
  const u=x+(i-1)*.79
  k.box(u,5.015,z+.019,.782,.41,.073,papier)
  k.box(u,4.91,z+.019,.786,.063,.08,i===1?blau:0x679491)
 }
 k.end()
 for(let i=0;i<3;i++){
  const u=x+(i-1)*.79
  k.box(u,5.62,z,.783,.89,.081,papier)
  for(const s of [-1,1])k.box(u+s*.26,6.054,z,.04,.17,.09,0xaa7943,19)
 }
 bewegt.push(s=>saum.rotation.x=.15+.109*Math.sin(s.t*3.78)+.048*Math.cos(s.t*5.2))
 for(let i=0;i<15;i++){
  const u=1.8+Math.sin(i*.35)*.35+(i%2?.103:-.103),v=35.1+i*.63
  k.ell(u,4.014,v,.115,.012,.158,0x687977)
  k.ell(u,4.014,v-.14,.091,.012,.081,0x687977)
 }
}
// Keine zweite Uhr für den Fahrplan. Nach dem Laden und bei einem Stau
// entscheiden dieselben Fahrzeugdaten wie im Konvoi über das Signal.
function ausfahrt(k,bewegt,id,x,y,z,weg){
 k.cyl(x,y+.061,z,.39,.122,.39,dunkel,6)
 k.cyl(x,y+.235,z,.29,.24,.29,0x674722)
 const bereit=k.begin(x,y,z)
 k.cyl(x,y+.23,z,.298,.187,.298,0xc88630,12)
 k.end()
 const warnung=k.begin(x,y,z)
 k.cyl(x,y+.233,z,.335,.25,.335,0xffce42,12)
 k.ell(x,y+.228,z,.84,.625,.84,0xffad2f,13)
 k.end()
 bereit.visible=warnung.visible=false
 bewegt.push(s=>{
  const v=s.sw.konvoi.find(q=>q.id===id)
  const ok=v&&v.hp>0&&!v.defekt&&!v.escaped
  bereit.visible=!!ok&&v.zustand==='bereit'
  warnung.visible=!!ok&&(v.zustand==='anfahren'||v.zustand==='unterwegs')&&v.strecke<weg&&
   (s.t-v.start)%.54<.34
 })
}
function velohof(k,bewegt){
 const [wand,staender]=deckung[5]
 k.box(...wand.slice(1,7),0x847f70,5)
 k.box(-53,6.016,velowand,7.43,.104,.254,0xb1ac99,17)
 k.box(-53,4.33,velowand,7.4,.63,.224,0x5b635b,5)
 k.sign('STADTPOLIZEI   /   VELOS',-50.91,5.39,velowand-.105,2.51,.323,P,papier,blau)
 k.sign('ABHOLUNG',-50.71,5.27,velowand+.1,1.66,.29,0,blau,papier)
 ausfahrt(k,bewegt,'swiss05/R3',-49.61,6.07,velowand,19)
 const [,x,,z,w]=staender
 // Der Ständer rückt mitsamt Wand und Abholschild vom Kai zurück.
 // Die eingelassene Rinne markiert die Grenze zum 1,80 m breiten Uferweg.
 k.flat(x,4.018,z+.758,w+.62,.135,0x494844,6)
 for(let i=-19;i<=19;i++)k.flat(x+i*.126,4.022,z+.758,.035,.129,stahl)
 for(const s of [-1,1])k.box(x,4.128,z+s*.53,w,.139,.151,stahl,6)
 for(let j=0;j<6;j++){
  const u=x-1.83+j*.735,c=[rot,blau,0x277064,dunkel,gelb,0x72576a][j]
  for(const s of [-1,1]){
   k.halo(u,4.322,z+s*.492,.629,.652,.346,gummi,0,0,R)
   k.halo(u,4.322,z+s*.492,.537,.534,.171,stahl,6,0,R)
   k.wire(u,4.322,z+s*.492,u,4.32,z-.038,.042,dunkel)
   k.wire(u,4.322,z+s*.492,u,4.785,z+.16,.048,c)
  }
  k.wire(u,4.32,z-.04,u,4.87,z+.18,.052,c)
  k.wire(u,4.322,z-.492,u,4.99,z-.37,.048,stahl)
  k.wire(u,4.32,z-.038,u,4.81,z-.401,.041,c)
  k.box(u,4.894,z+.18,.143,.064,.274,gummi)
  k.box(u,4.99,z-.37,.527,.047,.056,dunkel)
  k.box(u+.16,4.92,z-.343,.118,.136,.014,papier)
 }
 abrieb(k,4.02,[[-63,27],[-58,27],[-55,27.4],[-52,28.36],[-49,28.5],[-45,28],[-42,27]],0x746e62)
}
function reparatur(k,m){
 const [,x,,z,w,,d]=deckung[6][0],petrol=0x30665f,kupfer=0xbb8452
 k.box(x,.217,z,w,.434,d,dunkel,6)
 k.box(x,.93,z,w-.13,1,d-.14,petrol,6)
 for(const s of [-1,1]){
  const u=z+s*.447
  for(let j=0;j<5;j++){
   const v=x-1.216+j*.61
   k.box(v,1.525,u,.573,.395,.759,j===3&&s>0?dunkel:petrol,6)
   k.cyl(v,1.714,u,.381,.054,.381,j===3&&s>0?gummi:stahl,6)
   k.wire(v,1.47,u+.34*s,v,1.09,u+.394*s,.075,kupfer)
  }
  k.wire(x-1.5,1.09,z+.84*s,x+1.5,1.09,z+.84*s,.118,kupfer)
  k.box(x,.687,z+.792*s,1.38,.24,.06,dunkel)
  k.sign('SULZER   •   10',x,.687,z+.827*s,1.29,.199,s>0?0:P,papier,dunkel)
 }
 k.cyl(x-1.61,.99,z,1.06,.182,1.06,stahl,6,0,0,R)
 k.cyl(x-1.711,.99,z,.48,.115,.48,dunkel,6,0,0,R)
 k.box(x+.44,.053,z-1.276,1.42,.106,.77,stahl,6)
 k.box(x+.44,.108,z-1.276,1.351,.026,.702,0x27261f)
 // Bronzeschraube liegt flach auf dem Hallenboden.
 const a=x-2.77
 for(let i=0;i<3;i++){
  const b=P*2*i/3
  k.ell(a+.41*Math.sin(b),.069,z+.41*Math.cos(b),.47,.132,.79,0xa67e43,6,.06,b+.48)
 }
 k.cyl(a,.135,z,.366,.27,.366,kupfer,6)
 k.cyl(a,.273,z,.192,.026,.192,dunkel)
 const {x:u,y,z:v,w:breite,h,d:laenge}=m.sichtstoff[0]
 k.wire(u,2.764,v-2.22,u,2.764,v+2.94,.09,stahl)
 k.box(u,y,v,breite,h,laenge,0x773f2e)
 for(let i=0;i<12;i++){
  const p=v+(i-5.5)*laenge/12
  k.box(u,y,p,.104,h,.073,0x62352a)
  k.halo(u,2.697,p,.13,.21,.176,stahl,6,0,R)
 }
 k.box(u,.293,v,.12,.074,laenge,gelb)
}
function remise(k,bewegt){
 const [tisch,wand]=deckung[7]
 const [,x,,z,w,,d]=tisch
 k.box(x,48.48,z,w,.96,d,0x45565c,6)
 k.box(x,48.96,z,w,.119,d,0xac7b4b,19)
 k.box(...wand.slice(1,7),dunkel,6)
 for(let j=0;j<3;j++){
  k.box(x,48.243+j*.24,z+.56,3.09,.215,.03,blau,6)
  k.box(x,48.29+j*.24,z+.596,.82,.055,.057,stahl)
 }
 // Maulschlüssel nach Grösse und der letzte Schraubstock des Strassendiensts.
 for(let j=0;j<5;j++){
  const v=z-.375+j*.181
  k.box(228,49.67+j*.026,v,.04,.54-j*.055,.048,stahl,6)
  k.halo(228,49.94,v,.119,.12,.231,stahl,6,0,R)
  k.box(228,49.419+j*.054,v,.047,.083,.117,stahl,6)
 }
 k.box(225.13,49.183,z+.331,.387,.318,.354,rot,6)
 for(const s of [-1,1])k.box(225.13+s*.163,49.38,z+.331,.088,.157,.325,stahl,6)
 k.wire(225.13,49.19,z+.366,225.13,49.19,z+.733,.051,dunkel)
 k.sign('N2   •   URI',226.5,48.559,z-.563,1.21,.36,P,papier,blau)
 k.sign('AUSFAHRT',228.009,49.205,z,.994,.198,-R,dunkel,gelb)
 ausfahrt(k,bewegt,'swiss07/R2',228.11,50.24,z,12)
}
