// Der erste Stock übernimmt die vier bestehenden Brücken. Zwei gegenläufige
// Treppen wechseln über die Podeste die Seite und münden aufs freie Deck.
export const hqEtagen=[0,4.26,8.26,12.26]
export const hqHoehe=hqEtagen.at(-1)
export const dachX=13,dachZ=11
export function hqAufstieg(seite){
 const weg=[]
 let a=seite==='West'||seite===-1?-1:1
 for(let i=0;i<hqEtagen.length-1;i++){
  weg.push([a*3.25,7+a*4.7,hqEtagen[i]],[a*3.25,7-a*4.7,hqEtagen[i+1]])
  a*=-1
 }
 return weg
}

// Platte aus fünf Teilen. Durch die zwei echten Aussparungen passen auch
// grosse Gegner. Der massive Schacht trennt den Mittelgang vom Treppenlauf.
export function hausbau({teil,dach,ramps,rails,sockel,treppensperren}){
 // Schussfenster an der Wehrkante. Der niedrige Sockel hält die Figur
 // auf dem Dach, die Holme an den Seiten bleiben echte Hindernisse.
 function kante(seitlich,rand){
  const von=seitlich?-4:-13,bis=seitlich?18:13
  const mitte=sockel.filter(p=>Math.abs((seitlich?p.x:p.z)-rand)<=3)
   .map(p=>seitlich?p.z:p.x).sort((a,b)=>a-b)
  let start=von
  function holm(ende){
   if(ende-start>.15)rails.push(seitlich?[rand,start,rand,ende,hqHoehe]:[start,rand,ende,rand,hqHoehe])
  }
  for(const m of mitte){
   const l=Math.max(von,m-1.25),r=Math.min(bis,m+1.25)
   holm(l)
   treppensperren.push({x:seitlich?rand:(l+r)/2,z:seitlich?(l+r)/2:rand,y:hqHoehe+.49,
    w:seitlich?.08:r-l+.08,d:seitlich?r-l+.08:.08,h:1.04,sicherung:true})
   start=r
  }
  holm(bis)
 }
 function platte(l,r,a,b,y,rost=false){
  const q=dach(rost?'gitter':'geschoss',(l+r)/2,(a+b)/2,r-l,b-a,y-.26)
  q.floor=true
  // Laufroste tragen Körper, die grossen Sehfelder lassen Schüsse durch.
  if(rost)q.nurKoerper=true
 }
 for(let i=1;i<hqEtagen.length;i++){
  const y=hqEtagen[i],unten=hqEtagen[i-1],oben=y===hqHoehe
  const rand=8.3
  platte(-rand,rand,.7,3.5,y)
  platte(-rand,rand,10.5,13.3,y)
  platte(-2.05,2.05,3.5,10.5,y)
  for(const a of [-1,1]){
   const x=3.25*a
   platte(a<0?-rand:4.45,a<0?-4.45:rand,3.5,10.5,y)
   ramps.push([x-1.2,x+1.2,3.5,10.5,'z',a<0?unten:y,a<0?y:unten,24])
   teil('schacht',a*2.05,7,.14,7,y-unten-.26,unten)
   // Der äussere Gang bleibt bis auf das Sichtband verdeckt.
   teil('schacht',a*4.45,7,.14,7,1.13,unten)
   teil('schacht',a*4.45,7,.14,7,.69,y-.95)
   if(oben){
    // Oberer Treppenaustritt offen, das tiefe Ende selbst bei einem
    // Rückwärtsschritt im Feuerkampf mit einem Querholm gesichert.
    const z=7+a*3.5
    rails.push([x-1.2,z,x+1.2,z,y],[x-1.2,3.5,x-1.2,10.5,y],[x+1.2,3.5,x+1.2,10.5,y])
    // Die vier massiven Ausleger nehmen die Geschützstellungen auf.
    // Dazwischen gibt es begehbare Sichtfelder direkt vor den Fassaden.
    const randZ=7+a*dachZ,randX=a*dachX
    kante(true,randX);kante(false,randZ)
    platte(a<0?-13:8.3,a<0?-8.3:13,-1.55,15.55,y,true)
    platte(-4,4,a<0?-4:13.3,a<0?.7:18,y,true)
    for(const j of [-1,1]){
     platte(j<0?-8.3:4,j<0?-4:8.3,a<0?-4:13.3,a<0?.7:18,y)
     platte(j<0?-13:8.3,j<0?-8.3:13,a<0?-4:15.55,a<0?-1.55:18,y)
    }
    for(const j of [-1,1]){
     teil('bruestung',a*12.83,7+j*6.5,.27,2,.78,y,'metal')
     teil('bruestung',a*7.4,7+j*10.83,4,.27,.78,y,'metal')
    }
    continue
   }
   // 1. OG mit vier Brückentüren, darüber der geschlossene Funkstock.
   const frei=i===1
   for(const z of [1,13])teil('schacht',a*8,z,.5,.5,3.74,y)
   for(const j of [-1,1]){
    teil('wand',a*8,7+j*3.62,.32,4.24,.92,y)
    teil('schacht',a*8,7+j*3.62,.32,4.24,1.3,y+2.44)
   }
   if(!frei)teil('wand',a*8,7,.32,3,.92,y)
   teil('schacht',a*8,7,.32,3,1,y+2.74)
   const z=7-a*6
   teil('wand',frei?-1.45*a:0,z,frei?12.9:15.8,.3,.92,y)
   teil('schacht',0,z,16,.3,1,y+2.74)
   for(const m of [-4.9,-2.15,2.15,4.9])teil('schacht',m,z,.23,.32,1.82,y+.92)
   // Seitliche Schaltnischen und eine überdeckte Wachstube. Der
   // durchgehende Querweg am Podest und die Brückentüren bleiben frei.
   if(frei)teil('schacht',a*7.3,7+a*3,1.28,.4,2.42,y)
   else{
    teil('schacht',a*5.79,7-a*2.6,2.7,.18,2.52,y)
    teil('tisch',a*6.1,7+a*2.5,2.85,.88,.89,y,'wood')
   }
  }
 }
}

