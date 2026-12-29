// Die Achsen Werkallee, Liefergasse und Nebenstrasse schneiden die Traufen
// schräg. Der grosse Nordbinder überspannt auch die Spur des Transporters.
const graphit=0x303c44,stahl=0x879597,blau=0x244b69,rost=0x974d36,holz=0xa9784c,
 papier=0xf8f3df,licht=0xffdc96,glas=0xb0d4dc,R=Math.PI/2
const pfeiler=[[1150,-22.5],[1150,0],[1186,22.5],[1200,-22.5],[1200,22.5],
 [1218,-22.5],[1218,0],[1218,22.5]]
export function glasPlan(m,{solid,N,P,L}){
 // Der Fussweg liegt jenseits der Karosserie des abgestellten R3.
 // Am Ende der Ladeinsel trifft er wieder die ursprüngliche Achse zur Tür.
 P('Fussquerung',1190,-4.6,6,5)
 P('Inselgang',1203,-4.6,6,5)
 P('Inselende',1203,13*18/47,6,5)
 L('Glasdach|Fussquerung|Inselgang|Inselende',2.4,'indoor')
 const bau=(id,x,z,w,d,h,farbe,stil=6,mat='metal',modell=false)=>
  solid('sbau',x,6+h/2,z,w,h,d,mat,{id,bau:true,farbe,stil,modell})
 // Gleiche Bodenhöhe wie die bestehenden Knoten.
 m.podeste??=[]
 const platz=(name,x1,x2,z1,z2)=>{
  const {phase,y}=N[name]
  m.podeste.push({name,phase,x:(x1+x2)/2,z:(z1+z2)/2,y,w:x2-x1,d:z2-z1})
 }
 platz('Glasdach',1150,1160.5,-21.5,21.5)
 platz('Glasdach',1219.5,1226,-21.5,21.5)
 // Zwischen Requisite, Pausenraum und Bühneneingang reicht der Rasen
 // bis an die Fassaden. Die Betonschwelle geht in den Plattenweg über.
 for(const [l,r,t,b] of [[1226,1251.5,-22,8.5],[1247.5,1251.5,-24.6,-22],
   [1251.5,1270,-24.6,-12.5]]){
  platz('Glasdach',l,r,t,b)
  Object.assign(m.podeste.at(-1),{name:'Kulissenwiese',ortsbelag:true,mat:'wet',farbe:0x56694c,stil:23})
 }
 platz('Laderampe',1284.5,1300,-5,5)
 m.schutz??=[]
 m.schutz.push({x:1184,y:10.6,z:0,w:68,d:45,h:9.2,klang:'atrium'})
 for(const [x,z] of pfeiler){
  bau('Glasdach · Betonsockel',x,z,.86,.86,.98,0x8e8676,17,'concrete')
  bau('Glasdach · Stütze',x,z,.36,.42,9.28,graphit)
 }
 // Die eingeschobenen Torflügel stehen ausserhalb aller drei Lichträume.
 for(const [x,z,w] of [[1209,-22.5,17.36],[1202,22.5,31.36]]){
  bau('Glasdach · Brüstung',x,z,w,.32,.88,0x894b37,2,'concrete')
  solid('sglass',x,10.28,z,w,6.8,.09,'glass',{id:'Glasdach · Fensterband'})
 }
 for(const [x,z,w] of [[1205,-21.96,9],[1190.6,21.96,8.45]])
  bau('Glasdach · Schiebetor',x,z,w,.17,6.85,0x42646b)
 // Das Bauteil steht im Zwickel zwischen den beiden Fusswegen. Die
 // Fahrzeugmitte, der Lagerplatz und beide Türfluchten bleiben frei.
 bau('Kulissenwand auf Rollschuhen',1213,1.8,.32,5.35,3.84,holz,19,'wood',true)
 for(const z of [-.44,4.04])bau('Stützbock',1212.54,z,1.93,.16,1.64,holz,19,'wood',true)
 bau('Richtbank Requisite',1242.37,9.91,4.08,1.13,1.03,holz,19,'wood',true)
 bau('Kühlschrank',1240.5,-22.66,.91,.93,1.96,papier,0,'metal',true)
 bau('Farbwagen',1250.79,46.71,1.32,.64,1,blau,6,'metal',true)
 bau('Lackrahmen',1259.6,48.97,3.37,.43,3.11,rost,6,'wood',true)
 bau('Stoffbahnen',1298.42,49.86,4.13,.69,3.36,stahl,6,'metal',true)
 for(const z of [-1,1]){
  bau('Flügel der Ladebucht',1292.38,z*5.2,15.7,.34,3.25,0x6b7777)
  bau('Ausfallgasse',1326.5,z*3.7,21,.36,z===1?4.03:2.12,0x935343,2,'concrete')
 }
 bau('Ladepodest',1305.1,-8.2,9.5,2.3,.88,0x897863,17,'concrete')
 for(const z of [-4,4])bau('Ausfalltor · Torstock',1342,z,.56,.62,5.26,graphit)
}

