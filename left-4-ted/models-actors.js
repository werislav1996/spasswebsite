// Die Gesichter werden auf eine eigene gekrümmte Vorderseite projiziert.
// Profile und Bildmitten stammen aus martin-und-ted/faces.js, die Originale aus assets/cast.
;(() => {
  'use strict'
  const L=globalThis.L4
  const {T,Batch,PI,sides,vector,clamp,ramp,pulse}=L.art
  const profiles=[
    [524,524,250,455,8,505,230,365,0xc78965,0x543826],
    [475,711,235,453,24,687,231,513,0xc68d76,0x352427],
    [1200,1350,574,905,83,1229,570,937,0xd79876,0x603b25],
    [346,361,164,265,56,305,163,207,0x858591,0x636170]
  ]
  const ink=0x181e25, coal=0x293337, trim=0x697479, dust=0xb6b6a3, brass=0xcba160
  const tape=0xe6d99b, red=0xbb362b, wound=0x76262b, shadow=0x401e25
  const steel=0x576975, enamel=0x45545b
  const suits=[
    [0xaa683b,0x364c64,0x47362a,'work'],[0x303942,0x28302d,0x756251,'field'],
    [0xbf3d2e,0x393f48,0xe6e1cd,'aid'],[steel,0x323a41,0xe7af53,'exo']
  ]
  // Tenue, Hose, Akzent, zusätzlicher Schnitt und Haarform.
  const outfits=[
    [0x788b91,0x42414d,0x603933,'commuter',1],[0xcac9ba,0x3b3e42,0x405955,'office',2],
    [0xef8133,0x4a5359,0xeac440,'road',0],[0xcdd4cf,0x50636c,0x498481,'doctor',1],
    [0x689e98,0x457376,0xe3dacb,'nurse',3],[0x3d4852,0x25292e,0xd6d0aa,'guard',0],
    [0x953630,0x6d675a,0xb69569,'tourist',3],[0xede5cf,0x3c3935,0x612d2a,'cook',1],
    [0x314966,0x273140,0x9abed9,'police',0],[0x49545b,0x373f49,0xd78439,'garage',1],
    [0x393742,0x302d34,0x902326,'business',0],[0x804847,0x2e444e,0xcb9e6a,'scarf',2],
    [0xc9b694,0x615a54,0x436265,'hiker',1],[0x447aa9,0x23283c,0xe4d8b9,'track',0],
    [0x867484,0x43383f,0xd9c4a0,'rain',3],[0x667744,0x393b2a,0xb74429,'hunter',1]
  ]
  const mutations={
    springer:[0x873932,0x4c3531,0xdc8053,'leaper',0],
    faenger:[0x416760,0x324640,0xa9e2ae,'angler',1],
    blaeh:[0x879045,0x5c4c32,0xd6cd71,'blister',0],
    koloss:[0x875b52,0x413e42,0xcd783d,'giant',0],
    trauernde:[0xc7c7b9,0x8d8883,0x8c2c36,'mourner',2]
  }
  function photo(bank,id) {
    const [iw,ih,cx,scale,top,bottom,nx,ny]=profiles[id]
    const cat=id===3
    const mat=bank.material('photo'+id,()=>{
      const url=L.portraits?.[id]||'../assets/cast/'+['martin','diana','lara','ted'][id]+'.webp'
      const map=bank.own(new T.TextureLoader().load(url))
      map.colorSpace=T.SRGBColorSpace
      map.anisotropy=4
      const m=new T.MeshLambertMaterial({map,alphaTest:.25,emissive:0x373434,emissiveMap:map})
      return m
    })
    const g=bank.geometry('photo'+id,()=>{
      const p=[],uv=[],idx=[], cols=36,rows=28
      const radii=cat?[.1,.31,.44,.488,.51,.47,.31,.07]:[.04,.32,.43,.47,.48,.445,.34,.12]
      for(let j=0;j<=rows;j++){
        const v=j/rows, b=Math.min(6,Math.floor(v*7)), y=top+(bottom-top)*v
        const half=T.MathUtils.lerp(radii[b],radii[b+1],v*7-b)
        for(let k=0;k<=cols;k++){
          const theta=(k/cols-.5)*PI*.94, u=half*Math.sin(theta), x=cx+u*scale
          const dx=(x-nx)/scale,dy=(y-ny)/scale
          const bridge=Math.exp(-((dx/.084)**2+(dy/.126)**2))
          const cheek=Math.exp(-(((Math.abs(dx)-.22)/.12)**2+(dy/.165)**2))
          const muzzle=Math.exp(-(((Math.abs(dx)-.09)/.105)**2+((dy-.074)/.083)**2))
          const depth=Math.pow(Math.max(.001,Math.cos(theta)),.72)
          const z=(cat?.057:.045)+(.076*depth*(.28+.72*Math.sin(PI*v)**.36))
            +bridge*.021+cheek*.009+muzzle*(cat?.019:.005)
          p.push(u*(cat?.337:.236),(.5-v)*(cat?.288:.285),z)
          uv.push(x/iw,1-y/ih)
          if(k<cols&&j<rows) {
            const a=j*(cols+1)+k; idx.push(a,a+cols+1,a+1,a+1,a+cols+1,a+cols+2)
          }
        }
      }
      const geo=new T.BufferGeometry()
      geo.setAttribute('position',new T.Float32BufferAttribute(p,3))
      geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
      geo.setIndex(idx);geo.computeVertexNormals()
      return geo
    })
    return new T.Mesh(g,mat)
  }

  function buildBody(hero,id,type) {
    const mutant=mutations[type], v=id%16
    const [coat,pants,accent,role,style]=hero?suits[id]:mutant||outfits[v]
    const cat=role==='exo',giant=role==='giant',wet=role==='blister',hook=role==='angler'
    const crouched=role==='leaper',mourning=role==='mourner'
    const skin=hero?profiles[id][8]:mutant?[0xab7665,0x91a989,0x9f9f6d,0xac7562,0xcfc0b0][Object.keys(mutations).indexOf(type)]:[0xa39781,0xa1988c,0x8a7973,0xb0a38c,0x827871,0xbaa796][v%6]
    const hair=hero?profiles[id][9]:mourning?0x261e22:[0x322b28,0x493b33,0x2f2926,0x77634d,0x302925][v%5]
    const b=new Batch(),joints=[],offsets={}
    function joint(name,parent,x,y,z){
      const pos=vector(x,y,z)
      offsets[name]=parent?pos.clone().add(offsets[parent]):pos.clone()
      b.bind(joints.length,offsets[name]);joints.push({name,parent,pos})
    }
    const hip=.87,shoulder=cat?.245:giant?.345:wet?.293:hero&&id===0?.24:.207
    joint('hips',null,0,hip,0)
    b.loft(pants,[[-.138,.148,.089],[-.075,.188,.13],[.03,.179,.119],[.09,.155,.101]])
    b.loft(ink,[[.001,.18,.13],[.062,.181,.13]])
    b.box(steel,0,.029,.134,.074,.044,.015)
    if(hero||role==='guard'||role==='police') for(const side of sides){
      b.bevel(coal,side*.173,.014,.072,.076,.134,.084)
      b.box(trim,side*.174,.038,.116,.048,.013,.008)
    }
    joint('chest','hips',0,.036,0)
    const belly=wet?.327:giant?.243:cat?.191:hero&&id===0?.202:.17
    const half=shoulder*.96
    b.loft(coat,[[-.007,belly*.96,.133],[.065,belly,.14],[.2,belly*.94,.13],
      [.35,half,.142],[.446,half*1.09,.156],[.493,half*1.08,.132],[.54,half*.82,.104],[.57,.09,.08]],12)
    b.cyl(cat?ink:skin,0,.574,0,.079,.167,.089)
    b.loft(cat?steel:coat,[[.511,.154,.12],[.555,.122,.101],[.586,.12,.103]],10)
    b.box(hero?trim:accent,0,.26,.139,.012,.47,.011)
    if(!wet&&!giant&&!mourning) {
      for(const s of sides) {
        b.box(coat,s*.094,.337,.132,.109,.1,.035)
        b.box(accent,s*.094,.377,.151,.11,.012,.009)
        b.box(coat,s*.056,.487,.114,.068,.129,.024,0,0,-s*.44)
        b.orb(ink,s*.091,.36,.153,.009,.009,.005)
      }
    }
    if(hero||['hiker','tourist','hunter','commuter'].includes(role)){
      const pack=hero?(id===0?0x61533f:id===1?0x272d2d:id===2?red:steel):accent
      b.loft(pack,[[.017,.121,.074,-.213],[.063,.173,.119,-.213],[.396,.164,.095,-.213],[.448,.097,.068,-.208]],12,true)
      b.bevel(pack,0,.211,-.311,.269,.259,.094)
      for(const s of sides) {
        b.box(ink,s*.104,.233,-.361,.019,.256,.01)
        b.box(trim,s*.104,.282,-.37,.027,.034,.011)
        b.box(ink,s*.157,.345,.13,.044,.377,.037,0,0,-s*.16)
        b.box(trim,s*.156,.378,.151,.052,.038,.01)
        b.cyl(hero?enamel:coal,s*.171,.154,-.229,.044,.186)
      }
      if(hero&&id===2){
        b.box(0xf4efe5,0,.212,-.364,.148,.041,.012)
        b.box(0xf4efe5,0,.212,-.364,.041,.148,.012)
      }
      if(hero&&id===1) b.link(ink,.111,.381,-.23,.15,.708,-.23,.008,.004)
    }
    if(cat) {
      b.bevel(enamel,0,.301,.134,.36,.31,.104)
      b.bevel(ink,0,.311,.191,.258,.19,.027)
      for(let i=0;i<5;i++) b.box(i===2?accent:steel,0,.255+i*.027,.209,.187,.012,.008)
    }
    if(['road','aid','guard','track','garage','police'].includes(role)) {
      for(const h of [.115,.155])b.loft(role==='track'?accent:tape,[[h,belly*1.02,.146],[h+.02,belly*1.02,.146]])
      if(role==='road'||role==='aid')for(const s of sides)b.box(tape,s*.109,.322,.158,.032,.357,.009)
    }
    if(['doctor','business','office','guard'].includes(role)){
      b.box(role==='doctor'?0x8d2531:accent,0,.354,.16,.035,.293,.013,0,0,.065)
      b.bevel(dust,.098,.29,.162,.075,.059,.007)
      b.box(ink,.098,.305,.168,.053,.011,.005)
    }
    if(['doctor','cook','rain','mourner','scarf'].includes(role)) {
      b.loft(coat,[[-.301,.242,.163,-.016],[-.07,.201,.129],[.144,.177,.141]],12)
      if(role==='cook')b.box(0x998675,0,.115,.158,.278,.617,.019)
      if(role==='scarf')b.torus(accent,0,.527,0,.116,.044,PI/2)
    }
    if(wet) {
      b.orb(skin,0,.225,.059,.348,.347,.332,0,0,0,14)
      b.loft(coat,[[-.106,.286,.207],[.001,.347,.244],[.07,.339,.27]],12)
      for(let j=0;j<15;j++) {
        const a=j*2.4,r=.041+.024*Math.sin(j*1.34)
        b.orb(j%3?accent:wound,.278*Math.sin(a),.089+(j%5)*.078,.075+.286*Math.cos(a),r,r*1.19,r)
      }
    }
    if(giant) {
      for(const s of sides) {
        b.orb(skin,s*.22,.466,-.029,.246,.235,.191,0,0,s*.37)
        b.orb(coat,s*.145,.382,.106,.173,.172,.095)
        b.box(ink,s*.187,.34,.194,.054,.461,.031,0,0,-s*.44)
        for(let k=0;k<3;k++) b.cyl(accent,s*(.256+.048*k),.65,-.116,.004,.16,.04,-.45,0,-s*.5)
      }
    }
    if(hook||crouched)for(const s of sides) {
      b.orb(coat,s*.11,.44,-.137,.121,.188,.119,-.38,0,s*.22)
      for(let j=0;j<5;j++)b.link(accent,s*.096,.456-j*.054,-.154,s*(.197-j*.015),.539-j*.06,-.315,.022,.005)
    }
    if(!hero) {
      for(let j=0;j<6;j++) {
        const x=.12*Math.sin(v*8+j*4.87),y=.479-j*.049
        b.orb(j%3?wound:shadow,x,y,.151,.013+.007*(j%3),.028+.01*(j%4),.009,0,0,.9*Math.cos(j))
      }
    }
    joint('head','chest',0,.731,.027)
    if(hero) {
      b.orb(hair,0,.014,-.015,cat?.159:.113,cat?.145:.147,cat?.137:.122,0,0,0,14)
      b.orb(skin,0,-.028,.018,cat?.154:.106,cat?.119:.107,.096,0,0,0,12)
      for(const s of sides) {
        if(cat) {
          b.cyl(hair,s*.102,.121,0,.014,.115,.063,-.15,0,-s*.39)
          b.link(0xa48989,s*.09,.103,.036,s*.117,.158,.019,.035,.003)
          for(let j=0;j<3;j++)b.link(dust,s*.048,-.053+.009*j,.111,s*.2,-.078+j*.024,.121,.0017,.0005,4)
        } else b.orb(skin,s*.107,-.018,.002,.019,.036,.021)
      }
      if(id===1)b.orb(hair,0,.024,-.126,.062,.082,.073)
      if(id===2) {
        b.orb(hair,0,-.107,-.089,.132,.208,.076,-.1)
        for(const s of sides)b.orb(hair,s*.099,-.08,.006,.038,.191,.068,-.08,0,s*.13)
      }
    } else {
      b.loft(skin,[[-.132,.049,.061,.029],[-.093,.079,.094,.017],[-.025,.104,.106,.004],[.061,.105,.111],[.112,.086,.087],[.143,.037,.042]],12)
      b.orb(shadow,0,-.075,.104,.043,.026,.013)
      for(let j=0;j<4;j++)b.box(dust,(j-1.5)*.014,-.061,.116,.011,.011,.009)
      b.orb(skin,0,-.017,.108,.019,.034,.027,-.31)
      for(const s of sides) {
        b.orb(0x453737,s*.044,.019,.097,.036,.022,.015,0,0,s*.2)
        b.orb(mutant?0xffb449:0xe3d9b2,s*.043,.019,.111,.014,.009,.006)
        b.orb(skin,s*.045,.037,.09,.051,.014,.02,0,0,s*.22)
        b.orb(skin,s*.1,-.002,.002,.018,.032,.022)
        b.orb(shadow,s*.069,-.031,.08,.018,.026,.012,0,0,-s*.46)
      }
      if(style>0||mourning)b.orb(hair,0,.095,-.006,.114,.063,.122,0,0,.17)
      if(style===2||mourning) {
        b.orb(hair,0,-.042,-.081,.124,.208,.086,-.15)
        for(const s of sides)b.orb(hair,s*.092,-.049,mourning?.065:.011,.037,mourning?.231:.148,.074,mourning?-.32:0,0,s*.053)
      }
      if(style===3)b.orb(hair,0,.039,-.117,.066,.081,.078)
      if(['guard','police','tourist','hunter','garage','road','cook'].includes(role)) {
        const hat=role==='cook'?dust:role==='road'?accent:coat
        b.cyl(hat,0,role==='cook'?.153:.112,0,.113,role==='cook'?.167:.079,.122)
        b.orb(hat,0,.081,.094,.121,.017,.087,.08)
        if(role==='road')b.orb(hat,0,.129,0,.117,.07,.13)
        if(role==='police')b.box(brass,0,.113,.12,.046,.049,.008)
      }
      if(hook||crouched) {
        b.orb(shadow,0,-.089,.069,.083,.067,.074)
        for(let j=-3;j<=3;j++) b.cyl(dust,j*.018,-.089,.134,.007,.071,.001,.12,0,j*.086,6)
      }
      if(giant)b.torus(ink,0,-.126,0,.123,.045,PI/2)
    }
    for(const s of sides) {
      const t=String(s), wide=giant?1.82:wet?1.19:cat?1.16:1
      joint('upper'+t,'chest',s*shoulder,.467,0)
      const upper=giant||crouched?skin:coat
      b.orb(upper,0,-.025,0,.089*wide,.102*wide,.099*wide)
      b.loft(upper,[[-.322,.061*wide,.062*wide],[-.269,.078*wide,.074*wide],[-.16,.084*wide,.085*wide],[-.067,.081*wide,.082*wide],[.017,.062*wide,.064*wide]],9)
      if(hero||role==='police'||role==='road') {
        b.cyl(accent,0,-.155,0,.086*wide,.046,.086*wide)
        b.box(coal,s*.082*wide,-.091,0,.016,.069,.076)
        b.box(accent,s*.091*wide,-.088,0,.006,.014,.05)
      }
      joint('fore'+t,'upper'+t,0,-.307,0)
      const fore=hero?coat:skin, foreLen=giant||hook||mourning?.36:.255
      b.orb(fore,0,0,0,.068*wide,.065*wide,.068*wide)
      b.loft(fore,[[-foreLen,.05*wide,.049*wide],[-foreLen+.042,.058*wide,.054*wide],[-.103,.069*wide,.066*wide],[-.051,.073*wide,.069*wide],[.017,.052*wide,.054*wide]],8)
      if(cat||giant) {
        b.cyl(ink,0,-.106,0,.071*wide,.127,.079*wide)
        b.rivet(cat?brass:trim,s*.074*wide,-.1,.001,.042,.027)
      }
      if(!hero) b.cyl(wound,0,-foreLen+.064,0,.059*wide,.027,.06*wide)
      else b.cyl(ink,0,-foreLen+.014,0,.061*wide,.045,.059*wide)
      b.orb(hero?coal:skin,0,-foreLen-.043,.009,.053*wide,.071*wide,.057*wide)
      if(!hero)for(let j=0;j<4;j++) {
        const z=(j-1.5)*.024, end=mourning||hook||crouched?.184:.104
        b.link(mourning||hook?accent:skin,0,-foreLen-.054,z,s*.012,-foreLen-end-.012*Math.sin(j),z*1.41+.018,.014*wide,.004,5)
      }
      joint('thigh'+t,'hips',s*(wet?.151:giant?.142:.103),-.014,0)
      const leg=giant?1.35:wet?1.15:1
      b.loft(pants,[[-.405,.077*leg,.078*leg],[-.34,.086*leg,.081*leg],[-.185,.093*leg,.1*leg],[-.101,.103*leg,.11*leg],[.029,.088*leg,.094*leg]],9)
      if(hero||role==='garage')b.bevel(cat?enamel:pants,s*.088,-.227,.017,.048,.145,.141)
      joint('calf'+t,'thigh'+t,0,-.385,0)
      b.loft(pants,[[-.362,.062*leg,.069*leg],[-.301,.072*leg,.073*leg],[-.148,.081*leg,.087*leg,-.018],[-.043,.078*leg,.079*leg],[.034,.074*leg,.076*leg]],9)
      if(hero||role==='guard'||role==='police')b.orb(cat?steel:coal,0,-.012,.066,.071,.086,.039)
      if(cat)b.link(trim,s*.063,-.085,.011,s*.062,-.308,.021,.021)
      joint('foot'+t,'calf'+t,0,-.361,0)
      b.loft(ink,[[-.109,.082,.143,.051],[-.075,.082,.143,.051],[-.045,.079,.134,.041],[.008,.071,.083],[.064,.07,.072]],10)
      b.loft(cat?accent:coal,[[-.108,.081,.144,.051],[-.092,.082,.144,.051]],10)
    }
    if(cat) {
      joint('tail','hips',0,.007,-.137)
      b.link(hair,0,0,0,0,-.284,-.208,.046,.044)
      joint('tip','tail',0,-.284,-.208)
      b.link(hair,0,0,0,.098,-.038,-.241,.044,.035)
      b.orb(hair,.098,-.038,-.241,.036,.036,.036)
    }
    return {geometry:b.geometry(),joints}
  }


  function actor(bank,a) {
    const hero=a.id<4, variant=hero?a.id:(a.variant??a.id)%16
    const type=hero?'hero':a.kind
    const key=type+((type==='common'||hero)?variant:'')
    const data=bank.get('body:'+key,()=>{
      const d=buildBody(hero,variant,type)
      bank.own(d.geometry)
      return d
    })
    const skin=bank.material('actors',()=>{
      const m=new T.MeshPhongMaterial({vertexColors:true,specular:0x141718,shininess:12})
      // Der Saum trennt dunkle Kleider von dunklen Innenräumen. Kleine
      // Farbvariationen bleiben auch bei Bewegung an der Stoffoberfläche.
      m.onBeforeCompile=shader=>{
        shader.vertexShader='varying vec3 restPos;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nrestPos=position;')
        shader.fragmentShader='varying vec3 restPos;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',`
          float contour=pow(1.0-abs(dot(normalize(vViewPosition),normal)),3.);
          float weave=sin(630.*restPos.y+105.*restPos.x)*sin(495.*restPos.z+415.*restPos.x);
          outgoingLight=outgoingLight*(.965+.06*weave)+diffuseColor.rgb*.09+vec3(.055,.069,.085)*contour;
          #include <opaque_fragment>`)
      }
      return m
    })
    const mesh=new T.SkinnedMesh(data.geometry,skin), bones={},list=[]
    mesh.name='Figur '+key; mesh.frustumCulled=false
    for(const {name,parent,pos} of data.joints){
      const bone=bones[name]=new T.Bone()
      bone.name=name;bone.position.copy(pos)
      ;(bones[parent]||mesh).add(bone)
      list.push(bone)
    }
    mesh.bind(new T.Skeleton(list))
    if(hero)bones.head.add(photo(bank,variant))
    const scale=hero?[1.031,.967,.982,.873][variant]:
      ({koloss:1.43,blaeh:1.087,faenger:1.107,springer:.93,trauernde:.949})[type]||(.97+.017*(variant%5))
    const width=type==='common'?.94+(variant%4)*.045:1
    mesh.scale.set(scale*width,scale,scale)
    let ghost, equipped, weapon, pop
    if(hero) {
      const shader=bank.material('outline',()=>new T.MeshBasicMaterial({
        color:0x83ded8,transparent:true,opacity:.16,depthFunc:T.GreaterDepth,depthWrite:false,
        blending:T.NormalBlending,fog:false,side:T.BackSide
      }))
      ghost=new T.SkinnedMesh(mesh.geometry,shader)
      ghost.bind(mesh.skeleton,mesh.bindMatrix)
      ghost.frustumCulled=false
      ghost.renderOrder=6
      mesh.add(ghost)
    }
    let cycle=variant*.986, fall=0, pace=0, prevYaw=a.yaw||0
    // Zwei Gelenke pro Arm. Der Ellbogen liegt auf dem Schnittkreis beider
    // Reichweiten und wird nach aussen und unten geführt. Dadurch folgt die
    // Stützhand dem Schaft auch bei hohem Ziel und beim Waffenwechsel.
    const down=vector(0,-1,0), direction=vector(0,0,0), elbow=vector(0,0,0)
    const target=vector(0,0,0), forearm=vector(0,0,0), inv=new T.Quaternion()
    function grasp(side,point) {
      const upper=bones['upper'+side], fore=bones['fore'+side]
      direction.subVectors(point,upper.position)
      const length=Math.max(.015,Math.min(.603,direction.length()))
      direction.normalize()
      const reach=(length*length+.307*.307-.3*.3)/(2*length)
      elbow.set(side*.62,-1,-.22)
      elbow.addScaledVector(direction,-elbow.dot(direction)).normalize()
      elbow.multiplyScalar(Math.sqrt(Math.max(0,.307*.307-reach*reach))).addScaledVector(direction,reach)
      forearm.copy(direction).multiplyScalar(length).sub(elbow).normalize()
      upper.quaternion.setFromUnitVectors(down,elbow.normalize())
      forearm.applyQuaternion(inv.copy(upper.quaternion).invert())
      fore.quaternion.setFromUnitVectors(down,forearm)
    }
    const sgn=a.id%2?1:-1
    function update(a,time,dt,covered) {
      const speed=a.speed||0, move=clamp(speed/3.65)
      const sick=hero&&(a.hp+(a.temp||0)<31), hurt=clamp((a.hit||0)/.28)
      const wind=a.action==='wind'||a.action==='throw'?1:0
      const leap=Math.sin(PI*(a.leap||0)), climb=Math.sin(PI*(a.climb||0))
      const captive=a.pinned!=null, free=!(a.dead||a.down||captive)
      const seated=type==='trauernde'&&(a.rage||0)<1&&!a.dead
      const spring=type==='springer', giant=type==='koloss', hook=type==='faenger'
      const dragging=a.victim!=null, strike=clamp((a.attack||0)/.42)
      const shock=Math.sin(PI*hurt), hitLeg=a.hitZone==='leg'?shock:0
      const limp=sick?.37:hitLeg*.55
      const fallen=free?0:hero?1:ramp(a.death||0,0,.62)
      fall+=Math.min(1,dt*(hero?9:24))*(fallen-fall)
      pace+=Math.min(1,dt*11)*((free?move:0)-pace)
      cycle+=dt*(.7+Math.min(14,speed*(hero?3.26:2.7+(variant%4)*.19)))*(giant?.79:1)
      const gait=Math.sin(cycle), bob=Math.abs(Math.cos(cycle))*pace
      const breath=Math.sin(time*(sick?4.15:hero?2.2:2.75)+a.id), idle=Math.sin(time*1.2+variant)
      const kneel=hero&&a.eye>.7&&a.eye<(variant===3?1.3:1.53)?1:0
      const lean=(spring?.31:giant?.12:hook?.185:hero?.045:.11)+.135*pace+.12*limp+.34*wind
      const grip=dragging||captive?.5+.5*Math.sin(time*13):0
      const blade=hero?0:Math.sin(strike*PI)
      const tilt=hero?Math.max(-.68,Math.min(.68,a.pitch||0)):0
      const slouch=seated?1:0
      const bent=hitLeg*.6+kneel*.82+(spring?.41:0)+.17*pace
      const turn=Math.atan2(Math.sin(a.yaw-prevYaw),Math.cos(a.yaw-prevYaw))
      prevYaw=a.yaw
      mesh.position.set(a.x,a.y,a.z)
      mesh.rotation.y=PI-a.yaw
      bones.hips.position.y=.87-.056*bob-.23*bent*bent-.648*slouch-.73*fall
        +.005*breath-.06*limp-.087*climb-.016*slouch
      bones.hips.rotation.set(-1.45*fall,.106*gait*pace,.026*idle+.06*limp+.1*sgn*fall)
      bones.chest.rotation.set(lean*(1-fall)-tilt*.5+.22*slouch+.017*breath-.32*shock+.08*grip,
        -.176*gait*pace+.36*sgn*blade+.05*idle+.05*turn,sgn*.138*shock+.08*limp+.21*sgn*fall)
      bones.head.rotation.set(-.58*lean+.08*idle-.41*tilt+.46*slouch+(a.hitZone==='head'?-.63*shock:0)
        +.26*fall+.19*(a.action==='stun'?1:0),idle*(hero?.088:.18)+.15*blade,.076*breath+sgn*.19*shock)
      if(bones.tail){
        bones.tail.rotation.y=.35*Math.sin(2.34*time)+.25*pace
        bones.tip.rotation.set(.37*idle,.52*Math.sin(3.4*time),0)
      }
      for(const s of sides) {
        const offset=gait*s, fwd=offset*pace, lift=Math.max(0,s*Math.cos(cycle))*pace
        const thigh=bones['thigh'+s],calf=bones['calf'+s],foot=bones['foot'+s]
        thigh.rotation.set(-.57*fwd-.38*lift-bent*(1-fall)-.54*climb-.42*leap-1.72*slouch-.32*fall,-s*.06,s*(.052+.29*slouch+.09*fall))
        calf.rotation.x=.71*lift+1.84*bent*(1-fall)+.86*climb+.64*leap+.65*slouch+.36*fall
        foot.rotation.x=-.81*bent-.32*lift+.18*pace-.18*fall
        const upper=bones['upper'+s],fore=bones['fore'+s]
        const armHurt=a.hitZone==='arm'&&s===sgn?shock:0
        if(hero) {
          const busy=(a.progress||0)>0, sh=clamp((a.shove||0)/.35), reload=a.reload||0
          const press=Math.sin(sh*PI),flash=(a.flash||0)*1.4
          const supporting=s===1
          upper.rotation.set((supporting?-.93:-.53)-.53*tilt-.42*press-.13*pace+flash+.41*fall+(busy?.36:0),
            s*.24,s*(.155+.19*reload+.23*fall))
          fore.rotation.set((supporting?-.9:-1.47)-.44*press-flash+.27*Math.sin(PI*reload),
            -s*.37,0)
        } else {
          const rear=giant?.49:spring?.87:.41, reach=(a.action==='hunt'?.36:.13)+rear*pace
          const reachOut=s===sgn?.98:.58
          upper.rotation.set(-reach+.63*fwd-.37*idle-1.39*blade*reachOut-.93*wind-.99*leap
            -1.82*climb-1.11*slouch-(hook&&dragging?1.21:.41*grip)+.38*fall+.81*armHurt,
            s*.13*idle,s*(.116+.22*blade+.27*fall+.32*leap+.23*wind))
          fore.rotation.x=-.19-.27*pace-.42*lift-.55*wind-.8*slouch-.15*blade-.42*armHurt
        }
      }
      if(hero){
        ghost.visible=!!covered&&!a.dead
        if(equipped!==a.weapon) {
          if(weapon)bones.chest.remove(weapon)
          equipped=a.weapon;weapon=null
          if(equipped&&equipped!=='turret'){
            weapon=L.art.prop(bank,equipped)
            bones.chest.add(weapon)
          }
        }
        if(weapon) {
          weapon.visible=!a.dead
          const brace=Math.sin((a.shove||0)*PI/.35)
          const sidearm=equipped==='pistol'||equipped==='dual'
          const distance=(sidearm?.465:.29)+.078*brace-(a.flash||0)*.56
          weapon.position.set(-.067,.438+.006*breath,distance)
          weapon.rotation.set(-tilt*.45+.31*Math.sin((a.reload||0)*PI),PI,-.27*(a.reload||0))
          if(!a.dead){
            const stockOffset=sidearm?.037:equipped==='pump'||equipped==='mini'?.071:.012
            const supportOffset=sidearm?.003:equipped==='uzi'?.15:.218
            target.set(-.006,-.066,stockOffset).applyQuaternion(weapon.quaternion).add(weapon.position)
            grasp(-1,target)
            target.set(-.036,-.045-.14*Math.sin(PI*(a.reload||0)),-supportOffset)
              .applyQuaternion(weapon.quaternion).add(weapon.position)
            grasp(1,target)
          }
          if(!pop) {
            pop=L.art.flash(bank)
            bones.chest.add(pop)
          }
          pop.visible=(a.flash||0)>.025
          if(pop.visible) {
            const dist=L.art.lengths[equipped]||.34
            pop.position.set(-.077,.41+dist*Math.sin(tilt*.45),distance+dist*Math.cos(tilt*.45))
            pop.scale.setScalar(.18+Math.random()*.12)
          }
        } else if(pop)pop.visible=false
      }
    }
    return {mesh,update,dispose(){mesh.skeleton.dispose();mesh.removeFromParent()}}
  }
  L.art.actor=actor
})()
