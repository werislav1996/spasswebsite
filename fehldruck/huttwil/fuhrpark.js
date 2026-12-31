// Die Parkfelder, ihre Blickrichtung und die Platzprüfung kommen aus den
// Ortsmodulen. Typ, Farbe, Ausrüstung und Nummer sind frei erfunden.
// L, B, H, Radstand, Radradius, Gürtellinie, hinterer und vorderer
// Scheibenfuss, hintere und vordere Dachkante, Dacheinzug und Stirnform.
// Bezug ist die Mitte der Karosserie. Positives u zeigt zur Motorhaube.
const typen=[
 ['Stufenheck',4.37,1.76,1.43,2.61,.31,.88,-1.64,1.06,-.998,.437,.142,0],
 ['Sportlimousine',4.42,1.8,1.366,2.68,.324,.864,-1.78,1.04,-.932,.31,.173,1],
 ['Fliessheck',4.27,1.775,1.492,2.635,.32,.932,-1.904,1.127,-1.33,.466,.122,2],
 ['Klassiker',4.21,1.674,1.409,2.502,.311,.81,-1.459,.88,-1.107,.479,.09,3],
 ['Coupé',4.12,1.78,1.307,2.446,.313,.807,-1.745,.959,-.774,.246,.167,4],
 ['Hybrid',4.398,1.768,1.524,2.664,.319,.946,-1.986,1.289,-1.173,.392,.146,5],
 ['Crossover',4.216,1.789,1.625,2.598,.343,.976,-1.87,1.237,-1.472,.604,.111,6],
 ['Sportkombi',4.516,1.81,1.465,2.742,.32,.92,-2.066,1.104,-1.659,.456,.141,1],
 ['Familienkombi',4.499,1.797,1.565,2.689,.328,.957,-2.164,1.154,-1.897,.53,.11,0],
 ['Geländekombi',4.521,1.815,1.651,2.71,.352,.995,-2.13,1.143,-1.758,.507,.116,6],
 ['Hochdachkombi',4.337,1.786,1.887,2.689,.317,.924,-2.108,1.356,-1.993,.773,.087,2],
 ['Familienvan',4.489,1.794,1.708,2.809,.323,.937,-2.123,1.496,-1.815,.696,.129,4],
 ['Geländewagen',4.197,1.798,1.84,2.58,.363,1.034,-1.989,.876,-1.875,.612,.078,3],
 ['SUV',4.505,1.813,1.744,2.716,.353,1.041,-2.115,1.187,-1.727,.56,.117,2],
 ['Elektrokombi',4.462,1.819,1.573,2.79,.346,.969,-2.04,1.348,-1.562,.449,.14,5],
 ['Kastenwagen',4.659,1.861,2.088,2.913,.345,1.063,-2.267,1.69,-2.195,1.174,.073,6],
 ['Kurierwagen',4.463,1.792,1.862,2.784,.329,.965,-2.168,1.418,-2.04,.867,.071,0],
 ['Kleinbus',4.638,1.857,1.963,2.937,.339,1.009,-2.246,1.718,-2.139,1.14,.082,4],
 ['Kabelequipe',4.607,1.823,2.031,2.907,.334,1.071,-2.246,1.604,-2.15,1.028,.076,2],
 ['Pritschenwagen',4.655,1.84,1.789,2.905,.36,1.025,-.646,1.218,-.535,.779,.104,3],
 ['Stadtauto',3.453,1.60,1.477,2.254,.281,.829,-1.544,1.084,-1.291,.52,.105,4],
 ['Kleinwagen',3.64,1.683,1.502,2.383,.296,.877,-1.699,1.116,-1.396,.532,.114,0],
 ['Dreitürer',3.63,1.674,1.37,2.338,.293,.861,-1.673,1.033,-1.167,.435,.128,1],
 ['Retro',3.479,1.599,1.401,2.233,.284,.791,-1.618,.855,-1.382,.526,.079,3],
 ['Citystromer',3.584,1.653,1.608,2.427,.296,.922,-1.676,1.225,-1.428,.559,.113,5],
 ['Minivan',3.651,1.669,1.677,2.434,.304,.901,-1.728,1.281,-1.574,.665,.103,2],
 ['Kurzheck',3.309,1.567,1.528,2.074,.277,.812,-1.523,.984,-1.218,.39,.124,6],
 ['Offroader',3.615,1.675,1.731,2.31,.337,.973,-1.718,.859,-1.589,.638,.067,3],
 ['Roadster',3.964,1.722,1.281,2.378,.304,.784,-.869,.919,-.687,.332,.135,4],
 ['Reisebusli',4.562,1.848,2.009,2.904,.347,1.012,-2.179,1.878,-2.089,1.504,.082,3],
 ['Gärtnerpritsche',4.574,1.797,1.902,2.833,.357,1.014,-.252,1.463,-.172,1.012,.083,2],
 ['Tourenkombi',4.393,1.785,1.519,2.738,.322,.918,-2.093,1.229,-1.758,.529,.116,1],
 ['Installateur',4.276,1.761,1.832,2.662,.316,.931,-2.046,1.395,-1.981,.889,.061,0],
 ['Panoramabus',4.412,1.752,1.889,2.647,.332,.984,-2.123,1.934,-1.99,1.794,.089,4],
 ['Werkstattpritsche',4.563,1.794,1.96,2.882,.348,1.012,-.531,1.497,-.447,1.096,.077,6],
 ['Rallye-Kleinwagen',3.577,1.612,1.385,2.252,.294,.828,-1.611,.974,-1.248,.546,.109,3]
]
export const fahrzeugtypen=typen.map(([name,l,w,h,stand,r,g,back,front,rb,rf,e,stirn],id)=>({
 id,name,l,w,h,stand,r,g,back,front,rb,rf,e,stirn,
 kasten:[15,16,18,32].includes(id),hoch:[6,9,12,13,19,27,30,34].includes(id),klassisch:[3,23,33,35].includes(id),pritsche:[19,30,34].includes(id)
}))
// Die vier Werte in den Parkreihen sind Platzklassen, keine Modellnummern.
const auswahl=[
 [0,0,1,2,2,3,4,5,6,6,8,11,21,23,25,27,28,31,32,35],
 [0,2,5,6,7,7,8,8,9,10,11,12,13,13,14,14,16,17,19,29,30,31,31,33,34],
 [15,15,16,17,17,18,18,19,29,30,32,33,34],
 [20,21,21,22,23,24,24,25,26,27,35],
 [3,4,6,6,12,20,21,22,23,24,25,27,28,35],
 [10,11,15,16,17,18,32,33]
]
const palette=[
 0xe4e4d9,0xf0ede1,0xd6d7d2,0xa9afae,0xbabfbf,0x939998,0x666f75,0x414853,0x292e33,0x22272b,
 0x364152,0x283e5e,0x325f86,0x537888,0x68828b,0x44615c,0x5e6b50,0x843e3c,0xa7352c,0xc64630,
 0x872b30,0x9b7052,0xb8a990,0x9c9682,0x425f67,0x274a44,0x365383,0xe2d8c1,0xaeb9bc,0x525c65,
 0x717478,0xe7e9e2,0xeceadf,0x343435,0x4b5559,0x202c35,0xe2a83c,0xc36a37,0x63969b,0x7e976e,
 0x673740,0xb6b9b6,0x326872,0x4e5755,0x637792,0x21323f,0xa99270,0x9c452d,0x52614b,0xc8c9bf
]
const daten=new WeakMap()
export const fahrzeuge=ground=>daten.get(ground)?.autos??[]
const kante=[ [4.47,1.81],[4.57,1.82],[4.71,1.88],[3.69,1.69],[4.34,1.82],[4.34,1.82] ]
const begrenze=(n,a,b)=>Math.max(a,Math.min(n,b))

