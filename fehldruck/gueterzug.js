// Güterzug 40. Norden ist die Lokseite. Die Wagen stehen im fahrzeugfesten
// Koordinatensystem. Nur das kurze Postabteil löst sich ab der Kupplung.
export const bahn={breite:4.6,mitte:2.3,dach:3.2,kupplung:192,ende:202,tunnel:5.89,bruecken:[1,3.6],
 leitung:19,bremse:81,werkstatt:151,ausstieg:174,abstieg:32}
export const wagen=['ZUGLEITUNG','BREMSSTAND','EXPRESSGUT','GEPÄCK','PAPIER','MASCHINEN','WERKSTATT','BAHNPOST']
export const luken=[[24,32,false],[78,86,true],[120,128,false],[166,174,true]]
// Mitschwingende Ladung färbt den Tritt, auch über dem Abteil. Belag
// und Hörweite der Gegner bleiben von dieser zweiten Tonspur unabhängig.
export function wagenKlang(z){
 const nr=Math.floor(z/24)+1
 if(nr===4)return 'latch'
 if(nr===7)return 'spring'
 if(nr===8||nr===9)return 'paper0'
}
export function gueterzug(plan,ort){
 const {breite:w,mitte:x,dach:y,kupplung:k,ende:d}=bahn
 const m=ort(plan,'zug','Güterzug 40','Fahrt ohne Halt','Zimmerbergtunnel',w,d,[x,0,d-3,-.18],['pump','compact'],
 ['Postwagen','Werkstatt und Fracht','Bremsstand','Zugleitung'],
 'Lies den Frachtschein im Postwagen, prüfe den Zielcode an der Sortierung und erreiche über Dach oder Innenweg den Bremsstand. Gib den Schiffsnamen per Funk durch.',
 'Der Frachtbrief nennt ein Schiff ohne Heimathafen. Die Möwe soll die Verträge ausser Landes bringen.',
 [[[1,0,187,'melee'],[3,0,178,'guard'],[1,0,162,'guard'],[3,0,153,'radio']],
 [[3,0,137,'guard'],[3,y,148,'melee'],[2,y,103,'guard'],[1,y,68,'guard']],
 [[1,0,67,'guard'],[2,0,41,'melee'],[3,0,36,'shield'],[2,0,23,'guard']],
 [[1,0,15,'radio'],[4,0,12,'melee'],[3,0,6,'guard'],[1,0,5,'guard']]],
 [[[['post',x,1.46,195.09,'Bahnpost','Postwagen · Frachtschein am Postsack','Frachtschein nehmen']]],
  [[['luke',3.78,1.07,180,'Fracht','Sortiertisch · Zielcode abgleichen','Siegelnummer prüfen']]],
  [[['bremse',.67,1.38,21,'Bremse','Bremsstand · Güterzug abbremsen','Luftbremse betätigen']]],
  [[['brief',x,0,1.4,'Kabine','Zugleitung · Schiffsname durchgeben','Frachtfunk an Diana übertragen',0]]]])
 const {block,sign,cover,wall,ramps,decks,rails}=m
 const post={dynamic:'schicht',nachlauf:true,sweepZ:48}
 const fach=(art,...a)=>block('ausbau',...a.slice(0,6),a[6]||'wood',{ausbau:art,...a[7]})
 // Die Wagen sind mit 24 m langen, durch Faltenbälge verbundenen Kästen
 // ausgelegt. Die lichte Breite zwischen den seitlichen Holmen beträgt 4,32 m.
 for(const a of [0,w]){
  block('rim',a,0,k/2,.22,1.08,k)
  block('zugglas',a,1.08,k/2,.17,1.21,k,'glass')
  block('rim',a,2.29,k/2,.22,.69,k)
  block('postRand',a,0,k+5,.22,y,10,'metal',post)
 }
 block('rim',x,0,0,w,1.05,.22)
 block('zugglas',x,1.05,0,w,1.96,.18,'glass')
 block('postRand',x,0,d,w,y,.22,'metal',post)
 block('postRand',x,2.96,k+5,w,.24,10,'metal',post)
 block('roof',x,2.96,12,w,.24,24)
 block('roof',x,2.96,183,w,.24,18)
 for(let i=1;i<8;i++){
  const z=24*i
  // Die beiden Endaufstiege liegen längs in offenen Bremsplattformen.
  if(!luken.some(([a,b])=>z>=a&&z<=b)){
   const tor=i%2?2.7:1.9
   for(const [l,r] of [[0,tor-1.08],[tor+1.08,w]])wall((l+r)/2,0,z,r-l,.17,2.37)
   wall(x,2.37,z,w,.17,.59)
  }
  sign('0'+i+'  /  '+wagen[i-1],x,2.64,z+.13,3.17,.42)
 }
 // Ein durchgehender Seitengang bleibt neben jeder der vier Luken frei.
 // Die Treppen reichen von einem vollen unteren bis zum oberen Absatz.
 let ende=24
 for(const [a,b,hin] of luken){
  if(a>ende)decks.push([0,w,ende,a,y])
  decks.push([0,2.5,a,b,y])
  ramps.push([2.5,4.5,a,b,'z',hin?y:0,hin?0:y])
  rails.push([2.5,a,2.5,b,y])
  const unten=hin?b:a
  if(unten>24&&unten<174)rails.push([2.5,unten,4.6,unten,y])
  sign(hin?'DACH  ↑':'↓  DACH',3.47,2.65,unten+(hin?.45:-.45),1.77,.37,hin?0:Math.PI)
  ende=b
 }
 rails.push([0,24,0,174,y],[w,24,w,174,y],[0,24,w,24,y],[0,174,w,174,y])
 // Zwischen der Zugleitung und der ersten Luke liegt ein offener
 // Bremsstand mit Druckmesser. Das kurze Abteil hat einen Seitengang.
 wall(1.35,0,19,2.7,.16,2.96)
 wall(2.6,0,14,.15,6,2.96)
 wall(1.3,0,9,2.6,.14,2.96)
 block('zugbank',.63,0,13,.96,.93,3.25,'wood')
 block('zugbank',3.98,0,4,.88,.93,2.94,'wood')
 block('zugbremse',.67,0,21,1.07,1.24,2.55)
 sign('01   /   ZUGLEITUNG',1.35,2.06,19.13,2.44,.39)
 // Taschen, Expressgut, Papier und Werkbank folgen den Beschriftungen.
 // Freie Ecken vor und hinter der Ladung geben beim Wechsel Deckung.
 for(const [a,z,b,t,h] of [[.88,34,1.5,2.6,1.14],[3.53,41.1,1.91,2.71,1.34],[1.34,54,2.37,1.94,1.67],
  [3.8,59,1.34,4,1.03],[2.28,64,1.35,2.19,2.05],[.86,70,1.43,2.03,1.4],
  [3.64,75,1.64,3,1.67],[1.07,89,1.8,2.35,1.12],[3.41,93.4,2.05,2.73,1.3],
  [.87,100,1.49,2.19,1.6],[3.89,102.2,1.15,2.4,1.12],[1.29,116,2.25,3.4,1.59],
  [3.74,132,1.42,3.41,1.95],[.88,138,1.47,3.65,1.3],[3.61,146,1.72,2.22,1.56],
  [1,158,1.66,2.37,1.14],[3.82,163,1.21,2.16,1.8],[.82,182,1.33,2.7,1.31]])cover(a,0,z,b,t,h)
 for(const [a,z] of [[.6,56.9],[4,68.5],[.6,148],[4,185.3]])m.shelf(a,0,z,.94,4.1)
 for(const z of [40,63,81,98,115,134,153,162]){
  const links=z%2===0
  block('zugluefter',links?.97:3.67,y,z,1.48,.92,1.94)
 }
 block('zugwerkbank',.74,0,154,1.2,.92,3.54,'wood')
 block('zugpost',3.78,0,180,1.25,.91,2.24,'wood')
 // Die Brücken treffen auf die Front des Gepäckwagens. Schmale Gitter
 // verschliessen nach dem Abkuppeln genau die beiden 1,8-m-Öffnungen.
 for(const b of bahn.bruecken)block('trennGitter',b,0,k-.11,1.86,2.45,.16,'metal',{dynamic:'schicht',trennGitter:true})
 wall(x,0,k,.8,.35,2.96)
 wall(x,2.49,k,w,.28,.47)
 fach('postsack',x,0,194.4,1.42,2.08,1.27,'paper',post)
 // Das Sortiernetz endet hinter dem Griffpunkt. So bleiben zwischen
 // Netz und Postsack 1,67 m zum Abbiegen auf die linke Brücke.
 fach('sortiernetz',.59,0,197.96,.92,2.08,2.5,'metal',post)
 fach('postsack',4.06,0,199,.81,1.3,2.16,'paper',post)
 m.wiring=[[2.3,192.24,0,0,'POST'],[.22,149,Math.PI/2,1,'WERKSTATT']]
 m.valve=[.23,1.19,143,Math.PI/2]
 m.cartStart=[1.64,108,0,3.28]
 cover(1.64,0,108,2.9,1.57)
 for(const [i,z] of [187,159,136,100,46,6].entries())
  block('lamp',x,2.61,z,2.89,.19,.44,'glass',{damageId:'zug-lamp'+i,radius:6.23,base:0})
 for(const [i,[a,z]] of [[3.47,141],[1.17,105],[3.43,49.81]].entries())
  block('roll',a,0,z,1.81,1.92,1.81,'paper',{damageId:'zug-paper'+i})
 for(const [i,[a,z]] of [[.88,176],[1,113.59],[1,45]].entries()){
  m.supply('ammo'+(i+1),a,0,z);m.supply('med'+(i+1),a+1.78,0,z)
 }
 m.breakables=m.solids.filter(b=>b.damageId)
 m.lamps=m.breakables.filter(b=>b.kind==='lamp')
 return m
}