export function glasdach(k,m,bewegt){
 const {box:B,wire:W}=k
 // Das Pultdach steigt innerhalb jedes 8.5-m-Feldes um 1.32 m an.
 // Die Stirnverglasung schliesst bündig an die geneigte Scheibe an.
 const neigung=Math.atan2(1.32,8.5),laenge=Math.hypot(8.5,1.32)
 for(let i=0;i<8;i++){
  const x=1150+i*8.5
  B(x,15.94,0,.085,1.32,45,glas,9)
  B(x,15.26,0,.26,.27,45.48,graphit)
  B(x,16.6,0,.19,.22,45.23,stahl)
  for(let j=0;j<6;j++){
   const z=-18.75+7.5*j
   const ersatz=i===3&&j===2||i===6&&j===4
   const scheibe=[glas,0x96adb2,0xb2c7c2,0x8da4a7,0xabc4cb][(i*13+j*7+i*j)%5]
   B(x+4.25,15.94,z,laenge-.07,.074,7.46,ersatz?0x687478:scheibe,ersatz?6:(i+j)%4?8:9,0,0,neigung)
   if(!ersatz&&j%2===i%2)B(x+.53,15.31,z,.74,.042,7.25,0x6d7464,9,0,0,neigung)
  }
  for(let j=-3;j<=3;j++){
   B(x+4.25,15.94,j*7.5,laenge,.15,.1,stahl,6,0,0,neigung)
   B(x,15.94,j*7.5,.15,1.37,.12,stahl)
  }
 }
 for(const z of [-22.5,0,22.5]){
  for(let i=0;i<7;i++){
   const x=1155.1+i*9.54
   k.flat(x,6.025,z+.5,9.43,.48,0x3a4247,4)
   B(x,13.12,z,4.16,.14,.53,stahl,6)
   B(x,13.034,z,3.96,.049,.414,licht,12)
  }
  for(const y of [13.32,15.18])B(1184,y,z,68.45,.26,.36,graphit)
  for(let i=0;i<24;i++){
   const x=1150+i*68/24
   W(x,i%2?15.18:13.32,z,x+68/24,i%2?13.32:15.18,z,.19,stahl,'beam')
  }
 }
 for(const [x,z] of pfeiler){
  B(x,2.98,z,.86,6,.86,0x746b5c,17)
  B(x,7.01,z,.65,.09,.65,stahl)
  for(const d of [-1,1])B(x+.19*d,10.88,z,.067,8.16,.58,graphit)
 }
 // Der südwestliche Eckträger kragt über der Werkallee aus.
 for(const x of [1150,1218]){
  for(const y of [13.32,15.18])B(x,y,0,.37,.27,45.43,graphit)
  for(let j=0;j<16;j++)
   W(x,j%2?15.18:13.32,-22.5+j*45/16,x,j%2?13.32:15.18,-22.5+(j+1)*45/16,.18,stahl,'beam')
 }
 B(1218,15.94,0,.12,1.39,45,glas,9)
 for(const z of [-22.5,22.5]){
  B(1184,15.23,z,68.4,.37,.45,stahl)
  B(1218,15.26,z,.42,.19,.64,graphit)
 }
 anlieferung(k,m)
 nachbau(k,m)
 nebenraeume(k,m)
 abfahrt(k,bewegt)
 buehnendienst(k,m,bewegt)
}

