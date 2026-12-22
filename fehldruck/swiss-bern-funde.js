// Gleiche Schlüssel wie vor dem Umbau. Alle Höhen sind die Oberkanten der
// gezeichneten Träger, der Fussboden bleibt als Bezug für den Griff erhalten.
const gruen=0x246458,hell=0xe2e0ce,stahl=0x6c7d7f,blech=0x303c42,
 holz=0x9f7651,leder=0x674532,ocker=0xd2a145

export function bernAblagen(m){
 const lager=m.bernAblagen=new Map()
 // Die Wand bezeichnet die Rückseite. Die lokale Z-Achse zeigt zum Gang.
 function platz(raum,typ,x,z,wand,traeger){
  // swiss-ebenen.js hebt Raum b erst nach den Nebenräumen auf die Empore.
  const {y,phase}=m.nodes[raum],boden=raum==='Rang'?y+3:y
  const winkel=-'NESW'.indexOf(wand)*Math.PI/2
  const c=Math.round(Math.cos(winkel)),s=Math.round(Math.sin(winkel)),teile=[]
  function teil(u,h,v,w,H,d,farbe,stil=6){
   const o={kind:'sbau',bau:true,id:traeger+' · '+raum,room:raum,mat:stil===19?'wood':'metal',
    x:x+u*c+v*s,y:boden+h,z:z+v*c-u*s,w:s?d:w,h:H,d:s?w:d,farbe,stil}
   m.solids.push(o)
   teile.push(o)
   return o
  }
  let platte
  switch(traeger){
  case 'Wandfach':
   // Auch vor einem Fenster steht das Fach auf einem eigenen Unterbau.
   teil(0,.472,-.037,.89,.944,.48,gruen)
   platte=teil(0,.972,0,.98,.056,.58,hell)
   teil(0,1.358,-.262,.98,.716,.056,gruen)
   teil(0,1.744,0,.98,.056,.58,hell)
   for(const j of [-1,1])teil(j*.463,1.358,.028,.054,.716,.524,hell)
   break
  case 'Sanitätsstation':
   platte=teil(0,.19,0,.98,.38,.67,gruen)
   teil(0,1.024,-.303,.98,1.288,.064,gruen)
   break
  case 'Bereitschaftsschrank':
   platte=teil(0,.426,0,1.43,.852,.86,blech)
   teil(0,1.432,-.4,1.43,1.16,.06,stahl)
   teil(0,2.041,0,1.43,.058,.86,blech)
   for(const j of [-1,1]){
    teil(j*.685,1.432,.03,.06,1.16,.8,stahl)
    teil(j*.685,1.432,.765,.06,1.16,.67,gruen)
   }
   break
  case 'Bank':
   platte=teil(0,.529,0,1.66,.084,.84,holz,19)
   for(const j of [-1,1])teil(j*.652,.2435,0,.117,.487,.77,stahl)
   teil(0,.938,-.391,1.66,.734,.058,holz,19)
   break
  case 'Wachtisch':
   // Die Munition liegt auf dem unteren Fach. Zwischen Tischkante und
   // Regalboden bleibt die Sicht zum Griff auch aus dem Stand frei.
   platte=teil(0,.458,0,1.32,.065,.74,holz,19)
   teil(0,1.181,0,1.32,.068,.74,holz,19)
   teil(0,.819,-.343,1.32,.655,.054,stahl)
   for(const j of [-1,1])teil(j*.612,.5735,.027,.091,1.147,.68,blech)
   break
  case 'Rolltisch':
   platte=teil(0,.876,0,2.86,.088,.89,stahl)
   teil(0,1.175,-.414,2.86,.51,.062,blech)
   teil(0,.28,0,2.86,.064,.89,blech)
   for(const j of [-1,1])for(const k of [-1,1]){
    teil(j*1.318,.572,k*.348,.081,.52,.081,stahl)
    teil(j*1.318,.124,k*.348,.11,.248,.16,blech)
   }
   break
  case 'Wachtasche':case 'Wachkoffer':{
   const tasche=traeger==='Wachtasche',breite=tasche?1.1:1.34
   teil(0,.36,0,breite,.72,.79,holz,19)
   platte=teil(0,.77,0,breite,.1,.8,tasche?leder:blech)
   teil(0,1.133,-.371,breite,.626,.058,tasche?leder:blech)
   for(const j of [-1,1])teil(j*(breite/2-.028),.88,.029,.056,.12,.742,tasche?leder:stahl)
   break
  }
  }
  const post=Array.isArray(typ)?typ:[typ]
  for(const [j,key] of post.entries()){
   const u=(j-(post.length-1)/2)*.93
   const ort={raum,phase,traeger,boden,winkel,x:x+u*c,z:z-u*s,y:platte.y+platte.h/2}
   lager.set(raum+'/'+key,{ort,platte,teile})
  }
 }
 platz('Setzerei','hp',-192.95,84.8,'E','Wandfach')
 platz('Zeitungsbüro','ammo',-154.04,84.5,'E','Wachtasche')
 platz('Passage','hp',-81.45,84.3,'E','Wandfach')
 platz('Passage','armor',-81.55,86.41,'E','Bank')
 platz('Passage','ammo',-81.55,88.74,'E','Wachtisch')
 platz('Café','hp',-99.8,23.45,'N','Wandfach')
 platz('Dachatelier','hp',-97,-58.45,'S','Wandfach')
 platz('Dachatelier','ammo',-80,-58.6,'S','Wachkoffer')
 platz('Pförtnerraum','armor',-30,29.9,'S','Bereitschaftsschrank')
 platz('Innenhof','armor',11,65,'N','Bank')
 platz('Hofeingang','hp',1.32,19.85,'N','Bereitschaftsschrank')
 platz('Hofeingang','armor',3.08,19.85,'N','Bank')
 platz('Hofeingang','ammo',.6,24.5,'W','Wachkoffer')
 platz('Kulissen','armor',-3.4,14.96,'W','Bereitschaftsschrank')
 platz('Kulissen','ammo',-3.4,17,'W','Wachkoffer')
 platz('Bühne',['hp','armor','ammo'],12.92,9.49,'N','Rolltisch')
 platz('Rang','armor',18.95,2.57,'N','Bank')
 platz('Rang','ammo',20.85,2.57,'N','Wachkoffer')
 platz('Schaltraum','armor',56,58.9,'S','Bank')
 platz('Publikumsfoyer','hp',78.45,8.8,'W','Wandfach')
 platz('Presselounge','ammo',102,-28.4,'N','Wachtasche')
 platz('Maske','hp',128.6,-25,'N','Sanitätsstation')
}

