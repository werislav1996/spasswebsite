// Der Belag jeder Erweiterung geht über feld() zugleich in den Bodenindex,
// die Deckentreffer und die sichtbare Strassenfläche ein. Die Fahrzeug- und
// Türanker bleiben auf der vorhandenen Nullhöhe.
const blau=0x215269,stahl=0x42515b,hell=0xd8e3e5,warm=0xffda8f,gelb=0xf3b343
const rot=0x992e24,gruen=0x185846,viertel=Math.PI/2

// Der Schlüssel links gehört zum Spielstand. Die Werte rechts sind die
// tatsächlichen Räume und Auflageflächen nach dem Umbau. Die beiden
// Vorratsgruppen und alle Schwierigkeitsstufen behalten ihr Budget.
function ablagen(m,feld){
 const orte={
  'Parkfelder/hp':['Gastraum',2743.32,11.93],
  'Parkfelder/armor':['Parkfelder',2731.24,-2.59],
  'Parkfelder/ammo':['Lieferhof',2758.55,19.34,.14],
  'Gastraum/hp':['Servicehalle',2816.64,11.88,.105],
  'Gastraum/armor':['Servicehalle',2816.64,10.25,.105],
  'Gastraum/ammo':['Servicehalle',2816.64,8.62,.105],
  'Servicehalle/hp':['Windfang',2738.86,-2.93],
  'Küche/hp':['Küche',2759.84,7.9],
  'Werkhof/hp':['Werkgrube',2790.64,85.8],
  'WC/hp':['WC',2755.22,-2.85],
  'Windfang/hp':['Schichtbüro',2731.47,19.31],
  'Lieferhof/armor':['Reifendienst',2793.11,52.6],
  'Werkhof/armor':['Anlieferung',2931.55,91.82],
  'Servicehalle/armor':['Waschplatz',2846.88,91.24],
  'Reifendienst/armor':['Lieferflur',2744.16,19.45],
  'Lieferflur/armor':['Reifenmontage',2932.32,46.88],
  'Lieferhof/ammo':['Schichtbüro',2731.6,17.55],
  'Werkhof/ammo':['Werkhof',2994.67,8.66],
  'Schichtbüro/ammo':['Ersatzteillager',2889.34,19.33],
  'Ersatzteillager/ammo':['Reifenmontage',2916.35,42.35],
  'Servicehalle/ammo':['Tor',2986.88,55.1]
 }
 m.hofFunde={}
 for(const [key,[raum,x,z,y=0]] of Object.entries(orte)){
  const {phase}=m.nodes[raum]
  m.hofFunde[key]={raum,x,y,z,phase}
  if(y)feld('Materialablage',x-1.02,x+1.02,z-.6,z+.6,y,phase,0x5c6566,7)
 }
}

function werkstattgalerie(m,feld){
 // Die südliche Kante ist voll gesichert. Die beiden Öffnungen an den
 // Stirnseiten sind exakt so breit wie der jeweilige Treppenlauf.
 const hoch=3.6,links=2827,rechts=2851,wand=.09,kante=2.65,bruestung=4.4
 feld('Werkstattgalerie',links,rechts,wand,bruestung,hoch,4,0x7e8c91,7)
 m.rails.push([links,bruestung,rechts,bruestung,hoch])
 m.podeste??=[]
 for(const seite of [-1,1]){
  const x=seite<0?links:rechts,x0=seite<0?x-8:x,x1=x0+8
  m.rails.push([x,kante,x,bruestung,hoch])
  const von=seite<0?0:hoch,bis=hoch-von
  m.ramps.push([x0,x1,wand,kante,'x',von,bis])
  // treppenPlan übernimmt diese Achse als stetige Standfläche. Vierzig
  // einzelne Podestplatten würden die Tritte von stairwork doppelt zeichnen.
 }
 m.schutz.push({x:2839,y:hoch+1.45,z:2.25,w:24,d:4.4,h:3.24,klang:'rotary'})
}

