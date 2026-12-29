// Die Handmodelle verwenden Millimeter und schauen entlang -Z. Die
// Werkstatt und die Spielkamera übernehmen dieselbe Auswurfpose.
const T=globalThis.THREE
const form=(laenge,durchmesser,typ='messing')=>({laenge,durchmesser,typ})
const klein=form(23,11),kurz=form(32,13),lang=form(52,14,'schulter'),gross=form(72,19,'schulter')
const schrot=form(58,23,'rot'),wurf=form(67,46,'wurf')
const sorten={
 chronos:klein,tomahawk:kurz,intervention:form(76,19),m2:form(99,22),billard:form(46,40,'rot'),
 nitro:form(79,23),rsh12:form(55,17),judge:form(38,14),alien:klein,axe:form(54,16,'rot'),af2011:kurz,snake:lang,
 cop357:form(32,12),lemat:form(31,12),martini:form(58,17,'schulter'),tkb059:lang,fg42:lang,
 ash12:form(55,17,'schulter'),calico:klein,f2000:form(45,11,'schulter'),gm94:wurf,neostead:schrot,
 w1887:schrot,hs10:schrot,benelli:schrot,w1897:schrot,striker:schrot,shockwave:schrot,six12:schrot,
 p08:klein,saa:form(36,13),m1911:kurz,vp9:klein,m92:klein,rhino:form(33,12),p210:klein,
 ppsh:klein,thompson:kurz,mp40:klein,mac10:kurz,vz61:klein,m95:gross,
 pistol:klein,compact:klein,shield:klein,g18:klein,b93:klein,mp9:klein,fmg9:klein,c96:klein,mp5:klein,
 uzi:klein,mp:kurz,p90:kurz,vector:klein,mp7:kurz,bizon:klein,eagle:kurz,lever:kurz,revolver:form(37,14),
 sw500:form(49,16),m82:gross,fern:gross,s18:form(116,32,'schulter'),
 pump:schrot,ksg:schrot,spas:schrot,rotation:schrot,aa12:schrot,double:schrot,
 automatik:schrot,repetier:schrot,werfer:wurf,gl:form(58,52,'wurf'),sechser:wurf,
 flare:form(54,33,'rot'),xm25:form(64,31,'wurf')
}
export const huelse=id=>sorten[id]||lang
// Auswurffenster an den jeweiligen Gehäusen, nicht am austauschbaren Lauf.
// Angegeben sind seitlicher Abstand, Höhe und Längsposition.
export const fenster={
 chronos:[21,14,-52],tomahawk:[19,12,-48],intervention:[31,16,-69],m2:[57,21,-152],
 alien:[19,11,-50],axe:[28,14,-52],af2011:[23,13,-56],snake:[39,12,-107],
 fg42:[34,14,-134],tkb059:[46,10,99],ash12:[37,15,108],calico:[0,-34,-76],
 f2000:[42,13,-307],gm94:[0,-37,-93],neostead:[0,-38,90],
 w1887:[0,36,-99],hs10:[41,14,96],benelli:[32,13,-99],w1897:[30,13,-97],shockwave:[31,12,-94],
 p08:[0,26,-57],m1911:[19,14,-64],vp9:[19,13,-40],m92:[0,26,-81],p210:[19,14,-54],
 ppsh:[0,36,-99],thompson:[29,12,-118],mp40:[28,16,-115],mac10:[26,11,-27],vz61:[0,34,-84],
 garand:[0,34,-111],fal:[33,15,-106],an94:[35,12,-117],stg44:[32,16,-107],wa2000:[39,11,109],
 mosin:[27,16,-99],g3:[33,13,-115],sg553:[32,14,-113],mg34:[0,-34,-99],m1919:[0,-34,-123],
 lewis:[41,14,-129],chauchat:[36,14,-107],m95:[45,19,131],bren:[0,-34,-127],dp27:[0,-34,-124],
 m1918:[36,11,-133],mag58:[0,-37,-127],rpd:[38,14,-117],
 pistol:[23,12,-62],compact:[22,11,-54],g18:[22,11,-56],b93:[23,12,-64],shield:[23,12,-60],
 mp:[32,13,-96],mp5:[30,13,-93],uzi:[30,14,-32],carbine:[35,12,-101],sg550:[32,13,-106],
 akm:[32,13,-108],mp7:[30,16,-50],p90:[0,-33,99],vector:[33,10,-90],bizon:[31,14,-95],
 scar:[35,15,-106],aug:[35,16,129],famas:[35,15,131],g36c:[34,13,-97],vss:[31,14,-111],
 m60:[44,17,-149],mg42:[45,14,-142],eagle:[27,13,-73],rifle:[32,12,-103],fern:[36,13,-124],
 m82:[45,18,-176],pump:[35,12,-96],rotation:[41,14,-102],lever:[31,13,-90],lmg:[46,13,-139],
 spas:[37,13,-98],aa12:[38,15,-119],gatling:[81,45,-162],
 xm25:[47,9,112],s18:[48,23,-150],g28:[37,14,-113],svd:[37,13,-118],m14ebr:[37,14,-111],
 sg550sn:[37,13,-107],stgw57:[40,15,-158],fmg9:[32,12,-36],mp9:[32,14,-32],
 k31:[28,19,-105],sks:[30,17,-110],c96:[0,31,-67],ksg:[0,-38,69],pkm:[-47,10,-141]
}
export function auswurfpose(a,e){
 const {id}=e,i=e.chamber??e.index??0,seite=a.side
 const p=new T.Vector3(),v=new T.Vector3(),lage=new T.Quaternion()
 let teil=a.body
 const rohr=a.module?.[id]
 if(rohr){
  teil=rohr.g
  p.set(-32,rohr.axis,-46)
 }else if(a.neu?.kammern){
  teil=a.neu.kammern[i%a.neu.kammern.length]
  p.z=-huelse(id).laenge/2
 }else if(id==='sw500'){
  teil=a.neu.plaetze[i].h
  // Nach dem Leeren ist das fest montierte Modell schon ausgeblendet.
  p.z=a.neu.stift.position.z
 }else if(id==='sechser'){
  teil=a.slots[i].p;p.z=121-huelse(id).laenge/2
 }else if(id==='revolver'){
  teil=a.chambers[i];p.z=-huelse(id).laenge/2
 }else if(id==='double'){
  teil=a.shells[i].shell;p.z=-huelse(id).laenge/2
 }else if(id==='flare')teil=a.signalRound
 else if(id==='gl')teil=a.spent
 else{
  if(!a.fenster)return null
  // Auch die Rücklaufgruppe der M82 und S18 bewegt sich beim Schuss.
  teil=a.fenster.parent
  p.copy(a.fenster.position)
  if((id==='snake'||id==='af2011')&&e.lauf!=null)p.x=Math.abs(p.x)*(e.lauf===0?-1:1)
 }
 // Beim Ausstossen aus der Trommel behält jede Hülse ihre Kammer.
 // Die leichte Streuung muss beim Rückwärtsspulen reproduzierbar sein.
 const gruppe=e.index!=null
 const n=Math.sin((e.time??0)*91.7+(i+1)*27.1+id.length)
 if(id==='f2000')v.set(.43*seite,.23+n*.34,-3.27+.36*n)
 else if(gruppe){
  const winkel=(i+.5)*2*Math.PI/(a.neu?.kammern?.length??(id==='sw500'?5:6))
  v.set(.48*Math.sin(winkel)-.22*seite,.55*Math.cos(winkel)+.22,1.56+.32*n)
 }else if(!p.x&&p.y<0)v.set(.13*seite,-2.26,.35+n*.17)
 else if(!p.x&&p.y>0)v.set(.62*seite,2.66,.32)
 else v.set(Math.sign(p.x)*(2.28+.48*n),1.67+n*.33,.61+n*.25)
 teil.localToWorld(p)
 teil.getWorldQuaternion(lage)
 v.applyQuaternion(lage)
 return {p,v,lage,drall:(n*7+23)*(seite<0?-1:1)}
}

