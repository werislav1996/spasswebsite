// Zustandsanzeigen an den realen Arbeitsplätzen. Nur die Simulation
// entscheidet über Abfahrt, Verluste, gefundene Belege und Sendeschluss.
const R=Math.PI/2,rot=0xb12b22,gelb=0xffc654,stahl=0x455566,grau=0xb8baba,schwarz=0x17212a
const weiss=0xfff3cf,gruen=0x67ffb1,blau=0x245079

export function leitstand(k,m,bewegt){
 const {box:B,sign:S}=k
 // Der bestehende Streckenblock zeigt den Alarm. Darunter sitzen
 // acht mechanische Fallklappen, darüber der aktive Streckenabschnitt.
 B(2.5,37.78,.48,2.88,.21,.12,schwarz)
 for(let i=0;i<8;i++){
  const x=1.31+.34*i
  B(x,37.78,.55,.235,.12,.031,rot,12)
  const an=k.begin(x,37.78,.582)
  an.name='Techniker '+(i+1)+' · Status'
  B(x,37.78,.582,.235,.12,.026,gruen,12)
  k.end()
  bewegt.push(s=>{an.visible=s.sw.adlerauge.zug.personen[i].status!=='tot'})
 }
 B(2.5,38.985,.18,3.05,.48,.15,schwarz,6)
 for(const [i,text] of ['ABFAHRT','VIADUKT','PORTAL'].entries()){
  const x=1.53+.97*i
  S(text,x,39.04,.268,.84,.17,0,weiss,schwarz,0,0,31)
  const linie=k.begin(x,38.84,.27)
  linie.name='Abschnitt '+text
  B(x,38.84,.27,.82,.057,.027,gelb,12)
  k.end()
  bewegt.push(s=>{linie.visible=s.sw.phase===3+i})
 }
}

export function archiv(k,m,bewegt){
 const {box:B,sign:S,flat:F}=k
 // Markierung und Licht unterscheiden sich auch in ihrer Form. Die
 // Schienen hängen unter der Decke, die Wegkanten bleiben bodenbündig.
 for(const [raum,titel,farbe,licht,n] of [
  ['Materialgang','01   MATERIAL',0x755025,gelb,1],
  ['Filmarchiv','02   FILMARCHIV',0x214554,0x8de0f7,2],
  ['Regie','03   AUFNAHME',0x711919,0xff6541,3]
 ]){
  const {x,y,z,w,d,h}=m.nodes[raum],Y=y+h-.66
  for(const s of [-1,1]){
   const Z=z+s*1.86
   B(x,y+.018,Z,w-.5,.014,.083,farbe)
   B(x,Y+.48,Z,w-.32,.106,.11,stahl,6)
   for(let j=-2;j<=2;j++){
    const X=x+j*w*.18
    B(X,Y+.38,Z,1.36,.057,.098,licht,12)
    F(X,y+.033,Z,3.47,2.91,licht,13)
    for(let i=0;i<n;i++)F(X+i*.29,y+.031,Z+s*.41,.176,.64,licht,0,-s*.44)
   }
  }
  const X=x-w*.24,mitte=raum==='Regie'?z-3.6:z
  B(X,Y,mitte,.17,.87,3.89,farbe)
  for(const i of [-1,1]){
   B(X,Y+.42,mitte+i*1.51,.06,.76,.06,stahl)
   S(titel,X+i*.095,Y,mitte,3.4,.454,i*R,weiss,farbe,0,0,42)
  }
 }
 // Archivnummern und Filmdosen auf vorhandenen Regalflächen.
 let n=0
 for(const b of m.props)if(b.type==='regal'&&b.room==='Filmarchiv'){
  const y=b.y+b.h*.5
  for(let j=0;j<3;j++)k.cyl(b.x,y+.066+j*.126,b.z,.47,.12,.47,j===2?blau:grau,6)
  const a=b.angle
  S('F '+String(++n).padStart(2,'0'),b.x+Math.sin(a)*.25,y+.18,b.z+Math.cos(a)*.25,.36,.157,a,weiss,schwarz,0,0,24)
 }
 B(109,3.09,16.76,1.56,.35,.55,schwarz,6)
 const lampe=k.begin(109,3.09,17.08)
 lampe.name='Aufnahmeleuchte'
 B(109,3.09,17.08,1.42,.249,.162,0xff5142,12)
 F(109,.03,18,4.7,3.36,rot,13)
 k.end()
 bewegt.push(s=>{lampe.visible=!s.sw.evidence})
}

