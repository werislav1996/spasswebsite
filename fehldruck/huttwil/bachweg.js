import {site} from './platzmodell.js'

// Die beiden kurzen AV-Wege an der Spitalstrasse 4 enden an den
// gegenüberliegenden Wänden des Anbaus. Die Eingänge, das Mauerwerk
// und die Bepflanzung sind nach Platz und Gelände ergänzt.
function seitentuer(model,x,z,a,back){
  const {box,rod}=site(model,x,z,a)
  const red=back?0x435b54:0x763931,metal=0xc3bda9,h=back?3.65:3.04
  // Die Laibung nimmt unten jeweils eine ganze Fensterachse ein.
  box(0,h/2-.07,.05,2.38,h+.14,.165,0xd1b999)
  box(0,h-.04,.15,2.48,.105,.36,0xa79980,37)
  box(0,-.11,.241,1.42,.284,.39,0xa9a093,4)
  box(0,1.165,.14,1.34,2.34,.115,0x483d33)
  box(0,1.13,.206,1.075,2.191,.055,red)
  box(0,1.47,.24,.77,1.105,.034,0x526569)
  for(const u of [-.575,.575])box(u,1.16,.22,.087,2.29,.095,0xe4d6b9)
  for(const y of [1.3,1.66])box(0,y,.265,.8,.032,.042,0xd4c6aa)
  box(0,1.475,.27,.038,1.13,.04,0xd4c6aa)
  box(0,.23,.239,1.05,.19,.023,0x7d8077)
  box(.434,.998,.254,.052,.244,.041,metal)
  rod([.43,1.056,.254],[.43,1.056,.315],.032,metal)
  rod([.43,1.056,.315],[.265,1.056,.315],.028,metal)
  box(.815,1.42,.181,.108,.17,.082,0x525854)
  box(.815,1.417,.228,.065,.041,.021,0xd5caa7)
  box(0,2.439,.46,1.71,.103,.825,0x565c58,4,.073)
  box(0,2.354,.859,1.73,.104,.055,0x8d9084)
  for(const u of [-.745,.745])rod([u,2.07,.129],[u,2.36,.775],.044,0x595449)
  if(back){
    box(0,2.98,.156,1.22,.65,.087,red)
    box(0,2.98,.207,1.065,.506,.042,0x556467)
    for(const u of [-.186,.186])box(u,2.98,.238,.042,.51,.037,red)
  }
}

