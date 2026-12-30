// Alte Turnhalle am Oberdorfparkplatz. Die Fassadenachsen beziehen sich
// auf den unregelmässigen Grundriss von Oberdorfstrasse 11c. Dach des
// Westanbaus nach swissSURFACE3D 2023, Fensterteilungen, Türen, Farben
// und Ausstattung angenähert. Grundriss und Höhen ©swisstopo.
import {facade} from './homes.js'
import {setNumber} from './numberplates.js'

const stone=0xa19685,oak=0x765538,ivory=0xeee1c4,iron=0x484845,zinc=0x777774
const shade=0x554b3e

// Tiefe, helle Gewände und hochliegende, unterteilte Saalfenster.
function light(s,u,sill,w,h,cols,rows){
 const {box}=s,y=sill+h/2
 box(u,y,.027,w+.2,h+.146,.151,stone)
 box(u,y,.104,w+.024,h+.013,.048,shade)
 box(u,y,.134,w-.095,h-.081,.023,0x536066)
 box(u,sill+.69*h,.147,w-.096,h*.54,.018,0x758487)
 box(u,sill+.13*h,.148,w-.095,h*.19,.018,0x465050)
 for(let i=0;i<=cols;i++)box(u+(i/cols-.5)*(w-.027),y,.167,
   i===0||i===cols?.074:.04,h,.052,ivory)
 for(let i=0;i<=rows;i++)box(u,sill+.023+(h-.046)*i/rows,.171,
   w,i===0||i===rows?.064:i===rows-1?.059:.036,.047,ivory)
 box(u,sill-.067,.128,w+.318,.128,.34,stone)
 box(u,sill+.007,.164,w+.335,.037,.327,zinc)
 box(u,sill+h+.08,.091,w+.282,.105,.214,0xc3b59e)
}

function vent({box},u,y,w,h){
 box(u,y,.039,w+.196,h+.148,.177,stone)
 box(u,y,.14,w,h,.062,shade)
 const n=Math.ceil(h/.096)
 for(let i=1;i<n;i++)box(u,y+h*(i/n-.5),.182,w,.059,.084,oak,19,.26)
 box(u,y,.212,.057,h,.059,ivory)
}

function gable({k,box,p,f},u,top,edge){
 // Scheitel des nördlichen Quergiebels sitzt nicht in der Wandmitte.
 for(const end of [0,f.len]){
   const rise=top-edge
   const ridge=p(u,top-.15,.109)
   k.wire(...p(end,edge-.146,.109),...ridge,.148,oak,'box')
   const a=end+(u-end)*.28
   k.wire(...p(a,edge-.025,.105),...p(a,edge+.28*rise-.145,.105),.126,oak,'box')
 }
 box(f.len/2,edge-.054,.074,f.len,.144,.211,oak,19)
 box(u,top-.241,.173,.191,.438,.347,oak)
}

function rain(s,u,y){
 const {k,p,at}=s,base=at(u,.191)
 k.wire(...p(u,y,.188),...p(u,base+.45,.188),.104,zinc)
 k.wire(...p(u,base+.49,.188),...p(u,base-.1,.188),.13,iron)
 for(let t=base+.55;t<y;t+=1.54)s.box(u,t,.136,.152,.04,.272,iron)
}

