import {achse} from './swiss-fuhrpark.js'
import {antrieb} from './swiss-strassenantrieb.js'
import {angle,clamp,face} from './space.js'
const B=0x111719,K=0x27302f,S=0x495755,E=0x99a69b,L=0xe9e4ce,G=0xefb651,mint=0x2ed9bd
const PI=Math.PI,R=PI*.5

export function stand(k,art){
 const gruppe=k.begin(),{box:b,cyl:c,wire}=k
 gruppe.name='Bedienstand · '+art
 if(art==='car'){
  k.halo(0,0,0,.435,.435,.428,B)
  c(0,0,0,.136,.071,.136,K,6,R)
  b(0,-.105,0,.046,.166,.036,E,0)
  b(0,.184,.017,.022,.061,.025,G)
  b(0,.007,.042,.064,.026,.012,L)
  // Der Griff dreht mit dem Lenkrad. Die Ellenbogen bleiben unten
  // und stützen sich jeweils auf der eigenen Seite des Fahrers ab.
  for(const a of [-1,1]){
   b(a*.108,-.018,0,.182,.041,.043,K,6,0,0,a*.115)
   b(a*.188,.013,.021,.084,.119,.084,0x684635,0,.15,0,a*.32)
   for(let j=0;j<4;j++)b(a*(.168+j*.005),.049-j*.023,.057,.054,.02,.033,0xb67b58,0,0,0,a*.12)
   b(a*.146,.033,.059,.073,.034,.035,0xd09677,0,0,0,-a*.61)
   b(a*.198,-.045,.054,.108,.055,.103,0x384546,7,.74,0,a*.221)
  }
  k.end()
  const arme=[]
  for(const side of [-1,1]){
   const arm=k.begin()
   gruppe.add(arm)
   c(0,0,0,.113,1,.113,K,7)
   c(0,.356,0,.118,.094,.118,0x626d63,6)
   k.end();arme.push({arm,side})
  }
  const T=globalThis.THREE,oben=new T.Vector3(0,1,0),delta=new T.Vector3()
  gruppe.fuehren=(v,camera,options)=>{
   const f=antrieb(v),nabe=achse(v,-.46,-1.326,1.279+(options.motion?0:f.hub))
   const lenkung=v.steer*.84
   gruppe.position.set(nabe.x,nabe.y,nabe.z)
   gruppe.rotation.set(-.153,-v.yaw,-lenkung,'YXZ')
   gruppe.scale.setScalar(.729)
   for(const {arm,side} of arme){
    const x=side*.198,y=-.041
    delta.set(side*.292,-.252,.326).applyAxisAngle(arm.position.set(0,0,1),lenkung)
    delta.x-=x;delta.y-=y;delta.z-=.051
    arm.position.set(x,y,.051).addScaledVector(delta,.5)
    arm.scale.y=delta.length();arm.quaternion.setFromUnitVectors(oben,delta.normalize())
   }
  }
 }else{
  // Umlaufende Gummidichtung, prismatisches Okular, matte Schraubenköpfe
  // und zwei Griffe. Die Strichplatte bleibt frei in der Mitte.
  for(const a of [-1,1]){
   b(0,a*.336,-.475,1.319,.109,.146,K,7)
   b(0,a*.286,-.483,1.203,.024,.075,B,6)
   b(0,a*.299,-.442,1.13,.012,.012,E,6)
   b(a*.588,0,-.464,.153,.719,.156,K,7)
   b(a*.519,0,-.477,.027,.54,.079,B,6)
   for(const n of [-1,1]){
    b(a*.484,n*.258,-.467,.231,.108,.115,K,7,0,0,-a*n*.65)
    b(a*.464,n*.237,-.46,.181,.023,.093,B,6,0,0,-a*n*.65)
    c(a*.476,n*.271,-.401,.023,.021,.023,E,6,R)
   }
   b(a*.314,-.254,-.405,.124,.117,.086,S,6,-.3)
   for(let j=-1;j<=1;j++){
    b(a*.31+j*.03,-.215,-.354,.022,.017,.014,B)
    b(a*.31+j*.03,-.214,-.346,.014,.007,.01,j===1?G:mint,12)
   }
   wire(a*.211,-.314,-.348,a*.201,-.201,-.363,.046,B)
   c(a*.201,-.195,-.363,.041,.019,.041,a<0?mint:G,12)
  }
  k.end()
  const blende=k.begin()
  gruppe.add(blende)
  b(0,-.302,-.441,.372,.155,.212,B,6)
  c(0,-.301,-.493,.237,.291,.237,S,6,R)
  for(let j=0;j<5;j++)c(0,-.301,-.413-j*.04,.246,.024,.246,j%2?E:K,6,R)
  b(0,-.166,-.516,.087,.018,.108,K,6)
  b(0,-.155,-.523,.009,.006,.094,G,12)
  k.end()
  gruppe.fuehren=(v,camera,options)=>{
   const a=antrieb(v)
   gruppe.position.copy(camera.position);gruppe.quaternion.copy(camera.quaternion)
   gruppe.scale.set(1,1,1)
   gruppe.visible=a.glas<.987
   blende.position.z=(options.motion?.023:.097)*v.pull
   blende.position.y=(options.motion?0:a.nicken)*.245
   blende.rotation.x=-.11*v.pitch
  }
 }
 gruppe.visible=false
 return gruppe
}
export function richtskala(ctx,v,basis,s,distanz,bild){
 const {width:w,height:h}=bild??ctx.canvas,x=w/2,y=h/2,a=antrieb(v).glas
 ctx.save()
 if(a>.02){
  ctx.fillStyle='rgba(9,16,17,'+.91*a+')'
  ctx.beginPath();ctx.rect(0,0,w,h)
  ctx.arc(x,y,h*(.495+.61*(1-a)),0,PI*2,true);ctx.fill('evenodd')
  ctx.strokeStyle='rgba(228,225,190,'+.47*a+')';ctx.lineWidth=.8
  ctx.beginPath();ctx.arc(x,y,h*.465,0,PI*2);ctx.stroke()
  for(let j=-10;j<=10;j++){
   if(Math.abs(j)<3)continue
   ctx.fillStyle='#eae3b8bd';ctx.fillRect(x+j*h*.033,y-1,1,j%5?5:11)
  }
 }
 ctx.textBaseline='middle';ctx.font='bold '+Math.round(basis*.95)+'px monospace'
 const rel=Math.round(angle(v.turret-v.yaw)*180/PI),u=basis*.87
 const kanone=v.secondary?v.zweitwaffe:v,mg=v.secondary?v:v.zweitwaffe
 const rest=kanone?.reload||0,oben=y-h*.33
 ctx.textAlign='center'
 function feld(text,X,Y,breite,farbe,stand){
  const b=Math.min(w*.88,u*breite)
  ctx.fillStyle='#101b1be8';ctx.fillRect(X-b/2,Y-u,b,1.9*u)
  ctx.fillStyle=farbe;ctx.fillText(text,X,Y,b-u)
  if(stand!==undefined)ctx.fillRect(X-b/2,Y+u*.82,b*stand,2)
 }
 const zoom=[1,3,6][v.stufe??+v.zoom]
 const meter=distanz>=450?'450+':Math.round(distanz)
 feld((v.waerme?'IR':'TAG')+' '+zoom+'×   '+meter+' m   TURM '+(rel>0?'+':'')+rel+'°',x,oben,22,'#f0d390')
 const y0=y+h*.225
 feld(rest>.01?'LADEN '+rest.toFixed(1)+' s':'KANONE OK',x-4.9*u,y0,9.55,rest?'#ffce73':'#79f4cb',1-rest/2.6)
 feld(mg?.hot?'MG KÜHLT':'MG '+Math.round((mg?.heat||0)*100)+' %',x+4.9*u,y0,9.55,mg?.hot?'#ff624f':'#ffce73',mg?.heat||0)
 const aussen=s.sw.werk,flug=aussen?.flug,ziel=aussen?.ziel
 if(flug?.length||ziel?.length){
  feld(flug.length?'RAKETE IM ANFLUG':'WERFER ZIELT',x,y-h*.253,16,'#ff8068')
  for(const q of [...ziel,...flug]){
   const winkel=angle(face(v,q.dir?q:s.enemies[q.id])-v.turret)-R
   ctx.strokeStyle=q.dir?'#ff4b33':'#ffc555';ctx.lineWidth=4
   ctx.beginPath();ctx.arc(x,y,h*.21,winkel-.07,winkel+.07);ctx.stroke()
  }
 }
 for(const [k,text] of [['turmBis','TURM BLOCKIERT'],['motorBis','MOTORBRAND'],['ketteBis','KETTENSCHADEN']]){
  if(v[k]<=s.t||!v[k])continue
  feld(text+' '+(v[k]-s.t).toFixed(1)+' s',x,y+h*.292,17,'#ff8068')
  break
 }
 ctx.restore()
}

