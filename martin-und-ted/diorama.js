// Render all three live miniatures through the main WebGL context. Copy only the
// small viewport before drawing the garden again. No extra contexts or asset files.
;(() => {
  const T = THREE,
    { group, ball, box, bar, cone, prop, tree, cast, shadow, batch, cream, gold, red, shoe } = MT
  let scenes
  function build(index) {
    const scene = new T.Scene(),
      camera = new T.PerspectiveCamera(32, 1, 0.05, 40)
    scene.background = new T.Color([0x38386a, 0x88ddff, 0x5a67ab][index])
    const light = new T.DirectionalLight(0xffebc4, 2.19)
    light.position.set(-3, 7, 4)
    scene.add(light, new T.HemisphereLight(0xfff5ff, 0xffdcac, 1.96))
    const still = group(scene)
    ball(still, [0x516748, 0x82c342, 0x338e7a][index], 0, -0.57, 0, 9, 1.12, 6)
    for (let j of [-1, 1]) tree(still, j * 2.35, -1.7, 0.746, 3)
    if (index === 2) {
      for (let j of [-1, 1])
        box(still, 0xff8028, j * 1.09, 1.27, -1.87, 3.59, 0.193, 2.25).rotation.z = -j * 0.892
      cone(still, 0x522b39, 0, 1.388, -2.05, 5.787, 2.79, 2.16)
      bar(still, cream, [0, 0, -0.611], [0, 2.747, -0.611], 0.081)
    }
    if (index === 1) prop(still, 'Napf', 0, 1.22, 0.28)
    if (index === 0)
      for (let j of [-1, 1])
        bar(still, shoe, [-0.669, 0.116, 0.945 + j * 0.39], [0.669, 0.116, 0.945 - j * 0.39], 0.265)
    const martin = cast(scene, 'Martin'),
      ted = cast(scene, 'Ted')
    martin.root.position.set(-0.928, 0, 0)
    martin.root.rotation.y = 0.51
    ted.root.position.set(0.984, 0, 0.144)
    ted.root.rotation.y = -0.39
    ted.root.scale.setScalar(1.42)
    shadow(still, -0.88, 0, 2)
    shadow(still, 1, 0, 1.8)
    batch(still)
    const flame = group(scene, 0, 0.22, 1)
    if (!index) {
      for (let i = -1; i <= 1; i++)
        cone(flame, i === 0 ? gold : red, i * 0.219, 0.36, 0, 0.39, i === 0 ? 1.45 : 0.814).rotation.z =
          i * 0.23
      const lamp = new T.PointLight(0xff7337, 4, 5)
      lamp.position.set(0, 0.816, 1)
      scene.add(lamp)
    }
    camera.position.set(0, 2.498, 6.43)
    camera.lookAt(0, 1.161, 0)
    return (renderer, t, w, h) => {
      camera.aspect = w / h
      camera.updateProjectionMatrix()
      martin.animate(t + index)
      martin.arms[1].rotation.z = 1.25 + Math.sin(t * 3.7) * 0.475
      ted.animate(t + index, {}, false, -0.07)
      ted.body.position.y += Math.abs(Math.sin(t * 3)) * 0.184
      flame.scale.y = 1 + Math.sin(t * 11) * 0.206
      renderer.render(scene, camera)
    }
  }
  function dioramas(stage, t) {
    if (!scenes) scenes = [0, 1, 2].map(build)
    const r = stage.renderer,
      dpr = r.getPixelRatio(),
      el = r.domElement
    r.setScissorTest(true)
    document.querySelectorAll('.camp').forEach((node, i) => {
      const w = Math.min(el.width, Math.round(node.clientWidth * dpr)),
        h = Math.min(el.height, Math.round(node.clientHeight * dpr))
      if (!w || !h) return
      node.width = w
      node.height = h
      r.setViewport(0, 0, w / dpr, h / dpr)
      r.setScissor(0, 0, w / dpr, h / dpr)
      scenes[i](r, t, w, h)
      node.getContext('2d').drawImage(el, 0, el.height - h, w, h, 0, 0, w, h)
    })
    r.setScissorTest(false)
    r.setViewport(0, 0, innerWidth, innerHeight)
  }
  // Draw the speaking model into its round portrait. Keep the shape, costume,
  // mouth and eyes in sync with the model visible behind the dialogue.
  let portrait
  function castPortrait(stage, el, id, role, t) {
    const key = id + '-' + role
    if (!portrait || portrait.key !== key) {
      const scene = new T.Scene(),
        camera = new T.PerspectiveCamera(38, 1, 0.05, 10)
      const puppet =
        role === 'guest' ? MT.guest(scene, id) : MT.puppet(scene, id, role === 'boss', role === 'friend')
      const keyLight = new T.DirectionalLight(0xffebcc, 2.08)
      keyLight.position.set(-2, 5, 4)
      scene.background = new T.Color(0xffd460)
      scene.add(keyLight, new T.HemisphereLight(0xfffbff, 0xffdeb8, 1.92))
      const y =
        id === 1 && role === 'npc'
          ? 1.82
          : role === 'guest' || role === 'friend'
            ? 1.08 * puppet.root.scale.x
            : 1.13
      camera.position.set(0, y + 0.19, 3.34)
      camera.lookAt(0, y, 0)
      portrait = { key, scene, camera, puppet }
    }
    const { scene, camera, puppet } = portrait
    puppet.animate(t, {}, true)
    puppet.root.rotation.y = Math.sin(t * 2) * 0.22
    renderPortrait(stage, el, scene, camera)
  }
  // Clone the hierarchy only. Geometry, portrait texture and expression uniforms
  // belong to the active Ted. Never allocate another canvas WebGL context.
  function tedPortrait(stage, el) {
    const actor = stage.tedActor
    if (!actor || !el) return
    if (!stage.tedClose) {
      const scene = new T.Scene()
      const camera = new T.OrthographicCamera(-0.625, 0.625, 0.625, -0.625, 0.05, 6)
      const head = actor.head.clone(true)
      head.position.set(0, -0.123, 0)
      head.visible = true
      const lamp = new T.DirectionalLight(0xfff0d7, 2.1)
      lamp.position.set(-2, 5, 4)
      scene.background = new T.Color(0xffd460)
      scene.add(head, lamp, new T.HemisphereLight(0xfffbff, 0xffdeb8, 1.92))
      camera.position.z = 3
      const ears = actor.ears.map((ear) => head.children[actor.head.children.indexOf(ear)])
      stage.tedClose = { scene, camera, head, ears }
    }
    const { scene, camera, head, ears } = stage.tedClose
    actor.ears.forEach((ear, i) => ears[i].quaternion.copy(ear.quaternion))
    head.rotation.set(
      actor.head.rotation.x * 0.36,
      actor.head.rotation.y * 0.36,
      actor.head.rotation.z * 0.74,
    )
    renderPortrait(stage, el, scene, camera)
  }
  function renderPortrait(stage, el, scene, camera) {
    const r = stage.renderer,
      side = el.width / r.getPixelRatio()
    r.setScissorTest(true)
    r.setViewport(0, 0, side, side)
    r.setScissor(0, 0, side, side)
    r.render(scene, camera)
    el.getContext('2d').drawImage(
      r.domElement,
      0,
      r.domElement.height - el.height,
      el.width,
      el.height,
      0,
      0,
      el.width,
      el.height,
    )
    r.setScissorTest(false)
    r.setViewport(0, 0, innerWidth, innerHeight)
  }
  Object.assign(MT, { dioramas, castPortrait, tedPortrait })
})()
