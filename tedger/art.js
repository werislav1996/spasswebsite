// Instanced toy scenery and vehicles. All moving parts share a small set of draw calls.
(function(root) {
  'use strict';
  const T=THREE, {PI,sin,cos,abs,floor}=Math;
  const ink=0x28364a, milk=0xfff7de, red=0xf44138, gold=0xffbe23, glass=0x264969, tyre=0x243041;
  const faces=['martin','diana','lara'];
  function workshop(scene) {
    const batches={}, pose=new T.Object3D(), tint=new T.Color();
    const solid=new T.MeshLambertMaterial(), glow=new T.MeshBasicMaterial();
    function batch(name,geo,size,mat=solid,cast=true) {
      const m=new T.InstancedMesh(geo,mat,size);
      m.instanceMatrix.setUsage(T.DynamicDrawUsage);
      m.frustumCulled=false; m.castShadow=cast; m.receiveShadow=mat===solid;
      scene.add(m); batches[name]=m;
    }
    batch('box',new T.BoxGeometry(),4800);
    batch('logDeck',new T.BoxGeometry(),80);
    batches.logDeck.name='Stamm · Trittfläche';
    batch('lamp',new T.BoxGeometry(),1400,glow,false);
    batch('ball',new T.SphereGeometry(.5,12,8),1800);
    batch('rock',new T.DodecahedronGeometry(.5),1200);
    batch('round',new T.CylinderGeometry(.5,.5,1,12),1000);
    batch('pine',new T.ConeGeometry(.5,1,8),768);
    batch('peak',new T.ConeGeometry(.5,1,5),120);
    batch('shade',new T.CircleGeometry(.5,20),320,
      new T.MeshBasicMaterial({transparent:true,opacity:.23,depthWrite:false}),false);
    batch('reflection',new T.PlaneGeometry(),960,
      new T.MeshBasicMaterial({transparent:true,opacity:.39,depthWrite:false}),false);
    const texture=new T.TextureLoader();
    for (const name of faces) {
      const url=location.protocol==='file:'?TedPortraits[name]:'../assets/cast/'+name+'.webp';
      const map=texture.load(url);map.colorSpace=T.SRGBColorSpace;
      batch(name,new T.PlaneGeometry(),24,new T.MeshBasicMaterial({map,alphaTest:.42,side:T.DoubleSide}),false);
    }
    let ox=0,oy=0,oz=0,dir=1,k=1,yaw=0;
    const vertical=new T.Vector3(0,1,0);
    function at(x=0,y=0,z=0,d=1,scale=1,angle=0) {ox=x;oy=y;oz=z;dir=d;k=scale;yaw=angle;}
    function grow(key,old) {
      batch(key,old.geometry,old.instanceMatrix.count*2,old.material,old.castShadow);
      const fresh=batches[key];fresh.name=old.name;
      fresh.count=old.count;
      fresh.setColorAt(0,tint);
      fresh.instanceColor.array.set(old.instanceColor.array);
      fresh.instanceMatrix.array.set(old.instanceMatrix.array);
      scene.remove(old);old.dispose();
      return fresh;
    }
    function part(key,x,y,z,w,h,d,col,rx=0,ry=0,rz=0) {
      let m=batches[key];
      if(m.count===m.instanceMatrix.count)m=grow(key,m);
      const n=m.count++;
      pose.position.set(ox+dir*(x*cos(yaw)+z*sin(yaw))*k,oy+y*k,oz+(z*cos(yaw)-x*sin(yaw))*k);
      pose.rotation.set(rx,dir*ry,dir*rz);
      if(yaw)pose.rotateOnWorldAxis(vertical,dir*yaw);
      pose.scale.set(w*k,h*k,d*k); pose.updateMatrix();
      m.setMatrixAt(n,pose.matrix);m.setColorAt(n,tint.setHex(col));
    }
    const shape=key=>(...args)=>part(key,...args);
    const box=shape('box'), lamp=shape('lamp'), ball=shape('ball'), rock=shape('rock'),
      cyl=shape('round'), pine=shape('pine'), peak=shape('peak');
    const shade=(x,z,w,d,y=.015)=>part('shade',x,y,z,w,d,1,0x0f2637,-PI/2);
    function reset() {at();for(const m of Object.values(batches)) m.count=0;}
    function flush() {
      for(const m of Object.values(batches)) {
        m.visible=m.count>0;
        if(!m.visible) continue;
        for(const attr of [m.instanceMatrix,m.instanceColor]) {
          attr.clearUpdateRanges();
          attr.addUpdateRange(0,m.count*attr.itemSize);
          attr.needsUpdate=true;
        }
      }
    }
    function burger(x,y,z,s) {
      for(const [dy,h,c] of [[0,.22,0xe39032],[.13,.08,0x80ae3f],[.23,.15,0x703323],[.32,.08,gold]])
        cyl(x,y+dy*s,z,s*.92,h*s,s*.92,c);
      ball(x,y+s*.39,z,s,s*.43,s,0xffb645);
      for(let j=-1;j<=1;j++) ball(x+s*j*.18,y+s*.59,z,.055*s,.035*s,.1*s,milk);
    }
    function duck(x,y,z,s) {
      ball(x,y+.13*s,z,.47*s,.32*s,.32*s,milk);
      ball(x+.13*s,y+.33*s,z,.27*s,.26*s,.24*s,0x218372);
      box(x+.28*s,y+.31*s,z,.13*s,.055*s,.12*s,gold);
      ball(x+.18*s,y+.36*s,z+.103*s,.045*s,.045*s,.045*s,ink);
    }
    function critter(x,c) {
      ball(x,.26,0,.55,.38,.34,c);ball(x+.19,.45,0,.38,.37,.4,c);
      for(const z of [-.12,.12]) pine(x+.19,.66,z,.15,.2,.14,c);
      for(const a of [-1,1]) cyl(x+a*.17,.12,0,.11,.22,.12,c);
      cyl(x-.33,.45,0,.08,.42,.08,c,0,0,.39);
    }
    function platform(r,t,warn) {
      const len=r.len, a=len/2, c=r.color,deck=TedEngine.deckHeight(r);
      if(r.water) {
        // Broken bands of reflected hull colour and foam move with this platform.
        const surface=-.049-oy;
        shade(0,.065,len+.18,.83,surface);
        for(let n=0;n<4;n++) {
          const wave=sin(t*3+n*2.3+ox);
          part('reflection',wave*.07,surface+.005,.312+n*.049,len*(.92-n*.079),.044,1,c,-PI/2);
          lamp(wave*a*.65,surface+.011,.339+n*.042,.21+.071*n,.008,.019,0x9bedee);
        }
      }
      if(r.key==='crane') {
        box(0,.12,0,len,.23,.83,ink);
        box(0,deck-.03,0,len,.06,.82,c);
        for(const s of [-1,1]) {
          box(s*(a-.14),1.12,-.33,.045,1.82,.045,ink);
          box(s*(a-.14),.16,.418,.23,.14,.022,gold,0,0,.44);
        }
        box(0,2.04,-.33,len,.09,.12,c);
        box(0,2.26,-.33,.11,.4,.11,ink);
      } else if(r.key==='ferry') {
        box(0,.054,0,len,.28,.88,c);
        box(0,deck-.0315,0,len-.08,.063,.88,milk);
        box(-a+.36,.42,-.18,.65,.42,.45,milk);box(-a+.36,.48,-.18,.66,.17,.48,glass);
        cyl(-a+.36,.77,-.18,.18,.35,.18,red);
        for(let i=-1;i<=1;i++) cyl(i,.09,.449,.19,.07,.19,ink,PI/2);
        for(let j=-2;j<=2;j++) box(j*.47+.26,.259,0,.06,.026,.58,0x6fb8c3);
      } else if(r.key==='l'||r.key==='dive') {
        // The trunk is planed flat across the paw span. Its cap and both
        // landing probes share the same local datum, even under water.
        cyl(0,.065,0,.61,len,.7,c,0,0,PI/2);
        part('logDeck',0,deck-.049,0,len,.098,.69,c);
        for(const s of [-1,1]) {
          cyl(s*a,.065,0,.51,.021,.59,0xf1b46a,0,0,PI/2);
          cyl(s*(a+.014),.065,0,.32,.022,.36,0xc27b40,0,0,PI/2);
          cyl(s*a*.66,.065,0,.619,.07,.71,0x774731,0,0,PI/2);
          box(s*a*.66,deck-.043,0,.07,.094,.7,0x774731);
        }
        box(.18,deck+.002,0,len*.55,.008,.062,0xe19854);
        if(r.key==='dive' && warn) {
          // The bubbles break at the waterline even when the wood is hidden.
          const water=-.049-oy,afloat=TedEngine.afloat(r,t);
          if(!afloat && deck>water-.045) {
            box(0,deck+.015,0,len+.02,.015,.73,0x21afb9);
            lamp(sin(t*5)*.4,deck+.026,.17,.59,.009,.033,0x99f5ea);
          }
          for(const side of [-1,1]) {
            for(let i=0;i<3;i++) {
              const f=(t*1.73+i/3+(side+1)*.11)%1;
              const x=side*(a-.36+.12*sin(8*f+i)),y=Math.max(deck,water)+f*.56;
              const d=.085+.093*(1-f);
              ball(x,y,.29,d,d,d,0xc8ffff);
              lamp(x-.021,y+d*.34,.29+d*.28,.049,.033,.043,0xffffff);
            }
            if(afloat) lamp(side*.8,deck+.018,.2,.68,.021,.085,sin(t*16)>0?red:gold);
          }
        }
      } else if(r.key==='i'||r.key==='aBoat'||r.key==='rapid') {
        box(0,deck-.1575,0,len-.29,.315,.67,0xa65d37);
        for (const s of [-1,1]) {
          cyl(0,.17,s*.32,.22,len-.3,.22,c,0,0,PI/2);
          ball(s*(a-.17),.17,0,.45,.3,.85,c);
          box(s*.4,deck-.026,0,.18,.06,.64,milk);
          if(r.key==='aBoat') box(s*.07,.29,s*.29,.07,.05,.85,0x78442c,0,.8);
        }
      } else {
        box(0,.04,0,len,.21,.77,0x865337);
        for(let j=0;j<floor(len*4);j++) box(-a+.14+j*.25,deck-.0425,0,.232,.085,.8,j%2?c:0xe9ae67);
        for(const s of [-1,1]) box(0,.24,s*.28,len,.024,.05,0x875135);
      }
    }
    function human(x,y,c) {
      box(x,y+.21,0,.26,.36,.31,c);
      ball(x,y+.5,0,.31,.35,.32,0xe5aa81);
      ball(x-.028,y+.6,0,.33,.22,.34,0x674632);
    }
    function vehicle(r,t,warn,night=false) {
      const {color:c,len:l}=r,a=l/2;
      const h=r.key==='bus'?'b':r.key==='turn'||r.key==='signal'?'c':r.key;
      const stop=(r.act==='lara'||r.act==='light'||r.duckStop) && TedEngine.signal(r.duckStop||r,t)!=='green';
      const blink=sin(t*14)>0;
      shade(-.04,.06,l*1.1,.86);
      if(h==='trolley') {
        box(0,.16,0,.88,.063,.47,ink);
        box(-.49,.45,0,.058,.68,.54,glass,0,0,.14);
        box(-.53,.799,0,.094,.092,.68,c);
        box(.02,.31,0,.94,.081,.58,0xc3d8dd);
        for(const side of [-1,1]) {
          for(const x of [-.33,.34]) cyl(x,.103,side*.22,.19,.088,.19,ink,PI/2);
          for(let j=-2;j<=2;j++) box(.032+j*.218,.49,side*.27,.036,.37,.04,0xb2cdd7);
          box(.01,.666,side*.27,.98,.052,.055,c);
          ball(.21,.55,side*.11,.29,.38,.32,side<0?gold:0x77ba42);
        }
        box(-.19,.56,0,.29,.48,.28,0x44bdbb,0,0,.16);
        return;
      }
      if(h==='jet') {
        ball(0,.46,0,l,.76,.72,milk);ball(a-.58,.616,0,.57,.36,.625,glass);
        box(-a+.49,.8,0,.56,.89,.1,red,0,0,.41);
        for(const side of [-1,1]){
          box(-.16,.417,side*.5,.75,.1,.97,0xb1cfdb,0,-side*.52);
          box(-a+.48,.57,side*.3,.41,.07,.6,c,0,-side*.48);
          cyl(.06,.319,.63*side,.341,.65,.34,red,0,0,PI/2);
          cyl(.387,.319,.63*side,.26,.032,.26,ink,0,0,PI/2);
          lamp(-.361,.47,side*.935,.115,.073,.113,side<0?red:0x4cffae);
          for(let j=-4;j<=4;j++) ball(j*.25,.651,side*.289,.095,.11,.08,glass);
          box(-a+.48,.92,side*.053,.28,.078,.022,milk);
          box(-a+.48,.92,side*.054,.081,.28,.024,milk);
        }
        return;
      }
      if(h==='turn')lamp(a-.04,.43,-.29,.18,.12,.13,blink?gold:0xfc6a25);
      if (h==='d'||h==='q') {
        for (let j=-1;j<=1;j++) {
          if(h==='d') duck(j*.69,abs(sin(t*9+j))*.045,0,j===1?1.4:1);
          else critter(j*.84,[0xab7451,0x727c8e,0xf8bb59][j+1]);
        }
        return;
      }
      if(h==='e') {
        human(0,.26,c);
        for(const z of [-1,1]) box(0,.16,z*.086,.11,.31,.11,ink,0,0,z*sin(t*9)*.48);
        return;
      }
      if(h==='w') {
        ball(0,.48,0,1.17,.72,.65,milk);ball(-.2,.57,.2,.51,.52,.34,ink);
        box(.52,.73,0,.42,.48,.48,milk);box(.72,.62,0,.22,.23,.44,0xefadac);
        for(const s of [-1,1]) {
          box(.49,.99,s*.21,.11,.14,.09,0xa16a44);
          for(const q of [-1,1]) box(.36*q,.19,s*.2,.14,.37,.13,ink);
        }
        return;
      }
      if (h==='x') {rock(0,.41,0,.96,.87,.85,c,t*3,0,-t*4);return;}
      if (h==='o'||h==='y') {
        cyl(0,.17,0,l,.29,l*.84,c);cyl(0,.325,0,l*.89,.08,l*.75,ink);
        if(h==='y') box(0,.54,0,.62,.48,.61,0xb3abef);
        lamp(0,h==='o'?.39:.79,0,.36,.066,.12,blink?red:gold);return;
      }
      if(h==='mixer'||h==='digger') {
        box(0,.25,0,l-.08,.26,.76,ink);
        const cab=h==='mixer'?a-.38:-.52;
        box(cab,.62,0,.67,.64,.69,c);box(cab,.69,0,.68,.32,.7,glass);
        box(cab,.96,0,.73,.1,.72,c);
        if(h==='mixer') {
          ball(-.36,.71,0,1.52,.97,.95,milk,0,0,-.27);
          for(let n=-1;n<=1;n++) cyl(-.36+n*.28,.71-n*.079,0,.995-.061*abs(n),.15,.98,c,0,0,1.3);
          ball(-.36,.71+.47*sin(t*4),.47*cos(t*4),.19,.108,.108,red);
        } else {
          box(.23,.83,0,.19,.94,.27,c,0,0,-.55);
          box(.74,.93,0,.16,.89,.26,c,0,0,.61);
          box(.967,.526,0,.295,.36,.6,ink,0,0,.4+.21*sin(t*3));
          for(const side of [-1,1]) box(-.21,.18,.34*side,1.73,.31,.2,tyre);
        }
        lamp(cab,1.076,0,.16,.135,.151,blink?gold:red);
      } else if(h==='z'||h==='r'||h==='b') {
        box(0,.5,0,l,.81,.79,c);box(0,.625,0,l+.018,.35,.81,glass);
        box(0,.244,0,l+.02,.1,.81,h==='r'?milk:red);
        for(let x=-a+.14;x<a;x+=.44) box(x,.61,0,.053,.41,.83,c);
        box(0,.937,0,l-.09,.09,.71,milk);
        for(let x=-a+.4;x<a-.23;x+=1.42) box(x,1,0,.4,.07,.44,0x9baab4);
        if(h==='z') for(const x of [-a/3,a/3]) box(x,.55,0,.11,.94,.85,ink);
        if(h==='r') for (let j of [-1,1]) box(.16*j,1.13,0,.055,.46,.05,ink,0,0,j*.83);
      } else if(h==='f'||h==='m') {
        for(const x of [-.34,.34]) {
          cyl(x,.219,0,.4,h==='m'?.19:.082,.4,ink,PI/2);
          cyl(x,.219,0,.27,.21,.27,h==='f'?0xbad6cc:0x647487,PI/2);
          box(x*.73,.38,0,.065,.48,.075,c,0,0,x*1.18);
        }
        box(0,.4,0,.57,.16,.2,c); human(-.09,.48,h==='m'?ink:gold);
        ball(-.11,1.09,0,.36,.22,.34,c);
        box(.29,.61,0,.07,.055,.45,ink);
        return;
      } else if(h==='j') {
        // Last Boarding, boardingSetpieces.cart: flatbed, two axles and three strapped cases.
        box(0,.29,0,l,.19,.67,ink);box(0,.39,0,l,.05,.7,c);
        for(let j=-1;j<=1;j++) {
          box(j*.61,.62,0,.54,.43,.52,[0x32b7bc,red,0x9961cc][j+1]);
          box(j*.61,.62,0,.07,.45,.54,milk);
          box(j*.61,.87,0,.16,.068,.07,ink);
        }
      } else if('ctsvugahpnk'.includes(h)) {
        const car='csp'.includes(h), cab=car?-.04:a-.42;
        box(0,.26,0,l,.27,.74,c);
        box(-.01,.38,0,l*.94,.13,.7,c);
        box(cab,.54,0,car?l*.57:.66,.39,.65,glass);
        if(h!=='s') box(cab,.755,0,car?l*.53:.72,.095,.71,c);
        else {
          box(cab+.32,.57,0,.053,.29,.69,0x8eccde,0,0,.26);
          box(-a+.15,.5,0,.19,.08,.86,ink);
          for(const z of [-.095,.095]) box(a-.22,.458,z,.36,.028,.062,milk);
        }
        if(!car) {
          if(h==='a'||h==='k') {
            box(-.33,.47,0,.72,.41,.65,c);
            box(-.5,.86,.23,.084,.46,.08,ink);
            if (h==='k') for(const z of [-.24,.24]){
              box(a-.16,.62,z,.11,1.18,.086,ink);box(a,.12,z,.46,.07,.075,ink);
            }
          } else {
            box(-.39,.65,0,l-.85,.71,.77,h==='t'?milk:c);
            box(-.39,1.03,0,l-.79,.095,.81,h==='g'?0x44665d:milk);
            if(h==='g') for(let x=-a+.19;x<a-.81;x+=.23) box(x,.68,0,.04,.56,.8,0x47c6ae);
            if(h==='h') for(let j=-1;j<=1;j++) box(-.32,1.12,j*.17,l-.43,.065,.061,0x9aa6b4);
            if(h==='u') burger(-.39,1.17,0,.82);
            if(h==='n') box(a,.23,0,.18,.39,1,0xffa31a,0,-.3,.23);
          }
        }
        if(h==='p') {box(0,.31,0,.69,.23,.756,milk);box(0,.81,0,.25,.04,.64,ink);}
        if('phnk'.includes(h)) for(const z of [-1,1])
          lamp(cab,.871,z*.18,.19,.11,.24,(z>0)===blink?(h==='p'?0x467fff:gold):red);
        const driver={s:'diana',c:'lara',u:'martin'}[h];
        if(driver) {
          const height=h==='s'?.59:.47;
          ball(cab,h==='s'?.68:.575,.24,.36,h==='s'?.41:.274,.36,h==='u'?0x86563e:0x4e342b);
          part(driver,cab,h==='s'?.71:.583,.409,driver==='diana'?.396:.445,height,1,0xffffff,-.54,0,0);
        }
      }
      for(const s of [-1,1]) {
        for(const axle of [-1,1]) {
          const x=axle*(a-.28), big=h==='a' && axle<0;
          const radius=big?.32:.172;
          cyl(x,radius,s*.335,2*radius,.135,2*radius,tyre,PI/2);
          cyl(x,radius,s*.41,1.12*radius,.026,1.12*radius,big?gold:0xbcd0d7,PI/2);
        }
        lamp(a+.012,.31,s*.236,.046,.12,.146,night?0xffffb1:milk);
        lamp(-a-.015,.31,s*.236,.04,stop?.2:.088,.149,stop?0xff1800:0xb1263d);
      }
      if(warn && r.act==='race') for(let j=-1;j<=1;j++) lamp(a+.23,.58,j*.22,.29,.06,.052,gold,0,-j*.55);
    }
    function fish(x,y,z,s=1) {
      ball(x,y,z,.49*s,.31*s,.22*s,0xffbe12);
      pine(x-.26*s,y,z,.316*s,.26*s,.16*s,0xff861b,0,0,-PI/2);
      ball(x+.123*s,y+.064*s,z+.082*s,.06*s,.063*s,.051*s,ink);
      box(x+.03*s,y+.14*s,z,.156*s,.1*s,.044*s,0xff9218,0,0,-.34);
    }
    function bowl(x,y,z,done) {
      const c=done?0x67a481:red;
      shade(x,z,1,.82,y+.025);cyl(x,y+.17,z,.88,.32,.82,c);
      cyl(x,y+.32,z,.94,.095,.87,milk);cyl(x,y+.375,z,.77,.05,.71,0x783835);
      if(!done) for(let i=0;i<12;i++) ball(x+.24*sin(i*2.4),y+.439+(i%3)*.032,z+.22*cos(i*2.4),.22,.16,.19,i%2?0xb3632e:0xe0984d);
      ball(x,y+.16,z+.405,.17,.108,.04,milk);
      for(let i=-1;i<=1;i++) ball(x+i*.081,y+.238-abs(i)*.025,z+.406,.049,.059,.041,milk);
    }
    return {at,box,ball,cyl,shade,peak,lamp,rock,pine,reset,flush,vehicle,platform,duck,fish,bowl,burger,critter};
  }
  root.TedWorkshop=workshop;
})(window);

