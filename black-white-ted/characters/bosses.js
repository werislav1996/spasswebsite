import {box,ball,stud,cyl,oct,line,shape,hoop,sides,joint,K,W,G,R,D} from './sculpt.js'
const Z=Math.PI/2

function scrapper(b){
  const {head,body}=b
  box(head,K,0,0,0,.44,.403,.396)
  cyl(head,W,0,.036,.183,.307,.131,.302,Z)
  cyl(head,R,0,.036,.261,.172,.049,.178,Z)
  b.pipes=[]
  for(let j=0;j<3;j++){
    const pipe=joint(body,'Auspuff'+j,(j-1)*.127,.72,-.291)
    b.pipes.push(pipe)
    cyl(pipe,G,0,0,0,.086,.56+j*.094,.086)
    cyl(pipe,K,0,.29+j*.048,0,.094,.071,.092)
  }
  for(let j=0;j<3;j++)box(body,j===1?R:G,0,.348-j*.093,.258,.371,.054,.086,0,0,-.063)
  for(const {a,palm,arm} of b.limbs){
    for(let k=0;k<3;k++)box(arm,k===1?W:K,a*.035,.049-k*.071,0,.487,.052,.443,0,0,a*.292)
    if(a<0){
      line(palm,R,.071,[[-.18,-.298,0],[-.167,-.044,0],[0,.019,0],[.167,-.044,0],[.18,-.298,0]],true)
      for(const t of sides)box(palm,W,t*.18,-.304,0,.144,.139,.163)
    } else {
      const saw=joint(palm,'Säge',0,-.134,0)
      b.rotors.push(saw)
      cyl(saw,G,0,0,0,.495,.107,.495,Z)
      for(let j=0;j<6;j++)box(saw,W,0,0,0,.061,.584,.044,0,0,j*Math.PI/6)
      cyl(saw,K,0,0,0,.223,.169,.219,Z)
    }
  }
}

function traffic(b){
  const {body,head,hips}=b
  b.cart=true
  b.panels=[]
  box(hips,K,0,-.373,0,.96,.658,.832)
  box(hips,W,0,-.333,.191,1.13,.296,.697)
  box(hips,K,0,-.438,.549,1.22,.109,.134)
  for(let j=-2;j<=2;j++)box(hips,K,j*.062,-.299,.549,.032,.118,.041)
  box(head,W,0,0,0,.602,.345,.406)
  box(head,K,0,.022,.139,.553,.236,.204,-.219)
  b.beacon=joint(head,'Signalleiste',0,.193,-.03)
  box(b.beacon,R,0,0,0,.53,.079,.161)
  box(b.beacon,W,0,0,0,.089,.089,.166)
  for(const a of sides){
    for(const z of sides){
      const wheel=joint(hips,'Achse'+a+z,a*.472,-.637,z*.312)
      b.wheels.push(wheel)
      cyl(wheel,K,0,0,0,.499,.28,.495,0,0,Z)
      cyl(wheel,G,0,0,0,.31,.321,.31,0,0,Z)
      box(wheel,K,0,0,0,.329,.071,.287)
    }
    box(hips,R,a*.349,-.294,.546,.242,.118,.047)
    box(head,R,a*.122,.052,.252,.149,.052,.05,0,0,a*.281)
    const plate=joint(body,'Kotflügel'+a,a*.216,.317,.286)
    b.panels.push(plate)
    box(plate,W,0,0,0,.432,.472,.175,0,a*.141)
    for(let j=-1;j<=1;j++)box(plate,K,a*.027,j*.101,.094,.221,.052,.057,0,a*.141,-a*.11)
    box(plate,R,a*.143,0,.08,.076,.473,.097)
  }
}

function retail(b){
  const {body,head}=b
  box(head,K,0,0,0,.518,.391,.407)
  box(head,W,0,.023,.206,.452,.259,.049)
  for(let j=-5;j<=5;j++)box(head,K,j*.036,.029,.233,j%2?.016:.027,.176,.018)
  box(head,R,0,.012,.249,.489,.033,.026)
  for(const a of sides){
    box(body,W,a*.179,.401,.192,.174,.561,.177,0,0,-a*.36)
    box(body,R,a*.085,.559,.308,.194,.103,.09,0,0,a*.331)
    for(let j=0;j<3;j++)box(body,G,a*.339,.463+j*.154,-.185,.204,.128,.217,0,0,a*.093)
  }
  box(body,K,0,.213,.291,.431,.239,.106)
  box(body,W,0,.243,.34,.264,.101,.064)
  b.receipt=joint(body,'Kassenrolle',0,.244,.382)
  box(b.receipt,W,0,-.198,0,.147,.42,.019,-.16)
  for(let j=0;j<6;j++)box(b.receipt,K,0,-.052-j*.061,.017+j*.01,j===5?.118:.087,.014,.017)
  for(const {a,palm} of b.limbs){
    if(a<0){
      box(palm,W,0,-.048,.091,.353,.338,.447)
      box(palm,K,0,-.037,.296,.292,.247,.084)
      box(palm,R,0,-.041,.338,.21,.073,.038)
    }else {
      box(palm,W,0,-.143,0,.364,.343,.354)
      box(palm,R,0,-.143,0,.084,.355,.364)
      box(palm,R,0,-.143,0,.37,.083,.362)
    }
  }
}

