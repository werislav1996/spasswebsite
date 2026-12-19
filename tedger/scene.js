(function(root) {
  'use strict';
  const T=THREE, E=TedEngine, L=TedLevels;
  const {sin,cos,abs,floor,min,max,PI}=Math;
  const milk=0xfff5d7,ink=0x344055,red=0xf13e32,gold=0xffbe2e;
  const fields=[0x95cb50,0xaebdc4,0xb4cb52,0x79c764,0xb6b4aa,0x8abe56,0xe1f2f7,0x99acbe,
    0xb3ded0,0xd3a363,0x9baec4];
  function init(canvas) {
    const renderer=new T.WebGLRenderer({canvas,alpha:true,antialias:true,powerPreference:'high-performance'});
    renderer.shadowMap.enabled=true; renderer.shadowMap.type=T.PCFSoftShadowMap;
    const scene=new T.Scene(), play=new T.OrthographicCamera(), menu=new T.PerspectiveCamera(36,1,.1,110);
    const sun=new T.DirectionalLight(0xfff1d3,2.12),sky=new T.HemisphereLight(0xe0f4ff,0xffd3b2,1.86);
    scene.add(sun,sky,sun.target);
    sun.castShadow=true;
    Object.assign(sun.shadow.camera,{left:-9,right:9,top:10,bottom:-10,near:1,far:42});
    sun.shadow.mapSize.set(1024,1024);sun.shadow.normalBias=.019;sun.shadow.bias=-.00025;
    const art=TedWorkshop(scene),ted=makeTed(scene);
    const districts=TedDistricts(art);
    const {at,box,ball,pine,peak,lamp,rock,cyl,shade,vehicle,platform,duck,bowl,fish,burger}=art;
    let width,height,aspect,portrait,focus=0,follow=0,quality=1.65,previous=null,initTime=0;
    const menuCars=L.build('Dorf','su.b.l',[],0,0,0,72).rows;
    const fog=new T.Fog(0xc7edf5,13,36);
    const backdrop=document.createElement('canvas');
    backdrop.width=4;backdrop.height=256;
    const ctx=backdrop.getContext('2d'),gradient=ctx.createLinearGradient(0,0,0,256);
    gradient.addColorStop(0,'#50bff5');gradient.addColorStop(.52,'#d4f5ff');gradient.addColorStop(1,'#8cc657');
    ctx.fillStyle=gradient;ctx.fillRect(0,0,4,256);
    scene.background=new T.CanvasTexture(backdrop);scene.background.colorSpace=T.SRGBColorSpace;
    function resize() {
      width=canvas.clientWidth; height=canvas.clientHeight; aspect=width/height;portrait=aspect<.8;
      renderer.setPixelRatio(min(quality,devicePixelRatio,Math.sqrt(2300000/(width*height))));
      renderer.setSize(width,height,false);
      menu.aspect=aspect;
      menu.fov=portrait?49:aspect<1.3?41:36;menu.updateProjectionMatrix();
      const h=max(8.05,min(14.35,12.2/aspect)),w=h*aspect;
      Object.assign(play,{left:-w/2,right:w/2,top:h/2,bottom:-h/2,near:.1,far:80});
      play.updateProjectionMatrix();
    }
    addEventListener('resize',resize);resize();
    function tree(x,y,z,h,snow=false,round=false) {
      shade(x,z,h*.68,h*.44,y+.023);
      cyl(x,y+h*.235,z,h*.131,h*.51,h*.13,0x885036);
      if(round) {
        for(let j=-1;j<=1;j++) rock(x+j*h*.146,y+h*(.67-.113*abs(j)),z,h*.5,h*.62,h*.5,
          [0x5ca346,0x7fbf46,0x81b837][j+1]);
      } else for(let i=0;i<3;i++) {
        const w=h*(.69-i*.114),v=y+h*(.444+i*.195);
        pine(x,v,z,w,h*.518,w,[0x197a66,0x228a67,0x3da465][i]);
        if(snow) pine(x,v+.057*h,z,w*.84,h*.45,w*.84,0xf6ffff);
      }
    }
    function chalet(x,y,z,s,c,snow=false) {
      at(x,y,z,1,s);
      box(0,.61,0,1.98,1.22,1.52,milk);box(0,.24,0,2,.48,1.54,0xc1885b);
      box(0,1.28,0,1.83,.46,1.5,0xaa5e39);
      for (const side of [-1,1]) {
        box(side*.61,1.66,0,1.48,.145,1.95,snow?0xfdfcfc:c,0,0,-side*.49);
        box(side*.59,.87,.775,.36,.44,.053,0x44657b);
        box(side*.59,.87,.82,.035,.44,.05,milk);
        box(side*.59,.644,.82,.5,.073,.161,c);
        for(const n of [-1,1]) box(side*.59+n*.248,.87,.78,.104,.458,.04,0x468e84);
      }
      box(0,.397,.786,.4,.82,.05,0x724033);box(.69,1.887,-.26,.23,.72,.26,0x955031);
      box(0,1.26,.78,2.01,.115,.081,0x814336);
      for(const side of [-1,1]) box(side*.937,.82,.759,.087,.77,.076,0x95553c);
      at();
    }
    function flag(x,z,h,t) {
      cyl(x,h/2,z,.055,h,.055,0xded8c3);
      ball(x,h,z,.104,.104,.104,gold);
      const s=h*.245, ripple=sin(t*3)*.044;
      box(x+s*.5,h-.13-s*.43,z,s,s*.91,.049,red,0,ripple);
      for(const i of [-1,1]){
        box(x+s*.5,h-.13-s*.43,z+i*.05,.19*s,.61*s,.021,0xffffff);
        box(x+s*.5,h-.13-s*.43,z+i*.05,.596*s,.187*s,.021,0xffffff);
      }
    }
    function flower(x,y,z,c,s=1) {
      box(x,y+.092*s,z,.034*s,.21*s,.027*s,0x398549,0,0,.22);
      for(let i=0;i<5;i++) ball(x+.062*s*cos(i*1.257),y+.217*s+.049*s*sin(i*1.257),z+.019*s,.098*s,.094*s,.054*s,c);
      ball(x,y+.217*s,z+.046*s,.092*s,.093*s,.058*s,0xffb11d);
    }
    function ridge(t) {
      for(let j=-5;j<=5;j++) {
        let h=4.87+sin(j*7.2)*1.37;
        const x=j*4.6-6,z=-19-abs(j%3)*3;
        peak(x,h*.29,z,13,h*1.42,12,0x658caa,0,j*.44);
        peak(x,h*.794,z,4,.44*h,3.75,0xffffff,0,j*.44);
      }
      for(let j=-3;j<=3;j++) for(let a=-1;a<=1;a++)
        ball(j*7+sin(t*.1+j)+a*.92,4.09+sin(j*3)-.23*abs(a),-12-j%2,2.37,.87,1.45,0xffffff);
    }
    function stream(z,t,half,w=1) {
      box(0,-.202,z,half*2,.24,w,0x21afb9);
      for(let i=-floor(half);i<=half;i++) {
        const move=sin(i*19+z+t*1.7);
        box(i+.23*move,-.089+.014*cos(i*11+t*2),z+.281*sin(i*3.8+z),.75+.25*move,.043,.174,0x4bcad3);
        lamp(i+.22*move,-.055,z+.41*cos(i*4+z),.29+.19*sin(t+i),.01,.029,0x99f5ea);
      }
    }
    function titleScene(t,hat) {
      const offset=portrait?-.58:aspect<1.28?-.55:0;
      menu.position.set(3.27+offset,3.27,8.3);
      menu.lookAt(offset,portrait?-.27:1.16,0);
      ridge(t);
      box(0,-.74,-10,65,1.1,12,0x7ab640);
      for(let j=-11;j<=8;j++) {
        tree(j*1.5,-.11,-10+sin(j*9),2.34+cos(j*7)*.91);
        if (j%2===0) chalet(j*1.67,-.11,-7.4+cos(j*19)*.41,1.03,j%4?0xbf432c:0x634035);
      }
      stream(-4.68,t,17,2.17);
      for(let j=-4;j<=4;j++) {
        at(j*4.8+E.mod(t*.51,4.8),-.03,-4.49); platform(menuCars[6],t,false);
      }
      at();box(0,-.16,-1.88,35,.32,3.25,0x596175);
      for(let j=-15;j<=15;j++) box(j*1.32,.012,-1.82,.729,.026,.066,milk);
      for(const z of [-3.36,-.34]) box(0,.014,z,32,.021,.062,milk);
      for(const [i,speed,shift] of [[1,-1.99,2.2],[2,1.53,1.2]]) {
        const r=menuCars[i];
        for(let a=-1;a<=1;a++) {
          const x=E.mod(t*speed+shift+6,12)-6+a*12;
          if(abs(x)>12) continue;
          at(x,.018,i===1?-1.07:-2.52,Math.sign(speed),1.34);
          vehicle(r,t,false);
          if(i===2) burger(-1.64,.21+abs(sin(t*4))*.31,0,.49);
        }
      }
      at();box(0,-.48,3.83,38,1,8,0x91c83f);
      for(let j=-11;j<=10;j++) {
        box(j,.084,-.073,.973,.177,.276,0xd2c5a6);
        const x=j*.67+.65;
        for(let i=0;i<3;i++) {
          const z=.52+i*1.51+sin(j*12+i)*.41;
          if (x>.8 && x<3.89 && z>.68 && z<2.36) continue;
          rock(x,.031,z,.46,.034,.29,0x80b83f);
          if((i+j)%2===0) flower(x,.04,z,[milk,0xff6352,0xffe85a][i],.81+sin(j)*.21);
          for(let a=-1;a<=1;a++) pine(x+.11*a,.096,z+.104,.064,.19+.047*sin(i+j),.052,0x4e972e,0,0,.36*a);
        }
      }
      for(let j=0;j<5;j++) rock(1.8+j*.38,.03,1.48+j*.55,.95,.09,.59,0xded096);
      for(const x of [-5.13,-3.6,4.77,5.85]) tree(x,.01,.49,x>5?3.92:2.82,false,x===-3.6);
      flag(portrait?.65:3.67,-.34,3.21,t);
      for (let j=0;j<3;j++) {
        rock(3.94+j*.34,.222,.39+j*.18,.82,.5+j*.17,.7,[0x649e38,0x508e34,0x3e8730][j]);
        flower(3.87+j*.23,.07,.84+j*.18,j%2?milk:0xffd53f,1.34);
      }
      const perch=portrait?-.35:aspect<1.28?1.26:2.31,z=portrait?.57:1.39;
      const phase=E.mod(t,6),f=E.clamp((phase%3-1.24)/.58,0,1),air=4*f*(1-f);
      const x=perch+(phase<3?1:-1)*(f*f*(3-2*f)-.5)*(portrait?.72:1.09);
      shade(x,z,2.19-air*.55,1.63-air*.43,.096);
      ted.pose(x,.084+air*(portrait?.39:.59),z,portrait?1.58:1.89,t,
        {menu:true,air,idle:0,watch:0,fear:0,hat,relief:0,happy:false,crouch:phase%3>1.13&&phase%3<1.25});
      if(!portrait) bowl(perch-1.65,.05,z+.48,false);
    }
    function sideDecor(w,r,t,s,playerX) {
      const z=-r.y,x=5.43*s,y=r.y+8;
      if(r.water) {
        const falls=w===3 && s===-r.dir;
        if(falls) {
          box(x+1.94*s,.48,z,3.24,1.12,1,0x657d80);
          box(x+1.94*s,1.094,z,3.32,.13,.97,0x41bad1);
        }
        for(let i=0;i<7;i++) {
          const f=E.mod(t*1.51+i*.39,1);
          if(falls) {
            box(x+s*.28,.53,z-.42+i*.14,.28,1.22,.153,i%2?0x42c4e7:0x70dcf4);
            lamp(x+s*.137,1.08-f,z-.42+i*.14,.03,.227,.055,0xc4ffff);
          }
          ball(x+s*(.16-f*.42),.067+.14*abs(sin(t*3+i)),z+.36*sin(i*5),.22,.23,.2,0xd4ffff);
        }
        if(y%2===0){at(x-s*.54,0,z,-s);duck(0,0,0,.8);at();}
        return;
      }
      if(r.act==='rail'||r.act==='blackout') {
        const on=E.warning(r,t,playerX), flash=sin(t*17)>0;
        cyl(x,.63,z,.069,1.33,.069,ink);box(x,1.17,z,.31,.56,.17,ink);
        for(let j of [-1,1]) lamp(x,1.17+.134*j,z+.098,.16,.16,.07,
          on?(flash===(j===1)?0xff3324:0x69262a):j<0?0x45ff8b:0x272a39);
      }
      if (!r.safe && !r.ice) return;
      if(w>=8) districts.outskirts(w,r,s,t);
      else if(w===1 || w===5) {
        for(let j=0;j<2;j++) {
          box(x+s*j*.53,.09,z,.34,.16,.33,ink);
          pine(x+s*j*.53,.335,z,.32,.51,.32,0xff6924);
          cyl(x+s*j*.53,.328,z,.19,.074,.19,milk);
        }
        if(w===1) for (let j=0;j<3;j++) {
          const a=x+s*(2+j*1.98);
          box(a,1.46,z,1.86,3+sin(y),1.55,j%2?0xf0bb8c:0xc9dfdf);
          for(let n=0;n<4;n++) box(a,.56+n*.55,z+.78,1.41,.258,.029,0x45708b);
        }
        else {
          box(x+s*1.32,.91,z,1.63,.9,.15,0x268663);
          box(x+s*1.32,.93,z+.079,.88,.1,.041,milk);
          box(x+s*1.64,1.07,z+.08,.45,.11,.041,milk,0,0,-s*.69);
          box(x+s*1.32,.37,z,.12,.74,.17,ink);
        }
      } else if(w===7) {
        for(let i=0;i<4;i++) {
          const a=x+s*i*1.13;
          cyl(a,.68,z,1.04,1.36,1.04,i%2?red:0x42b0af);
          for(const b of [.06,1.34]) cyl(a,b,z,1.09,.09,1.09,0xd9ded6);
          fish(a,.75,z+.51,.89);
        }
      } else if(w===4) {
        box(x,.54,z,.1,1.19,.16,ink);box(x,1.1,z,.97,.54,.084,0x2768ad);
        for(let j=-1;j<=1;j++) box(x+j*.235,1.1,z+.06,.069,.27,.04,milk);
        box(x+s*2.02,.22,z,2.14,.26,.55,0x80513a);
      } else if(w===2) {
        cyl(x,.42,z,.86,.81,.85,0xffba42,PI/2);
        cyl(x,.42,z+.419,.46,.05,.46,0xe39130,PI/2);
        at(x-s*.58,.08,z);duck(0,0,0,.87);box(.135,.474,0,.115,.092,.094,red);at();
        chalet(x+s*2.5,0,z,1.41,0xb73230);
      } else {
        tree(x+s*.47,0,z,1.68+.66*cos(y),w===6,y%3===0&&w===0);
        for(let j=0;j<4;j++) tree(x+s*(2.19+j*1.19),0,z+.43*sin(j*y),2+sin(y+j),w===6);
        if(w===0&&y%2) chalet(x+s*2.1,0,z,1.12,0xc45234);
        if (w!==6) flower(x-s*.54,0,z,y%2?milk:gold,1.14);
      }
    }

    function restIsland(r,t) {
      const z=-r.y;
      box(0,-.23,z,36,.46,1.002,ink);
      for(let x=-4;x<=4;x++) {
        const dir=Math.sign(E.restTarget(r,x)-x);
        if(dir) {
          box(x,.008,z,.98,.018,.92,0x35485a);
          const a=x+dir*.07*sin(2*Math.PI*1.875*t);
          for(const side of [-1,1]) box(a,.029,z+.128*side,.407,.027,.096,gold,0,side*dir*.76);
        } else {
          box(x,.012,z,.988,.041,.96,0x258164);
          box(x,.036,z,.91,.018,.80,0x6bdc86);
          for(const side of [-1,1]) box(x+side*.104,.049,z,.106,.015,.346,milk);
        }
      }
    }
    function ground(r,w,t,night,playerX) {
      const z=-r.y, field=fields[w], rail=r.act==='rail', path=r.safe||'ewqd'.includes(r.key);
      at();
      if(r.island) restIsland(r,t);
      else if(r.water||r.act==='bridge') stream(z,t,16);
      else if(r.act==='lift')box(0,-1.28,z,36,.35,1.01,ink);
      else {
        const color=r.ice?0xa4e6f5:r.belt||r.platform?0x465162:rail?0x736769:path?field:0x515b6e;
        box(0,-.23,z,36,.46,1.002,color);
        if(path || r.ice) {
          for(let j=-4;j<=4;j++) {
            const tile=w===8?(j%2?0xbee9dc:0xf7f3db):w===9?0xe7bc79:w===10?0xc4d5e4:
              [1,4,7].includes(w)?0xcccac1:w===6?0xf6fcff:w===3?0x91d363:0xadda5c;
            box(j,.008,z,.975,.019,.939,r.ice?0xc0efff:tile);
            if ([0,2,3,6].includes(w)) {
              const x=j+.3*cos(j*22+z);
              box(x,.024,z+.243,.098,.013,.055,r.ice?milk:w===6?0xc6e0ee:0x80b84e);
              box(x+.073,.021,z+.33,.051,.011,.04,r.ice?milk:w===6?0xd1e8ee:0x7ab448);
            }
          }
          for(const n of [-1,1]) box(n*4.56,.028,z,.068,.06,.96,milk);
        } else if(rail) {
          for(let j=-26;j<=26;j++) box(j*.43,.015,z,.17,.043,.86,0x594539);
          for(const n of [-1,1]) box(0,.059,z+n*.263,33,.075,.062,0xb2c5cf);
          for(let j=-5;j<=5;j++) box(j,.021,z+.466,.61,.03,.053,gold);
        } else if(r.belt || r.platform) {
          for(let j=-10;j<=10;j++) {
            const a=j+E.mod(E.travel(r,t),1);
            for(const n of [-1,1]) box(a,.016,z+n*.116,.35,.021,.075,r.belt?gold:0x909da6,0,n*r.dir*.72);
          }
        } else {
          for(let j=-10;j<=10;j++) box(1.44*j,.009,z+.484,.74,.018,.046,milk);
          for(const side of [-1,1]) {
            const x=side*4.89;
            for(const n of [-1,1]) box(x,.016,z+.115*n,.34,.021,.064,w===5?gold:milk,0,n*r.dir*.75);
          }
          if(w===1 && r.y%2) for(let j=-2;j<=2;j++) box(-3+.222*j,.018,z,.139,.017,.79,0xffda55);
        }
      }
      for(const side of [-1,1]) sideDecor(w,r,t,side,playerX);
      if(!r.len) return;
      const warn=E.warning(r,t), x0=E.center(r,t);
      if(r.act==='vacuum') return;
      const range=min(16,play.right+4);
      for(let x=x0-r.pitch*Math.ceil(range/r.pitch); x<=range; x+=r.pitch) {
        if(x < -range) continue;
        if(r.platform) {
          at(x,E.platformBase(r,t,x),z,r.dir);
          platform(r,t,warn);
        } else {
          const curve=r.act==='turn'?E.turn(r,x):null;
          at(x,rail?.081:.016,curve?-curve.row:z,r.dir,1,curve?.angle);
          vehicle(r,t,warn,night);
        }
      }
      at();
    }
    function playScene(s,time,opts) {
      const l=s.level,w=l.rows[s.row].world??l.world,z=-s.y,t=s.t,night=opts.night;
      if(previous!==l || abs(focus-s.y)>4){focus=s.y;follow=s.x;previous=l;initTime=time;}
      const dt=min(.12,time-initTime);initTime=time;
      focus+=(s.y-focus)*(1-Math.exp(-dt*8)); follow+=(s.x-follow)*(1-Math.exp(-dt*6));
      const aim=focus+min(1.66,play.top*.38), a=follow*max(.085,min(.94,1-(play.right-1.83)/4.2));
      play.position.set(a+2.35,15,10.3-aim);play.lookAt(a,0,-aim);
      const half=play.top*1.41+2.8;
      for (let i=max(-10,floor(aim-half)); i<=min(l.end+11,aim+half);i++) {
        if (i<0 || i>l.end) {
          const y=i<0?-i:i-l.end;
          box(0,-.16,-i,38,.32,1.01,fields[w]);
          if(y===1) {
            for(let x=-6;x<=6;x++) {
              box(x,.288,-i,.098,.57,.116,0xae7044);
              box(x,.371,-i,1,.096,.086,0xe6b678);
            }
            if(i>0) flag(-4.17,-i,2.36,time);
          } else if(y===3||y===6||y===9) {
            for(let j=-6;j<=6;j++) {
              const x=j*2.14+sin(i);
              if(i<0 && y===3 && abs(x)<5.3) {
                rock(x,.126,-i,1.73,.53,1.27,w===6?milk:0x68aa45);
                if(w!==6) flower(x,.016,-i-.68,j%2?gold:milk,1.44);
                continue;
              }
              if (j%3===0) chalet(x,0,-i,1.31,0xc84d3d,w===6);
              else tree(x,0,-i,2.09+.82*cos(i*j),w===6,w===0&&j%2);
            }
          }
          continue;
        }
        const r=l.rows[i];
        ground(r,r.world??w,t,night,s.x);
        if(l.sections)districts.fixtures(r,s);
        if(r.act==='vacuum') {at(s.vacuum,.027,-i);vehicle(r,t,false);at();}
      }
      if(w===6) {
        box(-6.94,3,-aim,.055,.056,28,ink);
        const zc=E.mod(t*.82,9)-4-aim;
        box(-6.94,2.63,zc,.067,.78,.073,ink);box(-6.94,1.84,zc,.91,.91,1.21,red);
        box(-6.94,1.98,zc,.932,.43,1.23,0x275576);
      }
      const goals=l.goals||[l.goal];
      if(l.goal===null) for(let x=-4;x<=4;x++) box(x,.041,-l.end,.96,.04,.83,x%2?0x47a488:0xf9f1c8);
      else for(const x of goals.concat(opts.done||[])) {
        const done=opts.done?.includes(x);
        bowl(x,.021,-l.end,done);
        if(!done) for(const n of [-1,1]) lamp(x+n*.122,1.16+.085*sin(time*4),-l.end,.34,.117,.12,0xffda36,0,0,n*.69);
      }
      l.items.forEach((item,j)=>{
        if(s.mask & (1<<j) || abs(item.y-aim)>half) return;
        const {x,y,kind,id}=item,h=.45+sin(time*3+j)*.051;
        shade(x,-y,.53,.29,.024);
        if(kind==='fish') {
          fish(x,h,-y,1.15);
          lamp(x+.17,h+.27,-y,.053,.109,.047,0xfff79a);
        } else {
          const c=[0x9d72ed,0xf8525d,0xc68443,0x4b93ee,0x13c4c6,gold][id];
          cyl(x,h,-y,.48,.48,.48,c);
          for(let n of [-1,1]) cyl(x,h+.228*n,-y,.528,.053,.528,milk);
          lamp(x,h,-y+.241,.26,.067,.031,milk);lamp(x,h,-y+.241,.068,.25,.029,milk);
          lamp(x,h+.26,-y,.26,.041,.068,milk);lamp(x,h+.26,-y,.068,.041,.26,milk);
        }
      });
      for(const b of s.burgers) if(!b.taken){at();burger(b.x,.18,-b.y,.53);}
      const r=l.rows[s.row],ahead=l.rows[s.row+1],loss=s.reason,age=opts.age;
      const lift=s.height*(loss?max(0,1-age*4):1);
      const j=s.jump,air=j?lift/j.arc:0,arrival=E.landing(s);
      const support=j?null:E.support(s);
      const planted=support && (support.kind==='platform'||support.kind==='ground');
      const contact=!loss && !j && s.landTick!=null?s.ticks-s.landTick:null;
      let catX=s.x;
      let h=j?E.hopBase(s,arrival):support.height;
      if(loss==='water') h=(s.lossHeight??h)-.49*sin(min(PI,age*4));
      if(loss==='snow') {
        const plough=l.rows[Math.round(s.y)].dir;
        catX+=plough*.82*(1-(1-min(1,age*2.3))**2);
        for(let j=-2;j<=2;j++) ball(catX+j*.19,.21,z+.18,.52,.53+sin(j)*.1,.54,0xffffff);
        for(let j=0;j<8;j++) {
          const f=min(1,age*1.9);
          ball(catX+sin(j*4)*f,.16+sin(PI*f)*(.44+.09*j),z+cos(j*4)*f,.12,.12,.12,0xffffff);
        }
      }
      const splash=s.splash;
      if(splash) {
        const p=(s.ticks-splash.tick+(loss?age*E.HZ:0))/26;
        if(p<1) for(let i=0;i<10;i++) ball(splash.x+cos(i*17)*p,
          -.056+sin(p*PI)*(.41+i*.046),-splash.y+sin(i*17)*p,.095,.14,.092,0xcafcff);
      }
      const watch=ahead?.hz ? E.clamp(E.center(ahead,t,s.x)-s.x,-1,1) : 0;
      const wet=loss==='water'||s.ticks<s.wetUntil;
      if(wet)for(let j=0;j<7;j++) {
        const f=E.mod(time*1.8+j*.41,1);
        ball(catX+.42*cos(j*2.4),h+lift+.87*(1-f),z+.38*sin(j*2.4),.058,.12,.059,0x72dbff);
      }
      // Mark a physical perch only. No promise about oncoming traffic.
      if(arrival&&!loss && (arrival.kind==='ground'||arrival.kind==='platform')) {
        const {x,height,row}=arrival;
        for(const a of [-1,1])for(const b of [-1,1]) {
          lamp(x+a*.34,height+.024,-row+b*.39,.235,.033,.067,0xfff687);
          lamp(x+a*.42,height+.024,-row+b*.312,.071,.032,.21,0xfff687);
        }
      }
      if(s.win)for(let j=0;j<26;j++) {
        const f=E.clamp(age*1.27-(j%5)*.055,0,1);
        if(f>0&&f<1)box(catX+cos(j*4)*f*2.46,.48+sin(f*PI)*(1.6+j%4*.35),z+sin(j*4)*f*1.57,
          .094,.18,.052,[red,gold,0x21dfa8,milk][j%4],j+time*6,j,age*8);
      }
      if(planted) shade(catX,z,.83,.57,h+.012);
      const angle=time*2.85;
      for(let j=0;j<4;j++) {
        const a=PI/4+PI/2*j;
        if(planted&&!loss) lamp(s.x+cos(a)*.595,h+.025,z+sin(a)*.595,.163,.021,.049,0xfff789,0,a+PI/4);
        if(loss) lamp(catX+.53*cos(angle+j*1.57),1.37,z+.4*sin(angle+j*1.57),.103,.13,.111,gold);
      }
      ted.pose(catX,h+lift,z,portrait?1.08:1,time,{dir:s.furthest||j||s.x?s.dir:'down',air,idle:s.idle/E.HZ,
        watch,wet,fear:max(opts.fear,s.ticks<s.panicUntil?1:0),hop:j?.age,contact,lift,
        balance:planted&&r.water,ice:r.ice,relief:opts.relief,happy:s.win,loss,age,night,hat:opts.hat,
        perch:support?.kind==='platform'?{center:support.center,len:r.len}:null,
        ring:E.active(s,4),floating:support?.kind==='ring',shield:E.active(s,2),hit:s.shieldHit,ticks:s.ticks});
      if(w===6||opts.weather) {
        const snow=w===6||opts.weather===2;
        for(let j=0;j<100;j++){
          const y=E.mod(j*3.81-time*(snow?1.05:5.5),5);
          lamp(9*sin(j*29)+.19*sin(j+time),y,8*cos(j*4)-aim,.043,snow?.045:.235,.032,snow?0xffffff:0x99c9f1,0,0,-.18);
        }
      }
    }
    function draw(s,time,opts) {
      const night=!!(s&&opts.night);
      sky.intensity=night?.91:1.86;sky.color.setHex(night?0x89aaf4:0xe0f4ff);
      sun.intensity=night?1.1:2.12;sun.color.setHex(night?0x9ebeff:0xffefd5);
      sun.position.set(-5,13,5-(s?focus:0));sun.target.position.set(0,0,s?-focus:0);
      scene.fog=s?null:fog;
      art.reset();
      if(s) playScene(s,time,opts);else titleScene(time,opts.hat);
      art.flush();renderer.render(scene,s?play:menu);
    }
    function economy(value) {
      quality=value?1:1.65;
      renderer.shadowMap.enabled=!value;
      resize();
    }
    return {draw,economy,renderer};
  }
  root.TedScene=init;
})(window);

