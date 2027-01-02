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
    [0x867484,0x43383f,0xd9c4a0,'rain',3],[0x667744,0x393b2a,0xb74429,'hunter',1],
    [0x2d465d,0x242f42,0xd05937,'rail',0],[0xb0372b,0x2c3543,0xe59826,'medic',1],
    [0xceb486,0x3b3d44,0x387465,'shop',2],[0x99b9bc,0xb0c8c2,0x43738b,'patient',0],
    [0xa24432,0x3e483d,0xc37f2b,'logger',1],[0x293f78,0x333853,0xdf7743,'ski',1]
  ]
  const mutations={
    springer:[0x873932,0x4c3531,0xdc8053,'leaper',0],
    faenger:[0x416760,0x324640,0xa9e2ae,'angler',1],
    blaeh:[0x879045,0x5c4c32,0xd6cd71,'blister',0],
    koloss:[0x875b52,0x413e42,0xcd783d,'giant',0],
    trauernde:[0xc7c7b9,0x8d8883,0x8c2c36,'mourner',2],
    shield:[0xd86623,0x33444a,0xedce72,'marshal',0],
    rammer:[0x692e2b,0x3c3841,0xffb836,'rescue',0],
    acid:[0x397261,0x23403d,0xdeef57,'sprayer',0]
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

  // Eine Tafel mit gerader Trefferkontur. Die herausgerissene Ecke sitzt
  // rechts im Bild, wenn man dem Träger gegenübersteht. Das Blech, die
  // auflackierten Streifen und die Griffbügel sind eine gemeinsame Charge.
  function shieldPanel(bank,dimensions) {
    const material=bank.material('road-metal',()=>{
      const mat=new T.MeshPhongMaterial({vertexColors:true,shininess:17,specular:0x4a3930})
      // Rückstrahlende Farbe bleibt in dunklen Gängen lesbar. Der Rahmen
      // und das blanke Blech bleiben deutlich matter als die Warnstreifen.
      mat.onBeforeCompile=shader=>{
        shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',`
          outgoingLight+=diffuseColor.rgb*(.07+.25*smoothstep(.41,.88,diffuseColor.r));
          #include <opaque_fragment>`)
      }
      return mat
    })
    return bank.mesh('Absperrtafel',material,b=>{
      const w=dimensions.w/2,h=dimensions.h/2,cut=.24
      const orange=0xf36222,white=0xffefd1,lead=0x51534e
      // Jede Farbfläche wird an den Kanten des Blechs abgeschnitten.
      // Kein durchsichtiges Rechteck im ausgesparten Sichtfenster.
      function stripes(left,right,bottom,top){
        b.box(lead,(left+right)/2,(bottom+top)/2,0,right-left,top-bottom,.032)
        for(let i=-6;i<7;i++){
          const step=.172,y=i*step
          let strip=[[left,y+left*.66],[right,y+right*.66],[right,y+right*.66+step],[left,y+left*.66+step]]
          for(const [limit,sign] of [[bottom,1],[top,-1]]){
            const clipped=[]
            for(let n=0;n<strip.length;n++){
              const a=strip[n],c=strip[(n+1)%strip.length]
              const inside=(a[1]-limit)*sign>=0
              if(inside)clipped.push(a)
              if(inside!==((c[1]-limit)*sign>=0)){
                const u=(limit-a[1])/(c[1]-a[1])
                clipped.push([a[0]+(c[0]-a[0])*u,limit])
              }
            }
            strip=clipped
          }
          if(strip.length<3)continue
          const geo=new T.BufferGeometry()
          geo.setAttribute('position',new T.Float32BufferAttribute(strip.flatMap(([x,y])=>[x,y,.0165]),3))
          const idx=[]
          for(let j=1;j<strip.length-1;j++)idx.push(0,j,j+1)
          geo.setIndex(idx);geo.computeVertexNormals();b.add(geo,i%2?orange:white)
        }
      }
      stripes(-w,w,-h,h-cut)
      stripes(-w,w-cut,h-cut,h)
      for(const s of sides){
        const end=s<0?h:h-cut
        b.box(trim,s*(w-.012),(end-h)/2,.014,.023,end+h,.027)
        b.box(coal,s*.249,-.046,-.025,.051,.962-(s>0?.17:0),.033)
        for(let j=0;j<4;j++){
          const y=-.536+j*.273
          b.tube(ink,s*(w-.038),y,.019,.016,.008)
          b.tube(dust,s*(w-.038),y,.026,.008,.008)
        }
        const x=s*.19
        b.cyl(ink,x,.044,-.093,.017,.252)
        for(const u of sides)b.tube(steel,x,.044+u*.119,-.055,.014,.103)
      }
      b.box(steel,-cut/2,h-.016,.013,2*w-cut,.032,.028)
      b.box(steel,0,-h+.02,.016,2*w,.04,.031)
      b.box(coal,w-cut-.008,h-.127,.018,.016,.228,.028)
      b.box(steel,w-cut/2,h-cut-.017,.014,cut,.034,.036)
      for(let j=0;j<6;j++){
        const x=w-cut+.019+j*.038
        b.box(j%2?lead:dust,x,h-cut-.018,.031,.03,.047,.011,.31,0,(j%3-1)*.32)
      }
      b.tube(ink,-.017,.024,.022,.234,.012,.234,32)
      b.tube(white,-.017,.024,.032,.225,.014,.225,32)
      b.tube(0xb42819,-.017,.024,.041,.209,.014,.209,32)
      b.box(white,-.017,.024,.051,.317,.073,.011)
      for(let j=0;j<29;j++){
        const x=.411*Math.sin(17.38*j),y=.513*Math.sin(9.731*j)
        if((x>.18&&y>.283)||x*x+y*y<.063)continue
        b.box(j%3?lead:coal,x,y,.02,.014+.047*(j%4)/3,.003+.003*(j%3),.003,0,0,j*.632)
      }
      b.box(0x704538,-.197,-h+.035,.029,.379,.033,.041,-.48,0,.063)
      b.box(0xbab8aa,-.242,-h+.048,.056,.222,.014,.016,.36,0,.073)
    })
  }

  // Gleiche versiegelte Druckkartusche in der Faust und während des Flugs.
  function canister(bank){
    const mat=bank.material('cartridge',()=>new T.MeshPhongMaterial({
      vertexColors:true,emissive:0x162007,specular:0xb2c09a,shininess:27
    }))
    return bank.mesh('Druckkartusche',mat,b=>{
      b.cyl(0xa1de2f,0,-.019,0,.074,.198,.075)
      b.cyl(0xefff78,0,.095,0,.052,.041,.074)
      for(const s of sides){
        b.cyl(ink,0,s*.085-.016,0,.078,.025)
        b.cyl(dust,0,s*.085-.015,0,.079,.007)
        b.box(ink,0,-.011,s*.074,.077,.077,.007,0,0,.785)
        b.box(0xeafa87,0,-.006,s*.081,.014,.045,.007)
      }
      b.cyl(steel,0,.13,0,.052,.033)
      b.cyl(0xfd8a28,0,.157,0,.028,.022)
      b.torus(steel,.019,.164,0,.032,.005,0,0,.31,11)
    })
  }
  L.art.canister=canister

  function buildBody(hero,id,type) {
    const mutant=mutations[type], v=id%16
    const [coat,pants,accent,role,style]=hero?suits[id]:mutant||outfits[id]
    const cat=role==='exo',giant=role==='giant',wet=role==='blister',hook=role==='angler'
    const crouched=role==='leaper',mourning=role==='mourner'
    const ram=role==='rescue',acid=role==='sprayer',guard=role==='marshal'
    const skin=hero?profiles[id][8]:mutant?[0xab7665,0x91a989,0x9f9f6d,0xac7562,0xcfc0b0,0x988975,0xb27b6d,0xa7b683][Object.keys(mutations).indexOf(type)]:[0xa39781,0xa1988c,0x8a7973,0xb0a38c,0x827871,0xbaa796][v%6]
    const hair=hero?profiles[id][9]:mourning?0x261e22:[0x322b28,0x493b33,0x2f2926,0x77634d,0x302925][v%5]
    const b=new Batch(),joints=[],offsets={}
    function joint(name,parent,x,y,z){
      const pos=vector(x,y,z)
      offsets[name]=parent?pos.clone().add(offsets[parent]):pos.clone()
      b.bind(joints.length,offsets[name]);joints.push({name,parent,pos})
    }
    const hip=.87,shoulder=cat?.245:giant?.345:ram?.288:acid?.189:wet?.316:hook?.193:crouched?.247:hero&&id===0?.24:.207
    joint('hips',null,0,hip,0)
    b.loft(pants,[[-.138,.148,.089],[-.075,.188,.13],[.03,.179,.119],[.09,.155,.101]])
    b.loft(ink,[[.001,.18,.13],[.062,.181,.13]])
    b.box(steel,0,.029,.134,.074,.044,.015)
    if(hero||role==='guard'||role==='police') for(const side of sides){
      b.bevel(coal,side*.173,.014,.072,.076,.134,.084)
      b.box(trim,side*.174,.038,.116,.048,.013,.008)
    }
    joint('chest','hips',0,.036,0)
    const belly=wet?.248:giant?.243:ram?.219:acid?.144:hook?.131:cat?.191:hero&&id===0?.202:.17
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
    // Die kleinen Kennzeichen teilen das vorhandene Skelett und Material.
    if(role==='rail'){
      b.box(ink,0,.34,.16,.043,.298,.016,0,0,.07)
      for(const s of sides)b.box(accent,s*.111,.476,.116,.062,.035,.079,0,0,s*.25)
      b.bevel(dust,-.098,.307,.164,.079,.092,.018)
      b.box(accent,-.098,.327,.176,.081,.018,.007)
      for(let i=0;i<3;i++)b.box(brass,0,.104+.061*i,.162,.013,.013,.01)
    }else if(role==='medic'){
      for(const y of [.1,.418])b.loft(tape,[[y,.211,.165],[y+.029,.213,.164]])
      b.loft(accent,[[.156,.193,.163],[.251,.202,.161]])
      for(const s of sides)b.box(tape,s*.131,.363,.141,.036,.268,.021,0,0,-s*.14)
      b.bevel(ink,-.08,.315,.166,.08,.122,.048)
      b.cyl(coal,-.098,.4,.161,.006,.082,.006)
    }else if(role==='shop'){
      b.loft(accent,[[-.204,.205,.157],[-.021,.19,.144],[.18,.183,.162]])
      b.box(accent,0,.254,.16,.251,.34,.018)
      for(const s of sides)b.box(accent,.097*s,.455,.132,.033,.165,.032,.35)
      b.box(dust,.067,.355,.172,.078,.036,.008,0,0,-.1)
      b.box(0x214742,0,.111,.177,.181,.08,.01)
    }else if(role==='patient'){
      b.loft(coat,[[-.232,.213,.152],[-.057,.192,.137],[.157,.184,.151]])
      for(let i=-1;i<=1;i++)for(let j=0;j<6;j++)
        b.box(accent,.092*i,.033+j*.074,.156-.017*Math.abs(i),.015,.016,.009,0,0,.76)
      b.torus(accent,0,.511,0,.105,.019,PI/2)
    }else if(role==='logger'){
      for(let i=0;i<6;i++){
        const y=.042+i*.076
        b.loft(i%2?0x432625:0x74342c,[[y,.183+i*.006,.151],[y+.027,.184+i*.006,.151]])
      }
      for(const s of sides){
        b.box(0x301f21,.048*s,.261,.151,.023,.43,.019)
        b.box(0x333331,.12*s,.262,.141,.052,.5,.02,0,0,-s*.132)
        b.bevel(brass,.11*s,.191,.157,.051,.036,.014)
      }
    }else if(role==='ski'){
      b.loft(accent,[[.278,.197,.168],[.368,.216,.169],[.474,.212,.15]])
      b.box(ink,0,.294,.179,.018,.417,.015)
      b.torus(coat,0,.513,-.03,.137,.052,PI/2)
    }
    if(guard){
      b.loft(0xe36322,[[.074,.185,.156],[.249,.194,.162],[.463,.237,.165],[.543,.209,.109]],12)
      for(const s of sides){
        b.box(0xf6de91,s*.132,.373,.135,.046,.321,.027,0,0,-s*.18)
        b.box(tape,s*.136,.292,-.141,.045,.484,.034,0,0,s*.139)
        b.box(coal,s*.092,.135,.152,.134,.099,.042)
        b.box(steel,s*.092,.154,.179,.114,.016,.012)
      }
      b.loft(tape,[[.185,.203,.172],[.233,.202,.172]],12)
      b.link(coal,-.14,.516,.108,.129,.029,.168,.032)
    }
    if(ram){
      // Bergungsgeschirr mit verdrehten Zugriemen und gerissenem Gurtende.
      b.loft(0x84392f,[[.042,.215,.141],[.224,.263,.158],[.434,.36,.196],[.526,.326,.165],[.628,.153,.11]],12)
      b.orb(0x58312b,0,.49,-.164,.292,.222,.176,-.24)
      for(const s of sides){
        b.orb(skin,s*.218,.48,.018,.178,.168,.183,0,0,s*.287)
        b.box(ink,s*.149,.321,.166,.096,.517,.04,0,0,-s*.387)
        b.box(accent,s*.151,.32,.188,.073,.519,.021,0,0,-s*.387)
        b.box(ink,s*.148,.329,-.243,.111,.498,.073,0,0,-s*.3)
        b.box(accent,s*.151,.326,-.284,.07,.49,.023,0,0,-s*.31)
        for(const k of sides)b.box(0x8e5820,s*.16+k*.024,.342,.201,.005,.437,.007,0,0,-s*.387)
        b.box(steel,s*.132,.263,.213,.11,.065,.031,0,0,-s*.38)
        b.box(ink,s*.132,.263,.232,.062,.032,.011,0,0,-s*.38)
        b.box(coal,s*.208,.086,.078,.095,.194,.142,0,0,-s*.06)
      }
      b.torus(steel,0,.109,.206,.081,.022,.076,0,0,15)
      b.link(accent,-.041,.14,.177,.033,.065,.214,.029)
      b.box(brass,0,.371,-.363,.394,.115,.055,0,0,-.24)
      for(let j=0;j<4;j++)b.link(0xd18d38,.157+j*.021,.526,.18,.198+j*.026,.635+.015*(j%2),.148,.012,.003)
      const back=b.joint
      joint('strap','chest',-.178,.211,.17)
      b.box(accent,0,-.166,.008,.082,.349,.023,-.131,0,-.096)
      for(let j=0;j<4;j++)b.link(j%2?brass:accent,j*.018-.061,-.292,.021,j*.024-.084,-.371-(j%3)*.027,.045,.012,.002,5)
      b.bind(back,offsets.chest)
    }
    if(acid){
      // Schmaler Sprühanzug. Die hohe Flasche folgt der Schulter, am
      // gegenüberliegenden Arm sitzt die abnehmbare Druckkartusche.
      for(const s of sides){
        b.box(ink,s*.135,.3,.12,.062,.488,.036,0,0,-s*.168)
        b.box(trim,s*.128,.26,.142,.064,.044,.016,0,0,-s*.168)
        b.box(0x90c557,s*.093,.342,.151,.039,.071,.037)
      }
      b.loft(0x224945,[[.466,.201,.149],[.577,.172,.155],[.626,.131,.134]],11)
      b.box(coal,0,.295,-.164,.322,.449,.119)
      b.orb(0x718f38,.14,.527,-.012,.142,.142,.166)
      const back=b.joint
      joint('sprayer','chest',.189,.415,-.227)
      b.cyl(0x94bf2b,0,.044,0,.134,.541,.148,0,0,-.14,14)
      b.orb(0xc3dc40,.042,.313,0,.136,.096,.14)
      b.cyl(coal,.064,.409,0,.054,.102,.077,0,0,-.147)
      b.rivet(brass,.087,.453,0,.026,.214)
      b.torus(0xe15523,.179,.451,0,.067,.012,0,PI/2,0,12)
      for(const s of sides){
        b.cyl(ink,.006+s*.023,.042+s*.189,0,.151,.065,.151,0,0,-.143,13)
        b.cyl(steel,.007+s*.023,.046+s*.189,0,.152,.021,.152,0,0,-.143,13)
      }
      b.cyl(0x294346,-.038,-.234,0,.154,.093,.143,0,0,-.147)
      b.tube(ink,.059,.343,.122,.078,.063)
      b.tube(0xf5e38e,.059,.343,.157,.062,.018)
      b.link(red,.059,.343,.168,.098,.371,.168,.008,.004)
      for(let j=0;j<9;j++){
        const a=j*.342-1.4
        b.box(ink,.059+.049*Math.sin(a),.343+.049*Math.cos(a),.169,.006,.015,.005,0,0,-a)
      }
      b.link(ink,.075,.414,-.023,-.161,.489,-.168,.023)
      b.link(ink,-.161,.489,-.168,-.377,.261,-.166,.023)
      b.link(ink,-.377,.261,-.166,-.349,-.183,-.098,.023)
      b.link(0x538456,-.349,-.183,-.098,-.127,-.316,.119,.024)
      b.box(0xdeda9a,.004,.058,-.147,.147,.148,.012,0,0,.635)
      b.box(ink,.004,.063,-.161,.086,.079,.017,0,0,.635)
      for(let i=0;i<4;i++)b.orb(accent,.14,i*.051-.093,.038,.016,.043,.016)
      b.bind(back,offsets.chest)
    }
    if(wet) {
      // Der Druckbauch hat einen eigenen Drehpunkt. Der Oberkörper trägt
      // Kragen und Schultern, der eingerissene Saum bewegt sich mit dem Bauch.
      const chest=b.joint
      joint('belly','chest',0,.221,.059)
      b.loft(skin,[[-.336,.103,.104],[-.302,.242,.225],[-.199,.335,.324],[-.05,.384,.376],
        [.076,.367,.35],[.205,.321,.267],[.283,.236,.217],[.325,.109,.134]],18)
      b.loft(coat,[[-.344,.132,.154],[-.301,.273,.242],[-.227,.329,.314],[-.19,.351,.345]],16)
      for(let j=0;j<21;j++) {
        const a=j*2.399,y=.223*Math.sin(j*3.72),r=.017+.037*(.5+.5*Math.sin(j*1.34))
        const span=.362*Math.sqrt(1-(y/.351)**2)
        const x=span*Math.sin(a),z=span*Math.cos(a)
        b.orb(j%4?accent:0x796534,x,y,z,r,r*1.28,r)
        if(j%3===0)b.orb(0xdcdca1,x*1.048,y+.015,z*1.048,r*.68,r*.59,r*.68)
      }
      for(const side of sides){
        b.link(0x687249,.044*side,.175,.297,.176*side,.064,.323,.008,.012)
        b.link(0x687249,.176*side,.064,.323,.23*side,-.071,.297,.012,.005)
        b.link(0x91854e,.184*side,-.208,.274,.253*side,-.12,.25,.009,.003)
      }
      b.bind(chest,offsets.chest)
      b.loft(0x657239,[[.457,.33,.206],[.506,.34,.223],[.568,.261,.158],[.599,.12,.097]],13)
      for(const s of sides)b.orb(0x97a04c,s*.197,.533,-.032,.142,.099,.123,0,0,-s*.33)
    }
    if(giant) {
      b.orb(0x644039,0,.519,-.194,.323,.309,.222,-.23,0,0,12)
      for(const s of sides) {
        b.orb(skin,s*.22,.466,-.029,.246,.235,.191,0,0,s*.37)
        b.orb(coat,s*.145,.382,.106,.173,.172,.095)
        b.link(0x432f2d,s*.134,.718,-.152,s*.33,.563,-.19,.092,.078)
        b.box(ink,s*.187,.34,.194,.054,.461,.031,0,0,-s*.44)
        for(let k=0;k<3;k++) {
          b.link(k%2?steel:ink,s*(.202+.038*k),.652-k*.026,-.228,s*(.319+.024*k),.708-k*.019,-.315,.024,.012)
          b.box(0x614d43,s*(.142+.038*k),.525-k*.086,-.37,.19,.042,.088,.23,0,s*.39)
        }
      }
    }
    if(crouched){
      // Doppelte, sichelförmige Schulterblätter, flacher Nacken und zwei
      // besonders lange Unterarme zeichnen das Profil schon im Lauf.
      for(const s of sides){
        b.orb(0x612b2c,s*.133,.424,-.108,.157,.214,.156,-.26,0,s*.19)
        for(let j=0;j<3;j++){
          const x=s*(.158-.025*j),y=.48-j*.072,z=-.216+j*.012
          b.link(0xb3583b,x,y,z,x*1.29,y+.095,z-.085,.048,.034)
          b.link(accent,x*1.29,y+.095,z-.085,x*1.17,y+.121,z-.17,.035,.003)
        }
      }
      b.orb(0x682930,0,.561,-.071,.145,.153,.146)
    }
    if(hook){
      b.orb(0x365c55,-.166,.543,-.052,.139,.219,.168,-.12,0,.32)
      b.orb(0x4e7364,-.203,.665,-.099,.097,.122,.155)
      for(let j=0;j<4;j++){
        const x=-.223-j*.021
        b.link(accent,x,.526,-.115,x-.075,.7+j*.039,-.235,.021,.008)
        b.link(0x688871,x-.075,.7+j*.039,-.235,x-.022,.763+j*.042,-.21,.009,.002)
      }
      for(let j=0;j<3;j++) {
        b.torus(j===1?0x637a58:0x273e36,-.058,.361,-.177-.027*j,.135,.017,.12,0,-.2)
        b.link(0x6e8760,-.211,.39,-.19,-.266,.265,-.14,.017,.009)
      }
    }
    if(!hero) {
      // Gerissene Säume, aufgetrennte Nähte und Reste eines zweiten
      // Stoffes sind Teil des jeweiligen Kleids und folgen dem Brustkorb.
      const torn=v%2?-1:1
      const scuff=new T.Color(coat).lerp(new T.Color(0x826a57),.52)
      const lining=new T.Color(coat).multiplyScalar(.43)
      const long=['doctor','cook','rain','mourner','scarf'].includes(role)
      const hem=long?-.278:-.007
      for(let j=0;j<5;j++){
        const k=(j+v)%5, x=torn*(.029*j+.019), drop=.038+.021*k
        const z=long?.159-.024*j/4:.137-.042*j/4
        b.loft(j%3?coat:scuff,[[hem-drop,.003,.003,z+.011,x-.012*torn],
          [hem-.025,.016,.007,z,x],[hem+.035,.017,.006,z-.004,x]],4)
      }
      if(!giant&&!wet){
        const x=torn*.087,angle=torn*(.43+.21*(v%4))
        for(let n=0;n<3;n++){
          const y=.193+.04*n, h=.048+.015*((n+v)%3)
          b.orb(n===1?shadow:lining,x,y,.138,.016,h,.009,0,0,angle,6)
          b.link(scuff,x-h*Math.sin(angle),y+h*Math.cos(angle),.145,
            x+.006,y-.012,.148,.004,.002,4)
        }
        b.link(lining,-x,.514,.091,-x-.032*torn,.404,.16,.016,.009,6)
        b.orb(wound,-x,.41,.16,.027,.053,.008,0,0,-.43*torn)
        b.orb(shadow,-x+.042,.394,.155,.013,.029,.006,0,0,.21*torn)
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
      if(['guard','police','tourist','hunter','garage','road','cook','rail'].includes(role)) {
        const hat=role==='cook'?dust:role==='road'?accent:coat
        b.cyl(hat,0,role==='cook'?.153:.112,0,.113,role==='cook'?.167:.079,.122)
        b.orb(hat,0,.081,.094,.121,.017,.087,.08)
        if(role==='road')b.orb(hat,0,.129,0,.117,.07,.13)
        if(role==='police'||role==='rail')b.box(brass,0,.113,.12,.046,.049,.008)
      }
      if(role==='logger'||role==='ski'){
        b.orb(role==='logger'?accent:coat,0,.105,-.012,.123,.086,.132)
        b.cyl(ink,0,.091,0,.123,.047,.126)
        if(role==='ski'){
          b.bevel(coal,0,.065,.112,.227,.087,.051)
          for(const s of sides)b.orb(s>0?0x537386:0x80a7b2,.052*s,.068,.143,.055,.033,.021)
        }
      }
      if(guard){
        b.loft(0xe89932,[[.073,.144,.147,.009],[.098,.135,.135],[.157,.117,.121],[.203,.071,.075]],12)
        b.orb(0xf9b942,0,.066,.051,.156,.021,.163,-.067,0,.09,12)
        b.box(ink,-.012,.113,.137,.064,.058,.021)
        b.tube(tape,-.012,.114,.153,.02,.021)
        for(const s of sides){
          b.rivet(0xe7841a,s*.116,.012,0,.048,.052)
          b.link(coal,s*.108,-.003,0,s*.055,-.112,.056,.009)
        }
      }
      if(ram){
        b.loft(0x893026,[[.008,.126,.136,-.023],[.092,.132,.151,-.025],[.168,.091,.115,-.021],[.183,.047,.051]],10,true)
        b.box(ink,0,.053,.116,.239,.043,.057,.103,0,.096)
        for(const s of sides){
          b.box(0xb85a3c,s*.107,-.018,.036,.037,.132,.134,-.25,0,-s*.145)
          b.link(trim,.101*s,.038,.133,.077*s,-.089,.145,.01)
        }
        b.link(trim,-.081,-.093,.139,.069,-.093,.147,.009)
        b.link(trim,-.084,-.047,.133,.083,-.047,.144,.008)
        b.box(0xe9d1ad,0,.101,.115,.079,.021,.02)
        b.box(0xe9d1ad,0,.101,.119,.021,.069,.02)
      }
      if(acid){
        b.orb(0x2e564d,0,.062,-.04,.128,.112,.119)
        b.tube(ink,-.046,.022,.113,.05,.038)
        b.tube(0x9bdb4a,-.046,.022,.134,.036,.013)
        b.tube(coal,0,-.074,.106,.071,.084,.082)
        b.tube(0x8da436,0,-.073,.154,.048,.033)
        for(let n=-2;n<=2;n++)b.box(ink,0,-.072+n*.013,.176,.062,.005,.007)
        b.link(coal,.061,-.092,.096,.151,-.123,.077,.023)
        b.link(coal,.151,-.123,.077,.154,-.153,-.091,.023)
        b.link(accent,.081,-.084,.113,.106,-.14,.129,.008,.004)
      }
      if(hook||crouched) {
        b.orb(shadow,0,-.089,.069,.083,.067,.074)
        for(let j=-3;j<=3;j++) b.cyl(dust,j*.018,-.089,.134,.007,.071,.001,.12,0,j*.086,6)
      }
      if(mourning){
        for(let j=0;j<9;j++){
          const a=(j-4)*.38, x=.108*Math.sin(a),z=-.108*Math.cos(a),length=.238+.058*Math.cos(j*2)
          b.loft(j%3?hair:0x3d2b2d,[[-length,.009,.011,z-.052,x*1.25],[-.125,.029,.032,z-.027,x*1.09],[.051,.034,.039,z,x]],6)
        }
        b.link(0x724938,-.091,.068,.057,.094,.056,.043,.019,.014)
      }
      if(crouched){
        b.orb(0x662e29,0,.064,-.028,.124,.118,.156,-.25)
        for(const s of sides)b.link(0xa56642,s*.094,.048,.099,s*.12,.109,-.121,.026,.038)
      }
      if(wet){
        b.orb(0x89905a,0,-.045,-.035,.152,.174,.153,0,0,0,12)
        b.orb(0x392728,0,-.075,.109,.072,.055,.041)
        for(const s of sides)b.orb(skin,s*.088,-.039,.054,.061,.079,.068)
        joint('jaw','head',0,-.062,.032)
        b.orb(0x868352,0,-.043,.049,.102,.055,.093)
        b.orb(0x4d2e30,0,-.016,.081,.072,.026,.061)
        for(let j=-2;j<=2;j++)b.cyl(dust,j*.022,-.007,.126,.008,.023,.012)
      }
      if(giant)b.torus(ink,0,-.126,0,.123,.045,PI/2)
    }
    for(const s of sides) {
      const t=String(s), wide=ram?(s===1?1.56:1.21):giant?1.82:wet?1.19:cat?1.16:1
      joint('upper'+t,'chest',s*shoulder,.467+(hook&&s<0?.133:acid&&s>0?.107:ram&&s>0?.036:0),0)
      const upper=giant||crouched?skin:coat
      b.orb(upper,0,-.025,0,.089*wide,.102*wide,.099*wide)
      b.loft(upper,[[-.322,.061*wide,.062*wide],[-.269,.078*wide,.074*wide],[-.16,.084*wide,.085*wide],[-.067,.081*wide,.082*wide],[.017,.062*wide,.064*wide]],9)
      if(ram&&s===1){
        b.orb(0x512d2a,.036,.014,.012,.187,.174,.197,-.4)
        // Die harte, zerschrammte Schale schiebt sich vor das Gesicht.
        b.loft(0x983729,[[-.138,.154,.148,.061,.024],[-.004,.213,.194,.087,.032],
          [.127,.176,.146,.061,.026],[.164,.111,.102,.059]],11,true)
        for(let j=0;j<3;j++)b.box(j===1?accent:steel,.092,.101-j*.08,.243,.213,.032,.063,.037,-.305,-.102)
        for(const t of [-1,1])b.rivet(brass,.231,.022+t*.057,.092,.016,.017)
      }
      if(guard||acid){
        b.cyl(guard?tape:accent,0,-.12,0,.092,.047,.093)
        b.box(ink,s*.085,-.192,.012,.026,.082,.057)
      }
      if(hero||role==='police'||role==='road') {
        b.cyl(accent,0,-.155,0,.086*wide,.046,.086*wide)
        b.box(coal,s*.082*wide,-.091,0,.016,.069,.076)
        b.box(accent,s*.091*wide,-.088,0,.006,.014,.05)
      }
      if(!hero&&!giant&&!crouched){
        const short=(v%2?1:-1)===s
        if(short){
          b.cyl(skin,0,-.227,0,.082*wide,.098,.078*wide,0,0,0,9)
          for(let j=0;j<5;j++){
            const r=(j-.6)*.76,x=s*.08*wide*Math.sin(r),z=.083*wide*Math.cos(r)
            b.link(coat,x,-.166,z,x+.009*s,-.208-.026*((j+v)%3),z+.013,.018,.003,4)
          }
        }else{
          b.cyl(accent,0,-.275,0,.079*wide,.032,.081*wide,0,0,.084*s,9)
        }
      }
      joint('fore'+t,'upper'+t,0,-.307,0)
      const fore=hero?coat:skin, foreLen=crouched?.401:hook&&s<0?.506:giant||hook||mourning?.36:.255
      b.orb(fore,0,0,0,.068*wide,.065*wide,.068*wide)
      b.loft(fore,[[-foreLen,.05*wide,.049*wide],[-foreLen+.042,.058*wide,.054*wide],[-.103,.069*wide,.066*wide],[-.051,.073*wide,.069*wide],[.017,.052*wide,.054*wide]],8)
      if(giant){
        b.loft(0x75433a,[[-.401,.108,.115],[-.332,.162,.169],[-.21,.18,.174],[-.119,.164,.139],[-.018,.127,.131]],10)
        b.cyl(0x35383a,0,-.283,0,.168,.084,.177,0,0,0,12)
        b.cyl(brass,0,-.292,0,.174,.015,.176,0,0,0,12)
        b.orb(0x8e5c4c,0,-.424,.026,.121,.119,.139)
        for(let j=-1;j<=1;j++)b.orb(0x68443d,s*.059,-.459,j*.067+.03,.066,.058,.051)
      }
      if(hook&&s<0){
        for(let j=0;j<7;j++){
          const y=-.062-j*.064
          b.cyl(j%2?0x3d644c:0x68866a,0,y,0,.084-j*.003,.045,.079-j*.002,.08,0,.17)
        }
        for(const dir of sides){
          b.link(0x67876b,0,-.45,dir*.035,-.046,-.551,dir*.116,.039,.023)
          b.link(accent,-.046,-.551,dir*.116,-.032,-.7,dir*.063,.023,.003)
        }
      }
      if(crouched){
        b.loft(0x985648,[[-.405,.051,.05],[-.26,.076,.066],[-.104,.093,.095],[-.029,.083,.082]],10)
        for(let j=0;j<3;j++)b.link(0xd6976f,.067*s,-.127-j*.068,-.012,.122*s,-.082-j*.068,-.066,.019,.003)
      }
      if(cat||giant) {
        b.cyl(ink,0,-.106,0,.071*wide,.127,.079*wide)
        b.rivet(cat?brass:trim,s*.074*wide,-.1,.001,.042,.027)
      }
      if(ram||guard||acid){
        b.cyl(ram?0x693c36:coal,0,-foreLen*.738,0,.07*wide,.118,.065*wide)
        b.cyl(accent,0,-foreLen*.792,0,.071*wide,.021,.07*wide)
        b.orb(guard?0x47392f:ink,0,-foreLen-.038,.006,.061*wide,.083*wide,.062*wide)
      }
      if(!hero) b.cyl(wound,0,-foreLen+.064,0,.059*wide,.027,.06*wide)
      else b.cyl(ink,0,-foreLen+.014,0,.061*wide,.045,.059*wide)
      b.orb(hero?coal:skin,0,-foreLen-.043,.009,.053*wide,.071*wide,.057*wide)
      if(!hero)for(let j=0;j<4;j++) {
        const z=(j-1.5)*.024, end=mourning||hook||crouched?.184:.104
        b.link(mourning||hook?accent:skin,0,-foreLen-.054,z,s*.012,-foreLen-end-.012*Math.sin(j),z*1.41+.018,.014*wide,.004,5)
      }
      joint('thigh'+t,'hips',s*(wet?.151:giant?.142:.103),-.014,0)
      const leg=giant?1.35:ram?1.17:wet?1.15:1
      b.loft(pants,[[-.405,.077*leg,.078*leg],[-.34,.086*leg,.081*leg],[-.185,.093*leg,.1*leg],[-.101,.103*leg,.11*leg],[.029,.088*leg,.094*leg]],9)
      if(hero||role==='garage')b.bevel(cat?enamel:pants,s*.088,-.227,.017,.048,.145,.141)
      joint('calf'+t,'thigh'+t,0,-.385,0)
      b.loft(pants,[[-.362,.062*leg,.069*leg],[-.301,.072*leg,.073*leg],[-.148,.081*leg,.087*leg,-.018],[-.043,.078*leg,.079*leg],[.034,.074*leg,.076*leg]],9)
      if(guard||ram||acid){
        if(role==='medic')b.cyl(tape,0,-.216,0,.084,.047,.082)
        if(guard)for(let j=0;j<2;j++)b.cyl(j?tape:coat,0,-.218-j*.062,0,.084,.038,.082)
        b.orb(coal,0,-.034,.071,.076*leg,.093,.047)
        b.box(ram?accent:steel,0,-.038,.113,.088,.035,.014)
      }
      if(hero||role==='guard'||role==='police')b.orb(cat?steel:coal,0,-.012,.066,.071,.086,.039)
      if(!hero&&s===(v%3?1:-1)){
        b.orb(ink,0,-.017,.071,.062,.047,.011,0,0,.37*s,7)
        b.orb(skin,0,-.018,.078,.046,.019,.009,0,0,.37*s,6)
        b.link(dust,-.046,-.059,.078,.031,-.033,.086,.003,.001,4)
        b.cyl(coal,0,-.297,0,.073*leg,.042,.074*leg,0,0,-s*.08,8)
      }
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


  const angle=x=>Math.atan2(Math.sin(x),Math.cos(x))
  // Die Navigation ist stufenlos. Für die sichtbaren Tritte dieselbe
  // Teilung und Oberkante wie beim Treppenbau in world-art verwenden.
  const streets=new Set(('avenue lane market street garden arcade square hospital petrol suburb roundabout village church chalets yard crossing depot platform').split(' '))
  function support(ground,x,z,fallback){
    const q=ground?.zoneAt?.(x,z)
    const height=ground?.floor?.(x,z)??fallback
    if(q&&!q.inside&&streets.has(q.kind)&&!(q.kind==='depot'&&z<q.back+6.6)){
      const centre=q.x+(q.wing?q.wing.dir*q.wing.w/2:0)
      const edge=(q.w+(q.wing?.w||0))/2-Math.abs(x-centre)
      if(edge<=1.49)return height+(edge>1.35?.178:.106)
    }
    if(!q?.rise||q.kind!=='stairs'&&q.kind!=='escalator')return height
    const count=Math.ceil(Math.abs(q.rise)/.16)
    const step=Math.min(count-1,Math.floor(count*clamp((q.front-z)/q.d)))
    const tread=q.y+q.rise*(step+.5)/count+.075
    return Math.max(tread,height+.072)
  }
  // Die Wucht gibt die Hauptrichtung vor. Ein getroffener Unterschenkel
  // bremst den Fuss, der Oberkörper läuft weiter. Alles bleibt in der
  // Darstellung, auch die Suche nach Platz neben einer Wand.
  function restingPlace(a,scale,ground){
    const yaw=a.yaw||0,impulse=a.impactYaw??yaw+PI
    const leg=a.hitZone==='leg', arm=a.hitZone==='arm',head=a.hitZone==='head'
    const side=a.hitSide||(a.id%2?1:-1),power=clamp(a.impactPower??.5)
    const stride=clamp((a.deathSpeed||0)/5)
    const seed=(a.id*.618034+.37*(a.variant||0))%1
    const speed=stride*(leg?1.63:head?.28:.72),force=(leg?.14:.51)+power*(leg?.35:.74)
    const x=Math.sin(impulse)*force+Math.sin(yaw)*speed,z=Math.cos(impulse)*force+Math.cos(yaw)*speed
    const axis=Math.atan2(x,z)+side*(arm?.81:leg?.35:head?.13:.26)+(seed-.5)*.63
    const advance=(.135+.235*stride+.116*power)*scale
    const radius=Math.min(.32,(a.kind==='blaeh'?.34:.235)*scale)
    let best
    // Je ein Test an Fuss, Knie, Becken, Schulter und Kopf. Bei schrägem
    // Gelände ist die Steigung Teil der Endlage. Nur beim Tod berechnen.
    for(const offset of [0,.38,-.38,.78,-.78,1.19,-1.19,1.58,-1.58,2.04,-2.04,2.58,-2.58,PI]){
      const dir=axis+offset*side,dx=Math.sin(dir),dz=-Math.cos(dir)
      for(const travel of [advance,0,.65*scale]){
        const cx=a.x+dx*travel,cz=a.z+dz*travel
        const floor=t=>ground?.floor?.(cx+dx*t,cz+dz*t)??a.y
        const base=floor(0),heel=floor(-.77*scale),top=floor(.78*scale)
        const slope=Math.atan2(top-heel,1.55*scale)
        const cost=Math.abs(offset)+Math.abs(travel-advance)*1.35
        if(best&&cost>=best.cost)continue
        if(Math.abs(slope)>.61||Math.abs(base-a.y)>.52&&Math.abs(base-floor(-travel))>.52)continue
        let space=true
        if(ground?.free)for(const f of [-.81,-.5,-.21,.06,.34,.62,.88]){
          const d=f*scale*Math.cos(slope)
          if(!ground.free(cx+dx*d,cz+dz*d,radius)||
             Math.abs(floor(d)-base-d*Math.tan(slope))>.22){space=false;break}
        }
        if(!space)continue
        best={dir,cx,cz,base,slope,cost}
        break
      }
      if(best?.cost===0)break
    }
    const rest=best||{dir:axis,cx:a.x,cz:a.z,base:ground?.floor?.(a.x,a.z)??a.y,slope:0}
    // Je nach Auftreffwinkel auf Bauch, Rücken oder seitlich landen.
    const face=Math.cos(rest.dir-yaw)>.04?1:-1
    rest.base=support(ground,rest.cx,rest.cz,rest.base)
    rest.turn=angle(rest.dir-yaw+(face<0?PI:0))
    rest.face=face;rest.side=side;rest.seed=seed
    rest.roll=side*(arm?.58:leg?.29:head?.1:.19)*(.73+.42*seed)
    rest.duration=(leg?.59:head?.44:arm?.55:.5)+.115*seed-.04*power
    rest.fold=leg?.65:head?.07:.19+.24*seed
    rest.clearance=(a.kind==='koloss'?.215:a.kind==='blaeh'?.295:.152)+.076*Math.abs(rest.roll)
    rest.stride=stride
    return rest
  }
  // Farbton und einfache Form wechseln gemeinsam. Dieselbe Textur wird von
  // allen Überlebenden einer Szene benutzt. Kein Material pro Bild.
  const cues={
    trapped:[0xff674e,'M21 26H9v44h12m54-44h12v44H75M34 45l-6 6c-14 14 0 27 13 14l8-8m13-6 6-6c14-14 0-27-13-14l-8 8M38 58l20-20'],
    down:[0xffad61,'M40 23h16v17h17v16H56v17H40V56H23V40h17z'],
    aid:[0xb9f586,'M39 27h18M48 18v18M25 68l23-19 23 19'],
    released:[0x79f0ef,'M12 48h26m-14-13L11 48l13 13M84 48H58m14-13 13 13-13 13M53 22 43 41m10 14L43 74'],
    revived:[0xabfda1,'M22 51l17 17 35-41'],
    friend:[0x83ded8,'']
  }
  function signal(bank,kind){
    return bank.material('status:'+kind,()=>{
      const [color,shape]=cues[kind]
      const c=document.createElement('canvas');c.width=c.height=96
      const ctx=c.getContext('2d')
      ctx.fillStyle='#061218e6'
      ctx.strokeStyle='#'+color.toString(16).padStart(6,'0')
      ctx.lineCap=ctx.lineJoin='round';ctx.lineWidth=4
      ctx.beginPath();ctx.arc(48,48,44,0,2*PI);ctx.fill();ctx.stroke()
      ctx.lineWidth=6;ctx.stroke(new Path2D(shape))
      const map=bank.own(new T.CanvasTexture(c));map.colorSpace=T.SRGBColorSpace
      return new T.SpriteMaterial({map,transparent:true,depthTest:false,depthWrite:false,fog:false,toneMapped:false})
    })
  }

  const heroScale=[1.031,.967,.982,.873]
  function actor(bank,a) {
    const hero=a.id<4, variant=hero?a.id:(a.variant??a.id)%16
    const guard=!hero&&a.kind==='common'&&a.gear==='shield'
    const type=hero?'hero':guard?'shield':a.kind
    const ram=type==='rammer',acid=type==='acid'
    const look=type==='common'&&outfits[a.occupation]?a.occupation:variant
    const key=type+((type==='common'||hero)?look:'')
    const data=bank.get('body:'+key,()=>{
      const d=buildBody(hero,look,type)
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
          // Lichtkegel in unmittelbarer Nähe abfangen, den Farbton erhalten.
          float peak=max(outgoingLight.r,max(outgoingLight.g,outgoingLight.b));
          float excess=max(0.,peak-.37);
          outgoingLight*=(min(peak,.37)+excess/(1.+1.74*excess))/max(.00001,peak);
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
    const scale=hero?heroScale[variant]:
      ({koloss:1.43,blaeh:1.087,faenger:1.107,springer:.93,trauernde:.949,rammer:2.08/1.8,acid:1.87/1.8,shield:1})[type]||(.97+.017*(variant%5))
    const width=type==='common'?.94+(variant%4)*.045:1
    mesh.scale.set(scale*width,scale,scale)
    function outline(cue){
      return bank.material('outline:'+cue,()=>new T.MeshBasicMaterial({
        color:cues[cue][0],transparent:true,opacity:cue==='friend'?.19:.44,
        depthFunc:T.GreaterDepth,depthWrite:false,fog:false,side:T.BackSide
      }))
    }
    let ghost, equipped, weapon, pop
    if(hero) {
      ghost=new T.SkinnedMesh(mesh.geometry,outline('friend'))
      ghost.bind(mesh.skeleton,mesh.bindMatrix)
      ghost.frustumCulled=false
      ghost.renderOrder=6
      mesh.add(ghost)
    }
    let cycle=variant*.986+a.id*2.397, fall=a.down||a.dead||a.pinned!=null?1:0, pace=0, prevYaw=a.yaw||0
    // Zwei Gelenke pro Arm. Der Ellbogen liegt auf dem Schnittkreis beider
    // Reichweiten und wird nach aussen und unten geführt. Dadurch folgt die
    // Stützhand dem Schaft auch bei hohem Ziel und beim Waffenwechsel.
    const down=vector(0,-1,0), direction=vector(0,0,0), elbow=vector(0,0,0)
    const target=vector(0,0,0), forearm=vector(0,0,0), inv=new T.Quaternion()
    function grasp(side,point,lower=.3) {
      const upper=bones['upper'+side], fore=bones['fore'+side]
      direction.subVectors(point,upper.position)
      const length=Math.max(.015,Math.min(.303+lower,direction.length()))
      direction.normalize()
      const reach=(length*length+.307*.307-lower*lower)/(2*length)
      elbow.set(side*.62,-1,-.22)
      elbow.addScaledVector(direction,-elbow.dot(direction)).normalize()
      elbow.multiplyScalar(Math.sqrt(Math.max(0,.307*.307-reach*reach))).addScaledVector(direction,reach)
      forearm.copy(direction).multiplyScalar(length).sub(elbow).normalize()
      upper.quaternion.setFromUnitVectors(down,elbow.normalize())
      forearm.applyQuaternion(inv.copy(upper.quaternion).invert())
      fore.quaternion.setFromUnitVectors(down,forearm)
    }
    // Den Kontakt der Gelenke mit dem Boden lösen, ohne die Längen der
    // Glieder zu ändern. Die Drehung geschieht im Koordinatensystem des
    // jeweiligen Elternknochens. Die Endpose wird danach nicht neu berechnet.
    const start=vector(0,0,0),end=vector(0,0,0),goal=vector(0,0,0)
    const local=new T.Matrix4(),turnBy=new T.Quaternion(),identity=new T.Quaternion()
    function contact(bone,y,z,clearance,weight,ground){
      bone.updateWorldMatrix(false,false)
      start.setFromMatrixPosition(bone.matrixWorld)
      end.set(0,y,z).applyMatrix4(bone.matrixWorld)
      const length=end.distanceTo(start),azimuth=Math.atan2(end.x-start.x,end.z-start.z)
      const desired=support(ground,end.x,end.z,mesh.position.y)+clearance*scale
      let dy=Math.min(.974*length,Math.max(-.974*length,desired-start.y))
      const flat=Math.sqrt(Math.max(0,length*length-dy*dy))
      for(const step of [0,.46,-.46,.96,-.96,1.46,-1.46,2.07,-2.07,PI]){
        goal.set(start.x+flat*Math.sin(azimuth+step),start.y+dy,start.z+flat*Math.cos(azimuth+step))
        if(!ground?.free||ground.free(goal.x,goal.z,.096*scale))break
      }
      local.copy(bone.parent.matrixWorld).invert()
      end.sub(start).transformDirection(local)
      goal.sub(start).transformDirection(local)
      turnBy.setFromUnitVectors(end,goal).slerp(identity,1-weight)
      bone.quaternion.premultiply(turnBy)
      bone.updateWorldMatrix(false,false)
    }
    let rest=null,alive=false
    function collapse(a,ground) {
      if(rest?.settled)return
      if(!rest){
        rest=restingPlace(a,scale,ground)
        // Beim Treffer aus der echten Lauf-, Hock- oder Angriffspose fallen.
        // Auch eine bereits am Boden eingelesene Figur braucht keine Anlaufzeit.
        if(alive&&(a.death||0)<.155){
          rest.pose=list.map(b=>b.quaternion.clone())
          rest.hip=bones.hips.position.clone()
          rest.length=bones.chest.scale.y
        }
      }
      const r=rest, f=r.face, side=r.side, time=a.death||0
      if(stone)stone.visible=false
      if(chargeBottle)chargeBottle.visible=false
      if(panel){
        panel.visible=a.shield>0
        damage.visible=a.shield<78
        const t=ramp(time,0,.45)
        panel.position.set(.43*t,1.105-1.021*t,.43+.26*t)
        panel.rotation.set(-PI*.5*t,side*.61*t,.04*Math.sin(time*15)*(1-t))
      }
      bones.chest.scale.y=1
      if(wet){
        const pressure=pulse(time,0,.051,.064,.163),slump=ramp(time,.085,.39)
        bones.belly.position.set(0,.22-.069*slump,.059)
        bones.belly.rotation.set(0,0,0)
        bones.belly.scale.set(1+.31*pressure-.36*slump,1+.19*pressure-.44*slump,1+.32*pressure-.57*slump)
        bones.jaw.rotation.x=.94*pressure+.42*slump
        for(const s of sides)bones['upper'+s].position.y=.467
      }
      const t=ramp(time,0,r.duration),land=ramp(time,.055,r.duration+.055)
      const recoil=pulse(time,0,.082,.098,r.duration*.8)
      const flex=Math.sin(PI*t),bounce=pulse(time,r.duration,r.duration+.055,r.duration+.067,r.duration+.17)
      const buckle=a.hitZone==='leg',head=a.hitZone==='head',arm=a.hitZone==='arm'
      const knee=buckle?.68*flex:.31*flex,drop=(1-Math.cos(t*PI*.5))
      const q=a.yaw||0
      mesh.position.set(a.x+(r.cx-a.x)*land,a.y+(r.base-a.y)*land,a.z+(r.cz-a.z)*land)
      mesh.rotation.y=PI-q-r.turn*land
      // Hüfte, Schultern und Kopf schlagen zeitversetzt auf. Becken und
      // Knöchel folgen der Längsneigung des Bodens.
      const hip=bones.hips
      hip.position.set(0,.87+(.025*r.stride-.06)*recoil-(.87-r.clearance)*drop-.127*knee+.018*bounce,0)
      hip.rotation.set(f*(PI/2-r.slope)*t-.18*flex,r.roll*t,side*(.05*land+.135*flex))
      bones.chest.rotation.set(f*.44*flex-(head?.19:.06)*recoil-f*(.019*land+.06*bounce),
        side*((arm?.63:.19)*flex+.066*land),side*((arm?.21:.08)*flex+.054*land))
      bones.head.rotation.set(-recoil*(head?.74:.17)+f*.31*flex-f*.065*land,
        side*((.26+r.seed*.38)*land+.27*recoil),-.125*side*land)
      for(const s of sides){
        const weak=s===-side
        const bent=r.fold*(weak?1:.21)
        const lift=(f<0?-bent:.015+.045*bent)*land
        const kick=(weak?.69:-.31)*flex*(.38+r.stride)
        const thigh=bones['thigh'+s],calf=bones['calf'+s],foot=bones['foot'+s]
        thigh.rotation.set(lift-knee-kick,-s*.21*land,s*(.07+.088*land+.27*bent*land))
        calf.rotation.set((f<0?2.03*bent:.09+bent*.28)*land+1.97*knee+Math.max(0,kick),0,0)
        foot.rotation.set((f<0?-.14:.82)*land-knee,-s*(.23+.78*r.seed)*land,0)
        const upper=bones['upper'+s],fore=bones['fore'+s]
        const reach=weak?(arm?.29:head?1.22:.76):.33+.7*r.seed
        const spread=(.076+reach*land+.69*flex)
        upper.rotation.set(-.33*(1-land)+f*.084*land-(weak?1:.35)*recoil,s*.13*flex,s*spread)
        fore.rotation.set(-.23*(1-land)+f*.106*land,-s*.06,s*((weak&&arm?-1.72:.17+.64*r.seed)*land+.24*flex))
      }
      if(r.pose){
        const keep=1-ramp(time,0,.155)
        hip.position.lerp(r.hip,keep)
        bones.chest.scale.y+=keep*(r.length-1)
        for(let i=0;i<list.length;i++)if(list[i]!==bones.jaw&&list[i]!==bones.belly){
          list[i].quaternion.slerp(r.pose[i],keep)
        }
        if(!keep){r.pose=null;r.hip=null}
      }
      const touch=ramp(land,.57,1)
      if(touch){
        mesh.updateMatrixWorld(true)
        contact(bones.chest,.731,.027,giant?.179:.127,touch,ground)
        for(const s of sides){
          const weak=s===-side
          const tuck=f<0?r.fold*(weak?.28:.07):0
          const guard=weak&&arm
          contact(bones['thigh'+s],-.385,0,.096+tuck,touch,ground)
          contact(bones['calf'+s],-.361,0,.099,touch,ground)
          contact(bones['foot'+s],-.071,.17,f<0?.19:.05,touch,ground)
          contact(bones['upper'+s],-.307,0,guard?.146:giant?.122:.078,touch,ground)
          contact(bones['fore'+s],hook&&s<0?-.56:spring?-.444:giant||hook||type==='trauernde'?-.4:-.297,.009,guard?.225:.057,touch,ground)
        }
      }
      r.settled=time>=r.duration+.17
    }
    const sgn=a.id%2?1:-1
    const hunch=type==='common'?[.09,.018,.143,.055][variant%4]:0
    const hobble=type==='common'&&variant%4===0
    const swing=type==='common'&&variant%4===1
    const lunge=type==='common'&&variant%4===2
    const sag=type==='common'&&variant%4===3
    const spring=type==='springer',giant=type==='koloss',hook=type==='faenger',wet=type==='blaeh'
    // Der Windup kommt aus der Simulation. Auch beim Einstieg mitten im
    // Ausholen lässt sich die Pose aus dem aktuellen Netzbild herstellen.
    function anticipation(a,time){
      if(!(a.wind>0))return 0
      if(!(a.windDuration>0))return 1
      return clamp(a.windAt==null?1-a.wind/a.windDuration:(time-a.windAt)/a.windDuration)
    }
    // Den Fuss aufsetzen, den Kosinussatz für die beiden Beinsegmente
    // lösen und die Sohle beim Entlasten vom Boden abrollen.
    function plant(s,advance,lift,spread,toe){
      const y=Math.max(.025,bones.hips.position.y-.122-lift)/Math.cos(spread),z=advance/Math.cos(spread)
      const knee=Math.acos(Math.max(-1,Math.min(1,(y*y+z*z-.385**2-.361**2)/(2*.385*.361))))
      const thigh=-Math.atan2(z,y)-Math.atan2(.361*Math.sin(knee),.385+.361*Math.cos(knee))
      bones['thigh'+s].rotation.set(thigh,-s*.052,s*spread)
      bones['calf'+s].rotation.set(knee,0,0)
      bones['foot'+s].rotation.set(-thigh-knee+toe,-s*(.074+.43*spread),-s*spread)
    }
    let stone,chargeBottle
    const panel=guard?shieldPanel(bank,L.shieldPose(a)):null
    let damage
    if(panel){
      mesh.add(panel)
      damage=bank.mesh('Treffer auf der Tafel',panel.material,b=>{
        for(let i=0;i<5;i++){
          const x=[-.14,.243,-.281,.164,-.143][i],y=[.062,.246,.319,-.297,-.414][i]
          const z=i===0?.061:.026
          b.tube(0x925c37,x,y,z,.026,.009)
          b.tube(ink,x,y,z+.005,.016,.008)
          for(let k=0;k<5;k++){
            const a=k*1.26+i
            b.box(k%2?steel:dust,x+.031*Math.cos(a),y+.031*Math.sin(a),z+.006,.044,.004,.003,0,0,a)
          }
        }
      })
      panel.add(damage)
    }
    function carryShield(a,time,ctx,wind){
      panel.visible=a.shield>0
      if(!panel.visible)return
      damage.visible=a.shield<78
      // Die geschlossene Fläche sitzt in Weltmetern direkt auf dem
      // Simulationsplan. Erst im ungeschützten Zustand dreht sie aus.
      const pos=L.shieldPose(a),raised=L.shieldRaised(a),strike=ctx?.forces?.get(a.id)
      mesh.updateMatrix()
      panel.position.set(pos.x,pos.y,pos.z).applyMatrix4(local.copy(mesh.matrix).invert())
      panel.rotation.set(0,a.yaw-pos.yaw,0)
      if(!raised){
        const rest=a.shieldOpen||0,open=clamp(rest*3.1+wind)
        const age=strike?.cue==='open'?time-strike.time:a.wind>0&&a.windAt!=null?time-a.windAt:1
        const turn=.55+.45*Math.min(ramp(age,0,.105),a.attack>0||a.wind>0||a.climb>0?1:ramp(rest,0,.115))
        panel.position.lerp(target.set(.488+.052*open,.872-.116*open,.067-.077*open),turn)
        panel.rotation.set((-.137-.19*open)*turn,(1.423+.155*open)*turn,(.093+.27*open)*turn)
      }
      // Die Griffe bleiben am Blech, der Ellbogen nimmt den Höhenweg auf.
      panel.updateMatrix()
      bones.chest.updateWorldMatrix(true,false)
      local.copy(bones.chest.matrixWorld).invert().multiply(mesh.matrixWorld).multiply(panel.matrix)
      for(const s of sides)if(raised||s===1)grasp(s,target.set(s*.19,.044,-.093).applyMatrix4(local))
      if(strike?.kind==='shield'&&strike.cue==='hit'){
        const t=time-strike.time
        bones.head.rotation.z+=.162*pulse(t,0,.035,.041,.18)
      }
    }
    function special(a,time,ctx,shock,hitSide,sideHit){
      const shape=L.bodyPose(a,time),winding=a.wind>0
      const kind=a.attackKind??(winding||a.attack>0?'melee':null)
      const progress=anticipation(a,time)
      const release=a.attack>0,elapsed=1-clamp((a.attack||0)/(kind==='lunge'?.68:.42))
      const load=winding?.14+.86*ramp(progress,0,.9):release?1-ramp(elapsed,0,.22):0
      const through=release?pulse(elapsed,0,.18,.27,.96):0
      const recoil=release?pulse(elapsed,.32,.72,.78,1):0
      const held=a.victim!=null,lash=held?.5+.5*Math.sin(13*time):0
      const flight=Math.sin(PI*(a.leap||0)),climbing=Math.sin(PI*(a.climb||0))
      const beat=cycle,walk=pace*(a.charge>0?1:(1-load)*(1-through))*(held?0:1)
      const step=Math.sin(beat)*walk,bob=Math.abs(Math.cos(beat))*walk
      const breath=Math.sin(time*2.93+a.id),shake=a.action==='stun'?.32:0
      const hip=bones.hips,chest=bones.chest,head=bones.head
      const mourn=type==='trauernde',seated=mourn?(!(a.rage>=1)?1:a.rageAt==null?0:1-ramp(time-a.rageAt,0,L.attackTimes.rise)):0
      const sob=mourn?Math.sin(time*(3.5+(a.rage||0)*2.21)+.52*Math.sin(time*4))*.5+.5:0
      const look=mourn?ramp(a.rage||0,.17,.63):0,brace=mourn?ramp(a.rage||0,.55,.94)*seated:0
      const retreat=hook&&held?1:0
      const windLeap=spring&&kind==='leap'?load:0
      const clench=wet&&kind==='spray'?Math.sqrt(load):0
      const spit=wet&&kind==='spray'?Math.sqrt(through):0
      const rock=kind==='rock',sweep=kind==='melee'||kind==='lunge'
      const attack=sweep?through:0,draw=sweep?load:0
      const missed=ctx?.strikes?.get(a.id)?.landed===false?attack:0
      const charging=ram&&a.charge>0,bracing=ram&&kind==='charge'&&winding
      const wall=ram&&a.action==='stun'?ramp(a.stun??1,0,.31):0
      const lob=acid&&kind==='lob'
      const stomp=bracing?Math.sin(progress*PI*4)*Math.sin(progress*PI):0
      // Der Arm schwingt schon vor dem Ablösen des Behälters nach vorne.
      const throwStart=lob?(winding?ramp(progress,.845,1):release?1:0):0
      const pressure=lob?load*(1-.79*throwStart):0
      const toss=lob?(winding?.72*throwStart:Math.max(through,.72*(1-ramp(elapsed,0,.32)))):0
      const heavy=giant?(rock?-1:1):0
      const transfer=heavy*(load-through*.91)
      let bend=.088+.065*walk,twist=-.116*step,roll=.026*step
      let spread=.094,stride=.252,shift=0,neck=0,headZ=.029,height=1
      if(spring){
        // Die Hüfte sinkt und die Hände reichen fast bis zum Boden,
        // bevor sich Knie und Schultern gemeinsam strecken.
        height=1.155
        bend=.36+.12*walk+.33*windLeap+.29*flight+(held?.33:0)+.22*attack
        spread=.108+.077*windLeap+.23*flight+(held?.091:0)
        neck=-.16-.19*windLeap;headZ=.067+.046*walk+.055*flight
        stride=.294
      }else if(hook){
        bend=.135+.055*walk-.26*load-.39*retreat+.093*lash+.21*attack
        twist+=.26*load-.136*retreat
        neck=.095-.057*retreat;spread+=.092*retreat;stride=.238
        headZ-=.059*retreat
      }else if(wet){
        const swing=Math.sin(beat-.61)*walk
        shift=.061*step
        roll=.117*step-.06*through
        bend=-.075+.059*bob+.023*breath-.221*clench+.55*spit+.135*attack-.101*recoil
        neck=-.59*clench+.26*spit-.184*recoil
        stride=.189;spread=.13
        const belly=bones.belly
        belly.position.set(-.063*swing,.22+.032*Math.sin(beat*2-.61)*walk+.045*clench-.06*spit,.059+.039*clench)
        belly.rotation.set(-.105*breath+.139*spit,.06*swing,.19*swing)
        belly.scale.set(1+.101*clench-.105*spit,1+.075*clench-.137*spit+.023*breath,1+.205*clench-.17*spit+.066*recoil)
        bones.jaw.rotation.x=.095+.088*breath+.22*clench+1.031*spit+.325*recoil
      }else if(giant){
        shift=.069*transfer+.04*step
        bend=.17+.087*walk-.139*load+.262*through+.15*Math.sin(progress*PI*2)*load
        twist+=-.48*transfer
        roll+=.052*transfer
        spread=.201+.014*load;stride=.208
        neck=-.037;headZ=.066
        if(rock&&winding&&!stone){
          stone=L.art.prop(bank,'rock');stone.name='Wurfstein'
          stone.position.set(-.012,-.55,.059);stone.scale.setScalar(.001/scale)
          bones['fore-1'].add(stone)
        }
        if(stone)stone.visible=rock&&winding
      }else if(ram){
        // Erst zwei Gewichtswechsel, dann Schulter vor und Blick in der
        // Laufrichtung halten. Nach dem Aufprall dreht die freie Seite auf.
        const shoulder=charging?1:bracing?load:0
        shift+=.048*stomp+.036*step-.035*shoulder
        bend=.131+.078*walk+.725*shoulder+.174*attack+.039*stomp-.135*wall
        twist+=-.536*shoulder+.547*wall+.293*draw-.38*attack
        roll+=.135*shoulder+.063*stomp-.254*wall
        spread=.149+.07*load;stride=charging?.391:.244
        neck=.028-.138*shoulder+.382*wall
        headZ=.025+.04*shoulder
        bones.strap.rotation.set(-.051-.236*walk-.423*shoulder+.133*Math.sin(beat*1.8),
          -.433*shoulder,.17*step-.217*stomp+.491*wall)
      }else if(acid){
        bend=.104+.083*walk-.159*pressure+.311*toss+.124*attack
        twist+=-.521*pressure+.442*toss+.14*draw-.27*attack
        roll=-.143+.175*step-.144*pressure+.089*toss
        spread=.083+.097*pressure;stride=.237
        neck=.076+.085*pressure-.21*toss
        const tank=bones.sprayer
        tank.rotation.set(-.137+.092*walk*Math.cos(beat)+.147*pressure,-.072,
          -.101+.051*step-.119*pressure+.031*Math.sin(time*37)*pressure)
        tank.position.y=.415+.03*bob+.074*pressure-.067*toss
        if(lob&&winding&&!chargeBottle){
          chargeBottle=canister(bank)
          chargeBottle.position.set(-.013,-.317,.042);chargeBottle.rotation.set(.19,.02,.493)
          chargeBottle.scale.setScalar(1/scale)
          bones['fore-1'].add(chargeBottle)
        }
        if(chargeBottle)chargeBottle.visible=lob&&winding
      }else if(guard){
        bend=.085+.108*walk+.195*attack-.18*draw
        twist+=.11-.33*draw+.442*attack
        roll+=.082*walk-.101*attack
        spread=.132;stride=.206
        neck=-.039
      }else if(mourn){
        bend=.078+.207*walk+.241*seated+.146*brace+.254*draw+.37*attack+.16*missed
        neck=seated*(.58-.87*look+.122*sob)-.103*walk
        twist+=.285*draw-.48*attack-.22*missed
        spread=.101+.087*seated+.06*draw
        stride=.385;shift=.042*step+.063*(draw-attack)
        headZ+=.038*walk
      }
      // Die rechnerische Kopfmitte ist auch das Ziel des Skeletts. Die
      // Hüfte wandert beim Vorbeugen zurück. Knie nehmen den Höhenweg auf.
      const transient=.013*breath-.04*bob-.039*through-.027*shock-.054*climbing
      bend+=.013*breath+shake+.16*climbing+shock*(a.hitZone==='body'?-.205:.077)
      const headY=shape.height*1.64/(1.8*scale)
      const y=headY-.036-.731*height*Math.cos(bend)+.027*Math.sin(bend)+transient
      const z=shape.lean/scale+headZ-.731*height*Math.sin(bend)-.027*Math.cos(bend)
      const extension=Math.abs(.11*transfer+.26*(draw+attack)*mourn+.193*retreat)+Math.abs(z*.34)
      const ceiling=.122+Math.sqrt(Math.max(.01,(.745*Math.cos(spread))**2-extension**2))
      hip.position.set(shift,Math.min(ceiling,y),z)
      hip.rotation.set(0,.07*step,0)
      chest.scale.y=height
      chest.rotation.set(bend,twist+.14*hitSide*shock,roll+(.13*hitSide+.09*sideHit)*shock)
      head.rotation.set(-.82*bend+neck-(a.hitZone==='head'?.64*shock:0),-.54*twist+.1*breath,
        .072*breath+.09*hitSide*shock+(hook?-.17:0))
      for(const s of sides){
        const front=s*step,lift=Math.max(0,s*Math.cos(beat))*walk
        const extended=hook&&s<0,upper=bones['upper'+s],fore=bones['fore'+s]
        const air=flight*(s===1?.09:.26),climb=climbing*(s===1?1:.37)
        const reach=front*stride+.25*seated+.072*windLeap+.085*(held?1:0)+s*(.11*transfer+.26*(draw+attack)*mourn+.193*retreat)
        plant(s,reach-z*.34+air+.227*climb,.126*lift+air+.25*climb+.093*Math.max(0,-s*stomp)+Math.max(0,hitSide*s)*shock*.069,
          spread,.28*lift-.22*climb-.22*air)
        const windArm=s<0?draw:0,releaseArm=s<0?attack:.44*attack
        let arm=-.23+.411*front+.397*windArm-1.38*releaseArm,lower=-.233-.22*lift-.42*windArm
        let open=.137+.2*windArm
        if(spring){
          arm=-.266+.343*front-.124*windLeap-1.27*flight-.98*releaseArm
          lower=-.33-.16*lift-.09*windLeap
          open=.116+.147*walk+.037*windLeap+.41*flight
          if(held){arm=-.831-.43*lash;lower=-.45+.17*lash;open=.143}
        }else if(hook&&extended){
          arm=held?-1.187+.139*lash:-.09+.162*front+.81*load-1.24*through-.56*releaseArm
          lower=held?-.242-.13*lash:-.2-.37*load;open=held?.168:.53+.3*load
        }else if(wet){
          upper.position.y=.467+.126*clench-.056*spit
          arm+=.245*clench-.49*spit;lower-=.54*clench+.19*spit
          open=.414+.043*clench+.389*spit
        }else if(giant){
          const strong=s===heavy
          arm=-.245+.254*front+(strong?(rock?-2.65:1.17)*load-1.431*through:-.49*load+.54*through)
          lower=-.21-.156*lift-(strong?.67*load:.12*load)
          open=.241+(strong?(rock?.33:.774)*load+.307*through:.18*load)
        }else if(ram){
          const front=s>0,lowered=charging?1:bracing?load:0
          arm=front?-.29+.206*step-.719*lowered+.436*draw-1.221*attack:
            -.177-.52*step-.33*draw+.213*lowered
          open=(front?.267:.168)+.092*walk+.167*lowered+.248*wall
          lower=front?-.395-.989*lowered-.47*draw:-.37-.473*lowered
          arm+=.286*wall-.111*Math.sin(time*13)*wall
        }else if(acid){
          if(s<0){
            arm=-.24+.271*front-2.204*pressure-1.027*toss+.71*draw-1.379*attack
            lower=-.419-.119*walk-.555*pressure+.147*toss
            open=.153+.44*pressure+.102*toss+.39*draw
          }else{
            arm=-.321+.224*front-.821*pressure+.839*toss
            lower=-.707-.187*pressure;open=.261+.157*pressure+.228*toss
          }
        }else if(guard){
          arm=-.106+.303*front+.792*draw-1.435*attack
          lower=-.459-.55*draw+.11*attack;open=.221+.516*draw
        }else if(mourn){
          if(seated>.001){
            const x=s*(.057+.267*brace+.104*(1-seated))
            const h=.678+.026*sob-.783*brace-.739*(1-seated)
            grasp(s,target.set(x,h,.171+.14*brace+.057*(1-seated)),.402)
            continue
          }
          arm+=.223*front-.47*walk+(s<0?.91*draw-.34*attack:-1.12*draw+.78*attack)
          lower-=.431*windArm;open+=s<0?.72*draw+.39*attack:.16*draw
        }
        const flinch=a.hitZone==='arm'&&s===hitSide?shock:0
        upper.rotation.set(arm-1.64*climb+.58*flinch+.21*shake,s*.09,s*(open+.36*flinch))
        fore.rotation.set(lower-.44*climb-.8*flinch,0,-s*(.073+.22*flinch))
      }
      if(panel)carryShield(a,time,ctx,load)
    }
    function streetPose(a,time){
      const pose=L.habitPose(a,time)
      if(!pose)return
      const {t,bend,drop,weight:w}=pose
      const sit=a.habit==='sit',knock=a.habit==='knock',lean=a.habit==='lean'
      const swing=Math.sin(t*3.17),small=Math.sin(t*1.78+a.id)
      const hit=Math.exp(-Math.pow(((t+.705)%2.25-1.125)/.102,2))
      const blend=(x,y)=>x+(y-x)*w
      const hips=bones.hips,chest=bones.chest,head=bones.head
      hips.position.y=.87-drop
      hips.rotation.x*=1-w
      chest.rotation.x=blend(chest.rotation.x,0)+bend
      chest.rotation.y=blend(chest.rotation.y,.037*small+(knock?.1*(1-hit):0))
      chest.rotation.z=blend(chest.rotation.z,sit?.13:lean?-.079:.03*small)
      head.rotation.x=blend(head.rotation.x,(sit?.29:lean?.21:knock?-.14:-.27)+.09*small)
      head.rotation.y=blend(head.rotation.y,.19*swing+(lean?.66:0))
      for(const s of sides){
        const thigh=bones['thigh'+s],calf=bones['calf'+s],foot=bones['foot'+s]
        // Aus der Hüfthöhe den Unterschenkelwinkel ableiten. Beide Fersen
        // bleiben beim Aufstehen auf der Bodenhöhe der Figur.
        const reach=sit?(s>0?.43:.686)*w:0,down=hips.position.y-.121
        const span=Math.min(.748,Math.hypot(down,reach))
        const axis=-Math.atan2(reach,down)
        const angle=axis-Math.acos(clamp((span*span+.385**2-.363**2)/(.77*span),-1,1))
        const shin=axis+Math.acos(clamp((span*span+.363**2-.385**2)/(.726*span),-1,1))
        thigh.rotation.set(angle,-s*.14*w,s*(.052+(sit?.14:.046)*w))
        calf.rotation.set(shin-angle,0,0)
        foot.rotation.set(-shin*(sit?.71:.92),-s*.11,0)
        if(knock && s>0)target.set(.172,.55+.066*hit,.194+.158*hit)
        else if(lean || knock)target.set(.235*s,s>0?.41:.275,.414-.345*bend)
        else if(sit)target.set(.272*s,s>0?.18:-.021,s>0?.435:.187)
        else target.set(.2*s,.124+.079*s*swing,.46+.061*s*small)
        target.y=blend(-.094,target.y);target.z=blend(.138,target.z)
        grasp(s,target)
      }
    }
    function commonMotion(a,time,ctx,wind,blade,climb,gait){
      const hip=bones.hips,chest=bones.chest,head=bones.head
      const alert=ctx?.alerts?.get(a.id)
      const listen=alert?1-ramp(time-alert.time,.067,.29):a.action==='hit'?1:0
      const stagger=a.action==='stun'&&!listen?1:0,run=a.action==='hunt'?pace:0
      const miss=ctx?.strikes?.get(a.id)?.landed===false?blade:0
      const drag=clamp((a.slow||0)*2),fold=sag?Math.max(0,sgn*gait)*pace:0
      const crouch=swing?.126*pace:0,step=sgn*fold*.12
      const turn=Math.max(-1,Math.min(1,banking))
      hip.position.y-=crouch+.048*fold+.084*stagger+.061*miss
      hip.position.z-=.06*miss+.058*run
      hip.rotation.z+=step+.094*turn
      chest.rotation.x+=.163*miss+.18*stagger+.14*climb-.208*listen+(lunge?.142:.02)*run
      chest.rotation.y+=.378*turn+.314*sgn*miss-.245*wind*sgn
      chest.rotation.z+=.15*turn+.115*fold*sgn-.184*sgn*miss
      head.rotation.x-=.263*listen+.111*run-.12*miss
      head.rotation.y+=.31*sgn*listen-.68*turn
      for(const s of sides){
        const leading=sgn===s,limp=drag*(s===-(a.hitSide||sgn)?1:.25)
        const thigh=bones['thigh'+s],calf=bones['calf'+s],foot=bones['foot'+s]
        const upper=bones['upper'+s],fore=bones['fore'+s]
        const drop=crouch*3.06+.23*limp+.172*stagger+.061*fold+.131*miss
        const high=climb*(leading?1:-.49)
        thigh.rotation.x+=-drop+.27*limp*gait*s-.36*high
        calf.rotation.x+=1.93*drop+.192*high
        foot.rotation.x+=-drop+.31*limp+.15*stagger
        if(hobble&&leading){
          thigh.rotation.x+=.18*pace
          foot.rotation.x+=.279*pace
        }
        upper.rotation.x+=.594*listen-.52*high+.273*stagger+(leading?.23:-.66)*miss
        upper.rotation.z+=s*(.32*stagger+.115*listen+.19*run+.21*miss)
        fore.rotation.x+=.17*run-.24*stagger-.09*high
      }
    }
    const aidPoint=vector(0,0,0)
    let marker,banking=0
    function update(a,time,dt,covered,ctx) {
      if(!hero&&a.dead){collapse(a,ctx?.ground);return}
      rest=null;alive=true
      const speed=a.speed||0, move=clamp(speed/3.65)
      const sick=hero&&(a.hp+(a.temp||0)<31), hurt=clamp((a.hit||0)/.28)
      const wind=a.action==='wind'?.21+.79*ramp(anticipation(a,time),0,.81):0
      const leap=Math.sin(PI*(a.leap||0)), climb=Math.sin(PI*(a.climb||0))
      const captive=a.pinned!=null, free=!(a.dead||a.down||captive)
      const strike=clamp((a.attack||0)/.42)
      const pulled=captive&&ctx?.holds.get(a.id)==='faenger'
      const helping=hero&&a.aidTarget!=null&&a.progress>0
      const helper=hero&&!helping&&ctx?.assisted.get(a.id),assisted=!!helper
      const partner=helping?ctx?.state.heroes[a.aidTarget]:helper
      const action=helping?a:helper
      const progress=action?.progress||0,revive=action?.useKind==='revive'
      const reachIn=ramp(progress,0,.14),pull=revive?ramp(progress,2/3,1):0
      const aid=helping?reachIn:0,receiving=assisted&&revive?reachIn:0
      const air=hero&&a.airborne,descending=air?ramp(-(a.vy||0),-1,5.7):0
      const since=hero&&!air&&a.landedAt!=null?time-a.landedAt:Infinity
      const motion=ctx?.motion!==false
      const impact=motion&&since>=0&&since<.32?clamp((a.impact||0)/6):0
      const shoulder=impact*pulse(since,-.025,.035,.055,.21)
      const hips=impact*pulse(since,.035,.12,.135,.32)
      const event=hero&&ctx?.reactions.get(a.id)
      const recover=event?1-ramp(time-event.time,.04,.63):0
      const shock=Math.sin(PI*hurt)*(.68+.45*(a.impactPower??.5)), hitLeg=a.hitZone==='leg'?shock:0
      // Die positive Trefferseite der Simulation ist die negative X-Achse
      // des Modells. Das Modell schaut lokal nach +Z.
      const hitSide=-(a.hitSide||sgn),sideHit=a.impactYaw==null?0:Math.sin(a.impactYaw-a.yaw)
      const limp=sick?.37:Math.max(hitLeg*.55,.5*clamp((a.slow||0)*2))
      fall+=Math.min(1,dt*9)*((free?0:1)-fall)
      // Flug und Landung hängen von der gemeinsamen Simulationszeit ab.
      // Ohne tragenden Fuss bleibt die Schrittphase stehen.
      if(air||helping)pace=0
      else pace+=Math.min(1,dt*11)*((free?move:0)-pace)
      if(!air&&!helping)cycle+=dt*(.7+Math.min(14,speed*(hero?3.26:2.7+(variant%4)*.19)))*(giant?.79:ram?.847:guard?.817:wet?.87:spring?1.16:1)
      mesh.position.set(a.x,a.y,a.z)
      if(!hero&&type!=='common'){
        mesh.rotation.y=PI-a.yaw
        special(a,time,ctx,shock,hitSide,sideHit)
        return
      }
      const gait=Math.sin(cycle),bob=Math.abs(Math.cos(cycle))*pace
      const dragStep=hobble?Math.max(0,gait*sgn)*pace:0
      const breath=Math.sin(time*(sick?4.15:hero?2.2:2.75)+a.id), idle=Math.sin(time*1.2+variant)
      const kneel=hero&&a.eye>.7&&a.eye<(variant===3?1.3:1.53)?1:0
      const lean=(hero?.045:.05+hunch)
        +.114*pace+.12*limp+.21*wind+.063*dragStep
      const grip=captive?.5+.5*Math.sin(time*13):0
      const blade=hero?0:Math.sin(strike*PI)
      const tilt=hero?Math.max(-.68,Math.min(.68,a.pitch||0)):0
      const bent=Math.min(1.11,hitLeg*.56+Math.max(kneel*.82,aid*.98*(1-.75*pull))+.135*pace)
      const turn=angle(a.yaw-prevYaw)
      banking=banking*Math.exp(-11*dt)+Math.max(-.85,Math.min(.85,turn))
      prevYaw=a.yaw
      const reach=partner&&partner!==a?angle(Math.atan2(partner.x-a.x,a.z-partner.z)-a.yaw):0
      mesh.rotation.y=PI-a.yaw-reach*reachIn
      const sinking=pulled?.457:captive?.622:.626
      const stepRoll=(sag?.081:.028)*gait*pace+.058*dragStep*sgn
      // Bei grossem Abstand den Ausfallschritt verlängern. Die sitzende
      // Person beugt sich vor, beide Armlängen bleiben unverändert.
      const stretch=revive&&partner?clamp((Math.hypot(partner.x-a.x,partner.z-a.z)-1.1)/1.08)
        *reachIn*(1-ramp(progress,.935,1)):0
      const back=hero?stretch*((helping?.405:.16)+.08*pull)/scale:-Math.sin(lean)*.55
      const rise=free&&event?.kind==='revived'?recover:0
      // Beim Ausfall kippt zuerst der Oberkörper. Erst nach Schulterkontakt
      // belastet das Becken die Unterlage. Der Modellursprung bleibt bei a.y.
      const settle=air?.24+.38*descending:1-impact*.38*(1-ramp(since,.035,.17))
      const seated=rise?.38*rise:fall*(1-receiving*.62*pull)
      const seatedLean=pulled?-.37:captive?-1.21:a.dead?-1.45:-.85
      const brace=revive?aid*(1-.79*pull):0
      const depth=.87-.041*bob-.23*bent*bent-sinking*seated*settle
        +.005*breath-.06*limp-.087*climb-hips*(free?.105:.018)
      const low=.482+.31*pull
      bones.hips.position.set(0,depth+(low-depth)*brace,back)
      bones.hips.rotation.set(seatedLean*seated,.106*gait*pace,.026*idle+.06*limp+.1*sgn*seated+stepRoll)
      const chestHit=shock*(a.hitZone==='body'?.4:.16)*Math.cos((a.impactYaw??a.yaw+PI)-a.yaw)
      const tumble=fall*(air?.4:.41*shoulder)
      bones.chest.rotation.set((lean-.5*tilt)*(1-fall)*(1-aid)+.017*breath+chestHit+.09*grip
        +stretch*((helping?.4:.68)+.17*pull)+.28*aid+.37*brace+.36*rise+.88*receiving*(1-.54*pull)-tumble+.17*shoulder*(1-fall),
        -.176*gait*pace+.36*sgn*blade+.05*idle+.05*turn+.245*hitSide*(a.hitZone==='arm'?shock:0),
        hitSide*.133*shock+sideHit*.21*shock+.08*limp+.158*sgn*fall+stepRoll+(sag?.081*sgn:0))
      bones.head.rotation.set(-.58*lean+.08*idle-.41*tilt+(a.hitZone==='head'?-.72*shock:0)
        +.27*fall+.19*(a.action==='stun'?1:0)+.27*aid-.53*stretch, idle*(hero?.088:.18)+.15*blade+.34*sideHit*shock,
        .076*breath+hitSide*.19*shock+(sag?-.24*sgn:0))
      if(bones.tail){
        bones.tail.rotation.y=.35*Math.sin(2.34*time)+.25*pace
        bones.tip.rotation.set(.37*idle,.52*Math.sin(3.4*time),0)
      }
      if(action){
        if(partner&&partner!==a){
          // Beide Skelette führen ihre Arme an denselben Griff. Die Höhe
          // berücksichtigt Teds kleinere Rüstung auf beiden Seiten.
          const patient=helping?partner:a
          const dx=patient.x-action.x,dz=patient.z-action.z
          const fraction=revive?.6-.11*pull:.67
          const height=(heroScale[action.id]+heroScale[patient.id])*.5
          aidPoint.set(action.x+dx*fraction,(action.y+patient.y)*.5+height*(revive?.58+.41*pull:1.03),action.z+dz*fraction)
          bones.chest.updateWorldMatrix(true,false)
          local.copy(bones.chest.matrixWorld).invert()
          aidPoint.applyMatrix4(local)
          // Das Set bleibt auch am Rand der Reichweite in den Händen.
          if(!revive){aidPoint.y-=.467;aidPoint.clampLength(0,.53);aidPoint.y+=.467}
        }else aidPoint.set(0,.221,.244)
      }
      for(const s of sides) {
        const weak=hobble&&s===sgn,weight=weak?.48:1
        const fwd=gait*s*pace*weight,lift=Math.max(0,s*Math.cos(cycle))*pace*weight
        const thigh=bones['thigh'+s],calf=bones['calf'+s],foot=bones['foot'+s]
        const buckle=s===hitSide?hitLeg:0,fold=fall*(s===sgn?.68:.41)
        thigh.rotation.set(-.57*fwd-.38*lift-bent*(1-fall)-.54*climb-.42*leap-fold-.31*buckle,
          -s*.06,s*(.052+.09*fall))
        calf.rotation.set(.73*lift+1.84*bent*(1-fall)+.86*climb+.64*leap+1.62*fold+.59*buckle,0,0)
        foot.rotation.set(-.81*bent-.32*lift+.18*pace-.18*fall,-s*.08,0)
        if(hero&&fall>.001&&(air||captive)){
          // Im Sitzen liegen die Fersen vor der Hüfte. Die unterschiedliche
          // Kniehöhe lässt Raum für die Waffe und die helfende Person.
          const thighAngle=s===sgn?-1.85:-1.64
          const knee=.87-sinking-.385*Math.cos(thighAngle)
          const shin=-Math.acos(clamp((knee-.121)/.361))
          thigh.rotation.x+=(thighAngle-seatedLean-thigh.rotation.x)*fall
          calf.rotation.x+=(shin-thighAngle-calf.rotation.x)*fall
          foot.rotation.x+=(-.29-shin-foot.rotation.x)*fall
        }
        if(air){
          const tuck=(1-descending)*(s===sgn?1:.71)
          thigh.rotation.x-=.19+.76*tuck
          calf.rotation.x+=.34+.83*tuck
          foot.rotation.x+=.19*(1-descending)
        }else if(hero&&!captive&&(a.down||a.dead||rise>0)){
          // Fersen tragen beim Aufprall und rücken beim Aufstehen unter
          // die Knie. Die Beckenneigung ist in der Beinlösung schon enthalten.
          const reach=(s===sgn?.63:.56)*seated
          plant(s,reach,0,.08+.06*seated,-.21*seated)
          thigh.rotation.x-=bones.hips.rotation.x
        }else if(brace>0){
          const backLeg=s===-1
          plant(s,brace*(backLeg?-.393:.32),backLeg?.044*brace:0,.154*brace,backLeg?.73*brace:0)
        }else if(hero&&free&&hips>0)plant(s,.06*s*hips,0,.08,0)
        const upper=bones['upper'+s],fore=bones['fore'+s]
        const armHurt=a.hitZone==='arm'&&s===hitSide?shock:0
        if(hero) {
          if(captive){
            // Hände wehren den Springer ab oder greifen an die Schlinge.
            upper.rotation.set(pulled?-.77:-.65-.35*grip,s*.11,s*(pulled?.23:.74))
            fore.rotation.set(pulled?-2.26:-1.25+.36*grip,s*.23,-s*(pulled?.78:.64))
          }else if(helping||assisted){
            target.copy(aidPoint)
            if(revive){
              // Erst den Unterarm fassen, dann mit der zweiten Hand sichern.
              target.x+=s*.145
              target.z+=helping?.04:.055
              const grip=ramp(progress,s===1?0:.09,s===1?.16:.27)
              target.lerp(end.set(s*.25,.014,.2),1-grip)
            }else{
              const wrap=motion?Math.sin(progress*PI*12):0
              target.x+=s*.125
              target.y+=helping?(s===1?-.036:.039+.034*wrap):-.083
              target.z+=s===-1?.024*wrap:0
            }
            grasp(s,target)
          }else{
            const sh=clamp((a.shove||0)/.35), reload=a.reload||0
            const press=Math.sin(sh*PI),flash=(a.flash||0)*1.4
            const supporting=s===1
            upper.rotation.set((supporting?-.93:-.53)-.53*tilt-.42*press-.13*pace+flash+.41*fall,
              s*.24,s*(.155+.19*reload+.23*fall))
            fore.rotation.set((supporting?-.9:-1.47)-.44*press-flash+.27*Math.sin(PI*reload),-s*.37,0)
          }
        } else {
          const reach=(a.action==='hunt'?.36:.13)+.41*pace+(lunge?.35:0)
          const reachOut=s===sgn?.98:.58
          const low=sag&&s===-sgn
          upper.rotation.set(-reach+(swing?.92:.55)*fwd-.22*idle-1.39*blade*reachOut-.89*wind-.99*leap
            -1.82*climb+.92*armHurt+(low?.37:0),
            s*(.13*idle+.36*armHurt),s*(.153+.22*blade+.32*leap+.23*wind+.38*armHurt))
          fore.rotation.set(-.19-.27*pace-.42*lift-.55*wind-.15*blade-.83*armHurt
            -(swing&&s===sgn?.42:0),0,-s*(.07+armHurt*.45))
        }
      }
      if(!hero)commonMotion(a,time,ctx,wind,blade,climb,gait)
      if(!hero && a.habit && !a.dead)streetPose(a,time)
      if(hero){
        const cue=captive?'trapped':assisted?'aid':a.down?'down':event?.kind||'friend'
        ghost.visible=!!covered&&!a.dead
        if(ghost.visible)ghost.material=outline(cue)
        const show=cue!=='friend'&&!a.dead
        if(show){
          const mat=signal(bank,cue)
          if(!marker){
            marker=new T.Sprite(mat);marker.renderOrder=8;marker.frustumCulled=false
            mesh.add(marker)
          }
          marker.material=mat;marker.name='Status '+cue
          marker.position.set(0,a.down?1.28+.56*receiving*pull:captive?(pulled?1.65:1.14):2.04,0)
          const size=Math.min(1.64,Math.max(.19,(ctx?.camera.position.distanceTo(mesh.position)||4)*.054))/scale
          marker.scale.setScalar(size)
        }
        if(marker)marker.visible=show
        if(equipped!==a.weapon) {
          if(weapon)bones.chest.remove(weapon)
          equipped=a.weapon;weapon=pop=null
          if(equipped&&equipped!=='turret'){
            weapon=L.art.prop(bank,equipped)
            bones.chest.add(weapon)
            if(L.art.ignition[equipped]){
              pop=L.art.flash(bank,equipped)
              pop.position.z=-L.art.lengths[equipped]*1000
              weapon.add(pop)
            }
          }
        }
        if(weapon) {
          const dressing=helping&&!revive&&equipped==='kit'
          weapon.visible=dressing||!(a.dead||captive||helping||assisted)
          const brace=Math.sin((a.shove||0)*PI/.35)
          const sidearm=equipped==='pistol'||equipped==='dual'
          const distance=(sidearm?.465:.29)+.078*brace-(a.flash||0)*.56
          weapon.position.set(-.067,.438+.006*breath,distance)
          weapon.rotation.set(-tilt*.45+.31*Math.sin((a.reload||0)*PI),PI,-.27*(a.reload||0))
          if(dressing){
            weapon.position.copy(aidPoint)
            weapon.rotation.set(-.22,0,.06)
          }else if(weapon.visible){
            const stockOffset=sidearm?.037:equipped==='pump'||equipped==='mini'?.071:.012
            const supportOffset=sidearm?.003:equipped==='uzi'?.15:.218
            target.set(-.006,-.066,stockOffset).applyQuaternion(weapon.quaternion).add(weapon.position)
            grasp(-1,target)
            target.set(-.036,-.045-.14*Math.sin(PI*(a.reload||0)),-supportOffset)
              .applyQuaternion(weapon.quaternion).add(weapon.position)
            grasp(1,target)
          }
          if(pop) {
            const f=L.art.ignition[equipped]
            pop.visible=weapon.visible&&(a.flash||0)>.085-f.core
            if(pop.visible){
              const intensity=(ctx?.motion===false?.59:1)*(1-.65*clamp((.085-a.flash)/f.core))
              pop.scale.set(f.width*intensity,f.width*intensity,f.reach*intensity)
              pop.rotation.z=((a.shots||0)*2.39996)%(2*PI)
            }
          }
        } else if(pop)pop.visible=false
      }
    }
    return {mesh,update,vent:bones.sprayer,feet:!hero&&type!=='common'?[bones['foot-1'],bones.foot1]:null,dispose(){mesh.skeleton.dispose();mesh.removeFromParent()}}
  }
  L.art.actor=actor
  L.art.support=support
})()
