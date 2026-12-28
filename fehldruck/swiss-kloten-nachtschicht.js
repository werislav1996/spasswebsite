import {stellwand,funk} from './swiss-kloten-einbauorte.js'

const blau=0x174762,rot=0xa72c2c,cyan=0x90dce8,stahl=0x34424d,alu=0x99a9ad,gelb=0xf4b747,
 weiss=0xe4ede2,gruen=0x15665a,gummi=0x212831,licht=0xe8fbff,P=Math.PI,R=P/2
const paletten=[228.7,234.2],ablage=181.2,schlepper=239.4
const pult=[[241.16,187.7,'Waage 03'],[164.72,233.5,'Motorenprüfung'],[211,254.6,'Disposition']]

export function nachtBau(m,teil,dach){
 const {x,y,z,w,h,d}=stellwand
 m.studiowand=teil('Studiowand R17',x,y,z,w,h,d,stahl)
 // Trefferfläche und Sichtstrahlen bleiben auf dem massiven Einsatz.
 // Im Bild schliesst vorn und hinten der Druck selbst den Rahmen ab.
 m.studiowand.modell=true
 teil('Rollgestell R17',x,.36,z,1.74,.32,5.96,stahl)
 for(const a of paletten)teil('Luftfrachtpalette',a,1.16,ablage,3.18,2.32,2.44,alu)
 // Der kleinere Bogen wartet auf dem Gepäckanhänger. Die ganze Wand
 // bleibt an der Ausgabe, auch bei Ausfall des Einsatzfahrzeugs.
 teil('Schlepper Annahme',schlepper,.58,170,1.92,1.16,3.47,gelb)
 teil('Fahrstand',schlepper,1.72,169.48,1.82,1.12,1.72,stahl)
 teil('Kulissenanhänger',schlepper,.38,165.35,2.01,.34,4.43,stahl)
 teil('Kulissenbogen',schlepper,1.37,165.35,.37,1.64,4.27,blau)
 for(const [a,b,id] of pult){
  teil('Pult '+id,a,.53,b,1.96,1.06,.9,blau)
  teil('Anzeige '+id,a,1.47,b+.26,1.72,.82,.2,stahl)
 }
 for(const a of [239.4,243])teil('Waagenstütze',a,1.79,189.3,.18,3.58,.18,stahl)
 dach('Wägeplatz',241.2,187.7,4.46,3.88,3.58)
 teil('Leitstand Waage',241.2,2.98,189.3,3.63,1.2,.23,blau)
 teil('Sturz Bucht',144.25,3.016,195.78,13.4,.89,.24,blau)
 // Die Werkbank bleibt auf der Westseite des bestehenden Ganges.
 // Gegenüber liegen ein offener Arbeitsplatz und der Weg zum Prüfstand.
 dach('Wartungsbucht',144.295,187.5,13.41,17,3.47)
 teil('Werkzeugwand',144.25,1.735,179.09,13.5,3.47,.18,stahl)
 teil('Werkzeugausgabe',141.8,.52,179.97,6.43,1.04,1.54,blau)
 teil('Prüfgehäuse',148.8,.93,184.48,2.18,1.86,3,alu)
 teil('Hebebühne',148.8,.165,184.48,3.37,.33,4.24,gelb)
 for(const [a,H,h] of [['Sockel',.45,.9],['Obergurt',3.035,.87]])teil(a+' Bucht',150.91,H,187.5,.18,h,17,stahl)
 teil('Scheibe Bucht',150.91,1.75,187.5,.095,1.7,17,0x78b0b8,8,'glass').kind='sglass'
 for(const a of [179.2,183.35,187.5,191.65,195.8])teil('Pfosten',150.91,1.75,a,.16,1.7,.13,stahl)
 for(const a of [137.7,150.8])teil('Ausfahrtsstütze',a,1.735,195.8,.29,3.47,.29,gelb,11)
 // Wegweiser liegen ausserhalb des Busbogens und der Rangierfläche.
 for(const [a,b] of [[231.9,126.1],[251.8,69.2],[260,114.2]]){
  teil('Wegweiser Vorfeld',a,1.47,b,.16,2.94,.16,stahl)
  teil('Wegweiser Vorfeld',a,3.67,b,5.32,1.52,.18,blau)
 }
}

