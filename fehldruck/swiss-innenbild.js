// Nur Geometrie und vorhandene Druckfarben. Die Lampen benötigen weder eigene
// Lichtquellen noch einen zusätzlichen Schattenpass pro Raum.
import {wandbild} from './swiss-aushang.js'
const eisen=0x35444b,messing=0xa17a41,kupfer=0x9c603d,glas=0xffefd2,rot=0x963f2e
const weiss=0xe7e7da,beige=0xd6b991,moos=0x385a50,schiefer=0x3f505a
const halb=Math.PI/2
function auslage(k,m,r,platz){
 const {x,y,z,w,d,ausbau:{belag,titel}}=r
 if(belag==='tritt'||m.n===4&&r.name==='Galerie'||m.n===1&&r.name==='Wohnzimmer')return
 // Zimmer mit Oberflächen auf mehreren Höhen bekommen nur dort eine
 // Auflage, wo die gesamte Fläche auf dem richtigen Deck steht.
 const grund=m.decks.find(([l,u,v,b,h])=>Math.abs(h-y)<.02&&x>l&&x<u&&z>v&&z<b)
 if(!grund)return
 const [l,u,v,b]=grund
 let X=x,Z=z,quer=d>w
 const arbeitsplatz=belag==='lager'||belag==='buehnentape'||belag==='rost'
 const sitz=belag==='teppich'||belag==='parkett'||belag==='filz'
 if(platz&&(arbeitsplatz||sitz)){
  X=platz.x;Z=platz.z;quer=platz.w<platz.d
 }
 const laenge=quer?d:w,tiefe=quer?w:d
 const angle=quer?halb:0
 const F=(a,t,L,T,farbe,stil=0,hoch=0,winkel=0)=>{
  const xx=X+(quer?t:a),zz=Z+(quer?-a:t)
  const W=(quer?T:L)*.5,D=(quer?L:T)*.5
  if(xx-W<l+.07||xx+W>u-.07||zz-D<v+.07||zz+D>b-.07)return
  // Die dünnen Streifen auf dem Beton der Segelmacherei liegen als
  // Klebeband über den Bodennähten. Alle vier Eckstücke bleiben sichtbar.
  if(m.n===6&&r.name==='Segelmacherei')k.box(xx,y+.008,zz,L,.016,T,farbe,stil,0,angle+winkel)
  else k.flat(xx,y+.003+hoch*.00165,zz,L,T,farbe,stil,angle+winkel)
 }
 const kolorit=titel.length%3
 const garn=[0x7c3833,moos,0x364861][kolorit]
 switch(belag){
 case 'teppich':case 'parkett':case 'filz':case 'matte':case 'laeufer':{
  const lang=belag==='laeufer',kurz=belag==='matte',amPult=belag==='filz'
  const L=Math.min(laenge*.76,lang?10:kurz?2.3:amPult?3.24:5.15)
  const T=Math.min(tiefe*.63,lang?1.43:kurz?1.44:amPult?2.38:3.48)
  X=Math.max(l+(quer?T:L)*.5+.16,Math.min(u-(quer?T:L)*.5-.16,X))
  Z=Math.max(v+(quer?L:T)*.5+.16,Math.min(b-(quer?L:T)*.5-.16,Z))
  F(0,0,L,T,amPult?eisen:kurz?0x322f2a:garn,14)
  if(kurz||amPult){
   for(let i=-1;i<=1;i++)F(L*(.38+i*.04),0,.029,T*.89,schiefer,14,1)
  }else{
   for(const i of [-1,1]){
    F(0,i*(T/2-.118),L-.229,.032,beige,14,1)
    F(i*(L/2-.114),0,.036,T-.20,beige,14,1)
    F(i*(L/2-.19),0,.021,T-.21,beige,14,1)
   }
   if(!lang)for(const i of [-1,0,1])F(i*L*.22,0,T*.185,T*.185,0xab8657,14,1,.785)
  }
  break
 }
 case 'platten':case 'stein':{
  const L=laenge-.69,T=tiefe-.73
  for(const j of [-1,1]){
   F(0,j*T/2,L,.089,belag==='stein'?kupfer:moos,3)
   F(j*L/2,0,.089,T+.09,belag==='stein'?kupfer:moos,3)
   F(j*L/2,.5*T,.18,.18,beige,3,1,.785)
  }
  break
 }
 case 'rost':{
  const L=Math.min(laenge*.75,4.76),T=platz?Math.min(platz.d,platz.w)+.46:0
  F(0,T/2,L,.34,eisen,6)
  F(0,T/2,L-.085,.26,0x859397,7,1)
  for(const j of [-1,1])F(j*L*.48,T/2,.046,.31,0x647172,6,2)
  break
 }
 case 'spur':{
  const L=laenge-.62,S=Math.min(tiefe*.26,2.1)
  for(const j of [-1,1]){
   F(0,j*S,L,.087,0xdcb462)
   F(0,j*S*.49,L,.245,0x433f37,16,1)
  }
  F(L*.39,0,.27,2*S,weiss)
  break
 }
 case 'lager':case 'buehnentape':{
  const L=platz?Math.max(platz.d,platz.w)*.5+.24:1.6,T=platz?Math.min(platz.d,platz.w)*.5+.23:1.1
  const band=belag==='lager'?0xe9b541:0xe4dfcc
  for(const j of [-1,1])for(const i of [-1,1]){
   F(i*(L-.25),j*T,.57,.062,band)
   F(i*L,j*(T-.155),.069,.25,j===i&&belag!=='lager'?rot:band)
  }
  break
 }
 }
}
function lichtpunkt(k,r,x,z,hell,abstand){
 const {y,h,ausbau:{licht}}=r,g=y+h,lang=Math.min(2.33,abstand*.76)
 const B=(u,ab,v,w,d,t,c,mode=0)=>k.box(x+u,g-ab,z+v,w,d,t,c,mode)
 switch(licht){
 case 'schirm':{
  const tief=Math.max(.24,Math.min(h-2.52,1.17))
  k.cyl(x,g-.051,z,.23,.102,.23,messing,6)
  k.cyl(x,g-tief/2,z,.037,tief,.037,eisen)
  k.shaft(x,g-tief+.073,z,.67,.315,.67,0xc29358,14)
  k.cyl(x,g-tief-.086,z,.59,.026,.59,hell,12)
  break
 }
 case 'glas':
  k.cyl(x,g-.068,z,.37,.136,.37,messing,6)
  k.ell(x,g-.157,z,.426,.245,.426,hell,12)
  break
 case 'not':
  B(0,.073,0,.83,.146,.21,rot,6)
  B(0,.16,0,.72,.057,.17,hell,12)
  for(const a of [-.27,.27])B(a,.189,0,.03,.025,.195,eisen)
  break
 case 'raster':
  B(0,.038,0,lang,.08,.93,schiefer)
  B(0,.084,0,lang-.09,.028,.86,hell,12)
  for(const a of [-.25,0,.25])B(a*lang,.105,0,.035,.024,.88,schiefer,6)
  break
 case 'studio':{
  const susp=Math.min(1.63,h-2.86)
  for(const a of [-.4,.4])B(a*lang,susp/2,0,.041,susp,.041,eisen)
  B(0,susp,0,lang,.09,.12,eisen,6)
  for(const a of [-.31,.31]){
   const X=x+a*lang,y=g-susp
   k.cyl(X,y-.192,z,.32,.392,.32,0x26282e,6)
   k.cyl(X,y-.391,z,.25,.033,.25,a<0?hell:0xffbb80,12)
   for(const j of [-1,1])B(a*lang+j*.15,susp+.427,0,.03,.175,.28,eisen)
  }
  break
 }
 case 'arbeit':case 'rohr':case 'steg':{
  const susp=licht==='rohr'?.066:Math.max(.14,Math.min(.89,h-2.75))
  if(susp>.1)for(const i of [-1,1])B(i*lang*.38,susp/2,0,.038,susp,.038,eisen)
  B(0,susp+.061,0,lang,.128,.37,licht==='arbeit'?moos:eisen,6)
  for(const j of [-1,1])B(0,susp+.144,j*.081,lang-.115,.055,.077,hell,12)
  break
 }
 }
}
export function raumBild(k,m,r){
 if(!r.ausbau)return false
 const {w,h,x,z,d,y,ausbau:{licht,belag}}=r
 wandbild(k,r)
 if((m.n===1&&r.phase===1)||m.n===4||m.n===9&&r.phase===4)wohnanschluss(k,m,r)
 // Die Treppen sind durch mehrere Geschosse offen. Hier dient eine seitlich
 // gefasste Leuchte am Stockwerksschild als Lichtquelle am Zwischenpodest.
 const treppe=r.offen??(r.stiege||/stiege|treppe|aufgang|abgang|Schacht|Abstieg|Lauf|Leiterhaus/i.test(r.name))
 if(treppe)return true
 const kombi=belag==='filz'?/pult|schreibtisch|technik/:belag==='parkett'||belag==='teppich'?/sofa|tisch|bistro|leseecke|bett|fluegel/:/presse|buehne|hub|motor|werkbank|schiene|rag|steuer|kamera|maschine|film|trieb|palette|rohr|turbinen|schalt/
 const maschine=m.n===6&&r.name==='Segelmacherei'
 const platz=m.props.find(p=>p.room===r.name&&(maschine?p.type==='naeh':kombi.test(p.type)))
 auslage(k,m,r,platz)
 const warm=licht==='schirm'||licht==='glas'
 const hell=warm?glas:licht==='not'?0xffb974:licht==='studio'?0xb8dafc:0xdbf1ee
 const nx=Math.ceil(w/(warm?7.8:9.6)),nz=Math.ceil(d/(warm?7.8:9.6)),dx=w/nx,dz=d/nz
 for(let i=0;i<nx;i++)for(let j=0;j<nz;j++){
  let X=x+dx*(i+.5-nx*.5),Z=z+dz*(j+.5-nz*.5)
  if(platz&&licht==='schirm'&&nx===1&&nz===1){
   X=Math.max(x-w*.31,Math.min(x+w*.31,platz.x));Z=Math.max(z-d*.31,Math.min(z+d*.31,platz.z))
  }
  const atrium=m.n===4&&(r.name==='Wohnzimmer'||r.name==='Galerie')
  if(atrium&&X>1.94&&X<7.96&&Z>4.8&&Z<9.2){
   if(r.name==='Wohnzimmer')Z=10.47
  }
  lichtpunkt(k,r,X,Z,hell,dx)
  if(!atrium)k.flat(X,y+.015,Z,Math.min(8,dx),Math.min(8,dz),warm?0xefad52:licht==='not'?0xd07036:0x95b0c3,13)
 }
 if(h>4.51&&licht!=='schirm'&&licht!=='glas'){
  // Unterzüge zwischen den Lampenreihen. Die Lampen hängen direkt an der
  // Decke, die Schienen am unteren Flansch, nie im geöffneten Glasboden.
  const n=Math.ceil(d/7.2)
  for(let i=1;i<n;i++){
   const Z=z-d/2+d*i/n
   if(Math.abs(((Z-z+d/2)/dz)%1-.5)*dz<.68)continue
   k.box(x,y+h-.207,Z,w-.055,.414,.15,schiefer,6)
   k.box(x,y+h-.407,Z,w-.055,.05,.28,eisen,6)
  }
 }
 return true
}

