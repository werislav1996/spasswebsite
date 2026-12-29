import {torrahmen,wagen} from './swiss-sonnrain-halle.js'
// Sonnrain. Der Atlas, der Bau und die Feldskizzen verwenden denselben Grundriss.
// P und die Raumlisten verwenden (x,z,y), Weltpunkte besitzen benannte Felder.
export const leitstandId='swiss13/Leitstand/auslage'
export const adlerPult=Object.freeze({x:2.5,y:37.1,z:1.15})
export const adlerBediener=Object.freeze({x:2.5,y:36,z:2.45})
const anfang=['Festungstor','Lieferhof','Verteilervorplatz']
const west=['Werkzeugausgabe','Treppenfuss','Verteilerpodest','Verteiler West','Werkpodest','Wartungsraum','Westschleuse','Garderobe','Quergang West','Westfenster']
const ost=['Kabelzugang','Pumpenraum','Gittersteg','Kabelkammer','Wendepodest','Ostschleuse','Ostknick','Quergang Ost','Oststeg']
const heim=['Quergang Ost','Wartungsschleuse','Treppenabsatz','Werkstattfenster','Prüfgalerie','Hallenpodest','Hallenabgang','Eingang Fahrzeughalle']
const plattform=[
 ['a','Westfenster',-17,-2.5,6,5],['b','Kartenraum West',-11,-2.5,6.5,5],
 ['c','Leitstand',-4.5,-3.5,9,7],['d','Gerätebucht Ost',4.5,-2.5,6.5,5],
 ['e','Oststeg',11,-2.5,6,5],['f','Vorraum West',-17,2.5,12.5,2],
 ['g','Vorraum Mitte',-4.5,3.5,9,1],['h','Vorraum Ost',4.5,2.5,12.5,2],
 ['i','Quergang West',-17,4.5,12.5,3],['j','Quergang Mitte',-4.5,4.5,9,3],
 ['k','Quergang Ost',4.5,4.5,12.5,3]
]
export const adlerAtlas={
 detail:[{phase:2,rooms:plattform,doors:'bc cd',open:'ab de af bf cg dh eh fi gj hk ij jk',
  posts:[['b',-7.2,1,1,'Sichert die Streckenunterlagen.'],['d',7.5,1,1,'Räumt die Gerätebucht.']]}],
 paths:[[...anfang,...west,'Quergang West','Quergang Mitte','Beobachtung','Quergang Mitte','Quergang Ost','Oststeg',...heim],
  [...anfang,...ost,'Quergang Ost','Quergang Mitte','Quergang West','Westfenster','Quergang West','Quergang Mitte','Beobachtung','Quergang Mitte','Quergang Ost','Oststeg',...heim]]
}

// Die Wagen fahren hinter einer abgetrennten Leitplanke zum Tor. Alle Hüllen
// und die Zeichenobjekte verwenden dieselbe Zeit und dieselbe Fahrspur.
export function lieferung(t){
 const h=4.5*Math.min(1,Math.max(0,(t-5.65)/1.6))
 function box(kind,x,y,z,w,h,d){
  return {kind,x,y,z,w,h,d,mat:'metal',left:x-w/2,right:x+w/2,low:y-h/2,high:y+h/2,back:z-d/2,front:z+d/2}
 }
 const teile=[box('Rolltor',-46,14.5-h/2,96,5.6,Math.max(.001,h),.24)]
 for(const z of [106,117]){
  const p=z-Math.min(t,11)*4.55
  if(p>71)teile.push(box('Werklaster',-46,11.56,p,2.64,3.12,7.4))
 }
 return teile
}

