// Die Schlüssel gehören zum Inventar, unabhängig vom aktuell abgelegten Modell.
export const thunerKoffer=Object.freeze({
 'swiss11/Werkzeug/waffe':'double',
 'swiss11/Fundus/waffe':'uzi'
})

// Raum/Typ, Welt-x/z, Rückwandrichtung, Höhe und Form der Auflage.
// Die Mitte jedes Depots bleibt für beide Richtungen des Dienstwegs frei.
const plaetze=[
 ['Portierloge/hp',-40,-14.7,'E',.34,'sanität'],
 ['Reifentreppe/hp',5.8,3.42,'N',.46,'bank'],
 ['Reifentreppe/ammo',7.24,3.42,'N',.46,'tasche'],
 ['Umkleide/hp',1.12,18.75,'W',.78,'sanität'],
 ['Umkleide/armor',7.05,20.04,'N',.46,'bank'],
 ['Personalgang/hp',31,6.02,'N',.83,'sanität'],
 ['Personalgang/armor',32.57,6.02,'N',.46,'bank'],
 ['Personalgang/ammo',42.15,6.02,'N',.64,'tasche'],
 ['Werkzeug/ammo',5.52,34.03,'N',.68,'ausgabe'],
 ['Werkzeug/waffe',15.2,43.08,'N',.49,'koffer'],
 ['Prüfstand/armor',63.9,2.38,'N',.83,'ausgabe'],
 ['Montage/hp',33,46.65,'S',.84,'ausgabe'],
 ['Montage/armor',34.59,46.65,'S',.46,'bank'],
 ['Montage/ammo',36.18,46.65,'S',.64,'tasche'],
 ['Glasdach/armor',1199,1.4,'N',.46,'insel'],
 ['Glasdach/ammo',1200.04,1.4,'N',.46,'insel'],
 ['Pausenraum/hp',1237.12,-23.04,'S',.78,'sanität'],
 ['Pausenraum/ammo',1238.66,-23.04,'S',.46,'tasche'],
 ['Requisite/hp',1237.7,25.92,'S',.65,'sanität'],
 ['Requisite/armor',1239.32,25.92,'S',.65,'ausgabe'],
 ['Malersaal/ammo',1266.54,47.8,'S',.81,'tasche'],
 ['Fundus/armor',1295.68,44.37,'S',.48,'spind'],
 ['Fundus/waffe',1293.7,44.37,'S',.73,'koffer'],
 ['Kulissenbau/hp',1267.14,-9.38,'N',.81,'ausgabe'],
 ['Kulissenbau/armor',1268.72,-9.38,'N',.46,'bank'],
 ['Kulissenbau/ammo',1270.3,-9.38,'N',.81,'ausgabe']
]
export function thunerFund(m,raum,typ){
 return m.thunerFunde[raum+'/'+typ]
}
export function thunerAblagen(m){
 m.thunerFunde=Object.create(null)
 m.waffenorte=Object.create(null)
 for(const [key,x,z,seite,h,form] of plaetze){
  const [raum,typ]=key.split('/'),{phase,y:boden}=m.nodes[raum],y=boden+h
  const quer=seite==='W'||seite==='E',vor=seite==='W'||seite==='N'?-1:1
  const winkel={N:0,S:Math.PI,W:Math.PI/2,E:-Math.PI/2}[seite]
  const waffe=typ==='waffe',id=m.id+'/'+key
  const f={x,y,z,boden,phase,raum,winkel,traeger:form}
  if(waffe){
   m.spots[id]=[x,y+.106,z]
   m.waffenorte[id]=f
  }else m.thunerFunde[key]=f
  const gruen=0x265d58,grau=0x43545b,dunkel=0x212c33,holz=0x936944,hell=0xded9be
  const hilfe=form==='sanität',spind=form==='spind',insel=form==='insel'
  const breite=waffe?1.83:insel?1.03:1.41,tiefe=waffe?.92:.82
  const farbe=hilfe?gruen:form==='bank'?holz:spind?0x366379:grau
  // Begehbare Oberseite wie bei den Auszügen in Kloten. Die geschlossene
  // Front trägt das Deck. Der freie Griff reicht von vorne bis zum Modell.
  m.podeste.push({x,y,z,w:quer?tiefe:breite,d:quer?breite:tiefe,phase,name:raum,mat:'metal'})
  function teil(u,v,t,w,H,d,farbe,stil=6){
   m.solids.push({kind:'sbau',bau:true,room:raum,id:'Ausgabe '+key,mat:stil===19?'wood':'metal',
    x:x+(quer?t*vor:u),y:boden+v,z:z+(quer?u:t*vor),w:quer?d:w,h:H,d:quer?w:d,farbe,stil})
  }
  teil(0,(h-.04)/2,0,breite+.025,h-.04,tiefe+.025,farbe,form==='bank'?19:6)
  const lehne=spind?1.47:hilfe?.71:waffe?.76:insel?.23:.35
  teil(0,h+lehne/2-.045,tiefe/2+.04,breite,lehne+.09,.085,farbe)
  if(hilfe){
   teil(0,h+.5,tiefe/2-.012,.34,.086,.025,hell,12)
   teil(0,h+.5,tiefe/2-.012,.086,.34,.025,hell,12)
  }else if(spind||waffe||form==='tasche'){
   for(const j of [-1,1]){
    teil(j*(breite/2-.04),h+(spind?.74:.036),0,.064,spind?1.48:.072,tiefe,dunkel)
    teil(j*breite*.31,h-.12,-tiefe/2-.028,.075,.15,.045,hell)
   }
   if(waffe)teil(0,h+.42,tiefe/2-.012,breite-.14,.52,.02,dunkel)
  }else teil(0,h-.116,-tiefe/2-.025,breite*.79,.053,.04,insel?0xffba3b:dunkel)
 }
}
