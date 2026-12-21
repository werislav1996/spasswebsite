import {black,charcoal,slate,steel,light,paper,white,red,ox,petrol} from './world-ink.js'
import {anschrift,beleg,tischlicht,ordner} from './world-arbeitsplatz.js'
import {tramPose} from './extras.js'

const P=Math.PI,R=P/2,gold=0xffc32f,brass=0xc6994c,see=0x174a52,blau=0x23577b,gruen=0x204538
// Die Rückwände sitzen auf dem hinteren Rand ihrer Werkfläche. Die gleichen
// Körper schirmen Schüsse und Sicht ab. Die kleinen Werkzeuge stoppen niemanden.
export function einbau(k,b,moving){
 const {x,y,z,w,h,d,kind}=b,lo=y-h/2,hi=y+h/2,vorn=z+d/2
 const {box,wire,flat,cyl,halo,begin,end,poster}=k
 if(kind==='werkzeug'){
  box(x,y,z,w,h,d,blau,7)
  for(const a of [-1,1])box(x,y+a*(h/2-.038),z,w,.073,d+.019,black)
  for(let i=1;i<9;i++){
   const u=x+w*(i/9-.5),l=h*(.285+.042*i),v=hi-.223
   cyl(u,v,vorn+.049,.047,.097,.047,black,0,R)
   if(i>5){
    box(u,v-l/2,vorn+.069,.055,l,.048,0x956236)
    box(u,v,vorn+.065,.264,.098,.103,i===7?gold:black)
   }else{
    if(i===3)continue
    halo(u,v,vorn+.06,.131,.131,.32,light)
    box(u,v-l/2,vorn+.06,.062,l,.051,light)
    for(const s of [-1,1])wire(u,v-l,vorn+.062,u+s*.078,v-l-.088,vorn+.062,.051,light)
   }
  }
  anschrift(k,x===8?'DREHGESTELL    /    09':'STROMABNEHMER',x,y,z-d/2-.011,w*.81,h*.414,P,paper,blau)
 }else if(kind==='teilewagen'){
  box(x,y+.069,z,w,h-.138,d,blau,6)
  box(x,hi-.047,z,w,.094,d,charcoal)
  for(const a of [-1,1])for(const j of [-1,1]){
   cyl(x+(w*.5-.18)*a,.154,z+(d*.5-.19)*j,.31,.153,.31,black,0,0,0,R)
  }
  const n=h>1.5?5:3
  for(let i=0;i<n;i++){
   const v=lo+.222+(i+.5)*(h-.36)/n
   box(x,v,z,w-.22,(h-.37)/n-.03,d+.025,i===1?0x285f95:0x1b4266)
   box(x,v+.034,z,w*.64,.048,d+.074,light)
  }
  for(const j of [-1,1])anschrift(k,x===32?'BREMSE':'LAGER',x+j*(w/2+.012),y+.113,z,1.68,.361,j*R,black,gold)
 }else if(kind==='stelltafel'){
  // Genauso wie in der Halle liegt die Neun auf dem vierten von sechs Gleisen.
  box(x,y,z,w,h,d,charcoal)
  anschrift(k,'AUSFAHRT   /   HARDTURM',x,hi-.129,vorn+.012,w-.13,.196,0,white,blau)
  for(let i=0;i<6;i++){
   const a=x+(i-2.5)*.451,c=i===3?gold:light
   box(a,y-.014,vorn+.018,.048,.63,.028,c)
   box(a,lo+.008,z+.597,.19,.015,.106,black)
   anschrift(k,'0'+(i+1),a,lo+.145,vorn+.034,.277,.181,0,c,black)
   if(i!==3)box(a,y-.138+.108*(i%3),vorn+.051,.156,.134,.034,petrol,12)
   cyl(a,lo+.061,z+.965,.165,.102,.165,i===3?red:slate)
  }
  const neun=begin()
  box(x+.2255,y,vorn+.051,.207,.124,.035,red,12)
  end()
  moving.push((s,_,u)=>neun.position.y=.282-(tramPose(s,54,u).z-18)*.012)
  anschrift(k,'GLEIS 04   /   LINIE 9',x,y,z-d/2-.009,w-.1,.414,P,black,gold)
 }else if(kind==='frachtbrief'){
  box(x,y,z,w,h,d,0x9d744d,14)
  for(const [i,t] of ['17','42'].entries()){
   const a=x-.94+i*.811
   poster(fracht(k,t),a,y,vorn+.021,.663,.854)
   box(a,hi-.124,vorn+.046,.268,.067,.051,black)
  }
  anschrift(k,'ZOLL',x+.817,y+.214,vorn+.013,.863,.276,0,white,red)
  for(let i=0;i<3;i++){
   const a=x+.528+i*.281
   halo(a,y-.1,vorn+.059,.206,.289,.11,light)
   cyl(a,y-.263,vorn+.058,.112,.044,.112,red,0,R)
  }
  anschrift(k,'AUSFUHR   /   K 04',x,y,z-d/2-.007,2.47,.337,P,paper,see)
 }else if(kind==='sortiertisch'){
  box(x,y,z,w,h,d,0x81502e,14)
  box(x,hi-.079,z,w,.158,d,light)
  for(const j of [-1,1])anschrift(k,'BRIEFE    /    NACHTVERLAD',x,.661,z+j*(d/2+.012),4.713,.498,j>0?0:P,black,gold)
  for(let i=0;i<4;i++){
   const a=x-2.5+i*.525
   box(a,hi+.034,64.32,.443,.068,.313,i===3?ox:paper,14,0,i*.09)
   box(a,hi+.071,64.32,.052,.012,.329,charcoal,0,0,i*.09)
  }
  cyl(x+.15,hi+.075,64.21,.241,.15,.241,red)
  cyl(x+.15,hi+.187,64.21,.13,.073,.13,black)
 }else if(kind==='postfachleiste'){
  box(x,y,z,w,h,d,black)
  for(const [i,t] of ['8001  HB','8002  ENGE','8003  WIEDIKON','R 17  BANK'].entries()){
   const a=x+(i-1.5)*1.404
   box(a,y,vorn+.01,1.361,h-.043,.026,0x9a6944)
   anschrift(k,t,a,y+.124,vorn+.028,1.283,.221,0,i===3?white:black,i===3?red:gold)
   box(a,y-.132,vorn+.037,1.242,.162,.043,black)
   if(i!==3)box(a,y-.164,vorn+.086,1.119,.112,.18,paper,14)
  }
  anschrift(k,'8000    /    ZÜRICH',x,y,z-d/2-.017,3.468,.37,P,black,gold)
 }else if(kind==='diskret'||kind==='personal'){
  const personal=kind==='personal'
  box(x,y,z,w,h,d,gruen,17)
  const n=Math.floor(w/.148)
  for(let i=0;i<n;i++)box(x+w*((i+.5)/n-.5),y,z,.047,h,d+.022,personal?slate:0x845136)
  for(const s of [-1,1]){
   box(x,y+s*(h-.067)/2,z,w,.067,d+.029,brass)
   anschrift(k,personal?'PERSONAL   /   LOGE':'VERTRAULICHE BERATUNG',x,y,z+s*(d/2+.021),personal?3.48:4.376,.412,s===1?0:P,brass,gruen)
  }
 }else return false
 return true
}
function fracht(k,n){
 return beleg(k,'PARTIE  '+n,['MORGENROT   /   K 04','Druckplatten','Verlad   Südsteg','Zollzeichen  ZH'],'freigegeben',see)
}

