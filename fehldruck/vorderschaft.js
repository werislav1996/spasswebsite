import {vorne110,vorderteile110} from './werkstatt-110.js'
import {vorne106,vorderteile106} from './werkstatt-106.js'
import {vorne101,vorderteile101} from './werkstatt-101.js'
// Feste Aufnahmen in Modellkoordinaten ab dem Hauptgriff. Die beiden
// Längsmasse folgen beim Umbau derselben Kontur wie die Stützhand.
// Anfang, Ende, halbe Breite, Unterkante, Oberkante und passende Formen.
import {vorne85,vorderteile85} from './werkstatt-85.js'
import {vorne79,vorderteile79} from './werkstatt-79.js'
import {vorne74,vorderteile74} from './werkstatt-74.js'
import {vorne70,profile70} from './werkstatt-70.js'
const sport=['steg','rippen','sport'],holz=['holz','steg','sport']
const kurz=['rippen','steg'],schwer=['loch','rippen','steg'],pumpe=['rippen','holz','sport']
export const aufnahmen={
 gl:[203,356,43,-48,-11,[]],sechser:[315,441,37,-54,-17,[]],billard:[181,284,37,-40,-5,[]],
 // Kurze Wangen vor dem Griff bzw. am schwenkenden Vierlaufblock.
 cop357:[54,106,24,-6,30,kurz],lemat:[126,213,20,-14,33,['holz','loch','steg']],
 gyrojet:[104,178,22,-9,29,['rippen','loch']],calico:[82,193,28,-20,20,sport],
 // Die beiden Vorwärtspumpen liegen im Koordinatensystem des Schlittens.
 gm94:[-73,73,38,-31,15,pumpe],neostead:[-71,71,42,-31,16,pumpe],
 martini:[199,523,29,-28,18,holz],fg42:[216,435,34,-29,24,['holz','rippen','loch']],
 tkb059:[151,352,47,-32,24,schwer],ash12:[146,331,39,-33,26,sport],
 piat:[218,408,49,-39,28,[...schwer,'holz','sport']],f2000:[159,332,43,-34,23,sport],
 // Die Winchester 1897 und die Mossberg haben einen eigenen bewegten
 // Schlitten. Hier sind sämtliche Masse relativ zu dessen Mitte.
 w1897:[-77,77,29,-25,22,['holz']],shockwave:[-77,77,29,-25,22,['rippen','holz']],
 w1887:[202,374,31,-43,14,['holz']],hs10:[111,256,30,-43,14,['rippen']],
 benelli:[208,411,34,-47,14,['rippen','sport']],six12:[120,269,36,-22,29,['rippen']],
 thompson:[193,310,29,-28,30,['holz']],garand:[210,448,30,-29,31,['holz']],
 fal:[220,418,30,-31,30,['holz','loch']],an94:[210,391,34,-31,31,['rippen']],
 stg44:[209,437,31,-27,33,['loch']],wa2000:[163,351,41,-43,21,['holz']],
 mosin:[213,463,30,-29,31,['holz']],g3:[211,410,34,-31,26,['holz','rippen']],
 sg553:[195,334,33,-29,30,sport],m1918:[216,461,30,-35,31,['holz']],
 rpd:[289,446,37,-34,29,['holz']],
 mp:[161,263,31,-34,24,kurz],mp5:[176,295,31,-37,22,kurz],
 uzi:[98,181,28,-42,12,kurz],vector:[172,265,36,-43,22,kurz],
 mp7:[126,213,31,-41,20,kurz],mp9:[114,204,29,-32,24,kurz],
 bizon:[205,371,34,-16,24,['holz','loch']],p90:[151,264,39,-43,14,kurz],
 carbine:[202,401,36,-31,29,sport],sg550:[226,441,36,-35,28,sport],
 akm:[214,364,34,-34,28,holz],scar:[222,430,41,-37,28,sport],
 aug:[145,290,36,-39,26,kurz],famas:[117,272,37,-39,18,kurz],
 g36c:[209,376,41,-37,25,sport],g11:[146,366,46,-46,26,kurz],
 stgw57:[239,494,40,-36,30,schwer],
 svd:[213,494,34,-35,28,holz],m14ebr:[188,457,46,-39,31,sport],
 g28:[205,459,41,-38,31,sport],sg550sn:[225,474,36,-36,29,sport],
 sks:[208,470,35,-34,25,holz],k31:[211,495,35,-34,26,holz],
 lever:[183,407,32,-39,16,holz],vss:[156,279,35,-36,22,['holz','steg']],
 rifle:[201,410,33,-36,24,holz],fern:[257,505,40,-45,29,sport],
 m95:[186,397,42,-44,27,schwer],
 m82:[282,565,46,-44,29,schwer],s18:[280,522,48,-43,32,schwer],
 pump:[219,409,33,-54,2,pumpe],spas:[252,451,37,-67,-9,pumpe],
 ksg:[-81,81,48,-35,21,pumpe],rotation:[220,416,43,-41,29,schwer],
 aa12:[224,437,40,-39,30,schwer],xm25:[144,310,46,-44,28,schwer],
 lmg:[248,438,43,-43,31,schwer],pkm:[268,464,45,-43,31,schwer],
 mag58:[276,480,42,-46,29,schwer],
 m60:[279,505,47,-51,27,schwer],mg42:[275,556,42,-40,30,schwer]
}
for(const [id,masse] of Object.entries(vorne70)){
 const vorher=aufnahmen[id]?.[5]??[]
 aufnahmen[id]=[...masse,[...vorher,...Object.keys(profile70)]]
}
for(const [id,m] of Object.entries(vorne74)){
 const vorher=aufnahmen[id]?.[5]??[]
 aufnahmen[id]=[...m.slice(0,5),[...vorher,...m[5]]]
}
aufnahmen.nitro=[154,404,35,-30,5,[]]
for(const [id,teile] of [...Object.entries(vorne79),...Object.entries(vorne85),...Object.entries(vorne101),...Object.entries(vorne106),...Object.entries(vorne110)]){
 const profil=aufnahmen[id]
 profil[5]=[...profil[5],...teile]
}
export const vorderteile={
 ...vorderteile110,...vorderteile106,...vorderteile101,
 ...vorderteile85,
 ...vorderteile79,
 ...vorderteile74,
 ...profile70,
 standard:['Serie','Der ursprüngliche Vorderschaft des gewählten Gehäuses.'],
 steg:['Gittersteg','Zwei offene Streben mit dreieckigen Ausschnitten.'],
 rippen:['Rippengriff','Breite Griffrippen und ein vorderer Anschlag.'],
 sport:['Sportprofil','Flache Unterseite mit zwei langen, eingelassenen Griffmulden.'],
 holz:['Holzprofil','Bauchige Holzschalen mit einer durchgehenden Fingermulde.'],
 loch:['Lochmantel','Breiter Mantel mit zwei versetzten Reihen runder Öffnungen.']
}
export const passtVorne=(id,k)=>k==='standard'||!!aufnahmen[id]?.[5].includes(k)
