// Zusätzliche, frei kombinierbare Aufnahmen. Die erste Serienwahl und
// die Schlüssel alter Spielstände bleiben unverändert.
export const schaefte56={
 none:'garand mosin mg34 m1919 lewis chauchat bren dp27 mag58 rpd nitro intervention gotthard'.split(' '),
 skeleton:'mp mp5 uzi mp7 mp9 fmg9 scar sg550 m14ebr g28 sg550sn vss fal an94 sg553 mp40 thompson vz61 spas aa12 rotation benelli striker mag58 dp27 bren'.split(' '),
 draht:'revolver sw500 ppsh an94 fal stg44 g3 vss pump spas benelli w1897 striker aa12 rotation sechser'.split(' '),
 stumpf:'svd stgw57 sg550sn sks k31 garand mosin m82 pkm m60 mg42 bren dp27 nitro gotthard steinwaechter'.split(' ')
}
// Am ausgebauten Schaft kann weder ein Etui noch eine Kappe verbleiben.
const anschluss={
 garand:['beschlag','wange','hoch'],mosin:['beschlag','etui'],chauchat:['beschlag','platte'],
 dp27:['beschlag','wange','hoch'],m1919:['beschlag','platte'],nitro:['zubehoer','halter'],
 intervention:['zubehoer','cheek']
}
export function brauchtSchaft56(id,key,wert){
 const a=anschluss[id]
 return a?.[0]===key&&a.includes(wert,1)
}
export const magazine56={
 drum:{wa2000:15,m95:12,gyrojet:20},
 twin:{fmg9:60,mac10:72,vz61:56,m92:52,vss:48,sg550sn:50,rifle:20,fern:16,m82:20,intervention:20},
 clear:Object.fromEntries('pistol compact eagle g18 b93 p08 p210 m1911 m92 mp7 mp9 fmg9 stgw57 bren s18'.split(' ').map(id=>[id,null]))
}
export const heck56={stgw57:150,vss:138}
export const rahmen56={
 mp:['ultrakurz','Kompaktgehäuse · UMP','Kurzes Vorderstück mit freier Laufrippe und zurückgesetztem Handstopp.'],
 mp5:['ultrakurz','Kompaktgehäuse · K','Kurzer Spannrohrträger mit einem schmalen Bügel unter der Laufmutter.'],
 scar:['ultrakurz','Kompaktgehäuse · CQC','Abgesetzter Block mit kurzer Schiene und zurückgesetztem Vorderschaft.'],
 g36c:['ultrakurz','Kompaktgehäuse · K','Verkürzte Front mit offener Tragebrücke und zwei unteren Stegen.'],
 aa12:['ultrakurz','Kompaktgehäuse · A','Breiter Laufbund über dem freien Schacht für Kasten oder Trommel.'],
 m14ebr:['ultrakurz','Kompaktgehäuse · EBR','Zurückgesetzter Lauf mit kurzer Bettung zwischen zwei Seitenholmen.'],
 stgw57:['heck56','Bullpup · Rippenheck','Hinterer Schacht und hohe Schulterbrücke mit geripptem Laufmantel.'],
 vss:['heck56','Bullpup · Holzbrücke','Tiefer Heckschacht unter der offenen Holzbrücke. Der integrierte Dämpfer bleibt frei.'],
 revolver:['karabinerrahmen','Trommelkarabiner','Zwei Stege lassen die Trommel frei. Der kurze Vordergriff sitzt unter dem Lauf.'],
 sw500:['karabinerrahmen','Schwerer Trommelkarabiner','Verstärkte Laufwiege mit langem Vordergriff und freier Ausschwenkbahn.'],
 c96:['karabinerrahmen','Kastenkarabiner','Ein offener Laufkäfig mit Vordergriff vor dem fest eingebauten Magazinkasten.']
}
export const ids56=[...new Set([...Object.values(schaefte56).flat(),
 ...Object.values(magazine56).flatMap(Object.keys),...Object.keys(rahmen56)])]
