// Huttwil, Personenunterführung Ost. u folgt dem Gleis nach Osten,
// d der Passage nach Süden. Bezugspunkt ist die Mitte am Nordportal.
// AV-Mauern und Belagskanten © Kanton Bern, Höhen ©swisstopo.
// Zwischen den beiden offenen Rampen gibt es keine Geländemessung
// auf dem Tunnelboden. Seine Gradiente und die Stufen sind modelliert.
const k=.0235,c=Math.sqrt(1-k*k),yaw=-Math.asin(k)
export const puPunkt=(u,d)=>[-183.09+c*u-k*d,-261.615+k*u+c*d]
const along=(x,z)=>(x+183.09)*c+(z+261.615)*k
const across=(x,z)=>(z+261.615)*c-(x+183.09)*k
const ring=(a,b,l,r)=>[...puPunkt(a,l),...puPunkt(a,r),...puPunkt(b,r),...puPunkt(b,l)]
const point=(u,d,y)=>{const [x,z]=puPunkt(u,d);return [x,y,z]}
const clip=t=>Math.max(0,Math.min(1,t))
const bottom=-6.43,rail=-2.395
const tunnel=d=>bottom-1.4*clip((18.4-d)/19.785)
const rampe=u=>bottom+3.6*clip((u-6)/36)
const oben=u=>.816-3.576*clip((u-4)/38)
const gedeckt=u=>-1.535+2.351*clip((u+57.57)/27.53)
const mittel=tunnel(7.67)
const flights=[
  {a:-14.24,b:-3.29,l:6.66,r:8.68,top:-1.60,end:mittel,n:34,rest:1.03},
  {a:-14.24,b:-2.24,l:18.51,r:23.03,top:-1.58,end:bottom,n:30,rest:1.32}
]
// Antritt, Zwischenpodest und Austritt haben je eine definierte Kote.
// Derselbe Längsschnitt steuert die Trittplatten und beide Handläufe.
function runs({a,b,top,end,n,rest}){
  const mid=(a+b)/2,y=(top+end)/2
  return [[a,mid-rest/2,top,y,n/2],[mid-rest/2,mid+rest/2,y,y,1],[mid+rest/2,b,y,end,n/2]]
}

export function puBett(edits,terrain){
  for(let x=-243;x<=-131;x++)for(let z=-262;z<=-229;z++){
    const u=along(x,z),d=across(x,z)
    // Der letzte Messpunkt vor der modellierten Perronkante gehört
    // noch zur Ebene des Perrons und nicht zum tieferen Schotter.
    if(x>=-221&&x<=-220&&z>=-245&&z<=-242){
      edits.set(x*8192+z,{a:x,b:z,weight:1,target:-1.584})
      continue
    }
    let target
    if(Math.abs(u)<3.55&&d<19.5)target=tunnel(d)-.46
    else if(u>=-15.55&&u<0&&d>5.36&&d<9.96)target=mittel-.45
    else if(u>=-15.55&&u<43.32&&d>17.24&&d<24.25)target=rampe(u)-.48
    else if(u>=-21.85&&u< -14&&d>17.55&&d<24.25)target=-1.91
    else if(u>=-31&&u< -20.2&&d>17.54&&d<21.89)target=-1.89
    else if(u>=-26.88&&u< -20.2&&d>=21.89&&d<24.19)
      target=.49-2.39*clip((u+25.885)/5.24)
    else if(u>=-58.45&&u< -30&&d>20.56&&d<24.46)target=gedeckt(u)-.14*clip((u+57.57)/1.6)
    else if(u>=-35.9&&u< -30&&d>17.22&&d<20.56)target=-1.63
    else if(u>=-27&&u<43.3&&d>=24.19&&d<25.47)target=oben(u)-.12
    else if(u>=-15.6&&u<6&&d>1.3&&d<=17.25)target=rail-.035
    if(target!==undefined){
      const key=x*8192+z,prev=edits.get(key),h=terrain(x,z)
      edits.set(key,{a:x,b:z,weight:1,target:Math.min(target,prev?h+(prev.target-h)*prev.weight:h)})
    }
  }
}

