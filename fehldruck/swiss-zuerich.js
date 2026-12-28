import {nachtwerk,ausfahrt} from './swiss-zuerich-nachtschicht.js'
import {hausprofil,garagenprofil} from './swiss-zuerich-haus.js'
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
 const block=(teil,x,y,z,w,h,d,mat='concrete')=>solid(mat==='glass'?'sglass':'swall',x,y,z,w,h,d,mat,{zuerich:teil})
 const rand=(x,y,z,w,h,d)=>block('putz',x,y,z,w,h,d)
 // Die Zarge sitzt neben der lichten Öffnung. Bodenleiste, Pfosten und
 // Sturz werden aus denselben Massen gezeichnet und getroffen.
 function durchgang(x,y,z,breite,hoehe,ost=false){
  const profil=(teil,q,H,w,h,d)=>block(teil,ost?x:x+q,y+H,ost?z+q:z,ost?d:w,h,ost?w:d,'metal')
  for(const s of [-1,1])profil('zarge',s*(breite/2+.04),1.22,.08,2.44,.212)
  profil('zarge',0,2.49,breite+.16,.1,.212)
  profil('schwelle',0,.006,breite,.012,.23)
  if(hoehe>2.54)profil('sturz',0,(2.54+hoehe)/2,breite,hoehe-2.54,.15)
 }
 durchgang(0,12,10.56,1.36,3.8,true)
 durchgang(17.875,12,13,1.45,3.8)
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
  // Die beiden inneren Wangen enden am selben Querholm, die äusseren
  // reichen bis zu den Pfosten. Auch am obersten und untersten Lauf.
  for(let y=0;y<=12;y+=2){
   const Z=y%4?ab:an
   m.rails.push([x-.13,Z,x+.13,Z,y])
   for(const s of [-1,1]){
    const offen=(y===12&&s>0)||(!y&&s<0)
    if(hof||offen)m.rails.push([x+s*(offen?.13:1.81),Z,x+s*(hof?2.02:1.96),Z,y])
   }
   if(y)block('auflager',x,y-.265,Z,4.12,.19,.21,hof?'metal':'concrete')
  }
  const front=ab+sign*1.96,back=z-sign*1.05,mitte=(front+back)/2
  block('decke',x,15.99,mitte,4.32,.26,7.75)
  if(hof){
   for(const sx of [-1,1])for(const Z of [back,an,ab,front])block('stahl',x+sx*2.018,7.94,Z,.116,15.94,.121,'metal')
   durchgang(x+2.02,0,z,1.82,3.77,true)
   for(let y=0;y<=12;y+=4){
    // Auf der Hausseite ist je Geschoss eine Türe. Die obere Wohnung nutzt das Atlasblatt.
    if(y<12)block('diensttuer',x,y+1.21,back+.038,1.28,2.42,.082,'metal')
    // Der Treppenkern steht östlich über die Hausecke vor. Die Stirnseite
    // führt zurück zur Fassade, nur der EG-Ausgang nach Osten bleibt frei.
    m.rails.push([y===12?19.5:19.45,back,x+2.02,back,y])
    for(const sx of [-1,1])if(y||sx<0)m.rails.push([x+sx*2.02,back,x+sx*2.02,an,y])
    if(y===12)break
    for(const sx of [-1,1])m.rails.push([x+sx*2.02,ab,x+sx*2.02,front,y+2])
    m.rails.push([x-2.02,front,x+2.02,front,y+2])
    block('hoffenster',x,y+3.885,front,4.04,3.77,.058,'glass')
   }
   return
  }
  rand(x-2.07,7.96,mitte,.25,15.92,7.54)
  rand(x+2.07,5.98,mitte,.2,11.96,7.54)
  // Über der obersten Wohnungsschwelle ist ein Sturz. Nördlich des Lichtschachts schliesst die Fassade.
  rand(x+2.07,13.92,(front+8.12)/2,.19,3.84,8.12-front)
  for(const sx of [-1,1])rand(x+sx*1.766,7.94,front,.61,15.88,.36)
  let kante=0
  for(const y of [2,6,10]){
   rand(x,(kante+y+.66)/2,front,2.93,y+.66-kante,.35)
   block('glas',x,y+1.91,front,2.93,2.5,.14,'glass');kante=y+3.16
  }
  rand(x,(kante+15.89)/2,front,2.93,15.89-kante,.35)
  rand(x,9.21,back,4.16,13.34,.21)
  durchgang(x,0,back,1.86,2.54)
  for(const sx of [-1,1])block('glas',x+sx*1.54,1.27,back,1.06,2.54,.09,'glass')
  for(let y=4;y<=12;y+=4)block('haustuer',x+.63,y+1.155,back-.112,1.05,2.31,.065,'wood')
 }
 treppe(false);treppe(true)
 const wind=P('Windfang',-2.07,13.28,0,2,4.14,3.34,false,'eingang')
 wind.inventar='';wind.mat='tile'
 schutz(-2.07,1.66,13.27,4.25,3.32,3.6)
 for(const x of [-4.14,0])rand(x,1.57,wind.z,.185,3.14,wind.d)
 block('decke',-2.07,3.18,wind.z,4.33,.22,wind.d)
 const brief=P('EG · Briefkästen',-2.35,18.95,0,2,4.7,8,true,null,3.3)
 brief.inventar='briefE51';brief.mat='tile'
 brief.festeTore=true
 brief.sides={N:[[-3.07,-1.07]],S:[[-3.6,-1.1]],W:[[17.15,20.75]]}
 durchgang(wind.x,0,14.95,2,brief.h)
 durchgang(brief.x,0,22.95,2.5,brief.h)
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
 P('Spielweg',22,44,0,2)
 L('Spielhof|Spielweg|Hofgang',4,'walk')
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
  [-79,153.7,19,13.4,14,'S',0],[-38.5,153,18,12,17,'S',1],
  [-19,151,19,15,21,'S',2],[2,152,20,16,18,'S',1,'NACHTKIOSK'],[29.25,152,10.5,17,16,'S',0,'BACKSTUBE'],
  [47,147,22,16,18,'S',1,'CAFÉ CORA'],[64.5,143,11,12,17,'S',0],
  [-24,196,20,20,12,'N',0],[-3,198,20,21,18,'N',1],[16,198,15,21,21,'N',2],
  [62,195,17,21,20,'N',0],[84,196,26,25,17,'N',2],[112,193,26,24,17,'N',1],
  // Gestaffelte Rückhäuser geben vom Cafévorplatz den Blick zwischen
  // Markt und Arkaden auf die Westfassade der Warenannahme frei.
  [65.4,109,16,20,17,'S',0],[110,105.75,17,27.5,19,'S',2],[128,112.75,17,16.5,15,'S',1],
  [147,116.25,20,15.5,17,'S',0],[168,114,17,16,14,'S',1],
  [122,162,12,19,7.54,'W',0,'RIVA'],[162,174.56,16,44,13,'W',2],
  [208,158,18,49,18,'W',2],[247,196,19,68,18,'W',2],
  [78,285,44,38,20,'E',2],[143,284,23,45,23,'E',1],[200,304,88,14,17,'N',2],
  [(258.5+ausfahrt.x-ausfahrt.w/2)/2,213,ausfahrt.x-ausfahrt.w/2-258.5,22,21,'S',2],
  [318,252,23,52,15,'W',2],[244,294,42,41,23,'E',1],
  [305,337,78,24,16,'N',2],
  [-101,177,17,34,19,'E',2],[-84,198,25,25,18,'N',1],[-62,196,17,20,17,'N',0],
  [-44,196,18,19,14,'N',1],[-71,226,41,27,22,'N',2],[-91,145,12,21,17,'S',1],
  // Die Parallelstrasse liegt ein Geschoss tiefer als der Tramhalt.
  // Am Ende schliesst eine Werkstatt den Hof zum Bahndamm.
  [-155.2,128,15.2,25,13,'E',2],[-139.2,112.3,16.8,17.4,18,'S',1],
  [-122.8,115.5,15.6,11,14,'S',0],[-106.9,115.5,15.6,11,15,'S',2],
  [-135.2,143.7,24.3,17.4,16,'N',0],[337.25,306,23,41,13,'W',2],
  [284.65,323.15,31.3,3.68,9,'N',2],
  [(305.5+ausfahrt.x+ausfahrt.w/2)/2,213,305.5-ausfahrt.x-ausfahrt.w/2,22,13.2,'S',2]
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
   bauteil('glas',x-(s?0:w/2),y+1.88,z+(s?d/2:0),s?w:.1,3.76,s?.1:d,'glass',{schaufenster:laden})
  }
 }
 // Gebäudekanten über den offenen Betriebs- und Einkaufsflächen.
 for(const [name,h,seite,stil] of [['Tiefgarage',11,'S',2],['Einkaufshalle',12,'S',1],['Arkaden',12,'S',0],['Café',11,'S',1],['Ladenpassage',13,'W',1],['Waschküche',8,'S',0]]){
  const r=m.nodes[name]
  bauteil('parzelle',r.x,r.y+r.h+.13+h/2,r.z,r.w,h,r.d,'concrete',{seite,stil,index:nr++})
 }
 // Paralleler Fussweg links neben der Garagenrampe, mit echtem Anschluss oben und unten.
 P('Garagentreppe',-49.2,146,0,3);P('Parkausgang',-49.2,172,4,3);P('Treppenaustritt',-49.2,171.4,4,3)
 P('Fussgängerausgang',-49.2,142,0,3)
 L('Tiefgarage|Fussgängerausgang|Garagentreppe',2.45,'walk')
 const garagentreppe=W('Garagentreppe','Treppenaustritt',2.5,'stairs')
 L('Treppenaustritt|Parkausgang|Garagenrampe',2.9)
 // Die Öffnung zu den Lauben zeigt über die ganze Breite auf den Platz.
 m.nodes.Arkaden.klang='atrium'
 // Diese Öffnungen haben eine eigene Schwelle. Eine zusätzliche Schräge zur
 // Raummitte darf die Zarge weder verschieben noch nachträglich aufweiten.
 const tor=(name,oeffnungen)=>{
  const r=m.nodes[name]
  r.festeTore=true;r.sides={}
  for(const [seite,mitte,breite,hoehe] of oeffnungen){
   const quer=seite==='N'||seite==='S',s='NW'.includes(seite)?-1:1
   const kante=quer?r.z+s*r.d/2:r.x+s*r.w/2
   const teil=(u,y,l,h,t,art='stahl')=>bauteil(art,quer?u:kante,y,quer?kante:u,quer?l:t,h,quer?t:l,art==='stahl'?'metal':'concrete')
   ;(r.sides[seite]??=[]).push([mitte-breite/2,mitte+breite/2])
   for(const i of [-1,1])teil(mitte+i*(breite/2+.055),r.y+hoehe/2,.11,hoehe,.26)
   teil(mitte,r.y+hoehe+.075,breite+.22,.15,.26)
   if(hoehe+.15<r.h)teil(mitte,r.y+(r.h+hoehe+.15)/2,breite,r.h-hoehe-.15,.15,'mauer')
  }
 }
 tor('Tiefgarage',[['S',-57,9.2,3.86],['S',-49.2,2.5,2.55],['E',128,10,3.76],['W',128,10,3.76]])
 tor('Einkaufshalle',[['W',127.4,4.8,3.24],['E',127,8,3.65],['S',18,11,4.12]])
 tor('Arkaden',[['W',145,8.4,4.31],['S',143,5.4,4.31]])
 tor('Versand',[['N',184,5,4.23],['W',199,3.6,3.2],['S',184,2.1,2.47],['E',199,6,4.2]])
 tor('Sanitätsraum',[['N',184,2.1,2.47],['S',184,2.1,2.47]])
 tor('Papierlager',[['N',184,2.1,2.47],['W',244,1.74,2.3],['E',245.2,6,4.2],['S',185.08,2.1,2.47]])
 tor('Drucksaal',[['W',246,6,4.2],['N',225,6,4.2],['E',248,8,4.65],['E',255.8,1.6,2.45],['S',217.77,3.6,2.6]])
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
 // Stützwände folgen der gesamten Rampe. Die offenen oberen Enden treffen
 // die waagrechte Strassenplatte. Auch das östliche Trottoir steigt stetig.
 bauteil('mauer',-62.69,2.42,158.2,.372,5.48,26.4)
 garagenprofil(m,garagentreppe,bauteil)
 hausprofil(m,solid)
 for(const b of m.solids)if(b.x===-38.5&&b.z===153)b.wohnbau='Rücksprung Garagentreppe'
 for(const x of [12.3,23.7])bauteil('mauer',x,2.38,149.25,.4,5.24,22.5)
 for(const z of [122.8,131.2])bauteil('mauer',46,2.38,z,24,5.24,.4)
 bauteil('decke',18,8.15,148.4,12,.34,12.4)
 schutz(18,4.05,148.4,11,8.16,12.4)
 for(const x of [12.32,23.68])for(const z of [142.4,154.4])bauteil('stahl',x,6.49,z,.37,2.98,.37,'metal')
 schutz(23.82,1.82,34,10,3.64,7)
 bauteil('dach',23.82,3.65,34,10,.19,7,'metal')
 for(const x of [19.04,28.6])for(const z of [30.72,37.28])bauteil('stahl',x,1.78,z,.16,3.56,.16,'metal')
 for(const x of [-4.171,-3.486])bauteil('wagen',x,.48,21.266,.55,.953,.735,'metal')
 bauteil('velodach',-21.164,2.524,60,4.496,.151,6.891,'metal')
 schutz(-21.164,1.26,60,4.496,2.52,6.891)
 bauteil('velo',-21.164,.565,60,2.211,1.125,4.905,'metal')
 for(const x of [213.5,236.4])for(const z of [239.1,253.9])bauteil('foerderer',x,4.52,z,1.421,1.04,6.811,'metal')
 for(const [x,z] of [[-66,122.85],[-66,130.02]])bauteil('poller',x,.609,z,.49,1.218,.49,'metal')
 // Die Durchfahrt unter dem Querbau führt auf Strassenniveau in den Werkhof.
 for(const [x,z,w,d,h] of [[29,219,19,28,15],[93,218,30,15,16],[126,231,9,21,11],[197,226,6,20,12]]){
  bauteil('parzelle',x,4+h/2,z,w,h,d,'concrete',{seite:'N',stil:2,index:nr++})
 }
 // Der Vorbau mit den Rollenwechslern steht vor dem Druckhaus.
 bauteil('mauer',93,4.418,227.5,30,.836,4)
 bauteil('mauer',93,8.729,227.5,30,.554,4)
 for(const [x,w] of [[83.09,10.18],[96.915,4.84],[106.83,2.34]])glas(x,6.644,229.49,w,3.616,.074)
 for(const x of [91.31,102.52])bauteil('stahl',x,6.644,229.49,6.36,3.616,.074,'metal')
 for(const x of [78.07,107.93])glas(x,6.644,227.48,.073,3.616,4)
 bauteil('decke',93,14.058,227.5,30,.277,4)
 glas(93,11.449,229.49,30,4.882,.074)
 for(const x of [78.07,107.93])glas(x,11.454,227.48,.073,4.89,4)
 const ueberdachen=(x,z,w,d,h)=>{
  bauteil('decke',x,4+h+.14,z,w,.28,d)
  schutz(x,4+h/2,z,w,h,d)
 }
 ueberdachen(38.5,196.25,30,17.5,5.36)
 bauteil('parzelle',38.5,14.32,196.25,30,9.36,17.5,'concrete',{seite:'N',stil:2,index:nr++})
 // Der westliche Teil der Durchfahrt wird von einer Pförtnerloge getragen.
 bauteil('mauer',26.25,6.68,196.25,5.5,5.36,17.5)
 for(const x of [29.5,53])for(const z of [188,196,204.5])bauteil('mauer',x,6.68,z,1,5.36,1)
 for(const x of [39,53])bauteil('mauer',x,6.68,211,1,5.36,1)
 bauteil('stahl',46,9,211,15,.72,1,'metal')
 for(const x of [39,53])bauteil('mauer',x,6.32,207.75,1,4.64,5.5)
 ueberdachen(46,208.4,15,6.8,5.36)
 // Hallenpfeiler und Vordach verbergen das Personalblatt von der Torachse.
 ueberdachen(167.5,244,8,15,4.3)
 for(const z of [237,244.2,251])bauteil('mauer',164,6.15,z,.87,4.3,1.02)
 // Bündige Anlieferung, von der aus Laderampe und Personalweg abzweigen.
 ueberdachen(251,250,11,18,5)
 for(const z of [241.45,258.55])bauteil('stahl',256,6.5,z,.45,5,.45,'metal')
 for(const [x,z,w,d] of [[184,212,16,4],[184,232.25,16,4.5],[200.5,245.7,8,12]])ueberdachen(x,z,w,d,3.9)
 for(const x of [176.11,191.89])for(const [z,d] of [[212,4],[232.25,4.5]])bauteil('mauer',x,5.95,z,.22,3.9,d)
 for(const z of [239.81,251.59])bauteil('mauer',200.5,5.95,z,8,3.9,.22)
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
 nachtwerk(m,{solid,W,P,L})
 // Auf der Aussenseite der Stützmauern schliessen die Remise im Westen
 // und der rückwärtige Trakt am Band die bisher offenen Hoffluchten.
 for(const [x,z,w,d,h,seite] of [[29.21,249.46,18,32.86,12.79,'E'],
   [47.21,271.41,17.36,10.36,10.44,'N'],[227.18,178.45,20.26,18.44,15.17,'S']])
  bauteil('parzelle',x,4+h/2,z,w,h,d,'concrete',{seite,stil:2,index:nr++})
}

