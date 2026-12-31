import {westUnten,westSohle} from './puwest.js'
import {bahnziele} from './bahnhofweg.js'
import {ziele} from './ausfallstrassen.js'
// An diesen Punkten soll ein bestimmtes Objekt aus der Nähe zu sehen
// sein. Für die Kamera genügt der freie Raum zum Drehen und Losgehen.
const nahansichten=[
 {name:'Gleis 1',target:'Hausperron mit Blick auf beide Regionalzüge',x:-285.80,z:-245.41,yaw:-1.219,pitch:.067},
 {name:'Gleis 3',target:'Regionalzug Richtung Luzern',x:-298.72,z:-260.34,yaw:-1.134,pitch:.105},
 {name:'Signale',target:'Westende des Mittelperrons',x:-382.38,z:-260.42,yaw:-1.165,pitch:.15},
 {name:'Weiche',target:'Gleisfeld nördlich des Bahnhofs',x:-322.43,z:-284.09,yaw:2.15,pitch:-.29},
 {name:'Remise',target:'Die drei westlichen Hallentore',x:-276.50,z:-280,yaw:1.55,pitch:.10},
 {name:'Bachsteg',target:'Holzsteg am Hangweg',x:-1312.0076,z:1275.6108,yaw:.8246,pitch:-.328},
 {name:'Grill',target:'Hausgarten an der Tscharandistrasse',x:775.7443,z:-89.4388,yaw:.2468,pitch:.0494},
 {name:'Trampolin',target:'Garten mit Netztrampolin',x:996.1238,z:-203.1736,yaw:-.4823,pitch:-.0369},
 {name:'Wippe',target:'Spielgerät an der Südstrasse',x:-35.526,z:4.535,yaw:1.718,pitch:-.1605},
 {name:'Spiegel',target:'Verkehrsspiegel an der Sonnhaldenstrasse',x:55.657,z:-352.772,yaw:-.8887,pitch:.28},
 {name:'Laterne',target:'Strassenleuchte an der Luzernstrasse',x:757.586,z:-155.467,yaw:-1.261,pitch:.23},
 {name:'Briefkasten',target:'Hauseingang an der Weierhausstrasse',x:1185.735,z:-496.104,yaw:-1.3296,pitch:-.311},
 {name:'Container',target:'Vorplatz an der Weierhausstrasse',x:1156.745,z:-499.377,yaw:1.7859,pitch:-.371},
 {name:'Stromkasten',label:'Verteiler',target:'Stromkasten an der Bernstrasse',x:-1529.819,z:795.415,yaw:1.6777,pitch:-.366},
 {name:'Wildblumen',label:'Wiese',target:'Obstwiese mit Wildblumen',x:-74.5,z:155.23,yaw:.02,pitch:-.377},
 {name:'Waldboden',target:'Unterholz am Waldpfad',x:1416.13,z:353.25,yaw:.525,pitch:-.32},
 {name:'Passage',target:'Postzäntrum an der Bahnhofstrasse 5',x:34.3,z:-195.5,yaw:2.36,pitch:0.335},
 {name:'Postomat',target:'Postfächer und Vitrine',x:34.349,z:-183.18,yaw:-3.059,pitch:0.113},
 {name:'BEKB',target:'Eingang zur 24-Stunden-Zone',x:36.805,z:-183.45,yaw:2.405,pitch:0.064},
 {name:'Schär',target:'Geschätzte Auslage in der Passage',x:47.35,z:-188.85,yaw:-3.058,pitch:0.081},
 {name:'Klappläden',target:'Spitalstrasse 14',x:-64.70765,z:-282.90477,yaw:0.25386,pitch:0.1971},
 {name:'Storen',target:'Hohlenstrasse 3',x:-284.88696,z:-416.54214,yaw:-0.0237,pitch:0.15062},
 {name:'Rundglas',target:'Bergstrasse 1',x:721.0153,z:-201.5191,yaw:-0.4147,pitch:0.0371},
 {name:'Oberlicht',target:'Haldenstrasse 17',x:-456.8893,z:-508.7016,yaw:2.8794,pitch:-0.002},
 {name:'Podest',target:'Dornackerweg 16a',x:530.6387,z:197.772,yaw:-2.6292,pitch:0.056},
 {name:'Vordach',target:'Eriswilstrasse 9b',x:418.4307,z:-105.8871,yaw:0.0922,pitch:-0.049},
 {name:'Holztor',target:'Hubweg 4c',x:-901.071,z:-329.182,yaw:1.4324,pitch:-0.053},
 {name:'Garage',target:'Rüttistaldenstrasse 24a',x:1117.908,z:-48.57,yaw:2.1307,pitch:-0.053},
 {name:'Buchs',target:'Bernstrasse 30',x:-769.3998,z:-30.7808,yaw:-1.4847,pitch:-0.1753},
 {name:'Hortensien',target:'Dornackerweg 19a',x:507.2691,z:120.3008,yaw:1.6023,pitch:-0.2006},
 {name:'Lavendel',target:'Hübeliwaldweg 10',x:1103.941,z:-475.8669,yaw:-0.3317,pitch:-0.2138},
 {name:'Stockrosen',target:'Hübeliwaldweg 14',x:1127.0572,z:-527.9585,yaw:-1.6017,pitch:-0.1262},
 {name:'Bübü',target:'Auslage an der Bahnhofstrasse 33',x:-223.059,z:-189.526,yaw:-2.452,pitch:0.042},
 {name:'Flückiger',target:'Metzgerei in der Passage',x:52.129,z:-186.888,yaw:2.359,pitch:0.042},
 {name:'Markisen',target:'Marktgasse · frühere Ansicht',x:189.5,z:-158,yaw:-0.677,pitch:0.197},
 {name:'Rössli',target:'Metzgerei · frühere Ansicht',x:260.961,z:-135.314,yaw:0.339,pitch:0.113},
 {name:'Erker',target:'Langenthalstrasse 27',x:-822.43809,z:-349.23409,yaw:-2.6887,pitch:-0.065},
 {name:'Seitentür',target:'Langenthalstrasse 33',x:-876.61751,z:-373.76772,yaw:-1.68946,pitch:-0.106},
 {name:'Ibach',target:'Treppe an der Ibachstrasse 9a',x:1229.2437,z:-455.68383,yaw:-1.18604,pitch:-0.456},
 {name:'Blumenweg',target:'Zugang zur Nr. 4a',x:187.83901,z:200.2638,yaw:-0.07774,pitch:-0.096},
 {name:'Glasband',target:'Treppenhaus am Mühleweg 9',x:140,z:-291.56,yaw:-2.68,pitch:0.262},
 {name:'Steinweg',target:'Fussweg an der Haldenstrasse',x:-423.45021,z:-501.1868,yaw:0.17855,pitch:-0.138},
 {name:'Hangweg',target:'Trockenmauer am Weg',x:-2057.63636,z:571.56308,yaw:-2.28748,pitch:0.14},
 {name:'Bohlen',target:'Waldtreppe nordwestlich des Widisbergs',x:-1851.25254,z:-1126.75968,yaw:-1.45177,pitch:0.27},
 {name:'Woodwork',target:'Holzmuster an der Industriestrasse 8',x:1171.7572,z:63.7322,yaw:0.5718,pitch:0.129},
 {name:'Werkhof',target:'Werkhof an der Industriestrasse 9',x:1124.3039,z:201.9652,yaw:-2.48017,pitch:0.094},
 {name:'Rohre',target:'Lager an der Industriestrasse 9b',x:1168.9013,z:233.1981,yaw:0.63786,pitch:0.068},
 {name:'Bioladen',target:'Regale an der Ziegelbachstrasse 4',x:1368,z:138.2,yaw:2.83,pitch:0.064}
].map(p=>({...p,freiraum:.66}))