function druck(k,car){
 const {bezirk,nr,a,typ,point,gx,gz}=car
 const b=typ.g*.622
 // Vorn schmales Schild, hinten die längere Ausführung mit zwei
 // kleinen, stilisierten Wappen. Kein Bildmaterial oder Registerabruf.
 for(const f of [-1,1]){
   const W=f>0?.302:.51,H=f>0?.083:.112
   const uv=k.stamp('PW '+bezirk+nr+'/'+f,W/H,(ctx,w,h)=>{
     ctx.fillStyle='#292d2b';ctx.fillRect(0,0,w,h)
     ctx.fillStyle='#f3f0e3';ctx.fillRect(1,1,w-2,h-2)
     ctx.fillStyle='#1b201f'
     ctx.font='bold '+Math.round(.765*h)+'px Arial, sans-serif'
     ctx.textAlign='center';ctx.textBaseline='middle'
     ctx.fillText(bezirk+' · '+nr,w/2,h*.55,w*(f>0?.91:.69))
     if(f>0)return
     for(const t of [.085,.915]){
       const x=w*t
       ctx.fillStyle='#c53631'
       ctx.beginPath();ctx.moveTo(x-.21*h,h*.22);ctx.lineTo(x+.21*h,h*.22)
       ctx.lineTo(x+.21*h,h*.65);ctx.lineTo(x,h*.822);ctx.lineTo(x-.21*h,h*.65);ctx.fill()
       ctx.fillStyle=t<.5?'#fffdf2':'#eecb43'
       if(t<.5){
         ctx.fillRect(x-h*.15,h*.44,h*.30,h*.094)
         ctx.fillRect(x-h*.047,h*.34,h*.094,h*.30)
       }else{
         ctx.beginPath();ctx.moveTo(x-.21*h,h*.235);ctx.lineTo(x+.21*h,h*.49)
         ctx.lineTo(x+.21*h,h*.65);ctx.lineTo(x-.21*h,h*.395);ctx.fill()
       }
     }
   },f>0?21:26)
   k.poster(uv,...point(f*(typ.l/2+.029),b,0),W,H,a+f*Math.PI/2,-f*Math.atan(gz),-f*Math.atan(gx))
 }
}

