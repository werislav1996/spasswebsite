// Die Werkstatt trennt die groben Gruppen des Trageplans für die Suche auf.
// Die Reihenfolge der Inventarplätze und die Nummern im Archiv bleiben gleich.
export const waffenklassen=[
 ['pistolen','Pistolen','Pistolen','pistol compact eagle g18 b93 c96 p08 m1911 vp9 m92 p210 cop357 gyrojet calico alien af2011 chronos'],
 ['revolver','Revolver','Revolver','revolver sw500 saa rhino lemat rsh12 judge'],
 ['mp','MPs','Maschinenpistolen','mp mp5 uzi p90 vector mp7 bizon fmg9 mp9 ppsh thompson mp40 mac10 vz61'],
 ['gewehre','Gewehre','Gewehre und Karabiner','carbine sg550 akm lever scar aug famas g36c stgw57 g11 garand fal an94 stg44 g3 sg553 sks martini tkb059 fg42 ash12 f2000 snake nitro metalstorm'],
 ['dmr','DMRs','Designated Marksman Rifles','svd m14ebr g28 sg550sn'],
 ['sniper','Sniper','Scharfschützengewehre','rifle fern m82 vss s18 k31 wa2000 mosin m95 intervention gotthard'],
 ['flinten','Flinten','Schrotflinten','pump double rotation spas aa12 ksg w1887 hs10 benelli w1897 striker shockwave six12 neostead axe'],
 ['lmg','LMGs','Leichte Maschinengewehre','lmg lewis chauchat bren dp27 m1918 rpd'],
 ['mg','MGs','Weitere Maschinengewehre','gatling m60 mg42 pkm mg34 m1919 mag58 m2 steinwaechter'],
 ['werfer','Werfer','Granat- und Raketenwerfer','gl rocket sechser quad xm25 gm94 piat tvrocket sticky mortar javelin billard'],
 ['spezial','Spezial','Spezialwaffen','taser bow flare flamer harpoon corner compound throwing blade luchs tomahawk'],
 ['werkzeuge','Werkzeuge','Werkzeuge und Schild','nail rivet bar shield saw gaemse hornisse murmeltier gletscher alpenblick']
].map(([key,label,name,liste])=>({key,label,name,ids:liste.split(' ')}))
export const klasseVon=new Map(waffenklassen.flatMap(k=>k.ids.map(id=>[id,k])))
const nachKey=new Map(waffenklassen.map(k=>[k.key,k]))
export const passtKlasse=(id,key)=>!nachKey.has(key)||klasseVon.get(id)===nachKey.get(key)

// Die Auslage unterscheidet bei den Werfern drei Fächer. Die bestehende
// Oberklasse bleibt für Trefferlabor, Teile und die Suche nach «Werfer».
export const granatwerfer=['gl','sechser','xm25','gm94','billard']
const werfer=[
 {key:'granat',label:'Granatwerfer',ids:granatwerfer},
 {key:'rakete',label:'Raketenwerfer',ids:['rocket','quad','tvrocket','javelin']},
 {key:'sonstige',label:'Sonderwerfer',ids:['piat','sticky','mortar']}
]
export const werkbankKlassen=waffenklassen.flatMap(k=>k.key==='werfer'?werfer:
 [k.key==='flinten'?{...k,label:k.name}:k])
export const werkbankKlasse=new Map(werkbankKlassen.flatMap(k=>k.ids.map(id=>[id,k])))
