// Haupttreppe und Waschhaus haben dieselbe Geschosshöhe. Die Platten an
// den Wenden sind echte Böden. Unter den Läufen bleibt der Luftraum offen.
export function mietshaus(m,{P,K,W,L,A,solid}){
 const wohnung=K(1,0,0,12,[['Treppe 3. OG','i','W',1.36],['Hoftreppe','h','S',1.45],['Balkontür','b','N',1.09,.828]])
 A('Wohnküche',wohnung.a);A('Schlafzimmer',wohnung.c)
 wohnung.i.mat=wohnung.j.mat='concrete'
 // Der bisher geschlossene Alkoven ist der Korrekturplatz, das Aussenpodest öffnet sich zur Küche.
 wohnung.e.roomName=wohnung.e.name='Korrekturplatz'
 for(const d of m.doors)if(d.to==='Loggia')d.name=d.to=wohnung.e.name
 wohnung.e.inventar='pultW35 regalS34 stuhlW74';A('Korrekturplatz',wohnung.e)
 const galerie=P('Loggia',5.6,-1.145,12,1,11.19,2.29,false,'balkon')
 galerie.inventar='pflanzeW57 stuhlN49';galerie.mat='tile'
 P('Balkonplatz',10.541,-1.145,12,1)
 wohnung.b.inventar='kuecheN43 stuhlS76'
 L('Balkontür|Balkonplatz|Loggia',1.28,'indoor')
 wohnung.h.mat='metal'
 wohnung.h.window='E'
 m.schutz??=[]
 m.stiegen=[]
 const schutz=(x,y,z,w,h,d)=>m.schutz.push({x,y,z,w,h,d,klang:'stairs'})
 const block=(teil,x,y,z,w,h,d,mat='concrete')=>solid(teil==='glas'?'sglass':'swall',x,y,z,w,h,d,mat,{zuerich:teil})
 const rand=(x,y,z,w,h,d)=>block('putz',x,y,z,w,h,d)
 m.rails.push([0,-2.259,11.16,-2.259,12],[0,-2.259,0,0,12],[11.16,-2.259,11.16,0,12])
 block('putz',10.54,15.045,0,1.09,1.51,.17)
 block('decke',5.57,15.896,-1.179,11.42,.186,2.423)
 for(const x of [.105,5.581,11.03])block('stahl',x,13.909,-2.194,.082,3.84,.082,'metal')
 m.schutz.push({x:5.6,y:13.77,z:-1.104,w:11.31,d:2.401,h:4.07,klang:'street'})
 function treppe(hof){
  const art=hof?'Hof':'Haus',x=hof?18.895:-2.07,z=hof?14.05:10.56,sign=hof?1:-1
  const an=z+sign*1.05,ab=an+sign*3.48,wende=ab+sign*.98
  const mat=hof?'metal':'concrete'
  schutz(x,8,(z+wende)/2,4.34,16.5,7.91)
  const anzeige=y=>(hof?'Hofstiege':'Treppenhaus')+' · '+(y%4?'Zwischenpodest':y?y/4+'. OG':'EG')
  const punkt=(name,X,Z,y)=>Object.assign(P(name,X,Z,y,2),{mat,anzeige:anzeige(y)})
  const flaeche=(name,y,Z,d)=>{
   const r=P(name,x,Z,y,2,4.14,d,false,'podest')
   r.mat=mat;r.inventar='';r.stiege=art;r.anzeige=anzeige(y)
   return r
  }
  const gang=(a,b)=>W(a,b,1.53,'indoor')
  const lauf=(X,von,bis,y)=>{
   const a=punkt(art+' Antritt '+y,X,von,y),b=punkt(art+' Austritt '+(y-2),X,bis,y-2)
   const k=W(a,b,1.68,'stairs')
   k.zuerich=art
   const r=[X-.84,X+.84,Math.min(von,bis),Math.max(von,bis),'z',von<bis?y:y-2,von<bis?y-2:y,12]
   m.ramps.push(r)
   m.stiegen.push({a,b,hof,breite:1.68,zahl:12})
   return [a,b]
  }
  let ende
  for(let y=12;y>=0;y-=4){
   const deck=flaeche(art+'flur '+y,y,z,2.1)
   const links=punkt(hof?'Dienstabsatz '+y:y===12?'Treppenkopf':y===8?'Absatz 2':y===4?'Absatz 1':'Treppenauge',x-.97,z,y)
   const rechts=punkt(!hof&&!y?'Haustür':art+' Türseite '+y,x+.97,z,y)
   gang(links,deck);gang(deck,rechts)
   if(ende)gang(ende,rechts)
   if(y===12)gang(hof?'Hoftreppe':'Treppe 3. OG',hof?links:rechts)
   if(!y)break
   const [a,b]=lauf(x-.97,an,ab,y),[c,d]=lauf(x+.97,ab,an,y-2)
   const plate=flaeche(art+'wendepodest '+(y-2),y-2,wende,1.96)
   const l=punkt(art+' Wende '+y,x-.97,wende,y-2)
   const r=punkt(hof&&y===8?'Wäschesteg':!hof&&y===12?'Treppenfenster':art+' Fenster '+y,x+.97,wende,y-2)
   if(hof&&y===8)A('Hofabsatz',l)
   gang(links,a);gang(b,l);gang(l,plate);gang(plate,r);gang(r,c)
   ende=d
  }
  // Nordfenster im Treppenkern, zum Hof die offene, abgestützte Metallstiege.
  m.rails.push([x+.13,an,x+1.87,an,12],[x-1.87,an,x-.13,an,0])
  const front=ab+sign*1.96,back=z-sign*1.05,mitte=(front+back)/2
  block('decke',x,15.99,mitte,4.32,.26,7.75)
  if(hof){
   for(const sx of [-1,1])for(const Z of [back,an,ab,front])block('stahl',x+sx*2.018,7.94,Z,.116,15.94,.121,'metal')
   for(let y=0;y<=12;y+=4){
    // Auf der Hausseite ist je Geschoss eine Türe. Die obere Wohnung nutzt das Atlasblatt.
    if(y<12)block('diensttuer',x,y+1.21,back+.038,1.28,2.42,.082,'metal')
    for(const sx of [-1,1])if(y||sx<0)m.rails.push([x+sx*2.02,back+.14,x+sx*2.02,an,y])
    if(y===12)break
    for(const sx of [-1,1])m.rails.push([x+sx*2.02,ab,x+sx*2.02,front,y+2])
    m.rails.push([x-2.02,front,x+2.02,front,y+2])
   }
   return
  }
  rand(x-2.07,7.96,mitte,.25,15.92,7.54)
  rand(x+2.07,5.98,mitte,.2,11.96,7.54)
  // Über der obersten Wohnungsschwelle ist ein Sturz. Nördlich des Lichtschachts schliesst die Fassade.
  rand(x+2.07,13.92,(front+8.12)/2,.19,3.84,8.12-front)
  rand(x+2.07,15.09,z,.16,1.5,1.4)
  for(const sx of [-1,1])rand(x+sx*1.766,7.94,front,.61,15.88,.36)
  let kante=0
  for(const y of [2,6,10]){
   rand(x,(kante+y+.66)/2,front,2.93,y+.66-kante,.35)
   block('glas',x,y+1.91,front,2.93,2.5,.14,'glass');kante=y+3.16
  }
  rand(x,(kante+15.89)/2,front,2.93,15.89-kante,.35)
  rand(x,9.11,back,4.16,13.54,.21)
  for(const sx of [-1,1])block('glas',x+sx*1.52,1.17,back,1.1,2.34,.09,'glass')
  for(let y=4;y<=12;y+=4)block('haustuer',x+.63,y+1.155,back-.112,1.05,2.31,.065,'wood')
 }
 treppe(false);treppe(true)
 const wind=P('Windfang',-2.07,13.275,0,2,4.14,3.33,false,'eingang')
 wind.inventar='';wind.mat='tile'
 schutz(-2.07,1.66,13.27,4.25,3.32,3.6)
 for(const x of [-4.14,0])rand(x,1.57,13.27,.185,3.14,3.33)
 block('decke',-2.07,3.18,13.27,4.33,.22,3.33)
 const brief=P('EG · Briefkästen',-2.35,18.95,0,2,4.7,8,true,null,3.3)
 brief.inventar='briefE51';brief.mat='tile'
 A('Briefkästen',brief)
 const keller=P('Kellerflur',-7.575,18.95,0,2,5.75,3.7,true,null,3.08)
 keller.inventar='rohrN36 kisteS55';keller.sealed=true
 const w=P('Waschküche',-14.4,18.95,0,2,7.9,6.5,true,null,3.13)
 w.entry=1.36
 W(brief,keller,1.95);W(keller,w,1.87)
 P('Hoftor',-2.35,25.6,0,2);P('Hofgang',-3.6,38,0,2);P('Velounterstand',-17,59,0,2)
 P('Servicetür',23.82,14.05,0,2);P('Trockenplatz',23.82,28,0,2)
 P('Spielhof',26,56,0,2,23,17);P('Gemeinschaftshof',-17,80,0,2,45,33)
 L('Hausflur 0|Windfang|Briefkästen',1.9,'indoor')
 L('Briefkästen|Hoftor|Hofgang|Velounterstand|Gemeinschaftshof|Spielhof',6,'walk')
 L('Hof Türseite 0|Servicetür|Trockenplatz|Spielhof',3.7,'walk')
 L('Spielhof|Hofgang',4,'walk')
 schutz(-2.35,1.85,29.7,6.6,3.7,14.1)
 block('dach',-2.35,3.72,29.7,7.1,.22,14.1)
 for(const s of [-1,1])for(const t of [24,29.4,35.9])block('stahl',-2.35+s*3.22,1.85,t,.204,3.7,.205,'metal')
}