// Nur flache Beschläge und Beschriftungen. Die tragenden Teile sind sbau
// und werden von der normalen Weltgeometrie gezeichnet.
export function bernFundbild(k,m){
 for(const {ort:f} of m.bernAblagen.values()){
  const {x,y,z,winkel:a,traeger}=f,c=Math.cos(a),s=Math.sin(a)
  const punkt=(u,h,v)=>[x+u*c+v*s,y+h,z+v*c-u*s]
  const B=(u,h,v,w,H,d,farbe)=>k.box(...punkt(u,h,v),Math.abs(s)>.5?d:w,H,Math.abs(s)>.5?w:d,farbe,6)
  if(traeger==='Wandfach'||traeger==='Sanitätsstation'){
   const station=traeger==='Sanitätsstation',h=station?1.094:.51,v=station?-.26:-.223
   B(0,h,v,.286,.072,.017,hell)
   B(0,h,v+.01,.072,.286,.017,hell)
   if(!station){
    B(0,-.231,.214,.787,.267,.022,hell)
    B(0,-.231,.252,.27,.039,.054,stahl)
   }
   if(f.raum==='Setzerei')k.sign('ERSTE HILFE',...punkt(0,-.495,.207),.8,.147,a,hell,gruen)
  }else if(traeger==='Wachkoffer'||traeger==='Wachtasche'){
   const tasche=traeger==='Wachtasche'
   for(const j of [-1,1]){
    B(j*.41,-.458,.398,.06,.712,.02,tasche?leder:ocker)
    B(j*.41,-.059,.41,.1,.091,.035,stahl)
   }
   B(0,.496,-.327,.38,.104,.023,gruen)
   B(0,.496,-.308,.264,.021,.021,hell)
   if(!tasche)k.sign('WACHE',...punkt(0,.496,-.291),.36,.094,a,hell,gruen)
  }else if(traeger==='Bereitschaftsschrank'){
   for(const j of [-1,1]){
    B(j*.32,-.417,.44,.608,.703,.028,stahl)
    B(j*.32,-.184,.472,.254,.035,.056,blech)
    for(let i=0;i<3;i++)B(j*.32,-.563-i*.046,.462,.362,.019,.016,blech)
   }
  }else if(traeger==='Rolltisch'){
   B(0,-.526,0,.732,.157,.638,leder)
   B(0,-.445,0,.776,.024,.671,holz)
  }
 }
}
