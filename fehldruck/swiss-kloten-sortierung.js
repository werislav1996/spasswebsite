// Übergänge zwischen den Geschossen und Gepäcktransport auf Ebene 0.
// Die Wände enden am tatsächlichen Wanddurchbruch des jeweils nächsten Raums.
const stahl=0x344456,alu=0x8396a0,blau=0x113b61,schwarz=0x171f26,
 gelb=0xffc34b,weiss=0xe1f3fa,gruen=0x11705e,R=Math.PI/2
const passagen=[
 // x und z der Enden, Deckenhöhe, untere Kante
 [-64,-57,-64,-40,9.65,3],[-64,-40,-64,-27,6.65,0],
 [-64,-27,-64,3.125,4.92,0],[-61.5,5.625,0,5.625,3.65,0],
 [-121.5,54,-52.93,54,3.65,0],[-50.43,51.5,-50.43,19.375,3.65,0],
 [-47.93,16.875,-6,16.875,3.65,0],[46.125,36,46.125,62,4.16,0]
]
export function sortierBau(m){
 function teil(id,x,y,z,w,h,d,farbe=stahl,stil=6){
  m.solids.push({kind:stil===8?'sglass':'sbau',bau:true,id,x,y,z,w,h,d,farbe,stil,mat:stil===8?'glass':'metal'})
 }
 // Zwei Läufe führen zur Bandwarte, ein kurzer dritter zum Abgang.
 // Oberhalb des verglasten Brückenkopfs ist der Anschluss zum Flugzeug sichtbar.
 const stirn=m.solids.find(b=>b.kind==='swall'&&b.x===-48&&b.z===-62)
 Object.assign(stirn,{kind:'sglass',mat:'glass'})
 teil('Schiebetür B14',-48.13,7.58,-62,.18,3.16,3.4,alu)
 teil('Trennung B14',-64,10.1,-57,3.6,1.8,.21,blau)
 for(const [z,oben,unten] of [[-40,9.65,6.65],[-27,6.65,4.92],[3.125,4.92,3.65]])
  teil('Treppenabschluss',-64,(oben+unten)/2,z,5.14,oben-unten,.18,alu)
 const dach=(x,z,w,d,h)=>{
  teil('Gepäckdach',x,h+.09,z,w,.18,d,alu)
  m.schutz.push({x,y:h-1.9,z,w,d,h:3.8,klang:'tube'})
 }
 for(const [x,z,X,Z,h,y] of passagen){
  const quer=X!==x,l=quer?X-x:Z-z,a=(x+X)/2,b=(z+Z)/2
  const breite=x===46.125?8:5
  dach(a,b,quer?l:breite+.2,quer?breite+.2:l,h)
  for(const j of [-1,1]){
   const seite=(grund,oben,c,stil=6)=>teil('Gepäckgang',a+(quer?0:j*breite/2),(grund+oben)/2,
    b+(quer?j*breite/2:0),quer?l:.13,oben-grund,quer?.13:l,c,stil)
   if(h>4||!quer||j>0)seite(y,h,alu,17)
   else{
    seite(0,.75,stahl)
    seite(.75,2.76,0x8cb8c4,8)
    seite(2.76,h,alu)
   }
  }
 }
 // Aussenkanten der drei rechtwinkligen Anschlüsse, mit Vollboden bis zur Ecke.
 for(const [x,z,j] of [[-64,5.625,-1],[-50.43,54,1],[-50.43,16.875,-1]]){
  dach(x,z,5.2,5.2,3.65)
  teil('Eckwand',x+j*2.5,1.825,z,.13,3.65,5.14,stahl)
  teil('Eckwand',x,1.825,z+(z<17&&x===-50.43?-2.5:2.5),5,3.65,.13,stahl)
 }
 for(const [x,z,w,d] of [[0,5.625,.22,4],[-6,16.875,.22,4],[46.125,36,4,.22]]){
  teil('Sturz Sortierung',x,4.8,z,w,3.6,d,blau)
 }
 // Offenes Taxidach am alten Kontrollpunkt neben der Vorfahrt.
 dach(-188.25,-80.15,8.7,3.87,10.64)
 teil('Taxirückwand',-192.46,8.94,-80.15,.12,3.4,3.5,blau)
 for(const j of [-1,1])teil('Taxiglas',-188.25,8.32,-80.15+j*1.71,8.5,4.64,.08,0x9ec7d6,8)
 // Die nördliche Bandlinie hat zwei Lücken zwischen den Bestandsmodellen.
 for(const [l,r] of [[19.4,20.85],[25.65,27.35]]){
  teil('Rollenbahn',(l+r)/2,.677,-3.255,r-l-.08,.31,1.04,blau)
  for(const j of [-1,1])teil('Bandführung',(l+r)/2,.865,-3.255+j*.491,r-l-.08,.23,.074,alu)
 }
}

