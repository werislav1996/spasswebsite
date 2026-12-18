import {stroke,box,ball,stud,cyl,oct,line,shape,hoop,sides,joint,K,W,G,R,D} from './sculpt.js'
import {emblem} from './cast.js'
const Z=Math.PI/2

// Referenz für die Augen und den Fang: CATGPT, «judge» und «sun».
function pilot(b){
  const h=b.head
  shape(h,150,[[-.183,.156,.169,.038],[-.17,.31,.254,.023],[-.135,.47,.352,.014],[-.097,.55,.418,.007],
    [-.065,.562,.433],[-.021,.555,.435],[.018,.536,.42],[.079,.512,.396],
    [.131,.465,.365],[.171,.383,.33],[.199,.262,.253],[.213,.143,.154],[.217,.021,.045]],.984,28)
  b.ears=[];b.pupils=[]
  for(const a of sides){
    const ear=joint(h,'Ohr'+a,a*.162,.122,-.048)
    b.ears.push(ear)
    shape(ear,164,[[-.034,.159,.126],[.011,.179,.142],[.052,.157,.126,-.013,a*.037],
      [.113,.099,.087,-.029,a*.069],[.149,.056,.067,-.037,a*.085],[.161,.026,.034,-.045,a*.091]],.925,16)
    shape(ear,54,[[.017,.128,.047,.049,a*.022],[.073,.092,.047,.029,a*.057],[.136,.015,.031,-.009,a*.085]],.86)
    for(let i=0;i<5;i++)stroke(ear,i%2?201:103,.004,[[a*(.08-i*.018),.021,.075],[a*(.083-i*.016),.051,.057],[a*(.093-i*.012),.084,.032]],[.77,.03],6)
    const eye=joint(h,'Lid'+a,a*.108,.019,.191)
    b.eyes.push(eye)
    ball(eye,K,0,.002,.002,.154,.102,.056,0,a*.265,.29*a)
    ball(eye,W,0,-.005,.015,.129,.075,.053,0,.25*a,.29*a)
    const pupil=joint(eye,'Pupille'+a,-.008*a,-.005,.041)
    b.pupils.push(pupil)
    ball(pupil,76,0,0,-.006,.074,.069,.019,0,a*.25,.19*a)
    ball(pupil,K,0,0,.003,.031,.071,.02,0,0,.064*a)
    stud(pupil,W,.01,.011,.013,.015,.016,.007)
    stud(pupil,W,-.006,-.009,.014,.006,.006,.004)
    stroke(h,K,.009,[[a*.029,.016,.219],[a*.087,.046,.214],[a*.155,.075,.174],[a*.191,.075,.149]],[.21,.061])
    stroke(h,211,.007,[[a*.042,.04,.214],[a*.102,.077,.188],[a*.155,.089,.16],[a*.182,.115,.112]])
    for(let n=0;n<6;n++){
      const x=.013+n*.021
      stroke(h,n%2?87:191,.004,[[a*x,.068,.202-x*x*1.52],[a*(x+.025),.119,.188-x*x*1.8],[a*(x+.026),.163,.13-x*x*2.09]], [.61,.02],5)
      stroke(h,n%2?112:196,.004,[[a*.146,-.033-n*.014,.189-n*.006],[a*.202,-.022-n*.018,.151-n*.009],[a*.257,-.013-n*.018,.089-n*.007]],[.42,.01],6)
    }
    ball(h,209,a*.071,-.081,.167,.177,.132,.167)
    for(let n=0;n<3;n++){
      const y=-.065-n*.022
      stud(h,K,a*(.073+n*.013),y,.249,.013,.014,.011)
      stroke(h,251,.0029,[[a*.098,y,.244],[a*.21,y+.005,.295],[a*(.342+.025*n),y-.052*n,.315]],[.84,.03])
      stroke(h,67,.0018,[[a*.093,y+.009,.242],[a*.186,y+.004,.297],[a*(.321+.021*n),y-.036*n+.015,.32]],[.76,.06])
    }
    line(h,71,.006,[[a*.151,-.061,.178],[a*.202,-.08,.149],[a*.247,-.075,.107]])
  }
  shape(h,K,[[-.083,.017,.032,.25],[-.066,.072,.037,.25],[-.052,.094,.039,.243],[-.044,.07,.031,.244]],.78)
  stroke(h,G,.003,[[.034,-.054,.261],[0,-.05,.265],[-.034,-.054,.261]])
  for(const a of sides)stroke(h,45,.0037,[[0,-.074,.258],[0,-.105,.242],[a*.044,-.119,.227],[a*.084,-.108,.233]],[.68,.01])
  b.jaw=joint(h,'Kinn',0,-.125,.157)
  ball(b.jaw,193,0,-.017,.022,.147,.068,.115)
  b.tongue=joint(b.jaw,'Zunge',0,.004,.033)
  ball(b.tongue,R,0,0,0,.061,.031,.053)
}

