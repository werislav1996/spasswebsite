// Offene Gewässer und Uferkanten der Berner Vermessung in ways.bin.
// Das Bachbett, seine Wasserfarbe und die Strömung kommen aus water.js.
// Hier ergänzen wir die Böschungen im Umfeld der Übergänge. Pflanzen,
// Blockwurf und Konstruktion unter der Gehplatte sind Annäherungen.
const abschnitte=[
  // Ribimatte, Sonneggstrasse, Mühleweg, Staldenstrasse und der östliche Steg
  [-159,-362,62,'steg'],[-37,-338,28],[143,-249,43,'steg'],[291,-201,24],[412,-203,40,'steg'],
  // Sägerei und Strassenbrücken
  [705,6,49],[890,254,31],[-723,-505,36],[-1440,677,32],
  // Fuss- und Fahrwege im Westen, beide Weiher und ihre Zu- und Abläufe
  [-1234,-286,25],[-1435,-1136,23],[-1362,-734,25],[-1478,-103,30],
  [-1694,105,32],[-1870,621,24],[1410,249,38],
  // Weierhaus, Kammernwald sowie schmale Gräben am Feld- und Waldrand
  [1472,-1540,29],[1576,-1470,24],[1460,-1193,23],[1734,165,22],
  [-1695,-706,41],[-1144,-606,28],[-1268,-149,33],[1436,-865,32]
]
const gruen=new Set(['field','grove','forest','garden'])
const felder=[0x6f833a,0x8d9346,0x677d32,0x95a456]
const wald=[0x435c37,0x606c36,0x4b6337,0x76894f]
const kies=[0xb4a382,0x857e6e,0x9d907e,0x746d61,0xb0a991]

// Querträger, Lager und Dilatationsfugen an den beiden in footbridges.js
// vermessenen Stegen. Die 14,5 cm dicke Platte selbst bleibt unverändert.
function lager(k,x,z,u,v,y,h,b,t){
  const len=Math.hypot(u-x,v-z),a=-Math.atan2(v-z,u-x),dx=(u-x)/len,dz=(v-z)/len
  const rate=(h-y)/len
  function part(s,w,f,l,H,d,c){
    k.box(x+dx*s-dz*w,y+s*rate+f,z+dz*s+dx*w,l,H,d,c,0,0,a,Math.atan(rate))
  }
  for(const s of [.14,t]){
    part(s,0,-1.83,.463,2.74,b+.18,0x878175)
    part(s,0,-.429,.624,.18,b+.23,0xaca491)
    part(s,0,-.003,.088,.022,b-.22,0x464942)
    for(const offset of [-.05,.05])part(s+offset,0,-.006,.021,.028,b-.22,0x8c8c83)
    for(const side of [-1,1])part(s,side*(b/2-.246),-.321,.267,.082,.279,0x484943)
  }
  for(const side of [-1,1]){
    const mid=(.14+t)*.5,w=side*(b/2-.246)
    part(mid,w,-.213,t+.21,.153,.126,0x545851)
    part(mid,w,-.288,t+.21,.035,.213,0x73756c)
  }
}

// Sägeplatz am Krummackerweg. Zwischen dem Asphalt und dem offenen Bach
// liegen bis zu zwei Höhenmeter auf einer Rasterzelle. Verblendung entlang
// der AV-Kante mit zwei kurzen Rücksprüngen. Die Krone folgt dem Niveau
// des Werkplatzes gut einen Meter hinter der Kante.
function saegeplatz({kit:k,ground}){
  const rand=[
    [657.73,-21.65,5.12],[661.95,-18.96,5.32],[662.23,-19.4,5.32],
    [672.95,-12.68,5.76],[678.62,-9.05,6.12],[687.32,-2.77,6.61],
    [687.63,-3.16,6.61],[702.78,6.62,7.38]
  ]
  for(let i=1;i<rand.length;i++){
    const [x,z,y]=rand[i-1],[u,v,h]=rand[i],l=Math.hypot(u-x,v-z)
    const dx=(u-x)/l,dz=(v-z)/l,a=-Math.atan2(dz,dx),slope=Math.atan2(h-y,l)
    const at=(s,w)=>[x+dx*s-dz*w,z+dz*s+dx*w]
    const n=Math.ceil(l/1.63),step=l/n
    // Nur die Absturzkante einfassen. Werkplatz und Brückenkopf bleiben frei.
    ground.block([...at(0,-.09),...at(l,-.09),...at(l,.36),...at(0,.36)])
    for(let j=0;j<n;j++){
      const s=(j+.5)*step,top=y+s*(h-y)/l
      function block(w,dh,width,height,depth,c,mode){
        const [X,Z]=at(s,w)
        k.box(X,top+dh,Z,width,height,depth,c,mode,0,a,slope)
      }
      block(.338,-1.53,step+.037,2.96,.974,0x93897b,37)
      block(.36,-.032,step+.008,.151,1.091,j%3?0xb3aa95:0xa99e8c,3)
      if(l>1&&j%3===1){
        block(-.153,-.48,.244,.174,.049,0x665f53,4)
        block(-.181,-.496,.164,.091,.021,0x363631,4)
      }
    }
  }
}

