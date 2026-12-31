// Die Lage des Wegs stammt aus der Vermessung. Art, Grösse und Abstand
// der Pflanzen sind eine Interpretation der angrenzenden Bodenbedeckung.
// Die kleinen Körper entstehen erst beim Betreten der 32-m-Gartenkachel.
const gruen=new Set(['forest','field','grove','garden'])
const halme=[0x687b31,0x90a23d,0x728733,0xb2ab50,0x809643]
const farn=[0x33552b,0x547532,0x476b36,0x759538,0x87a23e]
const kies=[0x71614d,0x8e7d66,0xb2a688,0x928c7c,0x615547,0xd1be98]

function seed(x,z){
  let state=Math.imul(Math.round(x*100),73856093)^Math.imul(Math.round(z*100),19349663)
  return ()=>((state=(Math.imul(state,1664525)+1013904223)>>>0)/4294967296)
}

// Flache Findlinge mit fünf verschieden geneigten Flanken. Der Fuss
// reicht bei schrägem Gelände an jeder Ecke bis unter den Boden.
function stone(face,height,x,z,r,h,c,rand){
  const y=height(x,z),peak=[x+.15*r,y+h,z-.17*r],a=rand()*6.28
  const lid=[],foot=[]
  for(let i=0;i<5;i++){
    const t=a+i*1.257,R=r*(.8+.32*rand())
    const X=x+Math.cos(t)*R,Z=z+Math.sin(t)*R*.76
    lid.push([X,y+h*(.38+.42*rand()),Z])
    foot.push([X,Math.min(y-.012,height(X,Z)-.017),Z])
  }
  for(let i=0;i<5;i++){
    const j=(i+1)%5
    face(lid[i],peak,lid[j],c,41)
    face(lid[i],lid[j],foot[i],c,41)
    face(foot[i],lid[j],foot[j],c,41)
  }
}

// Schmale Grasschwerter und breitere, geknickte Blätter mit Mittelrippe.
// Pro Blatt ein geschlossener Körper, unten leicht in den Boden versenkt.
function rosette(face,x,y,z,h,leaf,rand){
  const colours=leaf?farn:halme,amount=leaf?8:6
  const root=[x,y-.022,z],rot=rand()*6.28
  for(let i=0;i<amount;i++){
    const a=i*2.4+rot,l=h*(.53+.56*rand()),c=Math.cos(a),s=Math.sin(a)
    const colour=colours[Math.floor(rand()*colours.length)]
    const width=(leaf?.14:.043)*l,reach=l*(leaf?.77:.38)
    const X=x+c*reach*.57,Z=z+s*reach*.57
    const p=[X+s*width,y+l*.63,Z-c*width],q=[X-s*width,y+l*.63,Z+c*width]
    const edge=[X,y+l*(leaf?.78:.66),Z],tip=[x+c*reach,y+l*(leaf?.49+.27*rand():1),z+s*reach]
    face(root,p,edge,colour);face(root,edge,q,colour)
    face(edge,p,tip,colour);face(q,edge,tip,colour)
    face(root,q,p,colour);face(q,tip,p,colour)
  }
}

function bloom(face,x,y,z,h,colour){
  const top=[x,y+h,z],core=[x,y+h+.017,z],edge=[]
  for(let i=0;i<6;i++){
    const r=i%2?.021:.047,t=i*Math.PI/3
    edge.push([x+r*Math.cos(t),y+h+.009,z+r*Math.sin(t)])
  }
  const a=[x-.007,y-.016,z-.004],b=[x+.007,y-.016,z-.004],c=[x,y-.016,z+.007]
  face(a,b,top,0x4b742b);face(b,c,top,0x4b742b);face(c,a,top,0x4b742b)
  for(let i=0;i<6;i++){
    const j=(i+1)%6
    face(edge[i],core,edge[j],colour)
    face(edge[i],edge[j],top,0xc5982b)
  }
}

