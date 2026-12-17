// Darstellung folgt ausschliesslich dem replizierbaren Zustand. Keine Treffer-,
// Kollisions- oder Aufnahmeentscheidungen in der Grafik.
;(() => {
  'use strict'
  const L=globalThis.L4
  const {T,PI,vector,clamp,ramp,resources,actor,prop,held,metal,lengths}=L.art
  const portable=new Set(['kit','pills','pipe','molotov','ammo','dual','pistol','pump','m16','uzi','auto','mini'])
  function mask(bank,sharp) {
    return bank.get('mask'+sharp,()=>{
      const c=document.createElement('canvas');c.width=c.height=96
      const ctx=c.getContext('2d'),g=ctx.createRadialGradient(48,48,0,48,48,48)
      g.addColorStop(0,'white')
      g.addColorStop(sharp?.59:.26,sharp?'#ffffffd4':'#ffffff7c')
      g.addColorStop(1,'#ffffff00');ctx.fillStyle=g;ctx.fillRect(0,0,96,96)
      return bank.own(new T.CanvasTexture(c))
    })
  }
  // Nahtloses kleines Rauschfeld. Das Feuer benutzt drei versetzt aufsteigende
  // Frequenzen, die Rauchschicht darüber dasselbe Feld mit langsamerem Auftrieb.
  function noise(bank) {
    return bank.get('flame-noise',()=>{
      const n=96, bytes=new Uint8Array(n*n*4)
      let state=7113
      for(let i=0;i<bytes.length;i+=4) {
        state=(Math.imul(1664525,state)+1013904223)>>>0
        bytes[i]=bytes[i+1]=bytes[i+2]=state>>>24;bytes[i+3]=255
      }
      const map=bank.own(new T.DataTexture(bytes,n,n,T.RGBAFormat))
      map.wrapS=map.wrapT=T.RepeatWrapping
      map.minFilter=map.magFilter=T.LinearFilter;map.needsUpdate=true
      return map
    })
  }
  function plume(bank,key,clock,smoke) {
    const mat=new T.MeshBasicMaterial({transparent:true,depthWrite:false,map:noise(bank),toneMapped:false})
    mat.customProgramCacheKey=()=>key
    mat.onBeforeCompile=shader=>{
      shader.uniforms.pulseTime=clock
      shader.vertexShader='varying float phase;\n'+shader.vertexShader.replace('#include <begin_vertex>',
        '#include <begin_vertex>\nphase=dot(instanceMatrix[3].xz,vec2(.31,.76));')
      shader.fragmentShader='varying float phase;uniform float pulseTime;\n'+shader.fragmentShader
        .replace('#include <map_fragment>',`
          vec2 st=vMapUv;
          float t=pulseTime*${smoke?'.19':'.85'};
          vec2 field=vec2(st.x+phase,st.y-t);
          float u=texture2D(map,field*vec2(.041,.058)).r;
          float v=texture2D(map,(field+vec2(.12*u,-.21*t))*.115).r;
          float w=texture2D(map,(field+vec2(.13*v,-.14*t))*.235).r;
          float grain=u*.56+v*.31+w*.13;
          vec2 d=(st-.5)*2.;
          ${smoke?`
            float soft=1.-smoothstep(.16,1.,length(d)+.32*(grain-.5));
            diffuseColor=vec4(mix(vec3(.013,.017,.024),vec3(.088,.086,.09),grain),soft*(.39+grain*.45));`:`
            float x=abs(d.x+(u-.5)*(.28+.53*st.y)+.18*(v-.5));
            float flame=1.05-st.y*.96-x*(.99+.32*st.y)+(grain-.55)*1.17;
            float edge=smoothstep(.0,.16,st.y)*(1.-smoothstep(.7,1.,abs(d.x)))*(1.-smoothstep(.81,.992,st.y));
            vec3 hot=mix(vec3(.72,.035,.002),vec3(1.,.295,.008),smoothstep(.0,.43,flame));
            hot=mix(hot,vec3(1.,.89,.33),smoothstep(.41,.86,flame));
            diffuseColor=vec4(hot,edge*smoothstep(-.091,.18,flame)*.94);`}
        `)
    }
    return mat
  }
  // Je ein Aufruf für alle Schatten, Feuerpunkte und alle Materialsplitter.
  function cloud(bank,parent,key,capacity,options={}) {
    const geo=bank.geometry('cloud'+key,()=>options.solid?new T.OctahedronGeometry(1):new T.PlaneGeometry(1,1))
    const mat=bank.material('cloud'+key,()=>options.clock?plume(bank,key,options.clock,options.smoke):new T.MeshBasicMaterial({
      color:0xffffff,transparent:!options.solid,depthWrite:!!options.solid,toneMapped:false,
      opacity:options.opacity??1,map:options.solid?null:mask(bank,options.sharp),
      blending:options.add?T.AdditiveBlending:T.NormalBlending
    }))
    const pool=bank.own(new T.InstancedMesh(geo,mat,capacity))
    pool.name=key;pool.frustumCulled=false;pool.count=0;pool.renderOrder=options.order||0
    pool.instanceMatrix.setUsage(T.DynamicDrawUsage)
    parent.add(pool)
    const t=new T.Object3D(),c=new T.Color()
    function add(x,y,z,sx,sy,sz,color,rotation,alpha=1){
      if(pool.count>=capacity)return
      t.position.set(x,y,z);t.scale.set(sx,sy,sz)
      if(rotation?.isQuaternion)t.quaternion.copy(rotation)
      else t.rotation.set(rotation??-PI/2,0,0)
      t.updateMatrix()
      pool.setMatrixAt(pool.count,t.matrix)
      pool.setColorAt(pool.count,c.set(color).multiplyScalar(alpha))
      pool.count++
    }
    return {add,reset(){pool.count=0},flush(){
      pool.visible=pool.count>0
      if(pool.visible){pool.instanceMatrix.needsUpdate=true;pool.instanceColor.needsUpdate=true}
    }}
  }
  function stock(bank,k) {
    const node=new T.Group(),object=prop(bank,k)
    node.name=k;node.add(object)
    if(k==='turret') {
      const legs=bank.mesh('tripod',metal(bank),b=>{
        b.cyl(0x323a3c,0,.785,0,.058,.96)
        b.cyl(0x808477,0,1.152,0,.132,.128)
        for(let i=0;i<3;i++) {
          const a=i*PI*2/3, x=.503*Math.sin(a),z=.503*Math.cos(a)
          b.link(0x57615e,0,.879,0,x,.062,z,.046,.031)
          b.box(0x272827,x,.04,z,.172,.083,.176)
          b.link(0x333a3b,0,.328,0,x*.81,.193,z*.81,.021)
        }
      })
      node.add(legs)
      object.position.y=1.325
    }else if(lengths[k]){
      object.rotation.z=PI/2
      object.rotation.y=-PI*.43
      object.position.y=.051
      object.scale.multiplyScalar(1.18)
      if(k==='dual'){
        const second=object.clone()
        second.position.set(-.166,.055,.215);node.add(second)
      }
    }else if(k==='kit'){
      object.rotation.x=-PI/2
      object.position.y=.078
      object.scale.multiplyScalar(1.3)
    }else if(k==='pipe'||k==='molotov'||k==='pills'){
      object.position.y={pipe:.153,molotov:.181,pills:.09}[k]
      object.scale.multiplyScalar(1.27)
    }
    return node
  }

  function firstPerson(bank) {
    const scene=new T.Scene(),camera=new T.PerspectiveCamera(57,1,.012,5)
    scene.add(new T.HemisphereLight(0xddf0ff,0x977661,1.31))
    const key=new T.DirectionalLight(0xffe2bd,2.15),rim=new T.DirectionalLight(0xaddaff,2.5)
    key.position.set(-3,4,2);rim.position.set(3,2,-4)
    const flare=new T.PointLight(0xffab56,0,1.45)
    scene.add(key,rim,flare)
    const smokeTex=mask(bank,false)
    const bursts=[],sources=[],shells=[]
    let equipped='',hero=-1,phase=0,oldYaw=0,oldPitch=0,show=false
    const sway={x:0,y:0},muzzle=vector(0,0,0),port=vector(0,0,0)
    function eject(m,k,side) {
      const large=k==='pump'||k==='auto'
      m.port.getWorldPosition(port)
      const casing=bank.mesh('case'+large,metal(bank),b=>{
        b.tube(large?0xaf2920:0xcd9248,0,0,0,large?.009:.005,large?.052:.026)
        b.tube(0xf2cc86,0,0,large?.024:.012,large?.01:.0058,large?.009:.003)
        b.tube(0x4c3924,0,0,large?-.026:-.013,large?.007:.0038,.002)
      })
      casing.position.copy(port)
      scene.add(casing)
      shells.push({casing,age:0,vx:side*(.92+Math.random()*.42),vy:.83+Math.random()*.63})
      m.blast.getWorldPosition(muzzle)
      flare.position.copy(muzzle);flare.intensity=.385
      const mat=new T.SpriteMaterial({map:smokeTex,transparent:true,opacity:.24,color:0xb7c3ce,depthWrite:false})
      const sprite=new T.Sprite(mat)
      sprite.position.copy(muzzle)
      scene.add(sprite);bursts.push({sprite,age:0})
    }
    function update(p,dt,time,aspect){
      show=!!p&&!p.dead&&!!p.weapon&&!(p.weapon==='mini'&&p.zoom)
      if(!show)return
      if(camera.aspect!==aspect){camera.aspect=aspect;camera.updateProjectionMatrix()}
      if(equipped!==p.weapon||hero!==p.id){
        for(const m of sources)m.mount.removeFromParent()
        sources.length=0;equipped=p.weapon;hero=p.id
        if(equipped==='dual') for(const side of [1,-1])sources.push(held(bank,'pistol',hero,side,true))
        else sources.push(held(bank,equipped,hero))
        for(const m of sources) scene.add(m.mount)
        oldYaw=p.yaw;oldPitch=p.pitch
      }
      const delta=Math.atan2(Math.sin(p.yaw-oldYaw),Math.cos(p.yaw-oldYaw))
      sway.x=(sway.x-Math.max(-.015,Math.min(.015,delta*.1)))*Math.exp(-11*dt)
      sway.y=(sway.y-Math.max(-.013,Math.min(.013,(p.pitch-oldPitch)*.085)))*Math.exp(-11*dt)
      oldYaw=p.yaw;oldPitch=p.pitch
      phase+=(p.speed||0)*dt*2.86
      flare.intensity*=Math.exp(-41*dt)
      for(let i=0;i<sources.length;i++){
        const m=sources[i]
        if(m.pose(p,time,dt,phase,sway,aspect))eject(m,equipped,i===1?-1:1)
      }
      for(let j=shells.length-1;j>=0;j--){
        const q=shells[j],o=q.casing;q.age+=dt
        o.position.x+=q.vx*dt;o.position.y+=q.vy*dt;q.vy-=9.81*dt;o.position.z+=dt*.233
        o.rotation.set(18*q.age,27*q.age,13*q.age)
        if(q.age>.54){o.removeFromParent();shells.splice(j,1)}
      }
      for(let j=bursts.length-1;j>=0;j--) {
        const q=bursts[j],o=q.sprite;q.age+=dt
        o.position.y+=dt*.23;o.position.x-=dt*.109;o.position.z-=dt*.117
        o.scale.setScalar(.081+q.age*.364);o.material.opacity=.31*(1-q.age/.46)
        if(q.age>.46){o.removeFromParent();o.material.dispose();bursts.splice(j,1)}
      }
    }
    function render(renderer) {
      if(!show)return
      const auto=renderer.autoClear
      renderer.autoClear=false
      try{renderer.clearDepth();renderer.render(scene,camera)}finally{renderer.autoClear=auto}
    }
    function dispose(){
      for(const q of bursts)q.sprite.material.dispose()
      scene.clear()
    }
    return {update,render,dispose}
  }

  L.models=function(scene,camera,visible) {
    const bank=resources(),fp=firstPerson(bank),root=new T.Group()
    root.name='Bewegliche Figuren, Ausrüstung und Effekte';scene.add(root)
    const actors=new Map(),props=new Map(),flying=new Map(),debris=[]
    const shadows=cloud(bank,root,'shadows',150,{opacity:.63})
    const lights=cloud(bank,root,'glow',420,{add:true})
    const chips=cloud(bank,root,'fragments',230,{solid:true})
    const lines=cloud(bank,root,'grips',24,{solid:true})
    const clock={value:0}
    const smoke=cloud(bank,root,'smoke',128,{clock,smoke:true,order:1})
    const flames=cloud(bank,root,'flames',200,{clock,order:2})
    const batches=[shadows,lights,chips,lines,smoke,flames]
    const temp=vector(0,0,0),forward=vector(0,0,0),up=vector(0,1,0),link=new T.Quaternion()
    let last=0,frame=0
    function impacts(events) {
      for(const e of events) {
        if(e.id<=last)continue
        last=e.id
        const flesh=e.kind==='blood',burst=e.kind==='explosion',glass=e.kind==='glass'||e.mat==='glass'
        if(!flesh&&!burst&&!glass&&e.kind!=='impact')continue
        const count=burst?24:glass?13:6
        const c=flesh?0x8d1d1a:glass?0x9bb8c6:burst?0xfd942b:/steel|metal|rail/.test(e.mat)?0xffcc72:/wood/.test(e.mat)?0x946649:0x9f9791
        for(let i=0;i<count;i++) {
          if(debris.length>174)debris.shift()
          const force=burst?9:glass?4:2.5
          debris.push({x:e.x,y:e.y||0,z:e.z,vx:(Math.random()-.5)*force,vy:Math.random()*force*.88,vz:(Math.random()-.5)*force,
            life:(burst?.51:.23)+Math.random()*.21,color:c,r:burst?.062:glass?.036:.016,burst})
        }
      }
    }
    function debrisFrame(dt){
      for(let j=debris.length-1;j>=0;j--){
        const f=debris[j];f.life-=dt
        if(f.life<=0){debris.splice(j,1);continue}
        f.x+=f.vx*dt;f.z+=f.vz*dt;f.vy-=9.81*dt;f.y+=f.vy*dt
        const r=f.r*clamp(f.life*5)
        chips.add(f.x,f.y,f.z,r,r*1.73,r*.75,f.color,f.life*8)
        if(f.burst)lights.add(f.x,f.y,f.z,r*14,r*19,1,0xff8231,camera.quaternion,1.65)
      }
    }
    function beam(a,p,t) {
      const y=a.y+1.72, py=p.y+(p.eye||1.5)*.8
      const mx=(a.x+p.x)*.5,my=(y+py)*.5-.29+.06*Math.sin(15*t),mz=(p.z+a.z)*.5
      function part(x,y,z){
        temp.set(mx-x,my-y,mz-z)
        const len=temp.length()
        link.setFromUnitVectors(up,temp.normalize())
        lines.add((mx+x)*.5,(my+y)*.5,(mz+z)*.5,.036,len*.53,.036,0x9ca275,link)
      }
      part(a.x,y,a.z);part(p.x,py,p.z)
    }
    function update(state,localHeroIndex,dt) {
      frame++
      const p=state.heroes[localHeroIndex],time=state.time
      clock.value=time
      camera.getWorldDirection(forward)
      for(const b of batches)b.reset()
      function inFrame(a,r,far){
        temp.set(a.x-camera.position.x,(a.y||0)+.83-camera.position.y,a.z-camera.position.z)
        const len=temp.length()
        return len<far&&temp.dot(forward)>len*.14-r
      }
      function person(a) {
        if(a.id===localHeroIndex)return
        let q=actors.get(a.id)
        if(q&&(q.kind!==a.kind||q.variant!==a.variant)){
          q.dispose();actors.delete(a.id);q=null
        }
        const draw=inFrame(a,2.8,a.id<4?110:64)
        if(!q&&!draw)return
        if(!q){
          q=actor(bank,a);q.kind=a.kind;q.variant=a.variant;actors.set(a.id,q);root.add(q.mesh)
        }
        q.frame=frame
        q.mesh.visible=draw
        if(draw){
          q.update(a,time,dt,a.id<4&&visible&&p&&!visible(p,a))
          const s=a.kind==='koloss'?2.08:a.kind==='blaeh'?1.56:a.dead||a.down?1.4:.94
          if(!a.leap&&!a.climb)shadows.add(a.x,a.y+.017,a.z,s,s*.85,1,0x050a0d)
        }
      }
      for(const a of state.heroes)person(a)
      for(const a of state.enemies) {
        person(a)
        if(a.kind==='faenger'&&a.victim!=null&&state.heroes[a.victim])beam(a,state.heroes[a.victim],time)
      }
      for(const a of state.items) {
        let o=props.get(a.id)
        if(o&&o.name!==a.kind){o.removeFromParent();props.delete(a.id);o=null}
        const draw=inFrame(a,2.5,48)&&!(a.kind==='turret'&&a.user===localHeroIndex)
        if(!o&&!draw)continue
        if(!o) {
          o=stock(bank,a.kind);props.set(a.id,o);root.add(o)
        }
        o.userData.frame=frame;o.visible=draw
        if(!draw)continue
        o.position.set(a.x,a.y+.018,a.z);o.rotation.y=-(a.yaw||0)
        if(portable.has(a.kind)){
          const low=a.kind==='ammo'?.223:.101
          shadows.add(a.x,a.y+.014,a.z,.84,.51,1,0x050708)
          lights.add(a.x,a.y+low,a.z,.72,.36,1,0x72b8ac,camera.quaternion,.35+.13*Math.cos(a.id+time*2.4))
        }else if(a.kind==='alarm') {
          lights.add(a.x,a.y+1.51,a.z,.66,.48,1,0xff5218,camera.quaternion,Math.sin(time*(state.alarm>0?20:5))>.1?1.8:.07)
        }else if(a.kind==='turret'&&a.user!=null) {
          const h=state.heroes[a.user];if(h){o.rotation.y=-h.yaw;o.children[0].rotation.x=h.pitch}
        }
      }
      for(const a of state.projectiles){
        if(!inFrame(a,5,58))continue
        if(a.kind==='fire'||a.kind==='foam') {
          const fire=a.kind==='fire',amp=clamp(a.life*1.8),r=a.radius||1
          const inferno=fire&&a.life>30
          const count=inferno?17:fire?22:29
          for(let j=0;j<count;j++) {
            const f=(time*(.51+(j%3)*.23)+j*.627)%1,angle=j*2.399,reach=r*Math.sqrt((j+.4)/count)
            const x=a.x+reach*Math.cos(angle),z=a.z+reach*Math.sin(angle)
            if(fire) {
              const size=amp*(.58+.45*Math.sin(angle+time*4.15)**2+.12*Math.sin(time*9+j))
              const h=(inferno?3.98:1.55)*size*(1.21-.37*reach/r)
              flames.add(x,a.y+h*.413,z,h*.45,h,1,0xffffff,camera.quaternion)
              const hot=(inferno?1.23:.86)*size
              lights.add(x,a.y+.26,z,hot,hot*1.46,1,0xff6917,camera.quaternion,.62)
              const spark=.047*(1-f)
              lights.add(x-.73*f+.16*Math.cos(j+time*7),a.y+.85+f*(inferno?3.37:1.53),z,spark,spark*3.2,1,0xff9e3f,camera.quaternion,2.3)
            }else{
              const h=1.03*(1-f)*amp
              lights.add(x,a.y+.227+f*.926,z,.61*h,h,1,0xced7de,camera.quaternion,.47)
            }
          }
          if(fire)for(let j=0;j<(inferno?12:5);j++) {
            const f=(time*.193+j*.627)%1
            const x=a.x-.36-f*1.76+.77*Math.cos(j+time*.73),z=a.z+.93*Math.cos(j*1.73)
            const size=amp*(inferno?4.4:2.4)*(.42+f)*Math.sin(PI*f)**.52
            smoke.add(x,a.y+(inferno?1.12+f*6.58:.41+f*2.07),z,size,size*1.13,1,0xffffff,camera.quaternion)
          }
        }else{
          let o=flying.get(a.id)
          if(!o) {o=prop(bank,a.kind);flying.set(a.id,o);root.add(o)}
          o.userData.frame=frame;o.position.set(a.x,a.y,a.z);o.rotation.set(time*7,a.yaw||0,time*3)
          if(a.kind==='pipe')lights.add(a.x,a.y+.08,a.z,.39,.37,1,0xf14f23,camera.quaternion,Math.sin(17*time)>.1?1.8:.04)
        }
      }
      for(const [id,q] of actors)if(q.frame!==frame){q.dispose();actors.delete(id)}
      for(const table of [props,flying])for(const [id,o] of table)if(o.userData.frame!==frame){o.removeFromParent();table.delete(id)}
      impacts(state.events||[]);debrisFrame(dt)
      for(const b of batches)b.flush()
      fp.update(p,dt,time,camera.aspect)
    }
    function dispose() {
      for(const q of actors.values())q.dispose()
      actors.clear();props.clear();flying.clear();root.removeFromParent()
      fp.dispose();bank.dispose()
    }
    return {update,render:fp.render,dispose}
  }
})()
