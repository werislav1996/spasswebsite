// Die Werkbank, die Waffendaten und beide Hörmodelle verwenden dieselben
// Profile. report skaliert ausschliesslich den bereits gedämpften Knall.
export const sdProfile={
 sdShort:{name:'SD Kurz',ads:.94,range:.88,kick:1,report:1.10,pitch:1.05,filter:4350,anteil:.22},
 sd:{name:'SD Universal',ads:1.03,range:.96,kick:1,report:.90,pitch:.95,filter:2650,anteil:.49},
 sdLong:{name:'SD Lang',ads:1.10,range:1.05,kick:1,report:1,pitch:.98,filter:3180,anteil:.92},
 sdHeavy:{name:'SD Schwer',ads:1.14,range:.96,kick:.92,report:1,pitch:.89,filter:2950,anteil:.57}
}
export const sdLauf=k=>Object.hasOwn(sdProfile,k)
export const sdHinweis='SD-Lauf aktiv · zum Wechseln anderen Lauf wählen'
export const schallFaktor=a=>sdProfile[a.barrel]?.report??1
const wert=n=>Math.round(100*(n-1))
const delta=n=>(wert(n)>0?'+':'')+wert(n)+' %'
export const sdText=Object.fromEntries(Object.entries(sdProfile).map(([k,p])=>[k,[p.name,
 'Anlegezeit '+delta(p.ads)+' · Reichweite '+delta(p.range)+' · Rückstoss '+delta(p.kick)+
 ' zur Serie. Hörweite '+delta(p.report)+' zum aufgesetzten Dämpfer. Belegt die Mündung.']]))
const auswahl={K:'sdShort',U:'sd',L:'sdLong',H:'sdHeavy'}
// Je Modell bleibt eine einzige Laufwahl gespeichert, auch im Paar.
export const sdModelle=Object.fromEntries(Object.entries({
 mp5:'KUL',mp:'KUH',uzi:'KU',vector:'KUH',carbine:'KULH',sg550:'ULH',sg553:'KUL',akm:'KUH',
 p90:'KU',mp7:'KU',bizon:'KU',fmg9:'K',mp9:'KU',ppsh:'UH',thompson:'ULH',mp40:'KU',mac10:'KU',vz61:'KU',
 scar:'KULH',aug:'KUL',famas:'KU',g36c:'KUL',g11:'U',an94:'UH',ash12:'KUH',f2000:'KUL',
 lever:'UL',stgw57:'ULH',sks:'UL',garand:'UL',fal:'ULH',stg44:'KUH',g3:'ULH',martini:'L',fg42:'ULH',
 svd:'UL',m14ebr:'ULH',g28:'KUL',sg550sn:'UL',rifle:'KUL',fern:'UL',m82:'H',k31:'UL',wa2000:'UL',mosin:'UL',
 pistol:'KU',compact:'KU',eagle:'UH',g18:'KUH',b93:'KU',c96:'UL',p08:'KU',m1911:'KU',m92:'KU',p210:'UL',calico:'KU',
 pump:'KU',double:'U',rotation:'UH',spas:'KU',aa12:'KUH',ksg:'K',w1887:'UL',hs10:'K',benelli:'KUL',w1897:'UL',striker:'U',shockwave:'K',six12:'U',neostead:'KU',
 lmg:'UH',m1918:'UH',rpd:'H',m60:'H',mg42:'H',pkm:'H',mg34:'H',mag58:'H'
}).map(([id,arten])=>[id,Array.from(arten,k=>auswahl[k])]))
