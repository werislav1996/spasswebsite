// Die Belegung steht fest pro Modell. Die gemeinsame Wahl 'struktur' gehört
// nur dem jeweiligen Exemplar. Sie ändert keine Treffer- oder Zeitwerte.
const reihen=[
 // Material, Anzeige, Farbton des Trägers, Fläche, Vertiefung, Lichtkante, Modelle
 ['holz','Nussbaum · Fischhaut',0x68361e,0x945434,0x452316,0xd08b52,
  'nitro axe cop357 lemat martini revolver c96 lever double k31 w1887 w1897 p08 saa m1911 p210 thompson garand wa2000 m1918'],
 ['holz','Dunkles Holz · Fischhaut',0x45281b,0x75462b,0x2e1911,0xb27844,
  'fg42 akm gl mg42 svd sks s18 ppsh stg44 mosin mg34 m1919 lewis chauchat bren dp27 rpd'],
 ['kunststoff','Feine Griffrauten',0x1c2022,0x37393a,0x161719,0x626668,
  'chronos alien gyrojet calico pistol compact g18 b93 uzi mp7 fmg9 mp9 m92 vz61 mp40'],
 ['kunststoff','Olivgrüne Griffrauten',0x31392b,0x555f45,0x22291c,0x858c6a,
  'billard f2000 sg550 aug stgw57 g3 sg553 fal'],
 ['gummi','Schwarzes Rippenprofil',0x151717,0x2e3434,0x101314,0x565f60,
  'metalstorm gotthard intervention rsh12 judge corner ash12 neostead eagle sw500 vector carbine scar g36c m82 pump spas aa12 rotation shield ksg benelli shockwave six12 rhino m95'],
 ['gummi','Graues Rippenprofil',0x252b31,0x46505b,0x1a2027,0x73808a,
  'gletscher alpenblick murmeltier hornisse sticky tkb059 gm94 mp5 p90 xm25 g11 rifle fern g28 m14ebr sg550sn hs10 an94'],
 ['textil','Olivfarbenes Gewebeband',0x292f26,0x646345,0x353c2c,0x999568,
  'steinwaechter javelin m2 snake tvrocket mortar piat mp bizon lmg m60 pkm famas vss rocket quad striker mac10 mag58'],
 ['textil','Graues Gewebeband',0x252729,0x535861,0x2a3139,0x91979c,
  'luchs compound gatling sechser bow vp9 flamer'],
 ['leder','Leder mit Sattelnaht',0x452815,0x844629,0x432414,0xe7c08a,
  'tomahawk af2011 throwing blade bar flare'],
 ['gummi','Signalgelbes Rippenprofil',0x171c20,0xd49c27,0x282925,0xffcd57,
  'gaemse saw nail rivet taser harpoon']
]
const muster=new Map()
for(const [art,name,basis,flaeche,dunkel,hell,ids] of reihen){
 const eintrag={art,name,basis,flaeche,dunkel,hell}
 for(const id of ids.split(' ')){
  if(muster.has(id))throw Error('Doppelter Griffbelag '+id)
  muster.set(id,eintrag)
 }
}
export const belag=id=>muster.get(id)
export const belagArt=id=>belag(id)?.art
