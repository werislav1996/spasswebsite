import {boot,glove} from './tailoring.js'
import {portrait} from './portrait.js'
import {stroke,sleeve,box,ball,stud,cyl,oct,line,shape,hoop,sides,joint,K,W,G,R,D} from './sculpt.js'
const Z=Math.PI/2

function face(b,diana){
  const h=b.head
  portrait(b)
  if(diana){
    ball(h,K,0,.139,-.063,.465,.25,.404)
    ball(h,K,0,.042,-.107,.428,.339,.277)
    for(const a of sides){
      ball(h,K,.192*a,.108,.007,.084,.235,.153,-.35,0,a*.232)
      for(let j=0;j<5;j++){
        const x=.076+j*.027
        stroke(h,K,.014,[[a*x,.146-j*.017,.154-j*.013],[a*(x+.015),.18-j*.014,.103-j*.017],[a*(x+.015),.216-j*.022,-.048],[a*.062,.192,-.233]],[.05,.5])
        stroke(h,77,.003,[[a*x,.161-j*.017,.157-j*.013],[a*(x+.024),.202-j*.014,.112-j*.016],[a*(x+.03),.217-j*.016,-.048],[a*.062,.224,-.211]])
      }
      line(h,114,.004,[[a*.057,.208,.103],[a*.095,.251,.005],[a*.086,.22,-.151],[a*.044,.174,-.252]],true)
      line(h,K,.014,[[a*.075,.18,.109],[a*.169,.141,.098],[a*.207,.008,.058]],true)
    }
    ball(h,R,0,.169,-.238,.208,.164,.142)
    const pony=joint(h,'Zopf',0,.167,-.279)
    b.hair=[pony]
    ball(pony,K,0,-.047,-.064,.223,.277,.206,.544)
    for(let j=-2;j<=2;j++)stroke(pony,j%2?K:23,.029,[[j*.029,.022,-.023],[j*.032,-.144,-.101],[.042+j*.028,-.323,-.092],[.081+j*.033,-.511+.016*j,-.188]],[.8,.04])
    line(pony,K,.056,[[0,-.07,-.089],[.025,-.227,-.093],[.078,-.371,-.102],[.084,-.462,-.162]],true)
    line(pony,G,.005,[[.087,-.048,-.115],[.066,-.213,-.104],[.13,-.351,-.118]],true)
  } else {
    b.hair=[]
    ball(h,K,0,.066,-.106,.49,.409,.321)
    for(const a of sides){
      const off=a<0?.022:0
      line(h,K,.063,[[.021,.181,.129],[a*.109,.202+off,.114],[a*.192,.151,.088],[a*.214,.032,.083]],true)
      const curl=joint(h,'Locke'+a,a*.213,.075,-.009)
      b.hair.push(curl)
      ball(curl,K,0,-.154,-.039,.16,.536,.349,.054,0,-a*.097)
      line(curl,K,.056,[[0,.015,.085],[a*.01,-.151,.107],[a*.035,-.248,.089],[-a*.016,-.376,.147]],true)
      line(curl,115,.006,[[a*.018,.027,.139],[a*.049,-.135,.144],[a*.075,-.251,.112],[a*.019,-.358,.168]],true)
      for(let j=0;j<4;j++){
        const z=.129-j*.037
        stroke(curl,K,.026,[[a*.024,.074,z],[a*.047,-.103,z+.032],[a*(.059+j*.014),-.23,z-.019],[-a*.017,-.412-j*.011,z+.049]],[.48,.01])
        stroke(curl,j%2?70:91,.004,[[a*.022,.076,z+.022],[a*.068,-.103,z+.047],[a*(.081+j*.014),-.231,z-.016],[-a*.017,-.414-j*.011,z+.04]])
      }
      line(curl,82,.005,[[a*.063,-.047,-.109],[a*.079,-.159,-.098],[a*.033,-.358,-.098]],true)
    }
    ball(h,K,0,-.104,-.17,.457,.558,.216,-.207)
  }
}

