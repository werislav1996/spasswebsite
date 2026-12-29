import {seite} from './serienprofil.mjs'

for(const id of ['k31','sks','rifle','pump','gl','double','lever','nitro','garand','mosin','w1897','ppsh','dp27','m1918']){
 const profil=seite(id)
 // Der schmale Hals öffnet sich zur Schaftbacke. Kante und Ferse
 // sind geschlossen und das untere Profil bleibt durchgehend.
 for(let z=40;z<=250;z+=5)profil(z,-36)
 profil(77,-4,false)
 profil(211,-29)
 profil(242,-73)
}
for(const id of ['mp40','vz61']){
 const profil=seite(id)
 profil(100,-53,false)
 profil(100,id==='mp40'?-8:3)
 seite(id,{geklappt:true})
}
seite('stg44')(147,-55,false)
seite('thompson')(234,-88)
seite('gl')(-306,-36)

// Kunststoffrahmen und Klappschäfte. Die Wange der SCAR muss über dem
// Schaft liegen, der Rahmen der UMP muss wirklich offen sein.
const ump=seite('mp')
ump(220,0)
ump(220,-33,false)
ump(220,-58)
ump(353,-72)
const scar=seite('scar')
scar(151,33)
scar(259,-46)
seite('g36c')(180,-31,false)
seite('carbine')(124,-56,false)
seite('snake')(218,-30,false)
for(const id of ['mp9','fmg9','scar','vector','g36c'])seite(id,{geklappt:true})

// Das vordere Ende und der Metallkolben folgen dem neuen Profil.
// Der eingezogene Mittelteil und der offene Klappschaft bleiben frei.
const s18=seite('s18')
s18(-1912,56)
s18(-1500,17)
s18(-1500,52,false)
s18(-560,-27)
const m2=seite('m2')
m2(-1540,21)
m2(-804,56,false)
m2(-573,52)
seite('m1919')(201,-39)
const rohr=seite('rocket')
rohr(-458,70,false)
rohr(-223,70)
rohr(404,109)
const gl06=seite('billard')
gl06(204,-27,false)
gl06(204,-44)

// Hahn, abgesetzter Kartuschenkopf und der eingeklappte Seriengriff.
seite('compact')(44,10)
seite('pistol')(52,11)
seite('taser')(-152,43)
seite('b93')(-152,-43)
seite('b93',{support:'fold'})(-183,-43,false)
seite('gaemse')(-364,72)
seite('mortar')(266,56)
seite('tvrocket')(189,45)
seite('sticky')(244,-47)