// Das Schotterbett trägt die drei Gleise auch über dem Geländeschnitt.
export function puGleis(height,x,z){
  if(x< -204||x> -128||z< -263||z> -241)return height(x,z)
  const u=along(x,z),d=across(x,z)
  if(d<1.74||d>17.27||u< -20||u>53)return height(x,z)
  const w=clip((u+20)/3)*clip((53-u)/7)
  return rail*w+height(x,z)*(1-w)
}

export function puBoden(add,base){
  const flat=(a,b,l,r,y,kind='concrete')=>add(ring(a,b,l,r),kind,()=>y)
  // Am Abzweig kippt das kleine Podest quer zum Tunnelgefälle aus.
  add(ring(-2.24,2.24,-1.385,18.4),'tunnel',(x,z)=>tunnel(across(x,z)))
  add(ring(-3.29,-2.24,6.66,8.68),'concrete',(x,z)=>tunnel(across(x,z)))
  flat(-2.24,6,18.4,23.03,bottom)
  add(ring(6,42,18.51,23.03),'concrete',(x,z)=>rampe(along(x,z)))
  for(const f of flights){
    for(const [a,b,y,t,n] of runs(f))for(let j=0;j<n;j++){
      const step=(b-a)/n
      flat(a+step*j,a+step*(j+1),f.l,f.r,y+(t-y)*(j+.5)/n,'betontritt')
    }
  }
  // Von der bestehenden Treppe zum Hausperron. Den schräg vermessenen
  // letzten Auftritt wenige Millimeter untergreifen.
  flat(-20.67,-14.24,17.52,23.03,-1.58,'perron')
  flat(-36.52,-20.67,17.52,20.86,-1.58,'perron')
  flat(-17.18,-14.24,5.62,9.56,-1.60,'perron')
  flat(-30.04,-25.879,20.91,23.19,.816,'perron')
  add(ring(-57.57,-30.04,20.91,23.68),'perron',(x,z)=>gedeckt(along(x,z)))
  for(let i=0;i<14;i++){
    const a=-57.57+i*27.53/14,b=-57.57+(i+1)*27.53/14
    add(ring(a,b,23.68,25.78),'perron',(x,z)=>{
      const w=clip((across(x,z)-23.68)/2.1)
      return gedeckt(along(x,z))*(1-w)+w*base(x,z)
    })
  }
  // Schultheissenstrasse und die gegenläufige Rampe laufen am Ostende
  // der langen Stützmauer auf denselben Platz aus.
  for(const [a,b] of [[-30.04,4],[4,42]])
    add(ring(a,b,23.19,25.33),'perron',(x,z)=>oben(along(x,z)))
  for(let i=-30;i<42;i+=2){
    const a=i===-30?-30.04:i
    add(ring(a,i+2,25.33,27.1),'perron',(x,z)=>{
      const w=clip((across(x,z)-25.33)/1.77)
      return oben(along(x,z))*(1-w)+w*base(x,z)
    })
  }
  for(const [l,r,y] of [[18.51,23.17,-2.83],[23.17,25.33,-2.76]]){
    add(ring(42,45.6,l,r),'perron',(x,z)=>y+clip((along(x,z)-42)/3.6)*(base(x,z)-y))
  }
}

const stone=0xb1aba1,cap=0xd1cbbd,metal=0x52656a,chrome=0xb8c0b9,dark=0x414a4b
const cream=0xe2dfca,ballast=0x716c62
const half=Math.PI/2

