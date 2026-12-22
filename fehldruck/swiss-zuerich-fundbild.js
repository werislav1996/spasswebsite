import {black,charcoal,steel,slate,light,paper,red,white} from './world-ink.js'

// Nur Beschläge, Räder, Beschriftungen und Werkzeug. Regalböden und
// Karosserie werden als normale Bauteile direkt aus m.solids gezeichnet.
const gelb=0xf2b33e,gruen=0x27625e,blau=0x294a63
export function fundmoebelBild(k,m){
 for(const {f} of m.ablagen){
  const {x,boden:y,z,winkel:a,traeger}=f,waffe=f.typ==='waffe'
  const pos=(u,v,t)=>[x+u*Math.cos(a)+t*Math.sin(a),y+v,z+t*Math.cos(a)-u*Math.sin(a)]
  const B=(u,v,t,w,h,d,farbe,stil=6,rx=0)=>k.box(...pos(u,v,t),w,h,d,farbe,stil,rx,a)
  const S=(text,u,v,t,w,h,farbe,hintergrund)=>k.sign(text,...pos(u,v,t),w,h,a,farbe,hintergrund)
  switch(traeger){
  case 'einsatzwagen':case 'dienstwagen':{
   const lack=waffe?blau:0xd9cbb1,streifen=waffe?gelb:gruen
   k.shade(...pos(0,.007,-1.91),2.33,5.07)
   B(0,.317,.48,2.06,.17,.14,charcoal)
   B(0,.369,-4.29,2.06,.19,.12,charcoal)
   B(0,.658,-4.296,.92,.245,.04,black)
   B(0,1.304,-4.296,1.83,.634,.055,0x476071)
   B(0,.925,-4.188,2.01,.139,.28,lack)
   // Hochgestellte Heckklappe mit zwei Gasdruckfedern.
   B(0,2.104,.949,1.99,.087,1.096,lack,6,-.17)
   B(0,2.061,.94,1.72,.05,.81,0x394951,6,-.17)
   for(const j of [-1,1]){
    k.wire(...pos(j*.906,1.64,.46),...pos(j*.906,2.066,1.08),.032,steel)
    B(j*.96,1.15,.464,.113,.5,.051,red,12)
    B(j*.96,1.15,.491,.116,.104,.019,paper)
    B(j*.744,.678,-4.298,.455,.172,.058,paper)
    B(j*.984,1.267,-1.83,.043,.862,2.634,lack)
    B(j*.99,1.299,-3.722,.051,.68,.992,0x466578)
    B(j*1.022,.786,-1.887,.034,.109,4.642,streifen)
    B(j*1.009,1.142,-3.008,.079,.055,.233,steel)
    B(j*1.025,1.19,-4,.205,.169,.242,charcoal)
    for(const t of [-3.429,-.568]){
     k.cyl(...pos(j*.965,.355,t),.71,.274,.71,black,0,0,a,Math.PI/2)
     k.cyl(...pos(j*1.091,.355,t),.394,.049,.394,steel,6,0,a,Math.PI/2)
     k.cyl(...pos(j*1.12,.355,t),.196,.033,.196,charcoal,6,0,a,Math.PI/2)
    }
    B(j*.74,.928,.462,.104,.084,.024,gelb)
   }
   S(waffe?'EINSATZ   /   04':'DIENSTWAGEN',0,1.843,.472,1.64,.224,waffe?paper:gruen,lack)
   S(waffe?'ZH  316 482':'ZH  541 911',0,.526,.478,.604,.142,black,paper)
   B(0,1.279,-.386,1.549,.456,.015,charcoal)
   if(waffe){
    B(0,2.063,-3.43,1.44,.141,.307,charcoal)
    for(const j of [-1,1])B(j*.497,2.119,-3.43,.467,.109,.334,0x366a9e)
   }else{
    for(const j of [-1,1])B(j*1.461,.011,-1.91,.081,.016,5.219,light)
    B(0,.011,-4.487,2.984,.016,.081,light)
    B(0,1.025,.428,1.65,.065,.046,gruen)
   }
   break
  }
  case 'kasten':
   B(-.725,1.36,.225,.316,.089,.024,red,12)
   B(-.725,1.36,.226,.089,.316,.024,red,12)
   S('ERSTE HILFE',0,1.593,-.183,.608,.136,white,gruen)
   break
  case 'spind':{
   const w=waffe?1.62:1.06,d=waffe?.91:.81
   S(waffe?'WERKSCHUTZ':'SCHUTZWESTEN',0,1.829,-d/2+.059,w*.84,.192,paper,gruen)
   for(const j of [-1,1]){
    B(j*w*.24,.477,d/2+.009,w*.46,.784,.023,slate)
    B(j*.119,.627,d/2+.028,.085,.154,.026,light)
    for(let i=0;i<4;i++)B(j*w*.24,.242+i*.043,d/2+.029,w*.31,.018,.023,black)
   }
   break
  }
  case 'dienst':
   S('SICHERHEITSDIENST',0,.762,2.485,2.67,.282,paper,gruen)
   B(-.91,1.39,2.114,.524,.405,.022,0x5a979a,12)
   B(-.91,1.18,1.969,.552,.045,.183,charcoal)
   break
  case 'werkbank':
   B(-.679,1.049,-.071,.288,.174,.297,blau)
   for(let i=0;i<6;i++)B(-.37+i*.173,1.244,-.354,.046,.29-i*.021,.042,light)
   B(.571,1.045,-.057,.49,.161,.31,red)
   B(.571,1.124,-.057,.49,.038,.31,charcoal)
   break
  case 'kiste':
   for(const j of [-1,1]){
    B(j*.342,.431,0,.046,.846,.818,slate)
    B(0,.425,j*.411,.317,.16,.025,paper)
    B(0,.433,j*.427,.219,.036,.011,black)
    B(0,.431+j*.324,0,.99,.075,.821,0x855939,19)
   }
   break
  }
 }
}