// Türseite und Fensterseite sind bewusst unabhängig. In der Villa kann die
// Glaswand zwei Räume überspannen, der Vorhang endet an der jeweiligen Leibung.
const textilien={
 '4/Wohnzimmer':['W',0x923e31],'4/Wintergarten':['S',0xb38949],
 '4/Gästezimmer':['S',0x536879],'4/Bibliothek':['S',0x505540]
}
function wohnanschluss(k,m,r){
 const fenster=textilien[m.n+'/'+r.name]
 if(fenster){
  const [seite,stoff]=fenster,quer=seite==='S',a=quer?Math.PI:halb
  const koordinat=quer?'x':'z',normal=quer?'z':'x',L=quer?'w':'d',T=quer?'d':'w'
  const lage=r[normal]+(quer?1:-1)*r[T]/2
  const glas=m.solids.find(b=>b.kind==='sglass'&&Math.abs(b[normal]-lage)<.05&&b.y>r.y&&b.y<r.y+r.h&&
    Math.abs(r[koordinat]-b[koordinat])<(r[L]+b[L])/2-.64)
  if(glas){
   const l=Math.max(glas[koordinat]-glas[L]/2,r[koordinat]-r[L]/2)+.17
   const u=Math.min(glas[koordinat]+glas[L]/2,r[koordinat]+r[L]/2)-.17
   const pos=(v,h,t)=>[quer?v:lage+t,h,quer?lage-t:v]
   const ober=glas.y+glas.h/2+.096,unten=glas.y-glas.h/2+.014
   k.box(...pos((l+u)/2,ober,.134),u-l,.062,.109,messing,6,0,a)
   for(const j of [-1,1]){
    const v=j===1?l+.22:u-.22
    // Die Falten bleiben im Laibungsbereich. Nichts verdeckt den Blick in
    // den Garten oder zwischen Galerie und Bibliothek.
    if(m.props.some(b=>b.room===r.name&&b.h>.9&&Math.abs(b[normal]-lage)<b[T]/2+.29&&Math.abs(b[koordinat]-v)<b[L]/2+.25))continue
    for(let i=-2;i<=2;i++)k.box(...pos(v+i*.082,(ober+unten)/2,.137+Math.abs(i%2)*.059),
     .091,ober-unten,.073,i%2?stoff:stoff-0x100b08,14,0,a)
    k.box(...pos(v,unten+.54,.234),.429,.071,.022,messing,6,0,a)
   }
  }
 }
 const tür=m.doors.find(d=>(d.from===r.name||d.to===r.name)&&d.y>r.y&&d.y<r.y+2)
 if(!tür)return
 const quer=tür.w>tür.d,t=quer?'x':'z',n=quer?'z':'x',L=quer?'w':'d',T=quer?'d':'w'
 const vor=Math.sign(r[n]-tür[n])
 for(const seite of [-1,1]){
  const u=tür[t]+seite*(tür[L]/2+.254)
  if(Math.abs(r[t]-u)>r[L]/2-.13)continue
  const wand=m.solids.find(b=>b.kind==='swall'&&Math.abs(b[n]-tür[n])<.03&&
   Math.abs(b[t]-u)<b[L]/2-.086&&b.y-b.h/2<r.y+.25&&b.y+b.h/2>r.y+1.24)
  if(!wand||m.props.some(b=>b.room===r.name&&Math.abs(b[n]-wand[n])<b[T]/2+.22&&Math.abs(b[t]-u)<b[L]/2+.14))continue
  const innenseite=wand[n]+vor*wand[T]/2
  const blende=(v,h,p,w,H,D,c)=>{
   const normal=innenseite+vor*p
   k.box(quer?u+v:normal,r.y+h,quer?normal:u+v,quer?w:D,H,quer?D:w,c)
  }
  blende(0,1.12,.017,.146,.152,.033,weiss)
  blende(0,1.12,.037,.102,.097,.016,beige)
  blende(0,.31,.013,.181,.104,.026,weiss)
  for(const j of [-1,1])for(const i of [-1,1])blende(j*.039+i*.016,.316,.029,.011,.019,.009,eisen)
  break
 }
}
