import {altstadt} from './swiss-luzern-stadt.js'
import {fundablagen} from './swiss-luzern-funde.js'

const pi=Math.PI,holz=0x825235,eiche=0x543929,lehm=0x885740,blech=0x314b4b,
 licht=0xffd083,sand=0xa8977c,elfenbein=0xead8af,wasser=-.58
const mix=(a,b,t)=>a+(b-a)*t
// Ein lokaler Rahmen pro Feld. Quer zu den Bohlen werden Dach und Längsträger
// am halben Winkel des Knicks geschnitten, bis über das äussere Pfettenpaar.
function rahmen(a,b){
 const dx=b.x-a.x,dz=b.z-a.z,L=Math.hypot(dx,dz),A=Math.atan2(dx,dz)
 const ort=(u,v,h)=>[a.x+(u*dz+v*dx)/L,a.y+h,a.z+(v*dz-u*dx)/L]
 return {L,A,ort}
}
function fachwerk(k,br){
 const {box:B,wire:W,cyl:C}=k,{breite:w,teile}=br
 const dach=br.typ==='Kapellbrücke',stein=br.typ==='Reussbrücke'
 const felder=teile.map(({a,b})=>rahmen(a,b))
 for(const [i,{L,A,ort}] of felder.entries()){
  const {anlauf,auslauf}=teile[i]
  const balken=(u,h,dicke,hoch,f,m=19,r=0)=>{
   const von=anlauf*u,bis=L+auslauf*u
   B(...ort(u,(bis+von)/2,h),dicke,hoch,bis-von+.035+dicke*Math.max(Math.abs(anlauf),Math.abs(auslauf)),f,m,0,A,r)
  }
  const strebe=(a,b,d,c=eiche)=>W(...ort(...a),...ort(...b),d,c,'box',19)
  const n=Math.ceil(L/(stein?9:3.85)),s=w/2-.16
  if(stein){
   balken(0,-.22,w,.54,0x958675,22)
   for(const u of [-1,1]){
    balken(u*(s-.06),.31,.39,.68,sand,17)
    balken(u*(s-.06),.66,.48,.105,0xd3c6ab,17)
    for(let j=0;j<n;j++)for(let l=0;l<15;l++){
     const a=(l+.5)*pi/15,r=L/n/2
     const v=j*2*r+r+Math.cos(a)*r,h=-4.41+3.59*Math.sin(a)
     const ds=r*Math.sin(a),dh=3.59*Math.cos(a)
     B(...ort(u*s,v,h),.71,.72,Math.hypot(ds,dh)*pi/15+.075,
      l%2?sand:0xbdab8a,17,Math.atan2(dh,ds),A)
     // Zwickel zwischen Bogen und Fahrbahn. Unter dem mittleren
     // Schlussstein bleiben gut zweieinhalb Meter für den Bogengang.
     if(h<-.91)B(...ort(u*(s-.062),v,(h-.41)/2),.534,-.41-h,ds*pi/15+.056,sand,17,0,A)
    }
   }
  }else if(dach){
   // Gehrung in schmalen Streifen, inklusive Unterseite. Die Deckfugen
   // liegen auf dem Holz und reichen nicht als Stolperkanten in den Gang.
   for(let j=-13;j<=13;j++)balken(j*w/27,-.088,w/27+.003,.19,j%3?0x976945:0x89603e)
   for(let j=.32;j<L;j+=.48)B(...ort(0,j,.008),w-.13,.005,.014,0x48352b,0,0,A)
   for(const t of [-1,1]){
    balken(t*s,-.31,.42,.51,eiche)
    balken(t*s,.46,.14,.79,holz)
    balken(t*s,1,.24,.14,0xb98451)
    balken(t*s,3.45,.27,.35,eiche)
    for(let j=0;j<14;j++){
     const u=(j+.5)*.24
     balken(t*u,5.17-u*.514,.276,.168,j%3?0x713e30:0x824633,6,-t*.475)
    }
   }
   balken(0,5.21,.35,.246,lehm,6)
  }else{
   balken(0,-.157,w,.335,0x796f60,5)
   for(const t of [-1,1]){
    balken(t*s,-.29,.27,.64,blech,6)
    balken(t*s,1.04,.135,.115,0xb98b4c,6)
   }
  }
  for(let j=0;j<=n;j++){
   const v=L*j/n
   if(j===n&&i+1<felder.length)continue
   if(stein){
    B(...ort(0,v,-2.53),w+.32,4.43,1.11,0x806c54,17,0,A)
    continue
   }
   for(const t of [-1,1]){
    const u=t*s
    if(j%2===0){
     C(...ort(u*.85,v,-2.67),.43,5.04,.43,eiche,19)
     strebe([u*.85,v,-2.48],[0,v,-.48],.235)
    }
    if(!dach){
     if(j<n){
      strebe([u,v,.13],[u,v+L/n,1.01],.075,blech)
      strebe([u,v,1.01],[u,v+L/n,.13],.075,blech)
     }
     continue
    }
    B(...ort(u,v,1.76),.297,3.61,.29,holz,19,0,A)
    strebe([u,v,3.31],[0,v,5.07],.19)
    strebe([u,v,2.04],[u*.54,v,3.25],.149)
    if(j<n)strebe([u,v,2.25],[u,v+1.08,3.31],.14)
   }
   B(...ort(0,v,-.453),w+.34,.29,.36,eiche,19,0,A)
   if(!dach)continue
   B(...ort(0,v,3.23),w,.238,.253,holz,19,0,A)
   if(j%3===0){
    // Kleine beidseitige Giebelfelder. Abwechselnd Sonne am Pilatus und
    // ein Segel über drei Wasserlinien, direkt aus gefärbten Holzleisten.
    for(let l=0;l<10;l++)B(...ort(0,v,3.445+l*.127),3.66-l*.354,.13,.09,0x355458,0,0,A)
    for(const t of [-1,1]){
     const z=v+t*.058
     if((j/3+i)%2){
      for(let l=0;l<6;l++)B(...ort(-l*.041,z,3.63+l*.112),.61-l*.093,.114,.033,elfenbein,0,0,A)
      B(...ort(0,z,3.499),1.19,.111,.039,0xc17b41,0,0,A)
     }else{
      C(...ort(.31,z,3.977),.338,.048,.338,licht,12,pi/2,A)
      for(const u of [-.4,.32])B(...ort(u,z+t*.027,3.714),.97,.163,.049,sand,0,0,A,-Math.sign(u)*.55)
     }
    }
    C(...ort(0,v,2.968),.33,.32,.33,licht,12)
    B(...ort(0,v,2.78),.4,.072,.4,blech,6,0,A)
    k.flat(...ort(0,v,.021),3.6,4.46,0xffcc80,13,A)
   }
  }
 }
}

