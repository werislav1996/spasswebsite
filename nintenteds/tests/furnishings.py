"""Eigener lokaler Browserkontext. Einbauorte und Kamerablende auf dem echten Renderer."""
from browser import Server, ThreadingHTTPServer, Thread, Path, sync_playwright, argparse, json
from base64 import b64decode

SETUP="""async()=>{
  const T=THREE,{world:w,scene,view:v,ted,actor:a,dev}=game;
  const {furniture}=await import('./rooms/world.js');
  const storage=await import('./core/storage.js');
  dev.speed=0;dev.noAI=true;dev.snap=true;
  const camera=new T.PerspectiveCamera(35,innerWidth/innerHeight,.012,45)
  const render=(room,eye,target,dt=0)=>{
    camera.position.set(...eye)
    const focus=new T.Vector3(...target)
    camera.lookAt(focus);camera.updateMatrixWorld()
    w.update({t:13,dt,hour:14,room,camera,cat:a.cat,food:.82,water:.78,target:focus})
    v.renderer.render(scene,camera);
    return v.renderer.domElement.toDataURL('image/jpeg',.925).split(',')[1]
  }
  function pick(x,y,z){
    const ray=new T.Raycaster()
    ray.setFromCamera(new T.Vector3(x,y,z).project(camera),camera)
    return w.pick(ray)
  }
  const cat=(where,action='sit')=>{
    a.cat.copy(where);ted.root.visible=true;ted.root.rotation.y=0;
    for(let j=0;j<30;j++)ted.update(1/30,{action,freezeLook:true})
  }
  const photo=item=>{
    const p=item.mount, id=item.id
    const img=item.type==='art'?render(0,[-2.19,1.77,-.15],[-2.54,1.85,p.z]):
      item.type==='sill'?render(2,[-5.66,1.898,.13],[p.x,1.307,p.z]):
      render(1,[5.831,1.382,2.511],[p.x,.076,p.z])
    if(item.type==='bowls'){
      for(const key of ['food','water']){
        const {x,z}=w.spots[key],hit=pick(x,.067,z+.42)
        if(hit!==key)throw Error('Treffer '+id+' '+key+' statt '+hit)
      }
    }else{
      const hit=pick(p.x,item.type==='art'?1.93:1.028,p.z)
      if(hit!==id)throw Error('Treffer '+hit+' statt '+id)
    }
    return img
  }
  const get=id=>furniture.find(f=>f.id===id)
  window.fitting={
    fit(id){
      const item=get(id)
      cat(w.spots.rug)
      if(!w.place(id,item.mount,a.cat))throw Error('Montage '+id)
      return photo(item)
    },
    save(){
      const state=storage.defaultState()
      state.unlocked=furniture.map(f=>f.id);state.layout=w.layout;state.food=.82;state.water=.78
      if(!storage.save(state))throw Error('Sicherung')
      return state.layout
    },
    reload(){
      const s=storage.load()
      if(s.food!==.82||s.water!==.78||w.restore(s.layout)!==3)throw Error('Neuladen')
      for(const p of s.layout)photo(get(p.id))
      return w.layout
    },
    sleep(){
      cat(w.spots.f65,'sleep')
      if(w.place('f61',get('f61').mount,a.cat)||w.remove('f65',a.cat))throw Error('Liege belegt')
      return render(2,[-5.75,1.875,-.32],[-5.19,1.217,-2.33])
    },
    tunnel(){
      cat(w.spots.tunnel,'walk')
      return render(4,[-1.2,2.565,8.31],[-2.28,.292,6])
    },
    cycles(){
      const info=[]
      for(let cycle=0;cycle<3;cycle++){
        for(const item of furniture.filter(f=>f.mount)) {
          if(!w.place(item.id,item.mount))throw Error('Austausch '+item.id)
          const {x,z,room}=item.mount
          camera.position.set(x+.1,2.1,z+2.8)
          camera.lookAt(x,.93,z)
          w.update({t:1300+cycle*600+Number(item.id.slice(1))*25,dt:.022,hour:12,room,camera,cat:a.cat,target:new T.Vector3(x,.93,z)})
          v.renderer.render(scene,camera)
        }
        const stats=v.renderer.info
        info.push({geometries:stats.memory.geometries,textures:stats.memory.textures,programs:stats.programs.length})
      }
      return info
    },
    fade(){
      cat(w.spots.rug)
      const target=[a.cat.x,.292,a.cat.z]
      render(0,[.43,.53,2.5],target)
      const captures=[],alpha=[]
      for(let frame=0;frame<14;frame++){
        const image=render(0,[-2.563,.53,.763],target,1/60)
        const table=scene.getObjectByName('Wohnung · table')
        let value=0
        table.traverse(m=>{if(table.visible&&m.geometry?.userData.batch)value=m.material.opacity})
        alpha.push(value)
        if([0,4,12].includes(frame))captures.push(image)
      }
      if(!(alpha[0]>.8&&alpha[4]>.1&&alpha[4]<.8&&alpha[12]===0))throw Error('Blende '+alpha)
      return {captures,alpha}
    }
  }
}"""

def exercise(page,base,out):
    errors=[]
    page.on('pageerror',lambda e:errors.append(str(e)))
    page.on('response',lambda r:errors.append(r.url) if r.status>=400 else None)
    page.on('console',lambda m:errors.append(m.text[:500]) if m.type=='error' else None)
    def boot():
        page.goto(base+'?dev')
        page.wait_for_function('!!window.game?.dev?.tick')
        page.evaluate(SETUP)
    def shot(name,data):
        (out/(name+'.jpg')).write_bytes(b64decode(data))
    boot()
    for n in range(51,66):
        shot(f'f{n}',page.evaluate('id=>fitting.fit(id)', f'f{n}'))
    before=page.evaluate('fitting.save()')
    page.reload()
    page.wait_for_function('!!window.game?.dev?.tick')
    page.evaluate(SETUP)
    after=page.evaluate('fitting.reload()')
    assert after==before and len(after)==3,after
    shot('fensterliege-schlaf',page.evaluate('fitting.sleep()'))
    shot('tunnel',page.evaluate('fitting.tunnel()'))
    result=page.evaluate('fitting.fade()')
    for i,data in enumerate(result.pop('captures')):shot('blende-'+str(i),data)
    cycles=page.evaluate('fitting.cycles()')
    assert all(cycles[-1][k]<=cycles[-2][k] for k in cycles[-1]),cycles
    result.update(saved=before,restored=after,variants=15,cycles=cycles,errors=errors)
    (out/'bericht.json').write_text(json.dumps(result,indent=2),'utf8')
    assert not errors,errors
    print(result)

if __name__=='__main__':
    cli=argparse.ArgumentParser()
    cli.add_argument('--output',type=Path,required=True)
    out=cli.parse_args().output.resolve()
    out.mkdir(parents=True,exist_ok=True)
    with ThreadingHTTPServer(('127.0.0.1',0),Server) as server,sync_playwright() as p:
        Thread(target=server.serve_forever,daemon=True).start()
        b=p.chromium.launch(channel='chrome',args=['--enable-unsafe-swiftshader'])
        try:
            page=b.new_page(viewport={'width':900,'height':610})
            exercise(page,f'http://127.0.0.1:{server.server_port}/spasswebsite/nintenteds/',out)
        finally:
            b.close();server.shutdown()
