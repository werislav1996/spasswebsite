// Die Direktaufnahmen behalten ihren Antritt. Kurze Resonanzen im Gehäuse
// und am Anschlag sowie das Material unter der Hand sind getrennt regelbar.
import {schwingung,stoss,puffer} from './arsenal100.js'
import {belagArt} from '../werkstatt-belag.js'

// Akustische Abstimmung in Hz. Keine technischen Daten der Vorbilder.
const profile=Object.create(null)
function gruppe(art,griff,frequenzen){
 for(const [id,hz] of Object.entries(frequenzen))profile[id]={art,griff,hz}
}
gruppe('kurz','holz',{cop357:498,lemat:303})
gruppe('kurz','gummi',{gyrojet:586,calico:439})
gruppe('gewehr','kunststoff',{tkb059:224,ash12:155,f2000:327})
gruppe('gewehr','holz',{fg42:197})
gruppe('fern','holz',{martini:159})
gruppe('flinte','kunststoff',{neostead:219})
gruppe('werfer','metall',{piat:134,gm94:164})
gruppe('kurz','kunststoff',{pistol:434,compact:512,g18:552,b93:490,m92:475,flare:367})
gruppe('kurz','holz',{saa:338,p08:481,c96:417,m1911:376,p210:456,revolver:319})
gruppe('kurz','gummi',{eagle:264,rhino:350,sw500:248,vp9:542})
gruppe('mp','kunststoff',{mp:292,mp5:327,p90:363,mp7:424,fmg9:403,mp9:443,vector:394,bizon:295})
gruppe('mp','metall',{uzi:409,mac10:458,mp40:303})
gruppe('mp','holz',{ppsh:334,thompson:237,vz61:418})
gruppe('gewehr','kunststoff',{snake:257,carbine:265,sg550:258,scar:208,aug:273,famas:286,g36c:298,an94:278,g3:195,sg553:305,g11:313})
gruppe('gewehr','holz',{akm:223,lever:231,garand:181,fal:216,stg44:226,sks:214})
gruppe('gewehr','gummi',{stgw57:189})
gruppe('fern','holz',{nitro:96,rifle:182,vss:244,svd:215,mosin:177,k31:203,wa2000:192})
gruppe('fern','gummi',{fern:166,m82:108,s18:94,m95:103,m14ebr:210,g28:217,sg550sn:236})
gruppe('flinte','holz',{pump:184,double:143,axe:176,w1887:156,w1897:164})
gruppe('flinte','kunststoff',{rotation:154,aa12:191,ksg:204,spas:153,hs10:228,six12:201})
gruppe('flinte','gummi',{benelli:179,shockwave:225,striker:148})
gruppe('mg','holz',{mg42:169,pkm:151,mg34:173,lewis:167,chauchat:138,bren:181,dp27:145,m1918:162,rpd:187})
gruppe('mg','metall',{m1919:124,gatling:105})
gruppe('mg','gummi',{lmg:188,m60:141,mag58:149})
gruppe('werfer','holz',{gl:142,rocket:118})
gruppe('werfer','kunststoff',{quad:127,xm25:206,sechser:175})
gruppe('druck','gummi',{nail:466,rivet:243,harpoon:233,flamer:165})
gruppe('sehne','gummi',{bow:372,compound:327,luchs:413})
gruppe('kurz','kunststoff',{alien:513,corner:452})
gruppe('werfer','metall',{tvrocket:127,sticky:218,mortar:118})
gruppe('platte','metall',{throwing:674,blade:519})
gruppe('druck','gummi',{saw:106})
gruppe('strom','kunststoff',{taser:737})
gruppe('platte','metall',{bar:584,shield:194})
gruppe('kurz','kunststoff',{chronos:447,tomahawk:383})
gruppe('druck','metall',{steinwaechter:183,gletscher:254,metalstorm:372,alpenblick:515,gotthard:381,murmeltier:239})
gruppe('druck','kunststoff',{gaemse:296,hornisse:508})
gruppe('werfer','metall',{billard:225,javelin:126})
gruppe('fern','gummi',{intervention:114})
gruppe('mg','metall',{m2:128})
gruppe('kurz','metall',{rsh12:185,judge:288,af2011:309})
profile.dual=profile.pistol

// Dauer der Resonanz in Millisekunden, Körper, Anteil am diffusen Raum.
const form={
 kurz:[19,.26,.78],mp:[14,.22,.75],gewehr:[27,.28,1.03],fern:[49,.32,1.14],
 flinte:[42,.36,1.09],mg:[22,.26,.88],werfer:[50,.31,1.12],
 druck:[25,.24,.68],sehne:[37,.25,.51],strom:[15,.16,.37],platte:[56,.24,.66]
}
export const resonanz=id=>profile[id]
export const raumAnteil=id=>profile[id]?form[profile[id].art][2]:1