export function parkieren({kit,ground,height,ways},x,z,a,seed,klasse,fest){
 const [L,B]=kante[klasse],c=Math.cos(a),s=Math.sin(a)
 const at=(u,v)=>[x+c*u+s*v,z-s*u+c*v]
 const y=(u,v)=>height(...at(u,v))
 const frei=klasse<4
 if(frei){
   const achse=L*.307
   const diff=y(achse,-.768)+y(achse,.768)-y(-achse,-.768)-y(-achse,.768)
   if(Math.abs(Math.atan2(diff,4*achse))>.19||[-.5,0,.5].some(t=>[-.5,0,.5].some(j=>{
     const p=at(t*L,j*B)
     return ground.occupied(...p,.08)||!['paved','parking','yard'].includes(ways.cover(...p))
   })))return false
 }
 if(!daten.has(ground))daten.set(ground,{autos:[],nummern:new Set()})
 const {autos,nummern}=daten.get(ground)
 let state=Math.imul(Math.round(x*100),268582165)^Math.imul(Math.round(z*100),130912063)^Math.imul(seed,8388617)
 const rand=()=>{state^=state<<13;state^=state>>>17;state^=state<<5;return (state>>>0)/4294967296}
 // Innerhalb derselben Parkreihe nicht dreimal dieselbe Silhouette.
 const nah=autos.filter(p=>(p.x-x)**2+(p.z-z)**2<7.5**2)
 const ids=auswahl[klasse]
 const wahl=ids.filter(id=>!nah.some(p=>p.typ.id===id))
 const pool=wahl.length?wahl:ids
 const id=pool[Math.floor(rand()*pool.length)]
 const muster=fahrzeugtypen[id]
 const skala=Math.min(1,(L-(id===27?.253:.105))/muster.l)
 const typ={...muster,l:muster.l*skala,w:Math.min(muster.w,B-.014)}
 for(const key of ['stand','back','front','rb','rf'])typ[key]*=skala
 if(klasse===5)typ.h=Math.min(typ.h,1.89)
 const mix=rand(),ton=rand()
 const aus=typ.kasten&&mix<.64?palette.slice(0,5):palette
 let farbe=fest??aus[Math.floor(ton*aus.length)]
 if(!fest&&nah.some(p=>p.farbe===farbe))farbe=palette[Math.floor(rand()*palette.length)]
 const dach=id===33||id===29?0xede8d8:typ.klassisch||[6,22,24,27].includes(id)&&rand()<.56?rand()<.44?0xede9db:0x262e34:farbe
 const reling=id===31||id===32||[7,8,9,10,11,12,13,14,16,18,27].includes(id)&&rand()<.74
 const aufsatz=id===31&&ton<.42?'Tourenvelo':id===32&&ton<.58?'Rohrträger':id===29?'Hubdach':
   id===18?'Leiter':reling&&typ.h<1.77&&rand()<.165?'Dachbox':typ.pritsche?'Ladefläche':id===27?'Reserverad':''
 const bezirk=['BE','BE','BE','BE','BE','BE','BE','LU','LU','SO','AG','ZH'][Math.floor(rand()*12)]
 let nr=10000+Math.floor(rand()*888000)
 while(nummern.has(bezirk+nr))nr=nr%898000+1
 const r=typ.stand*.5,m=typ.w/2-.095
 const q=[y(-r,-m),y(-r,m),y(r,-m),y(r,m)]
 const gx=begrenze((q[2]+q[3]-q[0]-q[1])/(4*r),-.21,.21)
 const gz=begrenze((q[1]+q[3]-q[0]-q[2])/(4*m),-.19,.19)
 const h=(q[0]+q[1]+q[2]+q[3])/4
 const feder=q.map((Y,i)=>Y-h-(i>1?r:-r)*gx-(i%2?m:-m)*gz)
 // Keine Parkplätze quer über Böschungen oder Geländekanten belegen.
 if(frei&&feder.some(v=>Math.abs(v)>.062))return false
 nummern.add(bezirk+nr)
 const point=(u,t,v)=>[x+c*u+s*v,h+gx*u+gz*v+t,z-s*u+c*v]
 const car={typ,x,z,a,klasse,farbe,dach,reling,aufsatz,bezirk,nr,gx,gz,point,
   feder,
   felge:Math.floor(rand()*8),blende:Math.floor(rand()*4),sitz:Math.floor(rand()*5),
   akzent:Math.floor(rand()*6),glas:Math.floor(rand()*4),staub:rand()**2}
 ground.block([at(-L/2,-B/2),at(L/2,-B/2),at(L/2,B/2),at(-L/2,B/2)].flat())
 autos.push(car)
 druck(kit,car)
 return true
}
