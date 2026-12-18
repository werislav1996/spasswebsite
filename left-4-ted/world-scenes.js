'use strict';
// Es gibt keine zweite Uhr für Kapitelereignisse. Eine Momentaufnahme reicht
// für die vollständige Pose, auch nach Pause, Kartenwechsel oder Koop-Beitritt.
((L)=>{
  const clamp=x=>Math.max(0,Math.min(1,x));
  function ease(x){x=clamp(x);return x*x*(3-2*x);}
  L.sceneTravel=s=>ease(s.scene?.progress??(s.scene?.phase==='done'?1:0));
  L.sceneProp=(map,p)=>map.scene&&p&&Math.abs(p.x-map.scene.x)<.01&&Math.abs(p.z-map.scene.z)<.01;

  L.worldScenes=function({map,options,root,own,box:B,oval:O,rock:R,cyl:C,ring,tube:T,group:G,
                          sign:S,shadow,pool,moving,atlas,glowTex}){
    const a=map.scene;
    if(!a)return;
    const {x,y,z,kind,yaw=0}=a, Q=Math.PI/2, sides=[-1,1];
    const iron='#455461',black='#192831',steel='#90a0a5',bone='#eadaba',amber='#ffbc51',
      lamp='!#ffd285',ice='#d7ecf7',mint='#79dace',red='#bb4237',wood='#76513a';
    const site=fn=>G(x,y,z,yaw,fn);
    const ticks=[];
    function part(name,draw,pose,anchor=a){
      const g=moving(draw,()=>{});
      g.name='Szene/'+kind+'/'+name;
      ticks.push((s,p,time,quiet,low,camera)=>{
        g.visible=Math.abs(camera.z-anchor.z)<52&&Math.abs(camera.x-anchor.x)<52;
        if(!g.visible)return;
        g.position.set(anchor.x,anchor.y,anchor.z);
        g.rotation.set(0,anchor.yaw||0,0,'YXZ');
        pose(g,p,time,s.scene||{},quiet,low,s);
      });
      return g;
    }
    // Ein einziger transparenter Punkte-Puffer pro Wolke, auch auf kleinen Geräten.
    function cloud(name,count,color,size,alpha,pose){
      const data=new Float32Array(3*count), geometry=own(new THREE.BufferGeometry());
      geometry.setAttribute('position',new THREE.BufferAttribute(data,3));
      const material=own(new THREE.PointsMaterial({color,size,map:glowTex,depthWrite:false,transparent:true}));
      const points=new THREE.Points(geometry,material);
      points.frustumCulled=false;points.position.set(x,y,z);points.rotation.y=yaw;
      points.name='Szene/'+kind+'/'+name;root.add(points);
      ticks.push((s,p,t,quiet,low,camera)=>{
        const n=low?Math.ceil(.42*count):count;
        points.visible=Math.abs(camera.z-z)<36&&Math.abs(camera.x-x)<36;
        if(!points.visible)return;
        const strength=pose(data,n,p,t,s.scene||{},s,quiet);
        points.visible=strength>0;
        if(!points.visible)return;
        material.opacity=alpha*strength;
        geometry.setDrawRange(0,n);geometry.attributes.position.needsUpdate=true;
      });
    }
    function trace(x,z,angle,len,type){
      atlas.save();atlas.translate(x,z);atlas.rotate(-angle);
      atlas.globalCompositeOperation='destination-out';
      atlas.fillStyle=type==='snow'?'#000b':'#0009';
      for(let j=0;j<len;j++){
        const side=j%2?1:-1;
        atlas.save();atlas.translate(.14*side+.15*Math.sin(.84*j),-.58*j);
        atlas.rotate(.3*Math.cos(j*.93)-side*.12);
        atlas.fillRect(-.085,-.17,.17,.192);atlas.fillRect(-.075,.07,.15,.087);
        atlas.restore();
      }
      atlas.restore();
    }
    function tyre(x,z,angle,length,width){
      atlas.save();atlas.translate(x,z);atlas.rotate(-angle);
      atlas.globalCompositeOperation='destination-out';
      for(const side of sides){
        const l=side*width;
        atlas.fillStyle='#0007';atlas.fillRect(l-.17,0,.34,length);
        atlas.fillStyle='#0005';
        for(let j=0;j<length;j+=.35)atlas.fillRect(l-.19,j,.38,.14);
      }
      atlas.restore();
    }

    if(kind==='glass'){
      const door=fn=>G(-.945,.04,.91,.76,fn);
      site(()=>{
        door(()=>{
          for(const j of [-1.105,.02])B(0,1.25,j,.086,.5,.054,iron);
          B(0,1.01,-.54,.096,.046,1.16,steel);
        });
        S(.47,1.443,1.13,.68,.15,'PANNENHILFE',black,amber);
      });
      part('Seitenfenster',()=>door(()=>{
        B(0,1.24,-.54,.077,.46,1.17,'#295161');
        for(let j=0;j<7;j++){
          const r=.16+.063*Math.sin(4*j);
          T([-.043,1.25,-.29],[-.045,1.25+r*Math.sin(j),-.29+r*Math.cos(j)],.009,ice);
        }
      }),(g,p)=>g.visible=p<.05);
      for(let j=0;j<3;j++){
        part('Bruch'+j,()=>door(()=>{
          for(let i=0;i<5;i++){
            const k=5*j+i;
            R(-.12-.062*Math.sin(3*i),1.1+.21*(.5+.5*Math.sin(k*1.77)),-1+k*.061,.073,.13,.155,
              i%2?'#84b5bf':'#deeeec',k*.03,0,k*.1);
          }
        }),(g,p,t,e,quiet)=>{
          if(p<.05){g.visible=false;return;}
          const f=clamp((p-.045)*(2.45-j*.35));
          g.translateX(-f*(.13+j*.21));g.translateZ(f*(j-1)*.32);
          g.scale.y=1-.981*f*f;
          g.position.y=y+.007+(quiet?0:Math.sin(f*Math.PI)*.18);
        });
      }
      cloud('Motorrauch',19,'#b3b0a7',2.41,.46,(data,n,p,t,e)=>{
        if(!p&&e.phase!=='warning')return 0;
        for(let j=0;j<n;j++){
          const u=(j*.618+t*.29)%1;
          data[j*3]=-.38-.67*u*u+.16*Math.sin(17*u+j);
          data[j*3+1]=1.02+u*2.6;data[j*3+2]=1.72+.19*Math.cos(j)+.47*u*u;
        }
        return (e.rare?1:.72)*(p===1?.65:1);
      });
      part('Blinker',()=>B(-.69,.85,2.433,.34,.16,.063,lamp),
        (g,p,t,e,quiet)=>g.visible=e.phase==='warning'||p===0&&(quiet||Math.sin(6*t)>0));
      trace(-31.36,-51.74,.062,17,'wet');
      tyre(x-.32,z+1.6,.12,5.2,.69);
      pool(-32.2,-53.4,3.5,'#f6a054',.44);
    }

    if(kind==='grille'){
      const w=a.w||3.6,h=a.h||3.05;
      site(()=>{
        for(const d of sides){
          B(d*w/2,h*.5,0,.12,h,.22,iron);
          B(d*w/2,h*.5,.12,.056,h,.045,steel);
          B(d*w/2,.33,.14,.13,.64,.074,amber);
          B(d*(w/2+.18),h+.08,0,.26,.37,.54,black);
        }
        B(0,h+.16,0,w+.13,.42,.44,iron);
        B(0,h-.055,.22,w,.061,.05,steel);
        S(0,h+.157,.232,2.1,.28,'NACHTABSCHLUSS',black,bone);
        for(let j=0;j<15;j++)B((j-7)*.24,.009,.27,.135,.011,.23,amber,.41);
      });
      part('Rollgitter',()=>{
        for(let j=0;j<16;j++)B(0,-j*h/16,0,w-.06,.045,.065,j%2?steel:iron);
        for(let i=-7;i<=7;i++)B(i*.22,-h/2,0,.028,h,.051,steel);
        B(0,.075-h,0,w,.15,.19,iron);
        for(let j=-8;j<=8;j++)B(j*.195,.077-h,.1,.092,.123,.016,amber,0,0,-.43);
      },(g,p,t,e,quiet)=>{
        g.position.y+=h;
        g.scale.y=.026+.974*p+(e.phase==='warning'&&!quiet?.008*Math.sin(31*t):0);
      });
      part('Signal',()=>{for(const d of sides)B(d*1.54,h+.164,.23,.27,.16,.06,lamp);},
        (g,p,t,e,quiet)=>g.visible=p>0||e.phase==='warning'&&(quiet||Math.sin(t*9)>-.42));
      site(()=>{
        G(-.96,.015,3.17,.38,()=>{
          B(0,.04,0,.58,.12,.37,'#ac6a43');B(-.26,.17,0,.058,.31,.39,'#ca9762');
          for(const d of sides)B(0,.14,d*.19,.57,.21,.035,'#c58653');
        });
        for(let j=0;j<11;j++){
          const l=-.57+j*.096+.42*Math.sin(j),v=2.97-j*.27;
          shadow(l,v,.18,.14,0,.51);
          if(j%3===0)C(l,.073,v,.066,.218,j===6?amber:red,'x');
          else O(l,.083,v,.163,.166,.184,j%2?'#9fa340':'#e37d3b');
        }
        for(let i=0;i<6;i++)B(.6+.038*i,.011,.51-.15*i,.081,.01,.191,bone,-.19);
      });
      pool(x,z-1,5.8,'#b4e8ff',.51);
    }

    if(kind==='logs'){
      tyre(x-.7,z+4.33,-.14,8.4,.92);
      // Auf hellem Schnee bleiben erhabene Profilkanten auch bei flachem Blick sichtbar.
      G(x-.7,y,z+4.4,-.14,()=>{
        for(const d of sides)for(let i=0;i<13;i++){
          B(d*.92,.007,i*.265,.33,.009,.117,'#8296a7',d*.24);
          B(d*1.12,.011,i*.265,.058,.019,.249,ice);
        }
      });
      site(()=>{
        for(const side of sides){
          B(-3.15,.49,side*2.89,.19,.96,.18,iron);
          B(-3.15,.83,side*2.89,.21,.13,.2,amber);
          B(-2.37,.093,side*2.89,1.88,.18,.21,wood);
        }
        B(-3.15,.33,0,.13,.19,5.82,iron);
        S(-3.15,.48,1.1,1.24,.31,'ROLLGEFAHR',amber,black,-Q);
      });
      for(let j=0;j<2;j++){
        const side=j?1:-1;
        part('Stamm'+j,()=>{
          C(0,0,0,.35,2.7,'#5c3e2d','z');
          B(0,.3,0,.38,.12,2.68,ice);
          for(const v of sides){
            C(0,0,v*1.35,.316,.05,'#c48a54','z');
            ring(0,0,v*1.381,.21,wood);C(.04,0,v*1.38,.094,.026,'#9a6c46','z');
          }
          for(let k=0;k<5;k++)B(.334*Math.cos(k*1.4),.334*Math.sin(k*1.4),.03,.049,.061,2.36,wood);
        },(g,p,t,e,quiet)=>{
          const u=ease((p-j*.086)/.9),r=clamp(u/.81);
          g.position.x-=u*(2.68-j*.1);g.position.z+=side*1.38;
          g.position.y+=1.98-1.62*r+(quiet?0:.113*Math.abs(Math.sin(2*Math.PI*r)));
          g.rotation.z=quiet?0:u*7.55;
        });
      }
      part('Haltekette',()=>{
        for(const side of sides)for(let i=0;i<=16;i++){
          const u=i/16,v=(i+1)/16,px=-.02-u*1.57,py=.105+2.29*Math.pow(1-u,.75);
          ring(px,py,side*2.11,.089,i%2?steel:iron,i%2?'x':'z');
          if(i<16)T([px,py,side*2.11],[-.02-v*1.57,.105+2.29*Math.pow(1-v,.75),side*2.11],.023,iron);
        }
      },(g,p,t,e,quiet)=>{
        const f=ease(p*3);
        g.position.x-=.24*f+(e.phase==='warning'&&!quiet?.042*Math.sin(t*38):0);
        g.scale.y=1-.989*f;g.position.y+=.021*f;
      });
      cloud('Schneestaub',24,ice,1.16,.28,(data,n,p,t,e,s,quiet)=>{
        if(quiet||p<.16||p>.99)return 0;
        for(let i=0;i<n;i++){
          data[3*i]=-2.43*p-.54+.29*Math.sin(i);
          data[3*i+1]=.21+.25*Math.cos(i)+1.03*Math.sin(p*Math.PI);
          data[3*i+2]=2.67*Math.sin(i*8);
        }
        return Math.sin(p*Math.PI)*(e.rare?1:.66);
      });
      pool(x-2,z+4,4.4,'#ffb266',.4);
    }


    if(a.control){
      const {x:u,y:v,z:w}=a.control;
      G(u,v,w,0,()=>{
        B(0,.56,-.045,.092,1.12,.074,iron);
        B(0,1.15,0,.346,.46,.167,black);
        B(0,1.15,.09,.318,.428,.043,amber);
        C(0,1.09,.117,.097,.046,black,'z');C(0,1.09,.147,.078,.071,red,'z');
        S(0,1.27,.118,.29,.087,{glass:'HUPE',grille:'STOPP',logs:'BREMSE'}[kind],black,bone);
      });
      part('Schaltlicht',()=>B(0,1.412,0,.162,.072,.13,'!#6effc6'),
        (g,p,t,e)=>g.visible=e.phase==='warning'||e.phase==='active',a.control);
    }


    // Ein gemeinsamer Antrieb für die Warnlampen an den technischen Anlagen.
    function pilot(u,v,w){
      site(()=>B(u,v,w,.46,.21,.144,iron));
      part('Kontrollleuchte',()=>B(u,v,w+.083,.36,.122,.047,lamp),
        (g,p,t,e,quiet)=>g.visible=e.phase==='active'||e.phase==='warning'&&(quiet||Math.sin(t*7.2)>-.25));
    }
    if(kind==='bell'){
      // Nur die Vögel über dem vorhandenen Brunnen bewegen sich. Der Turm bleibt
      // hinter der Häuserzeile und benötigt so keinen weiteren Kollisionskörper.
      const b={x:12.4,y,z:-94.5};
      G(b.x,y,b.z,0,()=>{
        B(0,5.7,0,4.65,11.4,4.68,'#927560');
        B(0,11.54,0,5.14,.34,5.14,iron);
        for(const d of sides)for(const k of sides)B(d*1.93,13.23,k*1.93,.54,3.31,.54,'#b69e7f');
        B(0,14.96,0,5.27,.24,5.27,iron);
        C(0,17.42,0,3.58,5.03,'#2b514e','y','cone');
        B(0,20.15,0,.095,1.43,.092,amber);B(0,20.42,0,.76,.083,.086,amber);
      });
      part('Glocke',()=>{
        C(0,-1.17,0,1.02,1.54,'#9e7343','y','taper');
        C(0,-1.97,0,1.16,.151,amber);
        C(0,-.22,0,.14,.54,iron);O(0,-2.24,0,.39,.55,.39,black);
      },(g,p,t,e,quiet)=>{
        g.position.y+=14.73;
        if(!quiet&&e.phase==='active')g.rotation.z=.62*Math.sin(p*23)*Math.sin(p*Math.PI);
      },b);
      for(let j=0;j<3;j++)part('Tauben'+j,()=>{
        for(let k=0;k<3;k++){
          const u=.69*(k-1),v=.052*k;
          O(u,v,0,.173,.146,.31,iron);
          O(u,v+.086,-.109,.116,.124,.123,'#9296a4');
          for(const d of sides)B(u+d*.116,v+.05,0,.226,.038,.173,steel,0,0,d*(.24+j*.17));
        }
      },(g,p,t,e,quiet,low)=>{
        const f=ease((p-j*.043)/.91);
        if(p>=1||quiet&&p>.12||low&&j===2){g.visible=false;return;}
        g.position.x+=(j-1)*(.81+7*f);
        g.position.y+=1.78+(.5+j*.17)*Math.sqrt(f)+13*f;
        g.position.z+=.48-j*.32-(9+3*j)*f;
        g.rotation.z=quiet?0:.27*Math.sin(49*p+j);g.rotation.x=f>0?-.31:0;
        g.scale.y=f>0&&!quiet?1+.42*Math.sin(p*85+j):1;
      });
    }
    if(kind==='train'){
      // Der befahrbare Abschnitt liegt zwischen zwei bereits festen Stirnwänden.
      for(const [w,d] of [[-116,-1],[-133,1]])G(x,y,w,0,()=>{
        B(0,1.64,d*.21,3.51,3.29,.08,'#101b25');
        B(0,3.42,d*.21,3.82,.25,.41,iron);
        for(const k of sides)B(k*1.73,1.68,d*.23,.16,3.36,.34,steel);
      });
      pilot(-1.72,2.94,-3.41);
      part('Pendelzug',()=>{
        B(0,1.64,0,2.58,2.44,8.91,'#dad8c5');B(0,.75,0,2.66,.67,8.97,red);
        B(0,2.91,0,2.47,.14,8.93,iron);B(0,.34,0,2.19,.32,8.54,black);
        for(const d of sides){
          B(0,2,d*4.46,2.19,1.1,.09,'#253c47');
          for(let j=-3;j<=3;j++){
            const k=j*1.23;
            B(d*1.291,1.98,k,.073,1.17,1.08,black);
            B(d*1.331,1.99,k,.02,1,1,j===-2||j===3?'#325361':'!#e7b876');
            B(d*1.32,1.23,k,.039,.12,1.22,red);
          }
          for(const j of sides){
            B(d*.86,1.09,j*4.493,.33,.21,.058,j===1?'!#f36a47':lamp);
            C(d*.91,.33,j*3.17,.324,.4,black,'x');
          }
        }
        S(-1.34,.79,0,2.13,.38,'NACHTDIENST',red,bone,-Q);
      },(g,p,t,e)=>{
        g.visible=e.phase==='active';g.position.z+=p*a.dz;
      });
      const beam=new THREE.PointLight(0xffdda2,0,10);
      root.add(beam);ticks.push((s,p,time,quiet)=>{
        const e=s.scene||{};
        beam.position.set(x-1.35,y+1.6,z-3.91+18*-p);
        beam.intensity=e.phase==='warning'||e.phase==='active'?(quiet?6:23):0;
      });
    }
    if(kind==='wagon'){
      part('Schlusslicht',()=>B(0,3.44,11.13,.37,.14,.047,lamp),
        (g,p,t,e)=>{g.visible=e.phase==='warning'||e.phase==='active';g.position.z+=p*a.dz;});
      part('Puffer',()=>{
        for(const d of sides){
          C(d*.92,.89,11.29,.16,.61,black,'z');C(d*.92,.89,11.57,.24,.13,iron,'z');
          B(d*1.29,.65,11.06,.33,.18,.06,'!#f98e54');
          for(let j=0;j<4;j++)B(d*1.24,.94+j*.186,11.05,.58,.095,.067,amber,0,0,d*.32);
        }
      },(g,p,t,e,quiet)=>{
        g.position.z+=p*a.dz;g.scale.z=1-(quiet?0:.012*Math.sin(31*p)*Math.sin(Math.PI*p));
      });
    }
    if(kind==='bus'){
      tyre(x,z-3.6,yaw,9.3,.91);
      part('Bremslicht',()=>{
        for(const d of sides)B(d*1.07,.82,4.47,.26,.154,.052,'!#ff6040');
      },(g,p,t,e)=>{g.visible=e.phase==='warning'||p>.48;g.position.z+=a.dz*p;});
      const pump=map.props.find(p=>p.kind==='pump');
      if(pump){
        G(pump.x,pump.y,pump.z,0,()=>{
          T([.59,1.48,.11],[.9,.95,.25],.048,black);
          T([.9,.95,.25],[.81,.62,.36],.044,iron);
          O(.81,.009,.36,.53,.015,.62,'#334453');
        });
        part('Tropfen',()=>O(.81,0,.36,.044,.089,.044,mint),
          (g,p,t,e,quiet)=>g.position.y+=quiet?.56:.586*(1-((t*.98)%1)**2),pump);
      }
    }
    if(kind==='bed'){
      // Anschluss an den stationären Trennschirm auf der Flurseite.
      G(42.72,y,-77,-Q,()=>{
        B(0,2.34,0,2.64,.229,.21,iron);
        S(0,2.34,.112,2.46,.21,'ISOLATION   03',iron,ice);
        for(const d of sides){
          B(d*1.19,1.09,0,.09,2.24,.12,steel);
          B(d*.58,1.29,0,1.1,.052,.076,mint);
        }
      });
      part('Druckanzeige',()=>B(0,2.17,0,.83,.077,.18,'!#75eed5'),
        (g,p,t,e)=>g.visible=e.phase==='warning'||p>.1,{x:42.47,y,z:-77,yaw:-Q});
      cloud('Druckluft',20,'#dde8fb',1.26,.32,(d,n,p,t,e)=>{
        if(!p||p>=.88)return 0;
        for(let j=0;j<n;j++){
          const k=(j*.423+2*p)%1;
          d[j*3]=.41*Math.sin(j);d[j*3+1]=1.98-.75*k;d[j*3+2]=2.7-k*1.89;
        }
        return Math.sin(p*3.5);
      });
      tyre(40.21,-77,-Q,5.3,.54);
    }
    if(kind==='vent'){
      pilot(.98,2.21,3.36);
      site(()=>B(-.97,1.17,3.264,1.95,1.46,.093,black));
      part('Abluftklappe',()=>{
        for(const d of sides)B(d*.91,-.7,0,.072,1.41,.082,steel);
        for(let j=0;j<11;j++)B(0,-.04-j*.134,0,1.85,.084,.149,iron,0,-.21);
      },(g,p,t,e,quiet)=>{
        g.position.x-=.97;g.position.y+=1.88;g.position.z+=3.33;
        g.rotation.x=-1.37*ease(p*2.43)+(quiet?0:.093*Math.sin(25*p)*Math.sin(Math.PI*p));
      });
      for(let i=0;i<3;i++)part('Plane'+i,()=>{
        B(-.47,0,0,.961,.047,2.62,'#407d87');B(-.47,.029,.89,.96,.016,.073,bone);
      },(g,p,t,e,quiet)=>{
        g.position.x+=1.46-i*.934;g.position.z-=.45;g.position.y+=3.29;
        const f=Math.sin(Math.PI*p);
        g.position.y+=f*(.17+.28*i);
        g.rotation.z=-f*(.4+(quiet?0:.16*Math.sin(39*p+i)));
      });
    }
    if(kind==='snow'){
      trace(-32.1,-68.7,.23,15,'snow');
      site(()=>{
        B(-.72,3.96,0,1.79,.18,5.36,wood);
        B(-.74,4.12,0,1.68,.19,5.28,ice);
        for(const d of sides)T([-1.11,3.36,d*2],[.04,3.91,d*2],.083,wood);
      });
      part('Vordachlicht',()=>{
        C(0,-.29,0,.041,.58,black);C(0,-.51,0,.21,.19,iron,'y','taper');
        O(0,-.66,0,.23,.282,.23,lamp);
      },(g,p,t,e,quiet)=>{
        g.position.x-=.22;g.position.y+=3.86;
        g.rotation.x=quiet?0:.81*Math.sin(p*21)*Math.sin(p*Math.PI);
      });
      for(let j=0;j<3;j++)part('Schneebrett'+j,()=>{
        for(let k=0;k<5;k++)R(.084*Math.cos(k),0,k*.31,.66+.12*Math.cos(k),.44,.61,ice,4*k);
      },(g,p,t,e,quiet)=>{
        const k=clamp((p-.095*j)*1.89);
        g.position.x+=-.19+.39*k;g.position.y+=4.31-4.19*k*k;
        g.position.z+=-2.32+1.51*j;
        g.scale.y=1-.53*k;g.rotation.z=quiet?0:Math.sin(k*Math.PI)*2.37;
      });
      cloud('Pulverschnee',24,ice,2,.31,(data,n,p,t,e,s,quiet)=>{
        if(quiet||p<.36||p===1)return 0;
        for(let i=0;i<n;i++){
          data[3*i]=.25+1.1*p*(.5+.5*Math.cos(i));
          data[3*i+1]=.24+.73*Math.abs(Math.sin(i+p*4));data[3*i+2]=2.22*Math.sin(i*8);
        }
        return Math.sin((p-.36)/.64*Math.PI);
      });
    }
    if(kind==='smoke'){
      cloud('Brandrauch',38,'#646974',3.6,.43,(data,n,p,t,e,s,quiet)=>{
        const vent=e.ventilated??(s.stage>0&&!s.relay?.done);
        for(let j=0;j<n;j++){
          const u=(j*.491+t*(vent?.19:.083))%1;
          data[3*j]=-.48+u*(3+Math.cos(j));
          data[3*j+1]=2.93+.95*ease(u*3)+.26*Math.sin(j);
          data[3*j+2]=2.19-u*(vent?11:7.5);
        }
        return vent?.78-.66*p:.88;
      });
      part('Glut',()=>{
        for(let j=0;j<9;j++)R(-.91+.23*j,3.18,1.36+.2*Math.cos(j),.27,.29+(j%3)*.22,.38,
          j%2?'!#ff793b':lamp,j);
      },(g,p,t,e,quiet,low,s)=>{
        const vent=e.ventilated??(s.stage>0&&!s.relay?.done);
        g.visible=!vent;
        g.position.y+=quiet?0:.043*Math.sin(t*9);
      });
    }
    if(kind==='cabin'){
      site(()=>{
        B(0,.15,0,2.4,.3,3.2,iron);
        for(const d of sides)B(0,.28,d*1.51,2.26,.077,.082,amber);
        B(0,4.71,0,.25,.26,9.4,steel);
        S(0,.16,1.61,1.74,.206,'NUR   PERSONAL',black,bone);
      });
      site(()=>B(.89,3.93,1.38,.082,1.62,.075,iron));
      pilot(.89,3.43,1.38);
      const lift=p=>1-ease(p/.72);
      part('Dienstkabine',()=>{
        B(0,.69,0,2.28,.74,3.03,'#338487');
        B(0,1.77,0,2.22,1.52,2.94,'#243e4b');
        B(0,2.57,0,2.35,.19,3.06,steel);
        B(0,2.77,0,2.21,.18,2.61,black);
        C(0,3.52,0,.095,1.41,iron);
        for(const d of sides){
          for(const j of sides)B(d*1.107,1.76,j*1.46,.11,1.51,.109,'#31777a');
          B(d*1.124,1.84,0,.056,1.51,.074,iron);
          B(d*.91,1.58,1.49,.36,1.56,.074,black);
        }
        S(0,2.553,1.54,1.72,.194,'WERKFAHRT',black,bone);
      },(g,p)=>g.position.y+=1.09*lift(p));
      for(const d of sides)part('Servicetür'+d,()=>{
        B(d*.361,1.41,1.503,.704,1.98,.093,'#2c8086');
        B(d*.361,1.71,1.562,.581,1.091,.035,'#375667');
        B(d*.114,1.13,1.596,.047,.41,.053,steel);
      },(g,p)=>{
        g.position.y+=1.09*lift(p);
        g.position.x+=d*.33*ease((p-.74)/.26);
      });
    }


    if(kind==='grille'){
      // Rückwand und Laufsteg sitzen hoch über den Kassen. Die Silhouette
      // erscheint durch Verbundglas und hat weder Trefferbox noch Gegner-KI.
      const upper={x:-35,y,z:-105.74};
      G(upper.x,y,upper.z,0,()=>{
        B(0,2.81,0,8.45,.18,1.73,iron);
        for(const d of sides)B(d*4.12,3.46,0,.14,1.54,1.67,iron);
        B(0,3.67,-.49,8.28,1.62,.13,'#293b47');
        for(let i=-3;i<=3;i++)B(i*1.15,3.68,-.401,1.08,1.19,.041,'!#a0bbc1');
        for(let i=-6;i<=6;i++)B(i*.677,3.27,.69,.038,.88,.038,iron);
        B(0,3.72,.68,8.37,.06,.078,iron);
        B(0,3.29,.68,8.37,.04,.046,steel);
        S(-1.46,2.81,.89,2.26,.279,'PERSONALGANG',black,bone);
      });
      part('Galerieschatten',()=>{
        O(0,3.83,-.28,.27,.308,.17,black);B(0,3.36,-.29,.39,.66,.099,black,0,0,.14);
        for(const d of sides)B(.22*d,3.39,-.3,.11,.51,.086,black,0,0,d*.19);
      },(g,p,t,e,quiet)=>{
        const v=((t+1.94)%12)/12;g.visible=!quiet&&v<.51;
        g.position.x+=3.81-7.62*ease(v/.51);
      },upper);
      for(const counter of map.props){
        if(counter.kind!=='counter'||counter.z!==-103)continue;
        G(counter.x,y,counter.z,0,()=>{
          B(-.659,1.063,0,1.86,.032,.73,black);
          B(.067,1.088,0,.048,.04,.64,'!#df7556');
          B(.451,1.336,.133,.35,.217,.027,'#185951');
          for(let j=0;j<3;j++)B(.412,1.4-j*.058,.154,.21-j*.05,.022,.01,mint);
          S(-.73,.633,.481,1.12,.26,'KASSE '+(counter.x/5+9),iron,bone);
        });
      }
      part('Kassentransport',()=>{
        for(let j=0;j<8;j++)B(-1.534+.198*j,1.086,0,.021,.007,.68,steel);
      },(g,p,t)=>g.position.x+=(t*.41)%.198,{x:-35,y,z:-103});
    }
    if(kind==='logs'){
      const belt=map.props.find(p=>p.kind==='belt');
      if(belt){
        G(belt.x,belt.y,belt.z,0,()=>{
          for(const d of sides){
            B(d*1.17,1.39,0,.149,.21,12.07,iron);
            for(let j=0;j<14;j++)B(d*1.174,1.509,5.5-j*.84,.155,.032,.33,amber,.14);
          }
          B(0,1.429,0,2.23,.031,11.94,'#333d41');
          S(0,1.04,6.031,1.83,.368,'ZUFUHR  02',black,amber);
        });
        part('Förderband',()=>{
          for(let j=0;j<13;j++)B(0,1.462,5.71-j*.86,2.19,.042,.078,steel);
        },(g,p,t,scene,quiet)=>{
          g.position.z-=(t*1.18)%.86;
          g.position.y+=quiet?0:.013*Math.sin(23*t);
        },belt);
      }
      // Zwei Schichtlampen hoch über dem Schleppseil, eine wandernde Laufkatze.
      const winch={x:17.82,y,z:-135.4};
      G(winch.x,y,winch.z,0,()=>{
        B(0,5.74,0,23,.26,.34,iron);
        for(const d of sides){
          B(d*11.1,2.83,0,.34,5.67,.35,iron);
          T([d*9.36,5.65,0],[d*11,4.39,0],.073,steel);
          B(d*5.17,5.47,.19,1.11,.18,.28,lamp);
        }
      });
      part('Laufkatze',()=>{
        B(0,5.53,0,1.21,.59,.58,'#bd773c');
        for(const d of sides)C(d*.21,4.99,0,.024,.91,black);
        C(0,4.55,0,.24,.26,iron,'z');ring(0,4.24,0,.188,amber);
      },(g,p,t)=>g.position.x+=6.8*Math.sin(t*.21),winch);
    }


    return {update(s,camera){
      const quiet=options.motion===false,time=quiet?0:s.time||0;
      let p=L.sceneTravel(s);
      // Freie Partikel und fallende Kulissen kommen nach einem Abbruch zur Ruhe.
      // Körper mit Wegwirkung behalten exakt den von der Regie gelieferten Stand.
      if(s.scene?.phase==='cancelled'&&p>0){
        if(kind==='logs')p=p<.28?0:1;
        else if(kind==='glass')p=p<.05?0:1;
        else if(kind==='bell'||kind==='snow'||kind==='vent'||kind==='cabin')p=1;
      }
      for(const tick of ticks)tick(s,p,time,quiet,options.quality==='low',camera.position);
    }};
  };
})(globalThis.L4);