export function bachweg(model,run,west,slope,river,mill){
  const {kit:k,ground,height}=model
  const stone=[0x928878,0x887d69,0xa99e8c,0x9e927f],iron=0x4a5751
  let seed=1645
  const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
  // Verjüngte Stauden mit einzeln geneigten Blättern vor den Mauern.
  function staude([x,z],h,flower,y=height(x,z)){
    for(let j=0;j<7;j++){
      const a=j*2.4+rnd()*.4,r=h*(.36+rnd()*.22)
      const X=x+Math.sin(a)*r*.44,Z=z+Math.cos(a)*r*.44
      k.ell(X,y+.26*h,Z,.21*h,h*(.59+rnd()*.4),.195*h,
        [0x657935,0x536d3c,0x869449,0x495f38][j%4],32,.53+rnd()*.56,a)
      if(flower&&j%2===0){
        const top=y+h*(.71+rnd()*.3)
        k.wire(x,y,z,X,top,Z,.012,0x597439)
        k.ell(X,top,Z,.117,.086,.125,flower)
      }
    }
  }
  // Rechteckige Pfeiler und Mauerstücke, auch hangseitig bis in den Boden.
  function piece(r,t,w,y,l,h,b,c,tilt=0,mode=0){
    const [x,z]=r.place(t,w)
    k.box(x,y,z,l,h,b,c,mode,0,r.angle,tilt)
  }
  // Pflanztröge auf den befestigten Hofflächen. Die Oberkante steht
  // waagrecht, der Unterbau bindet auf beiden Seiten in das Gefälle ein.
  function beet(r,t,w,l,b,flower){
    const corners=ring(r,t-l/2,t+l/2,w,b/2)
    const levels=[0,2,4,6].map(i=>height(corners[i],corners[i+1]))
    const top=Math.max(...levels)+.154,low=Math.min(...levels)-.13
    piece(r,t,w,(top+low)/2,l,top-low,b,0x97866c,0,37)
    piece(r,t,w,top+.007,l+.046,.073,b+.044,0xb5ab94)
    piece(r,t,w,top+.037,l-.11,.035,b-.113,0x5b462f)
    ground.block(corners)
    const n=Math.ceil(l/.34)
    for(let i=0;i<n;i++){
      const [x,z]=r.place(t+((i+.5)/n-.5)*l,w+(rnd()-.5)*b*.31)
      const size=.28+rnd()*.34
      k.ell(x,top+.116,z,.5,size*.52,.379,i%2?0x49643d:0x556a32,32)
      if(i%3!==2)staude([x,z],size,i%3?flower:0xe3dca0,top+.046)
    }
  }
  function rail(r,l,end,w,top,colour,guard){
    const n=Math.ceil((end-l)/1.5),step=(end-l)/n
    const point=(t,h)=>{const [x,z]=r.place(t,w);return [x,r.grade(t)+h,z]}
    ground.block(ring(r,l,end,w,.044))
    for(let j=0;j<=n;j++){
      const t=l+j*step
      k.wire(...point(t,-.19),...point(t,top),.057,iron,'box')
      piece(r,t,w,r.grade(t)+.064,.136,.068,.118,0x838780)
      if(!j)continue
      k.wire(...point(t-step,top),...point(t,top),.069,colour)
      if(guard){
        for(const h of [.21,.65])k.wire(...point(t-step,h),...point(t,h),.031,iron)
        for(let i=1;i<7;i++){
          const s=t-i*step/7
          k.wire(...point(s,.21),...point(s,top),.019,iron)
        }
      }
    }
  }
  function ring(r,l,b,w,d){
    return [...r.place(l,w-d),...r.place(l,w+d),...r.place(b,w+d),...r.place(b,w-d)]
  }
  seitentuer(model,94.33,-227.59,-2.141,false)
  seitentuer(model,100.68,-228.14,Math.PI-.672,true)

  // Steiler Garten auf der Westseite, gestufte Mauer mit vorspringenden
  // Decksteinen und einem tiefer an der Wange montierten Handlauf.
  ground.block(ring(west,0,west.length,-.88,.17))
  for(let j=0;j<9;j++){
    const t=west.length*(j+.5)/9,top=west.grade(t)+.48+.134*Math.floor(j/2)
    piece(west,t,-.88,top-.68,.89,1.36,.305,stone[j%4],0,37)
    piece(west,t,-.88,top+.013,.869,.099,.373,0xc0b5a0)
    const [x,z]=west.place(t,-1.414)
    piece(west,t,-1.414,top-.41,.899,.63,.74,0x684e31)
    piece(west,t,-1.813,top-.383,.892,.686,.095,stone[(j+1)%4])
    if(!j||j===8)piece(west,j?t+.39:t-.39,-1.414,top-.383,.096,.686,.737,0xaa9b84)
    k.ell(x,top-.044,z,1.03,.39,.662,j%3?0x647738:0x465b37,32)
    if(j%3!==1)staude([x,z],.56+rnd()*.25,j%3?0xe4c069:0xb57589,top-.07)
  }
  for(const t of [.02,2.65,5.3,7.88]){
    const [x,z]=west.place(t,-.728),[u,v]=west.place(t,-.647),y=west.grade(t)
    k.wire(x,y+.32,z,u,y+.32,v,.065,iron)
    k.wire(u,y+.32,v,u,y+.912,v,.045,iron)
  }
  const [x,z]=west.place(.02,-.647),[u,v]=west.place(7.88,-.647)
  k.wire(x,west.grade(.02)+.912,z,u,west.grade(7.88)+.912,v,.068,0x895f40)
  beet(west,1.62,1.098,1.92,.724,0x997daf)
  beet(west,5.93,1.016,1.45,.63,0xc89481)

  // Niedriger Lattenzaun am zweiten Hauszugang, vor dem Gleis auslaufend.
  const east=run(109.95,-232.2,118.385,-242.305,-.46,-.871)
  ground.block(ring(east,.36,9.8,.968,.09))
  for(let j=0;j<=6;j++){
    const t=.36+j*1.57,y=east.grade(t)
    piece(east,t,.968,y+.45,.112,1.29,.123,0x725237)
    piece(east,t,.968,y+1.097,.139,.063,.15,0x938974)
    if(!j)continue
    for(const h of [.41,.851])piece(east,t-.785,1.015,east.grade(t-.785)+h,1.59,.097,.065,0x78583e,-.031)
    for(let i=0;i<9;i++){
      const a=t-(i+.54)*1.57/9,b=.886+rnd()*.047
      piece(east,a,.933,east.grade(a)+b*.5+.102,.092,b,.061,i%3?0x9e794f:0xb28b62)
    }
    staude(east.place(t-.35,1.38),.72+rnd()*.6,j%2?0xe0d9b5:null)
  }
  beet(east,1.64,-1.287,2.26,.952,0xb791ad)
  beet(east,4.112,-1.287,2.53,.952,0xae9ac4)
  beet(east,8.71,-1.15,2.81,.774,0xdeb369)

  // Zwischen Bahn und Steg. Die zweite Brüstung liegt am Wasser und
  // lässt die Einmündung an der südlichen Brückenseite vollständig frei.
  rail(slope,.26,slope.length-.18,-.63,.985,0x865d3a,true)
  const tilt=Math.atan2(slope.grade(slope.length)-slope.grade(0),slope.length)
  piece(slope,slope.length/2,-.63,slope.grade(slope.length/2)-.427,slope.length/Math.cos(tilt),1.012,.187,0xa49885,tilt,37)
  // Am Fuss des Bahnbords nur niedriger Bewuchs. Die steile Flanke
  // hinter dem Kiesstreifen steigt zum Schotterbett des Gleises an.
  for(let t=2.15;t<13;t+=.33+rnd()*.42){
    const [x,z]=slope.place(t,1.114+rnd()*.24)
    k.ell(x,height(x,z)+.042,z,.57+rnd()*.34,.232+rnd()*.22,.49,
      stone[Math.floor(rnd()*4)],4,-.31,rnd()*.44,rnd()*.43-.275)
    if(t>3.2&&t<6||t>7.55){
      const [u,v]=slope.place(t,1.72+rnd()*.34)
      k.ell(u,height(u,v)+.074,v,1.16,.5+rnd()*.516,1.005,
        t>7?0x6d8139:0x576b36,32,-.61,0,-.18)
      if(t>8)staude(slope.place(t,1.438),.449+rnd()*.437,t>9?0xd9a843:null)
    }
  }
  for(const r of river){
    const n=Math.ceil(r.length/1.11),step=r.length/n
    for(let j=0;j<n;j++){
      const t=(j+.5)*step
      piece(r,t,-.479,r.grade(t)-1.12,step+.018,2.05,.238,stone[j%4],0,37)
    }
    rail(r,.026,r.length-.026,-.572,1.021,0x9ca397,true)
  }
  for(const t of [1.38,2.32,6.7,7.18,8.3,8.62,11.49,14.47,15.1,15.72])
    staude(river[0].place(t,.974),.45+rnd()*.49,t>9?0xe5dfbd:null)
  for(const t of [1.2,2.25,2.86,3.59,5.42,6.19])staude(river[1].place(t,1.15),.42+rnd()*.31)

  // Lager am Steg und schmale Dehnfugen, an beiden Enden der Geländer.
  for(const t of [-.062,4.62]){
    const y=mill.grade(t)
    piece(mill,t,0,y-1.26,.32,2.2,1.42,0x888274)
    piece(mill,t,0,y-.153,.39,.118,1.49,0xb7aea1)
    piece(mill,t,0,y-.016,.078,.049,1.12,iron)
    for(const w of [-.454,.454])piece(mill,t,w,y+.008,.054,.02,.054,0xaaa99e)
  }
}