function schild(k,text,x,y,z,w,h,a,farbe=blau){
 const uv=k.stamp('Kloten/B14/'+text,w/h,(ctx,W,H,css)=>{
  ctx.fillStyle=css(farbe);ctx.fillRect(0,0,W,H)
  ctx.fillStyle=css(weiss);ctx.textAlign='center';ctx.textBaseline='middle'
  ctx.font='bold '+Math.round(H*.8)+'px Arial'
  ctx.fillText(text,W/2,H*.52,W*.94)
 },40)
 k.poster(uv,x,y,z,w,h,a)
}
function brueckenkopf(k){
 const {box:B,cyl:C,ell:E}=k
 // Angedockte Regionalmaschine quer zur Brücke. Die Tür liegt zwischen
 // den Falten des Balgs, die Nase ist durch die seitlichen Fenster zu sehen.
 C(-43,6.98,-69,5.78,27,5.78,weiss,6,R)
 E(-43,6.8,-55.4,5.75,5.42,8.92,weiss)
 B(-43,7.76,-52.06,3.9,.8,.57,schwarz,6,-.24)
 for(const j of [-1,1]){
  B(-43+2.87*j,6.6,-69,.09,.44,24,blau)
  for(let i=0;i<10;i++)B(-43+2.83*j,7.59,-66-i*1.49,.09,.53,.76,stahl)
  B(-43+8*j,5.58,-71,16,.35,4.6,alu,6,0,j*.21)
  C(-43+8.2*j,4.15,-69,2.6,4.4,2.6,alu,6,R)
  C(-43+8.2*j,4.15,-66.79,2.2,.12,2.2,schwarz,6,R)
  B(-48.25,7.55,-62+j*1.56,.3,3.13,.12,gelb,11)
  B(-48.25,7.9,-62+j*.8,.13,1,1.09,schwarz)
 }
 for(let i=0;i<7;i++)B(-47.84+i*.305,7.48,-62,.32,3.75,3.96,i%2?stahl:schwarz,7)
 B(-48.25,7.58,-62,.09,3.16,.071,schwarz)
 schild(k,'B 14    /    Gate closed',-48.32,9.43,-62,5,.66,-R)
 schild(k,'B 14    ↓    Gepäck / Baggage',-64,9.77,-57.126,4.94,.63,Math.PI)
 for(const j of [-1,1])B(-64+j*1.84,7.56,-57,.17,3.12,.3,gelb,11)
}
function foerderer(k,m,bewegt){
 const {box:B,cyl:C}=k
 for(const q of m.props){
  if(q.type!=='band'||!['Sortierband','Rücklauf'].includes(q.room))continue
  // Die vorhandenen Inseln enden mit angetriebener Rolle, seitlichen
  // Wangen und Puffer. Die durchgehende Linie besitzt nur zwei Endstücke.
  const quer=q.w>q.d
  for(const j of [-1,1]){
   const x=q.x+(quer?j:0)*(q.w/2-.135),z=q.z+(quer?0:j)*(q.d/2-.135)
   if(q.z<0&&x>15&&x<31.9)continue
   B(x,.38,z,quer?.24:1,.76,quer?1:.24,stahl,6)
   B(x,.91,z,quer?.18:1,.16,quer?1:.18,gelb,11)
  }
 }
 for(const [l,r] of [[19.4,20.85],[25.65,27.35]]){
  for(let x=l+.065;x<r;x+=.16)C(x,.825,-3.255,.13,.97,.13,alu,6,R)
  B((l+r)/2,.28,-3.255,.15,.56,.92,stahl,6)
 }
 // Portale um die Ein- und Ausgabefächer. Vom Querweg aus sind die
 // Rollen zwischen den Abdeckungen und die Koffer auf den Wagen sichtbar.
 for(const [x,id] of [[15.3,'01'],[31.5,'02']]){
  for(const j of [-1,1])B(x,.92,-3.255+j*.53,1.28,1.84,.111,blau,6)
  B(x,1.87,-3.25,1.28,.17,1.23,stahl,7)
  B(x,1.31,-3.25,.065,.89,1,schwarz,7)
  B(x,2.02,-3.255,.96,.095,.15,gelb,12)
  schild(k,'B 14   /   '+id,x,1.53,-2.654,1.23,.32,0)
 }
 for(const b of m.props.filter(b=>b.room==='Gepäckzüge'&&b.type==='wagenzug').slice(0,3)){
  B(b.x,1.51,b.z,1.01,.26,.55,0xb15d3c,6)
  B(b.x,1.51,b.z,.084,.282,.57,gelb)
 }
 // Der Gepäckkanal hinter der Scheibe begleitet den Hauptweg.
 B(-30.79,.66,2.32,61.22,.33,1.29,blau,6)
 B(-30.79,.84,2.32,61.22,.07,1.09,schwarz,18)
 for(const x of [-60.79,-.8]){
  for(const j of [-1,1])B(x,.94,2.32+j*.62,1.21,1.88,.095,stahl,6)
  B(x,1.91,2.32,1.21,.14,1.32,blau,6)
  B(x,1.35,2.32,.07,.97,1.16,schwarz,7)
 }
 for(let x=-61;x<0;x+=4)B(x,.27,2.32,.22,.54,1.14,stahl)
 const gruppe=k.begin(-59,0,2.32)
 for(const [dx,farbe] of [[0,0xbb4a29],[2.4,gruen],[8.3,0xc59443]]){
  B(-59+dx,1.14,2.32,.82,.51,.6,farbe,6)
  B(-59+dx,1.14,2.32,.087,.53,.614,weiss)
 }
 k.end()
 bewegt.push((s,o)=>{gruppe.position.x=-59+(o.motion?31:Math.min(48,Math.max(0,(s.t-86)*1.47)))})
}
export function sortierBild(k,m,bewegt){
 const {box:B,flat:F}=k
 brueckenkopf(k)
 schild(k,'Taxi   /   Check-in    →',-192.37,9.47,-80.15,3.3,.49,R)
 B(-190,10.49,-80.15,3.71,.09,.19,weiss,12)
 foerderer(k,m,bewegt)
 for(const [x,z,X,Z,h] of passagen){
  const quer=X!==x,l=quer?X-x:Z-z
  for(let i=1;i<l;i+=5.6){
   const a=x+(quer?i:0),b=z+(quer?0:i)
   B(a,h-.14,b,quer?.19:4.92,.26,quer?4.92:.19,stahl,6)
   B(a,h-.3,b,quer?.22:2.79,.078,quer?2.79:.22,weiss,12)
   for(const j of [-1,1]){
    const u=a+(quer?0:j*2.405),v=b+(quer?j*2.405:0)
    if(h<=4){
     B(u,1.8,v,.091,3.6,.091,stahl,6)
     B(u,1.02,v,quer?Math.min(l-i,5.61):.1,.16,quer?.1:Math.min(l-i,5.61),blau)
    }
   }
  }
 }
 for(const [x,z,X,Z] of [[-121,54,-50.43,54],[-50.43,54,-50.43,16.875],
   [-63,5.625,10,5.625],[-50.43,16.875,38,16.875],[27,17,27,29],[8,28,38,28],[46.125,37,46.125,62]]){
  const quer=X!==x,l=Math.abs(X-x+Z-z)
  for(let i=1;i<l-.85;i+=2.18){
   const a=x+i*Math.sign(X-x),b=z+i*Math.sign(Z-z),lang=i%5<1.5?1.09:1.87
   for(const j of [-1,1])F(a+(quer?0:j*1.04),.026,b+(quer?j*1.04:0),quer?lang:.081,quer?.081:lang,gelb)
  }
 }
 schild(k,'←   Gepäck / Baggage',-48.02,2.3,54,4.11,.64,-R,gruen)
 schild(k,'Zwischenlager    →',-50.43,2.21,14.46,4.36,.66,0,gruen)
 schild(k,'←    Sortierung',-64,2.28,8.04,4.11,.64,Math.PI,gruen)
 schild(k,'B 14    /    Gepäck',-.135,3.53,5.625,3.87,.56,-R)
 schild(k,'Vorfeld   /   Apron    ↑',46.125,3.44,35.86,4.1,.56,Math.PI,gruen)
 // Das Rücklaufband ist bei Schichtende noch in Betrieb.
 for(const [x,z] of [[19,3],[30,3],[7,27],[29,30]]){
  for(const j of [-1,1])B(x+j*2,5.55,z,.085,1.94,.083,stahl)
  B(x,4.53,z,5.12,.26,.28,blau,6)
  B(x,4.37,z,4.94,.069,.223,weiss,12)
  F(x,.024,z,6.42,5.5,0x93c9fc,13)
 }
 for(const j of [-1,1])B(24.5,5.17,-1.56+j*2.05,.063,2.85,.063,stahl)
 B(24.5,3.57,-1.56,.13,.67,4.9,blau,6)
 schild(k,'B 14    /    Sortierung',24.42,3.57,-1.56,4.83,.61,-R)
 schild(k,'Fundsachen    /    1 linker Ski',24.58,3.57,-1.56,4.83,.61,R)
}