export function hof(m,{feld,mast,auto,verteiler}){
 const asphalt=(name,l,r,h,v,phase,farbe=0x53585b)=>feld(name,l,r,h,v,0,phase,farbe,4)
 const teil=(id,x,y,z,w,h,d,farbe,stil=6,mat='metal')=>{
  const b={id,kind:'sbau',bau:true,x,y:y+h/2,z,w,h,d,farbe,stil,mat}
  m.solids.push(b)
  return b
 }
 // Vom Bus bis zur Südkante ohne Absatz. Keine Verbindung durch die
 // geschlossenen Rückseiten der Gaststätte oder zur nördlichen Umfahrung.
 asphalt('Vorfeld der Raststätte',2678,2703,-14,14,3)
 asphalt('Bussteig',2703,2725.5,14,18,3)
 asphalt('Wartefläche',2729,2735.5,-10,-3.75,3)
 feld('Absenkung am Windfang',2733.45,2735.47,-2.75,2.75,.034,3,0x9a9589)
 // Auf der Busseite sitzt die Verglasung in der bestehenden Wandebene.
 // Am Türblatt und seinen beiden Zargen bleibt der volle Raum frei.
 for(const b of m.solids.slice()){
  if(b.kind!=='swall'||b.x!==2734.5||b.z<4||b.z>12||b.h!==5)continue
  const oben={...b,y:3.91,h:2.18}
  b.h=.78;b.y=.39
  m.solids.push({...b,kind:'sglass',mat:'glass',y:1.8,h:2.04},oben)
 }
 // Querbau über dem gedeckten Vorplatz. Zwei Treppenkerne ausserhalb der
 // Fahrgasse stützen den Trakt. Der Innenraum bleibt im Erdgeschoss.
 for(const z of [-12,22.45]){
  teil('Auflager am Rasthof',2733,0,z,5.4,5.75,3.5,0x797975,17,'concrete')
  teil('Sockel',2733,0,z,5.7,.47,3.8,stahl)
 }
 teil('Brückenträger',2733,5.73,5.225,6,.6,38.6,stahl)
 teil('Vordach Tankstelle',2716,4.7,0,18,.38,19,rot).modell=true
 teil('Vordach Windfang',2730.24,3.64,0,10.55,.28,7.5,stahl).modell=true
 teil('Vordach Anlieferung',2757,3.75,14.37,8.7,.16,3.46,blau).modell=true
 m.schutz.push({x:2732.2,y:3,z:0,w:4.4,d:25.2,h:6,klang:'street'})
 // Die nördlichen Stützen werden bereits von rast() gezeichnet. Ihre
 // Körper halten auch den Stellplan der geparkten Autos davon frei.
 for(const x of [2710,2722]){
  teil('Dachstütze Nord',x,0,-6,.4,4.76,.4,stahl).modell=true
  teil('Dachstütze Süd',x,0,4.4,.28,4.72,.28,stahl)
 }
 m.schutz.push({x:2716,y:2.4,z:0,w:18,d:19,h:4.8,klang:'street'})
 mast(2693,0,12.7);mast(2693,0,-12.7)
 // Der Weg vom Lieferhof verzweigt erst an der Werkstatt. Alle Platten
 // schneiden die jeweiligen Torschwellen bündig und enden an den Wänden.
 asphalt('Anlieferzone',2752.5,2761.5,20.25,25,3)
 asphalt('Wareneingang',2761.5,2774,8,25,3)
 asphalt('Vorplatz der Hebebühnen',2774,2815.5,4,37,4)
 asphalt('Reifenannahme',2774,2803,37,46,4)
 asphalt('Seitenweg West',2774,2779,46,66,4)
 asphalt('Seitenweg Ost',2795,2803,46,66,4)
 asphalt('Prüfbahn',2774,2803,66,98,4)
 asphalt('Vorwäsche',2803,2823,78,98,4)
 asphalt('Serviceausfahrt',2823,2857,33,78,4)
 asphalt('Waschstrasse',2823,2857,78,98,4,0x455158)
 asphalt('Materialweg',2857,2904,78,98,4)
 asphalt('Laderampe',2904,2949,70,98,5)
 asphalt('Anschluss Reifenmontage',2913.5,2942.5,48.5,70,5)
 asphalt('Torplatz',2978,2999.8,39,66,5)
 asphalt('Hofzufahrt',2984,2999.8,14,39,5)
 asphalt('Kundenzufahrt',2999.8,3013,14,27.4,5)
 asphalt('Servicebucht',2984,2987,-11,14,5)
 asphalt('Teileausgabe',2862.5,2870,8,25,4)
 auto(2765,0,23.1,2)
 verteiler(2777,0,35)
 // Der Fluter der Serviceausfahrt steht vor dem Eckpfeiler der Prüfhalle.
 for(const [x,z] of [[2776,8],[2803,8],[2800,92],[2825,72],[2848.5,75.1],[2907,94],[2947,72],[2998,59]])mast(x,0,z,6.4)
 // Das vorhandene Grubenrost bleibt bündig begehbar, mit flacher
 // gelber Kante. Der Spieler kann von beiden Seiten darauf landen.
 for(const b of m.solids)if(b.id==='Werkgrubenrand'){b.y=.082;b.h=.164}
 werkstattgalerie(m,feld)
 ablagen(m,feld)
 // Werkstattstützen, Spritzschutz und Strahler stehen neben den Fahr-
 // und Gehachsen. Die Bürsten der bestehenden Waschstrasse sind beweglich.
 for(const x of [2828,2850])for(const j of [-1,1])
  teil('Hebebühnensäule',x+j*1.77,0,24.5,.38,3.62,.48,0x35627b).modell=true
 for(const x of [2835,2837,2839,2841,2843])for(const j of [-1,1])
  teil('Waschportal',x,0,88+4.6*j,.283,3.621,.417,j>0?0x7b8588:0x235883).modell=true
 for(const x of [2991.5,2996.5])for(const z of [-8.2,9.7])
  teil('Servicedachstütze',x,0,z,.33,5.2,.33,stahl)
 teil('Servicedach',2994,5.2,.75,8,.37,19.9,blau)
 // Unter der Dachkante der Teileausgabe, ausserhalb von Fahrspur und
 // Fussweg. Das Fenster gibt verlorenen Fahrern die Richtung wieder.
 teil('Pförtnerhaus',2993.7,0,-10.89,3.71,1.13,2.56,stahl)
 teil('Pförtnerfenster',2993.7,1.13,-10.89,3.58,1.26,2.44,0xedc787,12)
 teil('Pförtnerdach',2993.7,2.39,-10.89,4.07,.28,2.95,blau)
 for(const i of [-1,1])for(const j of [-1,1])teil('Eckpfosten',2993.7+i*1.79,1.12,-10.89+j*1.22,.141,1.29,.128,stahl)
 teil('Arbeitsleuchte',2999,4.93,.75,4,.27,.21,stahl)
 m.schutz.push({x:2994,y:2.6,z:.75,w:8,d:19.9,h:5.2,klang:'street'})
}