function entrance(s,[x,z]){
 const {f,k,box,p}=s
 const u=(x-f.x)*f.dx+(z-f.z)*f.dz,y=s.at(u,.27)+.028
 box(u,y+.999,.081,2.36,2.157,.19,stone)
 box(u,y+1.012,.177,2.14,2.065,.091,shade)
 for(const sign of [-1,1]){
   const m=u+sign*.512
   box(m,y+.993,.216,.988,1.967,.074,oak,19)
   box(m,y+1.235,.261,.782,1.266,.042,0x485757)
   box(m,y+1.719,.29,.782,.22,.032,0x74807d)
   box(m,y+1.609,.291,.821,.062,.052,oak)
   box(m,y+.16,.26,.965,.224,.048,zinc)
   box(u+sign*.121,y+1.008,.326,.04,.556,.082,0xc7b288)
   light(s,u+sign*3.037,y+.832,2.031,1.095,3,2)
 }
 box(u,y-.064,.337,2.458,.147,.797,stone)
 // Fein auskragende Traufe über der Tür und beidseitige Wandleuchten.
 box(u,y+2.167,.419,2.991,.135,.903,oak)
 box(u,y+2.241,.427,3.083,.038,.931,zinc)
 for(const m of [u-1.32,u+1.32]){
   box(m,y+1.993,.206,.294,.113,.224,iron)
   box(m,y+1.944,.221,.205,.091,.163,ivory)
 }
 if(s.model.ways?.land?.addresses?.has(502116719))setNumber(s,502116719,u,y,2.29)
 else k.sign('11c',...p(u+1.434,y+1.71,.114),.332,.192,s.a,ivory,0x2b4051,0,0,42)
 k.sign('TURNHALLE',...p(u,y+2.16,.88),1.34,.132,s.a,ivory,oak,0,0,34)
 // Das Dach steigt vom Parkplatz zur Halle nur um rund 20 cm an.
 const mid=f.len/2
 box(mid,22.692,-1.898,10.545,.353,4.032,oak,19,.052)
 box(mid,22.914,-1.887,10.743,.127,4.16,0x8c614c,31,.052)
 box(mid,22.777,.176,10.819,.132,.145,zinc)
 for(let i=0;i<14;i++)box(.13+i*.77,22.91,-1.85,.043,.151,3.995,0x664d43,0,.052)
 for(const m of [.196,f.len-.196])rain(s,m,22.78)
}

export function oldGym(model,faces,mesh,address){
 // Die niedrige Garderobe, der westliche Windfang und die Hallenwände
 // erhalten eigene Teilungen. Die kurzen Eckrücksprünge bleiben frei.
 const walls=faces.map(f=>{
   f.pitch=0
   const s=facade(model,f,mesh)
   const top=f.z>37?21.72:20.98
   s.box(f.len/2,top-.825,.004,f.len+.063,1.65,.101,stone,37)
   s.box(f.len/2,top,.038,f.len+.082,.076,.129,0xbeae92)
   return s
 })
 const wall=x=>walls.find(s=>Math.abs(s.f.x-x)<.024)
 const west=wall(250.34)
 entrance(west,address)
 // Die Westgiebelwand steht hinter der vorderen Dachkante. Sie ist
 // im Obergeschoss noch vorhanden, im Erdgeschoss kein Teil des Umrisses.
 const g=facade(model,{x:254.16,z:24.74,len:10.292,dx:west.f.dx,dz:west.f.dz},mesh)
 gable(g,4.98,28.94,25.46)
 for(const u of [2.184,5.067,7.953])light(g,u,23.38,1.787,1.413,3,2)
 vent(g,5,26.43,1.473,1.156)
 for(const x of [251.01,255.04]){
   const s=wall(x)
   for(const u of [1.35,3.34])light(s,u,21.343,1.274,.689,2,1)
 }
 const east=wall(275.35)
 gable(east,5.55,28.94,25.46)
 for(const u of [2.89,7.92])light(east,u,22.156,1.64,2.399,3,3)
 vent(east,5.55,26.467,1.587,1.149)
 for(const x of [261.68,274.71]){
   const s=wall(x)
   for(const u of [1.746,s.f.len-1.746])light(s,u,21.682,2.11,2.735,3,4)
   const end=x===261.68?s.f.len-.169:.169
   s.box(end,23.115,.033,.341,4.272,.158,0xb3a58f)
   s.box(s.f.len/2,25.195,.084,s.f.len,.208,.203,ivory)
 }
 const north=wall(267.86)
 gable(north,3.566,28.32,25.14)
 for(const u of [1.71,4.66])light(north,u,21.451,1.866,3.001,3,4)
 vent(north,3.538,26.179,1.053,.944)
 for(const x of [268.03,261.51])light(wall(x),1.28,21.68,1.087,2.732,2,4)
 const south=wall(256.39)
 for(let i=0;i<6;i++)light(south,1.41+3.142*i,22.076,2.026,.655,3,1)
 for(const x of [256.22,274.93])light(wall(x),1.394,21.806,1.096,.974,2,1)
 for(const u of [.229,south.f.len-.229])rain(south,u,23.15)
}
