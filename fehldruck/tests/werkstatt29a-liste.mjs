// Unabhängige Soll-Liste der drei Werkstatt-Runden.
export const acht=['double','w1887','hs10','mp40','stg44','garand','mg34','m1911']
export const kurz=['pistol','compact','revolver','eagle','taser','g18','b93','sw500','c96','p08','saa','vp9','m92','rhino','p210']
export const mp=['mp','mp5','uzi','p90','vector','mp7','bizon','fmg9','mp9','ppsh','thompson','mac10','vz61']
export const neu29a=[...kurz,...mp]
export const neu29b='carbine sg550 akm lever lmg gatling scar aug famas g36c m60 mg42 stgw57 g11 pkm rifle fern m82 bow vss s18 svd m14ebr g28 sg550sn sks k31 fal an94 wa2000 mosin g3 sg553 m1919 lewis chauchat m95 bren dp27 m1918 mag58 rpd'.split(' ')
export const neu29c='pump gl rocket flare sechser rotation quad spas aa12 xm25 ksg nail rivet flamer bar shield harpoon benelli w1897 striker shockwave six12'.split(' ')
export const anzahlRahmen=id=>['bar','shield'].includes(id)?2:acht.includes(id)&&!['mp40','stg44'].includes(id)?3:5
