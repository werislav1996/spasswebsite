// Die beiden freiwilligen Waffen sind Inventarstücke. Ihre Munition kommt
// ausschliesslich aus dem bestehenden Versorgungsbudget.
export const zusatzwaffen=Object.freeze({einsatzwagen:'pump',werkschutz:'carbine'})

// Jeder Posten behält Art, Rang und damit die alte Menge. Das letzte
// Ortsfeld ordnet auch angebrochene Packungen eindeutig ihrem Nachfolger zu.
// Ort, x, z, Vierteldrehung, Unterlage, Typ, Art, Rang, bisheriger Ort.
const verteilung=[
 ['Bad',19.175,1.69,-1,'bord','hp','verband',1,'Bad','set'],
 ['Trockenplatz',25.36,28.64,2,'kasten','hp','verband',2,'Tiefgarage'],
 ['Tiefgarage',-34.6,144.6775,2,'kasten','hp','set',3,'Treppenhaus'],
 ['Marktplatz',85.2,139.37,0,'kiste','hp','set',0,'Gemeinschaftshof'],
 ['Sanitätsraum',176.325,220.4,1,'bord','hp','koffer',0,'Drucksaal'],
 ['Papierlager',196.03,240.2,-1,'sockel','hp','station',4,'Papierlager'],
 ['Waschküche',-18.025,18.08,1,'bord','hp','verband',5,'Stockflur'],
 ['Tiefgarage',-32.5,121.61,-1,'spind','armor','ersatz',3,'Versand','weste'],
 ['Einkaufshalle',6.41,119.7,0,'dienst','armor','ersatz',0,'Gemeinschaftshof'],
 ['Spielhof',29.27,55.11,-1,'kiste','armor','platte',1,'Spielhof'],
 ['Tramhalt',11.24,166.7,0,'kiste','armor','platte',2,'Tramhalt'],
 ['Sanitätsraum',176.51,224.7,1,'bank','armor','weste',0,'Drucksaal'],
 ['Versand',193.6,188.56,0,'spind','armor','weste',4,'Seitenstrasse'],
 ['Marktplatz',101.6,155.2,2,'kiste','armor','platte',5,'Marktplatz'],
 ['EG · Briefkästen',-.87,20.96,-1,'kiste','ammo','klein',1,'EG · Briefkästen'],
 ['Tiefgarage',-44.57,119.25,0,'werkbank','ammo','klein',2,'Einkaufshalle'],
 ['Parkfelder',-20.95,120.52,2,'dienstwagen','ammo','mittel',0,'Gemeinschaftshof'],
 ['Papierlager',172.06,247.92,1,'kiste','ammo','mittel',3,'Redaktion'],
 ['Sanitätsraum',191.24,222,-1,'kiste','ammo','gross',0,'Drucksaal'],
 ['Versand',173.63,205.6,0,'kiste','ammo','mittel',4,'Disposition'],
 ['Ladenpassage',152.57,205,-1,'kiste','ammo','klein',5,'Tiefgarage'],
 ['Tiefgarage',-42.34,119.01,0,'einsatzwagen','waffe','einsatzwagen'],
 ['Papierlager',172.08,246.36,1,'spind','waffe','werkschutz']
]

