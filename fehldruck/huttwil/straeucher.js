// Position und Höhe aus den erfassten Gehölzpunkten. Die botanischen
// Vorbilder beschreiben Wuchsformen im Spiel, keine Artenbestimmung.
// Die erste Krone erreicht die gemessene Höhe, die Nebenäste bleiben darunter.
const formen=[
 // Name, Laub im Schatten und im Licht, Breite, Astansatz, Schulter,
 // Radius der Spitze, Zahl der Seitentriebe, Blüten- oder Fruchtfarbe.
 ['Kriechwacholder',0x2c5041,0x628366,1.06,.04,.22,.35,4],
 ['Spierstrauch',0x416332,0x8c9d46,1,.09,.62,.63,4,0xfff7da],
 ['Blutberberitze',0x4c2e31,0x86444a,.89,.08,.32,.49,3],
 ['Heckenrose',0x3d5b30,0x738c42,.92,.11,.57,.56,4,0xe69895],
 ['Liguster',0x254632,0x557e43,.91,.06,.39,.89,2],
 ['Buchs',0x2d5236,0x55733b,.82,.10,.44,.55,2],
 ['Hasel',0x486333,0x83983e,1.11,.28,.53,.71,4],
 ['Flieder',0x335738,0x6a8149,.97,.21,.47,.48,3,0xad88b7],
 ['Säuleneibe',0x1b4435,0x427156,.63,.04,.27,.37,3],
 ['Schneeball',0x3e6233,0x658943,1.07,.23,.51,.7,3,0xf0e4c9],
 ['Wacholder',0x304c40,0x517970,.77,.05,.17,.22,3],
 ['Kornelkirsche',0x365133,0x6e8840,1.08,.32,.55,.74,3,0xa2392b]
]
const klein=[0,0,1,2,3,4,4,5,5,10],gross=[4,4,6,6,7,8,8,9,10,11]
const tau=Math.PI*2
function mischen(a,b,t){
 const mix=i=>Math.round((a>>i&255)*(1-t)+(b>>i&255)*t)
 return mix(16)<<16|mix(8)<<8|mix(0)
}