// Stützmauer mit lotrechten Stirnseiten und geneigter Krone. Ein
// gedrehter Quader würde am unteren Rampenende in den Weg kippen.
function mauerzug({THREE:T,root,material}){
  const waende=[],deckel=[]
  function layer(out,a,b,l,r,bottom,top){
    const row=u=>[point(u,l,bottom(u)),point(u,l,top(u)),point(u,r,top(u)),point(u,r,bottom(u))]
    const p=row(a),q=row(b)
    const quad=(s,t,u,v)=>out.push(...s,...t,...v,...t,...u,...v)
    for(let i=0;i<4;i++){
      const j=(i+1)%4
      quad(p[i],q[i],q[j],p[j])
    }
    quad(...p.reverse());quad(...q)
  }
  function wall(a,b,l,r,low,high){
    const seam=u=>high(u)-.102
    layer(waende,a,b,l,r,low,seam)
    layer(deckel,a,b,l-.028,r+.028,seam,high)
  }
  function finish(){
    for(const [data,colour] of [[waende,stone],[deckel,cap]]){
      const g=new T.BufferGeometry()
      g.setAttribute('position',new T.Float32BufferAttribute(data,3))
      g.computeVertexNormals()
      const m=new T.Mesh(g,material(colour,50))
      m.name='PU Ost · Rampenwange'
      m.layers.enable(2)
      root.add(m)
    }
  }
  return {wall,finish}
}