// Personalzugang neben der Fahrgasse. Die Wegmarken verbinden Ausgabe,
// Waschplatz und Laderampe. Auf der Rangierfläche bleibt die Fahrspur offen.
function betriebsweg(k,m){
 const {box:B,sign:S}=k
 for(const [x,z,breite] of [[2791,27,33],[2881,80,44],[2928,80,43]]){
  for(const seite of [-1,1])B(x,.032,z+seite*.88,breite,.025,.113,gelb)
  for(const ende of [-1,1])for(let j=0;j<4;j++)
   B(x+ende*(breite/2-.5-j*.84),.036,z,.41,.023,1.43,hell)
 }
 for(const x of [2911,2920,2929,2938,2947]){
  B(x,.033,89.5,.13,.024,11.1,hell)
  B(x,.034,95,1.3,.025,.15,hell)
 }
 for(const x of [2915.5,2924.5,2933.5,2942.5]){
  for(const j of [-1,1])B(x+j*1.02,.037,92.9,1.43,.024,.14,gelb)
 }
 B(2747.5,2.62,19.99,4.26,.68,.09,blau)
 S('←  HOF   •   PERSONAL',2747.5,2.62,19.932,3.9,.42,Math.PI,hell,blau)
 B(2994,4.72,-9.25,7.93,.9,.16,blau)
 S('SERVICE   •   02',2994,4.72,-9.344,6.95,.61,Math.PI,hell,blau)
 // Schubladen und Griffe auf der jeweils dem Raum zugewandten Seite.
 for(const p of m.props)if(p.type==='werkbank'){
  const quer=p.w>p.d,a=m.nodes[p.room]
  const seite=Math.sign(quer?a.z-p.z:a.x-p.x),rand=seite*Math.min(p.w,p.d)*.5
  for(const y of [.27,.5,.73]){
   const teil=(d,w,h,farbe)=>B(p.x+(quer?0:d),y,p.z+(quer?d:0),quer?w:.035,h,quer?.035:w,farbe,6)
   teil(rand,1.69,.192,blau)
   teil(rand+seite*.038,.64,.042,hell)
  }
 }
}

