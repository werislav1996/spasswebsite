'use strict';
// Die Ankunft liest die Serverzeit. Der Film setzt dieselbe Zeit ab dem Sieg
// fort, ohne den Spielstand oder die Wegsuche noch einmal anzufassen.
((L)=>{
  const clamp=x=>Math.max(0,Math.min(1,x));
  const smooth=x=>(x=clamp(x),x*x*(3-2*x));
  const pi=Math.PI, sides=[-1,1];
  function stop(map){
    const {x,z}=map.exit;
    // Die Kante des Stegs ist zugleich die hintere Kollisionsgrenze. Die
    // Karosserien fahren ausschliesslich ausserhalb des begehbaren Rechtecks.
    return {x,y:map.floor(x,z),z:z-6.85};
  }
  L.rescuePose=function rescuePose(map,s,motion=true){
    if(!map.rescue)return null;
    const {kind}=map.rescue,t=s.time||0,r=s.rescue;
    const phase=r?.phase||(!s.survival&&s.stage>=map.tasks.length?'boarding':'idle');
    const left=phase==='approach'?Math.max(0,(r?.arrivalAt??t+8)-t):phase==='boarding'||phase==='depart'?0:8;
    const depart=phase==='depart'?Math.max(0,t-(r.phaseAt??t)):0;
    const visible=phase==='boarding'||phase==='depart'||phase==='approach'&&left<=8;
    // Anfahrt mit bergseitiger Bremskurve, nach der Türfahrt zunächst
    // sanfter Anzug. Gleiche Position auch bei einem Sprung um viele Frames.
    const a=clamp((left-.85)/7.15),b=clamp((depart-.95)/4.05);
    const incoming=a*a*(1.53-.53*a),outgoing=b*b*(1.48-.48*b);
    const speed=visible?clamp(Math.max(a*(3.06-1.59*a)/1.47,b*(2.96-1.44*b)/1.52)):0;
    const door=smooth(1-left/.85)*(1-smooth(depart/.9));
    let {x,y,z}=stop(map),yaw=0,angle=0;
    if(kind==='train'){
      x+=-27*incoming+14.6*outgoing;
    }else if(kind==='heli'){
      x+=-16*incoming+11*outgoing;
      y+=18*incoming+13*smooth(b*.86)/smooth(.86);
      z+=-17*incoming-12*outgoing;
      yaw=-.44*incoming+.82*smooth(b);
      angle=motion?.086*Math.sin(pi*a)-.105*Math.sin(pi*b):0;
    }else{
      const length=28*incoming+21*outgoing;
      z-=length;y-=length/7;
      angle=motion?.04*Math.sin(pi*a)-.055*Math.sin(pi*b):0;
    }
    return {kind,phase,visible,x,y,z,yaw,angle,door,speed,depart,left};
  };
  L.departureCamera=function departureCamera(camera,map,s,motion=true){
    if(!map.rescue||s.rescue?.phase!=='depart')return;
    const v=L.rescuePose(map,s,motion),origin=stop(map);
    const k=smooth(v.depart/5),portrait=clamp((1.26-camera.aspect)/.72);
    const extra=portrait+Math.max(0,.48-camera.aspect)*3.5;
    let cx,cy,cz,tx=v.x-origin.x,ty=v.y-origin.y,tz=v.z-origin.z;
    if(v.kind==='train'){
      cx=6.62-k*10.1+tx*.78;cy=2.47+1.58*k+.52*extra;cz=10.36+k*.7+6.68*extra;
      tx+=.43-1.43*k;ty+=2.14;
      if(!motion){cx=9.2;cy=3.82;cz=15.45+12.5*extra;tx=7.13;ty=1.9;}
    }else if(v.kind==='heli'){
      cx=6.24+2.7*k;cy=2.39+6.25*k+1.15*extra;cz=10.42-7.12*k+6.42*extra;
      tx-=1.16-.48*k;ty+=2.04+.18*k;tz-=.18;
      if(!motion){cx=7.5;cy=4.36;cz=16.2+11.2*extra;tx=3.37;ty=7.15;tz=-4.9;}
    }else{
      cx=4.17-7.78*k;cy=2.25+1.03*Math.sin(pi*k)+ty*.68;cz=tz+8.35+.52*k+2.24*extra;
      ty+=2.53;
      if(!motion){cx=1.86;cy=2.63;cz=10.06+2.09*extra;tx=0;ty=1.76;tz=-3.74;}
    }
    camera.position.set(origin.x+cx,origin.y+cy,origin.z+cz);
    camera.lookAt(origin.x+tx,origin.y+ty,origin.z+tz);
    camera.updateMatrixWorld();
  };
  const steel='#6b777c',edge='#afc1bf',cream='#f2e5bf',dark='#26313a',black='#111922',glass='#24495b',
    red='#d12c1b',wine='#871e1c',gold='#e9b143',warm='!#ffcf80',lamp='!#fff4e2',green='!#90ffbf',stopLight='!#ff3720';
  L.rescueVehicle=function rescueVehicle({map,options,root,own,glowTex,moving,box:B,oval:O,rock:R,cyl:C,ring,tube:T,group:G,sign:S,glow}){
    const {kind}=map.rescue,train=kind==='train',heli=kind==='heli',gondola=kind==='gondola';
    const origin=stop(map), Q=pi/2;
    const floor=origin.y,dockZ=origin.z+1.85;
    const part=(name,draw,parent=root)=>{
      const node=moving(draw,()=>{});
      node.name='Rettung/'+name;
      if(parent!==root)parent.add(node);
      return node;
    };
    function cross(x,y,z,size,c){
      B(x,y,z,size,.294*size,.05,c); B(x,y,z,.294*size,size,.052,c);
    }
    function stripe(x,y,z,w,n){
      B(x,y,z,w,.22,.068,black);
      for(let i=0;i<n;i++)B(x+(i+.5)*w/n-w/2,y,z+.039,w/n*.42,.19,.033,gold,0,0,-.51);
    }
    function grille(x,y,z,w,h,n){
      B(x,y,z,w,h,.069,black);
      for(let j=0;j<n;j++)B(x,y+h*((j+.5)/n-.5),z+.052,w*.93,h/n*.44,.067,steel,0,.23);
    }
    // Die Einfassung liegt auf derselben Kante wie die letzte Wand der Karte.
    // In deren Mitte bleibt ein kurzer, gut markierter Weg zum Fahrzeug frei.
    G(origin.x,floor,dockZ,0,()=>{
      const extent=map.zones.at(-1).w*.5;
      const gap=train?1.68:heli?1.22:1.39;
      for(const s of sides){
        const w=extent-gap;
        B(s*(gap+w/2),.12,0,w,.24,.33,dark);
        for(let h=.54;h<1.42;h+=.56)B(s*(gap+w/2),h,0,w,.084,.119,steel);
        for(let i=gap;i<extent;i+=1.71)B(s*i,.62,0,.083,1.21,.092,steel);
        B(s*gap,.73,.015,.17,1.47,.24,gold);
        for(let j=0;j<3;j++)B(s*gap,.37+j*.32,.15,.18,.14,.047,black);
        B(s*gap,1.48,0,.24,.07,.28,lamp);
      }
      stripe(0,.13,.073,2*gap,11);
      for(let j=0;j<5;j++)for(const s of sides){
        B(s*.39,.107,j*1.22+2.1,.87,.045,.146,j%2?cream:gold,-s*.49);
      }
    });
    if(train)railway();else if(heli)helipad();else valley();
    const body=part(kind,train?engine:heli?helicopter:cabin);
    const truck=gondola&&part('Laufwerk',()=>{
      B(0,-.52,0,1.57,.24,1.14,dark);
      for(const s of sides){
        B(.56*s,-.27,0,.27,.3,2.22,steel);
        for(const a of sides){
          C(.56*s,-.16,a*.74,.24,.18,black,'x');
          C(.56*s,-.16,a*.74,.12,.25,red,'x');
        }
      }
    });
    const step=train&&part('Trittbrett',()=>{
      for(let j=0;j<3;j++)B(0,1.04-.26*j,1.72+j*.13,3.02,.13,.34,j===2?gold:steel);
      for(const s of sides)T([1.52*s,1.92,1.57],[1.52*s,.82,2.11],.043,gold);
    },body);
    const wheels=[];
    if(train)for(const s of sides)for(let j=0;j<3;j++){
      const wheel=part('Achse',()=>{
        for(let i=0;i<4;i++)B(0,0,0,.59,.038,.032,edge,0,0,i*pi*.25);
      },body);
      wheel.position.set(s*(2.58+j*1.07),.56,1.442); wheels.push(wheel);
    }
    const doors=sides.map(s=>part('Tür'+s,()=>door(s),body));
    const rotor=heli?part('Rotor',blades,body):null;
    const tail=heli?part('Heckrotor',tailRotor,body):null;
    const lampNode=part('Einstieg',()=>{
      for(const s of sides)B(s*(train?1.5:heli?.94:1.2),1.64,train?1.68:heli?1.56:1.73,.061,1.88,.071,green);
    },body);
    const beam=new THREE.PointLight(0xffedb0,0,11,1.67);
    root.add(beam);
    let points,cloud,shadow;
    const wind=dust();
    function update(s){
      const p=L.rescuePose(map,s,options.motion!==false);
      body.visible=p.visible;wind.visible=p.visible;beam.intensity=0;
      if(truck)truck.visible=p.visible;
      if(!p.visible)return;
      const t=s.time||0;
      body.position.set(p.x,p.y,p.z);
      body.rotation.set(0,p.yaw,p.angle,'YXZ');
      if(truck){
        // Das Laufwerk bleibt auf beiden Seilen. Nur die darunter hängende
        // Kabine pendelt um ihren oberen Aufhängepunkt.
        truck.position.set(p.x,p.y+5.88,p.z);
        truck.rotation.x=-Math.atan(1/7);
        body.position.x+=5.32*Math.sin(p.angle);
        body.position.y+=5.32*(1-Math.cos(p.angle));
      }
      for(let i=0;i<2;i++)doors[i].position.x=sides[i]*p.door*(train?1.51:heli?1.01:1.19);
      if(train){
        step.position.z=(p.door-1)*.75;
        for(const wheel of wheels)wheel.rotation.z=(origin.x-p.x)/.446;
      }
      lampNode.visible=p.door>.94;
      if(heli){
        rotor.position.set(.1,4.13,0);rotor.rotation.y=t*19.36;
        tail.position.set(-6.75,2.45,.36);tail.rotation.z=-t*29.62;
      }
      beam.position.set(p.x+(train?4.14:heli?1.4:0),p.y+2.08,p.z+2.15);
      beam.intensity=(heli?15:11)*(1-.3*p.speed);
      if(p.door>.02)beam.intensity+=p.door*6;
      updateDust(p,t);
    }
    return {update};
    function railway(){
      G(origin.x,floor,origin.z,0,()=>{
        B(0,-.31,-3,84,.58,10.3,'#51473f');
        for(const s of sides){
          B(0,.04,.76*s,77,.12,.15,steel);
          B(0,.115,.76*s,77,.044,.098,edge);
        }
        for(let j=-46;j<=46;j++)B(j*.73,.019,0,.26,.086,2.55,'#554032');
        for(const s of sides){
          // Die beiden Tunnel liegen hinter der seitlichen Spielbegrenzung.
          const u=s<0?-23.5:21;
          G(u,0,0,-s*Q,()=>{
            B(0,3,-8.24,8,6,.24,black);
            B(0,5.65,0,9,1.07,4.82,'#4b555d');
            B(0,5.17,2.43,5.9,.14,.086,gold);
            for(const a of sides){
              B(a*3.49,2.64,0,1.76,5.34,4.78,steel);
              B(a*2.75,2.55,2.43,.26,5.08,.14,black);
              for(let j=0;j<6;j++)B(a*2.75,.44+j*.76,2.52,.26,.29,.081,gold,0,0,-a*.46);
            }
            S(0,5.66,2.47,3.33,.59,s<0?'WERK  7':'TALSTRECKE',dark);
          });
        }
        // Mauer und Signaltafeln im Gegenlicht hinter dem Zug.
        B(0,1.33,-4.44,54,3.13,.29,'#48565e');
        for(let j=-7;j<=7;j++)B(3.58*j,1.46,-4.26,.27,3.13,.24,black);
        for(const s of sides){
          const x=s*8.9;
          B(x,2.03,-2.75,.17,4.1,.22,steel);
          B(x,4.04,-2.71,.6,1.89,.39,black);
          for(let j=0;j<3;j++)C(x,3.47+j*.56,-2.48,.174,.16,j===1?warm:glass,'z');
          S(x,2.49,-2.47,.81,.62,'7',dark);
          for(let i=0;i<5;i++){
            const u=s*(4.51+4.51*i);
            B(u,4.3,-9,4.31,8.5+(i%2)*3.7,4.43,'#3f505f');
            for(let j=0;j<4;j++)B(u,4.28+j*1.04,-6.71,3.76,.46,.09,(j+i)%4?glass:warm);
          }
        }
        for(const u of [-15.2,1.2,16.8]){
          B(u,3.69,-3.56,.24,7.4,.25,steel);
          B(u,7.23,-1.41,.22,.18,5.43,steel);
          T([u,5.53,-3.54],[u,7.17,.71],.071,steel);
          C(u,6.44,0,.052,1.41,edge);
        }
        C(0,5.76,0,.037,54,black,'x');
        C(0,7.06,0,.034,54,black,'x');
      });
    }
    function helipad(){
      G(origin.x,floor,origin.z,0,()=>{
        B(0,-.4,-4.44,26,.71,12.6,dark);
        for(let j=-5;j<=5;j++)B(j*2.35,-.067,-4.22,2.31,.13,11.86,'#42545d');
        for(const s of sides){
          B(s*12.75,.06,-4.14,.24,.12,12.31,edge);
          B(s*6.17,.063,-9.82,12.5,.12,.16,gold);
          for(let j=0;j<5;j++){
            const v=-.64-j*2;
            B(s*10.72,.18,v,.31,.36,.34,steel);
            B(s*10.72,.41,v,.2,.15,.21,stopLight);
          }
        }
        for(let j=0;j<28;j++){
          const u=pi*j/14;
          B(4.73*Math.sin(u),.096,4.73*Math.cos(u),1.09,.022,.18,'#e0be69',u);
        }
        for(const s of sides)B(s*.94,.112,0,.52,.045,3.57,cream);
        B(0,.112,0,2.32,.045,.57,cream);
        for(let j=0;j<9;j++)for(const s of sides){
          const h=7+((j*17+4)%11);
          const u=s*(3.27+j*5.84),v=-34-(j%3)*5;
          B(u,h*.5-11,v,5.61,h,5.48,'#2a3947');
          for(let k=0;k<4;k++)B(u,h-12.2-k*2,v+2.78,4.77,.48,.089,(j+k)%3?glass:warm);
          if(j%2)C(u,h-9.7,v,.056,2.81,dark);
          if(j%2)C(u,h-8.12,v,.115,.22,stopLight);
        }
      });
    }
    function valley(){
      G(origin.x,floor,origin.z,0,()=>{
        // Tragseile bis zum Umlenkmast. Ihr Gefälle ist genau die Steigung
        // der Laufkatze aus rescuePose. Die Kabine bleibt dabei lotrecht.
        for(const s of sides){
          T([s*.56,5.88,0],[s*.56,5.88-84/7,-84],.056,steel);
          T([s*.56,5.88,0],[s*.56,5.88,41],.063,steel);
          for(let j=0;j<3;j++){
            const v=-31-20*j,h=5.88+v/7;
            T([s*1.92,-16,v],[s*.94,h-.21,v],.18,dark);
            B(0,h-.28,v,3.81,.27,.26,dark);
            B(s*1.73,h+.055,v,.16,.24,.18,stopLight);
            C(s*.56,h-.14,v,.16,.24,black,'x');
            for(let i=0;i<6;i++){
              const k=(h+15)/6;
              T([-s*1.35,-15+i*k,v],[s*1.35,-15+(i+1)*k,v],.069,steel);
            }
          }
          B(s*4.69,3.26,.16,.49,6.54,.74,steel);
          B(s*4.71,3.19,.48,.23,5.46,.09,gold);
          B(s*2.16,6.65,.17,5.03,.53,.86,dark);
          for(let i=0;i<4;i++){
            C(s*.56,5.72,.88+i*.59,.23,.22,red,'x');
            B(s*.69,6.17,.88+i*.59,.12,.98,.12,steel);
          }
        }
        B(0,6.53,.64,9.75,.14,.12,warm);
        S(-2.98,6.76,.66,2.87,.48,'2146 m','#21524d');
        B(0,-18.46,-42,119,2.3,95,'#9bbed4');
        for(let j=0;j<19;j++){
          const u=(j-9)*7.76,v=-53-6.7*Math.cos(j*4.51),h=14.2+Math.sin(j*1.743)*4.3+Math.cos(j*.55)*5;
          R(u,h-16,v,36,37,28,'#334451',j*.714,-.31,.21);
          R(u+1.5,h-8.6,v,25,24,21,'#9db8ce',j*.714,-.31,.21);
        }
        for(let j=0;j<35;j++){
          const u=((j*23)%67-34)*1.8,v=-27-(j*19%52),h=8+(j*79)%19;
          if(Math.abs(u)<6&&v>-44)continue;
          R(u,-19.75,v,14,h*1.84,18,'#3b5465',j*.47,.1);
          R(u,-19.75+h*.47,v,11,h*.91,13,'#a4bed4',j*.47,.14);
        }
        for(let j=0;j<100;j++){
          const s=j%2?1:-1,v=-(j*19%47)-3,u=s*(6+(j*7%19));
          const h=3.8+(j*13%17)*.31,y=-13+(j%7)*.63;
          C(u,y+h*.52,v,h*.22,h,'#18383a','y','cone');
          C(u,y+h*.69,v,h*.151,h*.71,'#a8c1cf','y','cone');
        }
        // Warme Feriensiedlung tief am Gegenhang.
        for(let j=0;j<13;j++){
          const u=(j*13%31)-15,v=-21-j%3*5,h=-13+(j%4)*.74;
          B(u,h,v,2.71,3.54,2.47,'#73564a');
          for(const s of sides){
            B(u+s*.73,h+1.93,v,1.78,.23,3,'#b8ceda',0,0,-s*.34);
            for(let k=0;k<2;k++)B(u+s*.67,h+.95-k*1.22,v+1.26,.54,.61,.07,warm);
          }
        }
      });
    }
    function interior(w,z,y){
      B(0,y,-z,w,.16,.34,dark);
      B(0,y+.56,-z,w,.21,.31,'#362f2c');
      for(const s of sides){
        B(s*w*.27,y+.87,-z+.21,w*.43,.81,.22,'#426166',0,-.13);
        B(s*w*.27,y+.42,-z+.54,w*.42,.18,.91,'#344d55');
        B(s*w*.27,y+1.29,-z+.19,w*.26,.27,.18,dark);
        B(s*w*.27,y+1.61,-z+.15,.093,.21,.083,warm);
      }
    }
    function engine(){
      // Zwei Führerstände, mittleres Rettungsabteil und gefederte Drehgestelle.
      B(0,.82,0,11.52,.32,3.13,dark);
      B(0,1.08,0,11.62,.29,3.08,wine);
      B(0,2.31,-1.44,11.34,2.57,.16,red);
      B(0,3.48,0,11.32,.33,3.06,red);
      B(0,3.71,0,11.48,.18,3.08,steel);
      B(0,3.84,0,8.04,.16,2.56,dark);
      B(0,2.53,-1.32,4.96,1.4,.14,glass);
      interior(3.1,1.27,1.14);
      for(const s of sides){
        const u=4.56*s;
        B(s*2.59,2.24,0,1.99,2.23,3.06,red);
        B(s*2.59,1.31,1.56,2.08,.26,.11,cream);
        grille(s*2.53,2.46,1.55,1.47,.97,8);
        B(s*1.62,2.21,1.54,.18,2.26,.17,edge);
        C(s*1.57,2.19,1.69,.047,2.14,edge);
        B(u,1.63,0,2.34,1.19,3.13,red);
        B(u,2.63,0,2.33,1.19,3.05,glass);
        B(u,3.31,0,2.39,.25,3.16,red);
        B(s*5.66,2.62,0,.32,1.39,3.09,glass,0,0,s*.16);
        B(s*5.76,1.52,0,.33,1.09,3.11,wine);
        B(s*5.78,1.93,0,.37,.22,3.15,cream);
        B(s*5.75,2.64,0,.14,1.15,.1,edge,0,0,s*.16);
        B(s*5.77,1.08,0,.48,.28,3.35,dark);
        B(s*6.12,.83,0,.68,.22,.37,steel);
        B(s*6.47,.84,0,.28,.31,.44,black);
        for(const side of sides){
          const v=side*1.55;
          B(s*3.53,2.55,v,.21,1.63,.17,red);
          B(s*5.57,2.67,v,.16,1.46,.16,red,0,0,s*.16);
          B(s*4.43,2.68,v,.08,1.26,.09,black);
          B(u,1.91,v,2.17,.19,.16,cream);
          B(u,2.08,v,2.22,.067,.23,dark);
          B(s*5.69,.75,side*.98,.31,.45,.59,black);
          C(s*5.97,1.51,side*1.06,.22,.18,black,'x');
          C(s*6.08,1.51,side*1.06,.157,.082,s===1?lamp:stopLight,'x');
          if(s===1)glow(s*6.2,1.47,side*1.06,3.26,'#ffe3a6',0,.81);
          C(s*5.86,3.32,side*.66,.089,.22,lamp,'x');
          for(let i=0;i<3;i++){
            const a=s*(2.58+i*1.07);
            C(a,.56,side*1.16,.446,.49,black,'z');
            C(a,.56,side*1.37,.295,.125,steel,'z');
            C(a,.56,side*1.47,.11,.12,black,'z');
          }
          B(s*3.65,.68,side*1.43,3.52,.24,.16,dark);
          for(let j=0;j<4;j++)B(s*(2.44+j*.79),.68,side*1.51,.14,.52,.096,steel);
        }
        G(s*6.011,1.54,0,s*Q,()=>S(0,0,0,1.21,.29,'Re  407',black,cream));
        cross(s*5.21,1.56,1.601,.56,cream);
        B(s*3.68,4.01,0,1.69,.35,1.96,steel);
        for(let i=0;i<8;i++)B(s*3.68+(i-3.5)*.17,4.19,0,.066,.054,1.82,black);
        for(const v of [-.63,.63]){
          T([s*2.01,3.93,v],[s*.33,4.91,v],.065,red);
          T([s*.33,4.91,v],[s*1.58,5.64,v],.056,edge);
        }
        C(s*1.58,5.67,0,.053,2.06,dark,'z');
      }
      S(0,3.43,1.576,3.08,.323,'RIED   •   RETTUNGSZUG',black,'#ffce6e');
      B(0,3.08,1.42,3.09,.11,.18,lamp);
      B(0,1.16,1.49,3.1,.17,.38,steel);
    }
    function helicopter(){
      // Die Nase weist in +X. Die lange Schiebetür öffnet zur Dachkante (+Z).
      B(-.15,1.06,0,3.56,.51,2.72,red);
      B(-.17,2.8,0,3.93,.55,2.66,cream);
      B(-.51,1.95,-1.28,3.78,1.73,.24,red);
      B(-1.73,1.93,0,1.32,2.09,2.78,red);
      O(-2.09,1.9,0,2.64,2.42,2.7,red);
      O(1.93,1.84,0,3.42,2.64,2.93,red);
      O(2.02,2.19,0,3.23,2.19,2.94,glass);
      O(2.31,1.22,0,2.74,1.16,2.8,red);
      O(.09,3.13,0,4.7,.92,2.62,red);
      interior(1.94,1.17,.95);
      for(const s of sides){
        const z=1.35*s;
        B(1.31,2,z,.67,1.48,.11,glass);
        B(1.12,1.91,z,.094,1.67,.15,cream);
        B(-1.24,1.96,z,.22,1.81,.15,cream);
        B(-1.73,2.13,z,.73,.83,.099,glass);
        T([1.85,3.12,.66*s],[2.58,2.73,1.21*s],.058,cream);
        T([2.58,2.73,1.21*s],[3.21,1.68,1.04*s],.06,cream);
        T([1.31,2.82,z],[1.9,1.39,z],.063,cream);
        T([2.72,2.95,.048*s],[3.62,1.73,.048*s],.056,red);
        B(-.09,1.29,z,4.41,.16,.12,cream);
        B(-.41,2.83,z,3.41,.094,.136,dark);
        C(-.19,.23,1.27*s,.112,4.61,dark,'x');
        T([2.11,.23,s*1.27],[2.64,.49,s*1.27],.109,dark);
        for(const u of [-1.45,1.49])T([u,.24,1.27*s],[u*.8,1.17,s*.8],.093,steel);
        C(-.72,3.32,.789*s,.35,2.48,wine,'x');
        C(-2.07,3.37,.789*s,.25,.5,dark,'x');
        C(-2.34,3.37,.789*s,.19,.066,black,'x');
        B(-5.86,2.58,1.01*s,.66,.12,2.07,red,.2*s);
        B(-5.86,2.64,1.98*s,.62,.31,.086,s>0?green:stopLight);
      }
      B(-4.47,2.17,0,4.63,.69,.69,red,0,0,-.102);
      B(-4.58,2.27,.35,4.2,.153,.07,cream,0,0,-.102);
      B(-6.66,2.96,0,.63,2.22,.29,red,0,0,.26);
      B(-6.94,3.95,0,.59,.28,.31,cream,0,0,.26);
      B(-7.04,4.14,0,.17,.104,.17,stopLight);
      glow(-7.1,4.21,0,2.5,'#ff4028',3,.79);
      C(.1,3.66,0,.141,.94,steel);
      C(.1,3.9,0,.32,.15,black);
      for(let j=0;j<4;j++)T([.1,3.99,0],[.1+Math.sin(j*Q)*.61,4.14,Math.cos(j*Q)*.61],.036,steel);
      S(-4.25,2.23,.395,1.59,.31,'HB-R03',wine,cream);
      S(-.08,2.99,1.349,1.97,.27,'FLUGWACHE  03','#922621',cream);
      cross(-1.78,1.51,1.439,.62,cream);
      B(-.03,.73,1.53,2.05,.09,.47,steel);stripe(-.03,.73,1.79,2.01,7);
      O(2.87,1.08,1,.52,.39,.43,lamp);
      glow(2.98,1.04,1.23,2.68,'#fff2b7',0,.8);
      C(.72,2.77,1.51,.126,.46,steel,'z');
      C(.72,2.77,1.74,.123,.085,gold,'z');
      T([.72,2.73,1.73],[.79,2.32,1.73],.024,black);
      ring(.79,2.27,1.73,.084,gold);
    }
    function blades(){
      C(0,0,0,.31,.29,steel);
      for(let j=0;j<5;j++)G(0,0,0,j*2*pi/5,()=>{
        B(.48,0,0,.84,.129,.116,edge);
        B(3.54,0,-.09,5.48,.065,.31,black,.048,0,.013);
        B(6.17,.033,-.22,.36,.071,.32,gold,.048);
        B(5.77,.027,-.21,.14,.071,.31,edge,.048);
      });
    }
    function tailRotor(){
      C(0,0,0,.14,.41,steel,'z');
      for(let i=0;i<4;i++){
        const a=i*Q;
        B(Math.cos(a)*.58,Math.sin(a)*.58,0,1.15,.113,.052,black,0,0,a);
        B(Math.cos(a)*1.1,Math.sin(a)*1.1,0,.15,.123,.057,cream,0,0,a);
      }
    }
    function cabin(){
      B(0,.24,0,5.42,.41,3.34,wine);
      B(0,.46,0,5.27,.135,3.38,edge);
      B(0,3.13,0,5.45,.32,3.49,red);
      B(0,3.39,0,5.39,.19,3.39,cream);
      B(0,3.54,0,4.49,.13,2.84,steel);
      B(0,1.27,-1.57,5.1,2.64,.19,red);
      B(0,2.14,-1.45,4.89,1.53,.121,glass);
      interior(3.51,1.21,.49);
      for(const s of sides){
        const u=s*1.89;
        B(u,.96,0,1.49,1.41,3.28,red);
        B(u,2.14,0,1.44,1.65,3.22,glass);
        B(u,1.31,1.61,1.44,.16,.14,cream);
        B(u,2.94,1.62,1.44,.14,.12,dark);
        B(2.6*s,2.14,0,.12,1.68,.115,steel);
        for(const a of sides)B(s*2.59,1.77,1.55*a,.17,2.78,.16,steel);
        B(s*1.18,1.78,1.58,.12,2.56,.16,edge);
        B(s*2.71,1.38,0,.134,.15,3.39,cream);
        C(s*1.17,1.94,1.75,.041,2.02,edge);
        T([s*1.84,3.57,0],[s*.42,5.32,0],.139,steel);
        T([s*1.82,3.59,.65],[s*.29,5.3,0],.088,edge);
        B(s*2.32,.82,1.67,.14,.36,.07,warm);
        glow(s*2.32,.81,1.75,1.58,'#fabb64',0,.67);
      }
      B(0,2.89,1.33,2.3,.087,.27,lamp);
      S(0,3.22,1.771,3.68,.41,'EICHENALP   •   04',wine,cream);
      S(-1.78,.91,1.68,.85,.37,'04',wine,cream);
      cross(1.82,.87,1.69,.49,cream);
      stripe(0,.36,1.71,2.39,9);
    }
    function door(s){
      const w=train?1.49:heli?.97:1.15,h=train?2.03:heli?1.79:2.34;
      const y=train?2.095:heli?1.89:1.675,z=train?1.598:heli?1.493:1.69;
      const x=w*s*.5;
      B(x,y,z,w,h,.13,train?cream:red);
      B(x,y+.26,z+.071,w*.77,h*.52,.063,black);
      B(x,y+.26,z+.11,w*.68,h*.46,.044,glass);
      B(x,y-h*.37,z+.087,w*.98,.122,.062,train?red:cream);
      B(s*.053,y,z+.091,.07,h,.063,black);
      C(s*.127,y-.22,z+.143,.028,.32,edge);
      B(s*(w-.07),y,z+.086,.055,h,.054,steel);
      B(x,y+.82,z+.107,w*.28,.033,.057,lamp);
    }
    // Der Wind läuft aus der Spielzeit und einer festen Folge individueller
    // Partikelphasen. Keine emittierten Altlasten bei Pause oder Wiedereinstieg.
    function dust(){
      const g=new THREE.Group();root.add(g);
      g.name='Rettung/Wirbel';
      const geo=own(new THREE.BufferGeometry());
      points=new THREE.BufferAttribute(new Float32Array((heli?272:164)*3),3);
      points.setUsage(THREE.DynamicDrawUsage);
      geo.setAttribute('position',points);
      const material=own(new THREE.PointsMaterial({map:glowTex,transparent:true,depthWrite:false,
        color:gondola?0xe3f3ff:heli?0x92a4b2:0xc3a688,size:gondola?.145:heli?2.31:.88,opacity:.69}));
      cloud=new THREE.Points(geo,material);cloud.frustumCulled=false;g.add(cloud);
      shadow=new THREE.Mesh(own(new THREE.PlaneGeometry(train?17:10,train?6.8:7.5)),
        own(new THREE.MeshBasicMaterial({color:0x030a10,map:glowTex,transparent:true,depthWrite:false})));
      shadow.rotation.x=-Q;g.add(shadow);
      return g;
    }
    function updateDust(p,t){
      const steady=options.motion===false,light=options.quality==='low';
      const n=Math.round(points.count*(light?.34:1));
      const lift=p.y-floor,speed=p.speed;
      wind.position.set(p.x,floor,p.z);
      shadow.visible=!gondola&&lift<8;
      shadow.material.opacity=.98*(1-clamp(lift/8));
      shadow.position.y=heli?.153:.21;
      cloud.visible=(heli&&lift<8)||(gondola&&p.phase!=='idle')||train&&speed>.012;
      if(!cloud.visible)return;
      cloud.material.opacity=(steady?.31:.81)*(train?Math.min(1,speed*1.65):heli?.4*(1-clamp(lift/9)):.99);
      cloud.geometry.setDrawRange(0,n);
      const time=t*(steady?.25:1);
      for(let i=0;i<n;i++){
        const f=(time*(.55+(i%7)*.034)+i*.754877666)%1;
        const a=i*2.399963+f*.72;
        if(heli){
          const radius=1.37+f*6.53;
          points.setXYZ(i,Math.cos(a)*radius,.13+Math.sin(f*pi)*(.21+i%11*.072),Math.sin(a)*radius);
        }else if(train){
          points.setXYZ(i,(i%2?3.6:-3.6)-speed*f*3.8+Math.sin(a)*1.12,.19+f*.82,Math.cos(i)*1.57+f*.66);
        }else{
          points.setXYZ(i,Math.sin(a)*4.53+f*1.73,lift+(1-f)*5.3,Math.cos(a)*3.7+f*2.55);
        }
      }
      points.needsUpdate=true;
    }
  };
})(globalThis.L4=globalThis.L4||{});