export function flugfeld(k,m,bewegt){
 const {box:B,flat:F,sign:S}=k
 for(const [name,farbe,text] of [['Westhangar',gelb,'WEST'],['Nordhalle',weiss,'NORD']]){
  const {x,y,z,w,h,d}=m.nodes[name],Y=y+h+.2
  // Aus der Fernstation erkennbares Dachzeichen. Die kleinere Kopie
  // hängt im Inneren über dem Weg zur Stirnseite.
  function symbol(X,Y,Z,r,oben){
   if(name==='Westhangar'){
    k.halo(X,Y,Z,r*2,r*2,oben?.14:r*.36,farbe,oben?4:12,oben?R:0)
    for(let j=0;j<3;j++){
     const a=j*Math.PI*2/3,dx=Math.sin(a)*r*.37,dz=Math.cos(a)*r*.37
     if(oben)B(X+dx,Y+.04,Z+dz,r*.15,.04,r*.79,farbe,4,0,a+.17)
     else B(X+dx,Y+dz,Z+.03,r*.15,r*.79,.038,farbe,12,0,0,-a-.17)
    }
   }else for(const j of [-1,1]){
    if(oben)F(X+j*r*.47,Y,Z,r*.42,r*1.72,farbe,4,.32)
    else B(X+j*r*.47,Y,Z,r*.42,r*1.72,.029,farbe,12,0,0,-.32)
   }
  }
  // Der Westhangar hat ein Sägezahndach mit vorhandener H1-Schrift.
  // Das Zeichen liegt seitlich auf der freien ersten Dachfläche.
  const west=name==='Westhangar'
  if(west){
   const schild=k.begin(-161.8,13.82,z)
   symbol(-161.8,13.82,z,5.74,true)
   schild.rotation.z=.108
   k.end()
  }else symbol(x,y+h+1.14,z,9.4,true)
  const Z=z+d*.18
  B(x,Y-1.91,Z,11,2.94,.23,schwarz,6)
  for(const j of [-1,1])B(x+j*4.66,Y-.51,Z,.13,1.01,.13,stahl)
  symbol(x-3.8,Y-1.91,Z+.136,1.18,false)
  S(text,x+1.46,Y-1.91,Z+.136,6.42,1.76,0,farbe,schwarz,0,0,53)
  S(text,x,Y-1.91,Z-.136,7.56,1.81,Math.PI,farbe,schwarz,0,0,53)
  for(let i=0;i<3;i++){
   const lampen=[]
   for(const j of [-1,1])for(const dZ of i?[-i,i]:[0]){
    const X=x+j*(w/2-.81),Z=z+dZ*d*.217
    const basis=west?13.78+j*5.89*Math.tan(.108):y+h+1.09
    B(X,basis+.1,Z,.42,.22,.42,rot)
    lampen.push([X,basis+.32,Z])
   }
   const blitz=k.begin(x,Y,z)
   for(const punkt of lampen)k.cyl(...punkt,.28,.24,.28,0xff5624,12)
   k.end()
   bewegt.push((s,o)=>{blitz.visible=o.motion||(s.t*.48+i*.14)%1<.6})
  }
 }
}