export function puOst(model){
  const {kit,ground}=model
  const box=(u,d,y,w,h,t,colour,m=0,rx=0,rz=0)=>kit.box(...point(u,d,y),w,h,t,colour,m,rx,yaw,rz)
  const wire=(p,q,s,tone=metal,form='tube')=>kit.wire(...point(...p),...point(...q),s,tone,form)
  const bar=(a,b,l,r,low,high,colour=stone,m=50)=>
    box((a+b)/2,(l+r)/2,(low+high)/2,b-a,high-low,r-l,colour,m)
  const block=(a,b,l,r)=>ground.block(ring(a,b,l,r))
  const wand=mauerzug(model)
  // Geländer über den Wangen. Auf der Brücke bleibt die untere Ebene
  // für die Spielfigur frei. Der Handlauf folgt separat den Trittlinien.
  function zaun(a,b,d,h){
    const n=Math.ceil((b-a)/1.58)
    for(const v of [.12,.58,1.07])
      wire([a,d,h(a)+v],[b,d,h(b)+v],v>1?.063:.039,v>1?chrome:metal)
    for(let j=0;j<=n*6;j++){
      const u=a+j*(b-a)/(n*6),y=h(u)
      if(j%6)box(u,d,y+.595,.022,.956,.022,metal)
      else{
        box(u,d,y+.53,.052,1.08,.056,metal)
        box(u,d,y+.021,.137,.042,.126,dark)
      }
    }
  }
  function lauf(a,b,d,side,g){
    const s=d+side*.115,h=g(a)+.933,v=g(b)+.933
    wire([a,s,h],[b,s,v],.059,chrome)
    const n=Math.ceil((b-a)/1.5)
    for(let i=0;i<n;i++){
      const u=a+(i+.5)*(b-a)/n,y=g(u)+.933
      // Wo der Handlauf oberhalb der Wange auf das Podest ausläuft,
      // steht die Konsole auf dem Tritt statt frei neben der Brüstung.
      const krone=d===18.51?bahn(u):d===23.03?stadt(u):-1.396
      if(y-.10>krone){
        box(u,s,y-.535,.041,1.085,.041,metal)
        box(u,s,y-.869,.115,.16,.098,metal)
      }else{
        wire([u,d,y-.13],[u,s,y-.13],.035)
        wire([u,s,y-.13],[u,s,y],.035)
      }
    }
  }
  // Dreigleisige Brücke mit ausgespartem Treppenauge in der Mitte.
  // Die untere Platte umfasst zugleich den Anschlag für die Schalung.
  for(const [a,b,l,r] of [[-16.8,6.4,.08,6.53],[-3.29,6.4,6.53,8.82],
      [-16.8,6.4,8.82,18.36],[6.4,45.4,15.7,18.36],[-37.1,-16.8,16.4,17.6]]){
    bar(a,b,l,r,-3.55,-2.67,0xc0bcb1)
    bar(a,b,l,r,-2.67,rail,ballast,41)
  }
  for(const [a,b,l,r] of [[-2.78,-2.24,-1.385,6.66],[-2.78,-2.24,8.68,18.51],
      [2.24,2.78,-1.385,18.51]]){
    bar(a,b,l,r,-8.38,l<0?rail-.12:-3.53)
    if(l<0)bar(a-.032,b+.032,l,.025,rail-.12,rail,cap)
    block(a,b,l,r)
  }
  for(const side of [-1,1]){
    const u=side*2.48
    for(const h of [.13,.58,1.07])
      wire([u,-1.385,rail+h],[u,.26,rail+h],h>1?.062:.039,h>1?chrome:metal)
    for(let i=1;i<=12;i++)
      box(u,-1.385+i*.134,rail+.578,i%6?.022:.051,i%6?.94:1.07,.04,metal)
  }
  bar(-4.36,4.36,-.12,.29,-3.59,rail,stone)
  bar(-4.4,4.4,-.17,.32,rail-.012,rail+.105,cap)
  zaun(-4.2,4.2,.08,()=>rail+.105)
  // Auf dem Mittelperron liegt der Treppenzugang 1,1 m westlich
  // der eigentlichen Tunnelwand. Kurze Rücksprünge rahmen das Podest.
  for(const [l,r] of [[6.46,6.66],[8.68,8.88]]){
    bar(-14.3,-2.24,l,r,-7.88,-1.505)
    bar(-14.33,-3.29,l-.025,r+.025,-1.505,-1.396,cap)
    block(-14.3,-2.24,l,r)
    zaun(-14.22,-3.28,(l+r)/2,()=>-1.396)
  }
  bar(-3.29,-3.03,6.45,8.89,-3.55,-1.505)
  bar(-3.33,-2.99,6.43,8.91,-1.505,-1.396,cap)
  for(const h of [.127,.58,1.07])wire([-3.15,6.53,-1.396+h],[-3.15,8.8,-1.396+h],.051,metal)
  for(let j=0;j<=12;j++)box(-3.15,6.53+.188*j,-.84,.037,1.055,.029,metal)
  // Der südliche Einschnitt hat zwei gegenläufige Neigungen.
  const bahn=u=>-1.414-.81*clip((u+14.24)/3.25)
  for(const [a,b] of [[-14.24,-10.99],[-10.99,-2.24],[2.24,6],[6,42],[42,49.93]]){
    wand.wall(a,b,18.285,18.51,u=>rampe(u)-.67,bahn)
    block(a,b,18.285,18.51)
    zaun(a,b,18.394,bahn)
  }
  const stadt=u=>oben(u)+.156
  for(const [a,b] of [[-25.88,4],[4,6],[6,42]]){
    wand.wall(a,b,23.03,23.26,u=>rampe(u)-.74,stadt)
    block(a,b,23.03,23.26)
    zaun(a,b,23.148,stadt)
  }
  wand.wall(-57.57,-30.04,20.735,20.955,()=>-2.57,u=>gedeckt(u)+.126)
  block(-57.57,-30.04,20.735,20.955)
  zaun(-57.57,-30.04,20.835,u=>gedeckt(u)+.126)
  wand.wall(-30.04,-20.36,20.735,20.955,()=>-2.57,()=>.942)
  block(-30.04,-20.36,20.735,20.955)
  zaun(-30.04,-20.36,20.835,()=>.942)
  wand.finish()
  // Sockel, Perronkanten und fortgesetzter taktiler Streifen.
  bar(-36.52,-14.24,17.448,17.74,-2.59,-1.565,0xc7c4b4)
  bar(-36.52,-14.24,17.735,18.552,-2.54,-1.623,0x928e81)
  bar(-36.52,-14.5,18.14,18.419,-1.584,-1.57,0xd5cfb9,4)
  for(const d of [18.19,18.28,18.37])
    bar(-36.49,-14.5,d-.016,d+.016,-1.572,-1.559,0xfaf4dc,4)
  for(let i=0;i<11;i++)bar(-36.4+2*i,-36.38+2*i,17.448,17.74,-1.569,-1.562,0x6e7169)
  for(const d of [5.63,9.54])bar(-17.18,-14.24,d-.08,d+.08,-2.55,-1.584,0xc7c4b4)
  for(const f of flights){
    for(const [a,b,y,t,n] of runs(f)){
      const grade=u=>y+(t-y)*(u-a)/(b-a)
      lauf(a,b,f.l,1,grade)
      lauf(a,b,f.r,-1,grade)
      if(n===1)continue
      const step=(b-a)/n
      for(let j=0;j<n;j++){
        const h=y+(t-y)*(j+.5)/n,x=a+(j+1)*step
        // Helle Vorderkante und eingelassene dunkle Gleitschiene.
        const mark=j===0||j===n-1
        bar(x-(mark?.085:.047),x-.006,f.l+.05,f.r-.05,h-.006,h+.005,mark?cream:0x868780,4)
      }
    }
    for(const d of [f.l+.115,f.r-.115])for(const [u,y,s] of [[f.a,f.top,-1],[f.b,f.end,1]]){
      wire([u,d,y+.933],[u+s*.28,d,y+.933],.059,chrome)
      wire([u+s*.28,d,y+.933],[u+s*.28,d,y+.678],.056,chrome)
    }
  }
  lauf(2.26,6,18.51,1,rampe)
  lauf(-2.24,6,23.03,-1,rampe)
  for(const [d,s] of [[18.51,1],[23.03,-1]])lauf(6,42,d,s,rampe)

  // Tragwerk unter den drei bestehenden swissBUILDINGS3D-Dachflächen.
  // Die Stiele stehen auf den Mauerkronen, die Querriegel unterhalb
  // der aus der Dachfläche abgeleiteten Holzuntersicht.
  function dach(a,b,l,r,y,xs,basis){
    const deck=y-.14-.08*Math.min(1,(b-a)*(r-l)/90)
    const centre=(l+r)/2
    for(const d of [l,r]){
      box((a+b)/2,d,y-.138,b-a+.09,.297,.078,metal)
      box((a+b)/2,d,y+.009,b-a+.102,.042,.107,dark)
    }
    for(const u of [a,b])box(u,centre,y-.13,.072,.31,r-l+.08,metal)
    for(const u of xs){
      box(u,centre,deck-.096,.143,.214,r-l-.04,metal)
      box(u,centre,deck-.19,.212,.036,r-l-.03,dark)
      for(const [d,h] of basis(u)){
        const t=deck-.17
        box(u,d,h+.033,.254,.065,.234,dark)
        box(u,d,(t+h)/2,.082,t-h,.116,0x64767d)
        for(const j of [-1,1])box(u+.055*j,d,(t+h)/2,.028,t-h,.169,dark)
        const end=d+(d<centre?.42:-.42)
        wire([u,d,t-.44],[u,end,t],.064,metal,'box')
        if(h!==rail)ground.post(...puPunkt(u,d),.086)
      }
    }
    for(let j=1;j<xs.length;j++){
      const w=xs[j]-xs[j-1],u=xs[j]-.5*w
      for(const d of r-l>4?[centre-1.02,centre+1.02]:[centre]){
        box(u,d,deck-.061,w*.68,.117,.206,dark)
        box(u,d,deck-.121,w*.66,.023,.148,0xfff9e3,12)
      }
    }
  }
  dach(-57.57,-30.01,20.605,23.74,3.07,[-57.2,-50.54,-43.9,-37.26,-30.57],
    u=>[[20.846,gedeckt(u)+.105],[23.481,gedeckt(u)]])
  dach(-14.29,2.54,6.18,8.88,1.77,[-13.94,-8.62,-3.34,2.1],
    u=>[6.56,8.78].map(d=>[d,u<0?-1.425:rail]))
  dach(-14.38,5.02,18.06,23.24,3.07,[-14.01,-8.22,-2.54,2.56,4.75],
    u=>[[18.389,bahn(u)-.02],[23.149,stadt(u)-.02]])
  // Am Antritt die Trittgrenze quer zur Laufrichtung markieren.
  for(const f of flights){
    const u=f.a-.46,d=(f.l+f.r)/2
    for(let i=0;i<6;i++)box(u+i*.057,d,f.top+.005,.031,.014,f.r-f.l-.4,cream,4)
  }
  hallendach(model,box,wire)
  passage({kit,box,bar,wire})
}