// Die Strasse besteht aus Parzellen, ihre Hoffassaden bilden die Ränder der Wege.
// N/E/S/W ist die Seite der belegten Laden- oder Wohnfront.
export function strassenzug(m,{solid,W,P,L}){
 const bauteil=(teil,x,y,z,w,h,d,mat='concrete',extra={})=>solid(teil==='glas'?'sglass':'swall',x,y,z,w,h,d,mat,{zuerich:teil,...extra})
 const glas=(x,y,z,w,h,d)=>bauteil('glas',x,y,z,w,h,d,'glass')
 const putz=(x,y,z,w,h,d)=>bauteil('putz',x,y,z,w,h,d)
 const schutz=(x,y,z,w,h,d)=>m.schutz.push({x,y,z,w,h,d,klang:'street'})
 // Das Fenster sitzt neben dem TV. Kein zweiter Quader hinter dem Glas.
 const zimmer=m.nodes.Wohnzimmer
 zimmer.sides.N=[[.18,2.12]]
 putz(1.15,12.46,0,1.94,.92,.18);glas(1.15,13.83,0,1.94,1.82,.086)
 putz(1.15,15.27,0,1.94,1.06,.18)
 // Schlanke Heizkörper, Ablagen und die Leuchte haben auch eine Trefferfläche.
 bauteil('heizung',1.37,12.485,.186,1.38,.632,.19,'metal')
 bauteil('licht',4.422,12.746,.524,.312,1.47,.307,'metal')
 // Das Haus unter der Wohnung endet an der Rückseite der Servicetreppe.
 const parzellen=[
  [9.77,6.475,19.36,12.97,11.77,'S',0],
  [-18,-9,13.5,17,17,'S',1],[-3,-12,16,13,21,'S',2],[14,-16,17,14,22,'S',0],[30,-18,15,16,17,'S',1],
  [-16,6.2,18.3,13.2,15.8,'E',0],[-29,17,18,16,16,'E',2],[-27,34,20,17,19,'E',1],
  [42,5,21,21,17,'W',2],[41,25,19,19,20,'W',0],[43,43,18,16,17.5,'W',1],
  [9,26,12,17,14.8,'W',0],[-10,28.75,7.6,9,14.7,'E',1],
  [-35,53,22,19,14,'S',1],[4,55,11,15,16,'S',0],[45,61,14.6,20,21,'W',1],
  [46,80,15,17,14,'W',2],[-51,70,18,19,20,'E',2],[-54,92,23,23,20,'E',0],
  [0,102.6,27,11.2,14,'N',1],[28,102.6,27,11.2,19,'N',0],[52,103,19,13,16,'N',1],
  [-105,99,42,22,17,'S',1],[-58,97,28,19,19,'S',0],[-110,148,24,21,18,'N',2],
  [-79,153.7,19,13.4,14,'S',0],[-39,153,19,12,17,'S',1],
  [-19,151,19,15,21,'S',2],[2,152,20,16,18,'S',1,'NACHTKIOSK'],[24,152,21,17,16,'S',0,'BACKSTUBE'],
  [47,147,22,16,18,'S',1,'CAFÉ CORA'],[64.5,143,11,12,17,'S',0],
  [-24,196,20,20,12,'N',0],[-3,198,20,21,18,'N',1],[16,198,15,21,21,'N',2],
  [62,195,17,21,20,'N',0],[84,196,26,25,17,'N',2],[112,193,26,24,17,'N',1],
  [65.4,109,16,20,17,'S',0],[110,107,17,30,19,'S',2],[128,119,17,29,15,'S',1],
  [147,121,20,25,17,'S',0],[168,114,17,16,14,'S',1],
  [122,162,12,19,7.54,'W',0,'RIVA'],[162,174.56,16,44,13,'W',2],
  [208,158,18,49,18,'W',2],[247,196,19,68,18,'W',2],
  [78,285,44,38,20,'E',2],[143,284,23,45,23,'E',1],[200,304,88,14,17,'N',2],
  [282,213,47,22,21,'S',2],[318,252,23,52,15,'W',2],[244,294,42,41,23,'E',1],
  [305,337,78,24,16,'N',2],
  [-101,177,17,34,19,'E',2],[-84,198,25,25,18,'N',1],[-62,196,17,20,17,'N',0],
  [-44,196,18,19,14,'N',1],[-71,226,41,27,22,'N',2],[-91,145,12,21,17,'S',1],
  // Die Parallelstrasse liegt ein Geschoss tiefer als der Tramhalt.
  // Am Ende schliesst eine Werkstatt den Hof zum Bahndamm.
  [-155.2,128,15.2,25,13,'E',2],[-139.2,112.3,16.8,17.4,18,'S',1],
  [-122.8,115.5,15.6,11,14,'S',0],[-106.9,115.5,15.6,11,15,'S',2],
  [-135.2,143.7,24.3,17.4,16,'N',0],[337.25,306,23,41,13,'W',2],
  [284.65,323.15,31.3,3.68,9,'N',2]
 ]
 let nr=0
 for(const [x,z,w,d,h,seite,stil,laden] of parzellen){
  // Eine tiefe Schaufront unter den darüberliegenden Geschossen.
  const y=z>=147&&x>-90?4:0
  const index=nr++
  if(y>0)bauteil('mauer',x,1.704,z,w,4.582,d)
  if(!laden)bauteil('parzelle',x,y+h/2,z,w,h,d,'concrete',{seite,stil,index,ueberbaut:m.rooms.some(r=>r.y>=y+h-.01&&r.y<y+h+4&&Math.abs(r.x-x)<(r.w+w)/2&&Math.abs(r.z-z)<(r.d+d)/2)})
  else{
   bauteil('parzelle',x,y+(h+3.76)/2,z,w,h-3.76,d,'concrete',{seite,stil,index})
   const s=seite==='S'
   bauteil('laden',x+(s?0:1.25),y+1.88,z-(s?1.25:0),w-(s?0:2.5),3.76,d-(s?2.5:0),'wood',{seite,laden,index})
   glas(x-(s?0:w/2),y+1.88,z+(s?d/2:0),s?w:.1,3.76,s?.1:d)
  }
 }
 // Gebäudekanten über den offenen Betriebs- und Einkaufsflächen.
 for(const [name,h,seite,stil] of [['Tiefgarage',11,'S',2],['Einkaufshalle',12,'S',1],['Arkaden',12,'S',0],['Café',11,'S',1],['Ladenpassage',13,'W',1],['Waschküche',8,'S',0]]){
  const r=m.nodes[name]
  bauteil('parzelle',r.x,r.y+r.h+.13+h/2,r.z,r.w,h,r.d,'concrete',{seite,stil,index:nr++})
 }
 // Paralleler Fussweg links neben der Garagenrampe, mit echtem Anschluss oben und unten.
 P('Garagentreppe',-49.2,146,0,3);P('Parkausgang',-49.2,168,4,3)
 P('Fussgängerausgang',-52,142,0,3)
 L('Tiefgarage|Fussgängerausgang|Garagentreppe',2.45,'walk')
 W('Garagentreppe','Parkausgang',2.5,'stairs');W('Parkausgang','Garagenrampe',2.9)
 // Die Öffnung zu den Lauben zeigt über die ganze Breite auf den Platz.
 const arkade=m.nodes.Arkaden
 arkade.sides={W:[[140.8,149.2]],S:[[140.3,145.7]]}
 arkade.klang='atrium'
 const halle=m.nodes.Tiefgarage
 halle.sides={S:[[-61.6,-52.4],[-50.46,-47.94]],E:[[123,133]],W:[[123,133]]}
 // Die Passanten bewegen sich über den ganzen Strassenquerschnitt.
 // Die Rampe hat einen Schacht. Die Strassenplatte setzt erst am oberen Ende ein.
 const haltebucht=P('Strassenbogen',-61.5,178,4,4,29,12)
 haltebucht.inventar='';haltebucht.mat='wet'
 W('Garagenrampe','Strassenbogen',4,'indoor')
 const str=P('Tramstrasse',3.75,172,4,4,101.5,17)
 str.inventar='';str.mat='wet'
 L('Vorplatz|Tramstrasse|Tramhalt',7,'indoor')
 for(const x of [13,28])for(const z of [165.7,168.2])bauteil('stahl',x,5.58,z,.155,3.15,.16,'metal')
 schutz(20.5,5.68,166.95,16.1,3.4,3.85)
 bauteil('dach',20.5,7.22,166.95,16.1,.14,3.85,'metal')
 bauteil('glas',20.5,5.63,165.76,14.76,2.75,.05,'glass')
 // Der Hintereingang geht um den Kühlraum des Cafés. Keine neue Aufgabe.
 P('Liefergasse',77.6,123,4,4);P('Caféhinterhof',77.6,96,4,4)
 P('Lieferzugang Café',92,96,4,4)
 L('Marktgasse|Liefergasse|Caféhinterhof|Lieferzugang Café|Café',3.45)
 for(const x of [-62.69,-51.31])bauteil('mauer',x,1.711,156.3,.372,6.18,22.6)
 for(const x of [-4.171,-3.486])bauteil('wagen',x,.48,21.266,.55,.953,.735,'metal')
 bauteil('velodach',-21.164,2.524,60,4.496,.151,6.891,'metal')
 bauteil('velo',-21.164,.565,60,2.211,1.125,4.905,'metal')
 for(const x of [213.5,236.4])for(const z of [239.1,253.9])bauteil('foerderer',x,4.52,z,1.421,1.04,6.811,'metal')
 for(const [x,z] of [[-66,122.85],[-66,130.02]])bauteil('poller',x,.609,z,.49,1.218,.49,'metal')
 // Reale Betriebsbauten entlang des oberen Zugangs.
 for(const [x,z,w,d,h] of [[29,219,19,28,15],[93,218,30,15,16],[126,231,9,21,11],[197,226,6,20,12]]){
  bauteil('parzelle',x,4+h/2,z,w,h,d,'concrete',{seite:'N',stil:2,index:nr++})
 }
 // Der Vorbau mit den Rollenwechslern steht vor dem Druckhaus.
 bauteil('mauer',93,4.471,227.5,30,9.07,4)
 bauteil('decke',93,14.058,227.5,30,.277,4)
 glas(93,11.449,229.49,30,4.882,.074)
 for(const x of [78.07,107.93])glas(x,11.454,227.48,.073,4.89,4)
 for(const [x,z] of [[-31.9,79.1],[-8.12,89.92],[-6.83,67.77],[34.9,61.54],[17.78,50.06]]){
  bauteil('baum',x,1.725,z,.52,3.45,.52,'wood')
  bauteil('beet',x,.184,z,3.32,.368,3.39)
 }
 for(const [x,z] of [[-22.94,57],[-22.94,63],[-19.38,57],[-19.38,63]])bauteil('stahl',x,1.23,z,.104,2.46,.106,'metal')
 for(const z of [138.624,151.376])for(let i=0;i<=6;i++){
  if(i===3&&z>145)continue
  bauteil('arkade',125.41+i*5.892,6.475,z,.58,4.95,.57)
 }
 for(const x of [132.69,153.31])for(const z of [186.7,193.51,204.67,211.5]){
  bauteil('schaufenster',x,5.76,z,.375,3.52,6.617,'wood')
 }
}

