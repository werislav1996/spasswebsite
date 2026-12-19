// Die kleine Requisite bewegt sich nur nach der Zusage. Alle Takte werden
// aus dem Spielstand berechnet. Pause, Abschnittswahl und Laden brauchen
// dadurch keine zweite Zeitachse.
import {shape,bake,joint} from './actors.js'
import {desks} from './story.js'
import {signing,strokes} from './world-acting.js'

const T=globalThis.THREE,P=Math.PI,R=P/2
const black=0x17181c,paper=0xefe7d0,red=0xd82c28,ox=0x752b28,brass=0xca9b50,steel=0x8e9087,green=0x226a61
const ink='#151619',cream='#fcf5db',seal='#b62221',sea='#145852'
const ease=t=>t<=0?0:t>=1?1:t*t*(3-2*t)
const age=(s,key)=>s.flags[key]?s.t-(s[key+'At']??-20):-20
const plate=new T.PlaneGeometry()
function card(parent,name,x,y,z,w,h,draw,vertical=false){
 const canvas=document.createElement('canvas')
 canvas.width=448;canvas.height=Math.round(canvas.width*h/w)
 const c=canvas.getContext('2d'),H=canvas.height
 const rect=(color,x,y,w,h)=>{c.fillStyle=color;c.fillRect(x,y,w,h)}
 const text=(word,x,y,size,color=ink,span=410,font='Block')=>{
  c.font=size+'px '+font;c.fillStyle=color;c.fillText(word,x,y,span)
 }
 draw(c,rect,text,H)
 const map=new T.CanvasTexture(canvas)
 map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
 const mat=new T.MeshBasicMaterial({map,side:T.DoubleSide,alphaTest:.28})
 const face=new T.Mesh(plate,mat)
 face.name=name;face.scale.set(w,h,1);face.position.set(x,y,z)
 if(!vertical)face.rotation.x=-R
 parent.add(face)
 return face
}
function ruled(c,rect,text,H){
 rect(cream,0,0,448,H)
 rect(ink,11,10,426,70)
 text('TOUR 17',23,66,59,cream)
 text('NACHTSCHICHT',209,60,42,cream,217)
 text('AUSFAHRT  /  FAHRERBUCH',22,113,21,ink,394,'monospace')
 for(let n=0;n<9;n++){
  const y=130+n*41
  rect(ink,15,y,419,2)
  if(n===2){
   rect('#ffcd72',17,y+2,414,39)
   text('E. KELLER',23,y+35,36,ink,156)
   text('31 JAHRE',202,y+33,32,ink,100)
   text('0.–',341,y+33,37,seal,69)
   c.strokeStyle=seal;c.lineWidth=4;c.beginPath();c.ellipse(363,y+22,46,23,-.15,0,2*P);c.stroke()
  }else{
   for(let j=0;j<3;j++)rect('#606263',[24,200,339][j],y+19,[106+n*6,69+n*3,54+n%3*5][j],5)
  }
 }
 for(const x of [184,319])rect(ink,x,130,2,369)
 rect(ink,16,499,417,2)
 text('MORGENROT',24,H-28,33,ink,153)
 c.translate(299,H-37);c.rotate(-.11);rect(seal,-93,-32,186,60);text('KOPIE  2',-78,15,47,cream,155)
}
function loge(scene){
 const [x,y,z]=desks.list.pos
 const block=joint(scene,x,y-.079,z);block.rotation.y=R
 block.name='Pförtnerloge · Fahrerbuch'
 shape(block,ox,0,.019,0,.648,.038,.796)
 shape(block,paper,0,.043,0,.612,.025,.758)
 for(let i=0;i<4;i++)shape(block,i%2?steel:paper,0,.043+i*.004,0,.619,.002,.762)
 shape(block,green,0,.061,0,.596,.01,.754)
 for(let n=0;n<8;n++)shape(block,steel,-.234+n*.067,.069,-.269,.029,.005,.048)
 // Zwei Schichten. Der rote Karton im Klemmbrett bleibt nach der Entnahme.
 const sheet=joint(block,0,.073,0);sheet.name='Fahrerbuch · Blatt zwei'
 shape(sheet,red,0,-.003,0,.581,.008,.735)
 card(sheet,'Kopie 2',0,.002,.024,.533,.664,ruled)
 const spring=joint(block,0,.083,-.364)
 shape(spring,black,0,.018,.012,.329,.032,.078)
 shape(spring,brass,0,.006,.045,.224,.02,.036)
 for(const v of [-1,1])shape(spring,steel,v*.101,.037,.015,.033,.022,.033,2)
 for(let j=0;j<2;j++){
  const post=joint(block,.356+j*.042,.012,-.191+j*.086)
  shape(post,j?red:brass,0,0,0,.033,.452,.033,2,R)
  shape(post,black,0,0,.253,.031,.071,.031,4,R)
 }
 // Der Rücken des Buches ist auch im Vorübergehen zu lesen.
 shape(block,ox,0,.012,.419,.388,.023,.07)
 shape(block,black,0,-.048,.454,.639,.14,.018)
 card(block,'Tourenschild',0,-.048,.466,.605,.123,(_c,r,t,h)=>{
  r(ink,0,0,448,h);t('17   /   FAHRERBUCH',22,h-14,h*.8,cream,402)
 },true)
 bake(block)
 const end=new T.Vector3()
 return (s,opt)=>{
  const a=age(s,'list'),release=ease((a-.083)/.64)
  spring.rotation.x=-.92*ease(a/.12)*(1-ease((a-.3)/.18))
  sheet.visible=release<1
  if(!sheet.visible)return
  end.set(s.p.x,s.p.y+1.14,s.p.z)
  if(a>=0)block.worldToLocal(end)
  const f=release*release
  sheet.position.set(end.x*f,.073+(end.y-.073)*f+(opt.motion?0:.16*Math.sin(release*P)),end.z*f)
  sheet.rotation.set(.56*release,.24*release,.16*release)
  sheet.scale.setScalar(1-.93*ease((release-.52)/.48))
 }
}
function lettering(parent){
 // Das rote Band beginnt genau an der Spitze des Stifts. Ein Ablösen oder
 // neuer Bildausschnitt ändert weder Strichrichtung noch Schreibfortschritt.
 const v=[]
 for(let j=1;j<strokes.length;j++){
  const a=strokes[j-1],b=strokes[j],scale=.0046/Math.max(.00001,a.distanceTo(b))
  const x=(b.z-a.z)*scale,z=(a.x-b.x)*scale
  for(const [p,q] of [[a,-1],[a,1],[b,1],[a,-1],[b,1],[b,-1]])v.push(p.x+q*x,.002,p.z+q*z)
 }
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(v,3))
 const lines=new T.Mesh(geo,new T.MeshBasicMaterial({color:red,side:T.DoubleSide}))
 lines.name='Handschrift · Lara';parent.add(lines)
 return geo
}
function photoDesk(scene){
 const [x,y,z]=desks.byline.pos
 const rail=joint(scene,x+.088,y,z)
 rail.name='Leuchttisch · Durchreiche'
 shape(rail,black,0,-.05,.439,.447,.039,1.39)
 for(const side of [-1,1]){
  shape(rail,steel,.217*side,-.031,.439,.018,.042,1.39)
  shape(rail,brass,.217*side,-.015,.439,.012,.021,1.39)
 }
 const track=joint(rail)
 const slip=joint(track);slip.rotation.y=P
 shape(slip,red,0,-.017,0,.41,.031,.486)
 card(slip,'Bildnachweis',0,0,0,.381,.458,(_c,r,t,h)=>{
  r(cream,0,0,448,h)
  r(ink,10,9,428,103);t('BILDNACHWEIS',25,92,85,cream,393)
  r(seal,16,124,103,94);t('09',33,204,81,cream,72)
  t('ORIGINAL',136,176,58,ink,264);t('KONTAKTBOGEN',136,209,26,ink,266,'monospace')
  r(ink,22,230,399,2)
  r(ink,24,h-122,395,2);t('FOTO  /  REDAKTION',27,h-61,30,ink,370,'monospace')
 })
 const inkLine=lettering(track)
 bake(rail)
 return s=>{
  const done=s.flags.foto&&s.t-s.fotoAt>=3.52
  const q=done?null:signing(s)
  track.position.z=.873*(q?.slide||0)
  inkLine.setDrawRange(0,(done?strokes.length-1:(q?.n||0))*6)
 }
}
function rubber(_c,r,t,h){
 r(seal,2,1,444,10);r(seal,2,h-11,444,10)
 r(seal,2,1,10,h-1);r(seal,436,1,10,h-1)
 t('DIREKT  /  17',26,h-25,h-44,seal,396)
}
function routing(scene){
 const [x,y,z]=desks.dispatch.pos
 const tray=joint(scene,x,y-.109,z)
 tray.name='Versand · Tourenstempel';tray.rotation.y=P
 shape(tray,black,0,-.008,0,.724,.021,.931)
 shape(tray,black,0,.027,0,.739,.052,.948)
 shape(tray,steel,0,.058,.018,.682,.02,.845)
 for(const side of [-1,1]){
  shape(tray,green,side*.301,.209,-.228,.089,.373,.118)
  shape(tray,brass,side*.303,.341,-.146,.048,.046,.056,2,R)
  shape(tray,black,side*.348,.072,.015,.028,.034,.82)
 }
 shape(tray,green,0,.366,-.212,.678,.098,.127)
 const platen=joint(tray,0,.266,-.19)
 platen.name='Stempelfläche'
 shape(platen,red,0,.006,0,.47,.065,.185)
 shape(platen,black,0,-.036,0,.444,.024,.161)
 shape(platen,steel,0,.182,0,.076,.337,.076,2)
 shape(platen,brass,0,.345,0,.13,.054,.13,2)
 shape(platen,ox,0,.398,0,.356,.095,.13,1)
 shape(platen,red,0,.425,0,.276,.041,.109,1)
 const letter=joint(tray,0,.089,.109)
 shape(letter,0xd0a366,0,-.012,0,.557,.022,.564)
 card(letter,'Zustellumschlag',0,0,0,.523,.543,(_c,r,t,h)=>{
  r('#f1ce87',0,0,448,h);r(ink,13,10,422,74)
  t('TOUR 17',24,73,63,cream,240);t('05.00',302,65,43,cream,113)
  for(let i=0;i<4;i++)r(ink,25,104+i*19,118+i*33,5)
  for(let n=0;n<24;n++)r(ink,25+n*7,388,n%3===0?5:3,42)
  t('VERSAND',211,429,55,ink,204)
 })
 const print=card(letter,'Freigabe',0,.003,.061,.409,.145,rubber)
 card(tray,'Schalter 17',0,.357,-.142,.538,.106,(_c,r,t,h)=>{
  r(ink,0,0,448,h);t('TOUR   /   17',18,h-10,h*.89,cream,406)
 },true)
 bake(tray)
 const pack=scene.getObjectByName('Versandpaket 0')
 const tag=joint(pack)
 tag.name='Tour 17 · Erstes Paket'
 shape(tag,red,0,0,.427,.464,.158,.014)
 card(tag,'Direktaufkleber',0,0,.438,.431,.133,(c,r,t,h)=>{
  r(cream,0,0,448,h);rubber(c,r,t,h)
 },true)
 bake(tag)
 return s=>{
  const a=age(s,'tour'),feed=ease(a/.18)*(1-ease((a-.49)/.32))
  letter.visible=!!(s.flags.list||s.flags.postTed)&&!s.flags.started
  letter.position.z=.109-.358*feed
  print.visible=a>=.245
  platen.position.y=.266-.127*ease((a-.141)/.104)*(1-ease((a-.296)/.19))
  tag.visible=!!s.flags.tour
 }
}