export function buehnendienst(k,m,bewegt){
 const {box:B,cyl:C,wire:W,flat:F,sign:S}=k
 const sand=0xc89d6c,ocker=0xe9a544,dunkel=0x302b29
 // A 17 ist die gleiche Musterwand wie unter dem Glasdach. Eine Hälfte
 // zeigt die bemalte Ansicht, die zweite den Rahmen und die Sägezeichen.
 const x=1251.4
 for(const z of [-9.69,-4.94]){
  const roh=z>-8
  B(x,8.717,z,.04,5.34,4.6,roh?0x644b3a:sand,19)
  for(const i of [-1,1]){
   B(x-.081,8.677,z+2.111*i,.119,5.267,.174,roh?holz:papier,19)
   for(const y of [6.38,10.964])B(x-.099,y,z,.136,.164,4.451,roh?holz:papier,19)
   B(x-.079,7.77,z+i*1.324,.11,2.61,.24,roh?holz:papier,19)
   if(!roh)continue
   W(x-.169,6.51,z+2*i,x-.169,10.85,z-2*i,.138,sand,'beam')
  }
  if(roh){
   S('A 17    /    BERN',x-.26,8.41,z,2.617,.557,-R,papier,rost)
   continue
  }
  B(x-.033,7.74,z,.036,2.59,2.39,0x1d3947,6)
  for(let j=0;j<15;j++){
   const a=(j+.5)*Math.PI/15,U=Math.cos(a),V=Math.sin(a)
   B(x-.082,9.015+1.314*V,z+1.314*U,.11,j===7?.463:.29,.269,j%2?papier:0xead6ae,17,-a-R)
   B(x-.036,9.012+.55*V,z+1.161*U,.027,1.208*V,.263,0x1d3947,6)
  }
  for(let j=-1;j<=1;j++)B(x-.064,8.17,z+j*.608,.046,3.42,.07,0xa97645)
  B(x-.097,8.83,z,.084,.081,2.39,0xa97645)
 }
 // Schablonen und abgeklebte Referenzfarben folgen den bereits
 // vorhandenen Stapeln. Der freie Rasenkorridor bleibt bis zum Tor offen.
 for(const b of m.solids.filter(q=>q.id==='Stapel Bühnenböden')){
  const {x,z}=b,y=b.y+b.h/2
  B(x-.641,y+.019,z,.937,.031,.674,papier,14,0,.124)
  for(let j=0;j<6;j++)B(x-.98+.11*j,y+.039,z,.053,.019,.37,j%2?holz:stahl)
  for(const [i,c] of [rost,sand,blau].entries()){
   const u=x+.275+i*.324
   C(u,y+.097,z,.269,.187,.269,stahl,6)
   C(u,y+.193,z,.239,.023,.239,c)
  }
  for(const i of [-1,1])F(x,6.037,z+i*1.123,5.102,.055,ocker)
  F(x-2.28,6.042,z,.093,2.286,ocker)
 }
 for(const z of [-6.7,4.78]){
  W(1251.42,11.82,z,1250.74,11.82,z,.082,graphit)
  B(1250.74,11.72,z,.54,.312,1.054,graphit,6,0,0,-.41)
  B(1250.664,11.55,z,.419,.063,.962,licht,12,0,0,-.41)
  F(1249.81,6.036,z,5.7,6.16,licht,13)
 }
 // Hinter den Kulissen hängen Verleihwerkzeug und zwei Kabelrollen an
 // der geschlossenen Lackierwand. Die Vorlage selbst bleibt unberührt.
 const wand=m.solids.find(q=>q.id==='Lackierwand')
 const X=wand.x+wand.w/2+.041
 B(X,7.34,-4.62,.071,2.35,5.981,blau,7)
 S('LICHT    /    BÜHNE   2',X+.046,8.277,-4.62,3.2,.341,R,papier,blau)
 for(const z of [-5.149,-6.541]){
  for(let i=0;i<4;i++)k.halo(X+.061+i*.026,7.364,z,.998,.998,.57,i===2?ocker:graphit,6,0,R)
  B(X+.116,7.839,z,.223,.119,.177,stahl,6)
  B(X+.167,6.931,z-.4,.037,.815,.046,dunkel)
  B(X+.168,6.492,z-.4,.074,.153,.1,ocker)
 }
 for(let i=0;i<6;i++){
  const z=-2.172-i*.346,h=.49+.147*(i%3)
  B(X+.089,7.685-h*.5,z,.081,h,.088,i%2?holz:ocker,19)
  B(X+.086,7.727,z,.076,.181,.193,stahl,6)
  B(X+.084,7.857,z,.086,.096,.194,[rost,licht,sand][i%3])
 }
 // Vom Seiteneingang führt die Leitung zum Aufnahmeplatz. Nach dem
 // Bildvergleich schaltet die Regie auf den Weg zur Laderampe um.
 for(const [a,b] of [[1253,1256],[1264,1282]])for(const i of [0,1])
  B((a+b)/2,6.044,1.391+i*.117,b-a,.034,.064,i?ocker:graphit,6)
 for(const [x,z] of [[1258.51,-.04],[1278.83,-5.75]]){
  for(const i of [-1,1])for(const j of [-1,1]){
   F(x+i*.552,6.047,z+j*.482,.372,.064,ocker)
   F(x+i*.704,6.047,z+j*.362,.067,.263,ocker)
  }
 }
 for(const z of [-1.78,1.78])W(1284.274,9.81,z,1284.274,11.99,z,.047,graphit)
 B(1284.28,9.529,0,.134,.821,4.354,graphit,6)
 for(const fertig of [false,true]){
  const g=k.begin()
  S(fertig?'AUSFALLTOR   ↑':'VORLAGE   +   BÜHNE',1284.201,9.529,0,4.197,.639,-R,papier,fertig?0x226459:rost)
  k.end()
  bewegt.push(s=>{g.visible=!!s.sw.evidence===fertig})
 }
}