export function mech(b,costume){
  const {head,body,hips}=b
  b.width=1.216
  b.height=1.091
  b.paws=[];b.cogs=[]
  const shell=[W,K,G,R,W][costume],trim=costume===1?W:K
  // Breiter, offener Sitz und ein seitlicher Überrollbügel lassen den Piloten gut sichtbar.
  shape(body,trim,[[-.051,.557,.406],[.147,.777,.614],[.461,.795,.589],[.602,.691,.474]],.51)
  box(body,shell,0,.336,.268,.695,.351,.155,-.155)
  box(body,K,0,.394,.358,.507,.115,.05)
  for(let i=-2;i<=2;i++)box(body,i===0?R:W,.081*i,.406,.387,.041,.062,.019)
  box(body,shell,0,.392,-.273,.676,.418,.097)
  box(body,trim,0,.397,-.334,.56,.321,.056)
  // Plakette mit Katzenemblem der Nassfutter Studios.
  ball(body,W,0,.395,-.376,.283,.202,.071)
  for(const a of sides){
    box(body,W,a*.099,.489,-.379,.091,.094,.035,0,0,-a*.295)
    box(body,K,a*.055,.398,-.412,.066,.027,.023,0,0,-a*.29)
    cyl(body,trim,a*.281,.691,-.176,.091,.434,.102,.065)
    box(body,shell,a*.281,.872,-.174,.117,.107,.207)
    box(body,G,a*.196,.545,.263,.249,.087,.181)
    cyl(body,K,a*.148,.621,.32,.039,.172,.045,-.16)
    const paw=joint(body,'Pfote'+a,a*.143,.684,.283)
    b.paws.push(paw)
    ball(paw,150,0,0,0,.165,.121,.184)
    for(let n=-1;n<=1;n++)stud(paw,184,n*.041,-.006,.071,.047,.066,.063)
  }
  ball(body,139,0,.661,.04,.441,.463,.371)
  box(body,R,0,.588,.319,.249,.067,.041)
  box(hips,trim,0,-.009,0,.578,.196,.397)
  pilot(b)
  for(const l of b.limbs){
    const {a,arm,elbow,palm,leg,knee,foot}=l
    ball(arm,trim,a*.053,.002,0,.366,.372,.415)
    box(arm,shell,a*.114,.049,0,.314,.276,.426)
    box(arm,R,a*.123,.098,0,.321,.049,.43)
    for(let n=0;n<3;n++){
      box(arm,K,a*(.041+.071*n),.045,.214,.029,.075,.014,0,0,-a*.32)
      box(arm,K,a*(.041+.071*n),.045,-.214,.029,.075,.014,0,0,-a*.32)
    }
    for(const z of sides)cyl(arm,G,a*.286,.043,.149*z,.042,.018,.044,0,0,Z)
    line(arm,K,.022,[[a*.165,-.048,-.13],[a*.21,-.175,-.226],[a*.164,-.31,-.134]],true)
    cyl(arm,G,0,-.228,0,.159,.341,.166)
    l.ram=joint(arm,'Schubstange'+a,0,-.241,0)
    cyl(l.ram,G,0,-.064,0,.132,.128,.128)
    cyl(l.ram,W,-a*.057,-.061,.013,.023,.119,.033)
    l.vent=joint(body,'Heckdüse'+a,a*.258,.284,-.297)
    oct(l.vent,trim,0,0,-.047,.206,.191,.21,Z)
    oct(l.vent,G,0,0,-.137,.168,.057,.165,Z)
    oct(l.vent,K,0,0,-.168,.124,.02,.124,Z)
    l.jet=joint(l.vent,'Druckluft'+a,0,0,-.179)
    for(let n=-1;n<=1;n++){
      const length=n?.79:1.16
      line(l.jet,n?W:R,n?.022:.043,[[0,n*.044,0],[.028*a,n*.092,-.21],[a*.084,n*.19,-length]])
    }
    for(let j=0;j<3;j++)hoop(l.jet,j===1?R:W,0,0,-.18-.273*j,.074+.048*j,.018)
    l.piston=joint(arm,'Kolben'+a,a*.102,-.194,0)
    cyl(l.piston,W,0,-.037,0,.073,.221,.083)
    cyl(l.piston,K,0,-.119,0,.095,.082,.106)
    const cog=joint(elbow,'Getriebe'+a,a*.161,-.01,0)
    b.cogs.push(cog)
    cyl(cog,trim,0,0,0,.231,.063,.236,0,0,Z)
    cyl(cog,G,a*.021,0,0,.16,.085,.167,0,0,Z)
    cyl(cog,R,a*.061,0,0,.067,.038,.072,0,0,Z)
    for(let i=0;i<5;i++)box(cog,trim,0,0,0,.045,.287,.044,i*Math.PI/5)
    shape(elbow,shell,[[-.341,.353,.343],[-.234,.367,.356],[-.102,.265,.278],[.005,.269,.266]],.54)
    oct(elbow,trim,0,-.292,0,.392,.074,.389)
    oct(elbow,R,0,-.208,0,.365,.052,.356)
    box(palm,trim,0,-.016,0,.29,.169,.311)
    l.claws=[]
    for(const z of sides){
      const claw=joint(palm,'Greifer'+a+z,0,-.069,z*.11)
      l.claws.push(claw)
      box(claw,G,0,-.062,z*.013,.259,.156,.075,-z*.29)
      box(claw,W,0,-.147,z*.004,.221,.095,.067,z*.57)
    }
    cyl(leg,trim,0,-.182,0,.212,.373,.223)
    cyl(leg,G,0,-.219,0,.235,.124,.234)
    box(knee,shell,0,-.088,.03,.235,.302,.264)
    oct(knee,R,0,-.031,.161,.136,.049,.137,Z)
    cyl(knee,K,0,-.236,0,.194,.266,.185)
    shape(foot,shell,[[-.071,.273,.402,.046],[.029,.276,.397,.035],[.091,.23,.261,-.004]],.45)
    box(foot,K,0,-.094,.047,.284,.093,.424)
    for(let z=0;z<3;z++)box(foot,G,0,.064,.079+z*.052,.273,.039,.027)
  }
  if(costume===1){
    for(const a of sides)box(body,W,a*.318,.605,-.224,.074,.592,.112,-.36)
    box(head,R,0,.118,.138,.343,.046,.068)
  }else if(costume===2){
    oct(head,K,0,.194,-.042,.461,.104,.363,0,0,.075)
    box(head,G,0,.182,.128,.382,.039,.179)
    emblem(head,0,.205,.149,.314)
  }else if(costume===3){
    for(const a of sides){
      cyl(body,W,a*.304,.767,-.297,.146,.491,.159)
      cyl(body,R,a*.304,.756,-.297,.156,.263,.172)
      cyl(body,K,a*.304,1.016,-.297,.16,.027,.167)
    }
  }else if(costume===4){
    cyl(head,R,0,.198,0,.265,.053,.267)
    for(let i=-1;i<=1;i++)box(head,W,i*.082,.246,.051,.054,.095,.078,0,0,-i*.317)
    for(const a of sides)box(body,R,a*.214,.012,-.341,.382,.969,.064,.26,0,a*.17)
  }
}

