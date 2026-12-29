import {headline,editionOf,caption,evidencePrint} from './satzspiegel.js'
import {labPose} from './labor.js'
import {COPIES,botenZeit} from './layout.js'
const ink='#141517',red='#bf241f',white='#f4f0df',gray='#a7a699'
function canvas(w,h){const c=document.createElement('canvas');c.width=w;c.height=h;return c}
function label(ctx,str,x,y,size,color=ink,max=2000,font='Block'){
 ctx.font=(font==='Block'?'':'bold ')+size+'px '+font;ctx.fillStyle=color;ctx.fillText(str,x,y,max)
}
function rect(c,x,y,w,h,k){c.fillStyle=k;c.fillRect(x,y,w,h)}
function poly(c,k,...xy){c.beginPath();for(let i=0;i<xy.length;i+=2)c.lineTo(xy[i],xy[i+1]);c.closePath();c.fillStyle=k;c.fill()}
function head(ctx,img,x,y,w){ctx.save();ctx.filter='grayscale(100%) contrast(142%)';ctx.drawImage(img,x,y,w,w*img.height/img.width);ctx.restore()}
function dither(c,w,h){
 c.save();c.globalAlpha=.17
 for(let y=0;y<h;y+=6)for(let x=0;x<w;x+=6){rect(c,x+(y%12?3:0),y,1.5,1.5,ink)}
 c.restore()
}
export async function loadCast(){
 const images={}
 await Promise.all(['martin','lara','diana','ted'].map(async name=>{
  const i=new Image();i.src='../assets/cast/'+name+'.webp';await i.decode();images[name]=i
 }))
 await document.fonts.load('64px Block');return images
}
export function negative(images){
 const image=canvas(1200,640),c=image.getContext('2d')
 rect(c,0,0,1200,640,'#706e69')
 for(let i=0;i<20;i++){
  rect(c,0,i*32,1200,2,ink)
  for(let x=(i%2)*60;x<1200;x+=120)rect(c,x,i*32,2,32,ink)
 }
 rect(c,0,520,1200,120,gray);poly(c,ink,0,590,1200,545,1200,570,0,631)
 for(let i=0;i<2;i++){
  const x=i?780:35;rect(c,x,0,43,520,ink);rect(c,x+8,0,6,520,gray)
 }
 for(const [x,y,r] of [[185,153,122],[185,153,109]]){
  c.fillStyle=r===122?ink:white;c.beginPath();c.arc(x,y,r,0,2*Math.PI);c.fill()
 }
 c.save();c.translate(185,153)
 for(let i=0;i<12;i++){rect(c,-3,-99,6,12,ink);c.rotate(Math.PI/6)}
 rect(c,-5,-90,10,95,ink);c.rotate(Math.PI*5/6);rect(c,-6,-58,12,63,ink);c.restore()
 // Schräg stehende Schnittkante und Rückenstütze des Pappkameraden.
 poly(c,ink,380,289,414,300,340,567,260,579)
 poly(c,white,361,227,486,203,537,260,552,411,511,420,545,539,568,554,566,581,303,581,306,545,338,531,338,381,302,392,306,255)
 poly(c,ink,373,226,461,213,511,247,537,391,497,399,485,336,482,430,514,535,551,552,547,565,437,565,415,422,391,549,405,565,314,565,321,542,349,523,356,346,339,384,313,375,318,267)
 poly(c,'#a8a69e',374,222,463,218,497,256,473,398,356,395,337,253)
 rect(c,391,244,8,151,ink);rect(c,366,307,95,12,white)
 head(c,images.martin,331,55,167);label(c,'PAPPE   //   1 : 1',359,578,13,ink,155,'monospace')
 c.fillStyle=ink;c.beginPath();c.ellipse(651,481,69,87,0,0,7);c.fill()
 head(c,images.ted,570,342,157)
 rect(c,596,477,107,17,red);rect(c,640,475,11,20,white);rect(c,657,475,11,20,white)
 c.setLineDash([6,7]);c.strokeStyle=white;c.lineWidth=3;c.beginPath();c.moveTo(652,496);c.lineTo(652,566);c.stroke();c.setLineDash([])
 // Messingmaske, gefaltete Druckfahnen und der unbeschnittene Beleg.
 poly(c,ink,836,565,857,254,931,203,1039,196,1117,254,1180,601,1096,586,1079,632,991,618,933,637,924,577)
 for(let i=0;i<8;i++)poly(c,i%2?gray:white,997,221,840+i*42,574,854+i*42,602)
 poly(c,'#c3a776',906,93,1052,91,1031,204,989,244,929,204)
 poly(c,ink,885,121,1062,126,1040,156,946,151)
 rect(c,935,134,32,7,white);rect(c,995,136,25,7,white)
 for(let i=0;i<5;i++)rect(c,959+i*10,181,4,27,ink)
 poly(c,ink,902,33,1038,52,1055,109,1102,123,1100,136,859,107,900,90)
 poly(c,red,901,72,1052,95,1054,109,901,90)
 c.save();c.translate(744,308);c.rotate(-.064)
 rect(c,4,6,430,223,ink);rect(c,0,0,430,223,white);rect(c,0,0,430,45,red)
 label(c,'ORIGINAL  /  ÜBERWEISUNG',13,35,37,white,403)
 label(c,'VON   RENTENKASSE NACHTSCHICHT',13,77,21,ink,404,'monospace')
 label(c,'AN   KORREKTOR AG',13,122,43,ink)
 label(c,'CHF  3 480 000.–',13,171,47,ink)
 label(c,'Freigabe / Leitung Werkschutz',13,205,20,red,287,'monospace')
 label(c,'19.12.26',325,205,18,ink,94,'monospace')
 c.restore();dither(c,1200,640)
 return image
}
export function front(images,photo,final=false,s=null,hole=false){
 const page=canvas(800,1024)
 compose(page,images,photo,final,s?.flags,s?.stats,hole)
 return page
}
function compose(page,images,photo,final,f,stats,hole){
 const c=page.getContext('2d')
 rect(c,0,0,800,1024,white)
 label(c,'ZÜRICH-WEST    •    SAMSTAG, 19. DEZEMBER 2026',26,37,20,ink,550,'monospace')
 label(c,final?'05:00  /  EXTRA':'04:47  /  VORAB',591,37,20,ink,186,'monospace')
 rect(c,25,51,750,7,ink);label(c,'MORGENROT',22,174,152,ink,754)
 rect(c,24,191,752,5,ink)
 const [title,second]=final?headline(f):['MARTIN STIRBT','UM FÜNF']
 page.setAttribute('aria-label','Morgenrot · '+title+' '+second)
 label(c,title,20,321,132,ink,755);label(c,second,21,428,120,red,753)
 if(!final){
  c.save();c.translate(517,393);c.rotate(-.11);c.strokeStyle=red;c.lineWidth=6;c.strokeRect(-7,-45,259,58)
  label(c,'PROBEDRUCK',0,0,49,red,244);c.restore()
 }
 if(final)evidencePrint(c,images,photo,f)
 else{
  c.drawImage(photo,0,0,751,640,26,452,476,390)
  label(c,'UNFALL BEI',519,490,45,ink,250);label(c,'DER FLUCHT?',519,539,45,ink,250)
  label(c,'Der Werkschutz',520,579,26,ink,240,'Georgia')
  label(c,'gibt bekannt, der',520,612,26,ink,240,'Georgia')
  label(c,'Verdächtige sei',520,645,26,ink,240,'Georgia')
  label(c,'um fünf Uhr im',520,678,26,ink,240,'Georgia')
  label(c,'Druckhaus ums',520,711,26,ink,240,'Georgia')
  label(c,'Leben gekommen.',520,744,26,ink,240,'Georgia')
  label(c,'◷   05:00 UHR',519,816,44,red,247)
 }
 rect(c,25,859,750,6,ink)
 if(stats){
  const a=stats,time=Math.floor(a.seconds.reduce((x,y)=>x+y,0))
  label(c,'DIE NACHT IN ZAHLEN',25,926,60,ink,439)
  label(c,Math.floor(time/60)+' MIN  '+time%60+' SEK',515,926,52,red,258)
  const count=(n,sing,plur)=>n+' '+(n===1?sing:plur)
  const data=[count(a.shots,'Schuss','Schüsse'),count(a.kills,'Abschuss','Abschüsse'),
   count(a.ko,'Griff','Griffe'),count(a.alarms,'Alarm','Alarme'),
   f?.archiv?'Tonaufnahme gesichert':f?.postTed?'Teds Durchschlag':'Druck frei']
  label(c,data.join('   •   '),26,985,36,ink,744)
 }else{
  label(c,final?caption(f):'NACHTSCHICHT VERLIERT IHRE RENTEN',25,917,44,ink,750)
  for(let i=0;i<4;i++)for(let j=0;j<11;j++)rect(c,26+i*191,937+j*5,176-(j*7+i*2)%29,2,gray)
 }
 if(hole){
  c.font='132px Block';const x=20+(c.measureText('MARTIN ST').width+c.measureText('I').width*.5)*Math.min(1,755/c.measureText(title).width)
  for(let j=0;j<2;j++){
   c.save();c.translate(x,274);if(j)c.globalCompositeOperation='destination-out'
   const a=[];for(let k=0;k<32;k++){const r=j?21+4*Math.cos(k*7):28+18*Math.cos(k*11);a.push(Math.cos(k*.19635)*r,Math.sin(k*.19635)*r)}
   poly(c,j?ink:'#635342',...a);c.restore()
  }
 }
}
export function paperScene(scene,pages,photo,images){
 const T=globalThis.THREE
 const maps=new Map()
 const sheet=(img,x,y,z,w,h)=>{
  const tex=maps.get(img)||new T.CanvasTexture(img);maps.set(img,tex);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4
  const o=new T.Mesh(new T.PlaneGeometry(w,h,8,8),new T.MeshBasicMaterial({map:tex,side:T.DoubleSide,alphaTest:.5}))
  o.rotation.x=-Math.PI/2;o.position.set(x,y,z);scene.add(o);return o
 }
 const underline=new T.Mesh(new T.BoxGeometry(.286,.004,.012),new T.MeshBasicMaterial({color:0xc91d18}))
 underline.name='Markierter Beleg';scene.add(underline)
 const lab=sheet(photo,85,5.958,26,1.94,1.08),stack=sheet(pages[0],15.79,1.064,74,.58,.745)
 const good=sheet(pages[1],15.79,1.069,74,.58,.745),plate=sheet(pages[1],89,6.019,29,.49,.65)
 const slot=scene.getObjectByName('Druckplatte 02')
 if(slot){
  const proof=sheet(pages[1],0,0,0,.76,1.09)
  proof.rotation.x=0;slot.add(proof)
 }
 for(let i=0;i<COPIES;i++){
  const pack=scene.getObjectByName('Versandpaket '+i)
  if(pack)pack.add(sheet(pages[1],0,.095,0,.672,.807))
 }
 // Auf der letzten Fahrt ersetzt die Redaktion auch die Schauauslage am Kiosk.
 const schaukasten=sheet(pages[0],72.98,1.45,81.083,.77,.99)
 schaukasten.rotation.set(0,Math.PI,0)
 const prints=[]
 for(let i=0;i<11;i++){
  const o=sheet(pages[1],15.749,1.29,72.52+i*.38,.323,.435)
  o.rotation.set(0,Math.PI/2,.01*i);prints.push(o)
 }
 for(let i=0;i<5;i++)if(i!==2){
  const o=sheet(pages[1],15.768,2.2,72.67+i*.86,.652,.791)
  o.rotation.set(0,Math.PI/2,(i-2)*.04);prints.push(o)
 }
 // Platte, Pakete und Auslage haben denselben Druckbogen und dieselbe Textur.
 // Nur bei einem Wechsel des Motivs wird das vorhandene Canvas neu gesetzt.
 let printed=0
 return s=>{
  const key=editionOf(s.flags)+(s.flags.tour&&s.flags.postTed?4:0)
  if(printed!==key){
   compose(pages[1],images,photo,true,s.flags)
   maps.get(pages[1]).needsUpdate=true
   printed=key
  }
  schaukasten.material.map=maps.get(pages[botenZeit(s)>=0?1:0])
  const cover=maps.get(pages[s.flags.started?1:0])
  for(const o of prints)o.material.map=cover
  const pose=labPose(s)
  lab.position.z=pose.labZ;lab.rotation.z=Math.PI
  underline.visible=pose.stroke>0
  underline.scale.x=pose.stroke;underline.position.set(84.425+.143*pose.stroke,5.966,pose.labZ-.183)
  plate.visible=!!s.flags.proof&&!s.flags.plate;plate.position.set(pose.plateX,6.019,pose.plateZ)
  stack.visible=!s.flags.started;good.visible=!!s.flags.started
  stack.rotation.x=-Math.PI/2+Math.sin(s.t*3)*.046
 }
}