function anlieferung(k,m){
 const {box:B,wire:W,cyl:C}=k
 // Die Führung sitzt über dem geöffneten Tor, bündige Bodenrinnen
 // markieren die beiden Einfahrten auch bei schräger Anfahrt.
 for(const [x,z,w] of [[1175,-22.5,49],[1168,22.5,35]]){
  B(x,12.97,z,w,.24,.38,stahl)
  B(x,6.018,z,w,.032,.25,graphit)
  for(const d of [-1,1])B(x,6.036,z+d*.119,w,.016,.032,stahl)
  for(let i=0;i<w/5;i++)B(x-w/2+2.3+5*i,12.81,z,3.68,.085,.24,0xd3f4fc,12)
 }
 for(const [x,z,w] of [[1205,-21.96,9],[1190.6,21.96,8.45]]){
  for(const d of [-1,1]){
   B(x+d*(w/2-.12),9.45,z,.16,6.91,.24,graphit)
   B(x+d*(w/2-.12),12.91,z,.56,.32,.27,stahl)
   for(const h of [.21,.86,1.51])B(x+d*(w/2-.12),6+h,z,.18,.31,.26,licht)
  }
  B(x,6.095,z,w,.19,.27,0x5b6745,23)
  B(x,13,z,10.42,.26,.38,stahl)
 }
 for(const x of [1150,1186,1200,1218]){
  const z=x===1150?-22.5:22.5
  C(x+.41,10.59,z,.18,9.13,.18,stahl)
  for(const y of [7.5,10.83,14.16])C(x+.41,y,z,.23,.13,.23,graphit)
 }
 for(let i=0;i<8;i++){
  const x=1150+i*8.5
  B(x-.055,15.78,0,.025,.46,44.9,0xc5e4e4,12)
  for(const z of [-16,0,16])k.flat(x+2.6,6.023,z,7.56,14,0xb8e3f8,13)
 }
 for(const z of [-6.61,6.61])W(1217.28,12.84,z,1218,15.15,z,.093,graphit)
 schild(k,'BÜHNENBAU    /    ANLIEFERUNG',1217.28,12.05,0,14.1,1.58,blau)
 for(const [z,wort,f] of [[-11.03,'PAUSENRAUM',0x884f30],[9.95,'REQUISITE',blau]]){
  schild(k,wort,1217.67,9.92,z,4.3,.64,f)
  for(const d of [-1,1])W(1217.67,10.33,z+d*1.92,1218,13.27,z+d*1.92,.04,graphit)
 }
 // Der Betonsockel trägt die abgesetzten Raumplatten bis zur Böschung.
 for(const name of ['Pausenraum','Requisite','Malersaal','Fundus','Kulissenbau','Laderampe','Ausfalltor']){
  const r=m.nodes[name]
  B(r.x,3.07,r.z,r.w,5.64,r.d,0x7b7466,17)
 }
 for(const [r,z] of [[m.nodes.Pausenraum,-23.34],[m.nodes.Requisite,13.79]]){
  const x=r.x-r.w/2
  B(r.x,10.34,r.z,r.w+.92,.28,r.d+.76,0x456062,6)
  B(x-.55,9.14,z,1.32,.16,4.53,graphit)
  B(x-.72,9.03,z,.44,.063,3.65,licht,12)
  for(const d of [-1,1])B(x-.12,7.56,z+d*1.91,.19,3.12,.18,0x456062,6)
  for(const [a,b] of [[r.z-r.d/2,z-1.94],[z+1.94,r.z+r.d/2]])
   if(b>a)B(x-.12,6.4,(a+b)/2,.13,.8,b-a,rost,2)
 }
 B(1234.96,6.4,-21.88,16.9,.8,.14,rost,2)
 B(1237,6.4,8.38,22,.8,.14,rost,2)
}