function studiobild(k,m){
 const {x,y,z,w,d}=m.studiowand,{box:B,cyl:C,wire:W}=k
 const druck=k.stamp('Kloten/R17-Sendung',1.89,(g,A,H)=>{
  g.scale(A/378,H/200)
  const farbe=g.createLinearGradient(0,0,378,200)
  farbe.addColorStop(0,'#162840');farbe.addColorStop(1,'#24516a')
  g.fillStyle=farbe;g.fillRect(0,0,378,200)
  g.strokeStyle='#5fa0b9';g.lineWidth=2
  for(const a of [23,59,92]){
   g.beginPath();g.ellipse(309,112,a,92,0,0,2*P);g.stroke()
  }
  for(const b of [63,109,155]){
   g.beginPath();g.ellipse(309,b,85,18,0,0,2*P);g.stroke()
  }
  g.fillStyle='#bf2931';g.fillRect(12,13,202,151)
  g.fillStyle='#fff';g.font='900 113px Arial';g.fillText('R17',15,135,195)
  g.fillRect(298,56,22,102);g.fillRect(258,96,102,22)
  g.fillStyle='#f4f4e3';g.fillRect(12,174,354,3)
  g.font='bold 16px Arial';g.fillText('REGIE    /    STUDIO  1',15,194)
 },148)
 for(const j of [-1,1]){
  k.poster(druck,x+j*(w/2+.006),y,z,d-.08,2.99,j*R)
  B(x,y+j*1.532,z,w,.079,d-.08,stahl,6)
  B(x,2.08,z+j*2.86,.34,3.16,.076,alu,6)
  // Der Kantenschutz fasst nur den unbedruckten Rand. Beide
  // Sichtstrahlen auf R und 7 bleiben von beiden Seiten frei.
  B(x,2.08,z+j*2.855,.402,3.21,.115,0xaa7844,19)
  B(x,2.856,z+j*2.848,.469,1.142,.19,0x495c55,14)
  for(const h of [2.39,3.24])B(x,h,z+j*2.848,.492,.062,.207,gelb,11)
  B(x+j*.84,.41,z,.064,.17,5.91,gelb,11)
  for(const f of [-1,1]){
   C(x+j*.699,.154,z+f*2.51,.306,.18,.306,gummi,4,0,0,R)
   W(x+j*.72,.49,z+f*2.865,x+j*.12,1.75,z+f*2.865,.078,alu,'box')
  }
 }
 // Die beiden Hörpunkte sitzen direkt am Tor. Der dritte ist das
 // Sprechgerät auf dem Tisch der Disposition.
 for(const {x:a,y:b,z:c} of funk){
  const winkel=a<190?-R:P
  B(a,b,c,.46,.33,.28,gummi,6,0,winkel)
  for(const h of [-.062,0,.062])B(a+Math.sin(winkel)*.145,b+h,c+Math.cos(winkel)*.145,.31,.023,.025,alu,6,0,winkel)
  B(a,b+.144,c,.24,.059,.285,gelb,12)
 }
}

function fracht(k,tafel){
 const {box:B,flat:F,cyl:C,wire:W}=k
 for(const j of [-1,1]){
  W(236.55+j*2.24,.023,105.4,235.45+j*2.24,.023,120.6,.115,weiss,'box')
  F(236-j*.55,.023,113+j*7.63,4.39,.119,weiss)
 }
 for(const [x,z,text,weg] of [[231.9,126.1,'WAAGE   03    ↑','BUS  /  SERVICE   ↓'],[251.8,69.2,'↓    BUSGARAGE','WERKSTATT   ↑'],[260,114.2,'ANNAHME   →','←   WERKSTATT']]){
  for(const j of [-1,1]){
   const umkehren=s=>j<0?s:s.replace(/[←→↑↓]/g,b=>({'←':'→','→':'←','↑':'↓','↓':'↑'})[b])
   tafel(k,umkehren(text),x,4,z+j*.098,5.19,.71,j>0?0:P)
   const ziel=x===251.8&&j>0?'WERKSTATT   ↗':umkehren(weg)
   tafel(k,ziel,x,3.31,z+j*.098,5.19,.6,j>0?0:P,gruen)
  }
 }
 // Die gelbe Schleppspur biegt zur Plattform ab. Der eingelegte rostfreie
 // Wägetisch ist bodenbündig, die vier Lastzellen liegen an seinen Ecken.
 for(const j of [-1,1]){
  F(225+j*2.85,.021,129.5,.134,37.9,gelb)
  W(225+j*2.85,.03,157,246+j*2.85,.03,185,.117,gelb,'box')
  W(246,.031,185+j*2.85,255.5,.031,188+j*2.85,.112,gelb,'box')
 }
 F(246,.035,185,5.36,6.83,stahl,6)
 F(246,.057,185,5.16,6.62,alu,6)
 for(let i=-4;i<=4;i++)F(246,.081,185+i*.68,4.63,.115,stahl)
 for(const j of [-1,1])for(const i of [-1,1])B(246+2.38*j,.071,185+2.88*i,.15,.038,.59,0x7defbe,12)
 for(const j of [-1,1])tafel(k,'03    /    FRACHTWAAGE',241.2,2.98,189.3+j*.126,3.54,.84,j>0?0:P)
 B(241.2,3.489,186.34,3.18,.113,.17,licht,12)
 for(const x of [...paletten,239.7]){
  for(const i of [-1,1]){
   F(x,.026,ablage+1.42*i,3.62,.102,gelb)
   F(x+1.81*i,.026,ablage,.102,2.94,gelb)
  }
  if(x===239.7)continue
  B(x,.15,ablage,3.21,.286,2.47,stahl,6)
  for(const j of [-1,1]){
   B(x+j*.88,1.3,ablage,.119,2.08,2.47,blau)
   B(x,1.29,ablage+j*.71,3.22,2.12,.112,blau)
   tafel(k,'ZRH   /   AKE  '+(x<231?'83':'84'),x,1.52,ablage+j*1.229,1.49,.34,j>0?0:P,stahl)
  }
 }
 const x=schlepper
 for(const j of [-1,1]){
  for(const a of [163.93,166.74,168.83,171.14])C(x+j*.94,.366,a,.73,.21,.73,gummi,4,0,0,R)
  B(x+j*.92,1.8,169.48,.046,.76,1.36,cyan,8)
  B(x,1.8,169.48+j*.868,1.61,.76,.04,cyan,8)
  B(x+j*.61,.864,171.749,.42,.2,.038,licht,12)
  tafel(k,'R17    /    BOGEN   2',x+j*.194,1.33,165.35,4.08,1.53,j*R,rot)
  B(x,1.36,165.35+j*1.58,.44,1.69,.084,gelb,11)
 }
 W(x,.4,167.51,x,.4,168.39,.145,stahl)
 B(x,2.316,169.48,1.95,.12,1.93,gelb)
 B(x,2.47,169.48,.22,.23,.22,gelb,12)
}

