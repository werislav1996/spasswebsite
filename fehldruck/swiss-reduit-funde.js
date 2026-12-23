// Vorderseite in Vierteldrehungen ab +Z. Die Fundschlüssel und die
// Rangfolge je Profil stammen unverändert aus swiss-fundplan.
const plaetze=[
 // Raum, x, z, Richtung, Bauform, Oberkante, Breite, Belegung von links.
 ['Prüfstand',-225.3,-148.3,1,'schuerzen',.71,1.86,'armor'],
 ['Werkstatt',-298.9,-78.2,1,'schuerzen',.71,1.86,'armor'],
 ['Materialgang',-211.6,-73.6,0,'wagen',.48,1.45,'ammo'],
 ['Schichtausgabe',-177.55,-111.7,2,'wache',.85,1.52,'ammo'],
 ['Druckschleuse',-151.9,-64,1,'wache',.85,1.52,'ammo'],
 ['Kantine',-160.45,-122,1,'depot',.74,4.02,'hp armor ammo'],
 // Zwischen Bord und Bettpfosten bleibt nach der Landung Platz zum Wenden.
 ['Schlaftrakt',-44.32,-68.9,2,'nachtbord',.51,1.08,'hp'],
 ['Unterkunft',-32,-88.57,0,'nachtbord',.51,1.18,'hp'],
 ['Sanität',13.95,-64,-1,'hilfe',.37,1.42,'hp'],
 ['Pumpenraum',.4,20.85,2,'hilfe',.79,1.42,'hp'],
 ['Kabelgang',2.85,30.96,2,'bank',.55,2.86,'armor ammo'],
 ['Maschinensaal',13.03,20.66,2,'wagen',.67,2.85,'hp ammo'],
 ['Schaltnische',49.94,16,-1,'fach',.73,1.54,'armor'],
 ['Schaltgang',40,30.92,2,'depot',.84,4.5,'hp armor ammo'],
 ['Schichtzimmer',67.55,-40.57,0,'bank',.52,1.47,'armor'],
 ['Werkstatt',-295,-67.5,1,'koffer',.89,1.93,'fahrzeugkoffer','A/3'],
 ['Schichtzimmer',65.5,-40.65,0,'spind',.91,1.92,'bereitschaft','F/35']
]
const stahl=0x647780,schwarz=0x222d33,oxyd=0x35564f,hilfe=0x197268

export function reduitAblagen(m){
 m.reduitFunde={}
 m.reduitWaffen={}
 m.reduitMoebel=[]
 m.podeste??=[]
 for(const [raum,x,z,drehung,traeger,hoch,breit,belegung,wache] of plaetze){
  const {y:boden,phase}=m.nodes[raum],winkel=drehung*Math.PI/2
  const c=Math.round(Math.cos(winkel)),s=Math.round(Math.sin(winkel))
  const ort=(u,v,t)=>({x:x+c*u+s*t,y:boden+v,z:z+c*t-s*u})
  const tiefe=wache?1.08:.96
  const block=(u,v,t,w,h,d,farbe,stil=6)=>{
   const o={...ort(u,v,t),w:s?d:w,h,d:s?w:d,kind:'sablage',bau:true,
    room:raum,mat:stil===19?'wood':'metal',farbe,stil}
   m.solids.push(o)
   return o
  }
  const fach=traeger==='fach'||traeger==='hilfe'||traeger==='spind'
  const farbe=traeger==='hilfe'?hilfe:fach||traeger==='schuerzen'?oxyd:stahl
  const bank=traeger==='bank'||traeger==='nachtbord'
  const platte=block(0,hoch/2,0,breit,hoch,tiefe,bank?0x846345:farbe,bank?19:6)
  const y=platte.y+platte.h/2
  // Dieselbe Oberkante für Sprung, Standprobe, Treffer und Unterseite der
  // Fundmodelle. Tiefe offene Fächer haben keinen Quader vor dem Griff.
  m.podeste.push({name:raum,phase,x,y,z,w:platte.w,d:platte.d,mat:platte.mat})
  const h=fach||traeger==='schuerzen'?2.12:traeger==='koffer'?1.7:
   traeger==='depot'?1.6:traeger==='wache'?1.42:traeger==='wagen'?1.32:1.21
  block(0,(h+hoch)/2,-tiefe/2+.032,breit,h-hoch,.064,farbe)
  if(fach){
   for(const j of [-1,1])block(j*(breit/2-.028),(h+hoch)/2,.032,.056,h-hoch,tiefe-.064,farbe)
   // Oben ein Winkelprofil an der Rückwand, die Standfläche bleibt frei.
   block(0,h+.034,-tiefe/2+.047,breit,.068,.094,schwarz)
  }
  if(traeger==='koffer'){
   // Seitenwange der Annahme. Vom Tor sieht man den Deckel, der Griff
   // wird erst beim Abbiegen in den Gang neben der Werkbank sichtbar.
   block(breit/2-.035,(hoch+1.57)/2,.032,.07,1.57-hoch,tiefe-.064,schwarz)
   block(-.035,hoch+.081,tiefe/2-.024,breit-.07,.162,.048,schwarz)
  }
  const faecher=belegung.split(' ')
  for(const [i,key] of faecher.entries()){
   const u=(i-(faecher.length-1)/2)*breit/faecher.length
   const f={...ort(u,hoch,0),y,raum,traeger,winkel,boden,phase}
   if(wache)m.reduitWaffen[m.id+'/'+key]={...f,posten:m.id+'/'+wache}
   else m.reduitFunde[raum+'/'+key]=f
  }
  m.reduitMoebel.push({x,z,boden,winkel,traeger,hoch,breit,tiefe,h,ort})
 }
}