function turm(k){
 const {box:B,wire:W}=k,x=-179,z=-6
 // Acht ebene Flächen und ein verjüngtes, ebenfalls achteckiges Zeltdach.
 for(let j=0;j<8;j++){
  const a=j*pi/4,ort=(r,h,u=0)=>[x+r*Math.sin(a)+u*Math.cos(a),h,z+r*Math.cos(a)-u*Math.sin(a)]
  for(const [r,y,h,c] of [[5.7,1,4.7,0x907961],[5.42,9.7,13.2,0xad9374],[5.51,16.4,.44,sand],[5.48,17.84,2.47,0xba9d76],[5.78,19.24,.48,eiche]]){
   B(...ort(r/2,y),r*.831,h,r+.023,c,17,0,a)
  }
  B(...ort(5.46,11.52),.38,1.74,.075,0x3d3230,0,0,a)
  for(const u of [-1,0,1])B(...ort(5.502,17.88,u),.563,1.38,.122,j%3||u?0x342c2b:licht,12,0,a)
  for(let l=0;l<15;l++){
   const r=6.47-(l+.5)*.409
   B(...ort(r,19.48+(l+.5)*.61),r*.829+.19,.172,.812,l%3?0x70392e:0x87493b,6,.98,a)
  }
  W(...ort(6.57,19.46,2.7),x,29.02,z,.146,0x623831,'box')
 }
 k.cyl(x,29.8,z,.111,2.62,.111,blech)
 k.ell(x,30.94,z,.57,.57,.57,0xd0a15c)
}
function kirche(k){
 const {box:B,cyl:C,ell:E}=k
 B(-166,1.49,32,36,5,34,sand,17)
 B(-166,11.3,34,25,14.6,31,elfenbein,17)
 for(const t of [-1,1]){
  const x=-166+t*9.35
  B(x,14.46,20,6.58,20.86,6.4,0xe2d6bc,17)
  for(const y of [11,18.6,24.89])B(x,y,20,7.19,.491,6.98,sand,17)
  for(const u of [-1,1]){
   B(x+u*1.16,21.93,16.73,1.08,2.86,.27,0x383333)
   E(x+u*1.16,23.246,16.73,1.09,1.18,.28,0x383333)
  }
  E(x,27.366,20,7.69,5.766,7.69,0x316363,6)
  k.shaft(x,30.667,20,5.84,4.85,5.84,0x355d5b,6)
  C(x,33.09,20,.151,3.44,.151,sand)
  B(x,33.71,20,1.456,.14,.14,sand)
  B(-166+t*4.94,19.53,19,12.016,.58,3.11,lehm,6,0,0,-t*.486)
 }
 for(const x of [-169,-166,-163])B(x,13.62,18.43,1.426,5.4,.28,0x4e5351,6)
}
function wehr(k){
 const {box:B,wire:W}=k
 for(const t of [-1,1]){
  B(72,1.47,-14+t*16.45,51,5.1,10.27,sand,17)
  B(70+t*2.86,4.39,-14,.312,1.28,26,eiche,19)
  B(70+t*2.86,7.52,-14,.414,.47,26,holz,19)
  B(70+t*1.72,8.486,-14,4.311,.32,27,0x613329,6,0,0,-t*.503)
  for(let j=0;j<=6;j++){
   const z=-26+4*j
   B(70+t*2.82,3.49,z,.413,8.64,.415,eiche,19)
   if(j<6)W(70+t*2.82,5.19,z,70+t*2.82,7.757,z+4,.26,holz,'box')
  }
 }
 B(70,3.79,-14,6.172,.5,26,holz,19)
 B(70,9.478,-14,10.15,.445,5.328,0x64362b,6)
 k.shaft(70,11.51,-14,7,4.876,7,lehm,6)
 for(let j=0;j<49;j++){
  const z=-26+j*.47
  B(55,.122,z,.27,1.87,.252,holz,19,.055,0,-.26)
  B(55.77,-.23,z,1.31,.135,.489,0xacc9bb,0,0,0,-.52)
 }
 B(55,.896,-14.72,.514,.207,23.63,eiche)
}
function wasserbild(k,bewegt){
 // Die Reflexe sind schmale Striche im Druckraster. Nur drei Bewegungsgruppen
 // für ruhiges Hafenwasser, Strömung am Pfahl und den Überfall am Nadelwehr.
 const gruppen=[]
 for(const [i,tempo] of [.17,.54,1.27].entries()){
  const g=k.begin()
  const linie=(x,z,b,c)=>k.flat(x,wasser+.045+k.random()*.033,z,b,.034+k.random()*.112,c,0,.085*(k.random()-.5))
  if(!i){
   for(const [x,z,f] of [[-226,-128,licht],[-230,-116,licht],[-213,-102,licht],[54,72,licht],[59,68,0x89a2a2],[-177,-84,licht]])
    for(let j=0;j<17;j++)linie(x+k.random()*.91,z+j*.323,.29+k.random()*1.6,j%3?f:0x899890)
  }else if(i===1){
   for(let j=0;j<117;j++)linie(-201+k.random()*245,-15+k.random()*13,.43+k.random()*3.47,j%4?0x527984:0x85a2a2)
   for(const x of [-177,-137,-76,7])for(let j=0;j<14;j++){
    const band=.32+j*.088
    for(const s of [-1,1])linie(x+j*.39,-10+s*band+Math.sin(j)*.26,.39+.29*Math.cos(.47*j),j%4?0x6c9999:0xb5cbc1)
   }
  }else for(let j=0;j<89;j++)linie(55.68+k.random()*6,-25+k.random()*20,.58+k.random()*1.63,0xc6d8cb)
  k.end()
  gruppen.push({g,tempo})
 }
 bewegt.push((s,o)=>{
  for(const [i,{g,tempo}] of gruppen.entries()){
   g.visible=!o.low||i!==0
   const zeit=o.motion?0:s.t
   g.position.x=i?((zeit*tempo)%2):.15*Math.sin(zeit*1.73)
   g.position.z=.085*Math.cos(zeit*(i+1))
  }
 })
}


