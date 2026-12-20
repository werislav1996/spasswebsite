import {shape,stroke,box,ball,stud,sides,joint,K,W,G,R} from './sculpt.js'

// Von Knöchel zu Zehen werden Schaft, Kappe und Profilsohle breiter und flacher.
export function boot(foot,heavy,trim){
  const w=heavy?1:.822,d=heavy?1:.854
  function section(tone,rings){
    shape(foot,tone,rings.map(([y,x,z,offset])=>[y,x*w,z*d,offset*d]),.677,16)
  }
  section(K,[[-.144,.208,.369,.057],[-.137,.25,.434,.074],[-.104,.257,.446,.073],[-.087,.246,.436,.07]])
  section(heavy?68:W,[[-.113,.26,.445,.069],[-.088,.26,.447,.071],[-.08,.246,.428,.069]])
  section(K,[[-.086,.239,.432,.07],[-.057,.243,.426,.068],[-.016,.231,.39,.052],
    [.018,.217,.335,.027],[.064,.21,.257,-.004],[.131,.208,.235,-.007]])
  section(trim,[[.074,.218,.24,-.011],[.103,.223,.243,-.011]])
  for(const a of sides){
    stroke(foot,G,.007,[[a*.106*w,-.039,.216*d],[a*.119*w,-.018,.13*d],[a*.111*w,.031,.054*d],[a*.103*w,.06,-.065*d]])
    ball(foot,heavy?107:K,a*.114*w,-.048,.139*d,.022,.058,.105*d,.14)
  }
  for(let i=0;i<3;i++){
    const y=.009+i*.026,z=(.187-.032*i)*d
    stroke(foot,heavy?127:trim,.007,[[-.076*w,y,z-.013],[0,y+.009,z+.004],[.076*w,y,z-.013]],[.6,.6],5)
  }
  if(heavy){
    for(let i=0;i<4;i++)box(foot,K,0,-.141,-.079+.103*i,.195,.013,.026)
    stroke(foot,G,.009,[[-.109,-.056,.194],[-.071,-.029,.238],[.062,-.029,.244],[.109,-.055,.199]],[.6,.6])
  }
}

export function glove(palm,a,heavy,trim){
  const k=heavy?1:.748
  shape(palm,K,[[-.155*k,.128*k,.161*k],[-.123*k,.213*k,.223*k],[-.063*k,.248*k,.242*k],[.038*k,.214*k,.226*k],[.085*k,.166*k,.161*k]],.748)
  const fingers=palm.fingers=joint(palm,'Finger'+a,a*.076*k,-.082*k,0)
  for(let j=0;j<4;j++){
    const z=(j-1.5)*.053*k,y=(-.088+.009*abs(j-2))*k
    ball(fingers,heavy?41:65,-a*.117*k,y+.082*k,z,.165*k,.138*k,.065*k,-.085,0,a*.119)
    stud(palm,trim,a*.073*k,y-.022*k,z,.059*k,.086*k,.055*k)
    stroke(palm,G,.004,[[a*.1*k,y+.013*k,z],[a*.119*k,y+.058*k,z],[a*.092*k,y+.107*k,z]],[.34,.07],4)
  }
  ball(palm,39,-a*.086*k,.002,.082*k,.111*k,.137*k,.119*k,.51)
  ball(palm,53,-a*.114*k,-.043*k,.042*k,.081*k,.085*k,.132*k,-.79)
  if(heavy){
    ball(palm,84,a*.107,-.012,-.013,.061,.143,.147)
    for(const z of sides)stud(palm,W,a*.132,-.009,z*.041,.021,.025,.024)
  }
}
const {abs}=Math
