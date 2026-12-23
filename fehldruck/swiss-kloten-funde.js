// Der Schlüssel bleibt der des bisherigen Spielstands. Nur Einsatzort und
// Auflage ändern sich, nie Art, Rang oder Restmenge einer Packung.
// Alter Schlüssel, x, z, Rückseite, Bauform, abweichender tatsächlicher Raum.
const plaetze=[
 ['Schalter/armor',-182,-51,'S','spind'],
 ['Abflughalle/hp',-140.55,-57.2,'W','hilfe'],
 ['Abflughalle/ammo',-85.45,-66.7,'E','kiste'],
 ['Personalkontrolle/ammo',-184.5,-32,'W','kiste'],
 ['Personalkontrolle/hp',-138,-24,'S','bord','Pausenraum Crew'],
 ['Werkstatt/hp',-171.5,51,'W','hilfe','Ankunftshalle'],
 ['Ankunftshalle/armor',-151,65,'S','spind'],
 ['Zwischenlager/ammo',-3,12.25,'N','kiste'],
 ['Pausenraum Crew/hp',48.45,12.25,'N','hilfe','Werkstatt'],
 ['Gepäckzüge/armor',29,36.5,'S','bank'],
 ['Wartung/hp',53,29.6,'E','hilfe'],
 ['Wartung/armor',49.5,35,'S','spind'],
 ['Wartung/ammo',48.78,23.5,'N','wagen'],
 ['Standplatz/hp',107.25,92.8,'S','hilfe'],
 ['Standplatz/armor',110.3,92.8,'S','bank'],
 ['Standplatz/ammo',113.35,92.8,'S','kiste'],
 ['Hangarwerkstatt/hp',290,138.5,'S','bord'],
 ['Hangarwerkstatt/ammo',277,123,'W','kiste'],
 ['Frachthangar/armor',276,175,'N','spind'],
 ['Geräteausgabe/armor',129,153,'W','spind'],
 ['Motorenprüfung/ammo',165,230.5,'N','wagen']
]

export function klotenAblagen(m){
 const funde=m.klotenFunde=Object.create(null)
 for(const [key,x,z,seite,form,raum=key.split('/')[0]] of plaetze){
  const {y,phase}=m.nodes[raum],quer=seite==='W'||seite==='E'
  const richtung=seite==='W'||seite==='N'?-1:1
  const kiste=form==='kiste',spind=form==='spind',hilfe=form==='hilfe',wagen=form==='wagen'
  // Der niedrige Auszug ist wie eine Stufe begehbar. Kartendeck und
  // Bodenindex benutzen dieselbe Oberkante, auch nach dem Leerräumen.
  const sockel=wagen?.21:kiste?.15:spind?.12:.18
  const farbe=hilfe||form==='bord'?0x17816a:kiste?0x565e40:spind?0x315575:0x47596a
  const w=quer?1:1.88,d=quer?1.88:1,oben=y+sockel
  const id=m.id+'/'+key
  funde[id]={x,y:oben,z,phase,raum}
  m.trottoirs.push({name:raum,x,y:oben,z,w,d,phase,farbe,stil:6,mat:'metal'})
  m.decks.push([x-w/2,x+w/2,z-d/2,z+d/2,oben])
  // Lokale Koordinaten entlang der Rückwand und in Richtung Wand.
  function teil(a,h,b,l,H,t,c,stil=6){
   m.solids.push({kind:'sbau',bau:true,id:'Ablage '+key,room:raum,mat:'metal',
    x:x+(quer?b*richtung:a),y:y+h,z:z+(quer?a:b*richtung),
    w:quer?t:l,h:H,d:quer?l:t,farbe:c,stil})
  }
  const hoch=spind?1.97:hilfe?1.67:wagen?.94:kiste?.77:form==='bord'?1.18:.86
  teil(0,hoch/2,.58,1.87,hoch,.16,farbe)
  if(hilfe||form==='bord'){
   teil(0,hoch-.34,.481,.39,.106,.045,0xffffff,12)
   teil(0,hoch-.34,.477,.106,.39,.048,0xffffff,12)
  }else if(spind){
   for(const j of [-1,1]){
    teil(.88*j,hoch/2,.36,.08,hoch,.31,farbe)
    for(const h of [1.45,1.54,1.63])teil(.47*j,h,.474,.38,.036,.055,0x172d3c)
   }
  }else if(kiste||wagen){
   for(const j of [-1,1])teil(.73*j,hoch/2,.467,.095,hoch,.07,0x283033)
   teil(0,hoch-.09,.466,wagen?1.78:.56,.08,.07,0xe3b64b)
  }else{
   // Neben der Sitzplatte bleiben auf beiden Seiten 36 cm tragender
   // Sockel. Beim Absteigen liegt der Spielerradius schon neben dem Holz.
   teil(0,.32,.35,1.16,.16,.3,0x875637)
  }
  // Überdachte Nische am Rand des Standplatzes. Der Zugang schaut
  // zum Tunnel, Rücken und Seiten schirmen den offenen Platz ab.
  if(key==='Standplatz/armor'){
   teil(0,1.42,.885,9.24,2.84,.3,0x51636b)
   for(const j of [-1,1])teil(j*4.52,1.42,-.45,.2,2.84,2.37,0x354652)
   teil(0,2.93,-.44,9.43,.18,3.06,0x354652)
   teil(0,2.77,-1.67,7.88,.12,.14,0xd7eff3,12)
  }
 }
}
