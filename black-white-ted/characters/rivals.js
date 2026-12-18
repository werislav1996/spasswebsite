import {proportions} from './dimensions.js'
import {box,ball,stud,cyl,oct,line,shape,hoop,sides,joint,K,W,G,R,D} from './sculpt.js'
const Z=Math.PI/2

// Silhouetten der zweiten Staffel. Aussenformen, Geräte und ihre eigenen Drehpunkte.
function kit(b,id){
  const {body,head,limbs}=b
  const right=limbs[0].palm
  switch(id){
    case 4:
      box(body,K,0,.47,-.273,.704,.458,.259)
      for(let j=-1;j<=1;j++){
        cyl(body,W,j*.283,.659,-.301,.129,.413,.124)
        cyl(body,R,j*.283,.777,-.301,.142,.098,.137)
      }
      b.can=joint(right,'Wurfdose')
      cyl(b.can,W,0,.073,0,.174,.341,.168)
      cyl(b.can,R,0,.139,0,.178,.176,.186)
      box(head,W,0,.138,.119,.448,.087,.342)
      box(head,R,0,.206,.011,.312,.065,.278)
      break
    case 5:
      cyl(head,K,0,.184,0,.459,.08,.405)
      cyl(head,R,0,.203,0,.47,.026,.418)
      box(head,W,0,.139,.145,.446,.046,.316)
      cyl(right,K,0,.176,0,.093,.83,.092)
      for(let j=0;j<4;j++)cyl(right,R,0,.262+j*.087,0,.106,.043,.103)
      box(body,K,0,.438,.235,.24,.083,.039)
      break
    case 6:
      box(head,G,0,.046,-.026,.481,.373,.367)
      box(head,K,0,.06,.134,.435,.22,.091)
      box(head,R,0,.077,.187,.266,.032,.042)
      for(const {a,arm,elbow} of limbs){
        box(arm,W,a*.084,.034,0,.313,.33,.442,0,0,-a*.34)
        box(elbow,K,a*.094,-.099,0,.21,.528,.43)
        box(elbow,R,a*.097,-.047,.201,.208,.06,.038)
      }
      break
    case 7:
      ball(head,K,0,.127,-.035,.476,.248,.449)
      for(const {a,foot} of limbs){
        line(head,R,.036,[[a*.085,.171,.12],[a*.261,.172,-.032],[a*.317,.099,-.244]])
        for(let i=-1;i<=1;i++){
          const roller=joint(foot,'Rolle'+a+i,0,-.103,.044+i*.129)
          b.wheels.push(roller)
          cyl(roller,R,0,0,0,.141,.271,.147,0,0,Z)
          box(roller,K,0,0,0,.272,.035,.114)
        }
      }
      break
    case 8:
      box(head,R,0,.139,0,.412,.083,.367)
      for(const {a,palm,elbow} of limbs){
        box(head,R,a*.201,.049,0,.084,.246,.268)
        cyl(elbow,W,0,-.216,0,.262,.128,.261)
        ball(palm,R,0,-.01,0,.36,.375,.376)
        ball(palm,D,-a*.128,.056,.086,.189,.177,.166)
      }
      break
    case 9:
      ball(head,W,0,.129,0,.471,.232,.419)
      box(head,G,0,.066,.106,.53,.046,.341)
      box(right,G,0,.267,0,.104,.902,.107)
      box(right,K,0,.646,0,.34,.292,.628)
      for(const a of sides)box(right,R,0,.646,.268*a,.356,.304,.117)
      break
    case 10:
      shape(head,W,[[.124,.403,.405],[.258,.24,.185,-.063],[.42,.029,.072,-.27]],.66)
      for(const {a,knee,foot} of limbs){
        for(let j=0;j<5;j++)hoop(knee,j%2?K:R,0,-.086-j*.051,0,.121,.023,Z)
        box(foot,W,0,-.022,.147,.269,.108,.586)
        line(body,G,.041,[[a*.24,.371,-.123],[a*.26,.626,-.186],[a*.29,.816,-.222]])
      }
      break
    case 12:
      ball(head,W,0,.166,0,.476,.178,.451)
      box(head,K,0,.101,.053,.54,.054,.563)
      for(const {a,palm} of limbs){
        line(head,R,.033,[[a*.051,.188,.156],[a*.132,.351,.092],[a*.214,.429,-.114]],true)
        box(palm,G,0,.302,.06,.093,.731,.061,0,0,-a*.069)
        box(palm,R,0,.074,0,.259,.048,.118)
      }
      break
    case 13:
      cyl(head,W,0,.161,0,.466,.162,.438)
      for(const a of sides){
        cyl(body,G,a*.293,.51,-.232,.161,.589,.18)
        cyl(body,R,a*.293,.696,-.232,.174,.068,.185)
        box(body,W,0,.44,.25,a===1?.265:.064,a===1?.064:.198,.048)
      }
      hoop(right,R,0,.207,0,.164,.036)
      break
    case 14:
      shape(head,K,[[-.17,.438,.356,-.069],[.095,.52,.462,-.098],[.271,.313,.317,-.044],[.318,.041,.082,-.117]],.78)
      for(const {a,elbow} of limbs){
        box(elbow,W,a*.092,-.24,.114,.059,.51,.076,.272)
        box(body,K,a*.274,.323,-.063,.141,.701,.273,0,0,a*.29)
        box(head,R,a*.087,-.004,.196,.134,.027,.04,0,a*.16,a*.198)
      }
      break
    case 15:
      box(head,G,0,.039,-.061,.561,.408,.411)
      box(head,K,0,.036,.154,.442,.241,.077)
      cyl(head,R,0,.032,.208,.153,.055,.144,Z)
      for(const {a,arm,palm} of limbs){
        box(arm,K,a*.072,.089,0,.339,.344,.393)
        for(const x of sides)cyl(arm,R,a*.072+x*.073,.134,.209,.101,.086,.105,Z)
        cyl(palm,G,0,-.092,0,.282,.368,.29)
        cyl(palm,K,0,-.211,0,.325,.147,.316)
        cyl(palm,R,0,-.288,0,.19,.044,.182)
      }
      break
  }
}

