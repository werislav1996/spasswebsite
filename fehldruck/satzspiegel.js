// Die drei Sonderausgaben werden wie der Vorabzug aus dem wirklichen Negativ
// gesetzt. Die eingeschobenen Belege bedecken weder den Empfänger noch den Betrag.
const ink='#141517',red='#bf241f',stock='#f4f0df',blue='#243e57',carbon='#efc3b4'
const headlines=[
 ['MARTIN LEBT.','DIE RENTEN AUCH.'],
 ['DIE NACHTSCHICHT','HOLT IHR GELD.'],
 ['DAS FOTO','HAT EINE ZEUGIN.'],
 ['ACHTZIGTAUSEND','ZEUGEN.']
]
export const editionOf=f=>(f?.tour?1:0)+(f?.foto?2:0)
export const headline=f=>headlines[editionOf(f)]
export const caption=f=>[
 'Unbeschnittenes Foto überführt den Sicherheitschef',
 'Diana bringt die Belege persönlich zur Nachtschicht',
 'Lara veröffentlicht die Aufnahme unter ihrem Namen',
 'Laras Foto auf Seite eins, die Einspruchsfristen auf Seite zwei'
][editionOf(f)]

function panel(c,x,y,w,h,col=ink){
 c.fillStyle=col;c.fillRect(x,y,w,h)
}
function type(c,msg,x,y,size,w,col=ink,font='Block'){
 c.font=(font==='Block'?'':'bold ')+size+'px '+font
 c.fillStyle=col;c.fillText(msg,x,y,w)
}
function pen(c,col,w,path){
 c.strokeStyle=col;c.lineWidth=w;c.lineCap='round';c.lineJoin='round'
 c.stroke(new Path2D(path))
}
function paw(c,x,y){
 c.save();c.translate(x,y);c.rotate(.23)
 c.fillStyle=red
 for(const [u,v,r] of [[-17,-6,-.5],[-7,-16,-.14],[6,-17,.22],[17,-8,.47],[0,5,0]]){
  c.beginPath();c.ellipse(u,v,u?4.5:13,u?7:9,r,0,2*Math.PI);c.fill()
 }
 c.restore()
}
function signature(c,x,y,scale=1){
 c.save();c.translate(x,y);c.rotate(-.068);c.scale(scale,scale)
 // Eine durchgehende Federlinie mit hohem L und zurücklaufendem Ausstrich.
 pen(c,red,4.6,'M4 18 C36 8 61 -54 40 -47 C27 -43 37 4 7 14 Q15 8 37 16 Q48 20 64 4 C62 -8 37 12 46 17 Q51 20 65 3 Q55 32 79 4 L75 14 Q91 -5 94 4 Q94 8 105 3 C105 -5 85 18 95 18 Q101 18 109 4 Q102 27 133 7')
 pen(c,red,2.8,'M16 31 Q76 17 147 21 L93 27')
 c.restore()
}
function portrait(c,img,x,y,w,h,col){
 c.save()
 panel(c,x,y,w,h,col)
 c.beginPath();c.rect(x,y,w,h);c.clip()
 const scale=Math.min(w*.95/img.width,h*.86/img.height)
 c.translate(x,y)
 c.save();c.scale(w,h)
 c.fillStyle=ink
 c.fill(new Path2D('M0 1 L.1 .89 Q.14 .86 .39 .77 L.41 .72 H.59 L.61 .77 Q.85 .85 .9 .89 L1 1 Z'))
 c.fillStyle=col===stock?'#777570':'#b4b9b3'
 c.fill(new Path2D('M.26 .8 L.39 .76 L.5 .88 L.61 .76 L.74 .8 L.63 .96 L.55 .89 L.5 1 L.45 .89 L.37 .96 Z'))
 c.restore()
 c.filter='grayscale(100%) contrast(138%)'
 c.drawImage(img,(w-img.width*scale)/2,h*.015,img.width*scale,img.height*scale)
 c.restore()
}
function film(c,x,y,w,h){
 panel(c,x,y,w,h)
 const count=Math.floor(w/23),gap=w/count
 for(let i=0;i<count;i++)for(const v of [y+6,y+h-14])
  panel(c,x+gap*i+(gap-13)/2,v,13,8,stock)
}
function stamp(c,x,y,r){
 c.save();c.translate(x,y);c.rotate(-.176);c.scale(r,r)
 c.strokeStyle=red;c.lineWidth=4;c.strokeRect(-116,-41,232,82)
 c.strokeStyle=red;c.lineWidth=1.6;c.strokeRect(-110,-35,220,70)
 type(c,'TOUR  17',-98,22,63,196,red)
 c.restore()
}
function carbonCopy(c,ted){
 c.save();c.translate(518,458);c.rotate(.036)
 panel(c,6,7,246,371,ink)
 panel(c,0,0,246,371,carbon)
 for(let i=0;i<18;i++){
  c.beginPath();c.arc(10,i*20+13,3.5,0,Math.PI*2);c.fillStyle=ink;c.fill()
 }
 c.strokeStyle=blue;c.setLineDash([3,5]);c.beginPath();c.moveTo(20,0);c.lineTo(20,371);c.stroke();c.setLineDash([])
 type(c,'DURCHSCHLAG',31,44,42,205,blue)
 panel(c,31,53,201,3,blue)
 type(c,'ZÜRICH-WEST  /  05.00',33,79,16,197,blue,'monospace')
 type(c,'FAHRERLISTE',31,122,35,199,blue)
 type(c,'NACHTSCHICHT',31,149,25,195,blue)
 for(let j=0;j<5;j++){
  const y=162+20*j
  panel(c,32,y,200,1.1,blue);panel(c,32,y+4,11,11,blue)
  // Der Namensteil und die privaten Adressen bleiben abgedeckt.
  panel(c,48,y+4,71+j*11,10,blue)
  panel(c,188,y+4,43,10,blue)
 }
 panel(c,32,262,200,1,blue)
 panel(c,32,277,200,47,stock)
 stamp(c,137,283,.94)
 type(c,ted?'KURIER  /  TED':'ABFAHRT  /  05.00',32,353,17,ted?147:200,blue,'monospace')
 if(ted)paw(c,206,348)
 c.restore()
}
function delivery(c,images,photo,f){
 panel(c,25,452,748,389,ink)
 c.drawImage(photo,31,458,463,247)
 portrait(c,images.diana,31,710,107,125,'#d2d8d0')
 type(c,'DIANAS EXTRAFAHRT',151,757,43,333,stock)
 type(c,'Die erste Zeitung geht an',151,791,24,332,stock,'Georgia')
 type(c,'ihren Vater. Dann an alle.',151,820,24,332,stock,'Georgia')
 carbonCopy(c,f.postTed)
}
function witness(c,images,photo){
 // Die Bildnummer bleibt dieselbe wie am Leuchttisch.
 film(c,25,452,750,389)
 c.drawImage(photo,35,483,534,285)
 type(c,'09   ▶    MORGENROT     /     UNBESCHNITTEN',42,805,18,512,stock,'monospace')
 portrait(c,images.lara,581,483,184,215,stock)
 panel(c,581,698,184,111,stock)
 signature(c,593,752,1.08)
 type(c,'FOTO  /  LARA',602,798,20,143,ink,'monospace')
 c.save();c.translate(565,240);c.rotate(-.083)
 panel(c,0,0,185,70,ink)
 type(c,'NEG. 09',16,54,53,150,stock)
 c.restore()
}
function together(c,images,photo,f){
 panel(c,25,452,750,389,ink)
 // Der Durchschlag steht hinter dem aufgezogenen Kontaktabzug.
 c.save();c.translate(38,499);c.rotate(-.044)
 panel(c,0,0,710,326,carbon)
 for(let n=0;n<17;n++)panel(c,11,9+n*19,685,1,blue)
 c.restore()
 c.save();c.translate(49,485);c.rotate(-.042)
 panel(c,6,8,507,287)
 panel(c,0,0,507,287,stock)
 c.drawImage(photo,8,8,491,262)
 c.restore()
 c.save();c.translate(576,482);c.rotate(.061)
 film(c,0,0,172,330)
 portrait(c,images.lara,10,20,152,172,stock)
 panel(c,10,192,152,114,stock)
 signature(c,20,244,.91)
 type(c,'FOTO  /  LARA',22,290,19,127,ink,'monospace')
 c.restore()
 c.save();c.translate(42,749);c.rotate(-.023)
 panel(c,0,0,515,79,carbon)
 type(c,'FAHRERLISTE',10,40,40,201,blue)
 type(c,'DURCHSCHLAG',12,65,17,165,blue,'monospace')
 if(f.postTed)paw(c,229,48)
 stamp(c,382,35,.9)
 c.restore()
 c.save();c.translate(476,348);c.rotate(-.035)
 panel(c,0,0,291,75,ink)
 type(c,'SEITE  2   /   FRISTEN',14,55,46,263,stock)
 c.restore()
}
export function evidencePrint(c,images,photo,f){
 const edition=editionOf(f)
 if(edition===1)delivery(c,images,photo,f)
 else if(edition===2)witness(c,images,photo)
 else if(edition===3)together(c,images,photo,f)
 else c.drawImage(photo,0,0,1200,640,26,452,750,390)
}