// Unterquert die beiden östlichen Zufahrten. Zwischen den Treppen liegen
// die Strasse und die Sohle direkt übereinander. Nur die offenen Schächte
// durchbrechen den durchgehenden Boden für Projektile und Sichtstrahlen.
export const tunnelboden=-3.2
export const unterquerung=[[67,-43.5],[67,-33,tunnelboden],[67,1,tunnelboden],[67,11.5]]
export const fahrbahnflaechen=(l,r,a,b)=>[[l,-109,a,b],[-109,-100,a,-38.5],[-109,-100,-35.5,b],[-100,-3.64,a,b],[-3.64,-1.76,a,13.81],[-3.64,-1.76,15.69,b],[-1.76,25,a,b],[25,33,a,-21],[25,33,-17,b],[33,65,a,b],[69,r,a,b],[65,69,a,-42],[65,69,10,b]]
export const schachtOffen=(x,z)=>x>-109&&x< -100&&z>-38.5&&z< -35.5||x>65&&x<69&&(z>-42&&z<-34||z>2&&z<10)||x>25&&x<33&&z>-21&&z< -17
export const imKeller=(x,z)=>x>=65&&x<=69&&z>=-34&&z<=2||x>=33&&x<=65&&z>=-21&&z<=-17
export function unterbau({teil,ramps,rails}){
 ramps.push([65,69,-42,-34,'z',0,tunnelboden,20],[65,69,2,10,'z',tunnelboden,0,20])
 for(const [a,b] of [[-42,-34],[2,10]]){
  for(const x of [65,69])rails.push([x,a,x,b,0])
  const z=a<0?b:a
  rails.push([65,z,69,z,0])
 }
 // Dritter Ausgang in der Trafogasse. Die beiden Durchgänge teilen
 // sich genau eine offene T-Verzweigung und keinen doppelten Fussboden.
 ramps.push([25,33,-21,-17,'x',0,tunnelboden,20])
 for(const z of [-21,-17]){
  rails.push([25,z,33,z,0])
  if(z===-21)teil('keller',45,z-.09,40,.18,3.2,-3.2)
  else for(const [x,w] of [[35.5,21],[57.5,15]])teil('keller',x,z+.09,w,.18,3.2,-3.2)
 }
 rails.push([33,-21,33,-17,0])
 teil('keller',49,-19,32,4,.25,-.25).floor=true
 teil('keller',49,-19,32,4,.24,-3.44).floor=true
 teil('keller',64.91,-31.5,.18,21,3.2,-3.2)
 teil('keller',64.91,-14,.18,6,3.2,-3.2)
 teil('keller',64.91,1.5,.18,17,3.2,-3.2)
 for(const [a,b] of [[-42,-21],[-17,10]])teil('keller',69.09,(a+b)/2,.18,b-a,3.2,-3.2)
 teil('keller',67,-16,4,36,.25,-.25).floor=true
 teil('keller',67,-16,4,36,.24,-3.44).floor=true
 for(const a of [-1,1]){
  teil('kasten82',67+1.47*a,-16+a*9,1.06,1.46,1.65,-3.2,'metal')
 }
}

