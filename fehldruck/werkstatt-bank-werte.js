import {zwilling128,laeufe128} from './mechanik128.js'
import {roundsOf} from './munition.js'
import {config} from './ausruestung.js'
import {GUNS,makeGun,loadedSpec,weaponSpec,werkstattTakt} from './weapons.js'
import {vergleichsdaten} from './werkstatt-daten.js'
import {werkbankKlassen} from './werkstatt-klassen.js'
import {grundpreis} from './werkhof-handel.js'

// Beschriftung der Grundmodelle. Die Munitionswahl und ihre Wirkung
// bleiben wie in der Werkstatt an das konkrete Exemplar gebunden.
const gruppen={
 '9 × 19 mm':'pistol compact g18 b93 p08 vp9 m92 p210 calico alien mp5 uzi fmg9 mp9 mp40',
 '.45 ACP':'m1911 af2011 mp vector thompson mac10','.50 AE':'eagle','.44 Magnum':'revolver',
 '.500 S&W':'sw500','.45 Colt':'saa judge','.357 Magnum':'rhino cop357','.42':'lemat',
 '7,63 × 25 mm':'c96','13 mm':'gyrojet','5,7 × 28 mm':'p90','4,6 × 30 mm':'mp7',
 '9 × 18 mm':'bizon','7,62 × 25 mm':'ppsh','7,65 × 17 mm':'vz61',
 '5,56 × 45 mm':'carbine sg550 aug famas g36c sg553 f2000 snake sg550sn lmg',
 '7,62 × 39 mm':'akm sks tkb059 rpd','7,62 × 51 mm':'scar fal g3 m14ebr g28 rifle gatling m60 mag58',
 '7,62 × 54 R':'svd mosin dp27 pkm','7,5 × 55 mm':'stgw57 k31','7,92 × 57 mm':'fg42 mg42 mg34',
 '.30-06':'garand m1918 m1919','.303 British':'lewis bren','.30-30':'lever','4,73 × 33 mm':'g11',
 '5,45 × 39 mm':'an94','7,92 × 33 mm':'stg44','.577/450':'martini','12,7 × 55 mm':'ash12 rsh12',
 '.700 NE':'nitro','.338 Lapua':'fern','.50 BMG':'m82 m95 m2','9 × 39 mm':'vss','20 × 138 mm':'s18',
 '.300 Win. Mag.':'wa2000','.408 CheyTac':'intervention','8 × 50 R':'chauchat',
 'Kaliber 12':'pump double rotation spas aa12 ksg w1887 hs10 benelli w1897 striker shockwave six12 neostead',
 '.410':'axe','40 mm':'gl rocket sechser billard','66 mm':'quad','25 mm':'xm25','43 mm':'gm94',
 '83 mm':'piat','127 mm':'javelin','Bolzen':'luchs bow','Pfeile':'compound','Harpunen':'harpoon',
 'Nägel':'nail rivet','Signal':'flare','Elektro':'taser','Brennstoff':'flamer','Schaum':'gletscher',
 'Klinge':'throwing blade saw tomahawk','Ohne':'bar shield alpenblick'
}
const tafel=new Map(Object.entries(gruppen).flatMap(([k,ids])=>ids.split(' ').map(id=>[id,k])))
export const kaliber=id=>tafel.get(id)??'Spezial'
const fach=new Map(werkbankKlassen.flatMap((k,i)=>k.ids.map(id=>[id,i])))
const sprachfolge=new Intl.Collator('de-CH',{numeric:true,sensitivity:'base'})
const profil=g=>({mods:{[g.id]:{config:config(g),variant:g.variant,load:g.selected,underLoad:g.under?.selected}}})
export function schaden(g){
 const a=weaponSpec(profil(g),g)
 if(['gaemse','hornisse','murmeltier','alpenblick','flare'].includes(g.id))return 0
 const zweit=zwilling128(g.id)?laeufe128(g)[1]?.load:g.id==='double'&&g.fireMode==='both'?roundsOf(g)[1]:null
 const wert=p=>(p.bodyDamage??p.damage??0)*(p.pellets??1)
 return wert(a)+(zweit?wert(loadedSpec(g.id,g.variant,zweit)):0)
}
export function bankSortieren(ids,key,modell=makeGun,preis=grundpreis){
 if(key==='klasse')return ids
 const wert=id=>key==='preis'?preis(id):key==='schaden'?schaden(modell(id)):
  key==='kaliber'?kaliber(id):key==='name'?GUNS[id].name:fach.get(id)
 const werte=new Map(ids.map(id=>[id,wert(id)]))
 return [...ids].sort((a,b)=>{
  const x=werte.get(a),y=werte.get(b)
  return (typeof x==='number'?(key==='schaden'?y-x:x-y):sprachfolge.compare(x,y))||
   sprachfolge.compare(GUNS[a].name,GUNS[b].name)
 })
}
export function bankWerte(g){
 const w=profil(g),v=vergleichsdaten(g.id,w).werte,takt=werkstattTakt(g,weaponSpec(w,g))
 const rate=v.Direktschaden&&takt>0?Math.round(60/takt)+' / min':v.Takt
 return {
  Kaliber:kaliber(g.id),Schaden:v.Direktschaden??'–',Reichweite:v.Reichweite??v.Funkradius??v.Flugradius??v.Seillänge??'–',
  Rückstoss:v.Rückstoss??'–',Feuerrate:rate??'–','Nachladen · leer':v['Nachladen · leer']??'–',
  Kapazität:v.Kapazität??v.Modulvorrat??v.Einsätze??'–'
 }
}