export function pilotMotion(b,a,walk,prep,strike,wave){
  const t=b.clock, meow=a.state==='hurt'||a.state==='special'||a.state==='loss'
  const grooming=Math.max(wave,a.state==='idle'?Math.max(0,Math.cos(t*.85+1.21)*3-2):0)
  b.head.rotation.x+=.28*grooming-.16*Number(meow)
  b.head.rotation.z+=.19*grooming
  b.tongue.position.z=.017+(meow?.031:grooming*.044)
  b.jaw.rotation.x=meow?.44+.2*Math.sin(t*19):.16*grooming*Math.cos(t*21)
  b.jaw.position.y=-.122-(meow?.039:.022*grooming)
  for(let i=0;i<2;i++){
    const sign=i?1:-1,limb=b.limbs[i]
    b.ears[i].rotation.z=sign*((meow?-1.02:-.042)+Math.pow(Math.sin(t*2+i),20)*.32)
    b.eyes[i].scale.y*=meow?1.09:.87+.086*Math.sin(t*1.11)
    b.pupils[i].position.x=-sign*.008+.006*Math.sin(t*1.6)-.008*strike
    b.pupils[i].scale.x=.91+.19*Math.sin(t*.69)+.28*Number(meow)
    b.paws[i].position.y=.687+.012*Math.sin(t*2+i)+(i?0:grooming*.124)
    b.paws[i].position.x=sign*(.149-(i?0:grooming*.12))
    b.paws[i].rotation.x=walk*.26*grooming+(i?0:grooming*.53*Math.cos(t*12))
    b.cogs[i].rotation.x=b.step*.37+strike*2-prep*.73+t*.52
    limb.elbow.position.y=-.336
    limb.ram.scale.y=1
    limb.vent.rotation.set(0,0,0)
    limb.jet.scale.setScalar(.001)
    limb.piston.scale.y=.9+.35*Math.sin(limb.elbow.rotation.x*2)
    for(let j=0;j<2;j++)limb.claws[j].rotation.x=(j?1:-1)*(.23+.13*Math.sin(t*3)-prep*.65+strike*.31)
  }
}