export function sonnrain(m,{P,L,W,Z,N,A,solid}){
 const boden=m.podeste=[],treppen=m.sonnrainTreppen=[],kanten=m.sonnrainKanten=[]
 const teile=(name,x,y,z,w,h,d,farbe=0x868780,stil=17,mat='concrete')=>
  solid(mat==='glass'?'sglass':'sbau',x,y,z,w,h,d,mat,{id:name,bau:true,farbe,stil})
 const deck=(name,x,z,y,phase,w,d)=>boden.push({name,x,z,y,phase,w,d,mat:'metal'})
 const punkt=(name,x,z,y,phase)=>P(name,x,z,y,phase)
 function raum(name,x,z,y,phase,w,d,innen=false,moebel='',h=3.7){
  const r=P(name,x,z,y,phase,w,d,innen,null,h)
  r.festeTore=true;r.sealed=true;r.sides={};r.inventar=moebel
  return r
 }
 function loch(name,seite,mitte,breite){
  const r=N[name],feld=r.sides[seite]??=[]
  feld.push([mitte-breite/2,mitte+breite/2])
 }
 const gang=(a,b,w=2.3)=>W(a,b,w,'indoor')
 function tuer(name,x,z,y,phase,von,nach,breit,b=1.9){
  const p=punkt(name,x,z,y,phase),id=p.door=m.doors.length
  const q={id,name,x,y:y+1.25,z,h:2.5,w:breit?b:.15,d:breit?.15:b,from:von,to:nach,phase,storm:false}
  solid('sdoor',x,q.y,z,q.w,q.h,q.d,'metal',{door:id})
  solid('swall',x,y+3.1,z,q.w,1.2,q.d)
  m.doors.push(q)
  return q
 }
 function gelaender(x,z,y,w,d,h=1.05){
  kanten.push({x,z,y,w,d,h})
  const quer=w>d
  for(const H of [.21,h*.59,h])teile('Handlauf',x,y+H,z,w,H===h?.083:.049,d,0x576467,6,'metal')
  const n=Math.ceil(Math.max(w,d)/2.35)
  for(let i=0;i<=n;i++){
   const v=i/n-.5
   teile('Pfosten',x+(quer?w*v:0),y+h/2,z+(quer?0:d*v),.086,h,.086,0x394d51,6,'metal')
  }
 }
 // Der Boden ist ein zusammenhängender Satz ebener Rechtecke. Schmale
 // Verbindungsgänge bleiben im selben Fussnetz wie die zugehörigen Räume.
 function verbindung(von,nach,w=3.1,innen=true,halt){
  const a=N[von],b=N[nach],quer=a.z===b.z,breite=quer?'w':'d',achse=quer?'x':'z',sign=Math.sign(b[achse]-a[achse])
  const an=a[achse]+sign*a[breite]/2,ab=b[achse]-sign*b[breite]/2,l=Math.abs(ab-an),mitte=(an+ab)/2
  const x=quer?mitte:a.x,z=quer?a.z:mitte,y=a.y,ph=b.phase
  if(a.inside)loch(von,quer?sign>0?'E':'W':sign>0?'S':'N',quer?z:x,w)
  if(b.inside)loch(nach,quer?sign>0?'W':'E':sign>0?'N':'S',quer?z:x,w)
  if(l>.001){
   deck(von+' – '+nach,x,z,y,ph,quer?l:w,quer?w:l)
   for(const s of [-1,1]){
    const xx=x+(quer?0:s*w/2),zz=z+(quer?s*w/2:0)
    if(halt==='Hoffenster'&&s===1){
     // Geschützte Südseite des Westaufstiegs. Die Nordseite des
     // Westfensters behält ihren schmalen, offenen Schusswinkel.
     const u=N[halt].x
     for(const [l,r] of [[an,u-1.95],[u+1.95,ab]])solid('swall',(l+r)/2,y+1.85,zz,r-l,3.7,.15)
     solid('swall',u,y+.4325,zz,3.9,.865,.15)
     solid('swall',u,y+3.38,zz,3.9,.64,.15)
     teile('Hoffenster',u,y+1.9625,zz,3.9,2.195,.055,0x9bbdc5,8,'glass')
    }else if(innen)solid('swall',xx,y+1.85,zz,quer?l:.15,3.7,quer?.15:l)
    else gelaender(xx,zz,y,quer?l:.088,quer?.088:l)
   }
   if(innen)solid('sroof',x,y+3.75,z,quer?l:w,.12,quer?w:l)
  }
  if(halt){gang(a,halt,w);gang(halt,b,w)}
  else gang(a,b,w)
 }
 // Zwischen den vier Ebenen ist die Treppenachse zugleich die Gehlinie
 // der Wachen. Neue Umgänge werden nach den alten Talpunkten angehängt.
 const zwischen=new Map(),ergaenzen=[]
 const breite=2.38,rand=breite/2
 function querwand(l,r,z,y,h=3.7){solid('swall',(l+r)/2,y+h/2,z,r-l,h,.18)}
 function laengswand(x,t,b,y,h=3.7){solid('swall',x,y+h/2,(t+b)/2,.18,h,b-t)}
 function decke(l,r,t,b,y){solid('sroof',(l+r)/2,y+3.82,(t+b)/2,r-l,.25,b-t)}
 function platte(name,l,r,t,b,y,ph){
  deck(name,(l+r)/2,(t+b)/2,y,ph,r-l,b-t)
  decke(l,r,t,b,y)
 }
 function lauf(von,i,x,z,dz,y,Y,ph){
  const p=punkt(von+' · Lauf '+i,x,z,y,ph),q=punkt(von+' · Austritt '+i,x,z+dz,Y,ph)
  W(p,q,breite,'stairs')
  treppen.push({a:p,b:q,breite,innen:true})
  return [p,q]
 }
 // Gerade Läufe folgen dem Kabelstollen und dem Werkstattflügel. Die
 // Seitenwände reichen vom Fundament bis zur obersten Decke. Eine fein
 // abgestufte, überlappende Untersicht schliesst auch am ersten Tritt.
 function treppe(von,nach){
  const a=N[von],b=N[nach],dir=Math.sign(b.z-a.z),ph=b.phase,x=a.x
  const start=a.z+dir*a.d/2,ende=b.z-dir*b.d/2,n=Math.abs(b.y-a.y)>9?3:2
  const dz=(ende-start-dir*1.8*(n-1))/n,liste=[a]
  loch(von,dir<0?'N':'S',x,breite);loch(nach,dir<0?'S':'N',x,breite)
  for(let i=0;i<n;i++){
   const z=start+i*(dz+dir*1.8),y=a.y+(b.y-a.y)*i/n,Y=a.y+(b.y-a.y)*(i+1)/n
   const [p,q]=lauf(von,i+1,x,z,dz,y,Y,ph)
   if(i){
    const u=z-dir*.9,l=punkt(von+' · Podest '+i,x,u,y,ph)
    platte(l.name,x-rand,x+rand,u-.9,u+.9,y,ph)
    gang(liste.at(-1),l);liste.push(l)
   }
   gang(liste.at(-1),p);liste.push(p,q)
   const nFelder=Math.ceil(Math.abs(Y-y)/.28)
   for(let j=0;j<nFelder;j++){
    const t=(j+.5)/nFelder
    teile('Stollendecke',x,y+(Y-y)*t+3.82,z+dz*t,breite+.08,.46,Math.abs(dz)/nFelder+.008,0x586362)
   }
  }
  for(const j of [-1,1])teile('Betonwange',x+j*(rand+.11),(a.y+b.y)/2+1.53,(start+ende)/2,.22,Math.abs(b.y-a.y)+4.96,Math.abs(ende-start),0x858f89)
  gang(liste.at(-1),b)
  zwischen.set(von,liste.slice(1).map(r=>r.name))
 }
 // Westkern mit gegenläufigen Treppen, durchgehender Kernwand und einem
 // Wartungsgang an der Aussenseite. Geschlossene Nischen nehmen die
 // Installationen auf, ohne den Lauf um das Wendepodest zu verengen.
 function westkern(von,nach,dz){
  const a=N[von],b=N[nach],x=a.x,y=a.y,Y=b.y,ph=b.phase
  const z=a.z-a.d/2,t=z-dz,X=x-2.88,U=x-5.76,l=U-rand,r=X+rand
  const [p,q]=lauf(von,1,x,z,-dz,y,y+4,ph),[u,v]=lauf(von,2,X,t,dz,y+4,Y,ph)
  const pause=punkt(von+' · Podest 1',x,t-.9,y+4,ph),kehre=punkt(von+' · Wende 1',X,t-.9,y+4,ph)
  gang(a,p);gang(q,pause);gang(pause,kehre);gang(kehre,u)
  loch(von,'N',x,breite);loch(nach,'W',b.z,breite)
  // Stahlbetonkern vom ersten Antritt bis zur Geschossdecke.
  for(const [xx,w] of [[x+rand+.12,.24],[x-1.44,.5],[X-rand-.12,.24]])
   teile('Treppenkern',xx,y+5.75,(z+t)/2,w,12.5,dz,0x798681)
  decke(X-rand,x+rand,t,z,Y)
  platte(pause.name,X-rand,x+rand,t-1.8,t,y+4,ph)
  querwand(X-rand,x+rand,t-1.8,y+4);querwand(X-rand,x+rand,t,y+7.7,4.05)
  for(const xx of [X-rand,x+rand])laengswand(xx,t-1.8,t,y+4)
  querwand(x-rand,x+rand,z,y+3.7,8.05)
  querwand(X-rand,X+rand,z,y,7.55)
  // Das obere Geschoss endet am Raum, nie auf der Wendefläche darunter.
  platte(von+' · Ausgang',l,r,z,z+2.6,Y,ph)
  platte(von+' · Installationsgang',l,U+rand,b.z+rand,z,Y,ph)
  platte(von+' · Brandschutz',l,b.x-b.w/2,b.z-rand,b.z+rand,Y,ph)
  laengswand(l,b.z-rand,z+2.6,Y);laengswand(r,z,z+2.6,Y)
  querwand(l,r,z+2.6,Y);querwand(U+rand,X-rand,z,Y)
  laengswand(U+rand,b.z+rand,z,Y)
  querwand(l,b.x-b.w/2,b.z-rand,Y);querwand(U+rand,b.x-b.w/2,b.z+rand,Y)
  querwand(X-rand,x+rand,t,y,3.55)
  // Feste Brandschutztür in der Wandtasche. Der lichte Durchgang bleibt
  // über die ganze Breite frei, auch bei quer laufenden Patrouillen.
  teile('Brandschutzsturz',b.x-b.w/2,Y+3.16,b.z,.24,1.08,breite,0x465451,6,'metal')
  ergaenzen.push(()=>{
   const reihe=[v,punkt(von+' · Kehre',X,z+1.3,Y,ph),punkt(von+' · Rücklauf',U,z+1.3,Y,ph),
    punkt(von+' · Installation',U,b.z,Y,ph),b]
   L(reihe,breite,'indoor')
   zwischen.set(von,[p,q,pause,kehre,u,...reihe.slice(0,-1)].map(o=>o.name))
  })
 }
 // Der erste und dritte Abstieg liegen auf derselben Achse, mit 6,67 m
 // lichter Geschossteilung. Zwei versetzte Durchgänge hinter dem Portal
 // verhindern den Durchblick selbst bei freigegebenem Fluchtweg.
 function werkstattkern(){
  const von='Wartungsschleuse',a=N[von],b=N.Treppenabsatz,x=a.x,X=x+2.88,z=12.25,t=17.55
  loch(von,'S',43.85,2);loch(b.name,'N',x,breite)
  platte('Kontrollgang',x-rand,45,8.5,z,36,6)
  laengswand(x-rand,8.5,z,36);laengswand(45,8.5,z,36)
  querwand(x+rand,45,z,36)
  teile('Kontrollsturz',43.85,39.16,8.5,2,1.08,.28,0x475952,6,'metal')
  const h=10/3
  const [p,q]=lauf(von,1,x,z,t-z,36,36-h,6),[u,v]=lauf(von,2,X,t,z-t,36-h,26+h,6)
  const nord=punkt(von+' · Podest 1',x,t+.9,36-h,6)
  const [w,f]=lauf(von,3,x,z,t-z,26+h,26,6)
  const sued=punkt(von+' · Podest 2',X,z-.9,26+h,6)
  // Der gestapelte Kern wird auf jeder Ebene nur an den Läufen geöffnet.
  for(const [xx,d] of [[x-rand-.12,.24],[x+1.44,.5],[X+rand+.12,.24]])
   teile('Werkstattkern',xx,32.5,(t+z)/2,d,15,t-z,0x827e71)
  decke(x-rand,X+rand,z,t,36)
  for(const [name,Z,y,dir] of [[nord.name,t,36-h,1],[sued.name,z,26+h,-1]]){
   platte(name,x-rand,X+rand,Z+dir*.9-.9,Z+dir*.9+.9,y,6)
   for(const xx of [x-rand,X+rand])laengswand(xx,Z+dir*.9-.9,Z+dir*.9+.9,y)
   querwand(x-rand,X+rand,Z+dir*1.8,y)
   querwand(x-rand,X+rand,Z,y+3.7,dir===1?36-y:35.5-y-3.7)
  }
  querwand(X-rand,X+rand,t,26,2*h-.45)
  querwand(x-rand,x+rand,t,29.7,2*h-3.7)
  platte('Werkstattflur',x-rand,x+rand,t,28,26,6)
  for(const xx of [x-rand,x+rand])laengswand(xx,t,28,26)
  ergaenzen.push(()=>{
   const hinten=punkt('Schleusentür',43.85,8.5,36,6),ecke=punkt('Werkstattkontrolle',43.85,10.3,36,6)
   const antritt=punkt('Werkstattabstieg',x,10.3,36,6)
   const n=punkt(von+' · Wende 1',X,nord.z,nord.y,6),s=punkt(von+' · Wende 2',x,sued.z,sued.y,6)
   L([a,hinten,ecke,antritt,p],2,'indoor');L([q,nord,n,u],2,'indoor');L([v,sued,s,w],2,'indoor');gang(f,b)
   zwischen.set(von,[hinten,ecke,antritt,p,q,nord,n,u,v,sued,s,w,f].map(o=>o.name))
  })
 }
 // Hof und Werkstatt. Die Lastwagen benutzen nur die abgetrennte rechte Spur.
 raum('Festungstor',-52,120,10,1,25,14)
 raum('Lieferhof',-52,105,10,1,25,16)
 raum('Verteilervorplatz',-52,92,10,2,19,10,true)
 loch('Verteilervorplatz','S',-52,40);loch('Verteilervorplatz','N',-46,6)
 // Eine durchlaufende, in den Hang eingelassene Front, unabhängig von den
 // einzelnen Treppenachsen. Der Lieferstollen ist vom Personalweg getrennt.
 for(const [l,r] of [[-85,-54.15],[-49.85,-49],[-43,115]])
  teile('Bunkerfront',(l+r)/2,13.22,97,r-l,6.44,.66,0x777e77)
 teile('Portalsturz',-52,14.66,97,4.3,3.56,.66,0x68736e)
 teile('Torkopf',-46,15.72,97,6,1.44,.66,0x68736e)
 for(const x of [-54.31,-49.69])teile('Portallaibung',x,11.52,98.51,.32,3.04,3.04,0x636e68)
 teile('Personalportal',-52,13.05,98.65,4.95,.34,3.3,0x555e5b)
 teile('Vordach Laderampe',-48.75,16.19,99.33,21.5,.52,4.88,0x505b59)
 teile('Felssockel',15,2.5,49.5,200,14.94,95,0x525f58)
 teile('Hangabschluss',15,28.48,95.15,200,24.1,3.25,0x5c6a60)
 teile('Hangdecke',15,40.44,49.53,200,1.08,94.94,0x616e59)
 teile('Flankenwand',-84.7,25,49.5,.6,30,95,0x52635b)
 for(const [t,b] of [[2,69.6],[74.4,97]])teile('Flankenwand',114.7,25,(t+b)/2,.6,30,b-t,0x52635b)
 teile('Stollensturz',114.7,27.22,72,.6,25.56,4.8,0x52635b)
 for(const [l,r] of [[-85,-17],[17,115]])teile('Talseite',(l+r)/2,25,2.74,r-l,30,.64,0x596561)
 teile('Beobachtungsfundament',0,22.7,1.95,34,26.1,.8,0x53605b)
 teile('Verbunddecke',0,40,4.8,34,.54,5,0x697771)
 teile('Felsfalz West',-17.23,37.9,1,.45,4.5,3.7,0x68736c)
 teile('Felsfalz Ost',17.23,37.9,1,.45,4.5,3.7,0x68736c)
 gang('Festungstor','Lieferhof');gang('Lieferhof','Verteilervorplatz')
 raum('Pförtnerloge',-59,103,10,1,6,6,true,'schrankW24')
 loch('Pförtnerloge','E',103,2);loch('Pförtnerloge','N',-59,3.85)
 teile('Schreibtisch',-59.62,10.43,100.88,2.05,.86,.8,0x8f7457,19,'wood')
 teile('Bürostuhl',-60.18,10.46,102.23,.54,.92,.55,0x435151,6,'metal')
 teile('Fensterbank',-59,10.43,100,3.85,.86,.17)
 teile('Kontrollfenster',-59,11.7,100,3.85,1.68,.045,0x9fc7cb,8,'glass')
 teile('Sturz',-59,13.12,100,3.85,1.16,.17)
 punkt('Logentür',-56,103,10,1);L('Pförtnerloge|Logentür|Lieferhof',1.9,'indoor')
 for(const [x,z,w,d,h] of [[-64.43,112,.22,30,3.8],[-52,127,25,.25,4.2],[-39.56,112,.21,30,4]]){
  teile('Hofmauer',x,10+h/2,z,w,h,d)
 }
 for(const x of [-49,-43]){
  teile('Fahrbahntrennung',x,10.76,111,.42,1.52,31,0x7a7e77)
  for(let z=97;z<127;z+=5.8)teile('Torbogen',x,12.7,z,.48,5.4,.5,0x4c5959)
 }
 teile('Vordach',-52,15.47,116.5,25,.36,21)
 for(const x of [-49.27,-42.73])teile('Torwange',x,12.55,96,1,5.1,2)
 teile('Sturz',-46,15.31,96,7.8,1.72,2)
 // An der markierten Querung liegt der Fussweg auf der Hofplatte. Die
 // Fahrbahn beginnt erst an deren Nordkante, ohne zweite Decke im Hof.
 deck('Materialstollen',-46,77,10,2,6,20)
 teile('Stollenabschluss',-46,12.38,67,6.2,4.76,.24,0x354545)
 teile('Galeriedach',-46,14.9,81,6.24,.32,28,0x525b5b)
 for(const x of [-49,-43]){
  for(const [a,b] of [[67,90.45],[93.55,95]])teile('Stollenwange',x,12.37,(a+b)/2,.24,4.74,b-a,0x475854)
  teile('Querungssturz',x,13.97,92,.24,1.54,3.1,0x475854)
 }
 teile('Sockel Eingangshalle',-55.25,10.63,87.12,12.5,1.26,.19,0x4e6861)
 for(const seite of [-1,1]){
  gelaender(-52+seite*11,97,10,3,.09)
  for(const z of [88.725,95.275])gelaender(-52+9.5*seite,z,10,.09,3.45)
 }
 raum('Werkzeugausgabe',-68,92,10,2,11,8,true,'spindS18 spindS34 regalW25')
 verbindung('Verteilervorplatz','Werkzeugausgabe')
 raum('Werkzeuglager',-76.5,92,10,2,6,8,true,'regalW32 kofferN70 regalW73')
 loch('Werkzeugausgabe','W',93,1.9);loch('Werkzeuglager','E',93,1.9)
 tuer('Lagertür',-73.5,93,10,2,'Werkzeugausgabe','Werkzeuglager',false)
 L('Werkzeugausgabe|Lagertür|Werkzeuglager',1.9,'indoor')
 teile('Durchreiche',-70.85,10.5,90.5,3.23,1,.78,0x4a655f,6,'metal')
 raum('Treppenfuss',-68,77,10,2,4.8,3,true)
 verbindung('Werkzeugausgabe','Treppenfuss',2.9)
 raum('Verteilerpodest',-68,58,18,2,5.7,3,true)
 raum('Verteiler West',-53,58,18,2,6,4,true,'steuerW49')
 raum('Werkpodest',-53,37,26,2,6.4,4,true)
 raum('Wartungsraum',-33,37,26,2,10,6,true,'werkbankE41 reifenS30 motorW80')
 raum('Westschleuse',-33,13,36,2,7,5,true,'telefonN21')
 westkern('Treppenfuss','Verteilerpodest',7.1)
 verbindung('Verteilerpodest','Verteiler West',2.85)
 westkern('Verteiler West','Werkpodest',7.6)
 verbindung('Werkpodest','Wartungsraum',3.1)
 treppe('Wartungsraum','Westschleuse')

 raum('Garderobe',-14,13,36,2,8,6,true,'spindS20 spindS40 spindS60 mantelS83 bankN24')
 raum('Waschraum',-7.5,13,36,2,5,6,true,'badN50 waescheE40')
 verbindung('Garderobe','Waschraum',1.9)
 // Ostlinie. Der Steg kreuzt das Becken, der Verteiler hat zwei versetzte Türen.
 raum('Kabelzugang',-17,92,10,2,9,7,true,'kabelW29 steuerE26 schrankS72')
 verbindung('Verteilervorplatz','Kabelzugang',2.7)
 raum('Pumpenraum',-17,58,18,2,14,10,true,'rohrN44 steuerN76')
 treppe('Kabelzugang','Pumpenraum')
 for(const x of [-20.95,-13.05])teile('Pumpensockel',x,18.69,55.04,2.34,1.38,2.45,0x36565a,6,'metal')
 raum('Gittersteg',9,58,18,2,4,4,true)
 verbindung('Pumpenraum','Gittersteg',2.9,false)
 boden.at(-1).name='Gittersteg'
 // Der Lauf liegt im Maschinenraum. Die seitlichen Brüstungen lassen den
 // Blick hinunter zum Pumpsumpf zu, der Schacht selbst ist nicht begehbar.
 for(const z of [52,64])teile('Installationsschacht',-1.5,18.8,z,17.3,7.5,.42,0x687573)
 for(const x of [-10,7])for(const z of [54.275,61.725])teile('Schachtabschluss',x,18.8,z,.26,7.5,4.55)
 teile('Schachtboden',-1.5,15.06,58,17,.32,12,0x45625e)
 teile('Pumpendecke',-1.5,22.44,58,17.3,.28,12.2,0x616e6b)
 for(const x of [-10,7])teile('Stegsturz',x,22.05,58,.24,.92,2.91)
 raum('Kabelkammer',9,35,26,2,8,6,true,'kabelW21 steuerN66')
 raum('Wendepodest',24,35,26,2,6,5,true,'kofferS60')
 // Die Nordwand schliesst bündig an den Wartungsgang an. Die
 // Treppenschwelle an der Südseite bleibt dabei auf z=11,5.
 raum('Ostschleuse',24,9.5,36,2,6,4,true,'telefonE57')
 treppe('Gittersteg','Kabelkammer')
 verbindung('Kabelkammer','Wendepodest')
 treppe('Wendepodest','Ostschleuse')
 raum('Kabelverteiler',-36,58,18,2,12,9,true,'schrankS82 steuerN16')
 for(const [x,z,r,k,s,v] of [[-42,60,'Verteiler West','West','W',-50],[-30,56,'Pumpenraum','Ost','E',-24]]){
  loch('Kabelverteiler',s,z,2);loch(r,s==='W'?'E':'W',58,3.15)
  if(k==='West')N[r].sides.E=[[56.4,60]]
  else N[r].sides.W=[[55.8,59.5]]
  const f='Verteiler '+k+' Tür',u='Kabelweg '+k
  tuer(f,x,z,18,2,'Kabelverteiler',r,false,2)
  const b=punkt(u,(x+v)/2,z,18,2)
  deck(u,b.x,58,18,2,Math.abs(x-v),6.8)
  for(const Z of [54.6,61.4])solid('swall',b.x,19.85,Z,Math.abs(x-v),3.7,.15)
  solid('sroof',b.x,21.75,58,Math.abs(x-v),.15,6.8)
  gang(r,b);gang(b,f);gang(f,'Kabelverteiler')
 }
 teile('Kabelwand',-36,19.73,55.5,.47,3.46,3.8)
 teile('Kabelwand',-36,19.73,60.5,.47,3.46,3.8)

 // Jede Innenkante wird genau einmal gebaut. Der hintere Quergang ist
 // durchgehend drei Meter tief. Die Mitte des Leitstands bleibt schussfest.
 for(const [code,name,l,t,w,d] of plattform){
  if('fghijk'.includes(code))continue
  const r=raum(name,l+w/2,t+d/2,36,3,w,d,code!=='e',code==='d'?'regalN68':code==='b'?'aktenN68':'')
  r.code=code;r.roomName=name;N['2'+code]=r
  if(r.inside)for(const s of 'NESW')loch(name,s,s==='N'||s==='S'?r.x:r.z,40)
 }
 // Die Oberkante des Ziels ist als eigener Punkt vor der Bediennische geführt.
 punkt('Beobachtung',0,-1.4,36,3);punkt('Pult',adlerBediener.x,adlerBediener.z,36,3)
 punkt('Quergang West',-14,6,36,3);punkt('Quergang Mitte',0,6,36,3);punkt('Quergang Ost',14,6,36,3)
 punkt('Ostknick',14,9,36,2)
 for(const [code,name,l,t,w,d] of plattform.slice(5)){
  deck(name,l+w/2,t+d/2,36,3,w,d);solid('sroof',l+w/2,39.76,t+d/2,w,.13,d)
 }
 deck('Fensterfalz',-10.75,-3,36,3,12.5,1)
 deck('Fensterfalz',7.75,-3,36,3,6.5,1)
 const quer=(l,r,z,h=3.7,u=0)=>solid('swall',(l+r)/2,36+u+h/2,z,r-l,h,.2)
 const laengs=(x,t,b,h=3.7,u=0)=>solid('swall',x,36+u+h/2,(t+b)/2,.2,h,b-t)
 for(const [x,l,r,z] of [[-14,-16.76,-12.82,-2.5],[0,-1.95,1.95,-3.5],[14,12.8,16.76,-2.5]]){
  quer(l,r,z,.54)
  if(x!==14)quer(l,r,z,1.04,2.66)
  else gelaender((l+r)/2,z,36,r-l,.07,.66)
 }
 quer(-17,-16.76,-2.5);quer(-12.82,-4.5,-2.5);quer(4.5,12.8,-2.5);quer(16.76,17,-2.5)
 quer(-4.5,-1.95,-3.5);quer(1.95,4.5,-3.5)
 // Stirnseitige Betonwangen begrenzen das Kreuzfeuer in die jeweils
 // gegenüberliegende Bucht auch dicht an der Brüstung.
 for(const s of [-1,1]){
  laengs(s*12.87,-4.8,-2.5)
  laengs(s*1.95,-6.05,-3.5)
 }
 for(const x of [-17,17])laengs(x,-2.5,x===17?4.5:7.5)
 for(const x of [-11,11]){
  laengs(x,-2.5,-1);laengs(x,1,2.5);laengs(x,-1,1,1.2,2.5)
 }
 for(const s of [-1,1]){
  const x=s*4.5
  laengs(x,-3.5,-2.17);laengs(x,-.27,3.5)
  tuer('Seitentür '+(s===1?'Ost':'West'),x,-1.22,36,3,s===1?'Gerätebucht Ost':'Kartenraum West','Leitstand',false)
  for(const [a,b] of [[4.5,6.4],[8.7,12.65],[15.35,17]])quer(s===1?a:-b,s===1?b:-a,2.5)
  for(const [a,b] of [[6.4,8.7],[12.65,15.35]])quer(s===1?a:-b,s===1?b:-a,2.5,1.1,2.6)
 }
 for(const [l,r] of [[-4.5,-3.7],[-1.4,.7],[3.9,4.5]])quer(l,r,3.5)
 quer(.5,4.5,0);quer(-3.7,-1.4,3.5,1.1,2.6);quer(.7,3.9,3.5,1.1,2.6)
 quer(-17,-15.5,7.5);quer(-12.5,12.5,7.5)
 teile('Predator-Pult',2.5,36.5,.83,2.3,1,.89,0x294443,6,'metal')
 teile('Sichtgeräte',2.5,37.37,.66,2.22,.78,.36,0x20282c,6,'metal')
 // Eine flache Unterlage links vom mittleren Fenster. Der Koffer gehört
 // zum jeweiligen Spielstand und ist keine zusätzliche feste Einrichtung.
 const ablage={id:leitstandId,raum:'Leitstand',waffe:'m82',x:-3.16,y:N.Leitstand.y+.032,z:-2.89,
  winkel:0,boden:N.Leitstand.y,phase:N.Leitstand.phase,typ:'waffe'}
 m.waffenorte??={}
 m.waffenorte[leitstandId]=ablage
 m.spots[leitstandId]=[ablage.x,ablage.y+.106,ablage.z]
 deck('Garderobengang',-14,8.75,36,2,3,2.5);loch('Garderobe','N',-14,3)
 for(const x of [-15.5,-12.5])laengs(x,7.5,10)
 solid('sroof',-14,39.75,8.75,3,.15,2.5)
 deck('Kabelstollen',16.75,9,36,2,8.5,3);loch('Ostschleuse','W',9,3)
 quer(12.5,21,10.5);laengs(12.5,7.5,10.5)
 solid('sroof',16.75,39.75,9,8.5,.15,3)
 gang('Garderobe','Quergang West')
 L('Ostschleuse|Ostknick|Quergang Ost',2.8,'indoor')
 L('Westfenster|Quergang West|Quergang Mitte|Quergang Ost|Oststeg',2.8,'indoor')
 punkt('Leitstandzugang',-2.55,4.25,36,3)
 punkt('Funkplatz',-2.55,1.55,36,3)
 punkt('Pultzugang',2.5,4.25,36,3)
 L('Quergang Mitte|Leitstandzugang|Funkplatz|Beobachtung',2,'indoor')
 L('Quergang Mitte|Pultzugang|Pult',2,'indoor')
 gang('Leitstand','Beobachtung');gang('Funkplatz','Pult')
 for(const [raum,seite,ort,ziel] of [['Kartenraum West','West','Westfenster',-1],['Gerätebucht Ost','Ost','Oststeg',1]]){
  const hinten='Vorraum '+seite
  punkt(hinten,ziel*7.55,4,36,3)
  gang(raum,ort);gang(raum,hinten);gang(hinten,'Quergang '+seite)
  gang(raum,'Seitentür '+seite);gang('Seitentür '+seite,'Beobachtung')
 }
 for(const [code,x,z,count,task] of adlerAtlas.detail[0].posts)m.posts.push({x,y:36,z,phase:2,count,task,room:N['2'+code].name})
 // Das obere Band liegt nördlich der Ostschleuse. An der Abzweigung bleibt
 // die Trennwand durchgehend bis zum verriegelten Portal erhalten.
 deck('Wartungsgang',28,6,36,6,22,3)
 quer(17,39,4.5);quer(15.5,21,7.5);quer(27,39,7.5)
 solid('sroof',28,39.75,6,22,.15,3)
 raum('Wartungsschleuse',42,6,36,6,6,5,true)
 loch('Wartungsschleuse','W',6,2.6)
 const tor=tuer('Personalportal',39,6,36,6,'Wartungsgang','Wartungsschleuse',false,2.6)
 tor.sonnrain=true;m.wartung=tor.id
 gang('Quergang Ost','Personalportal');gang('Personalportal','Wartungsschleuse')
 raum('Treppenabsatz',42,30,26,6,5,4,true)
 raum('Werkstattfenster',60,30,26,6,7,5,true,'steuerN37')
 raum('Prüfgalerie',60,51,18,6,6,4,true)
 raum('Hallenpodest',75,51,18,6,6,4,true)
 raum('Hallenabgang',75,72,10,6,5,4,true)
 raum('Eingang Fahrzeughalle',87,72,10,6,5,5,true)
 werkstattkern()
 verbindung('Treppenabsatz','Werkstattfenster')
 treppe('Werkstattfenster','Prüfgalerie')
 verbindung('Prüfgalerie','Hallenpodest')
 treppe('Hallenpodest','Hallenabgang')
 verbindung('Hallenabgang','Eingang Fahrzeughalle')
 loch('Eingang Fahrzeughalle','E',72,4.7)
 // Die Wartungsbucht hat einen eigenen Einfahrtstollen im Norden. Der
 // Hallenboden unter dem Fenster ist Teil der zusammenhängenden Prüfspur.
 const halle=(id,x,y,z,w,h,d)=>solid('sbau',x,y,z,w,h,d,'metal',{id,bau:true,modell:true})
 deck('Prüfstand',100.25,72,10,6,21.5,36)
 deck('Hallenbucht',94.5,50,10,6,33,8)
 deck('Einfahrt',82.5,59,10,6,9,10)
 for(const i of [-1,1]){
  deck('Torbereich',88.25,72+i*10.25,10,6,2.5,15.5)
  loch('Eingang Fahrzeughalle',i<0?'N':'S',88.25,2.5)
  teile('Prüfstand Torwange',111,12.8,72+i*10.2,.34,5.6,15.6)
  if(i>0)teile('Hallenwand',87,12.8,82.25,.24,5.6,15.5)
  else teile('Hallenwand',87,12.8,66.75,.24,5.6,5.5)
  for(const x of torrahmen)halle('Binder Prüfstand',x+374,11.86,70.2+i*5.01,.44,3.72,.456)
 }
 // Das Nordende steht offen zur hohen Einfahrtsbucht. Die Laufkatze
 // wird von den seitlichen Pfeilern im Werkstattgeschoss getragen.
 teile('Sturz Prüfstand',111,15.02,72,.36,1.25,4.81)
 teile('Dach Prüfstand',99,15.73,72,24,.26,36,0x5c6a66)
 teile('Hallenabschluss',99,12.8,90,24,5.6,.35)
 deck('Lieferzufahrt',119,72,10,6,16,4.8)
 for(const i of [-1,1])teile('Fahrstollen',119,12.22,72+i*2.4,16,4.44,.19,0x475b53)
 teile('Stollendach',119,14.49,72,16,.21,4.84)
 teile('Fahrzeugtor',127,12.22,72,.24,4.44,4.8,0x4d6f61,6,'metal')
 halle('Werkstatttor',108.9,12.83,50,.28,5.66,6.64)
 teile('Sperrtor Einfahrt',94.5,15.88,46,33,11.76,.28,0x56645f)
 teile('Dach Einfahrt',94.5,21.88,50,33,.26,8)
 teile('Wange Einfahrt',111,15.88,50,.28,11.76,8)
 teile('Einfahrtsturz',99,18.71,54,24,6.22,.25)
 teile('Einfahrtsturz',82.5,18.71,54,9,6.22,.28,0x4b5d54)
 for(const [z,d] of [[47.5,3],[53.5,1]])teile('Wange Einfahrt',78,15.88,z,.24,11.76,d)
 loch('Hallenpodest','E',51,3.6)
 for(const z of [49.5,52.5])teile('Balkonbrüstung',78,18.4,z,.21,.8,.6)
 teile('Hallenfundament',78,14,51,.24,8,4.1)
 for(const [x,z,w,d] of [[82.5,64,9,.25],[78,59,.25,10]])teile('Sockelwand',x,12.8,z,w,5.6,d)
 teile('Buchtdecke',82.5,15.73,59,9,.26,10)
 halle('Transporter Prüfstand',91,11.37,67,6.6,2.74,2.35)
 halle('Werkstattwagen',wagen.x+374,11.54,wagen.z+212,6.55,2.22,2.36)
 for(const dx of [-2.12,1.28,2.18])halle('Radkasten',wagen.x+374+dx,10.45,wagen.z+212,.95,.9,2.52)
 // Die Prüfgalerie und das Werkstattfenster münden in zwei geschlossene
 // Arbeitsräume. Keine äussere Öffnung zeichnet den Treppenlauf nach.
 loch('Prüfgalerie','S',60,4.41)
 teile('Prüfbrüstung',60,18.46,53,4.41,.92,.18)
 teile('Buchtboden',60,15.3,57,12,.42,8)
 teile('Buchtdecke',60,21.83,57,12,.28,8)
 teile('Buchtrückwand',60,18.6,61,12,6.4,.23)
 for(const i of [-1,1]){
  teile('Buchtwange',60+i*6,18.6,57,.22,6.4,8)
  teile('Buchtrahmen',60+i*4.1,18.6,53,3.8,6.4,.23)
  teile('Werkstattwange',63.65,27.75,30+i*5.25,.25,5.6,6.3)
 }
 teile('Buchtsturz',60,21.33,53,4.41,.83,.2)
 teile('Buchtfundament',60,16.63,53,4.41,2.74,.2)
 teile('Werkstattsturz',63.65,30.11,30,.25,.84,4.2)
 teile('Werkstattsockel',63.65,25.5,30,.25,1,4.2)
 loch('Werkstattfenster','E',30,4.2)
 for(const [y,h,glas] of [[26.46,.92,false],[27.79,1.74,true],[29.18,1.04,false]])
  teile('Werkstattglas',63.5,y,30,.1,h,4.2,glas?0x91c4d2:0x636b62,glas?8:17,glas?'glass':'concrete')
 const fuehrung=pfad=>pfad.flatMap((ort,i)=>{
  if(ort==='Beobachtung')return ['Leitstandzugang','Funkplatz',ort,'Funkplatz','Leitstandzugang']
  if(ort==='Wartungsschleuse')return ['Personalportal',ort,...zwischen.get(ort)]
  return [ort,...zwischen.get(ort)||[]]
 }).join('|')

 A('A Westfenster','Westfenster');A('B Leitstand','Leitstand');A('C Oststeg','Oststeg')
 A('Obere Wartungsschleuse','Wartungsschleuse')
 // Erst nach den Talbauten anhängen. Alte Wegpunkte und die laufenden
 // Scheibennummern in gespeicherten Schäden behalten ihre Zuordnung.
 return function anschliessen(){
  punkt('Hoffenster',-27.1,13,36,2)
  verbindung('Westschleuse','Garderobe',3.1,true,'Hoffenster')
  // Verglaster Blick in den internen Transformatorenhof. Dessen
  // Rückwand trennt den Gang sicher vom nördlichen Aussengelände.
  teile('Trafohof',-26.9,36.67,20,5.95,6.24,.23,0x576764)
  for(const x of [-29.89,-23.96])teile('Trafowand',x,36.67,17.27,.21,6.24,5.54)
  teile('Trafoboden',-26.9,33.62,17.27,6,.25,5.54)
  punkt('Pultwinkel',-.18,2.45,36,3)
  L('Beobachtung|Pultwinkel|Pult',1.22,'indoor')
  for(const anschluss of ergaenzen)anschluss()
  Z('Festungstor','Eingang Fahrzeughalle',...adlerAtlas.paths.map(fuehrung))
 }
}
