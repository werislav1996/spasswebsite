// Muster, Teppiche, Fensteraussicht und Grate des Berner Oberlands.
// Alle Flächen entstehen einmal beim Laden. Kein Abruf externer Bilder.
export function materials(){
 const T=globalThis.THREE, maps=new Map()
 function canvas(id,w,h,draw,light=false,transparent=false){
   if(maps.has(id))return maps.get(id)
   const image=document.createElement('canvas')
   image.width=w;image.height=h
   const c=image.getContext('2d')
   let seed=719
   const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
   function rect(col,x,y,a,b){c.fillStyle=col;c.fillRect(x,y,a,b)}
   function dot(col,x,y,r,ry=r,rot=0){c.fillStyle=col;c.beginPath();c.ellipse(x,y,r,ry,rot,0,Math.PI*2);c.fill()}
   function path(col,xy){
     c.fillStyle=col;c.beginPath()
     for(let i=0;i<xy.length;i+=2)c.lineTo(xy[i],xy[i+1])
     c.fill()
   }
   function grad(height,...stops){
     const g=c.createLinearGradient(0,0,0,height)
     stops.forEach((s,i)=>g.addColorStop(i/(stops.length-1),s));return g
   }
   draw({c,w,h,rand,rect,dot,path,grad})
   const map=new T.CanvasTexture(image)
   map.anisotropy=4
   map.colorSpace=T.SRGBColorSpace
   const m=new (light?T.MeshBasicMaterial:T.MeshLambertMaterial)({map,transparent,depthWrite:!transparent})
   maps.set(id,m)
   return m
 }
 function lake(){
   return canvas('lake',1536,896,({c,w,h,rect,dot,path,grad,rand})=>{
     rect(grad(h,'#8ec9e0','#ffecd2','#fff6da','#8ac5bd'),0,0,w,h)
     for(let i=0;i<45;i++)dot('#fffce824',rand()*w,rand()*330,rand()*155+40,rand()*14+3)
     dot('#fffae0ae',1070,275,86)
     for(let j=0;j<5;j++){
       const peaks=[]
       for(let i=0;i<=18;i++){
         let x=i*w/18, y=443+Math.sin(i*.83+5*j)*45+j*48-rand()*65
         if(j===0)y-=100*Math.abs(Math.sin(i*.46+1.2))
         peaks.push(x,y)
       }
       path(['#a4b9c0','#8fa8ac','#719d97','#60988c','#507f70'][j],[0,h,...peaks,w,h])
       if(j===0)for(let i=2;i<peaks.length-2;i+=2){
         const x=peaks[i],y=peaks[i+1],l=peaks[i-1],r=peaks[i+3]
         if(y<l&&y<r){
           path('#fff5e1',[x-47,y+.55*(l-y),x,y,x+48,y+.56*(r-y),x+17,y+22,x+9,y+36,x-12,y+23])
           path('#d6e2df',[x,y,x+48,y+.56*(r-y),x+17,y+22,x+9,y+36])
         }
       }
       if(j>=2)for(let i=0;i<300;i++){
         let k=Math.floor(rand()*18)*2,f=rand(),x=peaks[k]+f*w/18,y=peaks[k+1]*(1-f)+peaks[k+3]*f
         dot(['','','#86ab94','#86a77e','#7b9f79'][j],x,y+14,5+rand()*12,10+rand()*13)
       }
     }
     rect(grad(h,'#87c3cb','#84bcbd','#b5dcd2'),0,621,w,h-621)
     for(let i=0;i<250;i++)rect('#fffbd373',rand()*w,624+rand()*130,rand()*120,rand()*3)
     path('#75965d',[0,h,0,670,250,683,470,740,820,760,1030,656,w,635,w,h])
     for(let i=0;i<22;i++){
       let x=rand()*w,y=725+rand()*154
       rect('#ffe4b4',x,y,43,30)
       path('#bb6b4a',[x-8,y,x+12,y-17,x+41,y-17,x+50,y])
       rect('#65695f',x+6,y+9,10,12)
       rect('#65695f',x+28,y+9,8,12)
     }
     for(let i=0;i<118;i++){
       const x=rand()*w, y=749+rand()*191, a=rand()*165+25
       for(let j=0;j<3;j++)path(['#386e62','#598164','#6d935b'][i%3],[x-a*.2,y-j*a*.25,x,y-(j*.25+.55)*a,x+a*.2,y-j*a*.25])
     }
     for(let i=0;i<49;i++){
       const x=i%2 ? rand()*280 : w-rand()*250
       dot(['#a3ba67','#87b588','#c6d789','#efd885'][i%4]+'a8',x,450+rand()*470,rand()*60+13)
     }
     // Leichter Dunst hält die entfernte Silhouette ruhig, auch hinter den Ohren.
     c.save()
     c.filter='blur(3.8px)'
     c.drawImage(c.canvas,0,0)
     c.restore()
     rect(grad(h,'#ffefdb1a','#fff2d92b','#ffefcc5c'),0,0,w,h)
   },true)
 }
 function floor(kind){
   return canvas('floor'+kind,1536,1280,({w,h,rect,dot,rand,c})=>{
     if(kind==='wood'||kind==='oak'){
       rect('#ab7854',0,0,w,h)
       for(let i=0;i<20;i++)for(let x=-((i%3)*142);x<w;x+=426){
         const y=i*64
         rect((kind==='wood'?['#d7a375','#e7b482','#dca777','#e3b183','#dfaa7a']:['#ce9769','#c08f62','#c49667','#bc8758','#d3a076'])[Math.floor(rand()*5)],x+1,y+1,424,62)
         rect('#fae4bf80',x+1,y+1,424,2)
         for(let k=0;k<63;k++){
           const start=x+rand()*259, level=y+2+rand()*58, span=rand()*160
           c.beginPath();c.strokeStyle=k%2?'#fff5c421':'#88502120'
           c.moveTo(start,level);c.bezierCurveTo(start+span*.2,level+5,start+span*.8,level-5,start+span,level);c.stroke()
         }
         if(rand()<.28)dot('#713d2027',x+20+rand()*367,y+15+rand()*35,10,1.8)
       }
     }else if(kind==='grass'){
       rect('#84ac6a',0,0,w,h)
       for(let i=0;i<38000;i++)dot(i%2?'#dbeb8566':'#285c4430',rand()*w,rand()*h,rand()*12+1,2,rand()*3.14)
     }else {
       rect('#e2dcd0',0,0,w,h)
       for(let x=0;x<w;x+=128)for(let y=0;y<h;y+=128){
          rect(kind==='aqua'?((x+y)%256?'#a7cfc8':'#afd4cd'):((x+y)%256?'#f8dfbc':'#eacfae'),x+2,y+2,124,124)
          if(kind==='honey')for(let j=0;j<4;j++)dot('#c28b6288',x+64+Math.cos(j*1.57)*12,y+64+Math.sin(j*1.57)*12,9,4,j*1.57)
       }
     }
     const v=c.createRadialGradient(w/2,h/2,250,w/2,h/2,w*.67)
     v.addColorStop(0,'#724a2200');v.addColorStop(1,'#6c3a224d')
     rect(v,0,0,w,h)
   })
 }
 function woven(kind){
   return canvas(kind,1024,512,({c,rect,w,h,rand,dot,path})=>{
     const [bg,thread,border]={
       knit:['#f6d7a8','#fff4da','#ca8d63'],
       rug:['#db906a','#f8d4a6','#a95542'],
       cotton:['#86afa9','#f4efd2','#628e89'],
       moss:['#b7c9a5','#e3eccd','#8fa884'],
       berry:['#dca4a3','#f6d2bd','#ad737c'],
       sage:['#799e88','#f3e6be','#597860'],
       terracotta:['#ce7951','#ffe2af','#a94d38']
     }[kind]
     rect(bg,0,0,w,h)
     if(kind==='knit'){
       for(let x=0;x<w;x+=18)for(let y=0;y<h;y+=12){
         const j=x+.58*Math.sin(y*.15),k=y+.4*Math.sin(j*1.3)
         dot('#af6c3958',j+6,k+5,7.1,3.6,.92);dot('#b87d4f46',j+12,k+5,7.1,3.6,-.92)
         dot('#fff0cfbf',j+6,k+3.6,6.7,2.7,.94);dot('#fff6dcc2',j+12,k+3.6,6.7,2.7,-.94)
       }
       for(let j=0;j<11;j++){
         const fold=c.createLinearGradient(j*98,0,j*98+86,9)
         fold.addColorStop(0,'#bd855427');fold.addColorStop(.4,'#fff8ce3d');fold.addColorStop(1,'#e1963600')
         rect(fold,j*98,0,88,h)
       }
       for(const x of [19,35,888,894,975,990])rect(x===894?border:thread,x,0,x===894?32:6,h)
     }else if(kind==='sage'||kind==='terracotta'){
       for(const x of [82,121,887,923]){
         rect(thread,x,0,9,h)
         rect(border,x+10,0,4,h)
       }
       const leaf=kind==='sage'
       for(let j=0;j<5;j++){
         const cx=259+j*123,cy=262+41*Math.cos(j*Math.PI)
         for(let k=0;k<8;k++){
           const a=k*.785
           dot(thread+'ba',cx+31*Math.cos(a),cy+21*Math.sin(a),leaf?21:14,leaf?7:9,a)
         }
         dot(leaf?border:thread,cx,cy,9)
       }
       for(let j=0;j<35;j++)for(const y of [72,441])rect(thread+'af',175+19*j,y,10,3)
     }else{
       c.lineWidth=7;c.strokeStyle=border;c.strokeRect(12,12,w-24,h-24)
       c.strokeStyle=thread;c.lineWidth=3;c.strokeRect(23,23,w-46,h-46)
       for(let x=58;x<w-35;x+=70)for(let y=57;y<h-35;y+=66){
         if((x+y)%4){
           for(let i=0;i<4;i++)dot(thread+'99',x+10*Math.sin(i*1.57),y+10*Math.cos(i*1.57),6,10,-i*1.57)
           dot(bg,x,y,4)
         }else path(border+'73',[x-6,y,x,y-8,x+6,y,x,y+8])
       }
     }
     for(let i=0;i<28000;i++)rect(i%2?'#fff9ec3d':'#4c3e3421',rand()*w,rand()*h,rand()*4+1,1)
   })
 }
 function shade(kind) {
   return canvas(kind,256,256,({c,rect,dot})=>{
     if(kind==='sunlight'){
       c.shadowColor='#ffdfa3';c.shadowBlur=16
       for(let i=0;i<3;i++)for(let j=0;j<2;j++)rect('#fff1b4bb',4+i*84,10+j*125,76,114)
     }else{
       const gradient=c.createRadialGradient(128,128,10,128,128,126)
       const col=kind==='halo'?'#ffd887':'#4a2d21'
       gradient.addColorStop(0,col+'98');gradient.addColorStop(.6,col+'44');gradient.addColorStop(1,col+'00')
       dot(gradient,128,128,128)
     }
   },true,true)
 }
 function art(i){
   return canvas('print'+i,384,512,({rect,dot,path,rand})=>{
     const colors=[['#fcdda3','#de8652','#638d8e','#345959'],['#ffe8c9','#eba36d','#899d66','#426355'],['#f8ded7','#db8480','#a3033166','#5f5460']][i%3]
     rect(colors[0],0,0,384,512)
     dot(colors[1],202,134,76)
     path(colors[2],[0,415,0,250,112,126,196,264,279,196,384,294,384,451])
     path('#fff8e3',[65,178,112,126,148,185,109,163,91,190])
     dot(colors[3],150,450,370,149,-.26)
     for(let j=0;j<27;j++)dot('#fff2c980',rand()*384,389+rand()*125,3)
   })
 }
 function gallery(i){
   return canvas('gallery'+i,512,576,({c,w,h,dot,rect,path,grad,rand})=>{
     if(i===0){
       rect(grad(h,'#d36654','#ffd88c','#fecba6'),0,0,w,h)
       dot('#fff2c0',325,164,83)
       path('#ae676c',[0,369,114,218,159,249,275,108,399,283,458,213,512,258,512,576,0,576])
       path('#ffeddb',[198,204,275,108,354,220,289,185,276,201,255,176])
       path('#704756',[0,284,131,374,279,326,370,384,512,307,512,576,0,576])
       for(let j=0;j<36;j++){
         const x=rand()*w,y=423+87*rand(),size=rand()*129
         path('#314849',[x-size*.29,y,x,y-size,x+size*.29,y])
       }
       dot('#284144',216,560,424,107,-.1)
     }else if(i===1){
       rect(grad(h,'#4285a4','#f2dfc5','#a4d3dc'),0,0,w,h)
       dot('#fff0c7',144,149,61)
       for(let j=0;j<22;j++)dot('#f8f2e588',w*rand(),rand()*188,rand()*83,rand()*12)
       path('#548388',[0,238,102,271,145,256,252,309,389,254,435,263,512,217,512,349,0,355])
       rect('#327786',0,314,w,263)
       for(let n=0;n<151;n++)rect('#bfe6dd66',rand()*w,315+rand()*261,6+rand()*92,rand()*5)
       rect('#234556',282,158,5,256)
       path('#fff3db',[273,153,159,380,273,380])
       path('#d67756',[298,210,298,380,372,380])
       path('#402e32',[142,395,395,395,357,439,186,439])
       for(let n=0;n<13;n++)rect('#ffefcfa6',123+rand()*213,427+rand()*31,rand()*74,3)
     }else if(i===2){
       rect(grad(h,'#272c51','#59587c','#efac89'),0,0,w,h)
       for(let j=0;j<120;j++)dot('#ffe8ba99',rand()*w,rand()*362,1+rand()*2)
       dot('#ffe9a2',339,137,88)
       dot('#414568',309,115,72)
       for(let j=0;j<9;j++){
         const x=j*61,y=393+rand()*97
         rect('#24283f',x,y,68,211)
         path('#24283f',[x,y,x+28,y-46,x+68,y])
         rect('#ffd88b',x+11,y+22,12,20)
       }
       dot('#191f31',218,415,77,139)
       dot('#191f31',218,261,68,61)
       path('#191f31',[155,259,152,176,212,231,274,167,282,255])
       c.lineCap='round';c.beginPath();c.moveTo(210,520);c.bezierCurveTo(389,584,425,404,345,425);c.lineWidth=34;c.strokeStyle='#191f31';c.stroke()
       rect('#191f31',0,533,w,43)
     }else if(i===3){
       rect(grad(h,'#f5e7be','#d9edc9','#adc18a'),0,0,w,h)
       for(let n=0;n<24;n++){
         const x=rand()*w,y=80+rand()*389
         c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x+64,397,x-34,h);c.lineWidth=7;c.strokeStyle='#63855c';c.stroke()
         for(let j=0;j<7;j++)dot(n%3===0?'#d36745':'#fffcdf',x+19*Math.cos(j*.898),y+19*Math.sin(j*.898),21,10,j*.898)
         dot('#dc9e32',x,y,13)
       }
     }else{
       rect(grad(h,'#d8969a','#fce1b2','#ffd4bb'),0,0,w,h)
       dot('#fff1bb',327,172,101)
       rect('#fbe1be',0,171,512,15);rect('#fbe1be',164,0,16,512)
       dot('#575561',262,536,179,209)
       path('#565563',[117,296,105,113,232,217,285,217,411,112,403,290])
       path('#aa777c',[130,212,124,155,188,218,323,219,390,153,381,224])
       dot('#686774',260,310,176,136)
       for(const s of [-1,1]){
         dot('#e9a441',258+s*73,289,36,31)
         dot('#302534',258+s*73,288,15,31)
         dot('#fff1d1',248+s*73,273,7)
         dot('#8c8990',259+s*33,358,41,33)
         for(let n=0;n<3;n++)rect('#efe9ddaa',s<0?26:320,353+13*n,175,2)
       }
       path('#352638',[236,335,279,335,258,357])
       rect('#b9665a',0,525,w,51)
       for(const x of [162,355])dot('#85808a',x,517,52,38)
     }
     for(let j=0;j<12600;j++)rect(j%2?'#fff4d91a':'#35213914',rand()*w,rand()*h,2,2)
   })
 }
 function label(index){
   const captions=['LACHS','POULET','FORELLE','SAUCE','KNUSPER','FISCHLI','QUELLE']
   return canvas('dose'+index,384,288,({c,rect,path,dot,w,h})=>{
     const color=['#cb604c','#c68b36','#4d9696','#9a5772','#448473','#7b7aaa','#4695ad'][index]
     rect(color,0,0,w,h)
     rect('#ffedbe',0,0,w,14)
     rect('#ffedbe',0,h-14,w,14)
     dot('#fff4d9',192,89,87,56)
     if(index===6){
       path(color,[192,50,220,97,164,97])
       dot(color,192,96,28)
       dot('#ffffed',182,96,5)
     }else{
       dot(color,185,90,39,21)
       path(color,[209,90,243,65,243,115])
       dot('#fff5de',169,86,5)
     }
     c.fillStyle='#fff3d6';c.textAlign='center';c.font='900 55px Arial,sans-serif'
     c.fillText(captions[index],192,209)
     c.font='bold 26px Arial,sans-serif';c.fillText('TED  •  N° '+(index+1),192,249)
   })
 }
 return {lake,floor,woven,shade,art,gallery,label,dispose(){for(const m of maps.values()){m.map.dispose();m.dispose()}}}
}