function restaurant(k,m){
 const {box:B,sign:S,cyl:C,flat:F,wire:W}=k
 // Die Gastronomie sitzt als durchlaufendes Lichtband über dem Vordach.
 // Tragwerk und beide Kerne sind schon als feste Körper im Ortsplan.
 const mitte=5.225
 B(2733,7.9,mitte,5.76,3.2,38.3,0x43372c,19)
 for(const i of [-1,1]){
  const x=2733+i*2.94
  for(let j=0;j<16;j++){
   const z=mitte+(j-7.5)*2.38
   B(x,7.98,z,.15,2.21,2.32,j%7===1?0x53656a:j%4?0xffcd84:0xffe4af,12)
   B(x+i*.08,8.64,z,.094,.081,2.38,stahl)
   B(x+i*.09,7.97,z-1.17,.16,2.62,.108,stahl)
   if(j%3===1){
    B(x+i*.17,7.37,z,.09,.12,1.69,0x64442e)
    for(const a of [-1,1])B(x+i*.17,7.24,z+a*.63,.11,.64,.29,0x765134)
   }
  }
  for(const y of [6.55,9.3])B(x,y,mitte,.27,.49,38.7,rot)
  B(x,6.22,mitte,.21,.094,38.2,warm,12)
 }
 B(2733,9.7,mitte,6.91,.35,39.2,stahl)
 for(const z of [-12,22.45])for(let j=0;j<6;j++)
  B(2730.28,3,z-1.42+j*.57,.095,4.8,.18,0x988e76,17)
 B(2729.48,8,mitte,.31,2.27,16.8,rot)
 S('KNONAUER AMT',2729.31,8.04,mitte,15.32,1.54,-viertel,hell,rot)
 // Dem Vordach folgt ein niedrigerer Windfang, die Zarge bleibt aussen.
 B(2730.24,3.78,0,10.55,.28,7.5,0x414c50,6)
 for(const z of [-3.12,3.12]){
  B(2730.25,3.6,z,10.4,.07,.169,warm,12)
  B(2735.3,1.84,z,.17,3.68,.163,rot,6)
 }
 B(2735.38,3.21,0,.19,.8,6.5,gruen)
 S('RESTAURANT',2735.27,3.21,0,5.04,.55,-viertel,hell,gruen)
 B(2736.96,.024,0,2.65,.046,2.32,0x413b39,7)
 for(let j=-6;j<=6;j++)B(2736.96+j*.19,.049,0,.037,.011,2.29,stahl)
 S('WC   ↑',2741.37,2.99,0,2.35,.63,-viertel,hell,blau)
 // Geschlossene Ausgabe, warme Fensternische und das letzte benutzte Gedeck.
 for(let j=0;j<14;j++)B(2745.5,1.14+j*.119,-5.27,3.3,.108,.047,0x606769,6)
 S('GESCHLOSSEN',2745.5,1.79,-5.235,1.85,.28,0,hell,rot)
 for(const z of [5.4,11.1]){
  B(2734.46,2.91,z,.69,.117,3.28,rot)
  B(2734.3,2.83,z,.09,.045,3.16,warm,12)
  F(2735.88,.018,z,3.14,2.96,0xffa94f,13)
 }
 const t=m.props.find(p=>p.room==='Gastraum'&&p.type==='bistro')
 if(t){
  C(t.x,t.y+t.h/2+.021,t.z,.249,.043,.249,hell)
  C(t.x+.26,t.y+t.h/2+.069,t.z,.087,.134,.087,warm)
 }
 for(const x of [2755.2,2758.8])B(x,2.16,12.87,.108,.61,.125,gelb,11)
 B(2757,3.49,12.92,8.68,.46,.35,stahl,6)
 S('WARENEINGANG',2757,3.48,13.118,3.6,.34,0,hell,stahl)
 B(2757,3.83,14.37,8.7,.16,3.46,blau,6)
 W(2752.88,3.04,12.88,2752.88,3.73,15.97,.094,stahl)
 W(2761.11,3.04,12.88,2761.11,3.73,15.97,.094,stahl)
 // Die schmalen Einfassungen bleiben neben der begehbaren Auflagefläche.
 // Stehende Erste-Hilfe-Fächer haben keine Rückwand auf der Zugriffsseite.
 for(const [x,z] of [[2738.86,-3.578],[2743.32,12.634]]){
  B(x,.53,z,1.02,1.04,.092,gruen,6)
  B(x,.72,z,.129,.473,.115,hell,12)
  B(x,.72,z,.47,.128,.115,hell,12)
 }
 for(const z of [8.62,10.25,11.88]){
  B(2815.68,.55,z,.15,1.1,1.22,blau,6)
  B(2815.79,.97,z,.118,.068,1.14,warm,12)
  for(const j of [-1,1])B(2816.52,.125,z+j*.55,1.71,.028,.052,gelb)
 }
 for(const key of ['Lieferhof/ammo','Schichtbüro/ammo','Parkfelder/ammo','Lieferhof/armor']){
  const {x,y,z}=m.hofFunde[key]
  for(const j of [-1,1]){
   B(x+j*.462,y+.049,z,.064,.098,.713,stahl,6)
   B(x,y+.049,z+j*.324,.895,.098,.06,stahl,6)
  }
  B(x,y+.278,z+.367,.985,.52,.061,stahl,6,.17)
  B(x,y+.281,z+.32,.819,.369,.045,0x262d30,6,.17)
 }
}