// Einmal pro tatsächlich benutztem Take einmischen, vor dem ersten start().
// Das verbraucht im Dauerfeuer keine weitere Stimme oder Filterinstanz.
const gemischt=new WeakSet()
export function mischeEigenklang(buffer,id,leise){
 const p=profile[id]
 if(!p||!buffer||gemischt.has(buffer))return
 const quelle=buffer.getChannelData(0)
 const [dauer,pegel]=form[p.art],f=p.hz,d=dauer*.001
 const x=new Float32Array(Math.min(quelle.length,7040)) // 220 ms bei 32 kHz
 const a=pegel*(leise?.47:1)
 schwingung(x,.006,f,a,d)
 schwingung(x,.011,f*2.36,a*.58,d*.59)
 // Holz koppelt kurz und tief, Blech klingt hoch nach. Bei Geräten
 // stammen diese Anteile von der arbeitenden Mechanik.
 if(p.griff==='holz')schwingung(x,.026,f*.68,a*.81,.024)
 if(p.griff==='metall')schwingung(x,.018,f*4.9,a*.61,.024)
 // Besonders hörbare Feder-, Verschluss- und Tankgeräusche.
 if(id==='svd'){
  stoss(x,.077,7912,4*a,.015,.58)
  schwingung(x,.078,867,a*1.5,.024)
 }
 if(id==='rocket')stoss(x,.074,7142,a*7,.064,.21,.017)
 if(id==='rifle')stoss(x,.038,9133,5.23*a,.036,.12,.007)
 if(id==='b93')schwingung(x,.031,1184,a*1.9,.033)
 if(id==='revolver'){
  // Kurzer heller seitlicher Gasstoss, danach schwingt die Trommel nach.
  stoss(x,.012,4516,5.1*a,.012,.87)
  schwingung(x,.029,518,1.56*a,.027)
 }
 if(id==='fern')stoss(x,.068,8254,6.1*a,.045,.19,.008)
 if(id==='aa12')stoss(x,.062,1172,a*2.62,.021,.5)
 if(id==='pistol')stoss(x,.047,1538,3.64*a,.031,.57)
 if(id==='gatling')schwingung(x,.027,407,a*2,.036)
 if(p.art==='druck'){
  stoss(x,.014,f*821,a*2.9,d*1.36,.61,.007)
  schwingung(x,.049,f*1.78,a*.82,.016)
 }else if(p.art==='sehne'){
  for(const versatz of [0,1])schwingung(x,.008+versatz*.031,f*(1.1+.013*versatz),a,.044)
 }else if(p.art==='platte'||p.art==='strom'){
  schwingung(x,.009,f*4.71,a*.82,d)
  schwingung(x,.013,f*6.23,a*.64,d*.71)
 }else{
  // Kurzer Mittenanteil für kleine Lautsprecher. Die grössere Öffnung
  // der Flinten und Werfer gibt zusätzlich einen tiefen Luftstoss ab.
  stoss(x,.001,f*2367,a*2.32,d*.56,.62)
  if(p.art==='flinte'||p.art==='werfer')stoss(x,.022,f*327,a*3.67,d,.14,.009)
  if(p.art==='mg')schwingung(x,.038,f*3.7,a*.91,.012)
 }
 for(let i=0;i<x.length;i++){
  const v=quelle[i],raum=1-v*v,blende=Math.min(1,(x.length-i-1)/128)
  quelle[i]=v+blende*(raum*.51*Math.tanh(x[i]*1.35)-.044*v)
 }
 gemischt.add(buffer)
}