export function strauch(dreieck,{height,footEdge,ways},x,z,h,nah){
 // Kein fortlaufender Kachelzufall. Auch wenn ein anderer Busch durch
 // ein Objekt entfällt oder eine Kachel nachlädt, bleibt die Form gleich.
 let s=Math.imul(Math.round(x*4),12191)^Math.imul(Math.round(z*4),64399)
 s=Math.imul(s^(s>>>12),1299709)
 const rnd=()=>((s=(Math.imul(s,1664525)+1013904223)>>>0)/4294967296)
 const typ=(h>1.31+rnd()*.37?gross:klein)[Math.floor(10*rnd())]
 const [name,dunkel,hell,breit,fuss,schulter,kranz,n,bluete]=formen[typ]
 const radius=(.59+.29*rnd())*breit,winkel=tau*rnd(),y=height(x,z)
 const face=(a,b,c,ton,m=32)=>dreieck(a,b,c,ton,m,y)
 const licht=mischen(dunkel,hell,.59+.41*rnd()),schatten=mischen(dunkel,hell,.25*rnd())
 const zeigt=bluete&&rnd()<(typ===11?.67:.54)
 const kante=footEdge(x,z,radius+.26)
 // Die Gartenseite kann breit ausladen. Bei einem Knick den zweiten
 // Schenkel über die Bodenmaske abfangen, sobald die nächste Kante
 // verlassen wird. Sehr nahe am Weg keinen ganzen Busch auf einen
 // kaum sichtbaren Stiel zusammenschieben.
 function p(u,v,w){
   const punkt=[x+u,y+v,z+w]
   if(!kante)return punkt
   kante.prune(punkt)
   if(ways.cover(punkt[0],punkt[2])!=='garden'){
     const r=Math.hypot(u,w)
     if(r>kante.d*.72){
       const f=kante.d*(.82-.10*Math.exp(7.2-10*r/kante.d))/r
       punkt[0]=x+u*f;punkt[2]=z+w*f
     }
   }
   return punkt
 }
 function zweig(u,v,w,r,t){
   const unten=[],oben=[]
   for(let i=0;i<3;i++){
     const a=t+tau*i/3,du=r*Math.cos(a),dw=r*Math.sin(a)
     unten.push(p(du,-.079,dw))
     oben.push(p(u+du*.41,v,w+dw*.41))
   }
   for(let i=0,j=2;i<3;j=i++){
     face(unten[i],unten[j],oben[i],0x5e432c,19)
     face(unten[j],oben[j],oben[i],0x76583c,19)
   }
   face(...unten,0x453122,19);face(...oben,0x63462d,19)
 }
 // Die Ecken der grossen Äste und die Blütenansätze sind in beiden
 // Stufen identisch. Nur in der Nahansicht wird die Schulter gefaltet.
 function krone(u,w,b,t,r,a,m,haupt){
   const oben=p(u,t,w),unten=p(u*.42,b,w*.42)
   const um=[],kappen=[],ansatz=[]
   const ton=mischen(schatten,licht,.24+rnd()*.39)
   for(let i=0;i<m;i++){
     const winkel=a+tau*i/m,X=Math.cos(winkel),Z=Math.sin(winkel),d=r*(.83+.17*rnd())
     const s=b+(t-b)*(schulter+.097*rnd())
     if(nah){
       const l=fuss<.12?.76:.58
       ansatz.push(p(u*.64+d*l*X,b+(s-b)*.25,w*.64+d*l*Z))
     }
     um.push(p(u*.89+d*X,s,w*.89+d*Z))
     kappen.push(p(u+d*X*kranz,b+(t-b)*(.748+.14*rnd()),w+d*Z*kranz))
   }
   for(let i=0,j=m-1;i<m;j=i++){
     if(nah){
       face(unten,ansatz[i],ansatz[j],schatten)
       face(ansatz[i],um[i],ansatz[j],schatten)
       face(ansatz[j],um[i],um[j],ton)
       face(um[i],kappen[i],um[j],ton)
       face(um[j],kappen[i],kappen[j],ton)
       face(kappen[j],kappen[i],oben,licht)
     }else{
       face(unten,um[i],um[j],schatten)
       face(um[j],um[i],oben,ton)
     }
   }
   // Im Vordergrund brechen kleine Blattbüschel die langen Kanten
   // der Kronen auf. Sie haben einen gemeinsamen Ansatz im Hauptast.
   // Kein zusätzlicher Zufallszug, die Fernform bleibt deckungsgleich.
   if(nah){
     for(let i=haupt?0:1;i<m;i+=haupt?2:4){
       const phi=a+tau*i/m,du=Math.cos(phi),dw=Math.sin(phi)
       const f=.5+.5*Math.sin(5.47*phi+winkel)
       const U=(um[i][0]+kappen[i][0])*.5-x,V=(um[i][2]+kappen[i][2])*.5-z
       const L=r*(.163+.132*f),y1=b+(t-b)*(.43+.26*f),H=(t-b)*.184
       const q=(l,v,k)=>p(U+L*(du*l-dw*k),y1+H*v,V+L*(dw*l+du*k))
       const unten=q(-.34,-.72,.27),oben=q(.35,1.15,.08)
       const innen=q(-.94,.06,0),rand=q(.94,.31,0),links=q(.19,-.14,-.72),rechts=q(0,.11,.89)
       const c=mischen(ton,licht,.38+.59*f)
       face(unten,links,innen,schatten);face(unten,innen,rechts,ton)
       face(unten,rechts,rand,ton);face(unten,rand,links,ton)
       face(oben,innen,links,ton);face(oben,rechts,innen,c)
       face(oben,rand,rechts,licht);face(oben,links,rand,c)
     }
   }
   if(nah&&zeigt){
     for(let i=0;i<m;i+=haupt?2:4){
       const [X,Y,Z]=kappen[i],r=typ===11?.032:typ===7?.056:.079
       const basis=p(X-x,Y-y-r*.42,Z-z)
       const spitze=p(X-x,Y-y+Math.min(y+t-Y,typ===7?.22:1.13*r),Z-z)
       const ring=[]
       for(let k=0;k<4;k++)ring.push(p(X-x+Math.cos(k*1.57+a)*r,Y-y+r*.31,Z-z+Math.sin(k*1.57+a)*r))
       for(let k=0,l=3;k<4;l=k++){
         face(basis,ring[k],ring[l],mischen(ton,bluete,.72))
         face(ring[l],ring[k],spitze,bluete)
       }
     }
   }
 }
 krone(0,0,fuss<.12?-.086:fuss*h,h,radius*.78,winkel,6,true)
 if(fuss>=.12)zweig(0,h*.59,0,.082,winkel)
 for(let i=0;i<n;i++){
   const a=winkel+tau*(i+.18*rnd())/n,l=radius*(.44+.103*rnd())
   const u=l*Math.cos(a),w=l*Math.sin(a),t=h*(.57+.37*rnd())
   const b=fuss<.12?-.033:h*(fuss-.076)
   krone(u,w,b,t,radius*(.36+.14*rnd()),a,4,false)
   if(nah&&fuss>=.12)zweig(.66*u,t*.57,.66*w,.038,a)
 }
 return name
}