function werkstatt(k,tafel){
 const {box:B,flat:F,cyl:C,wire:W}=k
 // Ein durchgehender Fussweg an der Remise endet am westlichen Tor.
 for(const j of [-1,1]){
  W(249+j*1.54,.032,81,253.6+j*1.54,.032,113.6,.091,weiss,'box')
  W(253.6,.032,113.6+j*1.54,270,.032,125+j*1.54,.091,weiss,'box')
  F(278,.032,125+j*1.54,16,.11,weiss)
  F(286+j*2.13,.027,156.7,.139,34.4,gelb)
  tafel(k,j>0?'BUSREMISE   /   DIENSTWEG':'WARTUNG   /   TOR  2',274+j*.15,3.68,125,5.52,.71,j*R,gruen)
  B(274+j*.16,3.259,125,.198,.094,4.45,licht,12)
  B(286,3.87,125+j*9,4.52,.12,.33,licht,12)
 }
 tafel(k,'01     /     VERLADUNG   ↑',286,3.73,139.33,5.53,.73,P)
 tafel(k,'BUSREMISE     /     WARTUNG  2   →',258.13,5.18,104,9.08,1.16,-R,gruen)
 tafel(k,'WERKZEUGAUSGABE',274.104,2.27,118.62,3.64,.63,R)
 // Das Radlager neben den Montageböcken bleibt von beiden Toren sichtbar.
 for(const i of [-1,1]){
  B(291.52+i*1.18,2.47,129.64,.19,.28,3.06,gelb,11)
  B(291.52+i*1.18,3.38,129.64,.22,1.64,.26,stahl)
  F(291.52+i*1.18,.021,129.64,.13,3.44,gelb)
 }
 // Eine echte Öffnung führt aus dem 51 m langen Gang quer zum Arbeitsplatz.
 for(const z of [180.17,187.5,194.6]){
  B(144.12,3.31,z,13.4,.23,.2,stahl,6)
  B(144.12,3.17,z,5.45,.08,.22,licht,12)
  F(144.12,.027,z,9,4.4,0xc1e5fa,13)
 }
 tafel(k,'WERKZEUG    /    W 2',141.8,2.66,179.191,5.14,.72,0)
 for(let i=0;i<6;i++){
  const x=139.55+i*.85
  B(x,1.81,179.222,.113,.59,.107,alu,6)
  k.halo(x,2.08,179.222,.255,.255,.05,alu,6)
  B(x,1.18,179.96,.58,.261,.83,i%2?rot:blau,6)
 }
 // Trommel und Schienen auf der gelben Bühne. Die Blickachse zum
 // Prüfstand bleibt von der Ausgabe bis zum Südausgang offen.
 C(148.8,1.19,182.94,1.51,.16,1.51,stahl,6,R)
 C(148.8,1.19,182.82,.89,.13,.89,blau,6,R)
 for(const j of [-1,1]){
  B(148.8+j*1.42,1.59,184.48,.169,3.19,.28,rot)
  B(148.8+j*1.42,2.93,184.48,.29,.32,3.61,gelb,11)
  W(144.25+j*1.76,.028,196,146+j*1.76,.028,211,.125,gelb,'box')
  W(146+j*1.76,.028,211,145+j*1.53,.028,227.19,.125,gelb,'box')
 }
 tafel(k,'PRÜFSTAND   WEST     ↑',144.25,3.01,195.647,6.33,.64,P,gruen)
 tafel(k,'W  2     /     WERKDIENST',144.25,3.01,195.913,6.33,.64,0)
 for(const [x,z,id] of pult){
  const text=id==='Waage 03'?'03   /   0000  kg':id==='Disposition'?'R17   /   A 4':'N 1   /   0350   RPM'
  tafel(k,text,x,1.49,z+.154,1.59,.51,P,gruen)
  tafel(k,text,x,1.49,z+.366,1.59,.51,0,gruen)
  for(let i=0;i<5;i++)B(x-.63+i*.31,1.089,z-.14,.17,.071,.13,i===4?rot:cyan,12)
 }
}
export function nachtBild(k,m,tafel){
 studiobild(k,m)
 fracht(k,tafel)
 werkstatt(k,tafel)
}