// Auf der anderen Gleisseite endet das Mauerwerk des Gebäudes
// 502117183 rund 18 m vor dem Dachrand. Binder und Aussteifung unter
// dem vorhandenen Hallendach, mit Freiraum für die Fahrleitung.
function hallendach({ground,height},box,wire){
  const stahl=0x47585a
  for(const u of [-33.14,-27.66,-22.1,-16.5]){
    const v=(u+35.38)*.009
    box(u,-10.49+v,5.083,.204,.325,22.7,stahl)
    for(const d of [-20.85+v,-14.92+v,-6.11+v,-.137+v]){
      const h=height(...puPunkt(u,d))
      box(u,d,h+.267,.547,.612,.526,stone,50)
      box(u,d,h+.585,.432,.076,.409,metal)
      box(u,d,(h+5.51)/2,.13,4.46-h,.249,metal)
      for(const side of [-1,1]){
        box(u+side*.108,d,(h+5.51)/2,.058,4.46-h,.303,stahl)
        if((d< -1||side>0)&&(d> -20||side<0))
          wire([u,d,3.53],[u,d-side*1.383,4.99],.146,stahl,'box')
      }
      ground.post(...puPunkt(u,d),.241)
    }
    for(const d of [-15.07+v,-5.961+v])
      wire([u,d,6.335],[u,-10.42+v,7.736],.208,metal,'box')
    box(u,-10.42+v,6.372,.193,2.641,.213,stahl)
    for(const d of [-14.86+v,-5.99+v])box(u,d,5.785,.201,1.258,.19,stahl)
  }
  for(const d of [-21.98,-15.023,-5.824,1.24])
    wire([-35.32,d-.09,5.18],[-15.77,d+.09,5.18],.202,metal,'box')
}

