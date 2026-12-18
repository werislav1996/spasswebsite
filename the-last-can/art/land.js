import {ink,steel,light,gold,cyan,red,tau,cos,sin,abs,max,min,floor,Y,local,box,oval,path,line,txt,grad,glow,shade,plate,post,cog,star,beam,lamp,seed,canvas} from './paint.js'
import {relief} from './scenery.js'
const palettes=[
  ['#84af50','#aac65b','#547e42','#d9c878'],['#334251','#465c6a','#243243','#759498'],
  ['#a4c8d8','#e8f7fd','#92b9d7','#f8feff'],['#574945','#8b5b40','#342f36','#b37f50'],
  ['#1b4745','#367156','#102934','#70944f'],['#272245','#424069','#1f1937','#835e98']
]
const ground={
  corn:'#dfaa42',pasture:'#93bd53',park:'#276458',plaza:'#455968',cliff:'#7a98b2',ice:'#7abbdc',
  metal:'#4d4847',lava:'#d94a16',moss:'#31634a',lab:'#484269',pad:'#3f4364'
}
function field(c,{kind,x,y,w,h},rand){
  local(c,x-w/2,y-h/2,0)
  box(c,0,0,w,h,ground[kind],'#14223446',kind==='moss'?80:9,5);c.clip()
  if(kind==='corn'){
    for(let j=0;j<h;j+=16){
      line(c,[0,j,w,j],'#a77935',6)
      for(let i=0;i<w;i+=8){
        const q=j+rand()*4
        path(c,[i,q,i-3,q-9,i+2,q-5,i+5,q-14,i+4,q],rand()<.6?'#f8cd54':'#ffe28a')
      }
    }
  }else if(['lab','plaza','pad','metal'].includes(kind)){
    for(let j=0;j<h;j+=51)for(let i=0;i<w;i+=51){
      box(c,i,j,50,50,rand()>.45?'#1225352e':'#acaeaa12','#18243055',2,1)
      line(c,[i+4,j+2,i+44,j+2],'#e2faff38')
      for(let a=0;a<2;a++)oval(c,i+5+41*a,j+5+41*a,1.4,1.4,'#0c2028a0')
    }
    if(kind==='pad')for(let r of [w*.24,w*.36,w*.42])oval(c,w*.5,h*.5,r,r,null,'#a3ffff67',3)
  }else if(kind==='cliff'||kind==='lava'||kind==='ice'){
    const lava=kind==='lava'
    for(let i=0;i<w*h/1300;i++){
      const x=rand()*w,y=rand()*h
      path(c,[x-32,y,x+6,y-14,x+43,y+7,x-8,y+15],lava?'#ff9f3066':'#deffff39',lava?'#ffd853':'#54769455',1)
    }
  }
  c.restore()
}
const surfaces={
  dirt:['#8f873f','#caa260','#e5bb76'],stream:['#517a4d','#407b73','#5bb8b1'],
  trail:['#1c3532','#4f5340','#776543'],snow:['#e1f8fc','#9cbdd5','#cbdfe9'],
  ice:['#e2f6fa','#627f98','#75bdcf'],asphalt:['#273345','#85909a','#283442'],
  tram:['#354354','#788996','#283744'],runway:['#23263d','#57627e','#333752'],
  metal:['#1a212b','#8b7862','#4d5057'],belt:['#322427','#efaa45','#25292d'],
  energy:['#30265c','#8477ca','#52488a'],bridge:['#59452e','#a57a4f','#cc9860']
}
function road(c,{kind,points,width:w},rand){
  const cols=surfaces[kind]||surfaces.dirt,flat=points.flat()
  const rural=['dirt','trail','snow'].includes(kind),water=kind==='stream'||kind==='ice'
  c.save();c.lineCap=kind==='bridge'||kind==='belt'||rural?'butt':'round'
  if(kind!=='tram')for(let i=0;i<3;i++)line(c,flat,cols[i],w+12-9*i)
  if(['runway','asphalt','belt','energy'].includes(kind)){
    c.setLineDash(kind==='energy'?[]:[24,22])
    line(c,flat,kind==='energy'?cyan:'#fdd68499',kind==='runway'?8:3);c.setLineDash([])
  }
  for(let i=1;i<points.length;i++){
    let [x,y]=points[i-1],[xx,yy]=points[i],len=Math.hypot(xx-x,yy-y)
    local(c,x,y,Math.atan2(yy-y,xx-x))
    if(kind==='bridge'||kind==='belt'){
      for(let j=0;j<len;j+=13)box(c,j,-w/2,12,w,kind==='belt'?'#393d45':rand()<.5?'#ab6f3d':'#bf8a4f',ink,1,1)
      for(let k of [-1,1]){
        line(c,[0,k*w*.41,len,k*w*.41],kind==='belt'?gold:'#774428',4)
        for(let j=0;j<len;j+=26)oval(c,j,k*w*.41,2.8,2.8,light,ink)
      }
    }
    if(kind==='tram'||rural)for(let k of [-1,1]){
      let b=k*w*.3
      line(c,[0,b,len,b],rural?'#4c3d291d':'#121e30',7)
      line(c,[0,b,len,b],rural?'#fff7cf57':'#90abbc',2.5)
    }
    for(let j=0;j<len/1.9;j++){
      let a=rand()*len,b=w*(rand()-.5)
      if(rural&&j%3===0)b=(rand()-.5)*1.2*w
      oval(c,a,b,1+rand()*(water?11:5),1+rand()*2,rand()<.55?'#fbeca52b':'#13233820')
    }
    if(water)for(let j=0;j<len;j+=27){
      let b=w*(rand()-.5)*.66
      line(c,[j,b,j+8,b-2,j+18,b],'#d3ffff99',2)
    }
    c.restore()
  }
  c.restore()
}
export function paintedGround(map,id,small=false){
  const size=2400,scale=small?.48:1,el=canvas(size*scale,size*Y*scale),c=el.getContext('2d')
  c.lineCap='round';c.lineJoin='round';c.scale(scale,scale*Y);c.translate(1200,1200)
  const cols=palettes[id],rand=seed(14556+id),pos=()=>rand()*size-1200
  box(c,-1200,-1200,size,size,grad(c,-1100,1100,cols[2],cols[0],cols[1],cols[0]))
  const organic=id===0||id===4||id===2
  if(!organic){
    for(let x=-1200;x<1200;x+=106)for(let y=-1200;y<1200;y+=85){
      box(c,x,y,105,84,rand()<.5?'#061c351c':'#a8ccf00b','#141f302e',2,2)
      if(rand()<.35)line(c,[x+6,y+16,x+6,y+5,x+31,y+5],'#b1d7ff37',3)
    }
  }
  for(let i=0;i<(small?680:1640);i++){
    c.globalAlpha=.035+rand()*.16
    oval(c,pos(),pos(),30+rand()*110,10+rand()*66,cols[floor(rand()*4)],null,0,-.27)
  }
  c.globalAlpha=1
  for(let f of map.fields)field(c,f,rand)
  for(let i=0;i<(small?2900:9200);i++){
    let x=pos(),y=pos()
    if(organic&&i%3===0){
      let w=2+rand()*6
      path(c,[x,y,x-w,y-w,x,y-w*.54,x+1,y-w*1.5,x+w*.46,y-w*.4,x+w,y-w,x+w*.65,y],rand()<.5?'#16362938':'#eff4ab57')
    }else oval(c,x,y,rand()*7+.4,rand()*2+.5,rand()<.7?'#15243a21':'#fff0d335')
  }
  for(let r of map.roads)road(c,r,rand)
  if(id===0||id===4){
    // A soft patch of trampled soil at intersections joins the several ruts.
    const junctions=id===0?[[0,0,68],[330,-39,36],[-60,258,39]]:[[0,0,46],[197,174,38],[-173,221,39],[-67,-209,40]]
    for(let [x,y,r] of junctions){
      const g=c.createRadialGradient(x,y,0,x,y,r*1.4),tone=id?'#776543':'#e5bb76'
      g.addColorStop(0,tone);g.addColorStop(.55,tone+'eb');g.addColorStop(1,tone+'00')
      oval(c,x,y,r*1.4,r*1.4,g)
    }
  }
  // Feather the embankments and break up the unnaturally straight road edge.
  for(let r of map.roads)if(['dirt','trail','snow','stream'].includes(r.kind)){
    for(let j=1;j<r.points.length;j++){
      let [x,y]=r.points[j-1],[X,Z]=r.points[j],d=Math.hypot(X-x,Z-y)
      local(c,x,y,Math.atan2(Z-y,X-x))
      for(let i=0;i<d;i+=5){
        let k=rand()<.5?-1:1,b=(r.width*.5+rand()*13-2)*k
        oval(c,i,b,rand()*9+2,rand()*7+1,cols[i%2]+'9f')
        if(rand()<.32)oval(c,i,b,2+rand()*4,2+rand()*2,'#918362','#27333d56',1)
      }c.restore()
    }
  }
  if(id===1){
    for(let i=0;i<850;i++)oval(c,pos(),pos(),rand()*28+10,rand()*6,'#b4ebff0f')
    for(const [x,y] of [[-110,-74],[113,51],[-493,97],[505,-83]])for(let k=0;k<7;k++)box(c,x,y+k*15,28,9,'#c7dbe676')
    for(const p of map.props)if(p.kind==='lamp'||p.kind==='shop'){
      const col=p.kind==='lamp'?'#f6b779':'#ff5c91'
      for(let j=0;j<22;j++){
        const z=rand()
        c.globalAlpha=.2*(1-z);oval(c,p.x+12+rand()*24-12,p.y+z*111,18*(1-z)+3,1+rand()*4,col)
      }c.globalAlpha=1
    }
  }
  if(organic)for(let i=0;i<(small?240:1150);i++){
    const x=pos(),y=pos(),clump=rand()
    if((x*x+y*y)<120**2)continue
    for(let j=0;j<5;j++){
      let xx=x+rand()*33,yy=y+rand()*16,r=rand()*3+1
      oval(c,xx,yy,r*1.8,r,id===2?'#faffff59':clump>.75?'#ffeb886d':'#183f3236',null,0,-.4)
    }
  }
  // Fine grain and flecks over the wide brush strokes belong to the static layer.
  for(let i=0;i<(small?2900:24000);i++){
    c.fillStyle=i%2?'#fcecd71b':'#09112317'
    c.fillRect(pos(),pos(),1+rand()*3,1+rand()*2)
  }
  if(id===3||id===5)for(let k of [-1,1])for(let j=-2;j<=2;j++)line(c,[j*12-7,k*111+8,j*12+4,k*111-8],id===3?'#ffb344b0':'#9df1ff88',6)
  relief(c,map,id)
  c.setLineDash([20,9]);box(c,-998,-998,1996,1996,null,'#f7c04fb0',3,3);c.setLineDash([])
  return el
}
export function chalet(c,barn=false,snow=false,core=false){
  const trim=barn?'#ffe2aa':'#5a392a',roof=snow?'#e2f6ff':barn?'#554248':core?'#ac5c2c':'#ad3d29'
  const wall=barn?'#af3629':core?'#9c5d31':'#ce995c'
  plate(c,0,1,78,26,43,wall,'#7c4632','#693527')
  for(let k=0;k<9;k++)line(c,[-49+k*9,-29,-49+k*9,10],'#5828236b',1.6)
  path(c,[-52,-30,-14,-68,27,-30],wall,ink)
  path(c,[-14,-68,12,-94,57,-54,28,-26],roof,ink,2)
  path(c,[-58,-28,-34,-55,12,-94,-14,-68],snow?'#fffeff':'#783122',ink)
  for(let k=1;k<7;k++)line(c,[-14+k*6,-68+k*6,12+k*6,-94+k*5.8],'#14192a40',1.3)
  line(c,[-57,-27,-14,-68,29,-27],trim,6)
  line(c,[-56,-30,-14,-70,29,-30],snow?'#fff':'#ffc886',2)
  box(c,-29,-24,30,36,'#643924',trim,1,3)
  for(let i=1;i<=5;i++)line(c,[-29+i*5,-22,-29+i*5,10],'#371e1b8a',1.1)
  for(let y of [-19,6]){
    line(c,[-27,y,-18,y],ink,2.6);line(c,[-11,y,-1,y],ink,2.6)
  }
  for(let x of [-18,-10])oval(c,x,-5,1.6,2.3,'#f1b44b',ink,.8)
  if(!barn)line(c,[-14,-23,-14,11],ink,1.6)
  line(c,[-27,-22,-1,10,-27,10,-1,-22],trim,2.8)
  box(c,-25,-49,21,15,ink,trim,1,2);box(c,-22,-46,15,8,'#ffbc54')
  line(c,[-14,-46,-14,-38],trim,1.5)
  for(let x of [-44,6]){box(c,x,-22,13,17,ink,trim);box(c,x+2,-20,9,12,'#ffdd72');line(c,[x+6,-20,x+6,-8],trim,1.4)}
  for(let k=0;k<3;k++)line(c,[31+k*8,-29-k*8,31+k*8,6-k*8],'#462322',2.5)
  if(!barn){
    plate(c,34,-57,10,4,23,'#874c38');plate(c,34,-79,14,5,4,steel)
    for(let i=0;i<3;i++)line(c,[27,-73+i*5,36,-73+i*5],'#e6b17b69',1)
    plate(c,-12,16,35,6,3,'#5c3929','#ba8950')
  }
  for(let j=0;j<10;j++){
    const u=(j*17)%31
    line(c,[u-8,-55+u,u-2,-60+u],'#ffe3a944',1)
  }
}
function pine(c,snow,t){
  post(c,0,0,7,40,'#643b2a')
  local(c,0,0,.014*sin(t*1.6))
  for(let i=0;i<4;i++){
    let w=35-i*5,y=-14-i*19
    path(c,[-w,y,-w*.6,y-17,-w*.71,y-15,-3,y-49,w*.78,y-13,w*.63,y-15,w,y,w*.43,y-2,w*.13,y+6,-w*.57,y+1],grad(c,y-44,y,snow?'#7cb6bd':'#48865d',snow?'#26607a':'#1a5446','#12333b'),'#14323c',1.4)
    path(c,[-w,y,0,y-49,-3,y-21,-10,y-11,-8,y-6],snow?'#e0f5ff':'#64934c')
    if(snow)path(c,[-w+3,y-3,-4,y-49,w-3,y-5,11,y-14,8,y-7,-3,y-15,-9,y-8,-10,y-12],'#e8f7fa')
  }c.restore()
}
function tree(c,t){
  post(c,0,0,7,44,'#79482e');line(c,[-3,-21,-17,-35,-18,-46],'#5a4329',7)
  local(c,0,-34,.027*sin(t*2))
  for(let k=0;k<9;k++){
    let x=cos(k*3.8)*26*(k>6?.4:1),y=sin(k*3.8)*14-18-(k>6?15:0)
    oval(c,x,y,23,21,grad(c,y-20,y+19,'#b1c945','#679437','#2c6234'),'#355e31',1)
    for(let j=0;j<8;j++){
      let a=j*.79+k*.47,xx=x+cos(a)*19,yy=y+sin(a)*17
      oval(c,xx,yy,7,5,sin(a)<0?'#a1bd45':'#427934',null,0,a)
      oval(c,xx+1,yy-1,4,1.7,sin(a)<0?'#e6e7757d':'#7c9e3d',null,0,a-.5)
    }
    oval(c,x-7,y-9,9,5,'#deed5e5c');oval(c,x+4,y+7,4,4,'#bb3822','#803323',.8);oval(c,x+2,y+5,1.3,1.3,'#ffe59a')
    line(c,[x+4,y+4,x+3,y+1],'#482716',1)
  }c.restore()
}
function city(c,k,t){
  const office=k==='office',lab=k==='lab',factory=k==='factory',h=office?132:lab?55:70,col=factory?'#ea8040':lab?cyan:office?'#77d6f3':'#fc7397'
  plate(c,0,0,104,34,h,factory?'#8f4730':lab?'#5b6080':'#42647a',steel,'#263747')
  for(let j=0;j<(office?6:2);j++)for(let i=0;i<6;i++){
    let x=-63+i*16,y=-h+22+j*18
    box(c,x,y,12,13,ink)
    box(c,x+1,y+1,10,10,(i+j*5)%4===0?col:'#285166')
    line(c,[x+1,y+4,x+8,y+4],'#ffffec58',1)
  }
  for(let j=1;j<5;j++)line(c,[35+6*j,14-6*j,35+6*j,-h+21-6*j],'#071c35',2)
  plate(c,0,-h,111,36,5,ink,'#657782')
  plate(c,14,-h-6,38,14,13,steel)
  for(let i=0;i<5;i++)line(c,[-7+6*i,-h-10,-7+6*i,-h-3],ink,2)
  if(!office){
    box(c,-68,-27,99,18,ink,col)
    txt(c,factory?'WERK  13':lab?'LAB  51½':'NASSFUTTER',-18,-18,12,col)
    if(k==='shop')for(let i=0;i<10;i++)box(c,-68+i*10,-9,10,9,i%2?'#feefd1':'#ca3d55',ink,1,1)
  }
  lamp(c,39,-h-17,col,3+sin(t*4))
  if(lab){post(c,-28,-h-7,4,29);oval(c,-28,-h-37,15,6,null,cyan,2,t)}
}
function smoke(c,x,y,t,s=1){
  for(let j=0;j<6;j++){
    const z=(t*.42+j/6)%1
    c.save();c.globalAlpha*=(1-z)*.47;oval(c,x+z*z*35*s,y-z*73*s,(5+z*14)*s,(7+z*16)*s,'#b6bdc1');c.restore()
  }
}
// Geometry that does not change with wind or HP is rasterised once. Trees
// pivot at the trunk and the office light is composited independently.
const propAtlas=new Map()
function sprite(c,key,w,h,draw){
  let el=propAtlas.get(key)
  if(!el){
    el=canvas(w*2,h*2)
    const g=el.getContext('2d')
    g.scale(2,2);g.translate(w*.5,h-22);g.lineJoin='round';g.lineCap='round'
    draw(g);propAtlas.set(key,el)
  }
  c.drawImage(el,-w*.5,22-h,w,h)
}
export function prop(c,p,id,t,night=0,wind=.32){
  const k=p.kind, snow=id===2,future=id===5,q=t+(p.x%13)*.37
  const size=p.scale||1,shadow=(p.r||0)/size
  local(c,0,0,0,size)
  if(p.open)c.globalAlpha*=.24
  if(shadow){
    shade(c,3,1,shadow+7,shadow*.47)
  }
  switch(k){
    case 'barn':case 'house':
      sprite(c,k+snow,136,124,g=>chalet(g,k==='barn',snow))
      if(k==='house')smoke(c,34,-84,q,.74)
      if(night)glow(c,0,-18,45,gold,night*.6)
      break
    case 'tree':
      local(c,0,0,.012*sin(q*2)+wind*(.029+.026*sin(q*2.7)));sprite(c,k,122,130,g=>tree(g,0));c.restore();break
    case 'pine':
      local(c,0,0,.009*sin(q*1.6)+wind*(.026+.024*sin(q*2.3)));sprite(c,k+snow,90,158,g=>pine(g,snow,0));c.restore();break
    case 'fence':{
      const color=future?cyan:snow?light:'#d5a05a'
      for(let y of [-8,-18])line(c,[-28,y,28,y],future?cyan:ink,6),line(c,[-28,y-1,28,y-1],color,4)
      for(let x of [-21,21]){plate(c,x,0,5,3,25,future?steel:'#995d31',color);oval(c,x-2,-16,1.6,1.6,ink)}
      if(future)beam(c,-21,-14,21,-14,cyan,1.2)
      break
    }
    case 'hay':
      box(c,-21,-29,39,30,grad(c,-28,0,'#fee383','#d69027','#a25422'),'#734829',8)
      for(let x of [-12,0])line(c,[x,-28,x,0],'#93532c',2)
      for(let r of [16,12,8,4])oval(c,12,-14,r*.83,r,'#edb345','#b97128',1.6);break
    case 'mill':
      path(c,[-24,0,-10,-84,11,-84,24,0],grad(c,-80,0,'#f7efd3','#baa782'),ink,2)
      path(c,[-20,-78,0,-104,20,-78],'#bf4b34',ink)
      box(c,-7,-19,14,20,'#772e22',ink)
      local(c,0,-76,t*.4+wind*.7+sin(t*.24)*.15)
      for(let i=0;i<4;i++){
        c.rotate(Math.PI/2);path(c,[3,-3,52,-4,52,8,14,5],'#fff5cb','#7d4f33',1.8)
        for(let j=17;j<52;j+=7)line(c,[j,-2,j,5],'#b38b5a',1)
      }oval(c,0,0,7,7,red,ink);c.restore();break
    case 'tractor': case 'car':{
      let tractor=k==='tractor'
      const body=tractor?'#b83626':['#538ca7','#b1853c','#904253','#476374'][abs(p.x+p.y)%4]
      plate(c,0,-3,52,15,14,body,tractor?red:light)
      plate(c,-5,-17,26,12,14,'#203948',light)
      box(c,-20,-24,19,9,'#60a7bc',ink)
      line(c,[-15,-17,-10,-23],'#c0f5f0',1);line(c,[-9,-15,-9,-24],ink,1)
      box(c,-8,-9,5,2,'#e7d4af');box(c,-31,-9,5,4,red,ink,0,.8)
      line(c,[-11,-7,-11,2],ink,1)
      if(tractor){post(c,16,-21,2,14,ink);plate(c,-6,-31,31,13,3,red,'#f17546')}
      for(let x of [-19,16]){let r=tractor&&x<0?13:8;oval(c,x,-3,r,r,ink);oval(c,x,-3,r*.53,r*.53,tractor?gold:steel,light,1)}
      lamp(c,22,-12,gold,2)
      if(!tractor){
        for(let i=0;i<3;i++)line(c,[22+i*3,-7-i*3,22+i*3,-3-i*3],ink,1)
        box(c,-11,-29,12,3,'#5e8491',ink,1,.5)
      }
      break
    }
    case 'cow':
      local(c,sin(q*.83)*12,0,sin(q*2)*.03)
      for(let x of [-12,11])line(c,[x,-11,x+sin(q*2+x)*2,0],ink,4)
      oval(c,0,-16,19,10,'#f2eed3',ink);oval(c,7,-16,7,8,'#59352d')
      oval(c,-16,-19+sin(q*2)*4,9,10,'#fdf4dc',ink);oval(c,-20,-16+sin(q*2)*4,6,4,'#ed9b86');oval(c,-18,-22+sin(q*2)*4,1.6,1.6,ink)
      c.restore();break
    case 'flower':case 'mushroom':
      for(let j=0;j<9;j++){
        const x=cos(j*7)*j*2,y=sin(j*3)*9
        line(c,[x,y,x+sin(q*2)*2,y-8],k==='flower'?'#44753b':'#edd5a1',k==='flower'?1.7:4)
        oval(c,x+sin(q*2)*2,y-8,k==='flower'?3:6,3,k==='flower'?(j%2?'#fffbd4':'#ffd13c'):'#d84f34')
        oval(c,x+sin(q*2)*2-1,y-9,1.3,1.3,k==='flower'?'#ff7e25':'#fff')
      }break
    case 'mountain':case 'rock':{
      const big=k==='mountain'
      local(c,0,0,0,big?2.5:1,big?3.5:1)
      path(c,[-46,0,-29,-32,-12,-44,18,-42,40,-15,47,0,14,11,-26,8],'#5e7786','#2a4454',1)
      path(c,[-46,0,-29,-32,-12,-44,4,-42,-7,-15,-26,8],'#859da5')
      path(c,[18,-42,40,-15,47,0,14,11,8,-7],'#385364')
      path(c,[-36,-19,-12,big?-62:-46,18,-42,34,-23,10,-27,1,-16,-8,-26,-19,-21,-21,-28],snow||big?'#e7f9ff':'#66856f')
      c.restore();break
    }
    case 'shop':case 'office':case 'factory':
      sprite(c,k,174,k==='office'?204:145,g=>city(g,k,0))
      if(night>.08){
        c.save();c.globalAlpha*=night*.8
        const h=k==='office'?132:70
        for(let j=0;j<(k==='office'?6:2);j++)for(let i=0;i<6;i++)if((i+3*j+p.y)%5<2){
          const x=-62+i*16,y=-h+23+j*18
          box(c,x,y,10,9,(i+j)%2?'#fae697':'#9fdfec')
          line(c,[x,y+4,x+10,y+4],ink,.85)
        }
        c.restore()
      }
      break
    case 'lab':city(c,k,t);break
    case 'lamp':case 'antenna':case 'sign':case 'stop':{
      const sign=k==='sign'||k==='stop'
      post(c,0,0,3,sign?47:75)
      if(sign){
        box(c,-24,-54,48,22,ink,k==='sign'?gold:cyan);txt(c,k==='sign'?'TED AG':'TRAM  4',0,-43,9,'#eef6ff')
        if(k==='stop')plate(c,0,-3,43,9,8,steel)
      }else{
        line(c,[0,-72,7,-80,17,-80],steel,4);lamp(c,17,-78,future?cyan:'#ffc378',4)
        if(k==='antenna')for(let j=0;j<4;j++)line(c,[-12,-70+7*j,12,-70+7*j],light,2)
        else{
          c.save();c.globalAlpha*=.24+night*.65
          path(c,[14,-77,-18,0,42,0],grad(c,-78,0,'#fff2b6a1','#fff3ac1c'))
          oval(c,12,0,31,12,'#ffec9880');c.restore()
        }
      }break
    }
    case 'cone':path(c,[-8,0,0,-19,8,0],red,ink);line(c,[-4,-6,4,-6],'#fff',3);break
    case 'tunnel':oval(c,0,-10,59,42,steel,ink);oval(c,0,-5,46,35,ink,light,3);box(c,-58,0,116,19,'#4d6071');for(let i of [-1,1])lamp(c,43*i,-22,gold,3);break
    case 'snowman':
      oval(c,0,-10,14,13,'#fff',steel);oval(c,0,-28,10,10,'#fff',steel)
      line(c,[-9,-20,10,-20],red,4);box(c,-9,-44,18,9,ink)
      for(let x of [-4,4])oval(c,x,-30,1.5,1.5,ink);path(c,[0,-29,12,-26,0,-25],gold);break
    case 'cable':post(c,0,0,5,89);line(c,[-21,-89,21,-89],ink,5);break
    case 'pipe':case 'log':
      local(c,0,-10,Math.atan2(sin(p.angle)*Y,cos(p.angle)))
      box(c,-28,-10,56,21,grad(c,-10,11,k==='log'?'#dc9459':light,k==='log'?'#6e392a':steel,ink),ink,4)
      oval(c,-25,0,6,10,k==='log'?'#efb374':ink,ink);oval(c,-25,0,3,6,null,k==='log'?'#9e5126':light,1)
      c.restore();break
    case 'stump':post(c,0,0,16,19,'#88462e','#d6905d');oval(c,0,-19,10,4,null,'#703f37');break
    case 'stack':post(c,0,0,18,118,'#94452f',ink);for(let y of [-95,-67,-39])box(c,-18,y,36,11,'#e4dfca');smoke(c,0,-120,q,1.6);break
    case 'tank':case 'power':{
      const r=k==='tank'?32:19
      post(c,0,0,r,52,grad(c,-55,0,steel,future?'#288987':'#965c38',ink),light)
      for(let y of [-39,-17])oval(c,0,y,r,7,null,light,2)
      box(c,-6,-43,12,32,ink);box(c,-3,-39,6,19+sin(q)*3,future?cyan:gold)
      lamp(c,0,-52,future?cyan:red,3);break
    }
    case 'gear':case 'vent':
      local(c,0,-4,0,1,Y);cog(c,0,0,29,12,k==='vent'?ink:steel,k==='vent'?0:t)
      if(k==='vent')for(let x=-12;x<=12;x+=6)line(c,[x,-16,x,16],steel,3)
      else oval(c,0,0,11,11,ink,gold,4);c.restore();if(k==='vent')smoke(c,0,0,q,.65);break
    case 'container':plate(c,0,0,60,19,27,'#ac482f','#e2853a','#803929');for(let j=0;j<8;j++)line(c,[-34+j*7,-15,-34+j*7,7],'#642f2b',2);break
    case 'crane':
      plate(c,0,0,28,12,15,steel);line(c,[-11,-11,-11,-98,11,-98,11,-11],gold,5)
      for(let i=0;i<5;i++)line(c,[-10,-14-i*15,10,-29-i*15],gold,3)
      line(c,[-71,-95,50,-95],ink,12);line(c,[-71,-95,50,-95],gold,8);line(c,[-65,-95,0,-121,45,-95],light,2)
      line(c,[-60,-92,-60,-58,-55,-53,-50,-60],ink,3);plate(c,6,-80,22,10,16,'#874622',gold);lamp(c,0,-120,red);break
    case 'dish':post(c,0,0,5,38);local(c,0,-42,sin(q*.5)*.7);oval(c,0,0,33,16,steel,ink);oval(c,0,-6,32,11,light,ink);line(c,[-22,-7,0,-28,22,-7],ink,2);lamp(c,0,-27,cyan);c.restore();break
    case 'portal':case 'crystal':{
      const portal=k==='portal';glow(c,0,-12,40,'#a451fc')
      if(portal){oval(c,0,-8,34,19,'#48225c',cyan,3);oval(c,0,-9,22+sin(q*4)*7,10,null,'#fff',2)}
      for(let j=-1;j<=1;j++){
        if(portal&&!j)continue
        local(c,j*(portal?29:9),-3,j*.24,j?.8:1.2)
        path(c,[-9,-9,-5,-34,2,-47,10,-31,7,-10,0,0],'#9a59ed','#552981')
        path(c,[-7,-10,2,-47,2,-15,0,0],'#d8b6ff');lamp(c,1,-42,cyan,2.3);c.restore()
      }break
    }
  }
  if(night>.1&&['office','shop','factory','lamp','power','lab','house','barn','portal'].includes(k)){
    glow(c,0,k==='lamp'?-45:-15,k==='lamp'?70:56,future?cyan:id===1?'#ed6993':'#ffaf52',night*.25)
  }
  if(p.hp<p.max*.7)line(c,[-5,-20,1,-14,-4,-9,4,-1],ink,3)
  c.restore()
}