// Die beiden Felder des Pressestegs werden erst nach dem Zuschneiden der
// Rampen aufgelegt. Im Grundriss werden schräge Scheiben in schmale
// Trefferstreifen zerlegt. Das Bild verwendet durchgehende Scheiben.
export function stegfelder(m){
 m.stegfelder=[]
 for(const {a,b,w,kind} of m.ways){
  if(kind!=='bridge')continue
  const dx=b.x-a.x,dy=b.y-a.y,dz=b.z-a.z,L=Math.hypot(dx,dz)
  const ab=r=>r.w?Math.min(r.w/2/Math.abs(dx),r.d/2/Math.abs(dz)):0
  const start=ab(a),ende=1-ab(b),anzahl=Math.ceil((ende-start)*L/5.5)
  const laenge=(ende-start)/anzahl,yaw=Math.atan2(dx,dz),neigung=-Math.atan2(dy,L)
  const punkte=(t,v,h)=>({x:a.x+dx*t+dz/L*v,z:a.z+dz*t-dx/L*v,y:a.y+dy*t+h})
  for(let i=0;i<anzahl;i++){
   const t=start+i*laenge
   for(const seite of [-1,0,1]){
    const v=seite*(w*.5-.04),h=seite?1.865:3.387,breite=seite?.069:w+.389
    const mitte=punkte(t+laenge*.5,v,h)
    m.stegfelder.push({...mitte,yaw,neigung,breite,tiefe:laenge*Math.hypot(L,dy)+.009,seite})
    const n=seite?7:3,s=laenge/n,W=Math.abs(dx*s)+Math.abs(dz/L)*breite,D=Math.abs(dz*s)+Math.abs(dx/L)*breite
    for(let j=0;j<n;j++){
     const p=punkte(t+(j+.5)*s,v,h)
     m.solids.push({...p,kind:seite?'sglass':'swall',mat:seite?'glass':'metal',zuerich:seite?'stegscheibe':'stegdach',
      w:W,h:(seite?1.522:.221)+Math.abs(dy*s),d:D})
     if(!seite)m.schutz.push({...p,y:p.y-1.51,w:W,h:3.86,d:D,klang:'street'})
    }
   }
  }
 }
}