// Statt massiver Blöcke zwei offene Güterwagen mit brückenverbundenen
// Laufdächern. Die Schaltwarte hat zwei Stirntüren und einen Nordeingang.
export function ringbau({teil,dach,ramps,rails}){
 for(const x of [-97,-76]){
  const nord=x===-76
  dach('zugdach',x,-72,15,3.4,3.42).floor=true
  for(const a of [-1,1]){
   teil('waggon',x+a*7.42,-72,.16,3.4,3.42,0,'metal')
   for(const j of [-1,1]){
    teil('waggon',x+j*4.6,-72+a*1.61,5.68,.18,3.42,0,'metal')
   }
   teil('waggon',x,-72+a*1.61,3.52,.18,.82,2.6,'metal')
   if(a===(nord?-1:1))rails.push([x-7.5,-72+a*1.7,x-1.5,-72+a*1.7,3.68],[x+1.5,-72+a*1.7,x+7.5,-72+a*1.7,3.68])
   else rails.push([x-7.5,-72+a*1.7,x+7.5,-72+a*1.7,3.68])
   teil('kasten82',x+5*a,-72+.97*a,1.8,1.12,1.33,0,'metal')
  }
  const rand=x+(nord?7.5:-7.5)
  rails.push([rand,-73.7,rand,-70.3,3.68])
 }
 Object.assign(dach('trennsteg',-86.5,-72,6,3.4,3.42),{floor:true,neu83:true,feste:260})
 ramps.push([-77.5,-74.5,-82.7,-73.7,'z',0,3.68,22],[-98.5,-95.5,-70.3,-61.3,'z',3.68,0,22])
 for(const x of [86.6,104.4]){
  for(const a of [-1,1])teil('schacht',x,36+a*2.28,.24,1.84,4)
  teil('schacht',x,36,.24,2.72,1.38,2.62)
 }
 teil('wand',95.5,39.1,17.8,.2,4)
 for(const [x,w] of [[89.55,5.9],[100.75,8.3]]){
  teil('wand',x,32.9,w,.2,.9)
  teil('schacht',x,32.9,w,.2,1.64,2.36)
  teil('tisch',x,38.3,3.6,1.2,.86,0,'wood')
  teil('kasten82',x,33.65,1.7,.9,1.83,0,'metal')
 }
 teil('schacht',94.55,32.9,4.1,.2,1.38,2.62)
}
