// Die Schlüssel bezeichnen weiterhin die ursprünglichen Bestände im Spielstand.
// Je Zeile folgen x, z, Blickrichtung der Front in Vierteldrehungen und Bauart.
const standorte=[
 ['Flughalle/hp',-102.87,5.67,2,'sanitaet'],
 ['Flughalle/armor',-89.6,6.8,2,'kiste'],
 ['Flughalle/ammo',-99.25,6.1,2,'material'],
 ['Aussentor/hp',2835.7,-6.25,0,'sanitaet'],
 ['Aussentor/armor',2841.3,-6.25,0,'spind'],
 ['Aussentor/ammo',2848,-6.04,0,'material'],
 ['Werkbank/hp',2962.25,14.04,-1,'sanitaet'],
 ['Flugstand/hp',-61,-38.05,2,'bord'],
 ['Kaimauer/hp',2795.8,34.9,-1,'sanitaet'],
 ['Umkleide/hp',2900.6,25.7,1,'sockel'],
 ['Hallensteg/hp',2930,-6.79,0,'sanitaet'],
 ['Stegaufgang/armor',2902.4,5.2,2,'kiste'],
 ['Kaimauer/armor',2779.2,24.1,0,'kiste'],
 ['Kranstand/armor',2913.95,29.82,2,'spind','Umkleide'],
 ['Schichtbüro/armor',2878.93,114.86,2,'spind'],
 ['Hoftor/armor',2951.3,31.72,2,'kiste'],
 ['Boot auf Böcken/ammo',2916.9,18.5,2,'material'],
 ['Werkzeugraum/ammo',2987.45,20.21,0,'material'],
 ['Kranstand/ammo',2909,20.66,2,'material'],
 ['Segelmacherei/ammo',3057.74,37.04,2,'material','Packerei'],
 ['Werkbank/ammo',2950.7,20.98,2,'material']
]

const gruen=0x24746b,blech=0x627886,dunkel=0x293f4e,hell=0xdbe2d9,holz=0xa17c59
export function werftAblagen(m){
 m.werftAblagen=new Map()
 for(const [key,x,z,drehung,traeger,raum=key.split('/')[0]] of standorte){
  const {y:boden,phase}=m.nodes[raum],winkel=drehung*Math.PI/2
  const c=Math.round(Math.cos(winkel)),s=Math.round(Math.sin(winkel)),teile=[]
  // Dieselben Bauteile liefern Sicht, Kollision und die Oberkante für den Griff.
  function teil(u,v,t,w,h,d,farbe,stil=6){
   const b={kind:'sablage',bau:traeger,mat:stil===19?'wood':'metal',farbe,stil,
    x:x+c*u+s*t,y:boden+v,z:z+c*t-s*u,w:s?d:w,h,d:s?w:d}
   m.solids.push(b);teile.push(b)
   return b
  }
  // Die belastbaren Auszüge sind auch von oben begehbar. Der Kartenbau
  // hat die früheren Podeste bereits in m.decks eingetragen. Hier ergänzen
  // wir Belag und Standfläche gemeinsam, bevor der Bodenindex entsteht.
  function auflage(w,d,h){
   const platte=teil(0,h-.115,0,w,.23,d,blech)
   platte.modell=true // Die sichtbare Decke liefert swiss-welt.boden().
   const y=platte.y+platte.h/2,{inside,klang}=m.nodes[raum]
   ;(m.podeste??=[]).push({x,y,z,w:platte.w,d:platte.d,mat:'metal',name:raum,phase,inside,klang})
   m.decks.push([x-platte.w/2,x+platte.w/2,z-platte.d/2,z+platte.d/2,y])
   return platte
  }
  let platte
  switch(traeger){
  case 'sanitaet':
   teil(0,.355,0,.54,.71,.56,blech)
   platte=auflage(1.05,.92,.94)
   teil(0,1.35,-.50,1.05,.92,.08,gruen)
   for(const j of [-1,1])teil(j*.497,1.35,-.24,.056,.82,.44,gruen)
   teil(0,1.78,-.458,1.05,.06,.164,gruen)
   // Das Kreuz bleibt auch nach der Entnahme auf der Rückwand sichtbar.
   teil(0,1.537,-.45,.297,.081,.02,hell,12)
   teil(0,1.537,-.449,.081,.297,.02,hell,12)
   break
  case 'spind':
   teil(0,.324,0,1.16,.648,.96,dunkel)
   platte=auflage(1.16,.96,.878)
   teil(0,1.451,-.453,1.16,1.146,.054,blech)
   for(const j of [-1,1]){
    teil(j*.552,1.451,-.289,.056,1.146,.274,blech)
    teil(j*.552,1.042,.163,.056,1.968,.63,gruen)
    teil(j*.272,.466,.492,.422,.061,.024,blech)
   }
   teil(0,2.051,-.43,1.16,.054,.1,dunkel)
   break
  case 'bord':
   platte=auflage(1.42,.88,.887)
   for(const j of [-1,1])teil(.555*j,.518,-.4,.053,.278,.144,dunkel)
   break
  case 'sockel':
   teil(0,.112,0,.86,.224,.78,gruen)
   platte=auflage(.94,.84,.454)
   break
  default:{
   const material=traeger==='material'
   teil(0,.28,0,1.04,.56,.94,holz,19)
   platte=auflage(1.04,.94,.79)
   for(const j of [-1,1]){
    teil(j*.437,.395,.485,.054,.79,.03,dunkel)
    if(material)teil(j*.495,.853,0,.05,.126,.94,blech)
   }
   if(material)teil(0,1.049,-.445,.94,.518,.05,gruen)
   teil(0,.455,.488,.276,.074,.036,material?0xf5bd58:blech)
  }
  }
  const ort={x,y:platte.y+platte.h/2,z,raum,boden,phase,winkel,traeger}
  m.werftAblagen.set(m.id+'/'+key,{ort,platte,teile})
 }
}