function drone(b){
  b.rotors=[]
  const h=b.head
  ball(h,W,0,-.228,0,.772,.488,.556)
  cyl(h,K,0,-.228,.218,.326,.216,.32,Z)
  cyl(h,R,0,-.228,.329,.219,.085,.214,Z)
  cyl(h,K,0,-.228,.378,.089,.045,.085,Z)
  for(const a of sides){
    box(h,K,a*.424,-.223,0,.477,.079,.128)
    hoop(h,K,a*.641,-.169,0,.261,.026,Z)
    const rotor=joint(h,'Propeller'+a,a*.641,-.144,0)
    b.rotors.push(rotor)
    cyl(rotor,G,0,0,0,.103,.103,.099)
    for(const r of [0,Z])box(rotor,R,0,0,0,.46,.029,.049,0,r)
    line(h,G,.022,[[a*.264,-.289,0],[a*.281,-.561,0],[a*.159,-.607,0]])
  }
  cyl(h,K,0,-.498,0,.208,.228,.233)
  cyl(h,R,0,-.591,0,.23,.042,.249)
}


function helmet(b,id){
  const h=b.head
  // Hinter der Maske sitzt immer eine Maschine. Die rote Optik bleibt auch beim Ausholen sichtbar.
  const visor=id===1||id===3
  shape(h,K,[[-.189,.225,.211,.047],[-.09,.313,.339,.027],[.062,.381,.35,.004],[.169,.31,.283],[.197,.096,.116]],.62)
  box(h,W,0,-.108,.173,.234,.119,.048)
  for(let i=-2;i<=2;i++)box(h,K,i*.039,-.115,.202,.016,.069,.013)
  for(const a of sides){
    box(h,R,a*.084,.001,.181,.128,.043,.033,0,a*.22,a*.26)
    cyl(h,G,a*.18,.017,0,.119,.046,.119,0,0,Z)
  }
  if(visor){
    ball(h,W,0,.126,-.021,.469,.252,.433)
    box(h,K,0,.07,.117,.457,.063,.284)
  }
  if(id===0){
    for(let j=-2;j<=2;j++)box(h,R,0,.21-j*j*.017,j*.068,.056,.147,.062,j*.37)
  } else if(id===1){
    for(const a of sides)line(h,R,.032,[[a*.11,.157,0],[a*.25,.186,-.162],[a*.277,.248,-.312]],true)
  } else if(id===2){
    ball(h,G,0,.104,-.009,.42,.252,.398)
    for(const a of sides)box(h,K,a*.22,.143,0,.08,.262,.152,0,0,-a*.347)
  }
}