function reisebus(k,bewegt){
 // Die Leuchten folgen genau dem vorhandenen abgestellten Reservebus R2.
 // Keine zweite Karosserie, keine eigene Fahr- oder Freigabelogik.
 const {box:B}=k,licht=k.begin()
 for(const x of [-.71,.71])B(x,2.87,0,.094,.066,7.41,0xffdb95,12)
 B(-1.268,.864,1.17,.065,.55,2.14,0x212d32)
 B(-1.427,1.124,1.17,.048,.42,2.18,0x39647c,6,0,0,1.15)
 for(const z of [.43,1.1,1.69])B(-1.31,.723,z,.11,.227,.46,0x936445,19)
 k.end()
 const wischer=k.begin()
 B(0,.404,0,.047,.842,.043,0x27333b,6)
 B(0,.93,0,.058,.52,.052,0x141b22)
 k.end()
 bewegt.push((s,o)=>{
  const v=s.sw.konvoi.find(q=>q.id==='swiss03/R2')
  licht.visible=wischer.visible=!!v&&!v.escaped&&!v.gone&&v.hp>0&&Math.abs(s.p.x-v.x)<160
  if(!licht.visible)return
  licht.position.set(v.x,v.y,v.z);licht.rotation.y=-v.yaw
  const t=s.sw.active-(s.sw.rows[2].from??s.sw.active)
  wischer.position.set(v.x+4.27*Math.sin(v.yaw),v.y+1.19,v.z-4.27*Math.cos(v.yaw))
  wischer.rotation.set(0,-v.yaw,-1.12+(o?.motion||t>1.52?0:1.91*Math.sin(t*Math.PI/1.52)),'YXZ')
 })
}