// Gleiche LV95-Koordinaten wie die Gelände-, Gebäude- und Vermessungsdaten.
// Die Wegpunkte sind Einstiege für den Rundgang. Sie begrenzen das Areal nicht.
export const places = [
 {name:'Bahnhof',x:-343.5,z:-214.9,yaw:-.63,pitch:.16},
 {name:'Bahnhofstrasse',x:-128,z:-186.86,yaw:1.54,pitch:.058},
 {name:'Marktgasse',x:134,z:-174.5,yaw:1.88,pitch:.13},
 {name:'Brunnenplatz',x:199.1,z:-126.2,yaw:.45,pitch:.26},
 {name:'Kirche',x:215.9,z:-151.1,yaw:-.26,pitch:.47},
 {name:'Sportplatz',x:362,z:129,yaw:-1.42,pitch:.045},
 {name:'Staldenstrasse',label:'Balkone',target:'Staldenstrasse 3',x:279.96,z:-189.1,yaw:2.864,pitch:.21},
 {name:'Eriswilstrasse',label:'Terrasse',target:'Rückseite der Luzernstrasse 14',x:375,z:-93,yaw:-.545,pitch:.018},
 {name:'Oberdorfparkplatz',label:'Oberdorf',x:212.81,z:76.5,yaw:.651,pitch:-.056},
 {name:'Turnhalle',target:'Pausenplatz Oberdorf',x:249.05,z:-13.15,yaw:2.521,pitch:-.176},
 {name:'Bach',target:'Aussicht vom Steg',x:143.10,z:-249.25,yaw:-1.05,pitch:-.309},
 {name:'Gartenpool',x:-828.38,z:-608.44,yaw:-.576,pitch:-.331},
 {name:'Perronuhr',target:'Bahnhof Huttwil',x:-341.71,z:-242.63,yaw:.61,pitch:.52},
 {name:'Silos',target:'Rüttistaldenstrasse 8g und 8h',x:909,z:331,yaw:.69,pitch:.235},
 {name:'Frilopark',target:'Friloweg 7',x:-793,z:-380,yaw:-.58,pitch:.29},
 {name:'Bahnsteg',target:'Brückenstrasse, Steg über die Bahn',x:1192.66,z:-236.6,yaw:-.293,pitch:-.06},
 {name:'Biofarm',target:'Ziegelbachstrasse 4',x:1357.87,z:110.92,yaw:2.81,pitch:.202},
 {name:'Holzlager',target:'Kammernwaldstrasse, Waldweg',x:1725,z:152,yaw:.09,pitch:-.123},
 {name:'Attika',target:'Silostrasse 9',x:-1005,z:37,yaw:-.49,pitch:.128},
 {name:'Mühlengarten',target:'Fiechtenmühle 6d',x:-1586.65,z:-30.81,yaw:-.437,pitch:-.057},
 {name:'Waldbrücke',target:'Huttwilwald, Brücke über die Bahn',x:-1690.58,z:486.4,yaw:2.60,pitch:-.052},
 {name:'OTTO’S',target:'Hofmattstrasse 37',x:-319.5,z:-145.9,yaw:-3.01,pitch:.289},
 {name:'Ribimatte',target:'Parkplatz an der Spitalstrasse',x:-178.06,z:-300.12,yaw:-1.207,pitch:.015},
 {name:'Spielplatz',target:'Ribimatte beim Rutschenturm',x:-173.6,z:-344,yaw:1.922,pitch:.086},
 {name:'Badi',target:'Schwimmbad Huttwil',x:685.78,z:-42.43,yaw:-.96,pitch:.081},
 {name:'Campus',target:'Schwarzenbach Dörfli',x:-1438.4,z:636,yaw:1.51,pitch:.02},
 {name:'Posthof',target:'Hof bei der Post',x:67,z:-138,yaw:-.34,pitch:.18},
 {name:'Sägerei',target:'Luzernstrasse 24',x:550,z:-129,yaw:2.71,pitch:.21},
 {name:'Friedhof',target:'Tor am Friedhofweg',x:561,z:70.83,yaw:.84,pitch:.059},
 {name:'FLYER',target:'Schwende 1',x:1483,z:-427,yaw:1.4,pitch:.112},
 {name:'LANDI',target:'Bernstrasse 62',x:-1188.7,z:297,yaw:-.97,pitch:.036},
 {name:'Badi-Parkplatz',label:'P Badi',target:'Parkplatz am Krummackerweg',x:725,z:-87,yaw:-1.78,pitch:.02},
 {name:'Coop',target:'Einkaufszentrum, Bahnhofstrasse 43',x:-346.24,z:-220.4,yaw:-2.454,pitch:.114},
 {name:'Rupli',target:'Garage und Tankstelle, Bahnhofstrasse 25',x:-134.74,z:-183.4,yaw:-2.88,pitch:.144},
 {name:'Post Zäntrum',label:'Zäntrum',target:'Bahnhofstrasse 5',x:49,z:-193.3,yaw:2.544,pitch:.125},
 {name:'Stöckli',target:'Marktgasse 6',x:166,z:-166.7,yaw:2.842,pitch:.215},
 {name:'Grädel-Oil',label:'Grädel',target:'Centralgarage, Bernstrasse 7a',x:-450.58,z:-140.68,yaw:2.81,pitch:.144},
 {name:'AGROLA',target:'Tankstelle bei der LANDI, Bernstrasse 62',x:-1195.8,z:283.4,yaw:-1.28,pitch:.131},
 {name:'Coop Pronto',label:'Pronto',target:'Luzernstrasse 24b',x:485,z:-142,yaw:-2.458,pitch:.097},
 {name:'Fredy’s',target:'Tankstelle, Luzernstrasse 76a',x:1385,z:-293.85,yaw:-2.65,pitch:.095},
 {name:'Migros',target:'Bernstrasse 6',x:-514,z:-113,yaw:-.476,pitch:.175},
 {name:'Siedlung',target:'Bernstrasse 37',x:-860,z:65,yaw:2.008,pitch:.166},
 {name:'Hof',target:'Bernstrasse 46',x:-953,z:151.7,yaw:-1.112,pitch:.116},
 {name:'Schwarzenbach',label:'Weiler',target:'Bernstrasse 74',x:-1344.5,z:466.9,yaw:-1.136,pitch:.124},
 {name:'Veloladen',target:'Luzernstrasse 16',x:390,z:-139,yaw:3.385,pitch:.146},
 {name:'Thai Garden',label:'Thai',target:'Luzernstrasse 29',x:612.11,z:-130.05,yaw:-.62,pitch:.19},
 {name:'Ziergiebel',target:'Luzernstrasse 44',x:789,z:-163.3,yaw:3.29,pitch:.24},
 {name:'Anytech',target:'Luzernstrasse 71',x:1124,z:-252.4,yaw:-.68,pitch:.163},
 ...ziele,
 {name:'Hausweg',trail:true,target:'Gartenweg an der Spitalstrasse 4',x:80.124,z:-220.204,yaw:.576,pitch:-.242},
 {name:'Bachrampe',trail:true,target:'Abstieg zum Steg am Mühleweg',x:128.94,z:-247.18,yaw:1.650,pitch:-.258},
 {name:'Halden',trail:true,target:'Bubenbergstrasse zur Haldenstrasse',x:-436.824,z:-531.63,yaw:.42,pitch:-.063},
 {name:'Kuppe',trail:true,target:'Wiesenpfad nördlich der Alpenstrasse',x:197.194,z:-675.156,yaw:-2.65,pitch:-.154},
 {name:'Flurweg',trail:true,target:'Hang südlich vom Flurweg',x:-250.997,z:604.442,yaw:-2.963,pitch:.102},
 {name:'Uferbank',trail:true,target:'Bachlauf bei der Industriestrasse',x:1148.323,z:274.971,yaw:-.766,pitch:-.18},
 {name:'Waldpfad',trail:true,target:'Im Wald südlich der Ziegelbachstrasse',x:1412.826,z:353.95,yaw:2.834,pitch:-.218},
 {name:'Widisberg',trail:true,target:'Hangweg am Widisberg',x:-1765.758,z:-711.967,yaw:.512,pitch:-.134},
 ...bahnziele,
 ...nahansichten
]

