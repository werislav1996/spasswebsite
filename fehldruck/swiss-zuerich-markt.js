// Die begehbare Nachtpassage nutzt dieselben Öffnungen wie der Tagesmarkt.
// Grosse Einbauten werden aus den Körpern der Karte gezeichnet.
const P=Math.PI,R=P/2,holz=0x9e6944,stahl=0x4c5554,blech=0x8f9a99,gruen=0x265852,
 rot=0x90352e,licht=0xffdc95,milch=0xf9f1d9,glas=0xbcdedb,ocker=0xd69c45,grau=0x303938
export function nachtmarkt(m,solid){
 const bau=(name,x,y,z,w,h,d,farbe,stil=6,mat='metal')=>
  solid('sbau',x,y,z,w,h,d,mat,{marktbau:name,bau:true,farbe,stil})
 const schutz=(x,z,w,d,h)=>{
  bau('Vordach',x,4+h,z,w,.16,d,gruen)
  m.schutz.push({x,z,y:4+h/2,w,d,h,klang:'street'})
 }
 // Der Kassenplatz gehört auf die Verkaufsseite der hellen Laufkante.
 const kasse=m.props.find(b=>b.room==='Einkaufshalle'&&b.type==='kasse')
 const platz=m.moebelbericht.find(q=>q.raum===kasse.room&&q.modell===kasse.type)
 Object.assign(kasse,{z:123.61,marktbau:'Kasse'})
 Object.assign(platz,{ort:[kasse.x,kasse.z],ergebnis:'versetzt',grund:'Nachtpassage'})
 const rampe=m.ways.find(w=>w.a.name==='Einkaufshalle'&&w.b.name==='Marktgasse')
 const x=rampe.b.x-2.25,z=rampe.b.z
 for(const i of [-1,1])bau('Marktstütze',x,6.03,z+i*(rampe.w/2+.16),.44,2.16,.32,gruen)
 bau('Marktportal',x,7.42,z,.65,.72,rampe.w+.81,gruen)
 // Nördlich der begehbaren Hofkante. Aus der Gasse ist das zurückgesetzte
 // Tor zwischen der schmalen Remise und der Anlieferung zu sehen.
 bau('Remise',72.88,7.45,87.94,6.06,6.9,7.9,0xb38762,2,'concrete')
 bau('Lieferplatz',93.38,6.71,88.74,18.64,5.42,6.14,0x987662,17,'concrete')
 bau('Hoftor',79.99,5.97,91.75,8.18,3.94,.36,gruen)
 bau('Hofhaus',84.36,10.51,78.91,26.32,13.02,9.92,0x876656,2,'concrete')
 schutz(87.2,93.46,7.4,3.27,3.38)
 schutz(92,101.02,6.9,2.96,3.24)
 bau('Rückgabe',95.36,4.86,103.01,2.35,1.72,.8,holz,19,'wood')
 bau('Gärwagen',140.03,4.79,228.06,.86,1.58,.86,stahl)
}