// Wegweiser in der Blickrichtung an jeder Verzweigung. Die Tafeln haben
// einen Metallkasten, beidseitige Einsätze und eine Aufhängung.
function passage({kit,box,bar,wire}){
  const navy='#18395b',ivory='#fffdf0'
  function schild(u,d,y,w,h,dir,text,arrow,back=false){
    const a=yaw+dir,fx=Math.sin(dir),fz=Math.cos(dir)
    if(!back)kit.box(...point(u,d,y),w+.04,h+.047,.111,dark,0,0,a)
    const face=kit.stamp('PU Ost/'+text+'/'+arrow,w/h,(ctx,W,H)=>{
      ctx.fillStyle=navy
      ctx.fillRect(0,0,W,H)
      ctx.fillStyle=ivory
      ctx.strokeStyle=ivory
      ctx.lineWidth=H*.075
      ctx.lineJoin='miter'
      const right=arrow==='right'
      const shift=arrow?(right?-.43:.43)*H:0
      ctx.font='bold '+Math.floor(H*.61)+'px Arial, sans-serif'
      ctx.textBaseline='middle'
      ctx.textAlign='center'
      ctx.fillText(text,W/2+shift,H*.535,W-(arrow?1.36:.43)*H)
      if(!arrow)return
      ctx.translate(right?W-.54*H:.54*H,H*.5)
      ctx.rotate(({left:-half,right:half,up:0,down:Math.PI})[arrow])
      ctx.beginPath()
      ctx.moveTo(0,H*.32);ctx.lineTo(0,-H*.29)
      ctx.moveTo(-H*.257,-H*.032);ctx.lineTo(0,-H*.292);ctx.lineTo(H*.257,-H*.032)
      ctx.stroke()
    },98)
    kit.poster(face,...point(u+.058*fx,d+.058*fz,y),w,h,a)
  }
  // Über den Stufen nicht tiefer als 2,4 m über dem Antritt hängen.
  for(const [d,y,w,label,top] of [[7.67,1.108,1.795,'2   3',1.585],[20.72,1.477,2.62,'1   Bahnhof',2.85]]){
    const u=-13.778
    for(const s of [-.36,.36])box(u,d+s*w,(y+top)/2,.054,top-y,.058,metal)
    schild(u,d,y,w,.423,-half,'Ribimatte','down')
    schild(u,d,y,w,.423,half,label,'up',true)
  }
  schild(0,-.195,-3.058,3.52,.487,Math.PI,'Bahnhof   ·   Städtli','up')
  schild(0,18.575,-3.105,3.46,.511,0,'2   3    Ribimatte','up')
  bar(-2.44,2.44,18.18,18.516,-3.651,rail,stone)
  bar(-2.44,2.44,18.164,18.55,rail-.025,rail+.132,cap)
  zaunBruecke()
  function zaunBruecke(){
    for(let i=0;i<=24;i++){
      const u=-2.35+4.7*i/24
      box(u,18.354,rail+.646,i%6?.023:.056,1.044,.056,metal)
    }
    for(const v of [.258,.735,1.19])box(0,18.354,rail+v,4.8,.045,.053,metal)
  }
  // Richtungswechsel am Mittelperron und am Südausgang.
  schild(-2.782,7.67,-3.985,1.635,.411,half,'2   3','up')
  for(const d of [7.09,8.25])box(-2.782,d,-3.712,.052,.402,.05,metal)
  schild(.99,22.966,-4.655,1.912,.412,Math.PI,'Rampe','left')
  schild(-.99,22.966,-4.655,1.912,.412,Math.PI,'1   Städtli','right')
  schild(2.169,7.68,-5.136,2.91,.446,-half,'Ribimatte','left')
  // Doppeltes Lichtband mit Unterzügen an den Elementstössen.
  for(let i=0;i<6;i++){
    const d=1.57+i*3.066
    box(0,d-1.46,-3.58,4.48,.08,.143,0x777972)
    for(const u of [-1.416,1.416]){
      box(u,d,-3.626,.244,.153,2.434,metal)
      box(u,d,-3.713,.171,.029,2.325,0xfffce7,12)
      for(const a of [-1.06,1.06])box(u,d+a,-3.709,.195,.055,.033,metal)
    }
  }
  // Durchlaufende Sockel und Handläufe mit Konsolen. Die westliche
  // Wand bleibt über die volle Breite der Mittelperrontreppe offen.
  for(const [s,l,r] of [[1,-1.385,18.435],[-1,-1.385,6.66],[-1,8.68,18.435]]){
    const d=(l+r)/2,t=Math.atan(1.4/19.785),len=(r-l)/Math.cos(t)
    box(2.212*s,d,tunnel(d)+.116,.064,.27,len,0x777b76,50,-t)
    box(2.155*s,d,tunnel(d)-.016,.167,.053,len,cap,4,-t)
    box(2.044*s,d,tunnel(d)-.008,.048,.028,len,dark,4,-t)
    const X=2.115*s
    wire([X,l,tunnel(l)+.958],[X,r,tunnel(r)+.958],.055,chrome)
    for(let j=0,n=Math.ceil((r-l)/1.5);j<n;j++){
      const v=l+(r-l)*(j+.5)/n,y=tunnel(v)+.958
      wire([X,v,y-.132],[X,v,y],.031)
      wire([X,v,y-.132],[s*2.242,v,y-.132],.04)
      kit.cyl(...point(s*2.231,v,y-.132),.124,.024,.124,metal,0,0,yaw,half)
    }
  }
  // Seitliche Beleuchtung auf Augenhöhe und ein kontrastierendes
  // Band an den Wandfeldern. Die Unterseite läuft parallel zum Boden.
  for(const side of [-1,1]){
    for(const [l,r] of side<0?[[.22,6.6],[8.74,18.29]]:[[.22,18.29]]){
      const d=(l+r)/2,rx=-Math.atan(1.4/19.785)
      box(side*2.231,d,tunnel(d)+.508,.027,.145,(r-l)/Math.cos(rx),0x356473,50,rx)
      box(side*2.223,d,tunnel(d)+.411,.029,.039,(r-l)/Math.cos(rx),0xc4d5bf,50,rx)
    }
    for(const d of [1.607,5.03,10.11,13.632,17.29]){
      box(side*2.208,d,-4.385,.068,.325,.522,dark)
      box(side*2.167,d,-4.385,.028,.216,.452,0xfff9dc,12)
    }
  }
  // Felder und Entwässerungsroste in der langen äusseren Rampe.
  for(const [l,r,grade] of [[-2.24,6,rampe],[6,42,rampe],[4,41.91,oben]]){
    const a=(l+r)/2,rz=Math.atan2(grade(r)-grade(l),r-l)
    for(const d of grade===oben?[23.35]:l<0?[22.915]:[18.625,22.915]){
      box(a,d,grade(a)-.019,(r-l)/Math.cos(rz),.053,.169,cap,4,0,rz)
      box(a,d,grade(a)+.006,(r-l)/Math.cos(rz),.012,.063,dark,4,0,rz)
    }
  }
  for(const u of [3.4,8.8,16.2,23.6,31,38.4]){
    const rz=u<6?0:Math.atan(.1)
    box(u,20.755,rampe(u)-.019,.159,.055,4.26,metal,4,0,rz)
    for(let j=0;j<46;j++)box(u,18.686+j*.092,rampe(u)+.008,.111,.012,.037,dark,4,0,rz)
  }
  for(let j=0;j<16;j++){
    const u=-19.32+3.774*j,y=oben(u)+.031,b=rampe(u)-.123
    box(u,23.027,(y+b)/2,.021,y-b,.016,0x7c786e,4)
    if(j%2===0&&u>0&&u<35){
      box(u,22.994,b+1.88,.349,.226,.1,metal)
      box(u,22.934,b+1.88,.259,.119,.029,0xfff6d4,12)
    }
  }
  panorama(kit,box)
}

