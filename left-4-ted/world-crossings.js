'use strict';
// Baukörper und Wege der Querstrassen. Die Grundflächen kommen aus world.js.
// Die Schilder stehen in der Welt und bleiben auch im Koop an derselben Stelle.
L4.crossing=function crossing(q,kit){
  const {map,rand,B,O,R,C,ring,T,G,S,shadow,pool,glow,lamp,backup,splinters,clock,rail,windowBay,stoneTree,pine}=kit;
  const {x,y,z,w,d,front,back,inside,opening,bend:b}=q;
  const {theme,entry,leave,sign,loop,span}=b;
  const pi=Math.PI,Q=pi/2,side=[-1,1];
  const steel='#697679',dark='#263137',black='#131d22',red='#af4132',rust='#884937',
    ivory='#dbd4bd',gold='#d89c44',wood='#73513a',glass='#22394a',sea='#266661',
    lit='!#ffcf8d',neon='!#c6f6ff',snow='#c2d4dd';
  const oneOf=(...k)=>k.includes(theme);
  const alpine=oneOf('barn','lodge','rocks','sawmill','lift');
  const roof=oneOf('cooling','solar');
  const village=oneOf('bakery','arcades','market','lodge','barn');
  const shop=oneOf('bakery','boutique','arcades','lodge','lift');
  const hospital=oneOf('isolation','firstaid');
  const industrial=oneOf('control','dynamos','cooling','fans','silos');
  const trans=oneOf('tram','bus','wash','garages','parking','luggage','freight');
  const tint=hospital||oneOf('market','wash')?sea:industrial?gold:alpine?wood:oneOf('tram','bakery')?red:'#35607a';
  const tone=theme==='market'?'#91dfe9':alpine||village?'#ffb769':industrial?'#ffa666':'#b9e6fa';
  const shopNames={bakery:'BÄCKEREI  /  MEIER',arcades:'GERBEREI  1897',boutique:'ATRIUM  •  WEST',lift:'SKI  /  SERVICE',lodge:'ALPENBAD'};
  const names={parking:'P  •  DECK B',bus:'RIED MOBIL',wash:'AUTOWÄSCHE',garages:'MIETBOX',tram:'LINIE  8',freight:'FRACHT',luggage:'GEPÄCK'};
  const ceiling=6.35,top=inside?ceiling:roof?1.35:alpine?2.24:3.68;
  // Die Querverbindungen haben eigene Randbebauung und Beleuchtung.
  for(const s of side){
    const u=x+s*w/2;
    if(roof)G(u,y,z,Q,()=>rail(0,0,0,d,1.24,steel));
    else if(alpine){
      B(u+s*4,y-.3,z,8,1.1,d,snow);
      for(let j=1.6;j<d-1;j+=2.1){
        R(u+s*.85,y+.6,front-j,2.23,2+rand()*2,3.9,'#536467',rand());
        if(j%4<2)pine(u+s*2.4,y,front-j,6.2+rand()*6);
      }
    }else G(u+s*.17,y,z,-s*Q,()=>{
      B(0,top*.5,0,d,top,.33,inside?'#90a19d':'#786c62');
      B(0,.57,.19,d,1.14,.08,dark);B(0,1.24,.22,d,.095,.08,tint);
      for(let a=-d/2+1.9;a<d/2;a+=3.5){
        B(a-1.68,top/2,.25,.18,top,.29,steel);
        if(!industrial)windowBay(a,2.29,.19,2.25,1.39,village,rand()<.31);
        else for(let j=0;j<7;j++)B(a,1.56+j*.19,.25,2.6,.13,.17,dark,0,.35);
      }
    });
    if(!inside&&!alpine&&!roof){
      for(let j=0;j<3;j++){
        const h=6+rand()*(village?9:16),v=front-d*(j+.5)/3;
        G(u+s*6.65,y,v,-s*Q,()=>{
          B(0,h/2,0,d/3-.3,h,10,village?'#95674d':'#465962');
          for(let l=4.7;l<h-1.1;l+=2.86)for(const a of side)windowBay(a*1.53,l,5.08,1.89,1.5,village,rand()<.28);
          B(0,h,0,d/3+.2,.21,10.6,dark);
        });
      }
    }
  }
  if(inside){
    B(x,y+ceiling+.1,z,w+.3,.23,d,dark);
    for(let j=2;j<w;j+=4.8){
      const u=q.left+j;
      B(u,y+ceiling-.26,z,.28,.47,d,steel);
      for(const s of side){
        const v=z+s*(d*.5-2.5);
        T([u,y+6,v],[u,y+4.75,v],.03,steel);
        if((hospital||theme==='boutique'||theme==='parking')&&(Math.floor(j/4.8)+(s>0?1:0))%4===1)backup(u,y+4.7,v);
        else lamp(u,y+4.7,v,hospital?'#87daed':tone,5.45);
      }
    }
    for(const s of side)for(const a of [front,back])B(x,y+5.38,a+s*.061,w,2.1,.18,'#4d6065');
    if(industrial)for(let j=0;j<4;j++)C(x,y+5.71,z+j*.51,.18,w,j%2?rust:steel,'x');
  }
  // Die warm beleuchtete Arkade und der freie Weg treffen hinter dem
  // Gebäudekern zusammen. Die Stützen sitzen am Baukörper, nie im Laufweg.
  function retail(length,h,n){
    const count=Math.max(1,Math.floor(length/3.45)),unit=length/count;
    for(let j=0;j<count;j++){
      const at=-length/2+(j+.5)*unit;
      const broken=(n+j+map.level)%4===1&&!oneOf('lift','lodge');
      B(at,1.53,.05,unit-.23,2.36,.145,broken?black:glass);
      for(const s of side){
        B(at+s*(unit*.5-.13),1.62,.15,.19,3.24,.27,ivory);
        B(at+s*unit*.224,1.52,.15,.058,2.44,.1,dark);
      }
      if(broken){
        B(at,1.48,.19,unit-.39,.19,.09,wood,0,0,.27);
        B(at,1.31,.21,unit-.41,.18,.09,wood,0,0,-.17);
        splinters(at,.8,14);
        for(const s of side){
          B(at+s*unit*.32,.42,.16,unit*.23,.11,.062,'#a4c4c4',0,0,s*.18);
          B(at+s*unit*.38,2.58,.16,unit*.12,.11,.037,'#a6c6ca',0,0,-s*.28);
        }
      }else{
        B(at,1.1,.18,unit-.37,.081,.21,ivory);
        for(let m=-2;m<=2;m++){
          const u=at+m*unit*.145;
          if(theme==='bakery')O(u,1.29,.23,.44,.23,.27,gold,m*.15);
          else if(theme==='lift'){
            const c=[red,ivory,gold,'#548cc4','#3a9485'][m+2],a=(m-1)*.056;
            B(u,1.33,.27,.15,2.04,.08,c,0,0,a);
            B(u,1.43,.34,.16,.22,.07,black,0,0,a);
            B(u+.09*Math.sin(a),1.17,.35,.16,.13,.06,ivory,0,0,a);
          }else if(theme==='boutique'){
            const c=[red,gold,'#987dac',sea,ivory][m+2];
            T([u,2.21,.22],[u,2.01,.23],.022,steel);
            B(u,1.67,.26,.32,.74,.09,c);
            for(const s of side)B(u+.19*s,1.87,.26,.14,.34,.09,c,0,0,s*.37);
          }else if(theme==='lodge'){
            B(u,1.71,.23,.46,1.75,.053,m%2?wood:lit);
            B(u,1.79,.33,.49,.079,.09,wood);
          }else{C(u,1.45,.25,.129,.59,m%2?wood:tint);C(u,1.78,.25,.052,.18,ivory);}
        }
      }
      const tintLamp=theme==='boutique'?[neon,'!#ffa478','!#bd97db'][j%3]:lit;
      B(at,2.47,.17,unit-.39,.07,.04,broken?steel:tintLamp);
      if(!broken&&j%2===0)pool(at,.41,3.58,tintLamp.slice(1),.69);
      if(theme==='boutique')B(at,2.21,.23,unit-.2,.055,.067,steel);
      if(theme==='lodge'){
        B(at,4.68,.58,unit,.19,1.32,wood);
        for(let k=0;k<10;k++)B(at+(k-4.5)*unit/10,5.25,1.13,unit*.078,1.17,.16,wood);
        B(at,5.86,1.1,unit,.19,.32,snow);
      }
      if(h>6&&!inside)for(let l=5.53;l<h-.68;l+=2.65)windowBay(at,l,.05,1.41,1.7,true,j%3===0);
    }
    const strips=theme==='boutique'?0:Math.ceil(length/.49);
    for(let j=0;j<strips;j++){
      const u=(j+.5)*length/strips-length*.5,c=j%2?tint:ivory;
      B(u,3.18,.89,length/strips+.01,.065,1.83,c,0,.26);
      B(u,2.86,1.74,length/strips+.01,.26,.067,c);
    }
    if(theme==='boutique'){
      B(0,3.03,.26,length,.58,.54,dark);
      B(0,3.31,.54,length,.067,.09,neon);
      for(const s of side)B(s*length*.41,4.44,.18,.28,2.25,.21,tint);
      if(length>6)S(0,3.01,.55,length*.66,.42,'WARENLIFT   /   VIA DISCOUNT','#185c54','#bcffe5');
    }
    S(0,3.85,.14,length*.85,.74,shopNames[theme],tint,ivory);
  }
  function shutter(length,n){
    const count=Math.max(1,Math.floor(length/4.8)),unit=length/count;
    for(let j=0;j<count;j++){
      const at=(j+.5)*unit-length/2;
      B(at,1.72,.06,unit-.41,3.37,.17,black);
      if(theme==='wash'){
        // Die Rollbürsten sitzen in der Torlaibung, nicht in der Fahrspur.
        B(at,1.74,.09,unit-.76,3.13,.19,glass);
        B(at,.49,.19,unit-.67,.79,.12,sea);
        for(const s of side){
          const u=at+s*(unit/2-.61);
          C(u,1.62,.15,.055,3.12,steel);
          for(let k=0;k<11;k++)C(u,.33+k*.245,.14,.247,.232,k%4<2?'#319ea1':ivory);
          B(u+s*.302,1.73,.22,.101,3.28,.082,neon);
        }
        B(at,3.02,.19,unit-1.45,.32,.24,sea);
        for(let k=-2;k<=2;k++)C(at+k*(unit-1.94)*.2,2.81,.19,.067,.13,steel);
      }else if(theme==='luggage'){
        for(let i=0;i<6;i++)for(let k=0;k<3;k++){
          const a=at+(i-2.5)*(unit-.53)/6;
          B(a,.69+k,.2,(unit-.66)/6,.935,.16,(i+k)%5?tint:steel);
          B(a,.79+k,.31,.18,.066,.09,ivory);
        }
      }else{
        for(let k=0;k<15;k++)B(at,.17+k*.205,.18,unit-.63,.191,.11,k===10?glass:theme==='freight'?rust:steel,0,.075);
        for(const s of side){
          const u=at+s*(unit/2-.23);
          B(u,.81,.28,.23,1.62,.23,gold);
          for(let k=0;k<3;k++)B(u,.34+k*.45,.41,.23,.22,.048,black);
        }
      }
      B(at,3.46,.26,unit,.27,.56,tint);
      B(at,3.31,.36,1.47,.06,.22,neon);
      S(at,2.41,.29,unit*.68,.41,names[theme]+'   0'+(n*count+j+1),dark);
    }
    if(oneOf('tram','bus','wash'))B(0,4.41,1.21,length,.34,2.75,tint);
  }
  function vents(length,n){
    const count=Math.max(1,Math.floor(length/3.6));
    for(let j=0;j<count;j++){
      const u=(j+.5)*length/count-length*.5;
      C(u,2,.09,1.41,.18,dark,'z');ring(u,2,.26,1.34,steel);
      for(let k=0;k<8;k++){
        const a=pi*k/4;
        B(u+Math.cos(a)*.69,2+Math.sin(a)*.69,.22,1.08,.29,.12,'#53646e',0,0,a+.36);
      }
      C(u,2,.34,.33,.22,tint,'z');
      for(let k=-4;k<=4;k++)B(u,2+k*.25,.46,2.59,.033,.035,black);
      S(u,.41,.08,2.5,.4,'SEKTOR '+(n+1)+'  /  '+(j+1),black,gold);
    }
  }
  // Offene Halle mit Oberlicht. Die Binder überspannen beide Laufwege,
  // Stützen stehen nur im Kühlhaus und in den Theken.
  function fishHall(){
    const marine='#17495a',ice='#ccedf0',aqua='!#66e6e8',tile='#88bbc0';
    for(const s of side){
      B(x,y+5.84,z+s*6.1,w,.15,10.1,marine,0,s*.215);
      B(x,y+6.84,z+s*1.22,w,.23,.19,steel);
      B(x,y+4.78,z+s*10.89,w,.28,.28,steel);
    }
    for(let i=0;i<=8;i++){
      const a=q.left+.24+(w-.48)*i/8;
      B(a,y+4.59,z,.21,.21,d,steel);
      for(const s of side){
        T([a,y+4.65,z+s*10.86],[a,y+6.99,z],.112,steel);
        for(let j=0;j<4;j++){
          const t=j*2.4;
          T([a,y+4.59,z+s*(t+2.4)],[a,y+6.79-t*.215,z+s*t],.062,tile);
        }
        if(i%2)lamp(a,y+4.44,z+s*7.73,tone,5.4);
      }
    }
    const [cold,...stands]=b.masses;
    G(cold.x,y,cold.z,0,()=>{
      const {w,d,h}=cold;
      shadow(0,0,w+.5,d+.5,0,.8);
      B(0,h/2,0,w,h,d,tile);B(0,.5,0,w+.07,1,d+.07,marine);
      B(0,h-.36,0,w+.09,.73,d+.09,sea);
      for(const s of side){
        G(0,0,s*d/2,s===1?0:pi,()=>{
          S(0,h-.36,.062,3.94,.61,'KÜHLHAUS   /   −18 °C',marine,ice);
          B(0,1.39,.065,2.43,2.78,.1,steel);
          B(0,1.38,.139,.05,2.72,.05,dark);
          for(const e of side){
            B(e*.16,1.23,.161,.09,.58,.08,ivory);
            B(e*2.67,2.27,0,.18,4.54,.17,steel);
          }
        });
        G(s*w/2,0,0,s*Q,()=>{
          B(0,1.94,.073,d-.22,.152,.107,sea);
          for(const e of side){
            const u=e*3.69;
            B(u,2.25,.13,1.87,1.94,.26,marine);
            C(u,2.25,.27,.72,.1,black,'z');
            for(let j=0;j<3;j++)B(u,2.25,.33,1.36,.157,.052,steel,0,0,j*pi/3);
            ring(u,2.25,.37,.72,ivory);
          }
          if(s===sign)S(0,2.39,.198,4.72,.87,'FISCHMARKT',marine,ice);
        });
      }
    });
    for(const [i,m] of stands.entries())G(m.x,y,m.z,0,()=>{
      const {w,d,h}=m,accent=[sea,'#ad5032',marine,'#266791'][i];
      const count=Math.floor(w/1.14),unit=(w-.31)/count;
      shadow(0,0,w+.35,d+.51,0,.75);
      B(0,.44,0,w-.1,.88,d-.1,marine);
      B(0,.54,0,w-.06,.46,d-.06,accent);
      B(0,.94,0,w,.24,d,steel);
      B(0,h-.12,0,w-.1,.096,d-.13,ice);
      for(const s of side){
        B(0,.83,s*(d/2-.041),w,.051,.079,aqua);
        B(s*(w/2-.13),2.74,0,.09,3.54,.09,steel);
        B(0,h-.098,s*(d/2-.042),w,.195,.085,tile);
        S(0,.54,s*(d/2-.019),2.09,.42,'STAND  0'+(i+1),marine,ice,s===1?0:pi);
      }
      // Gestreifte Markisen, Sortentafeln und Fisch auf Eis.
      for(let j=0;j<count*2;j++){
        const c=j%2?accent:ivory,u=(j+.5-count)*unit/2;
        B(u,3.25,0,unit/2,.112,d+.34,c);
        for(const s of side)B(u,3.07,s*(d/2+.13),unit/2,.33,.09,c);
      }
      for(const s of side){
        const name=['FORELLEN','LACHS','ZANDER','FELCHEN'][i];
        S(0,3.29,s*(d/2+.19),3.26,.69,name,marine,ice,s===1?0:pi);
      }
      lamp(0,3.11,0,tone,4.1);
      for(let j=0;j<count;j++){
        const u=(j+.5-count/2)*unit;
        B(u-unit/2,h-.09,0,.048,.155,d-.13,steel);
        for(let k=-2;k<=2;k++)G(u,1.124,k*.472,(j+k)*.12,()=>{
          const c=i===1?'#db8d67':j%2?'#597c84':'#768e9a';
          O(.063,0,0,.792,.11,.263,c);
          for(const e of side)B(-.333,0,e*.069,.196,.052,.121,c,e*.68);
          O(.28,.044,0,.044,.04,.044,black);
        });
      }
    });
    for(const s of side){
      const a=b.crossing,v=z+s*5.35;
      B(a,y+3.22,v,4.21,.99,.15,marine);
      S(a,y+3.22,v+s*.084,4.05,.87,'FISCHMARKT',marine,ice,s===1?0:pi);
      for(const e of side)B(a+e*1.88,y+4.11,v,.059,.94,.059,steel);
      B(a,y+2.71,v,4.19,.063,.161,aqua);
    }
  }
  if(theme==='market')fishHall();
  else for(const [i,m] of b.masses.entries()){
    const h=inside?ceiling:theme==='solar'?2.18:theme==='rocks'?2.54:village?7.2+2.58*i:m.h+1;
    const c=theme==='bakery'?'#a1533a':theme==='arcades'?'#b48c73':hospital?'#b5c9c5':alpine?wood:industrial?'#56636b':'#83776e';
    shadow(m.x,m.z,m.w+.45,m.d+.52,0,.71);
    if(theme==='rocks'){
      B(m.x,y+.82,m.z,m.w,1.67,m.d,'#434d51');
      for(let j=0;j<19;j++){
        const u=m.x+(rand()-.5)*(m.w-2.7),v=m.z+(rand()-.5)*(m.d-2.7),a=rand()*3;
        R(u,y+1.2,v,3.6,2+rand()*4,3.6,'#626e6c',a);
        if(j%3===1)pine(u,y+1.4,v,6+rand()*7);
      }
      continue;
    }
    if(alpine)for(const s of side){
      for(let j=1.25;j<m.w;j+=2.51)O(m.x-m.w*.5+j,y-.074,m.z+s*m.d*.5,3.42,.73,1.58,snow,j*.076);
      for(let j=1.47;j<m.d;j+=2.71)O(m.x+s*m.w*.5,y-.091,m.z-m.d*.5+j,1.27,.81,3.42,snow,j*.018);
    }
    B(m.x,y+h/2,m.z,m.w,h,m.d,c);
    B(m.x,y+.31,m.z,m.w+.13,.62,m.d+.13,dark);
    B(m.x,y+h,m.z,m.w+.49,.27,m.d+.49,alpine?snow:dark);
    if(alpine||oneOf('arcades','bakery')){
      const r=m.w<m.d;
      G(m.x,y+h,m.z,r?0:Q,()=>{
        const width=Math.min(m.w,m.d),depth=Math.max(m.w,m.d);
        for(const a of side)B(width*a*.25,.56,0,width*.58+.54,.28,depth+.95,alpine?snow:rust,0,0,-a*.32);
        B(0,.4,0,width*.64,.97,depth-.03,wood);
        B(-width*.26,1.1,depth*.28,.86,3.64,.89,rust);
      });
    }else if(industrial&&!inside){
      const count=Math.max(1,Math.floor(m.d/4.4));
      for(let j=0;j<count;j++){
        const v=m.z+m.d*((j+.5)/count-.5),r=Math.min(2,m.w*.4),height=theme==='silos'?8:3;
        C(m.x,y+h+height*.5,v,r,height,'#899296');
        for(let k=0;k<=3;k++)C(m.x,y+h+k*height/3,v,r+.04,.16,k===3?red:steel);
        C(m.x,y+h+height+.13,v,r*.76,.16,black);
      }
    }else if(theme==='solar'){
      for(let j=0;j<4;j++){
        const v=m.z+(j-1.5)*m.d/4;
        B(m.x,y+h+.84,v,m.w-.38,.15,m.d/4.4,'#213f66',0,.33);
        for(let k=-4;k<=4;k++)B(m.x+k*m.w/10,y+h+.92,v,.043,.052,m.d/4.4,steel,0,.33);
      }
    }
    for(const s of side)for(const lateral of [true,false]){
      const length=lateral?m.d:m.w;
      const u=m.x+(lateral?s*m.w/2:0),v=m.z+(lateral?0:s*m.d/2);
      // Die Kontaktfuge der zwei Flügel bildet keine Schaufensterfront.
      if(b.form==='court'&&lateral&&s===(i===0?sign:-sign))continue;
      G(u,y,v,lateral?s*Q:s<0?pi:0,()=>{
        if(shop)retail(length,h,i);
        else if(trans)shutter(length,i);
        else if(hospital){
          B(0,1.15,.11,length,.27,.12,sea);
          B(0,3.6,.13,length,.24,.21,red);
          const n=Math.max(1,Math.floor(length/3.7));
          for(let k=0;k<n;k++){
            const a=(k+.5)*length/n-length*.5;
            windowBay(a,2.19,.11,2.14,1.19,false,k%2===0);
            for(let j=-3;j<=3;j++)B(a,2.19+j*.14,.35,2.12,.062,.045,steel,0,.16);
            B(a,.72,.22,.16,.56,.11,red);B(a,.72,.22,.56,.16,.11,red);
          }
          S(0,3.29,.2,length*.76,.56,theme==='firstaid'?'NOTFALL  /  144':'ISOLATION  •  B',red);
        }else if(industrial)vents(length,i);
        else if(theme==='solar'){
          for(let k=0;k<3;k++)B(0,.61+k*.51,.12,length,.14,.21,steel);
        }else{
          for(let j=.2;j<length;j+=.32)B(j-length*.5,h*.49,.06,.29,h*.98,.08,j%1>.5?wood:'#855838');
          B(0,2.68,.18,length,.23,.27,dark);
          for(let j=-length/2+1.5;j<length/2;j+=3.11){
            for(let k=0;k<2;k++)T([j-1.35,.32+k*2.21,.24],[j+1.35,2.53-k*2.21,.24],.096,'#bc855e');
            if(h>5)windowBay(j,4.31,.17,1.38,1.28,true,j>0);
          }
        }
      });
    }
    if(!inside){
      const h2=shop?3.9:3.68;
      for(const s of side){
        const a=m.x+s*m.w*.42,v=m.z-sign*m.d*.48;
        B(a,y+h2+.51,v,.13,1.23,.12,steel);
        if(!shop)lamp(a,y+h2,v,tone,5.8);
      }
    }
  }
  if(b.crossing!=null&&theme!=='market'){
    const v=b.crossing;
    B(v,y+4.07,z,5.28,.16,d-8.6,steel);
    for(const s of side){
      const a=z+s*(d*.5-4.25);
      B(v,y+3.98,a,5.23,.38,.24,tint);
      S(v,y+3.74,a+s*.18,4.16,.63,'DURCHGANG',dark,ivory,s===1?0:pi);
      for(const t of side)B(v+t*2.29,y+1.97,a,.16,3.94,.17,steel);
      lamp(v,y+3.79,z+s*3.7,tone,4.8);
      for(const dir of side){
        B(v+dir*2.27,y+2.16,a+s*.12,.097,2.76,.084,'!#8ef1ce');
        pool(v+dir*1.76,a+s*.27,3.62,'#4ccea6',.47,.5);
      }
    }
    for(let j=-4;j<=4;j++)B(v,y+.025,z+j*.83,2.61,.029,.26,ivory);
  }
  // Ortsmarken über dem Dach und am Rand des Weges.
  if(oneOf('tram','bus','arcades','bakery')){
    const m=b.masses[0],u=m.x-sign*(m.w*.5-1.56),v=m.z+m.d*.5-1.58;
    G(u,y,v,-sign*Q,()=>{
      const h=village?10.7:7.3;
      B(0,h*.5,0,2.35,h,2.35,village?'#a26f50':tint);
      B(0,h,0,2.86,.29,2.86,dark);C(0,h+1.44,0,1.85,3.14,dark,'y','cone');
      clock(0,h-1.56,1.2,.97);
    });
  }
  if(theme==='lift'){
    for(const a of side)C(x,y+8.4,z+a*1.38,.058,w+9,black,'x');
    for(const a of side){
      const u=x+a*6;
      B(u,y+6.32,z,3.37,2.52,2.13,a===1?red:gold);
      B(u,y+6.67,z,3.46,1.18,2.21,glass);B(u,y+7.64,z,3.58,.19,2.3,ivory);
      for(const s of side)T([u+s,y+7.7,z],[u,y+8.47,z],.067,steel);
    }
  }
  if(oneOf('control','dynamos','luggage','isolation','parking')){
    for(const h of [.5,2.9])B(x,y+h,back+.26,w,.22,.12,tint);
  }
  // Ein durchgehender Randstreifen markiert die Anlagen. Die zweite Spur
  // am Inselblock hat eine eigene Farbe und eigenen Nachschub.
  const lineColor=alpine?'#937658':hospital?'#248773':village?'#c1ab80':gold;
  function stripe(a,c,color){
    const dx=c.x-a.x,dz=c.z-a.z,len=Math.hypot(dx,dz);
    const n=Math.ceil(len/2.3);
    for(let k=0;k<n;k++){
      const f=(k+.5)/n;
      B(a.x+dx*f,y+.016,a.z+dz*f,.096,.014,len/n*.71,color,Math.atan2(dx,dz));
    }
  }
  const start={x:entry,z:front-.21},end={x:leave,z:back+.21};
  if(!alpine&&!village)for(const [idx,path] of (b.lanes||[b.guide]).entries()){
    const a=[start,...path,end];
    for(let j=0;j<a.length-1;j++)stripe(a[j],a[j+1],idx?'#d5dddd':lineColor);
  }
  const arrow=sign===1?'→':'←',ret=sign===1?'←':'→';
  const label=opening.label.toUpperCase();
  function board(u,v,angle,text){
    G(u,y,v,angle,()=>{
      B(0,2.73,0,4.19,.91,.14,dark);
      S(0,2.73,.09,4.04,.79,text,'#13594f',map.level===10?'#b9e6cf':'#fff2ce');
      B(0,3.19,.09,3.97,.056,.08,map.level===10?'!#8dc7bd':neon);
      for(const s of side)B(s*1.89,3.76,0,.066,1.13,.092,steel);
      B(0,4.29,0,4.31,.094,.17,steel);
      for(const s of side){
        T([s*2.04,4.26,0],[s*2.04,3.18,-.66],.058,steel);
        if(!inside)B(s*2.04,2.13,-.53,.083,4.28,.08,dark);
        else B(s*2.04,5.28,0,.058,2.1,.058,steel);
      }
    });
    pool(u,v,3.76,'#71e8c1',.5);
  }
  const closed=loop&&map.barrier;
  if(closed)L4.detour(q,kit);
  // In der Umleitung eng gesetzte Pfeile auf dem offenen Ast. Ohne
  // Sperre markieren wenige Pfeile beide Gassen und die Gegenkehren.
  function arrows(route,lane){
    const color=theme==='boutique'?(lane?neon:lit):closed?'!#a1f8d8':'!#a1d2be';
    for(let i=1;i<route.length;i++){
      const p=route[i-1],t=route[i],dx=t.x-p.x,dz=t.z-p.z;
      const n=Math.ceil(Math.hypot(dx,dz)/(closed?2.12:6.4));
      for(let j=0;j<n;j++){
        const k=(j+.5)/n;
        G(p.x+dx*k,y+.039,p.z+dz*k,Math.atan2(dx,dz),()=>{
          for(const e of side){
            B(e*.22,0,0,.73,.017,.259,black,e*.638);
            B(e*.22,.014,0,.634,.017,.138,color,e*.638);
          }
        });
      }
    }
  }
  if(closed)arrows(b.guide.filter((p,i)=>i!==(closed.lane?1:3)),1-closed.lane);
  else if(loop)b.lanes.forEach((path,i)=>arrows(path.slice(1,-1),i));
  else arrows([start,...b.guide]);
  if(theme==='boutique'){
    // Aus dem Treppenhaus führt der kurze Weg geradeaus zum Gewehr.
    // Die breitere hintere Passage hat Deckung und den Verbandskasten.
    const a=entry+sign*4.12;
    G(a,y,front-4.42,-sign*Q,()=>{
      B(0,3.15,0,5.79,1.35,.185,black);
      B(0,3.14,.103,5.72,.054,.022,steel);
      for(const n of side){
        C(n*2.26,5.04,0,.025,2.64,steel);
        B(n*2.807,3.461,.107,.075,.53,.018,lit);
        B(n*2.807,2.82,.107,.075,.53,.018,neon);
      }
      S(0,3.463,.112,5.3,.562,closed?.lane===0?'NACHSCHUB    /    UMWEG  →':'↑    NACHSCHUB    /    MINI-14','#87421f','#ffdda8');
      S(0,2.824,.112,5.3,.562,closed?.lane===1?'↑  DECKUNG   /   VIA SHOP':'SCHUSSPOSITION    →','#164a54','#ccfbff');
      S(0,3.14,-.12,5.33,.77,'ROLLTREPPE    /    EG',dark,ivory,pi);
    });
    const near=front-1.386,far=back+1.406;
    const kit=entry+sign*span*.57,ammo=entry+sign*span*.403;
    for(const n of side){
      const supply=n===1,u=supply?ammo:kit,v=supply?near:far;
      const c=supply?'#eb9535':'#65ccdf',strip=supply?lit:neon;
      G(u,y,supply?front-.364:back+.376,supply?pi:0,()=>{
        B(0,1.431,0,4.42,1.72,.1,dark);
        S(0,1.818,.064,4.074,.53,supply?'MUNITION   /   GEWEHR':'SANITÄT   /   DECKUNG',supply?'#91461f':'#1f5659');
        for(const k of side){
          B(k*2.114,1.338,.08,.067,1.49,.069,strip);
          for(let i=0;i<3;i++)B(k*(.743+i*.407),1.1,.064,.063,.39,.038,ivory,0,0,k*.59);
        }
        B(0,1.022,.076,1.139,.12,.041,strip);
        if(!supply)B(0,1.022,.08,.119,.664,.041,strip);
        B(0,2.312,.11,4.36,.093,.29,strip);
      });
      pool(u,v,4.31,c,.8);
      glow(u,y+.461,v,1.88,c,0,.31);
      for(const s of side){
        B(u+s*1.976,y+.023,v,.078,.021,1.763,c);
        B(u,y+.023,v+s*.854,4.01,.021,.063,c);
      }
    }
  }
  if(loop){
    const m=b.masses[0];
    if(theme!=='boutique'){
      const pointer=closed?(closed.lane?arrow:ret):'↔';
      board(entry+sign*4.77,m.z,-sign*Q,pointer+'   '+label);
    }
    board(entry,back+.55,0,closed?.lane===1?'GESPERRT   /   ZURÜCK':arrow+'   '+label);
    board(leave+sign*5.63,front-3.3,-sign*Q,ret+'   '+label);
  }else{
    board(entry,back+.53,0,arrow+'   '+label);
    board((b.masses[0].x+b.masses[1].x)/2,front-.53,pi,ret+'   '+label);
    board(b.masses[1].x-sign*2.66,back+3,-sign*Q,arrow+'   '+label);
  }
  for(const u of [entry,leave]){
    for(const v of [front-2.6,back+2.6])pool(u,v,6.4,tone,.68);
  }
};