// Zwei handgeheftete Erinnerungsstücke auf dem Regal. Die Auslage ist von
// aussen sichtbar, sobald Martin die gedruckte Ausgabe zum Kiosk verfolgt.
function kiosk(scene,images){
 const album=joint(scene,15.795,1.609,74.106)
 album.name='Kiosk · Belege';album.rotation.y=R
 shape(album,black,0,0,0,.97,.202,.059)
 shape(album,brass,0,.102,0,.991,.022,.072)
 for(const j of [-1,1])shape(album,brass,j*.449,.016,.039,.027,.019,.025,2,R)
 const route=joint(album,-.715,-.253,.066)
 route.name='Kiosk · Tourenzettel'
 shape(route,ox,0,0,0,.443,.631,.033)
 card(route,'Kellers Zeile',0,0,.018,.409,.584,ruled,true)
 const stamp=card(route,'Abdruck der 17',-.036,-.067,.021,.287,.108,rubber,true)
 stamp.rotation.z=.132
 const portrait=joint(album,.62,-.21,.039)
 portrait.name='Kiosk · Bildredaktion'
 shape(portrait,black,0,0,0,.396,.589,.027)
 card(portrait,'Laras Visitenkarte',0,0,.016,.376,.569,(c,r,t,h)=>{
  r(cream,0,0,448,h)
  r(ink,15,17,418,423)
  const pic=images.lara,k=Math.min(376/pic.width,402/pic.height)
  c.filter='grayscale(1) contrast(1.25)';c.drawImage(pic,224-pic.width*k*.5,437-pic.height*k,pic.width*k,pic.height*k);c.filter='none'
  t('BILDREDAKTION',19,492,50,ink,403)
  c.save();c.translate(224,h-69);c.rotate(-.105);c.strokeStyle=seal;c.lineWidth=8;c.beginPath()
  for(const p of strokes)c.lineTo(-1080*p.x,-1050*p.z-46)
  c.stroke();c.restore()
 },true)
 for(const clip of [route,portrait]){
  shape(clip,black,0,.303,.042,.119,.043,.021)
  shape(clip,brass,0,.308,.055,.086,.014,.01)
 }
 const title=['FAHRERBUCH   /   17','AUSFAHRT   /   17','FOTO   /   LARA','OFFENE  REDAKTION'].map(word=>
  card(album,'Aushang · '+word,0,0,.033,.825,.144,(_c,r,t,h)=>{
   r(ink,0,0,448,h);t(word,14,h-11,h*.85,cream,420)
  },true))
 const paw=joint(album,-.424,-.441,.128)
 paw.name='Kiosk · Teds Abdruck'
 shape(paw,red,0,0,0,.235,.226,.007)
 shape(paw,paper,0,-.025,.006,.104,.085,.009,1)
 for(let j=0;j<4;j++)shape(paw,paper,(j-1.5)*.044,.061-.034*Math.abs(j-1.5),.007,.034,.045,.009,1)
 paw.rotation.z=-.13
 shape(paw,brass,-.092,.089,.011,.025,.034,.015,2,R)
 bake(album)
 return (s,opt)=>{
  const f=s.flags,n=(f.tour?1:0)+(f.foto?2:0)
  const duplicate=!!(f.postTed&&f.list)
  album.visible=!!(f.started&&(n||duplicate))
  if(!album.visible)return
  route.visible=!!f.tour||duplicate;stamp.visible=!!f.tour
  portrait.visible=!!f.foto;paw.visible=duplicate
  for(let i=0;i<title.length;i++)title[i].visible=i===n
  const age=s.t-(s.tedReturnAt??s.t-9)-1.84
  const knock=opt.motion||age<=0?0:.061*Math.sin(age*13)*Math.exp(-age*3)
  route.rotation.z=.085+knock;portrait.rotation.z=-.115-.85*knock
  route.rotation.x=-.088-Math.abs(knock);portrait.rotation.x=-.107-Math.abs(knock)
 }
}
export function storyScene(scene,images){
 const book=loge(scene),proof=photoDesk(scene),delivery=routing(scene),last=kiosk(scene,images)
 return (s,options={})=>{
  if(s.op)return
  book(s,options);proof(s);delivery(s);last(s,options)
 }
}
