// Spielwerte pro physischer Patrone. Wucht, Geometrie und Nachschub sind
// unabhängig, damit kleine Explosionen auch bei Dauerfeuer lokal bleiben.
const klasse={}
function gruppe(ids,fläche,radius,impuls,laut,ball,brand,takte,vorrat,nachschub){
 const profil={fläche,radius,impuls,laut,ball,brand,takte,vorrat,nachschub}
 for(const id of ids.split(' '))klasse[id]=profil
}
gruppe('metalstorm',13,1.02,.2,13,.29,1,5,[32,27],[12,9])
gruppe('murmeltier',78,2.7,.55,24,.86,0,0,[0,2],[0,1])
gruppe('chronos tomahawk',6,.78,.19,9,.22,2,5,[12,9],[5,3])
gruppe('intervention',58,1.95,.68,26,.75,4,6,[7,4],[3,2])
gruppe('m2',25,1.19,.38,17,.34,2,5,[65,40],[24,12])
gruppe('billard',82,2.78,.54,22,.84,2,4,[5,4],[2,1])
gruppe('luchs',39,1.79,.46,23,.57,2,5,[9,6],[3,2])
gruppe('nitro',64,2.02,.74,30,.81,4,6,[8,6],[2,2])
gruppe('rsh12',26,1.23,.35,16,.37,2,5,[12,8],[4,3])
gruppe('judge',19,1.09,.31,14,.32,2,4,[10,6],[4,2])
gruppe('alien',5,.63,.10,6,.16,1,3,[24,16],[8,5])
gruppe('axe',26,1.35,.39,19,.46,3,4,[12,8],[4,3])
gruppe('af2011',4,.55,.08,5,.14,1,3,[32,20],[10,6])
gruppe('snake',13,1.02,.21,13,.29,1,5,[60,40],[20,12])
gruppe('c96 pistol compact dual shield g18 b93',5,.65,.10,6,.16,1,3,[24,16],[8,5])
gruppe('mp9 fmg9 mp mp5 uzi p90 vector mp7 bizon',7,.80,.14,9,.21,1,4,[48,36],[16,12])
gruppe('sw500 revolver eagle lemat gyrojet',19,1.15,.29,15,.33,2,5,[12,8],[4,3])
gruppe('fg42 stgw57 g11 m14ebr carbine sg550 akm scar aug famas g36c',22,1.35,.34,18,.40,2,5,[36,24],[12,8])
gruppe('lever',22,1.35,.34,18,.40,2,5,[16,12],[5,4])
gruppe('neostead ksg pump double rotation spas aa12 shockwave',32,1.55,.46,20,.52,3,4,[12,8],[4,3])
gruppe('repetier automatik',21,.42,.32,17,.15,2,3,[2,2],[1,1])
gruppe('pkm lmg m60 mg42 mg34 m1919 mag58',16,1.12,.28,15,.31,2,5,[60,42],[20,14])
gruppe('gatling',7,.80,.14,9,.21,1,4,[120,80],[40,26])
gruppe('martini svd g28 sks k31 sg550sn rifle fern vss',52,1.85,.61,24,.66,3,6,[10,6],[3,2])
gruppe('s18',83,2.12,.8,31,.9,5,6,[3,2],[1,1])
gruppe('m82 m95',68,2.05,.76,29,.85,4,6,[8,5],[2,2])
export const pulver=id=>klasse[id]
export function mengeFür(id,k,art){
 const index=k==='explosive'?1:k==='fire'||k==='dragon'?0:-1
 return klasse[id]?.[art]?.[index]
}
export function sprengprofil(a){
 if(a.load==='explosive'){
  if(a.id==='bow'||a.id==='compound')return {fläche:61,radius:2.5,impuls:.55,laut:29,ball:.75}
  if(a.legacy4)return {fläche:73,radius:2.13,impuls:.76,laut:29,ball:.85}
  if(!a.altkorn&&['axe','judge','neostead','ksg','pump','double','rotation','spas','aa12','repetier','automatik'].includes(a.id))return {...klasse[a.id],radius:.42,ball:.15}
  return klasse[a.id]
 }
 if(a.id==='javelin')return {fläche:a.damage,radius:a.load==='armor'?3.1:5.1,impuls:1.14,laut:45,ball:1.86}
 if(a.id==='hornisse')return {fläche:a.damage,radius:3.75,impuls:.72,laut:31,ball:1.13}
 if(a.id==='sticky')return {fläche:a.damage,radius:3,impuls:.52,laut:32,ball:.83}
 if(a.id==='tvrocket')return {fläche:a.damage,radius:a.load==='armor'?2.8:5.2,impuls:1.1,laut:41,ball:1.67}
 if(a.id==='gm94')return {fläche:a.damage,radius:3.3,impuls:.59,laut:31,ball:1.03}
 if(a.id==='piat')return a.load==='armor'?
  {fläche:195,radius:2.3,impuls:.63,laut:33,ball:.93}:
  {fläche:a.damage,radius:4.2,impuls:1.14,laut:39,ball:1.72}
 if(a.id==='werfer')return {fläche:a.damage,radius:3.75,impuls:.69,laut:34,ball:1.11}
 if(a.load==='armor'&&['quad','rocket'].includes(a.id))return {
  fläche:a.id==='quad'?65:138,radius:a.id==='quad'?1.42:2.55,impuls:.48,laut:32,ball:.74}
 if(a.id==='quad')return {fläche:88,radius:3.2,impuls:.72,laut:32,ball:1.15}
 if(a.id==='rocket')return {fläche:190,radius:5.8,impuls:1,laut:38,ball:1.9}
 return {fläche:a.damage,radius:4.7,impuls:.84,laut:38,ball:1.32}
}