export function uferleben(model){
  const {kit:k,ways:{water,cover},height,ground}=model
  lager(k,-159.05,-358.38,-160.07,-368.965,-9.263,-9.263,2.296,9.11)
  lager(k,411.17,-200.74,412.9,-205.04,.094,.247,1.448,4.46)
  saegeplatz(model)
  // Keine Halme auf Gehwegen oder unter Geländern. Die begehbaren
  // Brücken sind in der Bodenbedeckung zum Teil weiterhin "water".
  function offen(a,b){
    const belag=cover(a,b)
    return gruen.has(belag)||belag==='water'&&!ground.valid(a,b)
  }
  function frei(x,z,r){
    if(ground.occupied(x,z,r))return false
    const d=r*.7071
    return offen(x,z)&&offen(x+r,z)&&offen(x-r,z)&&offen(x,z+r)&&offen(x,z-r)&&
      offen(x+d,z+d)&&offen(x+d,z-d)&&offen(x-d,z+d)&&offen(x-d,z-d)
  }
  for(const {water:w,rings:[r]} of water){
    if(w.kind!=='stream'&&w.kind!=='pond'&&w.kind!=='rill')continue
    const [l,t,b,h]=w.bounds
    const near=abschnitte.filter(([x,z,d])=>x+d>l&&x-d<b&&z+d>t&&z-d<h)
    if(!near.length)continue
    const teich=w.kind==='pond',graben=w.kind==='rill'
    const steg=near.some(zone=>zone[3]==='steg')
    const [abstand,streuung]=teich?[1.29,2.58]:steg?[1.96,2.67]:[3.11,4.45]
    // Lokale Verteilung. Änderungen an einem Gewässer verschieben die
    // Gruppen an anderen Gewässern nicht.
    let seed=Math.imul(Math.round(100*l),3449)^Math.round(100*t)
    const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
    const pick=row=>row[Math.floor(rnd()*row.length)]
    function gruppe(p,a,sign){
      const waldsaum=cover(...p(0,.83))==='forest'
      const schmal=graben||cover(...p(0,-1.63))!=='water'
      const wuchs=waldsaum?wald:felder
      const art=rnd()
      if(!teich&&!schmal&&art<.39){
        // Flache Kieszungen im Wasser, grobe Steine auf der Böschungsseite.
        const breit=.57+rnd()*.47
        for(let n=0;n<6;n++){
          const s=(rnd()-.5)*2.32,f=.21-rnd()*breit
          const [u,v]=p(s,f),size=(n===0?.62:.16)+rnd()*(n<3?.42:.17)
          if(!frei(u,v,size*.57))continue
          const steep=Math.atan2(height(...p(s,f+.23))-height(...p(s,f-.23)),.46)
          k.ell(u,height(u,v)+.026,v,size,size*(n===0?.526:.62),size*.81,pick(kies),
            41,-sign*steep,a+rnd()*.42-.21,.18*rnd()-.09)
        }
      }else{
        // Mehrere voneinander abgesetzte Horste statt einer geschlossenen
        // Hecke. Höher am Hang breitblättrig, am Weiher mit Rohrkolben.
        const nass=teich&&art<.7
        const anzahl=schmal?1:1+Math.floor(rnd()*(steg?3:2))
        for(let n=0;n<anzahl;n++){
          const s=(n-1)*.61+rnd()*.38,f=nass?rnd()*.49-.29:.45+rnd()*(schmal?.31:.82)
          const [u,v]=p(s,f),H=(nass?.79:schmal?.31:.46)+rnd()*(nass?.53:schmal?.26:.53)
          if(!frei(u,v,Math.max(.28,H*1.02))||!nass&&!gruen.has(cover(u,v)))continue
          const y=height(u,v)
          for(let m=0;m<5;m++){
            const phi=2.4*m+rnd()*.49
            const tilt=.22+rnd()*(nass?.41:.91)
            const len=H*(.58+rnd()*.55),q=len*.35*Math.sin(tilt)
            k.ell(u+q*Math.sin(phi),y+len*.35*Math.cos(tilt),v+q*Math.cos(phi),
              len*(nass?.116:.282),len,len*(nass?.066:.19),pick(wuchs),32,tilt,phi)
          }
          if(nass){
            k.box(u,y+H*.47,v,.026,H*1.112,.026,0x596c32,32)
            k.ell(u,y+H,v,.061,H*.24,.061,0x764425,32)
          }else if(art>.86){
            k.ell(u,y+.112*H,v,H*1.06,.34*H,.76*H,pick(wuchs),32,0,a)
            for(let m=0;m<2;m++){
              const top=y+H*(.63+rnd()*.29),U=u+.22*(m-.5),V=v+.09*Math.sin(m*3.8)
              k.wire(u,y-.04,v,U,top,V,.017,0x526832,'box',32)
              k.ell(U,top,V,.092,.128,.079,waldsaum?0xd1be92:0xe2c971,32)
            }
          }else if(art>.54&&!schmal){
            const steep=Math.atan2(height(...p(s,f+.31))-height(...p(s,f-.31)),.62)
            k.ell(u,y+.146*H,v,H*1.96,H*.66,H*1.49,pick(wuchs),32,-sign*steep,a)
          }
        }
      }
    }
    let next=.7
    for(let j=r.length-2,i=0;i<r.length;j=i,i+=2){
      const x=r[j],z=r[j+1],length=Math.hypot(r[i]-x,r[i+1]-z)
      if(length<.001)continue
      const dx=(r[i]-x)/length,dz=(r[i+1]-z)/length,a=-Math.atan2(dz,dx)
      for(;next<length;next+=abstand+rnd()*streuung){
        const X=x+dx*next,Z=z+dz*next
        if(!near.some(([u,v,d])=>(u-X)**2+(v-Z)**2<d*d))continue
        const sign=cover(X-dz*.16,Z+dx*.16)==='water'?-1:1
        const p=(s,f)=>[X+dx*s-dz*f*sign,Z+dz*s+dx*f*sign]
        if(cover(...p(0,-.14))!=='water'||!gruen.has(cover(...p(0,.34))))continue
        gruppe(p,a,sign)
      }
      next-=length
    }
  }
}
