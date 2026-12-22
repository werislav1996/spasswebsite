// Die grossen Flächen kommen aus m.solids. Der vorhandene Renderer für
// Vorrat und Beute behandelt Restmengen, Anbauten und abgelegte Waffen.
const anthrazit=0x1f2b30,alu=0xa7b5b4,weiss=0xe9ebde,rot=0xc1392e,gelb=0xd39941
export function reduitFundbild(k,m){
 for(const {traeger,hoch:y,breit:w,tiefe:d,h,winkel:a,ort} of m.reduitMoebel){
  const pos=(u,v,t)=>{const q=ort(u,v,t);return [q.x,q.y,q.z]}
  const B=(u,v,t,b,H,l,c,stil=6,rx=0,rz=0)=>k.box(...pos(u,v,t),b,H,l,c,stil,rx,a,rz)
  const S=(text,u,v,t,b,H,c=weiss,grund=anthrazit)=>k.sign(text,...pos(u,v,t),b,H,a,c,grund)
  const vorne=d/2,hinten=-vorne+.069
  const quer=Math.abs(Math.sin(a))>.5
  k.shade(...pos(0,0,0),(quer?d:w)+.22,(quer?w:d)+.22)
  B(0,y-.038,vorne+.005,w,.055,.017,alu)
  B(0,.051,vorne+.002,w-.07,.102,.012,anthrazit)
  if(traeger==='koffer'||traeger==='spind'){
   // Dünne Einlage auf Höhe der Trägerplatte. Ihre Ecken bleiben frei
   // von der Standfläche für das wechselnde Waffenmodell.
   k.flat(...pos(0,y+.001,0),w-.24,d-.219,0xb4a881,7,a)
   k.flat(...pos(0,y+.002,0),w-.292,d-.266,0x808165,7,a)
   for(const j of [-1,1]){
    B(j*(w/2-.106),y+.027,0,.028,.05,d-.139,alu,0)
    for(const q of [-1,1]){
     const u=j*(w/2-.197),t=q*(d/2-.18)
     B(u,y+.007,t,.104,.012,.113,anthrazit,0)
     k.cyl(...pos(u,y+.015,t),.046,.01,.046,alu)
    }
    for(const v of [.18,.48]){
     B(j*(w/2-.104),y+v,hinten+.032,.081,.122,.042,alu,0)
     k.cyl(...pos(j*(w/2-.104),y+v,hinten+.059),.035,.02,.035,anthrazit,0,Math.PI/2,a)
    }
   }
  }
  if(traeger==='schuerzen'){
   B(0,1.94,hinten,w-.06,.073,.067,alu)
   for(const j of [-1,1]){
    const u=j*.46,c=j<0?0x344453:0x786850
    B(u,1.38,hinten+.033,.42,.81,.038,c,19)
    B(u,1.12,hinten+.056,.274,.231,.023,0x393e3d,19)
    for(const q of [-1,1])B(u+q*.091,1.815,hinten+.035,.04,.25,.026,c,19,0,q*.36)
   }
   S('SCHUTZPLATTEN',0,.405,vorne+.014,1.39,.2)
  }else if(traeger==='hilfe'){
   S('SANITÄT',0,1.82,hinten+.006,1.03,.178,weiss,0x0e5851)
   B(0,y*.57,vorne+.011,.291,.077,.028,weiss,12)
   B(0,y*.57,vorne+.012,.077,.291,.029,weiss,12)
   B(0,1.592,hinten+.015,.264,.06,.034,weiss)
   B(0,1.592,hinten+.017,.06,.264,.035,weiss)
  }else if(traeger==='wagen'){
   B(0,.107,vorne+.016,w-.12,.084,.037,anthrazit)
   for(const j of [-1,1]){
    const u=j*(w/2-.125)
    k.cyl(...pos(u,.107,vorne+.057),.208,.062,.208,anthrazit,6,Math.PI/2,a)
    k.cyl(...pos(u,.107,vorne+.096),.081,.019,.081,alu,6,Math.PI/2,a)
    B(u,h-.096,hinten+.024,.048,.148,.082,alu)
   }
   B(0,h-.028,hinten+.064,w-.14,.055,.061,alu)
   S('MATERIAL',0,y-.17,vorne+.018,.94,.157)
   // Abgerissene Lasche einer Kartonhülle am Rand des Auszugs.
   B(w/2-.18,y+.021,.091,.28,.036,.25,0xb89a63,19)
   B(w/2-.07,y+.109,.091,.025,.18,.25,0xc9a975,19,0,-.19)
  }else if(traeger==='depot'||traeger==='koffer'){
   B(0,(h+y)/2,hinten+.006,w-.115,h-y-.096,.016,anthrazit)
   for(const j of [-1,1]){
    B(j*(w/2-.13),y-.089,vorne+.021,.148,.134,.04,alu)
    B(j*(w/2-.085),y+.042,0,.063,.084,d-.174,anthrazit)
    B(j*w*.33,y+.041,hinten+.013,.228,.098,.043,alu)
   }
   if(traeger==='koffer'){
    S('FZG    /    03',0,h-.174,hinten+.018,.91,.167,gelb)
    B(0,.57,vorne+.033,.49,.078,.065,anthrazit)
    for(const j of [-1,1])B(j*.173,1.258,hinten+.036,.036,.323,.05,alu,6,0,j*.12)
   }else{
    S('AUSGABE',0,h-.166,hinten+.02,1.246,.166)
    for(const j of [-1,0,1]){
     const u=j*w/3
     B(u,y*.49,vorne+.009,w/3-.079,y*.619,.024,anthrazit)
     S(['SANITÄT','SCHUTZ','MUNITION'][j+1],u,y*.49,vorne+.026,w/3-.191,.179,weiss,[rot,0x315872,0x5c6344][j+1])
    }
   }
  }else if(traeger==='spind'||traeger==='fach'){
   S(traeger==='spind'?'BEREITSCHAFT':'SCHUTZFACH',0,1.788,hinten+.005,w-.235,.18)
   for(const j of [-1,1]){
    B(j*w*.247,y*.5,vorne+.006,w*.47,y*.74,.018,0x38494a)
    for(let i=0;i<3;i++)B(j*w*.247,y*.38+.052*i,vorne+.019,w*.33,.02,.014,anthrazit)
   }
   if(traeger==='spind')for(const j of [-1,1]){
    B(j*.33,1.43,hinten+.036,.047,.24,.082,alu)
    B(j*.33,1.33,hinten+.111,.047,.057,.13,alu)
   }
  }else if(traeger==='wache'){
   S('BEREITSCHAFT',0,h-.115,hinten+.006,w-.19,.162,gelb)
   // Offene Segeltuchtasche. Nur der bestehende Packungsinhalt
   // verschwindet bei der Entnahme.
   for(const j of [-1,1]){
    B(j*.517,y-.14,vorne+.009,.134,.231,.017,anthrazit)
    B(j*.33,y+.069,0,.067,.138,.53,0x6a6347,0)
    B(0,y+.047,j*.242,.64,.094,.053,0x756c4b,0)
    B(j*.21,y+.044,.278,.065,.101,.027,anthrazit,0)
    B(j*.21,y+.066,.29,.048,.032,.021,alu,0)
   }
   B(0,y+.206,-.305,.714,.37,.04,0x5e593e,0,-.22)
   B(0,y+.292,-.296,.27,.073,.036,0xcfb881,0,-.22)
  }else{
   B(0,y*.52,vorne+.011,w-.105,y*.58,.018,0x5e4730,19)
   B(0,y*.57,vorne+.033,.21,.041,.052,alu)
  }
 }
 // Leere Halteklammern direkt neben der Tür im Schichtzimmer.
 k.box(67.02,1.238,-34.67,.966,1.404,.105,0x3c5047,6)
 for(const x of [66.746,67.044,67.342])for(const y of [.723,1.649]){
  k.box(x,y,-34.78,.134,.05,.169,alu,6)
  k.box(x,y+.025,-34.86,.134,.101,.03,anthrazit,6)
 }
 k.sign('WAFFEN',67.02,1.862,-34.736,.79,.141,Math.PI,weiss,anthrazit)
}
