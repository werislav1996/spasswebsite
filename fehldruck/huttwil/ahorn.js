// Ahornweg. Unter- und Oberkante sowie Breiten der vier Freitreppen
// aus der AV Bern (129535, 129478, 130497 und 130553). Die Höhen und
// Zwischenpodeste folgen swissALTI3D, die Stufenzahl ist abgeleitet.
const runs=[
  [869.267,-526.846,870.324,-533.592,1.49,61.47,12,13,0,.64],
  [886.194,-522.760,887.354,-530.368,1.20,61.87,15,8,.68,.94],
  [897.277,-519.600,898.501,-527.438,1.00,61.78,15,8,.66,1.05],
  [929.605,-514.625,930.851,-523.269,1.10,61.36,17,9,.78,1.07],
  // Ahornweg 4 ist jünger als die AV. Ergänzter Zugang auf der
  // gegenüberliegenden Strassenseite mit Podest vor der Haustür.
  [862.815,-509.60,864.068,-518.30,1.28,56.21,14,14,.81,.93,61.13]
].map(([x,z,u,v,width,y,n,m,start,gap,top=65.87])=>{
  const length=Math.hypot(u-x,v-z),dx=(u-x)/length,dz=(v-z)/length
  const tread=(length-start-gap)/(n+m),rise=(top-y)/(n+m)
  const lower=start+tread*n,upper=lower+gap
  const point=(s,t)=>[x+s*dx-t*dz,z+s*dz+t*dx]
  const strip=(l,r,a,b)=>[...point(l,a),...point(r,a),...point(r,b),...point(l,b)]
  return {x,z,dx,dz,length,w:width/2,y,top,n,m,start,lower,upper,tread,rise,point,strip}
})

// Strassenseitige Kanten der fünf unterirdischen Gebäude 130247,
// 130630, 130322, 130306 und 129851. Die Öffnung auf der Westseite
// lässt Platz für die zurückversetzte erste Treppe.
const fronts=[
  [846.57,-528.89,885.60,-522.85,[[0,21.9],[23.9,39.48]],64.8,0x75857b],
  [897.77,-519.52,929.09,-514.70,[[0,31.68]],64.91,0x8e8c82],
  [946.96,-514.46,975.10,-518.38,[[1.22,28.35]],64.71,0x826b55],
  [988.45,-522.56,998.37,-528.12,[[1.1,11.37]],64.25,0x757f81],
  [998.37,-528.12,1016.27,-541.85,[[0,22.54]],64.25,0x757f81],
  [1025.5,-549.38,1041.07,-562.23,[[1.7,19.81]],64.46,0x787f69]
].map(([x,z,u,v,spans,top,colour])=>{
  const len=Math.hypot(u-x,v-z),dx=(u-x)/len,dz=(v-z)/len
  const p=(s,t)=>[x+dx*s+dz*t,z+dz*s-dx*t]
  return {x,z,dx,dz,p,spans,top,colour}
})

export function atAhorn(x,z,pad=0){
  if(x<844-pad||x>1045+pad||z< -566-pad||z> -506+pad)return false
  for(const {x:a,z:b,dx,dz,spans} of fronts){
    const s=(x-a)*dx+(z-b)*dz,t=(x-a)*dz-(z-b)*dx
    if(t>=-.55-pad&&t<=2.5+pad&&spans.some(([l,h])=>s>=l-pad&&s<=h+pad))return true
  }
  return runs.some(r=>{
    const s=(x-r.x)*r.dx+(z-r.z)*r.dz,t=(z-r.z)*r.dx-(x-r.x)*r.dz
    return s>=-1.15-pad&&s<=r.length+1.25+pad&&Math.abs(t)<=r.w+.24+pad
  })
}

// Das Höhenmodell erfasst teils den Garten über dem Treppenlauf.
// Den Unterbau unter die Tritte legen, auch auf schräg geschnittenen
// Rasterdreiecken. Die Gehprobe trifft anschliessend die Trittflächen.
function slope(r,s){
  const n=Math.min(r.n,Math.max(0,(s-r.start)/r.tread))
  const m=Math.min(r.m,Math.max(0,(s-r.upper)/r.tread))
  return r.y+(m+n)*r.rise
}

export function ahornGrade(edits,height){
  // Im ALTI-Raster liegt die Garagendecke teils bis in der Fahrbahn.
  // Das Profil aus der Strasse bis unter die Vorderkante ziehen.
  for(const {x,z,p,dx,dz,spans} of fronts)for(const [l,h] of spans){
    const [X,Z]=p(l,0),[U,V]=p(h,0)
    for(let a=Math.floor(X-2);a<=U+2;a++)for(let b=Math.floor(Math.min(Z,V)-2);b<=Math.max(Z,V)+2;b++){
      const s=(a-x)*dx+(b-z)*dz,t=(a-x)*dz-(b-z)*dx
      if(s<l-.55||s>h+.55||t< -1.8||t>1.42)continue
      const target=height(...p(s,-2.47))+.018*(t+2.47)
      edits.set(a*8192+b,{a,b,weight:1,target})
    }
  }
  // Die südöstliche Ecke des Wendeplatzes liegt über dem Garten.
  // Die westliche Seite der AV-Stützmauer ist noch Fahrbahn.
  for(let a=1047;a<=1055;a++)for(let b=-562;b<=-553;b++){
    const s=(a-1047.53)*.774-(b+553.88)*.634,t=(a-1047.53)*.634+(b+553.88)*.774
    if(s<-.85||s>9.38||t< -3||t>1.42)continue
    edits.set(a*8192+b,{a,b,weight:1,target:61.31+.016*s-.018*t})
  }
  for(const r of runs){
    for(let a=Math.floor(r.x-3);a<=r.x+4;a++)for(let b=Math.floor(r.z-r.length-2);b<=r.z+2;b++){
      const s=(a-r.x)*r.dx+(b-r.z)*r.dz,t=(b-r.z)*r.dx-(a-r.x)*r.dz
      if(s< -1.45||s>r.length+1.52||Math.abs(t)>r.w+1.4)continue
      const depth=Math.min(.21,.035+.20*Math.max(0,Math.min(s+.25,r.length+.35-s)))
      const prior=edits.get(a*8192+b),h=height(a,b)
      const old=prior?h+prior.weight*(prior.target-h):h
      const target=Math.min(slope(r,s)-depth,old)
      const weight=Math.min(1,(r.w+1.4-Math.abs(t))/.25)
      edits.set(a*8192+b,{a,b,weight:1,target:old+(target-old)*weight})
    }
  }
}

