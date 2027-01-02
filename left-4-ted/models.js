// Darstellung folgt ausschliesslich dem replizierbaren Zustand. Keine Treffer-,
// Kollisions- oder Aufnahmeentscheidungen in der Grafik.
;(() => {
  'use strict'
  const L=globalThis.L4
  const {T,PI,vector,clamp,ramp,resources,actor,prop,held,metal,lengths,ignition}=L.art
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
          ${key==='spray'?`
            float soft=(1.-smoothstep(.08,.95,length(d)+.21*(grain-.5)));
            diffuseColor=vec4(mix(vec3(.31,.32,.032),vec3(.51,.59,.061),grain),soft*(.05+.48*grain));`:smoke?`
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
  function dropGeometry(){
    const geo=new T.SphereGeometry(1,7,5),p=geo.attributes.position
    for(let i=0;i<p.count;i++){
      const width=.74+.37*p.getY(i)
      p.setXYZ(i,p.getX(i)*width,p.getY(i),p.getZ(i)*width)
    }
    geo.computeVertexNormals()
    return geo
  }
  // Je ein Aufruf für alle Schatten, Feuerpunkte und alle Materialsplitter.
  function cloud(bank,parent,key,capacity,options={}) {
    const geo=bank.geometry('cloud'+key,()=>options.drop?dropGeometry():options.tube?new T.CylinderGeometry(1,1,2,7):options.solid?new T.OctahedronGeometry(1):new T.PlaneGeometry(1,1))
    const mat=bank.material('cloud'+key,()=>options.drop?
      new T.MeshPhongMaterial({color:0xbab99c,specular:0x574a2b,emissive:options.acid?0x9dbb2c:0x272806,shininess:22}):
      options.clock?plume(bank,key,options.clock,options.smoke):new T.MeshBasicMaterial({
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
  // Eine einzige begehbare Fläche. Die Eckpunkte des Fächers folgen dem
  // Fussboden bis zur ersten Wand. Der Radius bleibt auch auf schrägen
  // Flächen ein Abstand in der horizontalen Ebene, wie im Spielkern.
  function acidPatch(bank,root,ground){
    const count=96,rings=8,heights=new Float32Array((count+1)*(rings+1)*3)
    const uv=new Float32Array((count+1)*(rings+1)*2),limits=new Float32Array(count+1)
    const geometry=bank.geometry('acidsheet',()=>{
      const geo=new T.BufferGeometry(),index=[]
      geo.setAttribute('position',new T.BufferAttribute(heights,3))
      geo.setAttribute('uv',new T.BufferAttribute(uv,2))
      for(let i=0;i<count;i++)for(let j=0;j<rings;j++){
        const a=i*(rings+1)+j
        index.push(a,a+1,a+rings+1,a+1,a+rings+2,a+rings+1)
      }
      geo.setIndex(index)
      return geo
    })
    const uniforms={elapsed:{value:0},layer:{value:0},phase:{value:0},grain:{value:noise(bank)}}
    const mat=bank.material('acidsheet',()=>new T.ShaderMaterial({
      uniforms,side:T.DoubleSide,transparent:true,depthWrite:false,
      vertexShader:`
        varying vec2 local;
        void main(){
          local=uv;
          gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
        }`,
      fragmentShader:`
        uniform float elapsed,layer,phase;
        uniform sampler2D grain;
        varying vec2 local;
        void main(){
          float r=length(local);
          float a=atan(local.y,local.x+.00001);
          float arc=fract(12.*a/3.141593+.5);
          float notch=smoothstep(.15,.21,arc)*(1.-smoothstep(.79,.85,arc));
          float edge=1.-smoothstep(.955,1.,r);
          float ring=smoothstep(.896,.918,r)*edge;
          vec3 light=vec3(.78,1.,.23),c;
          float alpha;
          if(layer<1.5){
            // Vor dem Wurf nur ein unterbrochener Zielkreis. Nach dem
            // Aufschlag wandert ein zweiter Rand zur Gefahrenlinie.
            float mark=1.-smoothstep(.012,.028,abs(r-phase*.81-.073));
            float pointer=1.-smoothstep(.016,.038,abs(r-.735-abs(arc-.5)*.3));
            float ticks=ring*notch+pointer*notch*.81+mark*.64;
            vec3 warn=mix(vec3(.62,.95,.164),vec3(1.,.72,.066),layer);
            c=mix(vec3(.067,.116,.013),warn,min(1.,ticks));
            alpha=(.13+min(1.,ticks)*.84)*edge;
          }else{
            vec2 turn=vec2(.009,-.014)*elapsed;
            float n=texture2D(grain,local*.078+turn).r;
            float f=texture2D(grain,local*.17-.43*turn+.031*n).r;
            float cells=texture2D(grain,local*.41+turn*.2).r;
            float mixin=.51*n+.34*f+.15*cells;
            float puddle=1.-smoothstep(.78,.923,r+.263*(.54-mixin));
            float shine=smoothstep(.57,.596,mixin)*(1.-smoothstep(.599,.67,mixin));
            float fizz=smoothstep(.65,.76,cells)*smoothstep(.7,.77,r);
            c=mix(vec3(.046,.134,.011),vec3(.361,.654,.022),mixin);
            c+=vec3(.4,.42,.136)*shine+vec3(.134,.19,.053)*fizz;
            c=mix(c,light,ring*.86);
            alpha=max(ring*.99,puddle*(.82+.15*f));
          }
          gl_FragColor=vec4(c,alpha);
          #include <colorspace_fragment>
        }`
    }))
    const mesh=new T.Mesh(geometry,mat)
    mesh.name='Ätzfläche';mesh.frustumCulled=false;mesh.renderOrder=1
    root.add(mesh)
    let stamp
    function build(a,state){
      const y=a.y??0,r=a.radius||1.5
      const key=[a.id,a.x,y,a.z,r,state.stage,Object.keys(state.open||{}).length].join('/')
      if(stamp===key)return
      stamp=key
      const origin={x:a.x,y:y+.18,z:a.z}
      for(let i=0;i<=count;i++){
        const angle=i*2*PI/count,dx=Math.cos(angle),dz=Math.sin(angle)
        const wall=ground?.ray?.(origin,{x:dx,y:0,z:dz},r+.02)
        let limit=wall?Math.max(0,wall.distance-.026):r
        if(ground?.floor)for(let k=1;k<=rings;k++){
          const dist=limit*k/rings
          const floor=ground.floor(a.x+dx*dist,a.z+dz*dist)
          if(Math.abs(floor-y)>.55){limit=limit*(k-1)/rings;break}
        }
        limits[i]=limit
        for(let j=0;j<=rings;j++){
          const n=i*(rings+1)+j,dist=limit*j/rings,x=a.x+dx*dist,z=a.z+dz*dist
          const floor=L.art.support(ground,x,z,y)
          heights[3*n]=x;heights[3*n+1]=floor+.037;heights[3*n+2]=z
          uv[2*n]=dx*dist/r;uv[2*n+1]=dz*dist/r
        }
      }
      geometry.attributes.position.needsUpdate=geometry.attributes.uv.needsUpdate=true
    }
    function draw(a,state,motion,beads,lights){
      build(a,state)
      const warn=a.kind==='acidTarget'?0:a.warn>0?1:2,t=state.time
      mesh.visible=true
      uniforms.elapsed.value=motion?t:0
      uniforms.layer.value=warn
      uniforms.phase.value=warn===0?(motion?.56+.26*Math.cos(t*4):.53):1-clamp((a.warn||0)/.7)
      if(!warn)return
      // Lokale Blasen und das Zischen bleiben deutlich kleiner als die
      // Silhouette eines Angreifers. Bei reduzierter Bewegung ruhiger Rand.
      for(let i=0;i<44;i++){
        const k=i*37%count,angle=k*2*PI/count
        const reach=limits[k]
        if(reach<.17)continue
        const f=(i*.677+(motion?t*(.81+.094*(i%5)):0))%1
        const dist=(reach-.093)*(.16+.81*(i*.3153%1))
        const x=a.x+Math.cos(angle)*dist,z=a.z+Math.sin(angle)*dist
        const y=L.art.support(ground,x,z,a.y??0)+.045
        const size=.013+.033*(1-f)*(.75+.25*Math.sin(i))
        const lift=warn===1?.084:motion?.214:.094
        beads.add(x,y+lift*f,z,size,size*(1.53-f),size,i%3?0xcfff36:0xf8ffba)
        if(i%4===0)lights.add(x,y+.031,z,.44,.39,1,0xa9e927,null,.34)
      }
    }
    return {mesh,draw}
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
    const bursts=[],sources=[],shells=[],pending=[]
    let equipped='',hero=-1,phase=0,oldYaw=0,oldPitch=0,show=false
    const sway={x:0,y:0},muzzle=vector(0,0,0),port=vector(0,0,0)
    function reset() {
      for(const m of sources){
        m.mount.removeFromParent()
        m.glow?.removeFromParent()
        m.sparks?.removeFromParent()
      }
      for(const q of shells)q.casing.removeFromParent()
      for(const q of bursts){q.sprite.removeFromParent();q.sprite.material.dispose()}
      sources.length=shells.length=bursts.length=pending.length=0
      phase=sway.x=sway.y=flare.intensity=0
      equipped='';hero=-1;show=false
    }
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
    }
    // Eine Hülle und ein Funkenfächer pro Hand, auch bei Dauerfeuer.
    // Beide bleiben beim Rückstoss am Ort der Zündung zurück.
    function ember(m,k,side){
      const f=ignition[k]
      if(!f)return
      const mat=bank.material('glow:'+side,()=>new T.SpriteMaterial({
        map:smokeTex,blending:T.AdditiveBlending,transparent:true,depthWrite:false,toneMapped:false
      }))
      m.glow=new T.Sprite(mat)
      m.sparks=bank.mesh('sparks:'+k,bank.material('spark:'+side,()=>new T.MeshBasicMaterial({
        vertexColors:true,blending:T.AdditiveBlending,transparent:true,depthWrite:false,toneMapped:false
      })),b=>{
        for(let j=0;j<f.jets;j++){
          const a=j*2.4,x=Math.sin(a),y=Math.cos(a),r=.42+.53*Math.abs(Math.sin(j*1.9))
          b.link(j%2?0xffe098:f.color,r*x,r*y,-r,(r+.13)*x,(r+.13)*y,-r-.17,.02,.004,4)
        }
      })
      m.glow.visible=m.sparks.visible=false
      m.age=Infinity
      scene.add(m.glow,m.sparks)
    }
    function ignite(m,k,motion) {
      const f=ignition[k]
      m.blast.getWorldPosition(muzzle)
      m.age=0
      m.glow.position.copy(muzzle)
      m.glow.material.color.setHex(f.color)
      m.sparks.position.copy(muzzle)
      m.sparks.rotation.z=m.blast.rotation.z
      flare.position.copy(muzzle)
      // Eine einzelne Lichtquelle streift die Oberkante und die Griffhand.
      flare.position.z+=.088;flare.position.y+=.052
      flare.color.setHex(f.color)
      flare.intensity=f.light*(motion?1:.19)
      if(bursts.length>4)return
      const mat=new T.SpriteMaterial({map:smokeTex,transparent:true,opacity:.2,color:0xb7c3ce,depthWrite:false})
      const sprite=new T.Sprite(mat)
      sprite.position.copy(muzzle)
      scene.add(sprite);bursts.push({sprite,age:0,width:f.width*.001})
    }
    function update(p,dt,time,aspect,events,motion){
      if(!p||p.dead||!p.weapon||p.zoom){
        if(show)reset()
        return
      }
      if(camera.aspect!==aspect){camera.aspect=aspect;camera.updateProjectionMatrix()}
      if(equipped!==p.weapon||hero!==p.id) {
        reset()
        show=true;equipped=p.weapon;hero=p.id
        if(equipped==='dual') for(const side of [1,-1])sources.push(held(bank,'pistol',hero,side,true))
        else sources.push(held(bank,equipped,hero))
        for(let i=0;i<sources.length;i++){
          scene.add(sources[i].mount)
          ember(sources[i],equipped,i)
        }
        oldYaw=p.yaw;oldPitch=p.pitch
      }
      const delta=Math.atan2(Math.sin(p.yaw-oldYaw),Math.cos(p.yaw-oldYaw))
      const weight=!motion||p.mounted!=null?0:p.crouch?.58:1
      sway.x=(sway.x-Math.max(-.015,Math.min(.015,delta*.1))*weight)*Math.exp(-11*dt)
      sway.y=(sway.y-Math.max(-.013,Math.min(.013,(p.pitch-oldPitch)*.085))*weight)*Math.exp(-11*dt)
      if(!weight)sway.x=sway.y=0
      oldYaw=p.yaw;oldPitch=p.pitch
      if(!p.airborne)phase+=(p.speed||0)*dt*(p.crouch?2.41:2.86)
      const f=ignition[equipped]
      if(f)flare.intensity*=Math.exp(-3.3*dt/f.glow)
      // Bei einem langsameren Bild als Simulation kann dieselbe Nachricht
      // mehrere Schüsse enthalten. Jede Hülse bekommt ihren eigenen Zeitpunkt.
      for(const q of pending)q.remaining-=dt
      if(p.pinned!=null)pending.length=0
      const ages=[null,null]
      let remaining=events.length
      for(const event of events) {
        // Die Nebenwaffe wechselt gemäss Restmagazin. Schüsse mit der
        // Hauptwaffe dürfen die nächste Pistolenhand nicht vertauschen.
        remaining--
        const rounds=(p.side??p.mag)+remaining
        const side=equipped==='dual'&&rounds%2===0?1:0
        const age=Math.max(0,time-(event.time??time))
        if(age>.18||event.weapon!==equipped||p.pinned!=null)continue
        ages[side]=age
        const delay=equipped==='pump'?.255:equipped==='turret'?.012:equipped==='auto'?.036:.024
        pending.push({side,remaining:delay-age})
      }
      for(let i=0;i<sources.length;i++){
        const m=sources[i]
        m.pose(p,time,dt,phase,sway,aspect,ages[i],motion)
        if(!f)continue
        m.age+=dt
        if(ages[i]!=null&&ages[i]<.083)ignite(m,equipped,motion)
        const t=m.age/f.glow
        m.glow.visible=motion&&t<1
        m.sparks.visible=motion&&t<1
        if(m.glow.visible){
          m.glow.scale.setScalar(f.width*.0037*(1+.38*t))
          m.glow.material.opacity=.57*(1-t)**2
          m.sparks.scale.setScalar(f.width*.001*(.96+1.34*t))
          m.sparks.material.opacity=1-ramp(t,.29,1)
        }
      }
      for(let j=pending.length-1;j>=0;j--){
        const q=pending[j]
        if(q.remaining<=0) {
          eject(sources[q.side],equipped,q.side?-1:1)
          pending.splice(j,1)
        }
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
        o.scale.setScalar(q.width*1.38+q.age*.41);o.material.opacity=(motion?.26:.09)*(1-q.age/.46)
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
      reset()
      scene.clear()
    }
    return {update,render,dispose,reset}
  }

  L.models=function(scene,camera,visible,ground=null) {
    const bank=resources(),fp=firstPerson(bank),root=new T.Group()
    root.name='Bewegliche Figuren, Ausrüstung und Effekte';scene.add(root)
    const actors=new Map(),props=new Map(),flying=new Map(),debris=[]
    const shadows=cloud(bank,root,'shadows',150,{opacity:.63})
    const lights=cloud(bank,root,'glow',420,{add:true})
    const chips=cloud(bank,root,'fragments',230,{solid:true})
    const lines=cloud(bank,root,'grips',24,{solid:true,tube:true})
    const clock={value:0}
    const smoke=cloud(bank,root,'smoke',128,{clock,smoke:true,order:1})
    const flames=cloud(bank,root,'flames',200,{clock,order:2})
    const beads=cloud(bank,root,'droplets',576,{solid:true,drop:true})
    const fizz=cloud(bank,root,'Säuretropfen',96,{solid:true,drop:true,acid:true})
    const stains=cloud(bank,root,'splatters',576,{opacity:.86,sharp:true})
    const mist=cloud(bank,root,'spray',192,{clock,order:1})
    const batches=[shadows,lights,chips,lines,smoke,flames,beads,fizz,stains,mist]
    const temp=vector(0,0,0),forward=vector(0,0,0),up=vector(0,1,0),link=new T.Quaternion()
    const reactions=new Map(),assisted=new Map(),holds=new Map()
    const strikes=new Map(),alerts=new Map(),forces=new Map()
    let acidArea
    const pose={ground,camera,reactions,assisted,holds,strikes,alerts,forces,state:null}
    let last=0,frame=0,skipShots=[]
    function team(state){
      pose.state=state
      assisted.clear();holds.clear()
      // Bei zwei Helfern folgt der Patient der weiter fortgeschrittenen Aktion.
      for(const a of state.heroes){
        const id=a.aidTarget
        if(id!=null&&id!==a.id&&a.progress>(assisted.get(id)?.progress||0))assisted.set(id,a)
      }
      for(const a of state.enemies)if(a.victim!=null&&!a.dead)holds.set(a.victim,a.kind)
      for(const table of [reactions,strikes,alerts,forces])for(const [id,event] of table)if(state.time-event.time>.82)table.delete(id)
      for(const e of state.events||[]){
        if(e.id<=last||state.time-e.time>.82)continue
        if(e.kind==='shield'||e.kind==='charge'){forces.set(e.who,e);continue}
        if(e.kind==='strike'){strikes.set(e.who,e);continue}
        if(e.kind==='warn'&&e.cue==='alert'){alerts.set(e.who,e);continue}
        if(e.kind!=='revive'&&e.kind!=='release')continue
        reactions.set(e.who,{kind:e.kind==='revive'?'revived':'released',time:e.time??state.time})
      }
    }
    // Die Markierung wirkt in alle Richtungen. Pro Ereignis wird einmal
    // auf Augenhöhe bis zur ersten geschlossenen Deckung geprüft. Tropfen,
    // Sprühnebel und Bodenflecken teilen sich dieselbe begrenzte Flugbahn.
    const sprays=[]
    function splash(e){
      const death=e.mode==null?!!pose.state.enemies.find(a=>a.id===e.who)?.dead:e.mode==='death'
      const time=e.time??clock.value
      if(clock.value-time>1.24)return
      const radius=e.radius??(death?4.3:5.5),rays=[]
      const source={x:e.x,y:e.y+1.38,z:e.z}
      for(let i=0;i<48;i++){
        const t=(i+e.id*.1618+.23*Math.sin(i*1.57))*PI/24,dx=Math.cos(t),dz=Math.sin(t)
        const wall=ground?.ray?.(source,{x:dx,y:0,z:dz},radius)
        const reach=wall?wall.distance-.18:radius-.07
        if(reach<.18)continue
        const seed=Math.abs(Math.sin(i*3.77+e.id*1.47))
        const arc=.5+.5*Math.cos(i*4.713+e.id)
        const max=reach*(.71+.29*seed)
        rays.push({dx,dz,max,reach,seed,arc,delay:death?(i%3)*.006:(i%5)*.02})
      }
      if(sprays.length===4)sprays.shift()
      sprays.push({x:e.x,y:e.y,z:e.z,death,time,rays})
    }
    function sprayFrame(time,motion){
      for(let k=sprays.length-1;k>=0;k--){
        const q=sprays[k],age=time-q.time
        if(age>1.24){sprays.splice(k,1);continue}
        const initial=q.death?1.08:1.47
        for(const ray of q.rays){
          const {dx,dz,max,reach,seed,arc,delay}=ray
          const t=age-delay
          if(t<0)continue
          const duration=(q.death?.291:.395)*(.72+.19*seed+.22*arc)
          for(let i=0;i<3;i++){
            const p=(t-i*(q.death?.012:.049))/(duration-i*.029)
            if(p<=0)continue
            const dist=max*(1-i*.306)*Math.min(p,1)
            const x=q.x+dist*dx,z=q.z+dist*dz
            const floor=L.art.support(ground,x,z,q.y)
            if(p>=1){
              const fade=1-ramp(age,.59+.16*seed,1.23)
              if(fade<=0)continue
              const r=Math.min(reach-dist+.083,.269+.24*seed-.061*i)*fade*ramp(p,1,1.066)
              if(r>.009)stains.add(x,floor+.022,z,r*1.54,r,1,q.death?0x8a902f:0xaaba47)
              continue
            }
            const h=(q.death?.19:.011)+arc*(q.death?.85:.61)-.113*i
            const y=Math.max(floor+.055,q.y+initial+(floor-q.y-initial)*p+h*4*p*(1-p)-.16*i*(1-p))
            temp.set(x-camera.position.x,y-camera.position.y,z-camera.position.z)
            const distance=temp.length(),depth=temp.dot(forward)
            if(distance<.52||depth<=.1)continue
            const axis=Math.sqrt(Math.max(0,distance*distance-depth*depth))
            if(axis<.022*depth+.05)continue
            const r=Math.min(.0094*distance,.009+.018*seed)*(1-.33*p)*(motion?1:.8)
            temp.set(dx*max,(floor-q.y-initial)+4*h*(1-2*p),dz*max)
            link.setFromUnitVectors(up,temp.normalize())
            beads.add(x,y,z,r,Math.min(reach-dist+.12,r*(2.34-i*.49)),r,i===1?0xf1db64:0xb4c538,link)
            if(i!==1)continue
            const size=Math.min(1.62*(axis-.021*depth),2*(reach-dist+.057),(.66+.51*arc)*Math.sin(p*PI)**.52)
            if(size>.085)mist.add(x,y,z,size,size*.78,1,0xffffff,camera.quaternion)
          }
        }
      }
    }
    // Die Platte bricht am tatsächlichen Schusspunkt. Ein Wandtreffer
    // wirbelt Staub auf Schulterhöhe auf. Beide Reaktionen bleiben lokal
    // und benutzen die bestehenden Sammelaufrufe, auch nach Netzbeitritt.
    function fragments(e){
      const metal=e.kind==='shield',acid=e.kind==='acid'
      const broken=metal&&e.cue==='break'
      const bearer=pose.state.enemies.find(a=>a.id===e.who)
      const plate=broken&&bearer?L.shieldPose(bearer):null
      const yaw=bearer?.yaw||0,dx=Math.sin(yaw),dz=-Math.cos(yaw)
      const count=broken?22:metal?6:acid?13:16
      const age=Math.max(0,clock.value-e.time)
      if(age>.35)return
      for(let i=0;i<count;i++){
        const a=e.id*1.629+i*2.399,b=.5+.5*Math.sin(17.73*a)
        const v=(metal?1.8:2.3)*(.47+.6*b),u=.38*Math.sin(a)
        const size=broken?.031+.07*b:metal?.011+.009*b:acid?.02:.018+.021*b
        const color=broken?[0xd5561b,0xdecf9f,0x71361d,0x565c5b][i%4]:
          metal?0xffcb54:acid?0xc9ec54:i%2?0xb4aa95:0x6c675d
        const vx=Math.cos(a)*v,vz=Math.sin(a)*v,vy=acid?.6+b*2.6:broken?.31+b*1.29:b*2.1-.32
        const x=plate?plate.x-u*dz:e.x+(acid||metal?0:dx*.28)
        const y=plate?plate.y+.48*Math.cos(2.23*a):e.y+(acid?.033:metal?0:1.21)
        const z=plate?plate.z+u*dx:e.z+(acid||metal?0:dz*.28)
        if(debris.length>=175)debris.shift()
        debris.push({x:x+age*vx,y:y+age*(vy-age*4.905),z:z+age*vz,vx,vy:vy-9.81*age,vz,
          life:(broken?.88:metal?.19:acid?.39:.55)-age,color,r:size,spark:metal&&!broken,
          plate:broken,spin:a,dust:!acid&&!metal&&i%4===0,acid,base:plate?bearer.y+.026:null})
      }
    }
    function impacts(events) {
      for(const e of events) {
        if(e.id<=last)continue
        last=e.id
        if(e.kind==='burst'){splash(e);continue}
        if(e.kind==='shield'&&(e.cue==='hit'||e.cue==='break')||e.kind==='charge'&&e.cue==='wall'||
           e.kind==='acid'&&(e.cue==='land'||e.cue==='fizzle')){
          fragments(e);continue
        }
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
    const spin=new T.Euler()
    function debrisFrame(dt){
      for(let j=debris.length-1;j>=0;j--){
        const f=debris[j];f.life-=dt
        if(f.life<=0){debris.splice(j,1);continue}
        f.x+=f.vx*dt;f.z+=f.vz*dt;f.vy-=9.81*dt;f.y+=f.vy*dt
        const r=f.r*clamp(f.life*5)
        if(f.plate&&f.y<f.base){f.y=f.base;f.vx=f.vy=f.vz=0}
        if(f.plate){
          if(f.y===f.base)spin.set(-PI*.5,0,f.spin)
          else spin.set(f.life*13+f.spin,f.spin*.361,f.life*7-f.spin)
          chips.add(f.x,f.y,f.z,r,r*1.56,r*.23,f.color,link.setFromEuler(spin))
        }else if(f.acid)fizz.add(f.x,f.y,f.z,r,r*1.53,r,f.color)
        else if(f.spin!=null){
          spin.set(f.life*8+f.spin,.47*f.spin,-f.spin*1.8)
          chips.add(f.x,f.y,f.z,r,r*1.73,r*.75,f.color,link.setFromEuler(spin))
          if(f.dust){
            const w=.92*Math.sin(PI*clamp(f.life/.55))**.54
            smoke.add(f.x,f.y,f.z,w,w*.68,1,0xf2e1bd,camera.quaternion)
          }
        }else chips.add(f.x,f.y,f.z,r,r*1.73,r*.75,f.color,f.life*8)
        if(f.spark)lights.add(f.x,f.y,f.z,.13,.13,1,0xffbc48,camera.quaternion,2.4*clamp(f.life*9))
        if(f.burst)lights.add(f.x,f.y,f.z,r*14,r*19,1,0xff8231,camera.quaternion,1.65)
      }
    }
    function beam(a,p,t) {
      // Der Kern folgt der schneidbaren Linie der Simulation. Kleine
      // pulsierende Verdickungen bleiben innerhalb ihres Trefferradius.
      const y=a.y+1.54,py=p.y+1.12
      const mx=(a.x+p.x)*.5,my=(y+py)*.5+.028*Math.sin(15*t),mz=(p.z+a.z)*.5
      function part(x,y,z){
        temp.set(mx-x,my-y,mz-z)
        const len=temp.length()
        link.setFromUnitVectors(up,temp.normalize())
        lines.add((mx+x)*.5,(my+y)*.5,(mz+z)*.5,.031,len*.506,.031,0x889264,link)
      }
      part(a.x,y,a.z);part(p.x,py,p.z)
      lines.add(mx,my,mz,.058,.108,.058,0xc9d484,link)
    }
    function skipEvents(state) {
      last=state.events?.at(-1)?.id??0
      skipShots=state.heroes.map(a=>a.shots)
      debris.length=sprays.length=0;reactions.clear();strikes.clear();alerts.clear();forces.clear()
      fp.reset()
    }
    function update(state,localHeroIndex,dt,motion=true) {
      frame++
      const p=state.heroes[localHeroIndex],time=state.time
      clock.value=time
      pose.motion=motion
      team(state)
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
        if(q&&(q.kind!==a.kind||q.variant!==a.variant||q.gear!==a.gear||q.occupation!==a.occupation)){
          q.dispose();actors.delete(a.id);q=null
        }
        const draw=inFrame(a,2.8,a.id<4?110:64)
        if(!q&&!draw)return
        if(!q){
          q=actor(bank,a);q.kind=a.kind;q.variant=a.variant;q.gear=a.gear;q.occupation=a.occupation;actors.set(a.id,q);root.add(q.mesh)
        }
        q.frame=frame
        q.mesh.visible=draw
        if(draw){
          const stale=a.id<4&&a.flash>0&&skipShots[a.id]===a.shots
          q.update(stale?{...a,flash:0}:a,time,dt,a.id<4&&visible&&p&&!visible(p,a),pose)
          if(q.vent&&!a.dead&&camera.position.distanceToSquared(q.mesh.position)<24*24){
            // Die undichte Ventilspindel bewegt sich mit dem Schultergurt.
            // Im Druckaufbau spritzen die Tropfen weiter aus der Flasche.
            q.vent.localToWorld(temp.set(.169,.427,.042))
            const wet=a.wind>0&&a.attackKind==='lob',count=wet?8:3
            const dx=-Math.cos(a.yaw),dz=-Math.sin(a.yaw)
            for(let i=0;i<count;i++){
              const u=(i*.473+(motion?time*(wet?2.9:1.26):0))%1
              const xz=(wet?.49:.126)*u,rad=(1.12-u)*.019
              fizz.add(temp.x+dx*xz,temp.y+.12*u-.83*u*u,temp.z+dz*xz,rad,rad*2.3,rad,0xdefb52)
            }
            lights.add(temp.x,temp.y,temp.z,wet?.33:.173,wet?.34:.17,1,0xbbec46,camera.quaternion,.66)
          }
          const s=a.kind==='koloss'?2.08:a.kind==='rammer'?1.34:a.kind==='blaeh'?1.56:a.dead||a.down?1.4:.94
          if(!a.leap&&!a.climb){
            const pos=q.mesh.position
            if(a.id<4&&a.airborne){
              // Schatten bleibt auf der Fläche unter den Füssen.
              const y=L.art.support(ground,pos.x,pos.z,pos.y-(a.lift||0))
              shadows.add(pos.x,y+.017,pos.z,s,s*.85,1,0x050a0d)
            }else if(a.dead&&ground&&a.id>=4){
              const yaw=q.mesh.rotation.y
              for(const u of [-.48,0,.46]){
                const x=pos.x+u*Math.sin(yaw),z=pos.z+u*Math.cos(yaw)
                shadows.add(x,L.art.support(ground,x,z,a.y)+.019,z,s*.65,s*.55,1,0x050a0d)
              }
            }else{
              shadows.add(pos.x,pos.y+.017,pos.z,s,s*.85,1,0x050a0d)
              if(q.feet)for(const foot of q.feet){
                foot.getWorldPosition(temp)
                const reach=Math.max(0,.42-(temp.y-pos.y))
                if(reach>.05)shadows.add(temp.x,pos.y+.021,temp.z,reach*1.57,reach*1.42,1,0x030609)
              }
            }
          }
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
          const h=state.heroes[a.user];if(h){const aim=L.aimAngles(h);o.rotation.y=-aim.yaw;o.children[0].rotation.x=aim.pitch}
        }
      }
      if(acidArea)acidArea.mesh.visible=false
      for(const a of state.projectiles){
        if(!inFrame(a,5,58))continue
        if(a.kind==='acidTarget'||a.kind==='acid'){
          if(a.life<=0)continue
          acidArea??=acidPatch(bank,root,ground)
          acidArea.draw(a,state,motion,fizz,lights)
          continue
        }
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
              if(j<12 && a.life>1.4){
                const w=(1.93+.36*f)*clamp((a.life-1.4)*2)
                smoke.add(a.x+.52*(x-a.x),a.y+.75+f*1.05,a.z+.52*(z-a.z),w,w,1,0xd8e8f4,camera.quaternion)
              }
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
          if(o&&o.userData.kind!==a.kind){o.removeFromParent();o=null}
          if(!o){
            o=a.kind==='canister'?L.art.canister(bank):prop(bank,a.kind)
            o.userData.kind=a.kind;flying.set(a.id,o);root.add(o)
          }
          o.userData.frame=frame;o.position.set(a.x,a.y,a.z);o.rotation.set(time*7,a.yaw||0,time*3)
          if(a.kind==='canister'){
            const vx=a.vx||0,vy=a.vy||0,vz=a.vz||0
            o.rotation.set(motion?time*8:.53,Math.atan2(vx,vz),motion?time*4:.16)
            lights.add(a.x,a.y,a.z,.72,.67,1,0xb8e941,camera.quaternion,.71)
            for(let k=1;k<=6;k++){
              const t=.011*k,r=.031-.003*k
              fizz.add(a.x-vx*t,a.y-vy*t-7*t*t,a.z-vz*t,r,r*1.3,r,0xd3f957)
            }
          }
          if(a.kind==='pipe')lights.add(a.x,a.y+.08,a.z,.39,.37,1,0xf14f23,camera.quaternion,Math.sin(17*time)>.1?1.8:.04)
        }
      }
      for(const [id,q] of actors)if(q.frame!==frame){q.dispose();actors.delete(id)}
      for(const table of [props,flying])for(const [id,o] of table)if(o.userData.frame!==frame){o.removeFromParent();table.delete(id)}
      const shots=(state.events||[]).filter(e=>e.id>last&&e.kind==='shot'&&e.who===localHeroIndex)
      impacts(state.events||[]);debrisFrame(dt);sprayFrame(time,motion)
      for(const b of batches)b.flush()
      fp.update(p?.pinned!=null?null:p,dt,time,camera.aspect,shots,motion)
    }
    function dispose() {
      for(const q of actors.values())q.dispose()
      actors.clear();props.clear();flying.clear();reactions.clear();assisted.clear();holds.clear()
      pose.state=null;strikes.clear();alerts.clear();forces.clear();sprays.length=0;root.removeFromParent()
      fp.dispose();bank.dispose()
    }
    return {update,render(renderer){if(root.visible)fp.render(renderer)},dispose,skipEvents,setVisible(v){root.visible=v}}
  }
})()