function kaibau(k,m){
 const {box:B,cyl:C,wire:W}=k
 // Ein eigener Sockel unter jedem neuen Pflasterfeld. Die Höhen werden
 // direkt am Belag abgenommen, der Tiefkai bleibt vom Oberbau getrennt.
 for(const q of m.trottoirs){
  const h=q.y+.59
  B(q.x,h/2-.83,q.z,q.w,h,q.d,q.y?0x817361:0x65594b,17)
 }
 for(const [x,z,w,d] of [[-166,17.47,37,7.5],[-114,23,70,7],[-24,-157,61,38]]){
  B(x,1.61,z,w,4.49,d,0x897760,17)
 }
 // Durchgehende Wangen unter den generisch gezeichneten Tritten.
 for(const {a,b,w} of m.luzern.treppen){
  const {L,A,ort}=rahmen(a,b),n=Math.ceil(Math.abs(a.y-b.y)/.165)
  for(let j=0;j<n;j++){
   const v=(j+.5)*L/n,h=mix(a.y,b.y,v/L)
   // Die Sockel stossen seitlich bündig zusammen. Die Stirn liegt 9 mm
   // hinter der Setzstufe, damit auch von vorn keine Flächen flimmern.
   const sockel=v+Math.sign(b.y-a.y)*.009
   B(...ort(0,sockel,h/2-a.y-.48),w-.073,h+.67,L/n,0x897868,17,0,A)
   B(...ort(0,v,h-a.y+.006),w-.04,.018,L/n-.037,j%5?0xaa9e89:0xb3a690,17,0,A)
  }
 }
 for(const {x,z,X,Z,y,L,art} of m.luzern.gitter){
  if(art!=='kai'&&art!=='steg')continue
  const n=Math.ceil(L/2.46),steg=art==='steg'
  for(const h of [.42,1.015])W(x,y+h,z,X,y+h,Z,steg?.044:.08,steg?0xb39669:blech)
  if(!steg)W(x,y+.08,z,X,y+.08,Z,.157,sand,'box',17)
  for(let i=0;i<=n;i++){
   const u=i/n,px=mix(x,X,u),pz=mix(z,Z,u)
   C(px,y+.494,pz,steg?.16:.086,1.087,steg?.16:.086,steg?holz:blech)
   if(!(i%4))C(px,y+1.078,pz,.142,.097,.142,0xbf9559)
  }
 }
 // Die flachen Gewölbe stehen hinter der unteren Lände. Die Vorderkante
 // bleibt offen für Blicke in den Wasserarm zwischen Halle und Abschlepphof.
 for(let i=0;i<5;i++){
  const z=-113+i*12
  B(31.7,1.64,z,2.37,4.62,.87,sand,17)
  B(31.26,3.656,z+6,7.6,.562,12.16,0x7e7162,17)
  for(let j=0;j<16;j++){
   const a=pi*(j+.5)/16
   B(32.33,.67+2.55*Math.sin(a),z+6+5.86*Math.cos(a),1.29,.618,1.203,sand,17,Math.atan2(2.55*Math.cos(a),5.86*Math.sin(a)))
  }
 }
 for(let i=0;i<6;i++){
  const z=-125.4+i*5.82
  if(Math.abs(z+109)<3)continue
  B(-204.19,1.689,z,1.31,4.526,1.44,0x968269,17)
  if(i%2===0){
   C(-204.26,6.133,z,.137,4.44,.137,blech)
   C(-204.26,8.428,z,.518,.646,.518,licht,12)
   k.shaft(-204.26,8.941,z,.861,.389,.861,blech)
  }
 }
 // Vom Boot aus sind die beleuchteten Entlastungsbögen an der Kaimauer sichtbar.
 for(let j=0;j<7;j++){
  const z=-89+j*7.2
  B(-202.08,1.318,z,.232,3.196,5.346,0x4d4a42,17)
  B(-202.24,1.402,z,.169,2.341,4.426,0x2e3d40,6)
  for(let l=0;l<11;l++){
   const a=pi*(l+.5)/11
   B(-202.25,1.19+2.206*Math.sin(a),z+2.531*Math.cos(a),.451,.524,.774,sand,17,a)
  }
  for(const t of [-1,1])B(-202.24,.312,z+t*2.55,.48,1.758,.58,sand,17)
  if(j%2===0){
   C(-202.478,2.126,z,.345,.565,.345,licht,12)
   C(-202.478,2.503,z,.559,.114,.559,blech)
   k.flat(-204.54,wasser+.039,z,4.11,1.52,licht,13)
  }
 }
 // Sockel am Schiffskai, unterhalb der freien Rangierfläche. Im
 // mittleren Joch beginnt die echte Stiege zur Schiffslände.
 for(let j=0;j<6;j++){
  const x=-1.36+j*6.4
  B(x,1.652,33.21,.94,4.52,1.13,0x85725c,17)
  for(let i=0;i<11;i++){
   const a=(i+.5)*pi/11
   B(x+3.2+3.12*Math.cos(a),.271+2.94*Math.sin(a),33.28,.93,.631,.56,
    i%2?sand:0xbaa486,17,0,0,a-pi/2)
  }
  B(x+3.2,3.693,33.12,6.47,.34,.58,0xc5b395,17)
 }
 // Torbogen im Profil der ehemaligen Stadtbefestigung, 9.7 m lichte Breite.
 for(const t of [-1,1]){
  const z=27+t*5.72
  B(-.5,7,z,2.3,6,1.72,sand,17)
  for(const h of [4.66,8.62,9.98])B(-.5,h,z,2.64,.292,1.988,elfenbein,17)
  B(-.5,8.28,z-t*.931,.51,.798,.214,licht,12)
 }
 for(let i=0;i<19;i++){
  const a=pi*(i+.5)/19
  B(-.5,8.552+3.19*Math.sin(a),27+5.35*Math.cos(a),2.49,1.069,.977,i%2?sand:0xb7a383,17,Math.atan2(3.19*Math.cos(a),5.35*Math.sin(a)))
 }
 for(let i=0;i<4;i++){
  B(1+i*4.64,4.024,23.5,2.42,.016,.127,0xebcf85)
  B(1+i*4.64,4.024,30.5,2.42,.016,.127,0xebcf85)
 }
 for(const [x,z] of [[-220,-112],[-221,-106],[36,65],[44,88],[59,132],[95,132]]){
  C(x,.28,z,.41,.59,.41,blech)
  C(x,.59,z,.566,.139,.566,0xa78861)
 }
}

export function reussufer(k,m,bewegt,stadt){
 for(const br of m.luzern.bruecken)fachwerk(k,br)
 kaibau(k,m)
 turm(k)
 kirche(k)
 wehr(k)
 wasserbild(k,bewegt)
 altstadt(k,m,bewegt)
 fundablagen(k,m)
 // Staffelung der Fernkulisse an den beiden Ausgängen der Stadt.
 for(let i=0;i<13;i++)stadt(k,-219+i*12.86,-1,-209,12.79,15+i%3*3,15.3,[0xc99661,0xb08766,0x9d7657,0x95785d][i%4],[2],true)
 for(let i=0;i<7;i++)stadt(k,131+i*13.7,-1,26,13.24,13+i%2*4,15,0xb99c74,[0,2],true)
}
