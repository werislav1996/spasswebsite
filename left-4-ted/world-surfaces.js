'use strict';
// Nahtlose Materialproben. Eigener Zufallsstrom, damit eine weitere Macke im
// Putz weder Wegfindung und Gegner noch Aufbau und Fensterlicht verändert.
L4.surfaces=function surfaces(paper,level){
  let seed=1763+level*79;
  const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  const N=512;
  const fill=(g,c,x,y,w,h)=>{g.fillStyle=c;g.fillRect(x,y,w,h);};
  const line=(g,c,x,y,u,v,h=1)=>{
    g.beginPath();g.moveTo(x,y);g.lineTo(u,v);g.lineWidth=h;g.strokeStyle=c;g.stroke();
  };
  // Ein periodisches Höhenfeld mit fünf Frequenzbändern ergibt grossflächige
  // Verwitterung, Ausbrüche und feine Körnung ohne eine sichtbare Kachelgrenze.
  const noise=new Float32Array(N*N);
  for(const [n,scale] of [[4,1],[8,.7],[16,.48],[64,.38],[128,.32]]){
    const grid=Float32Array.from({length:n*n},()=>random()-.5);
    for(let z=0;z<N;z++){
      const y=z*n/N,row=(y|0)*n,next=((y+1|0)%n)*n;
      let fy=y%1;fy=fy*fy*(3-2*fy);
      for(let x=0;x<N;x++){
        const p=x*n/N,j=p|0,k=(j+1)%n;
        let f=p-j;f=f*f*(3-2*f);
        noise[z*N+x]+=scale*((grid[row+j]*(1-f)+grid[row+k]*f)*(1-fy)+(grid[next+j]*(1-f)+grid[next+k]*f)*fy);
      }
    }
  }
  function weather(g,strength,grain){
    const data=g.getImageData(0,0,N,N),bytes=data.data;
    for(let i=0;i<noise.length;i++){
      const delta=noise[i]*strength+(random()-.5)*grain;
      bytes[4*i]+=delta;bytes[4*i+1]+=delta;bytes[4*i+2]+=delta*.95;
    }
    g.putImageData(data,0,0);
  }
  function fracture(g,amount,pigment){
    for(let j=0;j<amount;j++){
      let x=random()*N,y=random()*N,a=random()*6.28;
      const n=7+Math.floor(random()*13);
      for(let k=0;k<n;k++){
        a+=(random()-.5)*1.3;
        const u=x+Math.cos(a)*8,v=y+Math.sin(a)*8;
        if(k%3===1)line(g,pigment,x,y,x+9*Math.sin(a),y-12*Math.cos(a),.66);
        line(g,'#f3f3eb42',x+1,y+1,u+1,v+1,.96);
        line(g,pigment,x,y,u,v,1.95-1.3*k/n);
        x=u;y=v;
      }
    }
  }
  function flagstones(g,brick){
    fill(g,brick?'#6c625a':'#343939',0,0,N,N);
    const h=brick?16:32;
    for(let j=0;j<N/h;j++){
      const w=brick?40:64;
      let x=j%2?-w*.47:0;
      for(;x<N;x+=w){
        const c=(brick?136:100)+Math.floor(random()*37);
        g.fillStyle=brick?'rgb('+c+','+(c-12)+','+(c-19)+')':'rgb('+c+','+(c+2)+','+(c-1)+')';
        g.beginPath();g.roundRect(x+1,j*h+1,w-2,h-2,brick?1:3+random()*4);g.fill();
        line(g,'#ffffff6e',x+3,j*h+2,x+w-4,j*h+2);
        line(g,'#17171766',x+2,j*h+h-2,x+w-3,j*h+h-2,1.6);
        if(!brick)for(let a=0;a<8;a++)fill(g,'#1b272938',x+random()*w,j*h+random()*h,2,2);
      }
    }
  }
  function boards(g,vertical){
    if(vertical){g.save();g.translate(512,0);g.rotate(Math.PI*.5);}
    for(let j=0;j<16;j++){
      const y=j*32,mid=82+random()*348;
      fill(g,random()<.5?'#9d8d7e':'#8f7b69',0,y,N,32);
      const knot=20+random()*470;
      for(let k=0;k<24;k++){
        const v=1+random()*29;
        g.beginPath();
        for(let x=0;x<=512;x+=5){
          const curve=5*Math.exp(-(((x-knot)/24)**2))*Math.sin((v-16)*.23);
          g.lineTo(x,y+v+curve+Math.sin(x*.042+j)*.72);
        }
        g.lineWidth=random()*1.6;g.strokeStyle=k%2?'#40352b53':'#ffe3c32d';g.stroke();
      }
      g.beginPath();g.ellipse(knot,y+16,7,2.83,0,0,2*Math.PI);g.fillStyle='#50372bbe';g.fill();
      fill(g,'#392d2599',0,y,512,2);fill(g,'#fff4cc6e',0,y+2,512,1);
      fill(g,'#362921b3',mid,y,1.9,32);for(const s of [-6,6])for(const h of [6,24])fill(g,'#251b16ae',mid+s,y+h,2.54,2.54);
    }
    if(vertical)g.restore();
  }
  function atlas(){
    const a=paper(1024,1024);
    for(let i=0;i<4;i++){
      const g=paper(N,N);
      fill(g,'#909090',0,0,N,N);
      if(i===0){
        for(let x=0;x<N;x+=256)for(let y=0;y<N;y+=128){
          fill(g,'#4f565790',x,y,2,128);fill(g,'#44434475',x,y,256,1.6);
          for(let u of [20,236])for(let v of [18,110]){
            fill(g,'#dadbd77e',x+u,y+v+1,5.2,5.2);fill(g,'#424343ba',x+u,y+v,5,4.6);
          }
        }
        fracture(g,5,'#23252789');
      }else if(i===1)flagstones(g,true);
      else if(i===2)boards(g,true);
      else for(let x=0;x<N;x+=32){
        fill(g,'#b6bbbd',x,0,3,512);fill(g,'#5f6669',x+4,0,6,512);
        for(let y=21;y<N;y+=128){fill(g,'#293335',x+12,y,3.5,4.2);fill(g,'#4a331f50',x+12,y+3,3,random()*43);}
      }
      for(let j=0;j<270;j++){
        const x=random()*N,y=random()*N;
        const drift=g.createLinearGradient(x,y,x,y+120);
        drift.addColorStop(0,'#2e242020');drift.addColorStop(1,'#433b3400');
        fill(g,drift,x,y,1+random()*7,120);
      }
      weather(g,i===0?49:23,i===0?35:17);
      a.drawImage(g.canvas,(i%2)*512,(i>>1)*512);
    }
    return a;
  }
  function floor(kind){
    const g=paper(N,N);
    const colors={concrete:'#777b7a',asphalt:'#474e54',tile:'#a5afa8',wood:'#935f42',
      gravel:'#6b635b',grass:'#526044',steel:'#525f66',pavers:'#696866',snow:'#beced9'};
    fill(g,colors[kind],0,0,N,N);
    if(kind==='pavers')flagstones(g,false);
    if(kind==='wood')boards(g,false);
    if(kind==='tile'||kind==='concrete'||kind==='steel'){
      const steel=kind==='steel',tile=kind==='tile',w=tile?64:steel?128:256;
      for(let y=0;y<512;y+=w)for(let x=0;x<512;x+=w){
        fill(g,random()>.5?'#17222417':'#ffffff14',x,y,w,w);
        fill(g,'#1b25269c',x,y,w,2);fill(g,'#1b25269c',x,y,2,w);
        fill(g,'#ffffff88',x+2,y+2,w-4,1.3);fill(g,'#ffffff55',x+2,y+2,1.3,w-4);
        if(steel){
          for(let k=0;k<8;k++)for(let l=0;l<8;l++){
            const u=x+k*15+11,v=y+l*15+11,s=(k+l)%2?1:-1;
            line(g,'#263435cc',u-4,v-3*s+2,u+4,v+3*s+2,3);
            line(g,'#b1c6d1',u-4,v-3*s,u+4,v+3*s,2);
          }
          for(const u of [8,120])for(const v of [8,120])fill(g,'#303333',x+u,y+v,4.5,4.5);
        }
      }
      if(!steel)fracture(g,tile?2:8,'#17191260');
    }
    if(kind==='asphalt'){
      for(let j=0;j<8600;j++){
        const x=random()*512,y=random()*512,r=random()*2.7;
        fill(g,j%3?'#141b2642':'#fdf0cc54',x,y,r,r);
      }
      fracture(g,11,'#101318ae');
    }
    if(kind==='grass'||kind==='gravel'){
      const grass=kind==='grass';
      for(let i=0;i<6500;i++){
        const x=random()*512,y=random()*512,r=random();
        if(grass)line(g,i%2?'#a3a35c85':'#283c29ad',x,y,x+r*9-5,y-2-8*r,.68+r*1.45);
        else{
          g.beginPath();g.ellipse(x,y,1+r*4,.76+r*2.3,r*8,0,Math.PI*2);
          g.fillStyle=['#332d2c9d','#aea79b91','#836755ae','#ad9f7e86'][i%4];g.fill();
          line(g,'#eeede342',x-r*2,y-r,x+r*2,y-r,.83);
        }
      }
    }
    if(kind==='snow'){
      for(let i=0;i<2600;i++){
        const x=random()*512,y=random()*512;
        fill(g,i%3?'#f7ffff6d':'#49627638',x,y,random()*4,1.33);
      }
      // Flache Windrippen im Harsch, mit einer hellen und einer blauen Kante.
      for(let j=0;j<96;j++){
        const x=random()*512,y=random()*512,w=27+random()*112;
        for(let k=0;k<2;k++){
          g.beginPath();g.moveTo(x,y+k*2);
          g.quadraticCurveTo(x+w*.51,y-12+k*2,x+w,y-8+k*2);
          g.lineWidth=k?1.7:2.8;g.strokeStyle=k?'#ffffff43':'#3e668024';g.stroke();
        }
      }
    }
    weather(g,({tile:8,steel:16,asphalt:35,snow:40,concrete:35,grass:54})[kind]||25,
      ({asphalt:36,snow:15,tile:11,concrete:26})[kind]||17);
    return g;
  }
  // Schlagschatten im selben Atlas wie die Lichtinseln. In den Innenräumen
  // bestimmt die nächste Lampenreihe die Richtung, draussen der Mond.
  function cast(g,map){
    for(const p of map.props){
      const {x,z,kind,h}=p,q=map.zoneAt(x,z);
      if(!h||q.rise||['wall','screen','partition','window'].includes(kind))continue;
      const car=kind==='car',tree=kind==='tree',wide=car&&h>2.8;
      const w=car?(wide?2.56:h>2?2.27:1.87):tree?1.86:p.w;
      const d=car?(wide?8.5:h>2?5.72:p.variant==='compact'?3.88:4.58):tree?1.74:p.d;
      const a=car?p.angle:0;
      const inRoom=q.inside;
      const lampX=q.x+(q.w>15?Math.sign(x-q.x)*q.w*.24:0);
      const lampZ=q.front-3-6.1*Math.round((q.front-3-z)/6.1);
      const dist=Math.hypot(x-lampX,z-lampZ)||1;
      const run=Math.min(h*.68,2.26);
      const dx=run*(inRoom?(x-lampX)/dist:.83),dz=run*(inRoom?(z-lampZ)/dist:.55);
      g.save();
      // Die gestaffelten Umrisse lassen den Schatten mit Entfernung weicher
      // werden. Keine zusätzlichen Meshes oder Lichtberechnungen pro Bild.
      for(let i=6;i>=0;i--){
        const t=i/6,blur=.07+t*.21;
        g.save();g.translate(x+t*dx,z+t*dz);g.rotate(-a);
        fill(g,'rgba(4,10,17,'+((tree?.085:.142)*(1-.65*t))+')',-w/2-blur,-d/2-blur,w+2*blur,d+2*blur);
        g.restore();
      }
      g.translate(x,z);g.rotate(-a);
      g.scale(.48*w+.42,.49*d+.37);
      const dark=g.createRadialGradient(0,0,.21,0,0,1.34);
      dark.addColorStop(0,'#020609b9');dark.addColorStop(.6,'#03081167');dark.addColorStop(1,'#07121f00');
      g.fillStyle=dark;g.fillRect(-1.4,-1.4,2.8,2.8);g.restore();
    }
  }
  // Der Alphakanal des Lichtatlas trägt die ortsfesten Bodenabdrücke.
  // Die Fahrspuren folgen dem jeweiligen Fahrzeug, unabhängig von der UV-Kachel.
  function tracks(g,map){
    cast(g,map);
    g.save();
    g.globalCompositeOperation='destination-out';
    for(const p of map.props){
      if(p.kind!=='car')continue;
      const ground=map.surface(p.x,p.z);
      if(!['snow','asphalt','concrete','gravel'].includes(ground))continue;
      g.save();g.translate(p.x,p.z);g.rotate(-p.angle);
      const len=4+random()*6;
      for(const side of [-1,1]){
        const x=side*(p.variant==='bus'?.99:.74);
        g.beginPath();g.moveTo(x,.7);
        g.bezierCurveTo(x,-2.6,x*.95,-len*.72,x-.78,-len);
        g.lineWidth=.22;g.strokeStyle=ground==='snow'?'#0008':'#0006';g.stroke();
        for(let j=0;j<len;j+=.37)line(g,'#0004',x-.145-.78*(j/len)**3,-j,x+.13-.78*(j/len)**3,-j-.075,.066);
      }
      g.restore();
    }
    for(const q of map.zones){
      if(!q.rise&&q.surface==='tile'){
        // Rollen der Betten und Einkaufswagen hinterlassen enge, ungleiche
        // Bögen vor den Engstellen. Kein wiederholtes Schmutzmuster im Belag.
        const px=q.opening?.x??q.x;
        for(let j=0;j<8;j++){
          const x=px+(random()-.5)*3,z=q.back+.76+random()*4.1;
          g.beginPath();g.arc(x,z,.45+random()*1.36,j*.4,j*.4+random()*1.67);
          g.strokeStyle='#0004';g.lineWidth=.039+random()*.046;g.stroke();
        }
      }
      if((q.surface!=='snow'&&!(level>=8&&q.surface==='grass'))||q.rise)continue;
      const trace=q.bend?q.bend.guide:[{x:q.x+1.57,z:q.front-1},{x:q.x-.8,z:q.z},{x:q.opening?.x??q.x,z:q.back+.24}];
      let foot=1;
      for(let i=1;i<trace.length;i++){
        const a=trace[i-1],b=trace[i],dx=b.x-a.x,dz=b.z-a.z,len=Math.hypot(dx,dz);
        for(let d=.18;d<len;d+=.51+random()*.21){
          foot*=-1;g.save();
          g.translate(a.x+dx*d/len,a.z+dz*d/len);
          g.rotate(Math.atan2(-dx,-dz)+foot*.12);
          const u=foot*.143;
          g.fillStyle='#0009';g.beginPath();g.ellipse(u,-.051,.089,.12,0,0,Math.PI*2);g.fill();
          fill(g,'#0008',u-.067,.091,.14,.099);
          g.restore();
        }
      }
    }
    g.restore();
  }
  return {atlas:atlas(),floor,tracks};
};
