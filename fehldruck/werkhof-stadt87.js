import {tunnel88} from './werkhof-stadt88.js'
// Alle Masse in Metern. Aussenachsen bei ±155/127, die beiden alten
// Ringstrassen, Tore, Fahrzeugspuren und die HQ-Sichtachsen bleiben frei.
const rot=0xb13d31,rost=0xa35b39,blau=0x325c78,gruen=0x337468,ocker=0xcc872a
const stahl=0x475664,dunkel=0x233642,hell=0x8b9392,holz=0x8e694c

export const haeuser87=[
 // Nord · Zwischen den Hallen quert die Bahnbrücke das gepanzerte Material.
 {name:'Lokschuppen',x:-94,z:-111,w:24,d:18,c:rot},
 {name:'Stellpult',x:-56,z:-121,w:16,d:9,c:ocker,n:2},
 {name:'Güterhalle',x:-56,z:-102,w:16,d:10,c:rot,n:2},
 {name:'Zollkontrolle',x:46,z:-113,w:22,d:16,c:gruen},
 {name:'Frachtpost',x:83,z:-113,w:26,d:16,c:blau},
 // West · Innenhof zwischen den Wohnzeilen, Ladenzeile, Hochgarage.
 {name:'Wohnhaus A',x:-137,z:-73,w:20,d:16,c:rost,n:3},
 {name:'Wohnhaus B',x:-137,z:-49,w:20,d:16,c:blau,n:3},
 {name:'Supermarkt',x:-137,z:1,w:24,d:16,c:gruen},
 {name:'Autowerkstatt',x:-137,z:49,w:26,d:24,c:rot},
 {name:'Reifenlager',x:-137,z:77,w:20,d:14,c:ocker},
 // Ost · Leitwarte und Generatoren über eine zweite Dachlinie verbunden.
 {name:'Kraftwerk',x:137,z:-72,w:26,d:20,c:gruen,n:2},
 {name:'Kühlhaus',x:137,z:-42,w:22,d:16,c:blau,n:2},
 {name:'Trafohaus',x:137,z:1,w:20,d:14,c:ocker},
 {name:'Maschinenhalle',x:138,z:50,w:21,d:16,c:rost},
 {name:'Montage',x:138,z:77,w:21,d:18,c:gruen},
 // Süd · Schiffsbrücke und Ladefläche an derselben Deckskante.
 {name:'Werft',x:-91,z:110,w:27,d:20,c:blau},
 {name:'Lotsenhaus',x:-125,z:110,w:18,d:14,c:rot},
 {name:'Kaibüro',x:54,z:114,w:18,d:14,c:gruen},
 {name:'Schiffsbrücke',x:16,z:114,w:16,d:12,c:blau,deck:4},
 // Zwei flache Häuser um den Innenhof an der Kanalwache. Die Gassen
 // verbinden den alten Ostring mit dem Kai unterhalb der Dachroute.
 {name:'Sattlerei',x:40,z:28,w:9,d:8,c:rost,leiter:-1},
 {name:'Färberei',x:56,z:28,w:9,d:8,c:blau,leiter:1}
]
export const krane87=[{x:83,z:120},{x:108,z:120}]
export const wagen87=[-73,-59,-45,-31]
export const bruecken87=[
 [-51.5,-48.5,-116.5,-107,8,'Bahn'],
 [-145,-142,-65,-57,12,'Wohnhof'],
 [129,132,-62,-50,8,'Kraftwerk'],
 [130,133,58,68,4,'Montage'],
 [-116,-104.5,105,108,4,'Werft'],
 [24,45,112.5,115.5,4,'Kai'],[44.5,51.5,26.5,29.5,4,'Gasse']
]
export const aufzug87=haeuser87.filter(q=>q.n&&q.x!==-56||q.name==='Werft').map(q=>({
 name:q.name,x:q.x-q.w/2-.9,z:q.z,oben:q.x-q.w/2+1.05,y:(q.n||1)*4,unten:0,lift:true
}))
export const leitern87=[
 {name:'Leuchtturm',x:140.24,z:113,oben:141.91,y:9,unten:0},
 {name:'Panzerzug',x:-23.1,z:-113.2,oben:-24.98,y:4,unten:0},
 ...haeuser87.filter(q=>q.leiter).map(({name,x,z,leiter:a})=>({name,x:x+5.4*a,z:z+1.99,oben:x+3.67*a,y:4,unten:0}))
]
export const schaechte87=[
 {name:'U-Bahn',x:-38,z:-112},{name:'Tiefgarage',x:-137,z:-49},
 {name:'Schutzbunker',x:137,z:1},{name:'Werftkanal',x:-19,z:105},
 {name:'Wartung',x:137,z:77}
]
// Innenseiten der Wände. Die Rechtecke berühren sich nur an den Kanten.
// Der alte Nord-, Süd-, Ost- und Westast wird jeweils am Kopf geöffnet.
export const tunnel87=[tunnel88,
 [-42,-38,-104,-67],[-60,-24,-118,-104], // U-Bahn
 [-138,-60,-113,-109],[-138,-134,-109,-59],
 [-150,-124,-59,-33],[-138,-134,-33,-17],[-134,-84,-21,-17], // Tiefgarage
 [80,110,-21,-17],[110,126,-28,-10],[126,145,-21,-17],[135,139,-17,-6],
 [126,148,-6,9],[135,139,9,97], // Bunker
 [-42,-38,66,103],[-42,0,103,107],[0,139,97,107] // Pumpstation
]
const offen=[[-42,-38,-67,-63],[-42,-38,62,66],[-84,-80,-21,-17],[76,80,-21,-17]]
export const unterstadt87=(x,z)=>tunnel87.some(([l,r,a,b])=>x>=l&&x<=r&&z>=a&&z<=b)
function unterbau87(teil,b){
 const nachbarn=tunnel87.concat(offen)
 for(const [l,r,a,v] of tunnel87){
  for(const y of [-3.44,-.26])teil('keller',(l+r)/2,(a+v)/2,r-l,v-a,.24,y).floor=true
  // Entlang aller gemeinsamen Kanten nur die nicht überdeckten Teile
  // schliessen. Dadurch haben Abzweige die volle Gangbreite.
  for(const [quer,k,u,w,i] of [[true,a,l,r,3],[true,v,l,r,2],[false,l,a,v,1],[false,r,a,v,0]]){
   let rest=[[u,w]]
   for(const q of nachbarn)if(q[i]===k){
    const lo=quer?q[0]:q[2],hi=quer?q[1]:q[3]
    rest=rest.flatMap(([p,t])=>[[p,Math.min(t,lo)],[Math.max(p,hi),t]].filter(([x,y])=>x<y))
   }
   for(const [p,t] of rest)teil('keller',quer?(p+t)/2:k,quer?k:(p+t)/2,quer?t-p:.16,quer?.16:t-p,3.2,-3.2)
  }
 }
 for(const d of [-1,1]){
  // Stützen am Bahnsteig und Sitzbänke. Freie Querung in der Mitte.
  for(const x of [-56,-48,-32,-27])b(x,-111+d*3.2,.4,.45,2.96,-3.2,ocker)
  b(-46,-111+d*5.86,9,.69,.52,-3.2,blau)
  for(const z of [-55,-40])for(const x of [-146,-129])b(x,z,2.3,4.5,1.5,-3.2,x<-140?rot:blau)
  if(d>0)for(const x of [-142,-132])b(x,-46,.6,.6,2.96,-3.2,ocker)
  b(118,-19+5*d,4,.53,2.96,-3.2,stahl)
  b(137+7*d,1,1.7,10,1.25,-3.2,gruen)
 }
}
export function stadtbau87({teil,ramps}){
 const b=(x,z,w,d,h,y=0,ton84=stahl)=>Object.assign(teil('fabrik',x,z,w,d,h,y,'metal'),{ton84})
 const bruch=(q,id,feste)=>Object.assign(q,{hofBruch:true,neu84:true,fabrik84:true,feste,damageId:'hof-stadt87-'+id})
 const platte=(x,z,w,d,y,c=hell)=>{const q=b(x,z,w,d,.24,y-.24,c);q.floor=true;return q}
 function treppe(x,z,y,a,id){
  const t=[x-4,x+4,z-1.25,z+1.25,'x',y+(a>0?4:0),y+(a<0?4:0),20]
  t.treppe84='treppe87-'+id;ramps.push(t)
  for(let i=0;i<20;i++){
   const u=(i+.5)/20
   const q=b(x-4+8*u,z,.4,2.5,.35,t[5]-4*a*u-.35,i%5?stahl:ocker)
   q.stufe84=q.floor=true
   Object.assign(q,{hofBruch:true,neu84:true,fabrik84:true,feste:290,damageId:t.treppe84,folge84:i>0})
  }
 }
 for(const {name,x,z,w,d,n=1,c,deck=0,leiter} of haeuser87){
  const l=w/2,r=d/2,wohnung=name.startsWith('Wohnhaus')
  for(let j=0;j<n;j++){
   const a=j%2?1:-1,y=deck+j*4,id=name+'-'+j
   // Zwei freie Achsen im EG. In den Obergeschossen verbindet die
   // wechselnde Treppe beide Wohnungen und führt direkt zum Dach.
   for(const k of [-1,1]){
    platte(x+k*(l+4)/2,z,l-4,d,y+4)
    for(const m of [-1,1]){
     b(x+k*(l-.19),z+m*(r-.34),.38,.68,3.76,y,c)
     b(x+k*(l-.14),z+m*(r+1.7)/2,.25,r-1.7,.76,y,hell)
     b(x+k*(l+1.9)/2,z+m*(r-.14),l-1.9,.25,.76,y,c)
     if(m===1&&k===1&&!leiter){
      const q=b(x+l-2.45,z+r-.14,4.12,.2,2.22,y+.76,0x547a86)
      bruch(q,id+'-Fenster',85)
     }
    }
    b(x+k*(l-.14),z,.27,d-.4,.78,y+2.98,c)
    b(x,z+k*(r-.14),w,.27,.78,y+2.98,c)
    if(j)b(x,z+k*(r-.14),3.8,.2,.76,y,stahl)
   }
   if(leiter){
    platte(x,z,8,d,y+4)
    bruch(b(x,z+3.86,4,.18,2.98,y,holz),id+'-Tor',126)
    b(x+2.93,z-2.19,1.74,.72,.9,y,holz)
    continue
   }
   platte(x,z-a*1.25,8,d-2.5,y+4)
   treppe(x,z+a*(r-1.25),y,a,id)
   if(wohnung){
    for(const m of [-1,1]){
     // Durchschlagbare Innenwände und offene Tür links/rechts.
     bruch(b(x+m*5,z-a*2.5,4,.19,3.76,y,holz),id+'-Zimmer'+m,132)
     b(x+m*6,z-a*4.82,3.2,1.46,.61,y,blau)
     b(x+m*8.11,z+a*3,.8,2.46,1.67,y,holz)
    }
   }else if(name==='Supermarkt'){
    for(const u of [-8,-4,4,8])for(const v of [-3,3])b(x+u,z+v,.96,3.48,1.52,y,holz)
   }else if(name==='Autowerkstatt'||name==='Reifenlager'){
    for(const k of [-1,1]){
     b(x+k*7,z,2.36,4.63,1.42,y+.92,dunkel)
     for(const m of [-1,1])b(x+k*7+1.56*m,z,.31,.41,2.87,y,c)
    }
   }else if(['Kraftwerk','Trafohaus','Kühlhaus','Montage','Maschinenhalle'].includes(name)){
    for(const u of [-6,6])for(const k of [-1,1])b(x+u,z+3.4*k,2.72,1.97,1.89,y,stahl)
   }else for(const m of [-1,1])b(x+5*m,z-a*1.64,2.39,1.21,1.07,y,stahl)
  }
  // Freitragender Balkon mit eigenem Trümmerzustand.
  if(wohnung){
   const q=bruch(platte(x+l+1.5,z,3,5,8,stahl),name+'-Balkon',220)
   q.steg86=true
  }
 }
 for(const [l,r,a,v,y,id] of bruecken87){
  const q=bruch(platte((l+r)/2,(a+v)/2,r-l,v-a,y,stahl),'Steg-'+id,290)
  q.steg86=true
 }
 for(const {x,z,y} of aufzug87)for(const a of [-1,1])b(x,z+a*1.32,.36,.29,y+.18,0,ocker)
 // Durch alle Wagen begehbare Längsachse, auch ohne das Dach zu nutzen.
 for(const x of wagen87){
  const z=-112
  platte(x,z,14,4,4,gruen)
  for(const k of [-1,1])for(const m of [-1,1]){
   b(x+4.2*m,z+1.87*k,5.6,.26,1.34,0,gruen)
   b(x+4.2*m,z+1.87*k,5.6,.26,1.27,2.49,dunkel)
   b(x+6.77*m,z+1.87*k,.46,.26,1.21,1.3,gruen)
  }
 }
 // Der Frachter liegt im Trockendock. Abgestufter Bug, Blatt und Mast.
 for(let j=0;j<6;j++){
  const x=-22.5-j,d=11-j*1.75
  b(x,114,1,d,1.56,0,rot)
  b(x,114,1,d,2.2,1.56,blau)
  platte(x,114,1,d,4,stahl)
 }
 b(19,118,.26,.26,3.85,8,hell)
 b(-5,117,1.8,1.8,4.3,4,dunkel)
 // Freier Laderaum, begehbares Deck, zweite Aufstiegsroute über den Kai.
 platte(1,114,46,12,4,stahl)
 for(const k of [-1,1]){
  for(const u of [-17,-7,7,17]){
   b(1+u,114+k*5.76,9,.46,1.28,0,rot)
   b(1+u,114+k*5.76,9,.46,1.29,2.47,blau)
  }
  b(1+k*22.78,114,.44,12,3.76,0,blau)
  for(const x of [-18,-9])b(x,114+k*3.71,6.02,2.55,2.56,4,k>0?rot:gruen)
 }
 ramps.push([-.5,2.5,98,108,'z',0,4,22])
 for(const {x,z} of krane87)for(const m of [-1,1])for(const k of [-1,1])b(x+m*3,z+k*3,.52,.52,9.5,0,ocker)
 for(const x of [74,87,101,114,127])for(const z of [101,108]){
  b(x,z,9.76,2.63,2.56,0,x%2?blau:rot)
  if(z===101)b(x,z,9.76,2.63,2.56,2.56,x%2?ocker:gruen)
 }
 // Sockel des Leuchtturms. Die Galerie bleibt niedriger als das HQ.
 b(144,113,5,5,8.76,0,rot)
 platte(144,113,6,6,9)
 b(144,113,2.75,2.75,2,9,hell)
 for(const z of [-80,-65,-50])b(123,z,3,3,6.6,0,hell)
 unterbau87(teil,b)
}