// Der Schriftträger ist eine einzige bedruckte Fläche im Stahlrahmen.
// Eine dicht dahinterliegende Platte verdeckt die Lettern aus der Ferne.
function schild(k,wort,x,y,z,w,h,farbe){
 k.sign(wort,x,y,z,w,h,-R,papier,farbe)
 for(const d of [-1,1]){
  k.box(x,y+d*(h/2+.043),z,.16,.09,w+.19,graphit)
  k.box(x,y,z+d*(w/2+.043),.16,h,.09,graphit)
 }
}

function nachbau(k,m){
 const {box:B,cyl:C,sign:S,wire:W}=k
 // Sicht von der Fahrbahn auf die Sperrholzseite. Auf der anderen Seite
 // stossen die gemalten Sandsteinplatten in einer versetzten Fuge zusammen.
 B(1213,8.04,1.8,.24,3.6,5.35,holz,19)
 B(1213,6.23,1.8,.38,.21,5.5,graphit)
 for(let j=0;j<5;j++){
  const f=j%2?2.18:3.27
  for(const [z,l] of [[-.875+f/2,f],[4.475-(5.35-f)/2,5.35-f]])
   B(1213.142,6.603+j*.72,z,.06,.703,l-.015,j%2?0xc2b495:0xb9a680,17)
 }
 for(const z of [-.44,4.04]){
  B(1212.54,6.27,z,1.93,.17,.16,blau)
  B(1212.76,8.04,z,.17,3.6,.16,blau)
  W(1211.71,6.29,z,1212.76,8.89,z,.13,stahl,'beam')
  for(const x of [1211.75,1213.33])C(x,6.12,z,.24,.126,.24,graphit,0,R)
 }
 for(const y of [6.47,8.11,9.71])B(1212.82,y,1.8,.14,.126,5.31,0x714428,19)
 for(const z of [.23,1.88,3.43])B(1212.79,8.08,z,.15,3.45,.14,0xd2a06b,19)
 B(1212.865,8.94,.88,.031,1.04,.87,0xa99d83,17)
 B(1212.865,8.49,1.39,.026,.21,.42,0xaba286,17)
 S('A · 17',1212.835,7.49,2.76,.95,.37,-R,papier,0x843f32,-.044)
 k.flat(1211.9,6.026,1.8,6.76,8.1,0xffddaa,13)
 // Zweites Fassadenteil auf zwei Böcken in der Requisite. Der schmale
 // Durchschlupf entlang dem Fenster bleibt bis zur Südtür begehbar.
 for(const x of [1241.12,1243.62]){
  for(const d of [-1,1])W(x,6.04,9.91+d*.51,x,6.87,9.91+d*.27,.094,holz,'beam')
  B(x,6.83,9.91,.15,.11,1.1,holz,19)
 }
 B(1242.37,6.957,9.91,4.08,.145,1.13,0xc9b99a,17)
 B(1242.23,7.035,9.91,.023,.012,1.13,graphit)
 B(1243.68,7.042,10.06,.63,.024,.28,0x967c62,19)
 C(1243.94,7.145,9.64,.26,.23,.26,stahl,6)
 // Der Bogen ergänzt den vorhandenen Berner Bühnenkörper samt Rednerpult
 // und gespiegelter Standarte. Seine Stufe folgt dem Sockel des Modells.
 const b=m.props.find(p=>p.room==='Kulissenbau'&&p.type==='buehne'&&p.angle===-R)
 if(!b)return
 const v=b.x-b.w/2
 for(const t of m.props.filter(p=>p.room==='Kulissenbau'&&p.type==='buehne')){
  const x=t.x+2.45*Math.sin(t.angle),z=t.z+2.45*Math.cos(t.angle)
  B(x,10.24,z,3.54,.105,.42,graphit,6,0,t.angle)
  B(x,10.157,z,3.39,.054,.35,licht,12,0,t.angle)
  k.flat(x,6.032,z,5.4,3.89,licht,13,t.angle)
  for(const r of [-1,1]){
   const X=x+r*1.5*Math.cos(t.angle),Z=z-r*1.5*Math.sin(t.angle)
   W(X,10.26,Z,X,10.5,Z,.04,stahl)
  }
 }
 for(let j=-8;j<=8;j++){
  const z=b.z+j*.234,t=.61-.43*(j/8)**2
  B(v-t/2,6.101,z,t,.202,.233,0x875339,19)
  B(v-t-.13,6.051,z,.26,.102,.234,0xb09463,19)
  B(v-t,6.18,z,.027,.036,.237,0xe3c896)
 }
}