function werkhof(k){
 const {box:B,flat:F,sign:S,wire:W}=k
 // Die Bühne zeigt zum Hof. Die Markierungen schliessen an den Rand der
 // vorhandenen Arbeitsplätze an und schneiden die freien Gassen nicht.
 B(2815.41,5.85,16.5,.21,1.29,17.3,blau)
 S('SERVICE   •   01',2815.29,5.86,16.5,9,.84,-viertel,hell,blau)
 for(const j of [-1,1]){
  B(2787+j*1.96,1.9,45.88,.23,3.8,.19,stahl,6)
 }
 B(2787,3.95,45.91,7.9,.98,.26,blau)
 S('REIFENDIENST',2787,3.96,45.76,6.85,.62,Math.PI,hell,blau)
 for(let j=0;j<8;j++)B(2768+j*5.44,.036,20.98,2.45,.029,.123,hell)
 for(const x of [2827.27,2839,2850.73]){
  B(x,3.296,2.24,.26,.21,4.26,stahl,6)
  W(x,2.3,.16,x,3.28,4.12,.171,stahl,'beam')
  B(x,6.59,2.3,4.35,.092,.191,0xd6edf6,12)
 }
 B(2839,3.43,4.462,24.1,.23,.103,gelb,11)
 S('WERKSTATT',2839,3.45,4.537,4.34,.204,0,hell,blau)
 for(const x of [2828,2850])for(const j of [-1,1]){
  B(x+j*1.48,.044,24.5,.115,.045,6.81,gelb)
  B(x+j*1.66,3.46,24.5,.26,.108,.51,0xe3f3fe,12)
 }
 for(const j of [-1,1]){
  const x=2787+1.56*j
  B(x,2.65,83.92,.21,.26,.21,stahl,6)
  B(x,2.51,83.92,.245,.04,.25,warm,12)
  for(let i=0;i<8;i++)B(x,.17,80.75+i*.63,.257,.022,.297,0x302a27)
  B(2787,.034,83+2.78*j,3.63,.028,.13,gelb)
 }
 // Längsrinnen, Fugen und ausgedünnte Glanzstriche statt Spiegelkamera.
 for(const j of [-1,1]){
  const z=88+j*3.76
  B(2839,.011,z,15.52,.017,.295,0x252d34,7)
  for(let i=-26;i<=26;i++)B(2839+i*.29,.024,z,.038,.016,.269,0x74848a,6)
  B(2839,.051,z+j*.41,15.84,.1,.19,stahl,6)
  for(let i=-5;i<=5;i++){
   const x=2839+i*1.21
   B(x,.029,z-j*.41,.056,.014,.64,hell,6,0,.21*j)
   F(x,.026,88+j*(1.12+.33*Math.sin(i*1.85)),.084+.034*Math.cos(i),3.16+.76*Math.sin(i),0x8bb2c7,13,.06*j)
  }
 }
 for(let i=0;i<12;i++){
  B(2849+i*7.2,.024,83.7,3.45,.021,.121,hell)
  B(2849+i*7.2,.024,92.3,3.45,.021,.121,hell)
 }
 for(let j=0;j<5;j++){
  B(2994.24,.033,19+j*3.77,.13,.022,1.96,hell)
  B(3003.36,.031,-4+j*2,.142,.019,1.03,gelb)
 }
 B(2994,4.74,10.162,7.9,.9,.205,blau,6)
 S('SERVICE   •   02',2994,4.74,10.28,6.97,.61,0,hell,blau)
 B(3000,4.76,.75,1.45,.106,.57,warm,12)
 F(3000,.039,.75,8,9.4,0xffbf65,13)
}

export function hofBild(k,m,bewegt){
 const {box:B}=k
 for(const side of [-1,1])for(let i=0;i<6;i++){
  const x=2682+i*3.35
  B(x,.026,side*8.4,.117,.041,5.11,hell)
  if(i<5)B(x+1.675,.027,side*10.9,3.35,.044,.127,hell)
 }
 for(const x of [2707.28,2712.65,2721.87,2724.71])
  B(x,.027,7.29,.121,.036,5.14,hell)
 for(const z of [5.39,11.15])B(2729.28,.027,z,9.34,.029,.133,gelb,0,0,-.294)
 betriebsweg(k,m)
 restaurant(k,m)
 reisebus(k,bewegt)
 werkhof(k)
}
