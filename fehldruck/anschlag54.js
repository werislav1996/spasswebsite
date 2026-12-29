// Körperantwort relativ zur Waffengattung. Werte in Prozent für Ausschlag,
// Dauer und Klanghöhe. Die vier Hilfsgeräte haben keinen eigenen Stoss.
// Die bestehenden Werte für Schaden und Flugbahn bleiben massgebend.
export const abstimmung54={
 pistol:[100,100,100],compact:[86,81,109],eagle:[195,136,81],g18:[76,64,116],b93:[79,71,111],
 c96:[103,89,106],p08:[98,94,104],m1911:[137,114,91],vp9:[108,109,95],m92:[102,95,103],
 p210:[104,102,99],cop357:[148,115,87],gyrojet:[132,128,92],calico:[82,69,113],
 alien:[81,78,108],af2011:[169,119,86],chronos:[91,86,105],
 revolver:[109,106,96],sw500:[129,127,83],saa:[102,113,92],rhino:[97,89,107],
 lemat:[96,109,101],rsh12:[133,125,82],judge:[94,103,94],
 mp:[96,91,103],mp5:[94,88,106],uzi:[108,97,97],p90:[79,76,113],vector:[73,62,116],
 mp7:[78,73,115],bizon:[91,93,102],fmg9:[88,77,111],mp9:[86,74,112],ppsh:[92,79,109],
 thompson:[126,108,91],mp40:[115,114,94],mac10:[89,63,108],vz61:[83,86,110],
 carbine:[95,90,104],sg550:[100,96,100],akm:[117,104,92],lever:[131,120,89],
 scar:[122,106,93],aug:[92,86,105],famas:[87,71,109],g36c:[91,84,107],stgw57:[134,121,88],
 g11:[72,56,117],garand:[138,128,86],fal:[129,114,90],an94:[82,61,111],stg44:[111,108,95],
 g3:[132,116,89],sg553:[99,89,104],sks:[114,111,94],martini:[152,137,81],tkb059:[108,73,101],
 fg42:[121,96,91],ash12:[141,119,85],f2000:[94,82,106],snake:[113,78,98],nitro:[142,140,78],
 metalstorm:[70,51,119],svd:[110,106,98],m14ebr:[102,94,101],g28:[99,91,103],sg550sn:[88,86,106],
 rifle:[102,108,98],fern:[106,119,96],m82:[133,132,83],vss:[77,76,109],s18:[145,139,77],
 k31:[112,116,94],wa2000:[107,102,97],mosin:[116,124,92],m95:[131,137,82],
 intervention:[126,123,87],gotthard:[136,99,96],
 pump:[103,108,98],double:[131,118,88],rotation:[114,105,93],spas:[102,93,99],aa12:[82,69,106],
 ksg:[97,92,102],w1887:[108,96,94],hs10:[94,87,103],benelli:[96,83,101],w1897:[106,115,97],
 striker:[93,79,104],shockwave:[118,86,96],six12:[95,89,103],neostead:[101,97,100],axe:[90,95,106],
 lmg:[94,92,105],lewis:[113,110,91],chauchat:[122,127,88],bren:[108,106,95],dp27:[111,113,93],
 m1918:[117,109,92],rpd:[101,97,99],gatling:[74,54,111],m60:[119,107,92],mg42:[93,63,108],
 pkm:[108,89,98],mg34:[102,77,103],m1919:[116,114,93],mag58:[112,94,96],m2:[123,118,86],
 steinwaechter:[109,91,99],
 gl:[106,104,96],rocket:[121,122,89],sechser:[99,95,101],quad:[112,93,98],xm25:[83,81,112],
 gm94:[104,112,97],piat:[120,118,91],tvrocket:[119,123,87],sticky:[110,101,94],
 mortar:[129,133,84],javelin:[133,138,81],billard:[80,78,111],
 taser:[0,100,100],bow:[89,118,96],flare:[72,98,113],flamer:[114,132,87],harpoon:[148,131,81],
 corner:[93,94,104],compound:[111,108,92],throwing:[78,91,110],blade:[88,88,107],luchs:[101,102,99],
 tomahawk:[140,123,85],nail:[77,76,117],rivet:[121,109,93],bar:[142,127,86],shield:[131,134,87],
 saw:[74,66,116],gaemse:[0,100,100],hornisse:[101,103,97],murmeltier:[89,79,108],
 gletscher:[0,100,100],alpenblick:[0,100,100],
 flamme:[94,106,102],werfer:[93,96,103],repetier:[99,101,102],automatik:[89,75,107]
}
const ladungen={
 bird:[.59,.78,1.16],buck:[1.04,1.04,.97],slug:[1.15,1.17,.88],subsonic:[.86,.94,.96],
 match:[.98,.96,1.03],tracer:[1,.98,1.05],hard:[1.07,.93,1.06],armor:[1.14,.96,1.03],
 explosive:[1.17,1.14,.87],fire:[.86,1.12,.94],dragon:[1.05,1.23,.91],
 heavy:[1.23,1.2,.9],impulse:[1.24,.93,.98]
}
const cache=new Map()
export function abstimmen54(id,ladung,profil){
 const t=abstimmung54[id]
 if(!profil.hub||!Array.isArray(t))return profil
 let werte=cache.get(profil)
 if(!werte)cache.set(profil,werte=new Map())
 const art=Object.hasOwn(ladungen,ladung)?ladung:'normal',key=id+'/'+art
 if(werte.has(key))return werte.get(key)
 const [druck,dauer,ton]=ladungen[art]||[1,1,1]
 const zeit=t[1]*dauer*.01
 const p=Object.freeze({
  hub:Math.min(.115,profil.hub*t[0]*druck*.01),spitze:profil.spitze*Math.sqrt(zeit),
  dauer:Math.min(.7,profil.dauer*zeit),ton:profil.ton*t[2]*ton*.01,
  pegel:Math.min(1.38,profil.pegel*Math.sqrt(t[0]*druck*.01))
 })
 werte.set(key,p)
 return p
}