export function rider(b,costume){
  const diana=b.id===1, {body,head,hips}=b
  b.width=diana?.813:.782
  b.height=diana?.931:.963
  const shell=(diana?[K,W,G,W,R]:[W,K,151,R,W])[costume]
  const stripe=[R,R,W,K,K][costume], trim=shell===K?W:K
  face(b,diana)
  cyl(body,237,0,.666,.01,.193,.172,.165)
  shape(body,shell,[[.002,.457,.301],[.057,.449,.31,-.008],[.161,.386,.273],
    [.218,.379,.278],[.284,.422,.305,.006],[.358,.516,.348,.013],
    [.424,.561,.372,.021],[.494,.575,.353,.007],[.55,.617,.326],
    [.589,.576,.292],[.635,.369,.25],[.664,.226,.206]],diana?.82:.94,20)
  box(body,trim,0,.054,.004,.441,.093,.304)
  box(body,G,0,.054,.166,.13,.069,.031)
  ball(hips,K,0,-.021,-.004,.502,.263,.349)
  if(diana){
    // Protektoren, hochgestellter Kragen und ein schräg vernähter Reissverschluss.
    cyl(body,trim,0,.637,0,.32,.138,.284)
    cyl(body,stripe,0,.692,0,.335,.033,.298)
    line(body,W,.013,[[-.062,.089,.146],[.038,.297,.176],[.087,.442,.21],[.128,.581,.143]])
    for(const a of sides){
      box(body,stripe,a*.182,.475,.165,.192,.071,.067,0,a*.337,a*.237)
      box(body,W,a*.063,.398,-.191,.055,.266,.019,0,0,.248)
    }
    for(let row=0;row<3;row++)for(let col=0;col<5;col++)
      box(body,(row+col)%2?K:W,(col-2)*.072,.189+row*.039,-.153,.072,.039,.019)
    box(body,stripe,0,.55,-.162,.359,.057,.039)
    b.primary=2
    b.secondary=5
  } else {
    // Mechanische Flügel am Rücken. Die beiden beweglichen Ausleger folgen dem Sprung.
    cyl(body,K,0,.64,0,.235,.094,.217)
    b.fins=[]
    for(const a of sides){
      box(body,trim,a*.148,.385,.166,.073,.393,.048,0,a*.33,-a*.31)
      line(body,stripe,.017,[[a*.182,.516,.166],[a*.074,.311,.151],[a*.053,.153,.14]],true)
      const fin=joint(body,'Stabilisator'+a,a*.144,.363,-.197)
      b.fins.push(fin)
      box(fin,K,a*.021,.023,-.031,.179,.358,.141)
      cyl(fin,G,0,.117,-.121,.161,.06,.159,Z)
      cyl(fin,R,0,.117,-.153,.082,.04,.081,Z)
      box(fin,W,a*.041,.295,-.106,.088,.467,.086,0,0,-a*.214)
      box(fin,stripe,a*.075,.492,-.107,.093,.091,.091,0,0,-a*.214)
      box(fin,trim,a*.096,.279,-.029,.056,.293,.087,0,0,-a*.392)
    }
  }
  for(const {a,leg,knee,foot,arm,elbow,palm} of b.limbs){
    sleeve(arm,elbow,shell,[[-.401,.142,.151],[-.338,.157,.16],[-.288,.161,.157],
      [-.194,.184,.179,.008],[-.137,.205,.194],[-.07,.225,.218],[-.024,.264,.232],
      [.041,.252,.22,0,-a*.025],[.076,.178,.168,0,-a*.036],[.09,.086,.095,0,-a*.061]])
    shape(arm,stripe,[[-.156,.215,.211],[-.091,.237,.223]])
    cyl(arm,trim,0,-.201,0,.196,.026,.201)
    ball(elbow,K,0,-.007,0,.176,.148,.172)
    shape(elbow,diana?shell:K,[[-.308,.144,.152],[-.105,.194,.205],[-.022,.173,.161]],.7)
    if(diana){
      box(elbow,trim,a*.082,-.151,0,.054,.141,.109)
      for(let j=-1;j<2;j++)box(elbow,stripe,a*.111,-.138+j*.04,0,.024,.021,.093,-.27)
    }else{
      cyl(elbow,G,a*.094,-.096,0,.141,.067,.133,0,0,Z)
      cyl(elbow,stripe,a*.129,-.096,0,.077,.044,.076,0,0,Z)
      for(const z of [-.086,.086])box(elbow,W,a*.073,-.258,z,.097,.404,.067,-z*.37)
    }
    cyl(elbow,stripe,0,-.256,0,.203,.052,.202)
    glove(palm,a,false,G)
    sleeve(leg,knee,K,[[-.415,.153,.149],[-.365,.178,.174],[-.291,.192,.189,.008],
      [-.198,.226,.249,.006],[-.102,.249,.288,-.017],[-.034,.248,.291,-.021],[.02,.225,.249]])
    box(leg,diana?stripe:shell,a*.1,-.182,.001,.034,.304,.083,0,0,-a*.044)
    ball(knee,G,0,-.005,.04,.202,.199,.202)
    shape(knee,diana?K:shell,[[-.362,.138,.154],[-.274,.151,.167],[-.211,.174,.19,-.01],
      [-.146,.211,.213,-.018],[-.083,.204,.183],[-.022,.156,.157]])
    cyl(knee,stripe,0,-.162,0,.214,.039,.219)
    boot(foot,false,stripe)
  }
  // Zusätzliche Silhouetten für die vier erspielten Bühnenfassungen.
  if(costume===1){
    for(const a of sides)box(body,G,.12*a,.125,.013,.264,.062,.305,0,0,a*.119)
    box(head,diana?W:R,0,.119,.102,.404,.045,.193)
  } else if(costume===2){
    for(const a of sides){
      box(body,K,a*.221,.164,0,.105,.156,.179)
      box(body,W,a*.224,.181,0,.119,.052,.181)
    }
    if(diana)cyl(head,K,0,.229,-.004,.423,.079,.398)
    else for(const fin of b.fins)box(fin,R,0,.438,-.15,.09,.47,.037)
  } else if(costume===3){
    for(const a of sides){
      box(body,R,a*.18,.523,-.158,.049,.279,.064,0,0,-a*.17)
      box(body,W,a*.248,.574,0,.139,.085,.322)
    }
    if(diana){
      box(head,K,0,.237,0,.437,.09,.158)
      for(const a of sides)ball(head,R,a*.101,.294,0,.166,.127,.146)
    }
  }else if(costume===4){
    for(const a of sides)line(body,diana?W:R,.036,[[a*.143,.62,-.124],[a*.166,.479,-.289],[a*.297,.094,-.39],[a*.33,-.245,-.475]],true)
    hoop(head,diana?G:R,0,.181,-.029,.239,.017,Z)
  }
}