// Tätigkeiten auf den Tischen mit den üblichen Korpussen oder offenen Gestellen.
export function auslage(k,b){
 const {x,y,z,h,platz}=b,t=y+h/2
 const {box,cyl,halo,wire,poster}=k
 switch(platz){
  case 'werkbank':case 'ausgabe':{
   for(let i=0;i<4;i++){
    const a=x+.91+i*.327
    cyl(a,t+.088,z+.18,.299,.146,.299,black)
    halo(a,t+.163,z+.18,.273,.273,.31,steel,0,R)
   }
   wire(x-.712,t+.034,z+.39,x-.124,t+.034,z+.15,.071,steel)
   halo(x-.712,t+.034,z+.39,.162,.162,.464,light,0,R)
   box(x+.365,t+.164,z+.143,.46,.316,.32,blau)
   box(x+.365,t+.341,z+.143,.648,.073,.29,black)
   break
  }
  case 'zoll':case 'fracht':{
   const n=platz==='fracht'?'42':'17'
   poster(fracht(k,n),x+.336,t+.012,z+.498,.492,.635,.196,0,-R)
   box(x+1.02,t+.031,z+.343,.567,.06,.371,black)
   box(x+1.02,t+.063,z+.343,.489,.018,.297,ox)
   cyl(x+1.639,t+.043,z+.273,.217,.086,.217,black)
   cyl(x+1.639,t+.157,z+.273,.096,.159,.096,0xaf7748)
   k.ell(x+1.639,t+.248,z+.273,.196,.17,.196,0x8b4726)
   ordner(k,x-2.495,t,z-.173,platz==='fracht'?8:4,red)
   tischlicht(k,x-1.313,t,z+.041,see)
   if(platz==='zoll'){
    box(x+2.65,t+.14,z,.864,.28,.711,steel,6)
    cyl(x+2.65,t+.317,z,.759,.067,.759,black)
    box(x+2.65,t+.444,z,.48,.187,.36,0xba9662,14)
    anschrift(k,'1.25 kg',x+2.65,t+.154,z+.361,.547,.168,0,petrol,black)
   }
   break
  }
  case 'personal':case 'kasse':case 'kontobuch':case 'beratung':{
   const leser=platz==='beratung',buch=platz==='kontobuch',mitte=platz==='kasse'?1.714:0
   const r=x+mitte
   tischlicht(k,r-1.411,t,z-.04,gruen)
   if(!leser)ordner(k,r+.879,t,z-.264,buch?7:4,ox)
   box(r,t+.035,z+.192,1.266,.074,.85,ox)
   for(const j of [-1,1]){
    box(r+j*.31,t+.105,z+.19,.593,.077,.777,paper,14)
    for(let i=-2;i<3;i++)box(r+j*.31,t+.147,z+.19+i*.118,.451,.006,.011,i===1?red:steel)
   }
   wire(r-.421,t+.159,z+.39,r-.114,t+.159,z+.229,.029,charcoal)
   if(leser){
    box(x+1.55,t+.019,z+.29,.89,.038,.613,gruen,17)
    for(const a of [-1,1])cyl(x+1.55+a*.18,t+.145,z+.29,.139,.228,.139,0x8ed2c8,8)
   }else if(buch){
    for(let i=0;i<2+(x%3);i++)box(x-1.961,t+.067+i*.134,z+.149,.43,.132,.691,i===1?ox:gruen,0,0,.095*i)
   }
   break
  }
 }
}
function depot(k){
 const {box,flat,poster}=k
 for(const x of [48.19,51.31])for(let z=60.5;z<76;z+=3.5){
  box(x,-.416,z,.28,.37,1.431,black)
  box(x,-.363,z,.294,.287,1.328,0xffe39e,12)
  flat(x<49?x+.51:x-.51,-1.582,z,2.7,3,0xffd478,13)
 }
 const plan=k.stamp('Fahrplan Hardturm',1.728,(c,w,h,css)=>{
  c.fillStyle=css(paper);c.fillRect(0,0,w,h)
  c.fillStyle=css(blau);c.fillRect(0,0,w,49)
  c.fillStyle=css(white);c.font='900 32px Block,Arial';c.fillText('09    HARDTURM',12,37,w-23)
  for(const [i,t] of ['04.31     Einfahren        02','04.47     Kontrolle         04','05.00     Ausfahrt          04','05.09     Hardturm         •'].entries()){
   c.fillStyle=css(i===2?red:black);c.font='bold 19px monospace';c.fillText(t,12,76+i*31,w-24);c.fillRect(12,81+i*31,w-24,1)
  }
 },189)
 for(const [x,y,z] of [[7.41,2.46,63.25],[85.5,2.7,60.25]]){
  box(x,y,z,4.763,2.837,.086,blau)
  poster(plan,x,y,z+.051,4.568,2.658)
 }
 // Der Aushang hängt an der Mauer. Die gläserne Front bleibt zerbrechlich.
 box(38.204,7.164,35,.086,2.837,4.763,blau)
 poster(plan,38.253,7.164,35,4.568,2.658,R)
 for(const x of [20,74])for(const s of [-1,1])flat(x+s*1.68,5.031,40,.141,5.82,gold,11)
 for(const x of [30,64]){
  for(const a of [-1,1])flat(x,5.019,40+a*1.66,15.92,.146,gold,11)
  anschrift(k,'STELLWERK   04',x,5.028,40,4.8,1.215,x<47?R:-R,white,blau,-R)
 }
}
function hafen(k,moving){
 const {box,wire,cyl,flat,begin,end}=k
 const papier=beleg(k,'KAI   /   04',['Partien  17 + 42','MS MORGENROT','Platten   /   Südsteg','Umschlag auf Joch'],'eine Last',see)
 k.poster(papier,14.231,1.834,68.215,1.274,1.642,R)
 anschrift(k,'ZOLL   /   FRACHTBÜRO',22,3.583,56.256,10.854,1.134,0,paper,see)
 for(const j of [-1,1]){
  flat(30,.036,72+j*1.39,8.611,.102,gold)
  flat(39,.028,75.47+j*.866,10.78,.095,gold)
  for(const x of [47,71])flat(x+j*2.36,.046,73.7,.143,6.913,gold,11)
 }
 for(const x of [30.5,33,39,42.11])for(const a of [-1,1]){
  const z=x<34?72:75.47
  flat(x,.047,z+a*.307,.84,.184,white,0,-a*.664)
 }
 for(const [n,z] of [['17',72.1],['42',75.3]]){
  anschrift(k,n,47,.045,z,2.193,1.61,R,paper,see,-R)
 }
 // Die Schiffsklampe folgt dem Deck. Am Kai bleibt das andere Ende fest.
 for(const z of [25,51,65,82]){
  const poller=(x,z)=>{
   cyl(x,.183,z,.766,.369,.766,slate)
   cyl(x,.66,z,.478,.923,.478,black)
   cyl(x,1.147,z,.73,.156,.73,gold)
   for(let i=0;i<3;i++)cyl(x,.694+i*.1,z,.576,.096,.576,0xcc9a62)
  }
  poller(59.42,z)
  const klampe=begin();poller(64.58,z+1.23);end()
  const leine=begin(59.42,0,z)
  for(const h of [.691,.889])wire(59.42,h,z,64.58,h,z+1.23,.093,0xe7c187)
  end()
  moving.push(s=>{
   const f=s.frachter||0
   klampe.position.z=-f
   leine.matrixAutoUpdate=false
   leine.matrix.set(1,0,0,59.42,0,1,0,0,-f/5.16,0,1,z,0,0,0,1)
   leine.matrixWorldNeedsUpdate=true
  })
 }
}
function tunnel(k){
 const {box,wire,cyl,flat}=k
 for(const [x,z,ort] of [[12,58,'8001  /  HB'],[12,71,'8002  /  ENGE'],[34,58,'8003  /  WIEDIKON'],[34,71,'R 17  /  BANK']]){
  const s=x<20?1:-1
  anschrift(k,ort,x+s*.927,2.266,z,4.61,.431,s*R,ort.startsWith('R')?white:black,ort.startsWith('R')?red:gold)
  for(const a of [-1,1])anschrift(k,ort.split('  /')[0],x,1.953,z+a*(z===58?5.523:2.523),1.647,.497,a>0?0:P,black,gold)
 }
 for(const x of [10,26]){
  for(const s of [-1,1])box(x+s*1.713,3.033,39.167,.348,.096,2.39,steel)
  box(x,3.063,39.17,3.614,.221,2.286,slate,7)
  box(x,2.937,39.16,2.94,.048,.259,0x9cdceb,12)
  flat(x,.027,39.16,3.062,2.163,steel,7)
  flat(x,.041,39.16,4.598,3.494,0x92d5f2,13)
 }
 // Radabrieb setzt sich durch den Verlad und den Durchlass zur Druckkammer fort.
 for(const [x,z,a] of [[18,42,0],[47,19,R],[105,40,0]]){
  for(const s of [-1,1]){
   flat(x+(a?0:2.078*s),.029,z+(a?2*s:0),.129,1.17,gold,11,a)
   for(let i=0;i<4;i++)flat(x+(a?0:s*(.43+.106*i)),.038,z+(a?s*(.43+.106*i):0),.055,3.44-i*.37,slate,0,a)
  }
 }
 for(const z of [28.46,35.54])for(let i=0;i<8;i++){
  const x=57.41+i*5.53
  flat(x,5.017,z,5.268,.327,see)
  box(x,5.099,z<30?28.14:35.86,1.664,.098,.097,petrol,12)
 }
 // Jede Druckflasche hat einen Flansch, die Speiseleitungen münden im Sammelrohr.
 for(const [x,z] of [[64,17],[75,9],[87,19],[102,23]]){
  cyl(x,8.364,z,.824,.127,.824,charcoal)
  cyl(x,8.837,z,.369,.94,.369,0xb66737)
  wire(x,9.251,z,x,9.251,27,.374,0xb66737)
  wire(x,9.251,27,x,7.17,27,.374,0xb66737)
  for(const v of [7.41,8.882])cyl(x,v,27,.544,.168,.544,black)
  box(x,9.7,z,.143,2.598,.143,black)
  box(x,8.712,z,2.529,.098,.424,0xffda89,12)
  flat(x,7.527,z,5.799,5.799,0xffb658,13)
 }
}
function bank(k,moving){
 const {box,wire,flat,begin,end}=k
 flat(59,.021,56,8,6,0x612b28,17)
 for(const s of [-1,1]){
  flat(59+s*3.826,.029,56,.046,5.639,brass)
  flat(59,.03,56+s*2.808,7.683,.046,brass)
 }
 // Die einfahrende Leinwand legt sich vor die letzte aufgerufene Nummer.
 const schalter=[[69.48,'A  031'],[84.52,'B  017']]
 const aufruf=begin()
 box(77,6.41,85.48,17.33,4.16,.226,black)
 anschrift(k,'BITTE ZUM SCHALTER',77,7.633,85.352,16.78,.947,P,brass,gruen)
 for(const [x,nummer] of schalter){
  anschrift(k,nummer,x<77?72.83:81.17,5.884,85.354,7.18,1.927,P,gold,black)
 }
 end()
 moving.push((s,_,u)=>aufruf.visible=!s.flags.publish||s.mode==='finale'&&u<.06)
 for(const [x,nummer] of schalter){
  for(const j of [-1,1])wire(x+j*1.143,3.387,72,x+j*1.143,11.621,72,.034,slate)
  box(x,3.037,72,2.756,.889,.127,black)
  for(const s of [-1,1])anschrift(k,nummer,x,3.037,72+s*.069,2.655,.761,s<0?P:0,gold,black)
  flat(x,.024,68.5,4.96,.087,brass)
  for(let i=-1;i<2;i++)flat(x+i*1.913,.029,67.896,.579,.29,gruen)
 }
 // Beim Eintreffen des Doppelbuchs wechselt der Kopf von Bereitschaft auf Aufnahme.
 const an=begin()
 box(77,2.223,68.828,.269,.069,.017,red,12)
 end()
 moving.push(s=>an.visible=!!s.flags.publish)
}
export function betrieb(k,id,moving){
 if(id==='depot')depot(k)
 if(id==='port')hafen(k,moving)
 if(id==='tunnel')tunnel(k)
 if(id==='vault')bank(k,moving)
}
