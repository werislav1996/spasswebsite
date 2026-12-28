// Unabhängige Soll-Liste der drei Werkstatt-Runden.
export const acht=['double','w1887','hs10','mp40','stg44','garand','mg34','m1911']
export const kurz=['pistol','compact','revolver','eagle','taser','g18','b93','sw500','c96','p08','saa','vp9','m92','rhino','p210']
export const mp=['mp','mp5','uzi','p90','vector','mp7','bizon','fmg9','mp9','ppsh','thompson','mac10','vz61']
export const neu29a=[...kurz,...mp]
export const anzahlRahmen=id=>['bar','shield'].includes(id)?0:['mp40','stg44',...neu29a].includes(id)?5:3