// Randmauern nur dort, wo eine Parzelle wirklich endet. Eine nebenan
// anschliessende Bodenplatte, Tür oder Rampe schneidet den Rand auf ganzer
// Breite auf. Die Aussenseite der Stützmauer reicht bis zum Hofniveau.
export function grundstuecke(m,solid){
 const felder=[...m.rooms,...m.trottoirs]
 const anschluesse=[]
 for(const {a,b,w,zuerich} of m.ways){
  if(zuerich||a.y===b.y)continue
  for(const {x,y,z} of [a,b])anschluesse.push({x,y,z,w:a.x===b.x?w:.1,d:a.z===b.z?w:.1})
 }
 const wand=m.solids.filter(b=>b.kind==='swall'||b.kind==='sglass')
 for(const [nr,r] of felder.entries()){
  if(r.inside||r.code||r.phase<2)continue
  for(const quer of [false,true])for(const s of [-1,1]){
   const [x,z,w,d]=quer?['x','z','w','d']:['z','x','d','w']
   const k=r[z]+s*r[d]/2,ende=r[x]+r[w]/2,offen=[]
   const nebenan=(p,gleicheKante=false)=>{
    const a=s*(p[z]-k)
    if(a-p[d]/2>.035||a+p[d]/2<(gleicheKante?-.001:.001))return
    offen.push([p[x]-p[w]/2,p[x]+p[w]/2])
   }
   for(const [i,p] of felder.entries())if(i!==nr&&Math.abs(p.y-r.y)<.23)nebenan(p,i<nr)
   for(const p of anschluesse)if(Math.abs(p.y-r.y)<.23)nebenan(p)
   for(const p of wand)if(p.y-p.h/2<r.y+.32&&p.y+p.h/2>r.y+.88)nebenan(p,true)
   function mauer(a,b){
    if(b-a<.04)return
    const h=r.y+1.66,mitte=(a+b)/2,rand=k+s*.11
    solid('swall',quer?mitte:rand,h/2-.25,quer?rand:mitte,quer?b-a:.22,h,quer?.22:b-a,
     'concrete',{zuerich:'mauer',grundstueck:r.name})
   }
   let anfang=r[x]-r[w]/2
   for(const [l,u] of offen.sort((a,b)=>a[0]-b[0])){
    if(l>anfang)mauer(anfang,Math.min(ende,l))
    anfang=Math.max(anfang,u)
    if(anfang>=ende)break
   }
   mauer(anfang,ende)
  }
 }
}