export function contains(r,x,z,radius=0){
 let hit=false
 for(let j=r.length-2,i=0;i<r.length;j=i,i+=2){
   const ax=r[j],az=r[j+1],bx=r[i],bz=r[i+1],dx=bx-ax,dz=bz-az
   if((az>z)!==(bz>z) && x<ax+(z-az)*dx/dz)hit=!hit
   if(radius>0){
     const t=Math.max(0,Math.min(1,((x-ax)*dx+(z-az)*dz)/(dx*dx+dz*dz||1)))
     if((ax+t*dx-x)**2+(az+t*dz-z)**2<radius*radius)return true
   }
 }
 return hit
}

export function ground(buildings,height,passable){
 const cells=new Map()
 const key=(x,z)=>Math.floor(x/12)*1024+Math.floor(z/12)
 function block(r){
   let l=Infinity,t=Infinity,u=-Infinity,v=-Infinity
   for(let i=0;i<r.length;i+=2){
     l=Math.min(l,r[i]);u=Math.max(u,r[i]);t=Math.min(t,r[i+1]);v=Math.max(v,r[i+1])
   }
   for(let x=Math.floor((l-1)/12);x<=Math.floor((u+1)/12);x++)
    for(let z=Math.floor((t-1)/12);z<=Math.floor((v+1)/12);z++){
      const id=x*1024+z
      if(!cells.has(id))cells.set(id,[])
      cells.get(id).push(r)
    }
 }
 function post(x,z,r){
   const ring=[]
   for(let i=0;i<10;i++)ring.push(x+r*Math.cos(i*Math.PI/5),z+r*Math.sin(i*Math.PI/5))
   block(ring)
 }
 for(const h of buildings)for(const r of h.rings)block(r)
 const occupied=(x,z,r=.28)=>cells.get(key(x,z))?.some(ring=>contains(ring,x,z,r))||false
 const inside=(x,z)=>x>-3198&&x<2798&&z>-2398&&z<2798
 let raeume
 const connect=check=>{raeume=check}
 const stand=p=>p.dachY??(p.unten?westSohle:raeume?.(p.x,p.z,p.air?undefined:p.ebene)??height(p.x,p.z))
 function valid(x,z,unten=false,ebene){
   if(unten===true)return westUnten(x,z)
   const innen=raeume?.(x,z,ebene)
   if(innen!==undefined)return innen!==null
   return draussen(x,z)
 }
 function draussen(x,z){
   return inside(x,z)&&!occupied(x,z)&&(!passable||passable(x,z))
 }
 function walk(p,dx,dz){
   // Teilschritte kleiner als der Spielerradius verhindern, dass dünne Kanten
   // übersprungen werden. An schrägen Wänden gleitet man entlang der Fassade.
   const n=Math.ceil(Math.hypot(dx,dz)/.14)
   if(!n)return
   dx/=n;dz/=n
   for(let i=0;i<n;i++){
     const y=stand(p)
     const pass=(x,z)=>{
       if(Math.abs(y-westSohle)<.30&&westUnten(x,z)){
         p.unten=true
         return true
       }
       const innen=raeume?.(x,z,p.ebene)
       if(innen===null||innen===undefined&&!draussen(x,z))return false
       if(Math.abs((innen??height(x,z))-y)>=.30)return false
       if(innen!==undefined||p.ebene!==undefined)p.ebene=innen
       if(p.unten)p.unten=false
       return true
     }
     if(pass(p.x+dx,p.z+dz)){p.x+=dx;p.z+=dz}
     else if(dx&&pass(p.x+dx,p.z))p.x+=dx
     else if(dz&&pass(p.x,p.z+dz))p.z+=dz
   }
 }
 const frei=(x,z)=>draussen(x,z)&&raeume?.(x,z)===undefined
 return {block,post,valid,occupied,inside,walk,stand,connect,frei}
}