// Zweimal dieselbe falsche Häuserfront, einmal schwebend am Kran, einmal
// auf der Transportpritsche. Die Fahrgasse im Norden bleibt frei.
function fassade(k,x,y,z){
 const {box:B}=k
 B(x,y+3.45,z,10,6.9,.28,0xcc9f72,17)
 for(const d of [-1,1]){
  const Z=z+d*.17
  for(const j of [-3,0,3]){
   B(x+j,y+4.5,Z,1.94,2.69,.16,weiss)
   B(x+j,y+4.5,Z+d*.1,1.63,2.4,.06,0x24394e)
   B(x+j,y+4.5,Z+d*.15,.081,2.49,.051,grau)
   B(x+j,y+4.8,Z+d*.15,1.77,.1,.051,grau)
  }
  B(x,y+1.6,Z,9.96,1.48,.15,rot)
  k.sign('MORGENROT',x,y+1.6,Z+d*.085,8,1.07,d<0?Math.PI:0,weiss,rot,0,0,56)
 }
 for(let i=-4;i<=4;i+=2)B(x+i,y+3.45,z+.41,.17,6.98,.15,0x86542f,19)
 B(x,y+6.98,z,10.67,.29,.61,stahl,6)
}
export function werkring(k,m,bewegt){
 const {box:B,cyl:C,wire:W}=k
 const z=48
 B(176,5.32,z,61,1.3,10,0x696c65,17)
 for(const X of [152,199])for(const Z of [z-3.65,z+3.65]){
  B(X,15,Z,1.15,18.2,1.15,gelb,6)
  B(X,6.34,Z,2.7,1.36,2.7,stahl,6)
  B(X,8.27,Z,1.22,1.69,1.22,gelb,11)
  for(let j=0;j<4;j++)W(X,7+4*j,Z,X,11+4*j,2*z-Z,.2,stahl,'box')
 }
 for(const d of [-1,1]){
  B(175.5,24,z+d*3.65,52,1.43,1.36,gelb,6)
  B(175.5,25,z+d*3.65,52,.33,.48,stahl,6)
 }
 B(155.32,21.79,z-3.68,4.4,3.13,3.3,stahl,6)
 B(155.32,22,z-5.38,3.71,1.74,.08,0x577782,8)
 B(170,25.59,z,9,1.12,9,stahl,6)
 for(const d of [-1,1])W(170+d*4,25.57,z,170+d*4,21.6,z,.106,schwarz)
 const last=k.begin(170,21.6,z)
 last.name='Kulissenkran'
 B(170,21.6,z,9.62,.53,.88,gelb,11)
 for(const i of [-4,4])W(170+i,21.55,z,170+i,19.08,z,.13,schwarz)
 fassade(k,170,12,z)
 k.end()
 bewegt.push((s,o)=>{last.rotation.z=o.motion?0:.032*Math.sin(s.t*.67)})
 B(188,7.25,z,15,.54,3.47,stahl,6)
 for(const x of [182.2,183.88,192.22,193.93])for(const d of [-1,1]){
  C(x,6.69,z+d*1.46,1.44,.62,1.44,schwarz,0,R)
  C(x,6.69,z+d*1.8,.72,.086,.72,grau,6,R)
 }
 fassade(k,188,7.53,z)
 // Die Markierung taucht erst an der echten Werkbank wieder auf.
 const b=m.props.find(b=>b.room==='Kulissenbau'&&b.type==='werkbank')
 k.sign('MORGENROT',b.x,b.y+b.h*.5+.027,b.z,.86,.26,b.angle,weiss,rot,0,-R)
}

export function druckausgabe(k,m,bewegt){
 const {box:B,sign:S}=k
 const druck=m.props.find(p=>p.room==='Publikumsfoyer'&&p.type==='tresen')
 const x=druck.x,y=druck.y+druck.h*.5,z=druck.z
 B(x,y+.26,z,.94,.51,.63,stahl,6)
 B(x,y+.52,z,.79,.035,.48,schwarz)
 B(x,y+.27,z+.321,.65,.113,.024,schwarz)
 const seite=k.begin(x,y+.23,z+.34)
 seite.name='Sonderausgabe'
 B(x,y+.23,z+.71,.53,.021,.75,weiss)
 S('MORGENROT',x,y+.244,z+.44,.475,.085,0,weiss,rot,0,-R,25)
 S('DER BEWEIS',x,y+.244,z+.551,.458,.078,0,schwarz,weiss,0,-R,26)
 for(let i=0;i<9;i++)B(x,y+.244,z+.63+i*.044,.46,.005,.017,schwarz)
 k.end()
 const titel=['SENDEPAUSE','ORIGINAL','ZUGESCHALTET','DER BEWEIS']
 for(const [x,y,z,a] of [[87.5,16.6,4.13,0],[164,28.46,1.27,0]]){
  B(x,y,z,13.6,2.31,.26,schwarz,6)
  for(const d of [-1,1]){
   if(y>20)B(x+d*5.6,25.78,z,.28,3.56,.28,stahl,6)
   else B(x+d*5.6,y+1.65,z,.1,1.88,.12,stahl)
  }
  S('MORGENROT',x-4.48,y,z+.139,4.1,1.62,a,weiss,rot,0,0,44)
  for(const [i,text] of titel.entries()){
   const zeile=k.begin(x,y,z)
   zeile.name='Sendetafel '+i
   S(text,x+2.1,y,z+.14,8.66,1.28,a,i===3?0x12202a:weiss,i===3?gelb:schwarz,0,0,44)
   k.end()
   bewegt.push(s=>{zeile.visible=(s.sw.unterbruch?0:s.sw.sendeschritt??0)===i})
  }
 }
 bewegt.push((s,o)=>{
  const q=s.sw
  seite.visible=q.sendeschritt===3
  seite.scale.z=o.motion||q.sendestart==null?1:Math.max(.01,Math.min(1,(s.t-q.sendestart)*.74))
 })
}