const griffe={
 wood:'holz',leather:'leder',tape:'textil',insulated:'gummi',rubber:'gummi',wet:'gummi',
 contour:'gummi',chrome:'metall',skeleton:'metall',weight:'metall',wide:'kunststoff'
}
const vorne={holz:'holz',steg:'metall',loch:'metall',rippen:'kunststoff',sport:'kunststoff'}
const schaefte={wood:'holz',thumb:'holz',skeleton:'metall',wire:'metall',strap:'textil',pad:'gummi'}
const hand=new Set(['grip','grip2','switch','anlegen','senken','pumpBack','pumpForward','pump','lever'])
const schacht=new Set(['out','insert','mag','unlatch','lock','latch','open'])
function stoff(p,e,g){
 const {action:k,id}=e
 if(k==='senken'||k==='anlegen'&&g.carrier==='strap')return 'textil'
 if(k==='anlegen'&&schaefte[g.schaft])return schaefte[g.schaft]
 if(k==='lever'||k.startsWith('pump')||k==='grip2')return vorne[g.vorderschaft]??p.griff
 if(hand.has(k))return g.grip==='struktur'?belagArt(id)??p.griff:griffe[g.grip]??p.griff
 if(k==='string')return id==='bow'||id==='compound'?'sehne':'druck'
 if(k==='valve'||p.art==='druck'&&!schacht.has(k))return 'druck'
 if(k==='shell'||k==='eject')return 'messing'
 if(schacht.has(k)){
  if(g.magazine==='clear'||p.art==='strom')return 'kunststoff'
  if(id==='rotation'&&g.magazine!=='box')return 'trommel'
  if(['drum','twin','coil'].includes(g.magazine)||['dp27','lewis','six12','rpd'].includes(id))return 'trommel'
 }
 return 'metall'
}
// Grundton, Dämpfung, Rauheit und Dauer des Kontakts. Textil und Leder
// haben eine hörbare Bewegung über die Oberfläche, Stahl eine kurze Rastung.
const material={
 holz:[362,.022,.25,.114],metall:[1150,.029,.76,.117],kunststoff:[628,.013,.56,.096],
 textil:[211,.013,.32,.168],leder:[283,.024,.19,.153],gummi:[253,.011,.14,.11],
 messing:[1990,.026,.81,.112],trommel:[154,.05,.43,.186],
 druck:[439,.017,.64,.152],sehne:[814,.048,.26,.204]
}
function oberflaeche(ctx,clips,art,n){
 const name='kontakt_'+art+n
 if(clips.has(name))return name
 const [f,d,k,dauer]=material[art],seed=Math.round(3217*f+123*n),v=n?1.046:.984
 const weich=['textil','leder','gummi'].includes(art)
 puffer(ctx,clips,name,dauer,x=>{
  stoss(x,0,seed,weich?.68:1.11,.006,k)
  schwingung(x,.001,f*v,weich?.28:.61,d)
  schwingung(x,.004,f*v*2.57,weich?.12:.31,d*.69)
  if(weich||art==='druck'){
   stoss(x,.002,seed+734,art==='gummi'?2.62:1.55,.046,k,.031)
   if(art==='leder')for(let j=0;j<5;j++)schwingung(x,.022+j*.01,380+j*32,.14,.009)
   if(art==='textil')for(const ab of [.019,.034,.063,.086])stoss(x,ab,seed+32,.46,.013,.59,.005)
  }else if(art==='sehne'){
   schwingung(x,.024,f*.52,.46,d)
   stoss(x,.02,seed+31,1.2,.03,.34,.012)
  }else{
   const versatz=art==='trommel'?.051:art==='messing'?.018:.011
   stoss(x,versatz,seed+135,.67,.011,k)
   schwingung(x,versatz,f*1.55,.38,d*.62)
   if(art==='trommel')schwingung(x,.024,381,.44,.029)
  }
 })
 return name
}

export function nahgriff(ctx,clips,e,g={},n=0){
 const {id,action}=e,p=profile[id]
 if(!p||!action||action==='ready'||action==='ping'||!e.inspection&&e.empty===undefined&&['belt','valve'].includes(action))return null
 const art=stoff(p,e,g)
 const tempo=Math.max(.76,Math.min(1.43,.82+p.hz/947))
 const anschlag=hand.has(action)
 // Eine strukturierte Schale reibt auch dann länger hörbar an der Hand,
 // wenn sie aus derselben Holzart wie der Seriengriff besteht.
 const rau=g.grip==='struktur'&&['grip','switch'].includes(action)
 return {name:oberflaeche(ctx,clips,art,n%2),art,
  rate:tempo*(e.inspection?.94:1)*(e.hand==='L'?.975:1)*(rau?.91:1),
  gain:anschlag?(e.inspection?.45:.32)*(rau?1.2:1):action==='dry'?.16:.23,
  raum:anschlag?.33:art==='metall'?.7:.48}
}

// Der Lauf beeinflusst die Farbe des kurzen Direktsignals, nie den
// Takt, die Handanimation oder die Position des Folgegeräuschs.
const laeufe={short:1.046,long:.967,heavy:.949,precision:.981,sleeve:.956,rippe70:1.022,band70:.944,lamelle74:1.017,joch74:.959,kanal79:.971,bund79:.926,flach79:1.034}
const muendungen={brake:1.027,linear:.976,flash:.988,compensator:1.022}
export const tonlage=g=>(laeufe[g?.barrel]??1)*(muendungen[g?.muzzle]??1)
