import {box,stud,oct,line,shape,joint,K,G,W,R} from './sculpt.js'
const {PI,sin,cos}=Math
const Z=PI/2
// Das Scharnier bleibt im Drehpunkt des Unterarms. Der Keil sitzt auf der anderen Seite.
export function servos(b){
  const {kind,id,head,body}=b
  const boss=kind==='boss',drone=!boss&&id===11
  if(drone){
    box(head,W,-.034,-.192,.403,.032,.034,.012)
    for(let i=-1;i<=1;i++)box(head,K,i*.092,-.077,.188,.041,.022,.072)
    return
  }
  const strong=boss||[2,6,9,15].includes(id)
  for(const {a,arm,elbow,knee,palm} of b.limbs){
    const ax=strong?.16:.102
    oct(elbow,G,0,0,0,.146,ax*2.21,.146,0,0,Z)
    oct(elbow,K,a*ax*1.145,0,0,.098,.022,.098,0,0,Z)
    box(elbow,W,a*ax*1.23,0,0,.017,.014,.064,.53)
    oct(arm,G,0,-.261,0,strong?.233:.195,.045,strong?.231:.194)
    if(!b.cart){
      oct(knee,K,a*.098,0,.009,.132,.071,.132,0,0,Z)
      oct(knee,G,a*.138,0,.009,.071,.021,.071,0,0,Z)
      box(knee,W,a*.148,0,.009,.011,.014,.042,-.42)
    }
    if(!boss){
      if(id!==8&&id!==15){
        for(let j=-1;j<=1;j++)box(palm,j?G:W,j*.058,-.071,.094,.046,.079,.044,-.33)
        stud(palm,G,-a*.076,-.008,.073,.088,.126,.087)
      }
      if(id!==15&&id!==6){
        box(head,G,a*.143,-.067,.136,.058,.106,.048,0,a*.39,-a*.39)
        box(head,W,a*.085,.054,.169,.128,.015,.027,0,a*.23,a*.257)
      }
      oct(head,K,a*.204,.019,0,.085,.022,.087,0,0,Z)
      oct(head,R,a*.219,.019,0,.039,.014,.039,0,0,Z)
    }
    if(strong)line(body,G,.018,[[a*.27,.533,-.151],[a*.264,.271,-.23],[a*.187,.155,-.171]],true)
  }
  // Eine Optik läuft über die Fläche von Suchscheinwerfer, Scanner oder Visier.
  const lens=boss?[
    [.043,.286,.163],[.036,.287,.053],[.053,.281,.151],[.011,.265,.192],
    [.084,.272,.096],[.028,.247,.137],[.047,.233,.107],[.146,.267,.244]
  ][id]:id===15?[.032,.238,.054]:id===6?[.076,.211,.11]:null
  if(lens){
    const [y,z,width]=lens
    b.sensor=joint(head,'Abtaster',0,y,z)
    b.scanWidth=width
    box(b.sensor,W,0,0,0,.027,.039,.012)
  }
  if(boss){
    for(const a of [-1,1]){
      // Dreifach gelagerte Kiefer bei den Leitern des Bahnhofs und des Gefängnisses.
      if(id===0||id===5){
        oct(head,K,a*.218,-.045,0,.238,.078,.233,0,0,Z)
        oct(head,G,a*.259,-.045,0,.134,.031,.137,0,0,Z)
        oct(head,K,a*.277,-.045,0,.051,.018,.052,0,0,Z)
        box(head,K,a*.174,-.098,.202,.047,.137,.062,0,0,-a*.23)
      }
      if(id===4){
        box(head,R,a*.098,.083,.277,.042,.039,.021)
        stud(head,W,a*.091,.094,.288,.024,.017,.014)
      }
      if(id===7)for(let k=-2;k<=2;k++)box(head,G,a*.416,.108+k*.05,-.05,.022,.024,.216)
    }
    if(id===1)shape(head,G,[[-.193,.308,.086,.19],[-.125,.379,.068,.196],[-.087,.287,.039,.199]],.64,8)
    if(id===3)for(let i=-2;i<=2;i++)box(head,G,i*.055,-.151,.209,.032,.026,.021)
  }
}