// Fichtenjungwuchs in kleinen Gruppen zwischen den grossen Kronen.
// Der Stamm reicht durch alle drei Astkränze.
function jungwuchs(face,x,y,z,h,rand){
  const angle=rand()*6.28
  for(let k=0;k<4;k++){
    const trunk=k===0,n=trunk?5:7,r=h*(trunk?.031:.342-k*.054)
    const top=[x,y+h*(trunk?.88:.52+.16*k),z]
    const bottom=[x,trunk?y-.09:y+h*(k*.21-.065),z],ring=[]
    for(let j=0;j<n;j++){
      const a=angle+j*6.283/n+k*.51,R=r*(.77+.38*rand())
      ring.push([x+R*Math.cos(a),bottom[1]+(trunk?0:h*.096*rand()),z+R*Math.sin(a)])
    }
    const col=[0x69482b,0x2c5038,0x3f6841,0x5c7f3b][k]
    for(let j=0;j<n;j++){
      const a=ring[j],b=ring[(j+1)%n]
      face(a,top,b,col)
      face(b,bottom,a,trunk?col:0x274a30)
    }
  }
}

export function wegsaum({ways,ground,height,footEdge},size,key){
  const cells=new Map()
  for(const {pieces} of ways.trails?.values()??[])for(const p of pieces){
    if(p.kind==='fest'||p.x>74&&p.x<124&&p.z> -246&&p.z< -214)continue
    const id=key(Math.floor(p.x/size),Math.floor(p.z/size))
    if(!cells.has(id))cells.set(id,[])
    cells.get(id).push(p)
  }
  return function plant(face,i,j){
    for(const {x,z,dx,dz,len,kind,dist} of cells.get(key(i,j))??[]){
      const rand=seed(x,z),wood=kind==='wald'
      const at=(s,t)=>[x+s*dx+t*dz,z+s*dz-t*dx]
      if(wood&&rand()<len*.077){
        const sign=rand()<.5?1:-1,d=2.2+rand()*3.85
        for(let j=0;j<4;j++){
          const [u,v]=at(rand()*len+1.44*(rand()-.5),sign*(d+2.11*(rand()-.5)))
          const h=.48+rand()**2*1.19,r=h*.36
          if(ways.cover(u,v)!=='forest'||ground.occupied(u,v,r)||footEdge(u,v,r))continue
          jungwuchs(face,u,height(u,v),v,h,rand)
        }
      }
      // Kiesnester am Rand statt einzelner Steine in der Gehlinie.
      if(rand()<len*(wood?.35:.17)){
        const sign=rand()<.5?1:-1,s=rand()*len
        for(let k=0;k<2+rand()*4;k++){
          const [u,v]=at(s+.43*rand(),sign*(.34+.20*rand()))
          const r=.015+.043*rand()
          if(ways.cover(u,v)==='path')stone(face,height,u,v,r,.35*r,kies[Math.floor(rand()*kies.length)],rand)
        }
      }
      for(const sign of [-1,1]){
        // Breite Lücken zwischen den Horsten, auch auf langen Geraden.
        const wide=.5+.5*Math.sin(dist*.58+sign*1.8+x*.32)
        for(let t=.6*rand();t<len;t+=.28+rand()*.49){
          if(rand()<.12+.36*wide)continue
          const [u,v]=at(t,sign*((wood?.76:.67)+rand()**2*(wood?2.4:1.43)))
          const type=ways.cover(u,v)
          if(!gruen.has(type)||ground.occupied(u,v,.25))continue
          const woodland=type==='forest'||type==='grove',y=height(u,v)
          if(woodland&&rand()<.18){
            const r=.081+.30*rand()
            if(footEdge(u,v,r*1.16))continue
            stone(face,height,u,v,r,r*(.43+.52*rand()),rand()<.4?0x656944:kies[Math.floor(rand()*4)],rand)
          }else{
            const leaf=woodland&&rand()<.71
            const h=(leaf?.21:.089)+(leaf?.36:.21)*rand()
            if(footEdge(u,v,h*(leaf?.86:.42)))continue
            rosette(face,u,y,v,h,leaf,rand)
            if(!woodland&&wide>.55&&rand()<.42){
              const tone=rand()<.47?0xffedbf:rand()<.75?0xface34:0x978ad5
              for(let k=0;k<3;k++){
                const X=u+.145*(rand()-.5),Z=v+.145*(rand()-.5)
                bloom(face,X,height(X,Z),Z,h+.038+.114*rand(),tone)
              }
            }
          }
        }
      }
    }
  }
}
