// Kleinformate werden direkt in den Druckbogen des Spielorts geschrieben.
// Rahmen und Träger sitzen auf den tatsächlichen Wandstücken. Der freie Teil
// einer Glasfront, das offene Treppenauge und das Türblatt bleiben ausgespart.
const halb=Math.PI/2
export function wandort(r,bau,plan){
 const moeglich=[]
 for(const b of bau){
  if(b.kind!=='swall'&&b.zuerich!=='putz'||b.h<.66||b.taktik)continue
  const quer=b.w>b.d,t=quer?'x':'z',n=quer?'z':'x',breite=quer?'w':'d',dicke=quer?'d':'w'
  const abstand=Math.abs(r[n]-b[n])
  if(Math.abs(abstand-r[dicke]*.5)>.146||b[dicke]>.31)continue
  const seite=quer?b.z>r.z?'S':'N':b.x>r.x?'E':'W'
  const a=-'NESW'.indexOf(seite)*halb,sign=Math.sign(r[n]-b[n]),normal=b[n]+sign*b[dicke]/2
  if(plan.wandfeld&&seite!==plan.seite)continue
  const lo=Math.max(b[t]-b[breite]/2+.14,r[t]-r[breite]/2+.14,plan.wandfeld?.[0]??-Infinity)
  const hi=Math.min(b[t]+b[breite]/2-.14,r[t]+r[breite]/2-.14,plan.wandfeld?.[1]??Infinity)
  if(hi-lo<.48)continue
  const h0=Math.max(r.y+1.06,b.y-b.h*.5+.09),h1=Math.min(r.y+Math.min(r.h-.2,plan.montagehoehe?plan.montagehoehe+.92:3.88),b.y+b.h*.5-.09)
  if(h1-h0<.43)continue
  for(const hoehe of plan.montagehoehe?[plan.montagehoehe]:[1.635,2.29,3.04]){
   const hoch=Math.min(h1-h0,r.h>5?1.72:r.w>9?1.22:.91)
   const y=Math.max(h0+hoch/2,Math.min(h1-hoch/2,r.y+hoehe))
   let teile=[[lo,hi]]
   for(const q of bau){
    if(q===b||Math.abs(q.y-y)>=(q.h+hoch)/2+.03||Math.abs(q[n]-normal-sign*.21)>q[dicke]/2+.206)continue
    const l=q[t]-q[breite]/2-.12,u=q[t]+q[breite]/2+.12
    if(u<=lo||l>=hi)continue
    const frei=[]
    for(const [v,w] of teile){
     if(v<l)frei.push([v,Math.min(w,l)])
     if(w>u)frei.push([Math.max(v,u),w])
    }
    teile=frei
   }
   for(const [l,u] of teile){
    const w=Math.min(u-l,hoch*1.91)
    if(w<.49)continue
    // Halte die Mitte langer Werkstattwände für die vorhandenen grossen
    // Arbeitsbilder frei. Kleinformate wandern an die Anschlussseite.
    const v=u-l>2*w+1.8?(seite==='N'||seite==='W'?l+w/2+.25:u-w/2-.25):(l+u)/2
    const h=Math.min(hoch,w*.845)
    moeglich.push({x:quer?v:normal,z:quer?normal:v,y,w,h,a,seite,
     wert:(seite===plan.seite?1.64:0)+Math.min(1.7,w)-Math.abs(y-r.y-1.65)*.44})
   }
  }
 }
 return moeglich.sort((a,b)=>b.wert-a.wert)[0]
}
const braun=0x6d4631,stahl=0x65717b,bernstein=0xffd896,dunkel=0x283236,putz=0xddd5be
const tinten={see:'#48758b',foto:'#967759',tarif:'#2b5348',rezept:'#8b402d',druck:'#a82f35',flug:'#15354e',karte:'#576959',sicherung:'#5b675c',lauf:'#385b64',kreuz:'#972e32',werk:'#285474',film:'#242832',klang:'#323743',tau:'#1f5b6b',bund:'#76533c',post:'#824a36',etage:'#2d464b',haken:'#395a52',spiegel:'#749092'}
function kleinformat(k,r){
 const {titel,motiv}=r.ausbau
 return k.stamp('Raumbuch/'+motiv+'/'+titel,1.86,(c,w,h)=>{
  const hell='#f9efd3',schrift='#222c32',dunkel=tinten[motiv],rost='#ba4336',gold='#f4bf51'
  const F=(x,y,u,v,t)=>{c.fillStyle=t;c.fillRect(x,y,u,v)}
  const text=(s,x,y,size,farbe,breite)=>{c.fillStyle=farbe;c.font='bold '+size+'px Arial';c.fillText(s,x,y,breite)}
  const kreis=(x,y,d,t)=>{c.beginPath();c.arc(x,y,d,0,Math.PI*2);c.fillStyle=t;c.fill()}
  const linie=(p,t,b=.9)=>{c.beginPath();for(const [x,y] of p)c.lineTo(x,y);c.lineWidth=b;c.strokeStyle=t;c.stroke()}
  c.scale(w/160,h/86)
  F(0,0,160,86,dunkel)
  if(motiv==='foto'||motiv==='see'){
   const farbe=motiv==='see',berg=farbe?'#496375':'#725342'
   F(0,0,160,69,farbe?'#a0becc':'#dfbf8b')
   kreis(r.y>6?33:119,19,11,hell)
   for(let j=0;j<2;j++){
    c.beginPath();c.moveTo(0,63)
    for(let i=0;i<=14;i++)c.lineTo(i*12,33-Math.sin(i*.77+titel.length)*7-11*(i%3===1)+14*j)
    c.lineTo(160,63);c.fillStyle=j?berg:hell;c.fill()
   }
   F(0,51,160,18,dunkel)
   if(farbe){
    for(let j=0;j<6;j++)F(7+j*23,54+4*(j%3),16-j,1,hell)
    linie([[80,54],[80,26],[97,46],[82,46]],hell,2)
   }else for(const x of [76,92,105]){
    kreis(x,x===92?28:35,6,schrift);F(x-5,x===92?33:40,11,23,schrift)
   }
  }else if(motiv==='etage'){
   const etage=/3\. OG/.test(titel)?'3':/UG/.test(titel)?'UG':/Erdgeschoss|· EG/.test(titel)?'EG':
    /Erster Stock|1\. OG/.test(titel)?'1':/2\. OG/.test(titel)?'2':/Zimmer 2/.test(titel)?'2':'↑'
   F(8,7,48,56,hell);text(etage,11,51,42,dunkel,42)
   for(let i=0;i<4;i++)F(72+i*18,54-i*13,18,9,hell)
   linie([[71,38],[117,6],[98,6]],gold,4)
  }else if(motiv==='flug'||motiv==='lauf'){
   for(let i=0;i<4;i++){
    const y=i*14+7
    F(4,y,151,12,'#162c38')
    text((6+i*3)+'.'+(17+i*4),8,y+10,10,hell,32)
    text((motiv==='flug'?['LUGANO','GENÈVE','BASEL','ZÜRICH']:['WEST','NORD','LAGER','AUSGABE'])[i],44,y+10,10,hell,70)
    text(i===2?'STOP':'0'+(i+1),122,y+10,10,i===2?gold:'#b6dfcc',26)
   }
  }else if(motiv==='karte'||motiv==='werk'||motiv==='sicherung'){
   for(let i=0;i<16;i++)F(5+i*10,6,.63,56,'#88a4a4')
   for(let i=0;i<6;i++)F(4,7+i*10,152,.68,'#88a4a4')
   if(motiv==='werk'){
    for(const x of [43,117]){
     kreis(x,33,24,hell);kreis(x,33,22,dunkel);kreis(x,33,11,hell);kreis(x,33,8,dunkel)
     for(let j=0;j<8;j++)kreis(x+Math.cos(j*.785)*17,33+Math.sin(j*.785)*17,2,hell)
    }
    linie([[40,21],[118,21],[118,44],[40,44]],hell)
   }else{
    const weg=motiv==='karte'?[[5,41],[36,12],[51,45],[76,23],[99,51],[121,43],[153,18]]:[[6,11],[32,11],[32,49],[63,49],[63,24],[98,24],[98,45],[129,45],[129,14],[154,14]]
    linie(weg,hell,5);linie(weg,rost,2)
    for(const [x,y] of weg)kreis(x,y,3,gold)
   }
  }else if(motiv==='klang'||motiv==='film'){
   for(let i=0;i<21;i++){
    F(4+i*7.4,5,4,5,hell);F(4+i*7.4,57,4,5,hell)
    const h=6+Math.abs(Math.sin(i*8.1)*33)
    F(6+i*7.2,34-h/2,5,h,i===13?rost:i===12?gold:'#87b6bd')
   }
  }else if(motiv==='kreuz'){
   F(70,8,21,54,hell);F(53,24,54,21,hell)
  }else if(motiv==='haken'||motiv==='bund'||motiv==='tau'){
   for(let j=0;j<5;j++){
    const x=21+j*29
    kreis(x,23,9,hell);kreis(x,23,5,dunkel);F(x-2,31,4,18,hell);F(x,44,8,4,hell)
    F(x-8,54,16,5,j===2?gold:hell)
   }
  }else{
   F(7,6,146,56,hell)
   const gast=motiv==='tarif'||motiv==='rezept'
   const kopf=/Geschirr|Tabletts/.test(titel)?'KÜCHENDIENST':/Waadt|Chasselas/.test(titel)?'CAVE  ·  VIN':
    /Tagessatz/.test(titel)?'SKIVERLEIH':/Depot|Mühle|Gemüse|Wochenmarkt/.test(titel)?'MARKT':
    /Lauben/.test(titel)?'BERN':gast?'HAUSGEMACHT':motiv==='post'?'HAUSWARTUNG':'MORGENROT'
   text(kopf,11,20,14,dunkel,136)
   F(11,23,133,2,rost);F(11,29,46,27,schrift)
   if(gast){kreis(34,42,12,hell);kreis(34,42,9,'#c89758');kreis(39,38,3,dunkel)}
   else {F(16,34,17,16,gold);F(38,37,12,11,rost)}
   for(let i=0;i<6;i++)F(63,30+i*4.8,76-13*(i%3),2.3,schrift)
  }
  const inset=r.ausbau.anker.einbau==='Bühnenvorhang'?21:6
  const start=r.ausbau.anker.einbau==='Bademantel'?51:inset
  text(titel.toUpperCase(),start,81,13,hell,160-start-inset)
 },66)
}
export function wandbild(k,r){
 const {motiv,anker:b}=r.ausbau
 if(!b)return
 const {x,y,z,a,w,h}=b,ca=Math.cos(a),sa=Math.sin(a)
 const pos=(u,v,l)=>[x+ca*u+sa*l,y+v,z-sa*u+ca*l]
 const B=(u,v,l,W,H,D,col,stil=0)=>k.box(...pos(u,v,l),W,H,D,col,stil,0,a)
 const bild=motiv==='see'||motiv==='foto',c=bild?braun:motiv==='bund'?0x925731:stahl
 B(0,0,.033,w,h,.064,c,bild?19:6)
 if(motiv==='spiegel'){
  B(0,0,.071,w-.08,h-.076,.018,0x95acb3,6)
  for(let j=0;j<2;j++)k.box(...pos((.17+j*.127)*w,.02,.089),w*.053,h*.69,.011,0xdce6df,0,0,a,-.23)
  B(0,h*.481,.099,w,.061,.092,0xffe4c6,12)
  B(0,-h*.48,.115,w,.06,.223,putz)
  for(let j=0;j<3;j++){
   B((j-1)*.127,-h*.48+.117,.146,.074,.176,.074,[0x34716a,0xb66445,0x355680][j])
   B((j-1)*.127,-h*.48+.215,.146,.056,.03,.056,putz)
  }
 }else{
  k.poster(kleinformat(k,r),...pos(0,0,r.ausbau.wandfeld?.087:.068),w-.069,h-.068,a)
  if(motiv==='bund'||motiv==='haken'||motiv==='tau'){
   for(let j=-2;j<=2;j++){
    const x=j*w*.175
    B(x,.07*h,.112,.044,.038,.112,dunkel)
    if(motiv==='tau'){
     k.halo(...pos(x,.07*h-.103,.142),Math.min(.225,w*.133),.268,.15,j%2?putz:0xbd5029,0,0,a)
    }else if(j!==1){
     B(x,.07*h-.101,.14,.061,.204,.034,j%2?bernstein:putz)
     B(x,.07*h-.223,.145,.11,.064,.046,j%2?braun:dunkel)
    }
   }
  }else if(motiv==='sicherung'||motiv==='flug'){
   for(let i=0;i<4;i++)B((i-1.5)*w*.168,-.47*h,.077,w*.112,.027,.029,i===1?0xf36b41:0x93d7bb,12)
  }
 }
 // Flache Einbauten sitzen wie der Rahmen am geprüften Träger. Bei
 // Wohnmöbeln nimmt das Brett nur den oberen Rand über dem Bild ein.
 if(b.einbau==='Bücherbrett'){
  B(0,h*.5+.076,.107,w-.022,.048,.205,braun,19)
  for(let i=0;i<9;i++){
   const hoch=.167+.046*(i%3)
   B((i-4)*.138,h*.5+.1+hoch/2,.107,.125,hoch,.157,[0x294663,0x923d2d,0x31564c,0xb88753][i%4],14)
  }
 }else if(b.einbau==='Bademantel'){
  B(-w*.322,-.28,.162,.299,.747,.112,0xc1cac6,14)
  for(const i of [-1,1])B(-w*.322+i*.162,-.223,.163,.088,.524,.105,putz,14)
  B(-w*.322,-.348,.217,.334,.05,.031,0x85958b,14)
 }else if(b.einbau==='Gegensprechanlage'){
  B(0,-h*.5-.16,.073,.811,.317,.142,dunkel,6)
  for(let i=0;i<4;i++)B(-.211,-h*.5-.077-i*.044,.151,.264,.023,.017,stahl)
  for(const i of [-1,0,1])B(.167+i*.097,-h*.5-.157,.164,.063,.078,.046,i?putz:0xed7943,12)
 }else if(b.einbau==='Bühnenvorhang'){
  B(0,h*.49,.139,w,.054,.183,stahl,6)
  for(const i of [-1,1])for(let j=0;j<3;j++)
   B(i*(w*.5-.047-j*.061),-.027,.125+(j%2)*.073,.077,h+.039,.092,j%2?0x823632:0x542429,14)
 }
 if(!bild&&b.y-r.y+h/2+.1<r.h){
  B(0,h/2+.041,.08,w*.78,.066,.162,dunkel)
  B(0,h/2+.003,.123,w*.69,.022,.071,bernstein,12)
 }
}
