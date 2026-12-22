// Der Schlüssel bleibt der Speicherort aus dem alten Fundplan. Ort und
// Auflage im Gelände können sich ändern, angebrochene Packungen nicht.
export function fundablagen(m){
 const lager=m.bergablagen=new Map()
 const gruen=0x26635d,stahl=0x7d8989,dunkel=0x304046,holz=0xb48b5f,hell=0xe0e0cc
 // Vierteldrehung 0 öffnet nach +Z. Jeder sichtbare Teil ist derselbe
 // Körper, der den Zugriff von der Rückseite blockiert.
 function platz(alt,typ,raum,x,z,richtung,traeger){
  const id=m.id+'/'+alt+'/'+typ,{y:boden,phase}=m.nodes[raum]
  const winkel=richtung*Math.PI/2,c=Math.round(Math.cos(winkel)),s=Math.round(Math.sin(winkel))
  const teile=[]
  function teil(u,v,t,w,h,d,farbe,stil=6){
   const b={kind:'sablage',bau:true,mat:stil===19?'wood':'metal',farbe,stil,
    x:x+c*u+s*t,y:boden+v,z:z+c*t-s*u,w:s?d:w,h,d:s?w:d}
   m.solids.push(b)
   teile.push(b)
   return b
  }
  let platte
  switch(traeger){
  case 'panne':{
   // An der Pritsche liegt das Fach auf der bereits vorhandenen Schutzkiste.
   platte=m.solids.find(b=>b.id==='Schutzkiste')
   const h=platte.y+platte.h/2-boden
   teil(0,h+.28,-.254,1.09,.56,.056,gruen)
   for(const j of [-1,1])teil(j*.518,h+.146,.012,.053,.292,.476,gruen)
   teil(0,h+.37,-.217,.226,.062,.02,hell)
   teil(0,h+.37,-.217,.062,.226,.02,hell)
   break
  }
  case 'fach':
   platte=teil(0,.904,0,1.08,.084,.64,stahl)
   teil(0,1.072,-.292,1.08,.55,.056,dunkel)
   for(const j of [-1,1]){
    teil(j*.493,.843,-.137,.067,.27,.34,stahl)
    teil(j*.493,.978,0,.067,.07,.64,0xe2b350)
   }
   break
  case 'spind':
   platte=teil(0,.422,0,1.08,.844,.82,dunkel)
   teil(0,1.431,-.38,1.08,1.174,.06,stahl)
   teil(0,2.047,0,1.08,.058,.82,dunkel)
   for(const j of [-1,1]){
    teil(j*.51,1.431,.03,.06,1.174,.76,stahl)
    teil(j*.51,1.018,.67,.052,1.99,.52,gruen)
    teil(j*.475,1.013,.832,.018,.224,.046,hell)
   }
   break
  case 'sanitaet':
   platte=teil(0,1.004,0,.958,.069,.57,hell)
   teil(0,1.339,-.269,.958,.74,.05,gruen)
   teil(0,1.73,0,.958,.06,.57,gruen)
   for(const j of [-1,1])teil(j*.454,1.365,0,.05,.67,.57,gruen)
   teil(0,1.546,-.236,.236,.056,.02,hell)
   teil(0,1.546,-.236,.056,.236,.02,hell)
   break
  case 'station':
   platte=teil(0,.155,0,.96,.31,.68,stahl)
   teil(0,.92,-.336,.96,1.27,.06,gruen)
   break
  case 'werkbank':
   for(const j of [-1,1])teil(j*.557,.425,0,.115,.85,.804,gruen)
   platte=teil(0,.905,0,1.44,.11,.83,holz,19)
   teil(0,1.133,-.376,1.44,.346,.078,stahl)
   break
  case 'koffer':
   teil(0,.336,0,1.13,.672,.77,holz,19)
   platte=teil(0,.729,0,1.2,.114,.79,dunkel)
   teil(0,1.076,-.361,1.2,.58,.062,dunkel)
   teil(0,1.076,-.322,1.058,.447,.02,0x586157)
   for(const j of [-1,1])teil(j*.407,.73,.403,.092,.102,.028,0xc69c55)
   break
  }
  const ort={raum,phase,traeger,x,z,boden,winkel,y:platte.y+platte.h/2}
  lager.set(id,{ort,platte,teile})
 }

 platz('Strassengalerie','hp','Unteres Portal',-261.3,-22.73,2,'panne')
 platz('Strassengalerie','ammo','Strassengalerie',-191.52,-93.15,0,'fach')
 platz('Brückenansatz','hp','Strassengalerie',-163.4,-97.696,0,'sanitaet')
 platz('Bauhof','armor','Bauhof',-203.5,62.99,0,'spind')
 platz('Bauhof','hp','Bauhof',-216.3,76.037,2,'sanitaet')
 platz('Materiallager','ammo','Streckenposten',-171.2,-73.87,0,'koffer')
 platz('Strassengalerie','armor','Streckenposten',-169.7,-73.87,0,'spind')
 platz('Mittelpodest','hp','Bergungsbucht',-138.16,-60.72,2,'koffer')
 platz('Obere Galerie','ammo','Bergungsbucht',-131.28,-60.72,2,'werkbank')

 // Ein vollständiges Depot hinter der Tür zum Materiallager. Die zweite
 // Grundausstattung verteilt sich auf die beiden Antritte und die Galerie.
 platz('Alte Strasse','hp','Alte Strasse',4.77,.369,0,'sanitaet')
 platz('Wendeplatz','hp','Materiallager',6.74,7.869,0,'sanitaet')
 platz('Wendeplatz','armor','Materiallager',8.46,8.046,0,'spind')
 platz('Wendeplatz','ammo','Materiallager',1.01,13.126,2,'werkbank')
 platz('Oberer Lauf','armor','Oberer Lauf',29.292,9.262,-1,'spind')
 platz('Obere Galerie','armor','Werkbude',.648,15.45,1,'spind')
 platz('Werkbude','ammo','Werkbude',6.456,14.37,0,'werkbank')
 platz('Alte Strasse','armor','Brückenansatz',26.627,19.368,2,'spind')
 platz('Alte Strasse','ammo','Obere Galerie',214.11,-27.34,0,'fach')
 platz('Bauhütte','hp','Bauhütte',336.573,-155.16,1,'station')
 platz('Steinbrücke','ammo','Bauhütte',343.06,-159.65,0,'koffer')
 platz('Pförtnerhaus','armor','Pförtnerhaus',406.58,-107.19,2,'spind')
}
