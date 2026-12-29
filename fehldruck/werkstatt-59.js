// Bisher deckungsgleiche Gehäusepaare, nach ihren Aufnahmen gruppiert.
export const paare59=[
 ['kurzrahmen','modern29','revolver rhino'],
 ['bullpup','frei29','mp'],
 ['langrahmen','modern29','uzi'],
 ['langrahmen','frei29','uzi'],
 ['modern29','frei29','uzi'],
 ['kurzrahmen','modern29b','carbine sg550 akm lever lmg scar aug famas g36c m60 stgw57 pkm rifle fern m82 vss s18 svd m14ebr g28 sg550sn sks k31 fal an94 wa2000 mosin g3 sg553 m1919 mag58 rpd'],
 ['kurzrahmen','frei29b','akm'],
 ['modern29b','frei29b','akm'],
 ['langrahmen','frei29b','lmg aug g36c m60 m82 s18 m14ebr g28 an94 sg553 m1919 lewis chauchat bren mag58 rpd'],
 ['skelettbau','frei29b','stgw57 rifle vss sg550sn sks k31 wa2000 mosin m95'],
 ['oberkanal','modern29b','g11'],
 ['sportchassis','frei29b','fern'],
 ['sehnenrahmen','modern29b','bow'],
 ['kurzrahmen','modern29c','pump rocket quad xm25 ksg nail harpoon benelli w1897 shockwave'],
 ['kurzrahmen','frei29c','spas'],
 ['none','frei32','w1887'],
 ['kurzrahmen','freilauf46','striker'],
 ['langrahmen','panzer46','striker'],
 ['bullpup','frei29b','fal g3'],
 ['none','klassik112','cop357 neostead murmeltier'],
 ['none','modern112','martini corner compound tvrocket sticky throwing blade saw mortar'],
].flatMap(([basis,umbau,ids])=>ids.split(' ').map(id=>[id,basis,umbau]))
export const ids59=[...new Set(paare59.map(([id])=>id))]
export const kits59=['compact','m82','scar']
