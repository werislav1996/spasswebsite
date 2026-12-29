import {alle142} from './arsenal142-liste.mjs'
// Unabhängige Soll-Liste der Werkstatt-Runden.
export const acht=['double','w1887','hs10','mp40','stg44','garand','mg34','m1911']
export const kurz=['pistol','compact','revolver','eagle','taser','g18','b93','sw500','c96','p08','saa','vp9','m92','rhino','p210']
export const mp=['mp','mp5','uzi','p90','vector','mp7','bizon','fmg9','mp9','ppsh','thompson','mac10','vz61']
export const neu29a=[...kurz,...mp]
export const neu29b='carbine sg550 akm lever lmg gatling scar aug famas g36c m60 mg42 stgw57 g11 pkm rifle fern m82 bow vss s18 svd m14ebr g28 sg550sn sks k31 fal an94 wa2000 mosin g3 sg553 m1919 lewis chauchat m95 bren dp27 m1918 mag58 rpd'.split(' ')
export const neu29c='pump gl rocket flare sechser rotation quad spas aa12 xm25 ksg nail rivet flamer bar shield harpoon benelli w1897 striker shockwave six12'.split(' ')
export const neu29d='stg44 garand stgw57 sks k31 mosin fal g3 lever mp40 ppsh thompson mac10 vz61 double w1887 w1897 hs10 pump mg34 mg42 m1919 m1918 dp27 bren lewis rpd pkm chauchat m1911 p08 c96 saa p210 revolver'.split(' ')
export const neu29e='rifle fern m82 m95 vss wa2000 sg550sn s18 aug famas an94 g11 benelli spas striker shockwave sw500 vp9'.split(' ')
export const neu29f='svd m14ebr gl sechser akm sg550 mag58 m60 lmg mp5 uzi bizon ksg six12 rotation aa12'.split(' ')
export const neu29g='pistol compact eagle g18 b93 m92 rhino mp p90 vector mp7 fmg9 mp9 carbine scar g36c sg553 g28'.split(' ')
export const neu29h='bow taser gatling rocket flare quad xm25 nail rivet flamer bar shield harpoon'.split(' ')
// Ab Nr. 101 gibt es drei Schalen und zwei Kits. Die 18 zusätzlichen
// Spant-, Stufen- und Muldenformen aus 3.5 betreffen ältere Baureihen.
const dritteForm='mp mp5 mp7 vector bizon g36c carbine sg550 akm scar aa12 rotation m14ebr g28 sg550sn svd rifle m82'.split(' ')
const spaet=new Set(alle142.slice(100))
const zusaetze46={striker:2,xm25:1,fern:1,intervention:1,g28:1,billard:1,m14ebr:1,svd:1}
const zusaetze56='mp mp5 scar g36c aa12 m14ebr stgw57 vss revolver sw500 c96'.split(' ')
const zusaetze61='rifle m82 nail rivet mp7 mp9 xm25 striker double metalstorm'.split(' ')
const zusaetze70='vss lewis dp27 bren m1919 chauchat striker'.split(' ')
const zusaetze80='m1918 thompson fmg9 vz61 mac10 m95 wa2000 m92 m1911 p210'.split(' ')
const zusaetze84=['m92','m1911','p210']
const zusaetze85=['w1887','an94','mosin']
const rahmenrunden=[zusaetze56,zusaetze61,zusaetze70,zusaetze80,zusaetze84,zusaetze85]
export function anzahlRahmen(id){
 const plus=(zusaetze46[id]??0)+rahmenrunden.filter(ids=>ids.includes(id)).length
 if(spaet.has(id))return 5+plus
 if(id==='bar'||id==='shield')return 4
 if(acht.includes(id))return (id==='mp40'||id==='stg44'?8:6)+plus
 return (dritteForm.includes(id)?8:7)+plus
}