function nebenraeume(k,m){
 const {box:B,cyl:C,wire:W}=k
 // Die Becher stehen bereits auf den vorhandenen Frühstückstischen.
 const t=m.props.find(p=>p.room==='Pausenraum'&&p.type==='tischreihe'&&p.z<-32)
 if(t){
  for(const s of [-1,1])B(t.x+s*.108,6.807,t.z,.217,.007,.32,papier,14,0,0,-s*.09)
  B(t.x+.096,6.821,t.z-.098,.158,.008,.034,blau)
  B(t.x,9.11,t.z,1.47,.17,.61,graphit)
  B(t.x,9.01,t.z,1.38,.053,.55,licht,12)
  for(const s of [-1,1])W(t.x+s*.59,9.18,t.z,t.x+s*.59,10.17,t.z,.028,stahl)
  k.flat(t.x,6.021,t.z,4.8,4.6,licht,13)
 }
 // Die linke Schiebetür des Getränkekühlschranks steht einen Spalt offen.
 const x=1240.5,z=-22.66
 B(x,6.98,z+.418,.91,1.96,.09,0xd3dfda)
 for(const d of [-1,1]){
  B(x+d*.416,6.98,z,.077,1.96,.91,papier)
  B(x,6.98+d*.922,z,.91,.116,.91,papier)
 }
 for(const y of [6.26,6.7,7.14,7.58])B(x,y,z,.79,.029,.74,stahl)
 for(const [j,i] of [[0,0],[0,1],[2,1],[3,1],[1,2]]){
  const u=x-.285+.19*j,h=6.28+i*.44
  C(u,h+.135,z,.127,.27,.127,j%2?0x426d55:0x684532)
  C(u,h+.283,z,.064,.068,.064,0x45604e)
  C(u,h+.139,z,.128,.117,.128,papier,14)
 }
 B(x+.11,6.98,z-.43,.597,1.78,.035,glas,8)
 B(x-.19,6.98,z-.46,.046,1.82,.04,stahl)
 B(x,7.88,z-.31,.7,.04,.14,0xd5f5f6,12)
 // Rot lackierter Rahmen auf Trennpapier und der alte Wagen daneben.
 B(1259.6,7.6,49.13,3.34,3.02,.073,0xb79366,19)
 for(const s of [-1,1]){
  B(1259.6+s*1.55,7.56,48.91,.19,3.07,.15,rost)
  B(1259.6,7.58+s*1.42,48.91,3,.19,.15,rost)
  B(1250.79,6.58,46.71+s*.28,1.31,.16,.067,0x536b71,6)
  B(1250.79,6.58+s*.31,46.71,1.31,.088,.64,0x536b71,6)
  for(const i of [-1,1]){
   B(1250.79+i*.576,6.59,46.71+s*.23,.074,.79,.063,stahl)
   C(1250.79+i*.5,6.12,46.71+s*.26,.24,.102,.24,graphit,0,R)
  }
 }
 for(const [i,f] of [rost,0xcc9a4b,0xbfc1a8].entries()){
  const u=1250.42+i*.35
  C(u,7.068,46.71,.284,.267,.284,stahl,6)
  C(u,7.207,46.71,.261,.018,.261,f)
 }
 // Die Nummern gehören zur Kleiderausgabe des Fundus.
 B(1298.42,9.21,49.86,4.13,.18,.61,graphit)
 for(let i=0;i<12;i++){
  const u=1296.58+i*.334,f=[0x8c4038,0x6a8080,0x987946][Math.floor(i/4)]
  B(u,7.68,49.86,.36,2.93,.42,f,14,0,i%2?.31:-.31)
 }
 for(const d of [-1,1])B(1298.42+d*2,7.68,49.86,.088,3.36,.53,stahl)
 k.sign('16         17         18',1298.42,8.66,49.545,3.95,.317,Math.PI,papier,graphit)
}