// Körper, eingezogener Hals, Wandung, dunkler Innenraum, Rand und
// Zündhütchen in einer Geometrie. Die Y-Achse zeigt zur offenen Seite.
function mantel(typ){
 const schulter=typ==='schulter',h=schulter?.325:.445,r=schulter?.33:.49
 const messing=0xd69640,licht=0xffdf83,stahl=0xb5c0c0,dunkel=0x392415
 const farbe=typ==='rot'?0xc43421:typ==='wurf'?0x798775:messing
 const rand=typ==='wurf'?stahl:licht
 const profil=[
  [0,-.5,0x361d13],[.075,-.5,stahl],[.18,-.5,stahl],[.21,-.49,dunkel],[.48,-.49,messing],
  [.5,-.47,rand],[.5,-.408,rand],[.435,-.4,dunkel],[.435,-.36,messing],[.49,-.346,rand],
  [.49,-.29,rand],[.49,-.285,farbe],[.49,h-.08,farbe],[r,h,farbe],[r,.48,farbe],
  [r,.5,rand],[r-.058,.5,rand],[r-.065,.465,0x512f12],[r-.065,.32,dunkel],[0,.31,0x180f0b]
 ]
 return drehteil(profil)
}
function drehteil(profil){
 const geo=new T.LatheGeometry(profil.map(([x,y])=>new T.Vector2(x,y)),14)
 const pigment=[],c=new T.Color()
 for(let i=0;i<geo.attributes.position.count;i++){
  c.setHex(profil[i%profil.length][2])
  const angle=Math.floor(i/profil.length)*Math.PI/7
  const hell=.71+.27*Math.cos(angle)+.54*Math.max(0,Math.cos(angle-1.3))**12
  pigment.push(c.r*hell,c.g*hell,c.b*hell)
 }
 geo.setAttribute('color',new T.Float32BufferAttribute(pigment,3))
 return geo
}