function clown(b){
  const {head,body}=b
  ball(head,W,0,0,0,.61,.578,.528)
  b.nose=joint(head,'Rote Nase',0,-.013,.271)
  ball(b.nose,R,0,0,0,.191,.19,.199)
  stud(b.nose,W,-.026,.041,.074,.046,.035,.027)
  line(head,K,.021,[[-.182,-.082,.206],[-.087,-.153,.215],[.083,-.152,.219],[.182,-.082,.206]],true)
  shape(head,K,[[.214,.319,.307],[.432,.147,.112,0,-.043],[.507,.021,.013,0,-.09]])
  ball(head,R,-.087,.519,0,.133,.139,.124)
  cyl(head,G,0,.329,0,.233,.073,.211)
  b.bells=[]
  for(const {a,elbow,palm} of b.limbs){
    box(head,K,a*.098,.087,.237,.134,.072,.065,0,a*.234,a*.52)
    const bell=joint(head,'Schelle'+a,a*.265,.028,0)
    b.bells.push(bell)
    for(let i=-1;i<=1;i++)ball(bell,i?K:R,a*(i?.053:.129),i*.114,0,.223,.226,.228)
    box(body,W,a*.176,.602,.259,.359,.13,.092,0,0,a*.332)
    for(let j=0;j<4;j++)hoop(elbow,j%2?K:W,0,-j*.081,0,.18,.026,Z)
    ball(palm,R,0,-.096,0,.449,.476,.449)
    ball(palm,D,-a*.172,-.047,.095,.172,.193,.216)
  }
  for(const y of [.126,.284,.441])ball(body,R,0,y,.263,.157,.153,.126)
}

function prison(b){
  const {body,head}=b
  box(head,G,0,0,0,.427,.392,.422)
  cyl(head,K,0,.192,0,.562,.13,.496)
  box(head,K,0,.132,.141,.531,.066,.34)
  box(head,R,0,.029,.221,.337,.059,.047)
  for(let k=-2;k<=2;k++)box(head,K,k*.061,-.103,.214,.025,.144,.041)
  b.cameras=[]
  for(const {a,arm,palm} of b.limbs){
    const camera=joint(arm,'Suchscheinwerfer'+a,a*.113,.171,0)
    b.cameras.push(camera)
    box(camera,K,0,0,0,.314,.406,.37)
    cyl(camera,W,0,.045,.212,.248,.168,.259,Z)
    cyl(camera,R,0,.045,.297,.125,.063,.125,Z)
    box(body,W,a*.214,.419,.243,.249,.207,.076)
    for(let j=-1;j<=1;j++)box(body,K,a*.214+j*.059,.41,.281,.03,.15,.054)
    if(a<0){
      cyl(palm,K,0,.183,0,.112,.901,.119)
      for(let j=0;j<4;j++)cyl(palm,R,0,.287+j*.091,0,.128,.052,.125)
    }else{
      box(palm,W,0,-.143,0,.376,.591,.226)
      for(let j=-1;j<=1;j++)box(palm,K,j*.108,-.144,.113,.072,.371,.052)
    }
  }
}

function opener(b){
  const {body,head}=b
  cyl(head,W,0,.035,0,.466,.398,.462)
  cyl(head,K,0,.052,0,.479,.169,.486)
  b.lid=joint(head,'Dosendeckel',0,.231,0)
  cyl(b.lid,G,0,0,0,.489,.033,.484)
  hoop(b.lid,K,0,.026,.015,.14,.026,Z)
  cyl(body,W,0,.296,0,.769,.759,.757)
  cyl(body,R,0,.296,0,.781,.482,.769)
  for(const y of [-.099,.678])cyl(body,K,0,y,0,.821,.056,.824)
  for(const {a,palm,arm} of b.limbs){
    box(head,R,a*.119,.047,.202,.112,.051,.049,0,a*.39,a*.331)
    box(body,K,a*.041,.311,.391,.053,.237,.037,0,0,a*.051)
    box(arm,G,a*.188,.087,0,.109,.43,.162,0,0,-a*.281)
    const blade=joint(palm,'Öffner'+a,0,-.155,0)
    b.rotors.push(blade)
    for(let j=0;j<4;j++)box(blade,K,0,0,0,.628,.109,.047,0,0,j*Math.PI/4)
    cyl(blade,W,0,0,0,.485,.086,.489,Z)
    cyl(blade,G,0,0,0,.298,.114,.301,Z)
    cyl(blade,R,0,0,0,.137,.146,.139,Z)
  }
}

