// Belastung pro Kontakt und Arcade-Anteil. Die HP-Werte kommen weiter aus
// der Waffe und ihrer Ladung. Reichweiten in Metern, Serie = maximaler Schub.
const kurz={bis:12,abfall:72}
const schnell={...kurz,serie:3.2}
const mp={bis:15,abfall:76,serie:3.8}
const revolver={bis:19,abfall:88,schwer:true}
const standard={bis:24,abfall:95}
const gewehr={...standard,serie:4.3}
const mg={bis:28,abfall:104,serie:4.9}
const dmr={bis:36,abfall:120}
const lang={bis:44,abfall:140,schwer:true,praezision:true}
const gross={...lang,schub:1.55,grosskaliber:true}
const garbe={bis:6,abfall:32,schwer:true,schrot:true}

const zeilen=[
 [mg,'steinwaechter',42,.25],[gewehr,'metalstorm',36,.21],
 [kurz,'gletscher',6,.035],[standard,'alpenblick',1,0],
 [gross,'gotthard',176,.88],[standard,'murmeltier',36,.13],
 [kurz,'chronos',37,.13],[standard,'gaemse',23,.18],[gross,'javelin',216,.96],
 [gross,'intervention',183,.89],[kurz,'tomahawk',42,.17],[standard,'billard',49,.29],
 [standard,'hornisse',126,.6],[{...mg,schwer:true,grosskaliber:true},'m2',87,.55],
 [standard,'luchs',98,.24],[{...gross,bis:25,abfall:88,schub:1.68},'nitro',204,.84],
 [revolver,'rsh12',142,.63],[revolver,'judge',81,.39],[kurz,'alien',45,.085],
 [garbe,'axe',17,.48],[kurz,'af2011',53,.15],[{...gewehr,serie:5.5},'snake',57,.22],
 [kurz,'corner',55,.13],[standard,'compound',88,.27],[kurz,'throwing blade',81,.17],[{...kurz,serie:4},'saw',35,.08],
 [revolver,'cop357',97,.41],[revolver,'lemat',91,.39],
 [{...standard,bis:29},'gyrojet',82,.31],[schnell,'calico',44,.14],
 [lang,'martini',145,.55],[{...gewehr,serie:5.1},'tkb059',53,.21],
 [gewehr,'fg42',79,.38],[gewehr,'f2000',64,.26],
 [{bis:9,abfall:47,schwer:true,serie:5.4},'ash12',107,.53],
 [garbe,'neostead',19,.55],
 [kurz,'pistol dual shield',55,.10],[kurz,'p08',56,.11],[kurz,'m1911',63,.16],
 [kurz,'vp9',68,.18],[kurz,'m92',52,.10],[kurz,'p210',60,.13],[kurz,'c96',54,.12],
 [schnell,'compact',55,.10],[schnell,'g18',46,.12],[schnell,'b93',49,.14],
 [revolver,'revolver eagle',105,.50],[revolver,'saa',103,.48],
 [revolver,'rhino',100,.44],[revolver,'sw500',128,.57],

 [mp,'mp mp5 uzi',50,.20],[mp,'p90',45,.17],[mp,'vector',49,.18],
 [mp,'mp7',44,.16],[mp,'bizon',50,.19],[mp,'fmg9',48,.18],[mp,'mp9',44,.17],
 [mp,'ppsh',48,.20],[mp,'thompson',57,.25],[mp,'mp40',54,.22],
 [mp,'mac10',51,.23],[mp,'vz61',46,.16],

 [gewehr,'carbine sg550 akm',70,.30],[gewehr,'scar',82,.36],[gewehr,'aug',67,.28],
 [gewehr,'famas',62,.26],[gewehr,'g36c',65,.27],[gewehr,'vss',79,.31],
 [gewehr,'stgw57',84,.37],[gewehr,'g11',61,.24],[gewehr,'fal',88,.39],
 [gewehr,'an94',69,.28],[gewehr,'stg44',74,.33],[gewehr,'g3',86,.38],
 [gewehr,'sg553',66,.29],[{...dmr,serie:4.3},'m14ebr',91,.39],

 [dmr,'svd',99,.43],[dmr,'g28',97,.42],[dmr,'sg550sn',91,.37],
 [dmr,'sks',87,.36],[dmr,'garand',96,.44],[{...dmr,schwer:true},'wa2000',118,.48],
 [{...standard,schwer:true},'lever',100,.50],
 [lang,'rifle fern',135,.50],[lang,'k31',132,.49],[lang,'mosin',135,.52],
 [gross,'m82 s18 m95',180,.75],

 [mg,'lmg',75,.30],[mg,'m60',83,.38],[mg,'mg42',72,.32],[mg,'pkm',80,.36],
 [mg,'mg34',77,.34],[mg,'m1919',84,.39],[mg,'lewis',80,.35],
 [mg,'chauchat',89,.41],[mg,'bren',79,.34],[mg,'dp27',82,.36],
 [mg,'m1918',85,.38],[mg,'mag58',81,.36],[mg,'rpd',76,.33],
 [{...standard,serie:6.6},'gatling',60,.75],

 [garbe,'pump double rotation repetier automatik',20,.60],
 [garbe,'spas',20,.59],[garbe,'aa12',16,.48],[garbe,'ksg',19,.57],
 [garbe,'w1887',19,.58],[garbe,'hs10',17,.51],[garbe,'benelli',19,.55],
 [garbe,'w1897',20,.61],[garbe,'striker',17,.52],[garbe,'shockwave',18,.56],
 [garbe,'six12',18,.53],[{...standard,schwer:true},'slug',125,.60],
 [standard,'bow',64,.20],[standard,'nail',34,.10],[standard,'rivet',84,.35]
]

export const profile=Object.freeze(Object.fromEntries(zeilen.flatMap(([art,ids,stress,arcade])=>
 ids.split(' ').map(id=>[id,Object.freeze({...art,stress,arcade})]))))
