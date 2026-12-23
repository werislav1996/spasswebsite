// Der linke Schlüssel bezeichnet den bisherigen Bestand im Spielstand.
// Nur die Auflage ändert sich. Profil, Rang und angebrochene Packungen
// kommen weiterhin aus swiss-fundplan und swiss-versorgung.
const verteilung=[
 // Bestand, heutiger Raum, x, z, Rückseite, Möbel, ggf. kleineres Modell
 ['Pförtnerloge/armor','Pförtnerloge',62.16,-15.02,'S','Spind'],
 ['Waldtor/armor','Doppelgarage',6.87,13.2,'E','Heck'],
 ['Waldtor/ammo','Doppelgarage',5.08,15.13,'S','Transportkiste'],
 ['Wohnküche/hp','Waschraum',17.69,5.37,'N','Wandkasten'],
 ['Waschraum/hp','Vorrat',17.37,14.73,'S','Bord'],
 ['Gästeplatz/armor','Vorraum',23.49,9.23,'E','Spind'],
 ['Doppelgarage/armor','Keller',7.32,.56,'N','Truhe'],
 ['Doppelgarage/ammo','Haustechnik',15.78,.56,'N','Werkbank'],
 ['Waldtor/hp','Wohnküche',23.56,6.09,'E','Seitenfach'],
 ['Entrée/hp','Entrée',10.77,.37,'N','Bord'],
 ['Familienbad/hp','Familienbad',8.69,.37,'N','Bord','set'],
 ['Bibliothek/ammo','Bibliothek',9.05,12.21,'W','Schublade'],
 ['Galerie/armor','Galerie',1.64,8.48,'S','Truhe'],
 ['Pförtnerloge/ammo','Kofferboden',3.77,.56,'N','Koffer'],
 ['Dachflur/armor','Schnitt',11.83,.57,'N','Koffer'],
 ['Dachflur/hp','Dachflur',14.41,.56,'N','Truhe'],
 ['Requisite/armor','Requisite',7.66,14.94,'S','Koffer'],
 ['Seitengang/ammo','Requisite',5.46,12.54,'N','Truhe'],
 ['Dachflur/ammo','Seitengang',13.81,15.44,'S','Werkbank'],
 ['Bootshaus/hp','Bootshaus',19.45,65.16,'W','Sanität'],
 ['Bootshaus/ammo','Bootshaus',20.91,65.94,'S','Werkbank']
]
const stahl=0x536374,blech=0x253441,hell=0xe0dbce,eiche=0xb68b58,
 nuss=0x684333,petrol=0x2a5958,ocker=0xd3a44e