function abfahrt(k,bewegt){
 const {box:B,cyl:C}=k
 // Das Sektionaltor läuft oberhalb der lichten Türöffnung. Die Unterkante
 // bleibt auch beim Zurückgehen mehr als 2.7 m über der ebenen Laderampe.
 for(const d of [-1,1])B(1284.71,8.85,d*2.36,.21,5.7,.18,graphit)
 C(1284.71,11.64,0,.56,5.03,.56,stahl,6,R)
 const tor=k.begin(1284.71,11.52,0)
 B(1284.71,10.16,0,.154,2.72,4.57,0x48636e,6)
 B(1284.71,8.84,0,.19,.14,4.57,licht)
 k.end()
 bewegt.push(s=>{
  const t=Math.max(0,Math.min(1,(16-Math.hypot(s.p.x-1284.71,s.p.z))/12))
  tor.scale.y=1-.89*t*t*(3-2*t)
 })
 for(const s of [-1,1]){
  B(1292.4,9.3,s*5.2,15.74,.16,.65,graphit)
  B(1326.5,s>0?10.09:8.18,s*3.7,21.24,.15,.5,graphit)
  B(1342,9.46,s*4,.67,.58,.69,licht,12)
 }
 // Neben dem ebenen Fussweg liegt eine erhöhte Seitenbucht für Paletten.
 B(1305.1,8.97,-9.61,9.93,5.94,.61,0x64605a,2)
 B(1305.1,11.86,-8.02,10.12,.23,3.71,graphit)
 B(1305.1,6.84,-7.04,9.46,.085,.14,licht)
 for(const x of [1302.25,1303.71,1307.6]){
  for(const d of [-1,0,1])B(x+d*.49,6.959,-8.18,.115,.158,1.12,0x785638,19)
  for(let j=0;j<6;j++)B(x,7.07,-8.67+j*.196,1.26,.063,.148,holz,19)
  B(x,7.58,-8.18,1.15,.956,.978,0xb99a69,19)
  for(const d of [-1,1])B(x+d*.32,7.58,-8.18,.062,.979,.991,graphit)
 }
 B(1342,11.16,0,.64,.51,8.49,graphit)
 schild(k,'BERN    →',1341.3,11.03,0,5.62,.89,blau)
 B(1358,5.81,0,19,.32,8.21,0x52575b,4)
 B(1364,5.81,11,8.18,.32,15,0x52575b,4)
 B(1376,11.7,0,16.18,11.44,41,0x784935,2)
 B(1358.16,10.29,-11.97,19.56,8.59,15.2,0x54606a,6)
 B(1355.76,9.77,12.93,7.88,7.61,17.47,0x97583d,2)
}