function board(b){
  const {body,head}=b
  box(head,K,0,.088,-.04,.831,.512,.458)
  box(head,W,0,.088,.189,.743,.439,.053)
  box(head,K,0,.088,.228,.668,.382,.03)
  box(head,R,0,.143,.253,.58,.064,.024)
  for(let j=-3;j<=3;j++)box(head,W,j*.057,.004,.251,.042,.077,.023)
  b.broadcast=[]
  for(const {a,arm,palm} of b.limbs){
    line(head,G,.014,[[a*.122,.312,0],[a*.261,.481,0],[a*.358,.54,0]])
    ball(head,R,a*.358,.54,0,.078,.071,.079)
    box(body,W,a*.146,.399,.24,.211,.546,.127,0,0,-a*.313)
    box(arm,G,a*.086,.015,.003,.461,.289,.479)
    for(let j=0;j<2;j++){
      const mon=joint(body,'Regie'+a+j,a*(.39+j*.253),.79-j*.33,-.31)
      b.broadcast.push(mon)
      box(mon,K,0,0,0,.402,.274,.222)
      box(mon,j?W:R,0,0,.112,.348,.209,.033)
      for(let k=-1;k<=1;k++)box(mon,K,0,k*.044,.138,.239,.019,.028)
    }
    cylinderCamera(palm)
  }
  box(body,R,0,.379,.321,.107,.526,.061)
}
function cylinderCamera(o){
  box(o,K,0,-.107,0,.367,.342,.364)
  cyl(o,W,0,-.124,.195,.291,.114,.293,Z)
  cyl(o,K,0,-.124,.258,.201,.124,.213,Z)
  cyl(o,R,0,-.124,.324,.112,.04,.116,Z)
}

export function executive(b,id){
  const {body,hips}=b
  b.width=[0,1.85,1.76,1.52,1.66,1.68,1.63,1.84][id]
  b.height=[0,1.44,1.41,1.38,1.37,1.49,1.45,1.54][id]
  b.rotors=[]
  shape(body,K,[[-.103,.571,.439],[.256,.684,.504],[.583,.81,.458],[.68,.463,.311]],.48)
  box(hips,G,0,.021,0,.531,.286,.316)
  box(body,K,0,.075,0,.613,.111,.482)
  cyl(body,G,0,.658,0,.223,.243,.244)
  for(const {a,arm,elbow,palm,leg,knee,foot} of b.limbs){
    ball(arm,K,a*.068,0,0,.359,.368,.41)
    oct(arm,G,0,-.211,0,.246,.307,.254)
    oct(elbow,K,0,-.155,0,.308,.341,.324)
    oct(elbow,id%2?R:W,0,-.226,0,.319,.065,.338)
    box(palm,G,0,0,0,.217,.198,.228)
    if(id!==2){
      oct(leg,K,0,-.167,0,.242,.426,.251)
      box(knee,id%2?G:W,0,-.117,.029,.246,.31,.29)
      oct(knee,K,0,-.286,0,.215,.22,.214)
      box(foot,K,0,-.02,.074,.252,.241,.415)
      box(foot,R,0,-.064,.266,.248,.061,.046)
    }
  }
  ;[null,scrapper,traffic,retail,clown,prison,opener,board][id](b)
}

export function bossMotion(b,a,dt,strike,prep){
  const phase=a.phase||1
  if(b.panels){
    b.eject=Math.min(1,(b.eject||0)+(phase>1?dt*2.4:0))
    b.panels.forEach((panel,i)=>{
      const s=i?1:-1,t=b.eject
      panel.position.set(s*(.216+t*.85),.317+.5*Math.sin(t*Math.PI)-t*t,.286+.58*t)
      panel.rotation.z=s*t*3.24
      panel.scale.setScalar(Math.max(.001,1-Math.pow(t,4)))
    })
  }
  if(b.bells)b.bells.forEach((p,i)=>p.rotation.z=(i?1:-1)*Math.sin(b.clock*6.1)*.23)
  for(const r of b.rotors||[])r.rotation.z=b.clock*(7+phase*2)+prep*3+strike*5
  if(b.cameras)for(const camera of b.cameras)camera.rotation.set(0,0,0)
  if(b.broadcast)b.broadcast.forEach((m,i)=>{
    m.position.z=-.31
    const side=i<2?-1:1
    m.position.y=.76-(i%2)*.27+Math.sin(b.clock*3+i)*.056+phase*.062
    m.position.x=side*(.441+(i%2)*.224+phase*.048)
    m.rotation.z=side*(.064*phase+.336*prep)
    m.scale.setScalar(.83+phase*.087)
  })
}