export function rival(b,id){
  const [width,height]=proportions(id)
  b.width=width
  b.height=height
  if(id===11)return drone(b)
  const {body,hips}=b, heavy=[2,6,9,15].includes(id), runner=[1,7,10,14].includes(id), shield=id===3
  const shell=heavy?G:runner||id===13?W:K
  const accent=heavy||runner||id===13?K:W
  helmet(b,id)
  if(id>3)kit(b,id)
  shape(body,shell,[[.02,.425,.297],[.29,.52,.371],[.535,.701,.391],[.628,.414,.258]],heavy?.33:.78)
  cyl(body,G,0,.678,0,.182,.19,.186)
  box(body,accent,0,.445,.173,.448,.235,.103)
  // Erkennungszeichen der Senderwache.
  for(const a of sides)box(body,R,a*.072,.425,.239,.191,.047,.016,0,0,a*.511)
  box(body,accent,0,.339,-.18,.313,.376,.11)
  for(let j=-1;j<=1;j++)box(body,K,0,.345+j*.082,-.244,.246,.04,.027)
  box(hips,K,0,0,0,.416,.22,.252)
  box(body,R,0,.1,0,.483,.069,.339)
  for(const l of b.limbs){
    const {a,arm,elbow,palm,leg,knee,foot}=l
    ball(arm,accent,0,-.047,0,heavy?.415:.286,heavy?.376:.256,.309)
    cyl(arm,K,0,-.225,0,.177,.243,.187)
    oct(elbow,accent,0,-.149,0,heavy?.317:.19,.277,heavy?.313:.197)
    oct(elbow,R,0,-.248,0,heavy?.335:.219,.041,heavy?.333:.216)
    box(palm,K,0,-.023,0,.207,.196,.191)
    oct(leg,K,0,-.195,0,.221,.398,.231)
    ball(knee,G,0,0,.038,.207,.209,.218)
    oct(knee,shell,0,-.207,0,.206,.312,.199)
    box(foot,K,0,-.049,.057,.222,.19,.368)
    box(foot,accent,0,-.102,.082,.244,.066,.353)
    if(heavy){
      for(const z of [-.065,.052])cyl(arm,K,a*.186,-.023,z,.078,.051,.078,0,0,Z)
      box(body,G,a*.3,.65,-.109,.119,.357,.142,-.21)
      box(body,K,a*.3,.82,-.149,.133,.064,.156)
    }
    if(runner)box(elbow,K,0,-.207,-.117,.055,.369,.117,.5)
    if(shield&&a===1){
      const plate=joint(palm,'Schild',0,0,.079)
      b.shield=plate
      box(plate,W,0,.012,.08,.649,.988,.093)
      box(plate,K,0,.012,.137,.576,.914,.062)
      box(plate,W,0,.287,.17,.411,.115,.055)
      box(plate,R,0,-.116,.17,.182,.264,.079)
      for(const t of sides)box(plate,R,t*.139,-.333,.176,.308,.057,.033,0,0,t*.38)
    }
  }
}

export function inspector(b){
  const {body,hips,head}=b
  b.width=1.71
  b.height=1.41
  b.cart=true
  box(hips,K,0,-.268,0,.73,.537,.59)
  box(hips,W,0,-.561,0,1.06,.297,.797)
  box(hips,R,0,-.581,0,1.078,.061,.83)
  for(const a of sides){
    for(const z of [-.233,.233]){
      const wheel=joint(hips,'Rad'+a+z,a*.43,-.677,z)
      b.wheels.push(wheel)
      cyl(wheel,K,0,0,0,.416,.23,.416,0,0,Z)
      cyl(wheel,G,0,0,0,.287,.253,.287,0,0,Z)
      box(wheel,K,0,0,0,.264,.052,.245)
    }
    box(hips,K,a*.266,-.432,.398,.277,.109,.063)
    box(hips,R,a*.266,-.421,.432,.209,.05,.036)
  }
  shape(body,K,[[-.164,.542,.456],[.412,.801,.561],[.586,.838,.49],[.676,.375,.326]],.42)
  box(body,W,0,.402,.267,.284,.458,.059)
  box(body,R,0,.432,.31,.067,.319,.039)
  box(body,K,0,.111,0,.817,.138,.618)
  box(body,G,0,.115,.325,.261,.118,.029)
  box(head,G,0,.021,0,.474,.428,.446)
  box(head,K,0,.047,.218,.499,.135,.089)
  box(head,R,0,.042,.268,.384,.052,.028)
  box(head,K,0,-.106,.207,.293,.096,.095)
  for(let j=-2;j<=2;j++)box(head,W,j*.05,-.106,.258,.023,.075,.024)
  b.cap=joint(head,'Dienstmütze',0,.219,0)
  cyl(b.cap,K,0,.027,0,.571,.153,.554)
  cyl(b.cap,R,0,-.003,0,.581,.042,.57)
  cyl(b.cap,K,0,-.058,.156,.488,.043,.463)
  cyl(b.cap,W,0,.068,.261,.112,.043,.11,Z)
  for(const {a,arm,elbow,palm} of b.limbs){
    box(arm,W,a*.057,-.022,0,.329,.22,.409)
    cyl(arm,G,0,-.212,0,.191,.283,.19)
    cyl(elbow,K,0,-.146,0,.263,.315,.261)
    cyl(elbow,R,0,-.111,0,.269,.063,.272)
    if(a===-1){
      cyl(palm,G,0,-.097,0,.188,.384,.179)
      cyl(palm,R,0,-.264,0,.458,.203,.449)
      box(palm,K,0,-.391,0,.49,.096,.51)
      box(palm,W,0,-.449,0,.405,.037,.429)
      for(let i=-1;i<=1;i++)box(palm,R,0,-.473,.119*i,.337,.024,.064)
    } else {
      box(palm,K,0,-.069,0,.271,.188,.263)
      for(const t of sides)box(palm,G,0,-.187,t*.115,.248,.163,.061,-t*.21)
      box(palm,W,0,-.292,0,.19,.261,.013)
      for(const y of [-.29,-.33,-.372])box(palm,K,0,y,0,.16,.015,.02)
    }
  }
}