const stahl=0x75858d,dunkel=0x283642,holz=0xb48b5f,gruen=0x27625e,hell=0xdadcd1
// Unterlage, Sichtstrahl und Modell benutzen dieselbe Oberkante.
// Die offenen Fächer werden aus Einzelteilen gebaut. Ein geschlossener
// Kollisionsquader um das ganze Möbel würde die Entnahme verhindern.
export function fundmoebel(m){
 m.ablagen=[]
 m.waffenorte={}
 for(const [raum,x,z,drehung,traeger,typ,art,rang,alt,modell] of verteilung){
  const {y:grund,phase}=m.nodes[raum],winkel=drehung*Math.PI/2
  const boden=(m.trottoirs??[]).reduce((y,r)=>r.y>y&&r.y<y+.23&&
   Math.abs(r.x-x)<r.w/2&&Math.abs(r.z-z)<r.d/2?r.y:y,grund)
  const c=Math.round(Math.cos(winkel)),s=Math.round(Math.sin(winkel))
  const teile=[]
  function block(u,v,t,w,h,d,farbe,stil=6){
   const b={kind:'sablage',bau:traeger,mat:stil===19?'wood':'metal',farbe,stil,
    x:x+c*u+s*t,y:boden+v,z:z+c*t-s*u,w:s?d:w,h,d:s?w:d}
   m.solids.push(b)
   teile.push(b)
   return b
  }
  const waffe=typ==='waffe'
  let platte
  switch(traeger){
  case 'bord':
   platte=block(0,1.025,0,.9,.05,.5,hell)
   for(const j of [-1,1])block(.33*j,.88,-.215,.04,.24,.07,stahl)
   break
  case 'kasten':
   if(raum==='Trockenplatz')block(0,1.01,-.29,.13,2.02,.12,dunkel)
   block(0,1.34,-.22,.78,.86,.055,gruen)
   platte=block(0,1.005,0,.78,.06,.45,hell)
   block(0,1.76,0,.81,.055,.49,gruen)
   for(const j of [-1,1])block(.37*j,1.38,0,.04,.7,.45,gruen)
   block(-.725,1.36,.2,.68,.77,.04,hell)
   break
  case 'spind':{
   const w=waffe?1.62:1.06,d=waffe?.91:.81
   platte=block(0,.464,0,w,.928,d,dunkel)
   block(0,1.5,-d/2+.025,w,1.15,.05,stahl)
   for(const j of [-1,1])block(j*(w/2-.024),1.49,0,.048,1.15,d,stahl)
   block(0,2.04,0,w,.07,d,dunkel)
   // Beide Türen stehen offen an den Seiten des Doppelspinds.
   for(const j of [-1,1])block(j*(w/2-.024),1.05,d/2+w/4,.048,1.98,w/2,gruen)
   break
  }
  case 'dienst':
   platte=block(0,.415,0,1.24,.83,.68,dunkel)
   block(0,.536,2.14,3.42,1.072,.66,gruen)
   block(0,1.115,2.14,3.5,.086,.73,hell)
   block(-.91,1.39,2.17,.58,.46,.095,dunkel)
   break
  case 'dienstwagen':case 'einsatzwagen':{
   // Die Hecköffnung schaut in die Fahrgasse. Der Bezugspunkt liegt
   // auf der Ladekante, 1,91 m hinter der Fahrzeugmitte.
   const lack=waffe?0x294a63:0xd9cbb1
   block(0,.514,-1.91,2.03,.704,4.74,lack)
   block(0,1.281,-2.415,1.95,.83,3.73,dunkel)
   block(0,1.845,-1.91,2.01,.301,4.74,lack)
   for(const j of [-1,1])block(.954*j,1.281,-.047,.103,.83,1.009,lack)
   platte=block(0,.93,0,1.68,.128,.9,dunkel)
   block(0,1.266,-.421,1.68,.55,.058,stahl)
   for(const j of [-1,1])block(j*.817,1.053,0,.046,.12,.9,stahl)
   break
  }
  case 'werkbank':
   for(const j of [-1,1])block(j*.752,.439,0,.132,.878,.76,gruen)
   platte=block(0,.92,0,1.83,.084,.86,holz,19)
   block(0,1.185,-.401,1.83,.48,.058,stahl)
   break
  case 'bank':
   platte=block(0,.52,0,2.14,.09,.71,holz,19)
   for(const j of [-1,1])block(j*.863,.24,0,.119,.48,.661,dunkel)
   block(0,.84,-.382,2.14,.626,.061,holz,19)
   break
  case 'sockel':platte=block(0,.077,0,.81,.154,.57,stahl);break
  case 'kiste':platte=block(0,.431,0,.98,.862,.81,holz,19);break
  }
  const y=platte.y+platte.h/2
  const f=Object.freeze({raum,traeger,x,y,z,boden,phase,winkel,typ,art,rang,modell,
   id:m.id+'/'+raum+'/'+typ,altId:alt&&m.id+'/'+alt+'/'+typ})
  m.ablagen.push({f,platte,teile})
  if(waffe){
   m.spots[art]=[x,y+.106,z]
   m.waffenorte[art]=f
  }
 }
}