export function ablagen(m){
 const funde=m.meggenFunde=Object.create(null)
 for(const [key,raum,x,z,wand,traeger,modell] of verteilung){
  const {y:boden,phase}=m.nodes[raum],winkel=-'NESW'.indexOf(wand)*Math.PI/2
  const c=Math.round(Math.cos(winkel)),s=Math.round(Math.sin(winkel))
  // v läuft aus dem Fach zum Spieler. Solide Teile nutzen die normale
  // Kartenkollision. Insbesondere bleibt das Innere der Kästen offen.
  function teil(u,h,v,w,H,d,farbe,stil=6){
   const o={kind:'sbau',bau:true,id:'Ablage '+key,room:raum,mat:stil===19?'wood':'metal',
    x:x+u*c+v*s,y:boden+h,z:z+v*c-u*s,w:s?d:w,h:H,d:s?w:d,farbe,stil}
   m.solids.push(o)
   return o
  }
  let platte
  switch(traeger){
  case 'Bord':
   platte=teil(0,.981,0,.96,.052,.53,hell)
   for(const j of [-1,1])teil(.354*j,.842,-.23,.06,.24,.095,stahl)
   break
  case 'Wandkasten':case 'Seitenfach':{
   const k=traeger==='Seitenfach',farbe=k?petrol:hell
   platte=teil(0,.955,0,.88,.06,.53,farbe)
   teil(0,1.33,-.247,.88,.75,.05,k?nuss:petrol)
   for(const j of [-1,1])teil(j*.42,1.33,0,.04,.7,.53,farbe)
   teil(0,1.701,0,.88,.054,.53,farbe)
   if(k)teil(0,.466,0,.88,.932,.53,petrol)
   else teil(.8,1.32,.24,.73,.72,.049,hell)
   break
  }
  case 'Spind':
   platte=teil(0,.425,0,.93,.85,.74,blech)
   teil(0,1.428,-.34,.93,1.16,.06,stahl)
   for(const j of [-1,1])teil(j*.435,1.43,0,.06,1.16,.74,stahl)
   teil(0,2.022,0,.93,.051,.74,blech)
   teil(raum==='Vorraum'?.462:-.462,1.413,.772,.046,1.137,.818,petrol)
   break
  case 'Werkbank':
   for(const j of [-1,1])teil(j*.693,.424,0,.117,.848,.745,petrol)
   platte=teil(0,.89,0,1.65,.084,.83,eiche,19)
   teil(0,1.28,-.393,1.65,.7,.055,stahl)
   break
  case 'Sanität':
   platte=teil(0,.183,0,.94,.366,.61,petrol)
   teil(0,.833,-.29,.94,.94,.06,hell)
   break
  case 'Schublade':
   teil(0,.294,-.12,.88,.588,.54,nuss,19)
   platte=teil(0,.611,.085,.88,.057,.68,eiche,19)
   for(const j of [-1,1])teil(.426*j,.717,.093,.035,.164,.673,nuss,19)
   teil(0,.716,.416,.898,.166,.05,nuss,19)
   teil(0,.737,-.225,.88,.223,.084,nuss,19)
   teil(0,.877,-.18,.934,.069,.4,eiche,19)
   break
  default:{
   const heck=traeger==='Heck',holz=traeger==='Truhe',kiste=traeger==='Transportkiste'
   const w=heck?1.23:kiste?1:.97,d=heck?.685:.794,farbe=holz?nuss:kiste?0x536047:blech
   const hoch=heck?.117:kiste?.805:holz?.636:.536,unten=heck?.94:0
   platte=teil(0,unten+hoch/2,0,w,hoch,d,farbe,holz?19:6)
   teil(0,unten+hoch+.286,-d/2+.028,w,.572,.061,farbe,holz?19:6)
   for(const j of [-1,1])teil(j*(w/2-.021),unten+hoch+.045,0,.042,.09,d,farbe)
  }
  }
  const y=platte.y+platte.h/2
  funde[m.id+'/'+key]={raum,x,y,z,boden,phase,winkel,traeger,modell}
 }
}

export function funddetails(k,m){
 for(const f of Object.values(m.meggenFunde)){
  const {raum,x,y,z,winkel:a,boden,traeger}=f,c=Math.cos(a),s=Math.sin(a)
  const punkt=(u,h,v)=>[x+u*c+v*s,y+h,z+v*c-u*s]
  const B=(u,h,v,w,H,d,f,stil=6)=>k.box(...punkt(u,h,v),w,H,d,f,stil,0,a)
  const zeichen=(u,h,v)=>{for(const j of [0,1])B(u,h,v+j*.001,j?.088:.272,j?.272:.088,.016,0xa63234,12)}
  if(traeger==='Wandkasten')zeichen(.8,.337,.27)
  if(traeger==='Seitenfach'||traeger==='Spind'){
   for(const j of [-1,1])B(.211*j,-.442,traeger==='Spind'?.37:.268,.399,.77,.035,traeger==='Spind'?stahl:petrol)
   for(const j of [-1,1])B(.087*j,-.205,traeger==='Spind'?.395:.29,.038,.151,.031,ocker)
   if(traeger==='Spind')for(let i=0;i<3;i++)B(0,.759+i*.066,-.302,.54,.027,.021,blech)
  }
  if(traeger==='Werkbank')for(let i=0;i<4;i++){
   const u=(i-1.5)*.244
   B(u,.466,-.356,.048,.245,.024,hell)
   B(u,.354,-.351,.071,.14,.034,i%2?ocker:blech)
  }
  if(traeger==='Schublade')B(0,.093,.471,.24,.037,.066,ocker)
  if(['Koffer','Heck','Truhe','Transportkiste'].includes(traeger)){
   const d=traeger==='Heck'?.35:.398
   for(const j of [-1,1]){
    B(.313*j,-.077,d,.061,.127,.033,ocker)
    B(.314*j,.297,-d+.068,.053,.49,.019,stahl)
   }
   B(0,-.084,d+.034,.259,.042,.068,stahl)
   if(raum==='Requisite'||traeger==='Heck'){
    k.sign('BEGLEITUNG',...punkt(0,.441,-d+.079),.537,.106,a,hell,petrol)
    B(0,.33,-d+.07,.521,.035,.019,ocker,12)
   }
  }
  if(traeger!=='Bord'&&traeger!=='Wandkasten'&&traeger!=='Heck')k.shade(x,boden+.012,z,1.21,1.14)
 }
}
