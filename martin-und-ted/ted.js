// Ted alone uses the expressive portrait. All neighbours still use the generic cat rig.
;(() => {
  const T = THREE
  const { ball, group, cap } = MT
  const { sin, cos, PI } = Math
  const fade = (a, b, x) => T.MathUtils.smoothstep(x, a, b)
  const beat = (time, begin, end, edge) =>
    fade(begin, begin + edge, time) * (1 - fade(end - edge, end, time))

  // On the rounded cornea, pixel coordinates stay attached to the head during a turn.
  // The original slanted eyes lie underneath the moving lids. Sample their surrounding
  // fur down to the lash line, including when the iris is completely covered.
  MT.tedPigment = `
    uniform vec4 mood;
    varying vec2 eyeView;
    float disk(vec2 p, float radius, float softness){
      return 1.-smoothstep(radius-softness,radius+softness,length(p));
    }
    vec3 tedFace(vec3 photo,vec2 pixel,vec2 r,vec4 eye) {
      float happy=mood.x, surprise=mood.y;
      float closed=expression.x;
      if(eye.x>164. && happy<.01) closed*=smoothstep(.0,.34,closed);
      vec2 p=(pixel-vec2(164.,207.))/vec2(136.,124.);
      float arch=pow(max(0.,1.-r.x*r.x),.63);
      float seam=.105-(.22+.29*happy)*arch*closed;
      float lidY=eye.y+eye.w*(r.y-seam)*.53;
      float sampleY=lidY+mix(-21.,22.,smoothstep(-.08,.08,r.y-seam));
      vec3 lidFur=texture2D(map,vec2(pixel.x/photoSize.x,1.-sampleY/photoSize.y)).rgb;
      float hide=disk((r+vec2(.02,.035))*vec2(1.,1.26),.97,.21);
      photo=mix(photo,lidFur,hide);
      // Cool slate coat, pale muzzle and a trace of warmth under each eye.
      float value=dot(photo,vec3(.26,.61,.13));
      vec3 fur=mix(vec3(.058,.068,.099),vec3(.51,.553,.62),smoothstep(.012,.59,value));
      vec3 col=mix(photo,fur,.32);
      col+=vec3(.085,.081,.073)*disk(p-vec2(0.,.27),.285,.14);
      vec2 cheeks=vec2((abs(p.x)-.60)/.21,(p.y-.05)/.10);
      col=mix(col,vec3(.88,.31,.28),(.13+.17*happy)*disk(cheeks,.74,.55));
      // Short smile under the photographed nose.
      vec2 lip=(pixel-vec2(165.,237.))/vec2(27.,9.);
      float smile=lip.y-.73+2.6*(abs(lip.x)-.5)*(abs(lip.x)-.5);
      float grin=(1.-smoothstep(.07,.29,abs(smile)))*(1.-smoothstep(.8,1.,abs(lip.x)));
      col=mix(col,vec3(.044,.027,.04),grin*(1.-expression.y)*.84);
      // The flatter upper lid casts a shadow over the curved lower one.
      float side=sign(eye.x-164.);
      float openEye=(1.-closed)*(1.-.19*happy+.11*surprise);
      float upper=seam-openEye*arch*(.895+.086*side*r.x);
      float lower=seam+openEye*arch*(.76-.082*side*r.x);
      float edge=max(max(upper-r.y,r.y-lower),abs(r.x)-1.);
      float aa=clamp(.54*fwidth(r.y),.016,.19);
      if(edge>.49)return col;
      float lid=1.-smoothstep(.82,1.11,abs(r.x));
      col*=1.-.52*(1.-smoothstep(.0,.35,edge))*lid;
      float rim=mix(.055,.105,smoothstep(-.18,.08,seam-r.y));
      col=mix(col,vec3(.009,.006,.008),lid*(1.-smoothstep(rim-aa,rim+aa+.035,edge)));
      if(edge>aa || openEye<.01)return col;

      // Circular iris in photograph space, independent of the slant of either lid.
      vec2 gaze=vec2(.19*expression.z-.037*side,-.012+.024*sin(mood.z*.74));
      vec2 globe=(pixel-eye.xy)/eye.w;
      vec2 pos=globe-gaze;
      float radius=length(pos);
      float a=atan(pos.y,pos.x);
      float fiber=.11*sin(41.*a+2.*radius)+.08*cos(83.*a+sin(13.*a))+.12*sin(19.*a-2.*radius);
      float hazel=smoothstep(.27,.79,radius+fiber*.09);
      vec3 iris=mix(vec3(.24,.119,.041),vec3(.254,.231,.118),hazel);
      iris*=1.+fiber*(1.-smoothstep(.035,.13,aa));
      iris*=.31+.84*smoothstep(-.57,.75,pos.y);
      iris*=1.-.92*smoothstep(.72,.998,radius);
      // A narrow daylight pupil opens up in the evening and when Ted perks up.
      float width=mix(.392,.745,mood.w);
      float pupil=length(vec2(pos.x*(1.+.24*pos.y*pos.y)/width,pos.y/.744));
      iris=mix(vec3(.003,.0025,.003),iris,smoothstep(.94-aa*2.,1.07+aa*2.,pupil));
      iris*=.18+.82*smoothstep(0.,.56,r.y-upper);
      // A dim sky reflection and one small, soft catchlight slide across the cornea.
      vec2 light=globe-.37*eyeView-.23*gaze;
      vec2 glint=light-vec2(-.23,-.278);
      iris+=vec3(.029,.041,.059)*disk((light-vec2(-.13,-.41))*vec2(.68,1.65),.36,.31);
      iris+=vec3(.69,.78,.85)*disk(glint*vec2(.84,1.16),.084,aa+.047);
      iris+=vec3(.091,.108,.112)*disk(glint,.16,.117);
      float wet=1.-smoothstep(.018,.053+aa,abs(lower-r.y-.036));
      iris+=vec3(.036,.035,.029)*wet*lid*openEye;
      return mix(col,iris,(1.-smoothstep(-aa-.04,aa,edge))*smoothstep(.04,.18,openEye));
    }
  `

  // One tube follows the spine and a delayed tip. Reuse its buffers on every pose.
  function makeTail(body) {
    const rings = 25,
      sides = 12
    const path = new T.CatmullRomCurve3(Array.from({ length: 6 }, () => new T.Vector3()))
    const geometry = new T.BufferGeometry()
    const positions = new T.BufferAttribute(new Float32Array((rings + 1) * sides * 3), 3)
    const normals = new T.BufferAttribute(new Float32Array(positions.array.length), 3)
    const colors = [],
      indices = []
    for (let i = 0; i <= rings; i++) {
      const u = i / rings
      const tint = new T.Color(0x7e899f).lerp(new T.Color(0x44495d), fade(0.66, 0.97, u))
      const stripe = beat(u, 0.18, 0.9, 0.14) * (0.5 + 0.5 * cos(u * PI * 10))
      tint.multiplyScalar(1 - 0.33 * stripe)
      for (let j = 0; j < sides; j++) {
        colors.push(tint.r, tint.g, tint.b)
        if (i === rings) continue
        const a = i * sides + j,
          b = i * sides + ((j + 1) % sides)
        indices.push(a, b, a + sides, b, b + sides, a + sides)
      }
    }
    geometry.setIndex(indices)
    geometry.setAttribute('position', positions.setUsage(T.DynamicDrawUsage))
    geometry.setAttribute('normal', normals.setUsage(T.DynamicDrawUsage))
    geometry.setAttribute('color', new T.Float32BufferAttribute(colors, 3))
    geometry.boundingSphere = new T.Sphere(new T.Vector3(0, 0.35, 0), 1.5)
    const mesh = new T.Mesh(geometry, new T.MeshLambertMaterial({ vertexColors: true }))
    mesh.name = 'Teds Schwanz'
    body.add(mesh)
    const tangent = new T.Vector3(),
      previous = new T.Vector3(),
      v = new T.Vector3(),
      w = v.clone(),
      center = v.clone()
    const controls = path.points
    function pose(t, pack, activity, sleep, drag) {
      const swish = sin(3.2 * t) + activity * 0.25 * sin(8 * t),
        flick = sin(3.2 * t - 1.1) + activity * 0.28 * sin(8 * t - 1.5)
      if (pack) {
        controls[0].set(0.085, 0.25, -0.085)
        controls[1].set(0.327, 0.31, 0.015)
        controls[2].set(0.485, 0.23, 0.087)
        controls[3].set(0.575 + 0.031 * swish, 0.02, 0.129)
        controls[4].set(0.606 + 0.081 * swish, -0.172 + 0.072 * activity, 0.106 + 0.059 * swish)
        controls[5].set(0.534 + 0.137 * flick, -0.308 + 0.063 * activity, 0.175 + 0.082 * flick)
      } else {
        controls[0].set(0.018, 0.232, -0.162)
        controls[1].set(0.149, 0.22, -0.394)
        controls[2].set(0.31, 0.285 - 0.14 * sleep, -0.56)
        controls[3].set(0.454 + 0.065 * swish, 0.495 - 0.38 * sleep, -0.58 + 0.24 * sleep)
        controls[4].set(0.581 + 0.131 * swish, 0.711 - 0.618 * sleep, -0.49 + 0.46 * sleep)
        controls[5].set(
          0.555 + 0.199 * flick,
          0.862 - 0.782 * sleep + 0.07 * activity,
          -0.383 + 0.629 * sleep + 0.064 * flick,
        )
      }
      // The weight shifts furthest at the tip, leaving the base attached to the spine.
      for (let i = 2; i < controls.length; i++) {
        const amount = drag * ((i - 1) / 4) ** 2
        controls[i].z -= amount * 0.29
        controls[i].y += amount * 0.16
      }
      v.set(0, 1, 0)
      for (let i = 0; i <= rings; i++) {
        const u = i / rings
        path.getPoint(u, center)
        // Curve.getTangent allocates two temporary vectors per ring.
        path.getPoint(Math.max(0, u - 0.0001), previous)
        path
          .getPoint(Math.min(1, u + 0.0001), tangent)
          .sub(previous)
          .normalize()
        w.crossVectors(tangent, v).normalize()
        v.crossVectors(w, tangent).normalize()
        const rad =
          0.092 * (1 + 0.21 * sin(PI * u)) * Math.sqrt(Math.max(0, 1 - Math.max(0, (u - 0.88) / 0.12) ** 2))
        for (let j = 0; j < sides; j++) {
          const a = (2 * PI * j) / sides,
            c = cos(a),
            s = sin(a)
          const x = c * v.x + s * w.x,
            y = c * v.y + s * w.y,
            z = c * v.z + s * w.z
          const k = i * sides + j
          positions.setXYZ(k, center.x + x * rad, center.y + y * rad, center.z + z * rad)
          normals.setXYZ(k, x, y, z)
        }
      }
      normals.needsUpdate = positions.needsUpdate = true
    }
    return { mesh, pose }
  }

  function paw(body, side, front) {
    const joint = group(body, side * (front ? 0.191 : 0.164), front ? 0.395 : 0.249, front ? 0.156 : -0.075)
    cap(joint, 0x737e94, 0, -0.109, 0, 0.17, 0.184, 0.158)
    const foot = group(joint, 0, -0.197, 0.042)
    joint.grip = foot
    ball(foot, 0xaeb6c5, 0, 0, 0, 0.226, 0.174, 0.215)
    for (const n of [-1, 0, 1]) {
      ball(foot, 0xcbd0d6, n * 0.059, -0.006, 0.061 - 0.015 * n * n, 0.092, 0.134, 0.11)
      if (front) ball(foot, 0xd88887, n * 0.056, -0.065, 0.062 - 0.023 * n * n, 0.041, 0.026, 0.049)
    }
    if (front) ball(foot, 0xdd9191, 0, -0.084, -0.019, 0.099, 0.023, 0.077)
    return joint
  }
  function ted(parent) {
    const root = new T.Group(),
      body = group(root),
      head = group(body)
    const face = MT.faces.attach(head, 'Ted')
    if (!face) return null
    parent.add(root)
    const { ears, mood, expression } = face
    // A softly rounded, triangular nose follows the tip of the photographed muzzle.
    const nose = ball(head, 0x342631, -0.003, 0.008, 0.426, 0.125, 0.075, 0.059)
    ball(nose, 0x342631, 0, -0.22, 0, 0.62, 0.73, 0.79)
    ball(nose, 0xac7c83, -0.115, 0.165, 0.414, 0.41, 0.144, 0.15)
    const belly = group(body)
    ball(belly, 0x737e94, 0, 0.339, -0.027, 0.596, 0.593, 0.582)
    ball(belly, 0xb5bdc9, 0, 0.307, 0.142, 0.46, 0.478, 0.299)
    ball(belly, 0xd6d7d9, 0, 0.399, 0.191, 0.426, 0.29, 0.226)
    const feet = [paw(body, -1, false), paw(body, -1, true), paw(body, 1, false), paw(body, 1, true)]
    const tail = makeTail(body)
    let wrist = 0, earLag = 0, tailLag = 0, glance = 0
    function animate(t, p = {}, pack = false, look = 0, talk = false, action = {}) {
      const hang = p.swing,
        hand = root.userData.hand || 1,
        speed = hang || p.climb || p.ground === false ? 0 : p.moving || 0,
        sprint = hang ? 0 : p.sprint || 0,
        step = sin(p.stride || 0) * speed
      // The load reverses as the ring passes overhead. Resolve it in Ted's frame
      // since he faces the other way when travelling in the pack.
      const hook = action.hook,
        yaw = root.rotation.y,
        tilt = hang && hook
          ? Math.atan2((hook.x - p.x) * sin(yaw) + (hook.z - p.z) * cos(yaw), hook.y - p.y) * hang.pull
          : 0,
        dt = action.dt ?? 0,
        load = action.calm ? 0.32 * tilt : tilt
      wrist = T.MathUtils.damp(wrist, load, 31, dt)
      earLag = T.MathUtils.damp(earLag, load, 17, dt)
      tailLag = T.MathUtils.damp(tailLag, load, 9, dt)
      // Peek around a shoulder on take-off. Keep the turn on the same side through release.
      const ahead = hang ? hang.pull : !p.ground && !p.swim && !p.climb && (p.jumps || p.coast) ? 1 : 0
      const aim = -(action.shoulder || 1) * ahead * (action.calm ? 0.5 : 1)
      glance = pack ? T.MathUtils.damp(glance, aim, 12, dt) : 0
      const pet = action.pet || 0
      const excitement = action.food || 0
      const alert = !!(hang || p.alert || p.hit || p.vy < -5 || p.stamp)
      const joy = Math.max(excitement, Math.min(1, (p.cheer || 0) * 2.3))
      const awake = talk || alert || joy > 0 || pet > 0 || speed > 0.08 || p.ground === false
      const idle = awake ? 0 : p.idle || 0
      const sleep = fade(14, 15.1, idle)
      const wash = beat(idle, 6, 9.5, 0.47)
      const cuddle = beat(t % 8.9, 4.0, 5.3, 0.48)
      const greet = action.wave || 0
      const blink = 1 - fade(0.025, 0.129, Math.abs(((t + 0.79) % 4.26) - 2.1))
      const pleased = joy * (0.5 + 0.5 * cos(13 * t))
      const calm = Math.max(pet, awake ? 0 : cuddle)
      const surprise = alert ? 1 : Math.max(joy, Math.abs(look), greet * 0.7)
      const bounce = joy * 0.055 * (1 + sin(15 * t))
      const dilation = Math.min(1, (action.dim ? 0.62 : 0.08) + 0.36 * surprise + 0.12 * joy)
      mood.set(Math.max(joy, calm, wash), surprise, t, dilation)
      expression.set(
        Math.max(sleep, blink, calm, wash, pleased * 0.83),
        talk ? 0.62 + 0.36 * sin(t * 22) : alert ? 0.63 : Math.max(joy * 0.85, pet * 0.36),
        look,
      )
      const breath = sin(t * (sleep ? 2.15 : 3.65))
      belly.scale.y = 1 + breath * 0.033
      body.position.y =
        (pack ? -0.048 : 0.034) +
        Math.abs(step) * 0.044 +
        0.008 * breath +
        bounce -
        (pack ? 0.09 : 0.021) * sleep
      // Lean out of the pack before turning so the two heads stay clear.
      body.position.x = 0.14 * glance
      body.position.z = 0.24 * Math.abs(glance)
      body.rotation.set(
        0.17 * wrist,
        0.55 * glance,
        hang && !pack ? hand * 0.11 * hang.pull : step * 0.04 - 0.11 * glance,
      )
      if (!pack && p.land) body.position.y -= 0.036 * p.land
      head.position.set(
        (pack ? 0.048 * sin(2 * t) + 0.097 * sprint : 0) - wash * 0.073,
        0.718 + 0.013 * breath - 0.108 * sleep - 0.066 * wash + 0.026 * surprise,
        0.045 + 0.043 * sleep,
      )
      head.rotation.set(
        -0.089 +
          0.046 * sin(t * 2.2) +
          0.34 * sleep -
          0.12 * surprise +
          wash * (0.21 + 0.12 * sin(t * 9)) -
          0.19 * pet,
        look * 0.76 + (0.11 * sin(t * 1.83) + 0.025 * sin(t * 4)) * (1 - sleep) - wash * 0.21,
        0.056 * sin(t * 2.8) +
          sprint * 0.13 +
          0.22 * calm -
          0.14 * greet +
          0.18 * wash +
          0.09 * joy * sin(t * 10),
      )
      if (glance) {
        head.position.x += 0.24 * glance
        head.position.z += 0.18 * Math.abs(glance)
        head.rotation.y = head.rotation.y * (1 - Math.abs(glance)) + 1.18 * glance
        if (p.vy < 0) head.rotation.x += 0.23 * Math.abs(glance)
      }
      if (hang) {
        if (!pack) head.position.x -= 0.108 * hand
        head.rotation.x -= 0.16 + 0.21 * tilt
      }
      ears.forEach((ear, i) => {
        const twitch = beat((t + i * 0.28) % 5.46, 0.41, 1.04, 0.24) * sin(t * 28 + i) * 0.145
        ear.rotation.z =
          (i ? -1 : 1) *
          (0.225 +
            0.04 * sin(t * 3 + i) +
            twitch +
            0.17 * sleep +
            0.29 * sprint +
            (alert ? 0.48 : 0) -
            0.1 * joy)
        ear.rotation.x = -0.025 + sleep * 0.23 + look * (i ? -0.19 : 0.19) - earLag * 0.56
      })
      feet.forEach((foot, i) => {
        const front = i % 2 === 1,
          side = i < 2 ? -1 : 1
        const wave = i === 1 ? greet : 0
        foot.rotation.y = 0
        foot.position.x = side * (front ? 0.191 : 0.164)
        foot.position.y = front ? 0.396 : 0.249
        foot.position.z = front ? 0.156 : -0.075
        if (!front && !pack) foot.position.y += 0.09 * Math.max(0, step * side)
        foot.rotation.x = pack
          ? front
            ? -1.05 - 0.105 * step * side
            : 0.12
          : step * (i === 0 || i === 3 ? 1 : -1) * 0.84 + (front ? -0.52 : 0)
        foot.rotation.z = side * (front ? 0.11 : 0.04)
        if (front) {
          foot.rotation.x -= joy * 0.98 + wave * 1.01
          foot.rotation.z += side * (joy * 0.58 + wave * (0.67 + 0.29 * sin(17 * t)))
          if (i === 1 && wash) {
            foot.rotation.x -= wash * (pack ? 1.09 : 1.56)
            foot.rotation.z += wash * 0.54
            foot.position.y += wash * (0.14 + 0.055 * sin(9 * t))
            foot.position.z += wash * 0.175
          }
        }
        if (p.spin || p.jumps === 2 || p.stamp || p.push || p.toss) foot.rotation.z = side * 1.36
        if (hang) {
          if (front) {
            foot.position.x += side * 0.075
            foot.position.y += 0.084 * hang.pull
            foot.rotation.x = -2.46 + wrist * 0.61 + (side === hand ? 0 : 0.54)
            foot.rotation.z = side * (side === hand ? 1.09 : 0.84)
          } else foot.rotation.x = -0.23 - wrist * 0.63 + 0.24 * side
        } else if (!pack && p.climb) {
          const lift = side * (front ? 1 : -1) * sin(p.stride || 0)
          foot.rotation.x = (front ? -1.9 : -0.68) - lift * 0.61
        }
      })
      tail.pose(t, pack, surprise, sleep, tailLag)
    }
    animate(0)
    const grips = [feet[1].grip, feet[3].grip]
    return { root, body, head, ears, feet, grips, tail: tail.mesh, animate }
  }
  function tedGreeting(parent) {
    const shape = new T.Shape()
    shape.moveTo(0, -0.164)
    shape.bezierCurveTo(-0.048, -0.12, -0.196, -0.034, -0.184, 0.064)
    shape.bezierCurveTo(-0.17, 0.18, -0.046, 0.17, 0, 0.097)
    shape.bezierCurveTo(0.046, 0.17, 0.17, 0.18, 0.184, 0.064)
    shape.bezierCurveTo(0.196, -0.034, 0.048, -0.12, 0, -0.164)
    const heart = new T.Mesh(
      new T.ExtrudeGeometry(shape, {
        depth: 0.045,
        bevelSize: 0.013,
        bevelThickness: 0.012,
        bevelSegments: 3,
        curveSegments: 9,
      }),
      new T.MeshLambertMaterial({ color: 0xff3268, emissive: 0x8c0a2c }),
    )
    heart.name = 'Kraulherz'
    parent.add(heart)
    ball(heart, 0xffe5ec, -0.09, 0.095, 0.058, 0.062, 0.027, 0.018).rotation.z = 0.35
    heart.visible = false
    let age = 2
    return {
      pet() {
        if (age < 0.5) return false
        age = 0
        return true
      },
      tick(dt, active) {
        age = active ? age + dt : 2
        heart.visible = age < 1.55
        if (!heart.visible) return 0
        heart.rotation.set(0.052, sin(age * 5) * 0.34, -0.16 + 0.105 * sin(age * 7))
        heart.scale.setScalar(beat(age, 0, 1.55, 0.26) * (1 + 0.158 * sin(age * 14)))
        return beat(age, 0, 1.55, 0.34)
      },
      place(center) {
        if (heart.visible)
          heart.position.set(
            center.x - 0.42 + 0.11 * sin(age * 4),
            center.y + 0.57 + age * 0.318,
            center.z + 0.25,
          )
      },
    }
  }
  Object.assign(MT, { ted, tedGreeting })
})()