export function ahornSteps(add){
  for(const {strip,w,y,n,m,rise,tread,start,lower,upper,length,top} of runs){
    const slab=(l,r,j,kind='concrete')=>add(strip(l,r,-w,w),kind,()=>y+j*rise)
    if(top<65)add(strip(-1.09,start,-1.93,w),'concrete',()=>y)
    else slab(start ? -.38 : -1.48,start,0)
    for(let j=0;j<n;j++)slab(start+j*tread,start+(j+1)*tread,j+1,'stone')
    slab(lower,upper,n)
    for(let j=0;j<m;j++)slab(upper+j*tread,upper+(j+1)*tread,n+j+1,'stone')
    slab(length,length+.9,n+m)
  }
}

export function ahornRails({kit,ground},base){
  for(const r of runs){
    const {strip,point,w,dx,dz,length,start,lower,upper,rise}=r
    const angle=-Math.atan2(dz,dx)
    for(const sign of [-1,1]){
      const v=sign*(w+.10),rail=sign*(w-.068)
      const foot=r.top<65?.68:start?.03:-1.38
      ground.block(strip(foot,length+.14,v-.1,v+.1))
      // Stützwangen mit durchgehendem Abdeckstein und zwei abgesetzten
      // Handläufen. Die Tritte ragen nur bis an die Innenseite der Wangen.
      const post=(s,h)=>{
        const [x,z]=point(s,rail)
        return [x,slope(r,s)+h+rise*.46,z]
      }
      for(const [a,b] of [[foot,start],[start,lower],[lower,upper],[upper,length]]){
        const count=Math.ceil((b-a)/1.26)
        for(let j=0;j<count;j++){
          const l=a+(b-a)*j/count,h=a+(b-a)*(j+1)/count
          const [x,z]=point((l+h)*.5,v)
          const top=Math.max(slope(r,h)+.145,Math.min(r.top+.11,base(...point(h,v+sign*1.17))+.08))
          const bottom=Math.min(r.y-.25,base(x,z)-.2)
          kit.box(x,(top+bottom)/2,z,h-l+.008,top-bottom,.2,0xa39e90,37,0,angle)
          kit.box(x,top+.04,z,h-l+.016,.08,.235,0xc4bfb0,5,0,angle)
          kit.wire(...post(l,-.15),...post(l,.96),.046,0x475753,'box')
        }
        for(const h of [.48,.96])kit.wire(...post(a,h),...post(b,h),h>.5?.054:.032,0x607170)
      }
      kit.wire(...post(length,-.15),...post(length,.96),.046,0x475753,'box')
    }
  }
  // Das Luftbild zeigt die begrünte Decke, die AV die Vorderkante.
  // Toraufteilung, Fugen und Material sind angenähert.
  for(const {p,spans,top,dx,dz,colour} of fronts)for(const [l,h] of spans){
    const angle=-Math.atan2(dz,dx)
    const block=(s,t,y,w,d,b,c,m=0)=>{
      const [x,z]=p(s,t)
      kit.box(x,y,z,w,b,d,c,m,0,angle)
    }
    const span=h-l,mid=(l+h)*.5
    ground.block([...p(l,-.16),...p(h,-.16),...p(h,1.88),...p(l,1.88)])
    block(mid,1.22,top-2.45,span,2.44,4.9,0xada795,37)
    block(mid,1.18,top+.07,span,2.66,.145,0xccc3ae,5)
    const n=Math.round(span/3.28)
    for(let j=0;j<n;j++){
      const s=l+span*(j+.5)/n,w=span/n-.38,y=base(...p(s,-.42))
      const c=j%3?colour:colour-0x0a0908
      block(s,-.041,y+1.11,w+.13,.09,2.4,0x504f47)
      if(colour===0x826b55){
        for(let k=0;k<10;k++)block(s+(k-4.5)*w/10,-.105,y+1.1,w/10-.016,.073,2.29,c,19)
      }else{
        for(let k=0;k<6;k++)block(s,-.105,y+.165+k*.382,w,.073,.36,c,6)
        if((j+n)%3===0)for(const d of [-.29,0,.29]){
          block(s+w*d,-.15,y+1.695,w*.256,.048,.22,0x434748)
          block(s+w*d,-.175,y+1.695,w*.235,.024,.16,0xb8c2be,8)
        }
      }
      block(s,-.13,y+2.39,w+.29,.32,.145,0xc9c2ae,5)
      block(s,-.16,y+.89,.27,.065,.05,0x394847)
      block(s-w*.5-.13,-.054,y+1.22,.12,.13,2.74,0xbab5a6,37)
    }
  }
}
