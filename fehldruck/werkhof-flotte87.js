// Leistungswerte und Beladung der Werkhof-Flotte. Ein Vorrat je
// Aufhängung, die drei Windenaufträge teilen sich einen Verschluss.
const kanone=(name,kraft,radius,takt,mag,laden,id='gatling')=>({
 name,kraft,radius,takt,mag,laden,id,speed:860,waffe:id==='gl'?'spreng':'minigun',auto:true
})
const rakete=(name,kraft,radius,takt,mag,laden,speed,gelenkt=false)=>({
 name,kraft,radius,takt,mag,laden,id:'rocket',speed,waffe:radius>=14?'schwer':'spreng',gelenkt
})
export const windradius87={bergung:22,fracht:20}
const winde=(name,dienst)=>({name,dienst,mag:1,laden:6})
export const flotte87={
 apache:{name:'AH-64 Apache',ruf:'AH-64',ausbau:1000,tempo:32,hoehe:66,fov:54,funk:'hofApache87',ton:'hofMotorApache87',farbe:'#acff8f',
  modi:[kanone('M230 · 30 mm',142,4.1,.1,30,2.4,'gl'),rakete('Hydra 70',440,10,.29,8,4,165),rakete('Hellfire',765,13,.76,4,5,162,true)]},
 a10:{name:'A-10 Thunderbolt II',ruf:'A-10',ausbau:1250,tempo:54,hoehe:76,fov:60,funk:'hofThunder87',ton:'hofMotorThunder87',farbe:'#f9ea9a',
  modi:[kanone('GAU-8 · 30 mm',204,4.8,.036,65,3.2,'gl'),rakete('Maverick',970,18,1,2,5,211),{...rakete('Mk 82',1180,22,.88,3,7,82),bombe88:true}]},
 reaper:{name:'MQ-9 Reaper',ruf:'MQ-9',ausbau:950,tempo:21,hoehe:126,fov:42,funk:'hofReaper87',ton:'hofMotorReaper87',farbe:'#b4efff',
  modi:[rakete('Hellfire',610,11,.48,4,4,102,true),{...rakete('GBU-12',1150,21,1.2,2,6,75),bombe88:true}]},
 blackhawk:{name:'UH-60 Black Hawk',ruf:'UH-60',ausbau:800,tempo:27,hoehe:51,fov:57,funk:'hofHawk87',ton:'hofMotorHawk87',farbe:'#ffcb73',
  modi:[winde('Trupp','trupp'),winde('Bergung','bergung'),winde('Fracht','fracht'),kanone('M134 · Türgeschütz',93,2.4,.038,100,2.5)]},
 littlebird:{name:'AH-6 Little Bird',ruf:'AH-6',ausbau:700,tempo:48,hoehe:41,fov:66,funk:'hofBird87',ton:'hofMotorBird87',farbe:'#7cffde',
  modi:[kanone('M134 · 7,62 mm',73,1.9,.028,100,1.7),rakete('Hydra 70',355,8,.21,7,3.5,181),{...winde('Schnellabsetzen','trupp'),laden:3.8}]}
}
export const modus87=a=>flotte87[a.art].modi[a.wahl]
export const folge87=a=>(a.wahl+1)%flotte87[a.art].modi.length

export const hofLadung={
 minigun:{kraft:96,radius:3.6,takt:.03},
 spreng:{kraft:225,radius:10.5},
 schwer:{kraft:1050,radius:25},
 predator:{kraft:900,radius:19}
}