// Kleiner Spiegel mit eigenem Blick nach hinten. Er nimmt keine
// Fahrzeugdaten vorweg. Verdeckte Wagen verschwinden auch im Spiegel.
export function spiegel(scene,renderer){
 if(!renderer)return null
 const T=globalThis.THREE,kamera=new T.PerspectiveCamera(28,3.5,.06,207)
 const ziel=new T.WebGLRenderTarget(224,64,{depthBuffer:true})
 ziel.texture.repeat.x=-1;ziel.texture.offset.x=1
 const rahmen=new T.Mesh(new T.BoxGeometry(.286,.094,.031),new T.MeshBasicMaterial({color:0x11181b}))
 const glas=new T.Mesh(new T.PlaneGeometry(.266,.074),new T.MeshBasicMaterial({map:ziel.texture,toneMapped:false}))
 glas.position.z=.016;rahmen.add(glas);scene.add(rahmen)
 let zeit=-1
 return {update(s,v){
  rahmen.visible=!!v&&!v.look&&v.kind==='car'&&v.state==='fahrt'&&(!v.dach||(v.antrieb?.glas||0)<.19)
  if(!rahmen.visible)return
  const p=achse(v,-.13,-1.527,1.682)
  rahmen.position.set(p.x,p.y,p.z);rahmen.rotation.set(.067,-v.yaw-.145,0,'YXZ')
  if(s.t>=zeit&&s.t-zeit<1/12)return
  const alt=renderer.getRenderTarget(),q=achse(v,0,2.47,1.58)
  kamera.position.set(q.x,q.y,q.z);kamera.rotation.set(-.061,PI-v.yaw,0,'YXZ')
  zeit=s.t;rahmen.visible=false
  try{renderer.setRenderTarget(ziel);renderer.render(scene,kamera)}
  finally{renderer.setRenderTarget(alt);rahmen.visible=true}
 },dispose(){
  rahmen.removeFromParent();ziel.dispose()
  for(const q of [rahmen,glas]){q.geometry.dispose();q.material.dispose()}
 }}
}