// Feste Puffer, auch bei Dauerfeuer maximal vier zusätzliche Zeichenaufrufe.
function vorrat(parent,max,typen,geometrie,name){
 const formen=new Map(),mat=new T.MeshBasicMaterial({vertexColors:true})
 for(const typ of typen){
  const m=new T.InstancedMesh(geometrie(typ),mat,max)
  m.name=name+' · '+typ
  m.frustumCulled=false;m.count=0;m.userData.max=max;m.visible=false
  m.instanceMatrix.setUsage(T.DynamicDrawUsage)
  m.setColorAt(0,new T.Color())
  formen.set(typ,m);parent.add(m)
 }
 function setze(typ,tr,ton){
  const m=formen.get(typ)
  if(m.count>=max)return
  tr.updateMatrix()
  m.setMatrixAt(m.count,tr.matrix)
  m.setColorAt(m.count++,farbton.setHex(ton??0xffffff))
 }
 const farbton=new T.Color()
 function start(){for(const m of formen.values())m.count=0}
 function ende(){
  for(const m of formen.values()){
   m.visible=m.count>0
   if(m.visible){m.instanceMatrix.needsUpdate=true;m.instanceColor.needsUpdate=true}
  }
 }
 return {start,setze,ende}
}

export function huelsenbild(parent,max){
 const teile=vorrat(parent,max,['messing','schulter','rot','wurf'],mantel,'Auswurf')
 const tr=new T.Object3D(),lage=new T.Quaternion(),drehen=new T.Euler()
 function zeige(id,p,q,drall,alter,mass=1,boden=null,ladung){
  const {typ,laenge,durchmesser}=huelse(id)
  tr.position.copy(p)
  if(boden!=null)tr.rotation.set(Math.PI/2,boden,0,'YXZ')
  else{
   tr.quaternion.copy(q)
   const d=drall*alter
   tr.quaternion.multiply(lage.setFromEuler(drehen.set(-Math.PI/2+d,.42*d,.65*d)))
  }
  tr.scale.set(durchmesser*mass,laenge*mass,durchmesser*mass)
  const ton={flash:0xffffff,gas:0xbaff64,fire:0xff7338,slug:0xa1ceff,dragon:0xff934e,explosive:0xe9cf71}[ladung]
  teile.setze(typ,tr,ton)
 }
 return {...teile,zeige}
}

export const werkzeug=id=>id==='nail'||id==='rivet'
function stift(id){
 const stahl=0xbccbd0,hell=0xfff9e0,dunkel=0x45545c,ring=0xf8bc54
 return drehteil(id==='nail'?[
  [0,-.5,dunkel],[.43,-.5,stahl],[.5,-.488,hell],[.5,-.457,stahl],[.22,-.442,dunkel],
  [.195,-.41,stahl],[.195,.338,stahl],[.17,.374,hell],[0,.5,hell]
 ]:[
  [0,-.5,dunkel],[.36,-.5,stahl],[.5,-.49,hell],[.5,-.398,stahl],[.32,-.385,dunkel],
  [.32,-.34,dunkel],[.38,-.33,ring],[.38,.20,ring],[.31,.22,dunkel],[.31,.26,dunkel],
  [.31,.29,hell],[.26,.4,stahl],[.065,.5,hell],[0,.5,dunkel]
 ])
}
export function stiftbild(parent,max){
 const teile=vorrat(parent,max,['nail','rivet'],stift,'Geschoss')
 const tr=new T.Object3D(),achse=new T.Vector3(),oben=new T.Vector3(0,1,0)
 function zeige(id,ende,spitze,dicke,ton){
  achse.subVectors(spitze,ende)
  const d=achse.length()
  if(d<1e-7)return
  tr.position.lerpVectors(ende,spitze,.5)
  tr.scale.set(dicke,d,dicke)
  tr.quaternion.setFromUnitVectors(oben,achse.normalize())
  teile.setze(id,tr,ton)
 }
 return {...teile,zeige}
}