// Der geschlossene Körper kommt direkt aus der Kollisionsliste. Seine
// Vorder- und Rückseite sind aus beiden Laufrichtungen als Sperre markiert.
L4.detour=function(q,{map,B,O,C,T,G,S,shadow,pool,glow}){
  const {lane,form,index}=map.barrier,b=map.blocks[index],{x,y,z,h}=b;
  const {entry,sign,theme}=q.bend,side=[-1,1],pi=Math.PI,Q=pi/2;
  const steel='#677781',edge='#b8c0b7',dark='#28363c',black='#121d21',
    red='#ae3c2d',white='#dfd6ba',amber='#f4a53d',glowRed='!#ff543b',mint='!#a1f8d8';
  const width=b.d,depth=b.w,front=depth/2;
  const tram=form==='tram',wood=form==='timber',shutter=form==='shutter',
    seal=form==='isolation',container=form==='container';
  // Auf beiden Seiten am Material und an der Kennung erkennbar.
  const location={
    bakery:['#864734','BACKSTUBE'],solar:['#224471','PV   /   400 V'],lift:['#9a4226','PISTE   03'],
    market:['#1d6579','KÜHLZONE'],wash:['#217069','WASCHBOX'],boutique:['#713357','GALERIE W']
  }[theme];
  const paint=location?.[0]||(tram?'#963426':wood?'#66462e':seal?'#477573':'#913d2c');
  shadow(x,z,depth,width,0,.93);
  G(x,y,z,-sign*Q,()=>{
    // Ein geschlossener Kasten hinter allen Blechen, auch unter dem Wagen
    // und zwischen den Stämmen. Kein sichtbarer Durchschuss in den Gassen.
    B(0,h*.5,0,width-.025,h,depth-.24,wood?'#442b1f':black);
    for(const a of side){
      B(a*(width*.5-.059),h*.5,0,.118,h,depth,wood?'#805638':steel);
      B(0,a===1?h-.067:.067,0,width,.134,depth,wood?'#705339':dark);
    }
    for(const a of side)G(0,0,0,a===1?0:pi,()=>{
      const turn=(lane?1:-1)*sign*a>0?'→':'←';
      if(tram){
        B(0,1.813,front-.124,width-.042,2.441,.129,paint);
        B(0,2.324,front-.073,width-.05,1.124,.066,white);
        B(0,1.411,front-.049,width-.074,.091,.048,white);
        B(0,2.967,front-.05,width-.096,.11,.076,edge);
        const n=width>6?6:4,unit=(width-.35)/n;
        for(let i=0;i<n;i++){
          const px=(i+.5-n*.5)*unit,door=i===1||i===2;
          if(door){
            B(px,1.666,front-.048,unit-.025,2.346,.045,dark);
            B(px,.934,front-.021,unit-.14,.743,.027,red);
            for(const e of side)B(px+e*(unit/2-.065),1.666,front-.014,.038,2.226,.021,amber);
          }
          B(px,2.273,front-.031,unit-.117,.873,.057,black);
          B(px,2.274,front-.017,unit-.199,.768,.029,door?'#2f444c':'#384957');
          B(px,2.524,front-.006,unit-.137,.034,.012,edge);
          if(i===0||i===n-1)for(let j=0;j<3;j++){
            T([px-.345+j*.16,2.371,front-.002],[px-.193+j*.16,2.174,front-.002],.009,edge);
          }
        }
        for(const e of side){
          const u=e*width*.296;
          C(u,.425,front-.141,.408,.236,black,'z');C(u,.425,front-.036,.256,.063,steel,'z');
          C(u,.425,front-.017,.119,.034,dark,'z');
          B(e*(width/2-.187),.811,front-.021,.162,.173,.041,glowRed);
          B(e*(width/2-.181),.552,front-.022,.229,.146,.041,dark);
        }
        S(width*.254,2.278,front+.001,1.538,.387,'8   /   DEPOT',black,'#ffbb6b');
        for(let i=0;i<5;i++)B(-width*.398,.857+i*.078,front-.024,.496,.046,.049,dark);
      }else if(wood){
        // Quer verladenes Rundholz, zusammengehalten von zwei Spanngurten.
        for(let j=0;j<7;j++){
          const v=.212+j*.389,col=['#8f5b35','#745037','#95643e'][j%3];
          C(0,v,front-.209,.196,width-.17,col,'x');
          for(let k=0;k<3;k++)B((k-1)*width*.288,v+.066,front-.025,
            width*(.126+(j+k)%4*.027),.015,.013,j%2?'#be8551':'#513822',0,0,.013*(k-1));
        }
        for(const e of side){
          const u=e*(width*.5-.621);
          B(u,h/2,front-.024,.185,h,.048,'#c27c2b');
          B(u,1.102,front-.018,.279,.374,.036,steel);
          B(u,1.075,front-.007,.146,.223,.014,black);
          if(map.level===8)B(e*.251*width,h-.053,0,.467*width,.105,depth-.069,'#cad4d9');
        }
      }else if(container){
        B(0,h/2,front-.112,width-.13,h-.227,.134,paint);
        const n=Math.ceil(width/.281);
        for(let j=0;j<n;j++)B((j+.5-n/2)*(width-.24)/n,h/2,front-.047,.14,h-.395,.064,'#a14c36');
        for(const e of side){
          B(e*(width*.5-.137),h/2,front-.091,.176,h,.182,steel);
          B(e*(width*.5-.137),.187,front-.028,.074,.133,.056,black);
          for(let j=0;j<4;j++)B(e*width*.379,1.02+j*.201,front-.009,.321,.122,.018,j%2?white:amber);
        }
        S(-width*.241,2.419,front,1.851,.329,'RIED   /   641  22',paint,white);
      }else if(shutter){
        const n=18,step=(h-.42)/n;
        for(let j=0;j<n;j++){
          B(0,.123+step*(j+.5),front-.127,width-.26,step-.009,.17,j<6||j>=12?paint:steel,0,.065);
          B(0,.123+step*(j+.785),front-.042,width-.31,.017,.019,edge);
        }
        C(0,h-.206,front-.158,.154,width-.11,dark,'x');
        for(const e of side){
          B(e*(width*.5-.141),h/2,front-.093,.212,h,.186,dark);
          B(e*(width*.5-.141),.834,front-.027,.156,1.611,.054,amber);
          for(let k=0;k<4;k++)B(e*(width*.5-.141),.223+k*.384,front-.011,.171,.144,.022,black);
        }
      }else{
        const n=seal?4:3,unit=(width-.14)/n;
        for(let i=0;i<n;i++){
          const u=(i+.5-n*.5)*unit;
          B(u,h*.5,front-.108,unit-.034,h-.16,.152,seal?'#abbab3':paint);
          B(u,.417,front-.042,unit-.043,.513,.046,dark);
          B(u,.734,front-.023,unit-.05,.115,.046,seal?paint:amber);
          for(const e of side)B(u+e*(unit/2-.066),h/2,front-.037,.063,h-.215,.071,steel);
          if(seal){
            B(u,h-.79,front-.029,unit-.281,.711,.039,dark);
            for(let j=0;j<6;j++)B(u,h-1.017+j*.098,front-.017,unit-.306,.049,.034,steel,0,.172);
          }else{
            for(const e of side)T([u-e*unit*.413,.874,front-.041],[u+e*unit*.413,2.51,front-.041],.028,edge);
            B(u,2.51,front-.03,unit-.11,.09,.06,edge);
          }
        }
        if(seal)S(0,h-.343,front,width*.58,.422,map.level===6?'ISOLATION   /   B':'BRANDSCHUTZ',paint,white);
      }
      if(location)S(0,h-.55,front+.004,2.772,.45,location[1],paint,white);
      for(const e of side){
        const u=e*width*.328;
        if(theme==='isolation'){
          B(u,2.35,front,.56,.167,.021,red);
          B(u,2.35,front,.167,.56,.021,red);
        }else if(theme==='control'){
          B(u,2.31,front,.52,.68,.019,dark);
          for(let j=0;j<4;j++)B(u,2.13+j*.118,front+.013,.33,.045,.012,j===1?glowRed:amber);
        }else if(theme==='solar'){
          B(u,1.16,front,.51,1.57,.021,'#15315b');
          for(let j=0;j<6;j++)B(u,.51+j*.26,front+.013,.5,.022,.012,edge);
          B(u,1.16,front+.013,.021,1.56,.012,edge);
        }else if(theme==='lift'){
          for(let j=0;j<6;j++)B(u,.384+j*.183,front,.128,.236,.022,j%2?white:red,0,0,e*.21);
        }
      }
      const mark=tram?1.061:1.564;
      B(0,mark,front-.009,2.735,.673,.018,black);
      S(0,mark,front+.002,2.574,.559,'GESPERRT','#90281f','#fff5d5');
      for(const e of side){
        const u=e*(width*.5-.486);
        B(u,mark,front-.009,.512,.541,.018,'#8a231d');
        B(u,mark,front+.001,.386,.104,.016,'!#fff5df');
        for(let j=0;j<2;j++)B((u-e*.267)+e*j*.121,mark+.446,front+.002,.108,.078,.016,glowRed);
        glow(u,mark+.448,front+.057,1.19,'#fd4326',0,.61);
      }
      if(!tram)S(0,mark-.596,front+.003,2.115,.384,turn+'   UMWEG   '+turn,'#e69d30','#19262c');
      pool(0,front+.738,2.843,'#d76f38',.53);
    });
  });
  // Vor dem Abzweig kann man schon sehen, ob man abbiegen oder erst
  // geradeaus am Hindernis vorbei muss. Der Pfeil folgt dem freien Ast.
  const turn=sign>0?'→':'←',pointer=lane?turn:'↑',v=q.front-4.25;
  const angle=lane?0:sign*.16;
  G(entry,y,v,angle,()=>{
    B(0,2.781,0,3.825,.812,.133,black);
    S(0,2.778,.081,3.698,.699,pointer+'   UMLEITUNG   '+pointer,'#f1ad44','#16232b');
    B(0,3.198,0,3.73,.056,.151,mint);
    for(const e of side){
      B(e*1.827,3.589,0,.051,.821,.071,steel);
      T([e*1.829,3.992,0],[e*1.829,4.168,4.33],.035,steel);
    }
  });
};
