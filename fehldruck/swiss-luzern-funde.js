// Schlüssel sind die Depot- und Fundkennungen des bisherigen Spielstands.
// Der angezeigte Raum, die Lage der offenen Ablage und die Phase wandern
// gemeinsam. Art, Entnahmemenge und Freigabestufe bleiben im Fundplan.
const plaetze={
 'Kornmarkt/hp':['Konditorei',-2,-5.27,'sanität'],
 'Kornmarkt/armor':['Kornmarkt',-11,6.95],
 'Kornmarkt/ammo':['Arkaden',-9,-6.7,'dienst'],
 'Brückenbogen/hp':['Kopfsteinplatz',8.9,-.9],
 'Brückenbogen/armor':['Alte Markthalle',24.96,5.6,'garderobe'],
 'Brückenbogen/ammo':['Materialraum',-.45,-2.76,'dienst'],
 'Hallenstiege/hp':['Kleinmarkt',-1.5,6.9],
 'Hallenstiege/armor':['Gewölbe',1.5,-3.2],
 'Hallenstiege/ammo':['Backhof',6,2,'dienst'],
 'Bootssteg/hp':['Bootssteg',3.36,7.45,'sanität'],
 'Brückenkopf/hp':['Hangarrampe',-5.15,2.3,'sanität'],
 'Zollhalle/hp':['Zollhalle',13,-11.3,'sanität'],
 'Konditorei/hp':['Materialraum',3.09,-2.72],
 'Alte Markthalle/hp':['Kühlraum',1.47,-2.76],
 'Alte Markthalle/armor':['Bäckergasse',5.4,5.29],
 'Brückenkopf/armor':['Brückenkopf',-4.53,-2.65],
 'Kaiweg/armor':['Kaiweg',4.2,.97],
 'Materialraum/armor':['Materialraum',-3.14,-1.55], // Zwischen Fass und Waffenauslage.
 'Kehrplatz/armor':['Kehrplatz',-3.94,-4.04],
 'Bäckergasse/ammo':['Bäckergasse',10,-5.4,'dienst'],
 'Alte Markthalle/ammo':['Laderampe',-3,-2.3,'ausrüstung'],
 'Zollhalle/ammo':['Zollhalle',-17.96,5,'spind'],
 'Abschlepphof/ammo':['Alte Markthalle',4.6,16.5],
 'Brückenkopf/ammo':['Kopfsteinplatz',-9.86,3.65]
}
function platz(m,[raum,dx,dz]){
 const {x,y,z,phase}=m.nodes[raum]
 return {raum,phase,x:x+dx,y,z:z+dz}
}
export function luzernerFund(m,raum,typ){
 return platz(m,plaetze[raum+'/'+typ])
}

// Die vorhandenen Modelle liegen mit der Unterseite auf dem begehbaren
// Boden. Seitliche Beschläge und aufgeklappte Deckel lassen die Vorderseite
// zum Greifen frei. Nach einer Entnahme bleibt der leere Behälter zurück.
export function fundablagen(k,m){
 for(const ort of Object.values(plaetze)){
  const art=ort[3]
  if(!art)continue
  const {x,y,z}=platz(m,ort),spind=art==='spind',med=art==='sanität'
  const seite=spind?1:art==='garderobe'?-1:0
  const B=(u,v,h,w,d,a,c,stil=6)=>seite?
   k.box(x+v*seite,y+h,z-u*seite,d,a,w,c,stil):k.box(x+u,y+h,z+v,w,a,d,c,stil)
  const lack=med?0x9b3431:spind?0x40646a:0x414f40,rand=0x252f33,hell=0xded8bb
  const breite=art==='ausrüstung'?1.44:med?.8:.94
  const hoehe=seite?1.81:art==='ausrüstung'?.51:.36
  B(0,-.363,hoehe/2,breite,.054,hoehe,lack)
  B(0,-.331,hoehe/2,breite-.083,.016,hoehe-.066,rand)
  for(const i of [-1,1]){
   B(i*(breite/2-.024),0,.045,.048,.72,.09,lack)
   B(i*breite*.33,.357,.066,.072,.036,.065,hell)
  }
  B(0,.342,.036,breite,.045,.072,rand)
  if(med){
   B(0,-.319,.18,.22,.014,.063,hell,12)
   B(0,-.318,.18,.061,.017,.22,hell,12)
  }else if(art==='garderobe'){
   B(0,-.282,1.57,.9,.082,.104,0x976943)
   B(0,-.21,1.79,1.03,.34,.043,lack)
   for(const i of [-1,0,1]){
    B(i*.29,-.19,1.55,.028,.172,.032,hell)
    B(i*.29,-.108,1.588,.03,.028,.093,hell)
   }
  }else if(spind){
   for(const i of [-1,1])B(i*.459,-.286,.905,.031,.149,1.81,lack)
   for(const h of [.57,1.47,1.8])B(0,-.265,h,.92,.18,.026,lack)
   B(.91,-.33,.91,.88,.035,1.79,lack)
   B(1.22,-.279,.87,.04,.062,.22,hell)
   for(let i=0;i<4;i++)B(.91,-.31,1.54-i*.053,.52,.02,.021,rand)
  }else{
   for(const i of [-1,1])B(i*breite*.36,-.302,hoehe/2,.047,.019,hoehe-.07,0x9a875d)
   B(0,-.306,hoehe*.61,.21,.014,.069,hell)
  }
 }
}
