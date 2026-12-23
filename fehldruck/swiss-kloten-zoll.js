// Unter dem Vordach bleibt die alte Fussroute bis Z 358 einschliesslich
// der seitlichen Rückwege frei. Hinter dem zweiten Tor fährt nur die Limousine.
const R=Math.PI/2,radius=11,gerade=362-262.7,bogen=R*radius,auslauf=16
const anteil=t=>Math.max(0,Math.min(1,t))
export function zollFahrt(u){
 // Bis hinter dem Hallentor dieselben Zeiten und Positionen wie in den
 // bestehenden Spielständen. Auf dem Zubringer beschleunigen, vor der Kurve
 // wieder auf 8,4 m/s abbremsen. Weg und Tangente am Übergang sind stetig.
 const t=anteil(u),v=anteil((t-.15)/.60)
 const s=91*t+(gerade+bogen+auslauf-91)*v*v*(3-2*v)
 if(s<gerade)return {x:206,z:262.7+s,winkel:0}
 const a=Math.min(R,(s-gerade)/radius)
 return {x:217-radius*Math.cos(a)+Math.max(0,s-gerade-bogen),z:362+radius*Math.sin(a),winkel:a}
}
// Erst jenseits der Schliesskante sinkt das Gitter. Es folgt dem tatsächlichen
// Weg und bleibt daher bei einem Bremsmanöver vor der Schranke offen.
export const zollHub=f=>1-anteil((f-.74)/.095)

const stahl=0x344452,blau=0x184864,beton=0x596772,licht=0xcff8f8,gruen=0x116954,gelb=0xf9be37
export function zollBau(teil){
 for(const j of [-1,1]){
  teil('Leitmauer Zoll',206+j*3.86,.52,301,.38,1.04,53.9,beton,17,'concrete')
  teil('Zollportal',206+j*4.19,2.01,361.24,.29,4.12,2.5,beton,17,'concrete')
 }
 // Die Rückwand und die innere Zunge verdecken das Ende der Ausfahrt
 // vollständig. Hinter der Wand schliesst die Fahrbahn an den Zubringer an.
 teil('Zollportal',206,4.09,361.24,8.65,.22,2.5,stahl)
 teil('Innenwand Zoll',227.1,2.44,367.2,25.8,4.88,.5,beton,17,'concrete')
 teil('Aussenwand Zoll',220.8,2.44,377.6,39,4.88,.5,stahl,17,'concrete')
 teil('Zollkurve West',201.58,2.44,370,.5,4.88,15.26,beton,17,'concrete')
 teil('Zolldach',220.8,4.95,370,39,.18,15.6,stahl)
 teil('Fahrstrassenabschluss',240,2.47,372.3,.28,4.94,10.4,stahl,6)
}
export function zollBild(k,tafel,bewegt){
 const {box:B,wire:W,flat:F}=k
 B(206,-.156,359.5,8.39,.28,5.3,0x515150,4)
 B(220.8,-.156,369.96,39,.28,15.81,0x515150,4)
 for(const j of [-1,1]){
  const x=206+j*3.86
  B(x,1.073,301,.29,.075,53.9,stahl)
  for(const z of [281,297,313,326]){
   B(x,1.2,z,.23,.26,.49,stahl)
   B(x,1.25,z-.25,.18,.107,.04,j<0?licht:gelb,12)
  }
  for(const z of [331,343,355]){
   B(206+j*3.96,2.01,z,.15,3.98,.34,stahl,6)
   B(206+j*3.86,.93,z,.04,.36,.35,gelb,11)
  }
  B(206+j*4.02,1.21,344,.066,.23,31.99,gelb)
  F(206+j*2.6,.019,338,.09,40,gelb)
  for(let i=0;i<10;i++){
   const a=R*i/10,b=R*(i+1)/10,r=radius-j*2.6
   W(217-r*Math.cos(a),.018,362+r*Math.sin(a),217-r*Math.cos(b),.018,362+r*Math.sin(b),.12,gelb,'box')
  }
  F(228,.022,373-j*2.6,22,.12,gelb)
 }
 for(const z of [329,340,351,361]){
  B(206,3.82,z,7.96,.23,.32,stahl)
  B(206,3.69,z,3.5,.042,.24,licht,12)
  F(206,.036,z,7,7,0xc1e7ed,13)
 }
 for(const z of [296,312,323]){
  F(206,.022,z,.33,3.2,gelb)
  for(const j of [-1,1])W(206,.03,z+1.58,206+j*.84,.03,z+.32,.19,gelb,'box')
 }
 B(206,3.22,328.43,7.94,.91,.23,blau)
 tafel(k,'ZOLL   /   A4    ↑',206,3.22,328.27,5.52,.76,Math.PI,gruen)
 tafel(k,'↑   ZURÜCK ZUR HALLE',206,3.22,328.59,5.55,.73,0,blau)
 B(206,3.22,361.5,8,.91,.21,stahl)
 tafel(k,'NUR FAHRZEUGE    ←',206,3.22,361.33,5.4,.68,Math.PI,blau)
 for(const x of [203.15,205.6,208.05,210.5]){
  for(const j of [-1,1])W(x,1.65,377.22,x+.77,1.65+j*.82,377.22,.27,gelb,'box',12)
 }
 // Martin hat links und rechts vom Fahrzeug Platz für den Rückweg.
 const tor=k.begin(206,3.96,362)
 B(206,1.98,362,8.08,3.96,.18,beton,6)
 for(const y of [.48,1.87,3.22])B(206,y,361.88,8.08,.14,.07,stahl)
 B(206,.17,361.875,8.08,.32,.07,gelb,11)
 tafel(k,'ZOLL    /    AUSFAHRT',206,2.17,361.84,4.36,.48,Math.PI,blau)
 k.end()
 const lampen=[0x51ea9c,0xff5133].map(farbe=>{
  const panel=k.begin(206,3.25,361)
  for(const j of [-1,1])B(206+j*3.32,3.27,361.32,.47,.35,.09,farbe,12)
  k.end()
  return panel
 })
 bewegt.push(s=>{
  const hub=zollHub(s.sw.fluchtweg||0)
  tor.visible=hub<.9999
  tor.scale.y=1-hub
  lampen[0].visible=hub===1
  lampen[1].visible=hub<1
 })
}