// Eigenes Wandbild, stilisierte Hügel und Kirchturm in vier Druckfarben.
// Keine Vorlage für die tatsächliche künstlerische Ausstattung vor Ort.
function panorama(kit,box){
  const uv=kit.stamp('PU Ost / Emmental',5.8,(ctx,w,h)=>{
    ctx.scale(w/600,h/106)
    ctx.fillStyle='#efe7cc'
    ctx.fillRect(0,0,600,106)
    ctx.fillStyle='#c94e34';ctx.beginPath();ctx.arc(492,31,20,0,Math.PI*2);ctx.fill()
    const fill=(col,line)=>{
      ctx.fillStyle=col;ctx.beginPath();ctx.moveTo(0,106)
      for(const [x,y] of line)ctx.lineTo(x,y)
      ctx.lineTo(600,106);ctx.fill()
    }
    fill('#90b5ad',[[0,31],[60,41],[134,29],[204,60],[270,43],[334,61],[415,25],[480,54],[570,25],[600,34]])
    fill('#5e8572',[[0,49],[65,57],[159,38],[219,71],[266,62],[332,72],[388,49],[485,72],[550,56],[600,54]])
    ctx.fillStyle='#213e48'
    for(let i=0;i<14;i++){
      const x=33+i*38+(i%3)*6,y=70-15*Math.sin(.64*i)
      for(let j=0;j<3;j++){
        const a=x+j*8,b=y+j*4%7
        ctx.beginPath();ctx.moveTo(a-7,b+19);ctx.lineTo(a,b);ctx.lineTo(a+7,b+19);ctx.fill()
      }
    }
    fill('#213e48',[[0,56],[131,77],[208,68],[339,87],[454,67],[568,80],[600,70]])
    ctx.fillStyle='#efe7cc'
    ctx.fillRect(330,64,26,18);ctx.fillRect(357,42,10,40)
    ctx.fillStyle='#b0442e'
    ctx.beginPath();ctx.moveTo(324,65);ctx.lineTo(338,54);ctx.lineTo(352,54);ctx.lineTo(363,65);ctx.fill()
    ctx.beginPath();ctx.moveTo(354,44);ctx.lineTo(362,16);ctx.lineTo(370,44);ctx.fill()
    ctx.fillStyle='#173952'
    ctx.font='bold 39px Arial, sans-serif'
    ctx.fillText('HUTTWIL',14,40)
  },112)
  for(const [s,d,y] of [[1,13.789,-4.956],[-1,3.356,-5.568]]){
    box(2.198*s,d,y,.083,1.028,5.536,metal)
    kit.poster(uv,...point(2.15*s,d,y),5.44,.94,yaw-half*s)
  }
}