export function marktbild(k,m){
 const {box:B,flat:F,wire:W,cyl:C}=k
 const schild=(text,x,y,z,w,h,a,grund=gruen)=>k.sign(text,x,y,z,w,h,a,milch,grund,0,0,38)
 const teil=name=>m.solids.find(b=>b.marktbau===name)
 const portal=teil('Marktportal')
 // C01 und RA010. Die Lichtbänder enden an den beiden realen Gefällen.
 const {x,y,z}=portal
 for(const zelle of [-1,0,1])B(x+.343,y,z+zelle*2.61,.038,.103,2.28,licht,12)
 schild('MARKT',x-.344,y,z,3.04,.59,-R)
 B(x,y-.402,z,.372,.074,7.89,licht,12)
 // Zweite, tiefer liegende Blende für den Blick direkt unter dem Portal.
 B(45.93,5.417,z,.27,.704,8.36,gruen)
 schild('EINKAUFSHALLE',46.078,5.417,z,5.48,.59,R)
 B(45.93,5.035,z,.213,.046,7.89,licht,12)
 for(const i of [-1,1]){
  B(45.93,5.145,z+i*4.098,.33,.39,.222,gruen)
  const Z=z+i*3.932
  W(34,.43,Z,58,4.43,Z,.132,stahl,'box')
  W(34,.51,Z,58,4.51,Z,.057,licht,'box',12)
  for(const X of [35,43,51,57])B(X,(X-34)/6+1.33,Z,.173,1.09,.12,blech)
  F(18+i*5.26,.022,132.5,.146,10.93,ocker)
  W(18+i*5.26,.028,138,18+i*5.26,4.028,160.5,.118,ocker,'box')
 }
 B(33.825,4.167,127,.17,.66,6.4,gruen)
 schild('MARKT',33.724,4.17,127,3.04,.59,-R)
 B(18,4.51,137.826,7.312,.649,.13,gruen)
 schild('TRAM   4',18,4.51,137.742,3.418,.52,P)
 for(const Z of [125.1,128.9]){
  F(22.87,.016,Z,22.17,.128,ocker)
  B(22.87,4.874,Z,22.17,.169,.197,stahl)
  B(22.87,4.779,Z,21.86,.048,.106,licht,12)
 }
 for(const X of [12.76,23.24]){
  B(X,4.853,133.42,.234,.18,8.65,stahl)
  B(X,4.743,133.42,.107,.057,8.61,licht,12)
 }
 const kasse=teil('Kasse')
 B(kasse.x,1.032,kasse.z+.29,.67,.086,.122,rot)
 for(const b of m.props)if(b.room==='Einkaufshalle'&&b.type==='regal'){
  const X=b.x+Math.sin(b.angle)*(b.w/2+.015),Z=b.z+Math.cos(b.angle)*(b.d/2+.015)
  B(X,b.y,Z,1.24,b.h,.032,0x546764,6,0,b.angle)
  for(const H of [.22,.58,.94,1.3,1.66])B(X,H,Z,1.245,.032,.047,blech,0,0,b.angle)
 }
 // RA011. Von der Haltekante aus bereits vor dem gelben Querungsfeld.
 // Der Ausleger sitzt hoch am Ampelmast. Die Signalfläche bleibt frei.
 B(29.3,7.124,170.983,.108,.107,2.418,stahl)
 B(29.3,6.588,171.416,.148,.977,2.59,gruen)
 for(const i of [-1,1]){
  schild(i<0?'MARKT   ↑':'MARKT   ↓',29.3+i*.081,6.801,171.416,2.41,.401,i*R)
  schild(i<0?'WERK   →':'←   WERK',29.3+i*.081,6.352,171.416,2.41,.394,i*R,rot)
 }
 for(let i=0;i<5;i++)F(30.62+1.75*i,4.085,169.27,1.49,.257,glas)
 // C02. Ausleger vor dem Sturz, danach warme Vitrinen bis zum Versand.
 B(143,7.47,181.36,5.76,.884,.232,rot)
 for(const X of [140.55,145.45])B(X,7.65,181.696,.103,.162,.62,stahl)
 schild('LADENPASSAGE',143,7.47,181.224,5.41,.72,P,rot)
 B(143,6.998,181.396,5.12,.064,.151,licht,12)
 for(const a of [-.831,.831])W(143+a,8.383,151.967,143+a,8.383,182.12,.052,grau)
 for(const Z of [156.15,163.42,170.86,178.23]){
  for(const a of [-.831,.831])W(143+a,8.383,Z,143+a,8.028,Z,.039,grau)
  B(143,7.968,Z,2.391,.161,.575,gruen)
  B(143,7.854,Z,2.136,.101,.441,licht,12)
  F(143,4.058,Z,4.799,6.99,licht,13)
 }
 for(const Z of [151.58,181.4,187.24,193.63]){
  if(Z!==181.4)B(143,Z===151.58?8.244:8.034,Z,3.658,.118,.367,licht,12)
  F(143,4.043,Z,4.79,4.04,licht,13)
 }
 // Holz und Lichtleiste sitzen auf den massiven Brüstungen und Stürzen.
 // Die zehn zerbrechlichen Felder bleiben von beiden Seiten einsehbar.
 for(const X of [136.85,149.15]){
  B(X,4.67,182.11,8.41,.43,.12,0x695747,19)
  B(X,4.865,181.913,8.41,.063,.145,blech)
  B(X,6.572,182.11,8.41,.172,.12,0x695747,19)
  B(X,6.535,182.177,8.24,.033,.022,licht,12)
 }
 for(const X of [152.05,157.37,162.64,167.58]){
  B(X,7.827,199,1.59,.113,.37,licht,12)
  F(X,4.041,199,4.01,3.29,licht,13)
 }
 schild('VERSAND',153.389,7.527,199,3.468,.537,-R,rot)
 // RA012. Die Fallrohre enden auf dem Hofpflaster, die beiden Traufen
 // liegen versetzt vor den Fenstern des rückwärtigen Hofhauses.
 for(const name of ['Remise','Lieferplatz','Hofhaus']){
  const b=teil(name),h=b.y+b.h/2,f=b.z+b.d/2
  B(b.x,h+.04,b.z,b.w+.47,.31,b.d+.54,grau)
  C(b.x+b.w*.5-.22,4+b.h/2,f+.109,.131,b.h,.131,blech)
  for(let j=1;j<b.h/3;j++)for(let i=1;i*3<b.w-1.04;i++){
   const X=b.x-b.w/2+i*3,Y=h-j*2.83+.72
   B(X,Y,f+.056,1.85,1.83,.132,grau)
   B(X,Y,f+.132,1.58,1.56,.043,(i+2*j)%5===0?licht:0x496273,6)
   B(X,Y,f+.175,.083,1.57,.058,grau)
   B(X,Y-.88,f+.206,2.021,.094,.456,blech)
  }
 }
 for(let i=-5;i<=5;i++)B(79.99+i*.714,6.016,91.956,.069,3.88,.092,blech)
 // An der gebrochenen Ecke des Marktblocks beginnt die Überdachung.
 B(74.364,7.274,115.27,1.927,.137,6.32,gruen)
 B(74.965,7.153,115.27,.096,.068,5.846,licht,12)
 C(73.544,5.649,118.25,.144,3.298,.144,blech)
 B(79.99,4.758,92.024,8.18,1.504,.096,stahl,6)
 B(79.99,7.972,91.966,8.34,.212,.95,grau)
 B(79.99,7.818,92.192,2.51,.079,.131,licht,12)
 F(79.99,4.036,93.846,6.664,3.64,licht,13)
 // RA013. Rückgabe am Lieferdurchgang, eigener Sturz mit Oberlicht
 // zwischen Kaffeemaschine und Hof. Der Korridor bleibt frei.
 const r=teil('Rückgabe')
 for(const H of [4.31,4.92,5.5]){
  B(r.x,H,r.z+.414,2.24,.548,.052,grau)
  B(r.x,H-.274,r.z+.407,2.307,.056,.111,holz)
  for(let i=-1;i<=1;i++)B(r.x+i*.702,H-.061,r.z+.467,.609,.356,.066,i?gruen:blech,6)
 }
 for(const X of [90.32,93.68])B(X,6.986,102.5,.097,.792,.12,gruen)
 B(92,7.178,102.5,3.443,.506,.087,glas,8)
 for(const H of [6.872,7.477])B(92,H,102.5,3.443,.101,.141,gruen)
 B(92,7.098,100.09,2.06,.072,.172,licht,12)
 B(92,7.66,102.651,3.474,.31,.081,gruen)
 schild('ANLIEFERUNG',92,7.662,102.701,2.77,.296,0)
 B(87.35,6.554,103.14,3.12,.106,.66,gruen)
 B(87.35,6.487,103.281,2.63,.06,.092,licht,12)
 for(const X of [86.11,88.59])B(X,7.353,103.13,.061,1.58,.063,stahl)
 // In der Backstube stehen Bleche beim Ofen. Die helle Arbeitsseite
 // reicht vom Ausrollplatz über die Backstange bis zum Brottisch.
 const w=teil('Gärwagen')
 B(w.x,4.855,w.z-.44,.74,1.36,.055,grau)
 for(let j=0;j<6;j++){
  B(w.x,4.209+.203*j,w.z-.471,.81,.046,.097,blech)
  if(j%2===1)for(const X of [-.225,0,.225])B(w.x+X,4.29+.203*j,w.z-.482,.17,.105,.087,ocker)
 }
 for(const X of [139.765,145.78]){
  B(X,7.986,226,.254,.192,2.102,stahl)
  B(X,7.869,226,.19,.058,1.994,licht,12)
 }
 B(146.87,5.373,225.8,.116,.58,2.27,milch,3)
 C(146.35,5.021,225.69,.115,.79,.115,holz,19,R)
}

export function blache({B,W},w,d,stand){
 const f=d*.5,oben=stand?2.04:1.09,farbe=stand?gruen:0x697567
 for(const i of [-1,1]){
  const x=i*w*.235
  B(x,.946,-.067,w*.43,.235,d*.68,holz,19)
  B(x,1.02,-.067,w*.44,.058,d*.69,ocker)
 }
 B(0,oben,0,w-.022,.072,d-.024,farbe,0,.078)
 B(0,(oben+.832)/2,f-.044,w-.046,oben-.81,.069,farbe,6)
 for(const i of [-1,1]){
  B(i*(w*.5-.045),(oben+.817)/2,0,.051,oben-.81,d-.069,farbe)
  W(i*(w/2-.123),oben+.015,f-.042,i*(w/2-.274),.74,f+.041,.026,milch)
 }
 if(stand)for(let i=0;i<3;i++)B(0,1.165+.252*i,-f+.052,w-.11,.225,.09,holz,19)
}