export function actuate(b,a,prep,strike,walk){
  const [r,l]=b.limbs
  const {id,body,head}=b
  const boss=b.kind==='boss',beat=b.step,pulse=sin(b.clock*4.1)
  const charge=a.state==='windup'?prep:0,hit=a.state==='attack'?strike:0
  if(b.can){
    const released=a.state==='attack'&&a.t>=a.active
    const reload=released?Math.max(.001,Math.min(1,(a.t-a.end)*5)):1
    b.can.scale.setScalar(reload)
  }
  if(b.sensor){
    const sweep=b.clock*((a.phase||1)*1.15+1.2)
    b.sensor.position.x=b.scanWidth*(1-.82*charge)*sin(sweep)
    b.sensor.scale.x=1+.66*charge+1.72*hit
  }
  if(['dead','rise','held','thrown','fall','stun','hurt'].includes(a.state))return
  if(boss){
    switch(id){
      case 0:
        l.elbow.rotation.x-=.42-.24*hit
        r.arm.rotation.z-=.238*charge
        break
      case 1:
        l.arm.rotation.z+=.41+.21*charge
        r.elbow.rotation.x-=.231*(1-hit)
        body.rotation.y-=.35*charge
        break
      case 2:
        body.rotation.z+=sin(beat)*walk*.18
        head.rotation.y+=.43*charge
        break
      case 3:
        l.elbow.rotation.x-=.55*(1-hit)
        l.palm.rotation.z+=.38*charge
        r.arm.rotation.y-=.24*charge
        break
      case 4:
        body.rotation.z+=.157*pulse
        r.elbow.rotation.x-=.58*(1-hit)
        l.elbow.rotation.x-=.37*(1-hit)
        break
      case 5:
        head.rotation.y+=.238*cos(b.clock*1.9)*(1-hit)
        r.elbow.rotation.x-=.42*(1-hit)
        break
      case 6:
        r.arm.rotation.z-=.33+.45*charge
        l.arm.rotation.z+=.33+.45*charge
        body.rotation.y+=.27*walk*sin(beat)
        break
      case 7:
        head.rotation.z+=.078*pulse
        for(const p of b.limbs)p.palm.rotation.y-=p.a*(.17-.28*charge)
    }
    return
  }
  switch(id){
    case 0: l.elbow.rotation.x-=.38*(1-hit);break
    case 1: body.rotation.x+=walk*.18;r.arm.rotation.z-=.32*walk;l.arm.rotation.z+=.32*walk;break
    case 2: body.rotation.z+=.093*walk*cos(beat);break
    case 3: l.arm.rotation.x-=.37*(1-hit);l.elbow.rotation.x-=.35*(1-hit);b.shield.rotation.x+=.72*(1-hit);break
    case 4: r.palm.rotation.z-=.33*charge;break
    case 5: l.elbow.rotation.x-=.53*(1-hit);break
    case 6: r.arm.rotation.z-=.2*charge;l.arm.rotation.z+=.2*charge;break
    case 7: body.rotation.x+=.19*walk;head.rotation.z-=.18*walk*cos(beat*.62);break
    case 8: body.rotation.y+=.22*(1-hit)*cos(b.clock*5);break
    case 9: body.rotation.x-=.148*charge;head.rotation.y+=.265*charge;break
    case 10: r.arm.rotation.z-=.48*charge;l.arm.rotation.z+=.48*charge;break
    case 11: head.rotation.z+=.23*walk*sin(beat*.49);break
    case 12: r.arm.rotation.z-=.31*(1-hit);l.arm.rotation.z+=.31*(1-hit);break
    case 13: head.rotation.x+=.21*charge;l.elbow.rotation.x-=.48*(1-hit);break
    case 14: head.rotation.y+=.23*sin(b.clock*2.1)*(1-hit);break
    case 15: body.rotation.z+=.117*walk*cos(beat);head.rotation.x-=.23*charge
  }
}
