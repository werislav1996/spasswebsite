// Zürcher Einbauten mit eigener Stellfläche. Bild und Standprobe verwenden
// dieselben Masse. Der übrige Möbelplan bleibt für die Reserven frei.
export function hausprofil(m,solid){
 const fest=(typ,x,y,z,w,h,d,mat='wood')=>solid(mat==='glass'?'sglass':'swall',x,y,z,w,h,d,mat,{bau:'Wohnhaus',haus:typ,modell:true,wohnbau:typ})
 fest('duschwand',17.535,13.043,4.284,.048,2.046,1.022,'glass')
 fest('putzschrank',16.568,13.024,8.836,.474,2.048,1.21,'metal')
 fest('kochnische',12.418,12.463,8.513,1.683,.926,.572)
 // Hinter der Tür liegt ein vor die Hoffassade gezogener Sanitärstrang.
 // Der geschlossene Trakt hat auf keinem Stock eine begehbare Platte.
 fest('privat',12.166,7.954,14.303,1.446,15.908,2.606,'concrete')
 fest('klapptisch',-15.29,.451,21.794,1.81,.902,.663)
 fest('waeschekorb',-16.636,.29,21.766,.604,.58,.491)
 fest('spielgeraet',31.628,.484,58.643,.535,.968,1.116,'metal')
 fest('pflanztrog',-24.21,.318,76.158,1.873,.636,.958,'concrete')
 for(let i=0;i<3;i++)fest('container',-36.45,.569,81.63+1.524*i,.962,1.138,1.375,'metal')
 // Das Nordfenster läuft bis zur Ecke des Parkdecks. Die offene Fuge
 // zwischen den beiden Häuserzeilen ist ein vergitterter Lichtschacht.
 fest('lichtschacht',-77.02,1.32,109.508,10.06,3.04,.22,'concrete')
 for(const x of [-81.967,-72.073])fest('wange',x,1.32,110.275,.166,3.04,1.31,'concrete')
}

export function garagenprofil(m,weg,mauer){
 const {a,b,w}=weg
 const west=a.x-w*.5,ost=a.x+w*.5,stufen=Math.ceil((b.y-a.y)/.165)
 // Wie beim gezeichneten Lauf werden die Stufen auf der Mittelachse
 // gleichmässig zwischen beiden Podesten verteilt. Die seitlichen Holme
 // gehören zum selben Profil wie die begehbare Wegdecke.
 m.ramps.push([west,ost,a.z,b.z,'z',a.y,b.y,stufen])
 weg.stufenzahl=stufen
 const fahrbahn=m.ways.find(e=>e.b===m.nodes.Rampenkopf)
 // Der graphische Weg beginnt in der Garagenmitte. Die Stützmauer
 // beginnt erst am Südtor, der Weg wird in der Kartenphase zugeschnitten.
 const tor=fahrbahn.a.z+fahrbahn.a.d/2
 const links=fahrbahn.a.x+fahrbahn.w*.5
 const rechts=west-.047
 mauer('mauer',(links+rechts)/2,2.42,(tor+b.z)/2,rechts-links,5.48,b.z-tor,'concrete',{wohnbau:'Stützmauer West'})
 mauer('mauer',ost+.233,2.42,(tor+b.z)/2,.372,5.48,b.z-tor,'concrete',{wohnbau:'Stützmauer Ost'})
}

export function wohnmoebel(m){
 const stuhl=m.props.find(p=>p.room==='Korrekturplatz'&&p.type==='stuhl')
 const pult=m.props.find(p=>p.room==='Korrekturplatz'&&p.type==='pult')
 // Die Sitzfläche endet vor der Pultkante. Der besondere Platz ist
 // seitlich zum Durchgang enger als der allgemeine Stellplan zulässt.
 const rechts=pult.x+pult.w/2
 Object.assign(stuhl,{wohnbau:'Korrekturstuhl',x:rechts+.348,z:pult.z-.22,w:.51,d:.49,angle:-Math.PI/2})
 const eintrag=m.moebelbericht.find(q=>q.raum==='Korrekturplatz'&&q.typ==='stuhl')
 Object.assign(eintrag,{ort:[stuhl.x,stuhl.z],ergebnis:'am Tisch',bezug:[pult.x,pult.z]})
 for(const bank of m.props.filter(q=>q.room==='Gemeinschaftshof'&&q.type==='bank')){
  // Blick von der inneren Bank zum bepflanzten Baumbeet.
  if(Math.abs(bank.x+28.25)<.3)bank.angle=Math.PI
 }
}
