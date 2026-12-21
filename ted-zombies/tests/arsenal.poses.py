"""Render the actual Rex props in profile, at rest and looking through the sights."""
import base64
import os
from pathlib import Path
from playwright.sync_api import sync_playwright
from rex_browser import REPORTS, game_url, launch, monitor

out = Path(os.environ.get('REX_OUT', REPORTS))
out.mkdir(exist_ok=True, parents=True)
groups = {
    "leitmodelle": [33, 23, 38],
    "pistolen": [18, 20, 30, 31, 32],
    "mp": [21, 22, 24, 33, 34],
    "gewehre": [23, 25, 28, 35, 36, 37, 38, 39],
    "flinten": [19, 27, 40, 41],
    "mg": [26, 29, 42, 43],
    "praezision": [44, 45, 46, 47]
}
errors = []
with game_url() as url, sync_playwright() as pw:
    browser = launch(pw, os.getenv("REX_BROWSER", "chrome"))
    page = browser.new_page(viewport={"width": 960, "height": 540})
    monitor(page, errors)
    page.add_init_script("""
    const next=requestAnimationFrame.bind(window);
    window.requestAnimationFrame=f=>f.name==='frame'?(window.rexFrame=f,1):next(f);
    localStorage.setItem('rex-1957.v1',JSON.stringify({mute:true,touchOpt:false,hero:1}));
    """)
    page.goto(url)
    page.click("#start")
    page.evaluate("""()=>{
      const {world:w,match:m}=rexGame,T=THREE;
      Object.assign(m,{countdown:0,time:10,nextSpawn:1e6,remaining:5,round:12,open:new Set(Rex.rooms.keys()),power:true});
      m.rebuild();w.update(m,.016,m.time,{reduce:true});
      Object.assign(m.player,{x:0,z:24.5,yaw:0,pitch:0});
      const c=document.createElement('canvas'),ctx=c.getContext('2d');
      const render=new T.WebGLRenderer({antialias:true,alpha:true});
      render.setSize(960,540);
      const light=new T.DirectionalLight('#ffe1bc',2.2),rim=new T.DirectionalLight('#accdec',2.4);
      light.position.set(3,4,2);rim.position.set(-3,4,-2);
      const scene=new T.Scene();scene.add(light,rim,new T.HemisphereLight('#d6e6ff','#947765',1.8));
      const camera=new T.OrthographicCamera(-1,1,.5625,-.5625,.01,12);
      camera.position.set(4,0,0);camera.lookAt(0,0,0);
      const size=480,h=270;
      window.reloadSheet=ids=>{
        c.width=size*3;c.height=h*ids.length;
        for(const [row,id] of ids.entries()){
          m.give(id);m.focus=false;m.aim=0;m.reload=0;m.item.ammo=0;m.fill();
          if(!m.reloadDuration)throw Error('No reload '+id);
          for(let j=0;j<18;j++)w.prop(m,m.time+=.1,[],16/9,.1,{reduce:true});
          const frames=[.23,.45,.79];
          for(const [i,phase] of frames.entries()){
            m.reload=m.reloadDuration*(1-phase**(1/Rex.gear[id].reloadPhase));
            w.update(m,.016,m.time+=.1,{reduce:true});
            const x=i*size,y=row*h;
            ctx.drawImage(document.querySelector('#screen'),x,y,size,h);
            ctx.fillStyle='#120f0e';ctx.fillRect(x,y,174,27);
            ctx.fillStyle='#ffe9bf';ctx.font='bold 15px monospace';
            ctx.fillText(Rex.gear[id].model+'   '+Math.round(phase*100)+'%',x+10,y+19);
          }
          // A live change of pose must never place the archive magazine in the hand.
          const preview=w.prop.preview(id,'during-load',0,0,true);
          const magazine=preview.getObjectByName('magazine');
          if(Math.abs(magazine.parent.position.x)>1e-6)throw Error('Moving preview '+id);
          m.reload=0;
        }
        return c.toDataURL('image/jpeg',.94).split(',')[1];
      };
      window.drawGroup=ids=>{
        c.width=size*3;c.height=h*ids.length;
        for(const [row,id] of ids.entries()){
          const y=row*h;
          const gradient=ctx.createLinearGradient(0,y,0,y+h);
          gradient.addColorStop(0,'#292524');gradient.addColorStop(.6,'#63534a');gradient.addColorStop(1,'#2b2421');
          ctx.fillStyle=gradient;ctx.fillRect(0,y,size,h);
          const prop=w.prop.preview(id,'archive',0,0,true);
          scene.add(prop);
          const bounds=new T.Box3();prop.updateMatrixWorld(true);
          prop.traverseVisible(o=>{if(o.isMesh)bounds.expandByObject(o,true)});
          const dims=bounds.getSize(new T.Vector3());
          const center=bounds.getCenter(new T.Vector3());
          camera.zoom=Math.min(1.82/dims.z,.88/dims.y);
          camera.position.y=center.y+.018;camera.position.z=center.z;camera.updateProjectionMatrix();
          render.render(scene,camera);scene.remove(prop);
          ctx.drawImage(render.domElement,0,y,size,h);
          ctx.fillStyle='#f1dabb';ctx.font='bold 18px monospace';ctx.fillText(Rex.gear[id].model,14,y+25);
          m.give(id);m.reload=0;m.inspection=null;
          for(let aim=0;aim<=1;aim++){
            m.focus=!!aim;m.aim=aim; // This fixture positions the prop without ticking Match.
            for(let j=0;j<20;j++)w.prop(m,m.time+=.1,[],16/9,.1,{reduce:true});
            w.update(m,.016,m.time,{reduce:true});
            w.update(m,.016,m.time+.02,{reduce:true});
            ctx.drawImage(document.querySelector('#screen'),(aim+1)*size,y,size,h);
            if(aim&&!w.prop.sighted)throw Error('No sight '+id);
          }
          ctx.fillStyle='#0c0a0a';ctx.fillRect(0,y+h-2,c.width,2);
        }
        return c.toDataURL('image/jpeg',.94).split(',')[1];
      };
    }""")
    for key, ids in groups.items():
        if os.getenv("REX_GROUP") and key != os.environ["REX_GROUP"]:
            continue
        data = page.evaluate("ids=>drawGroup(ids)", ids)
        assert not errors, errors
        (out / (key+'.jpg')).write_bytes(base64.b64decode(data))
        print(key, ids, flush=True)
    if not os.getenv("REX_GROUP"):
        reloads = page.evaluate("reloadSheet([33,23,38,43,41])")
        (out / 'ladephasen.jpg').write_bytes(base64.b64decode(reloads))
    max_error = page.evaluate("""()=>{
      const {match:m,world:w}=rexGame,cam=w.handCam,point=new THREE.Vector3();
      let maxError=0;
      for(const [width,height] of [[1280,720],[390,844],[844,390]]){
        cam.aspect=width/height;
        for(const g of Rex.gear.filter(g=>g.classic)){
          m.give(g.id);m.focus=true;m.aim=1;m.stride=.72;
          let flash;
          for(let j=0;j<30;j++)flash=w.prop(m,m.time+=.1,[],cam.aspect,.1,{reduce:false});
          cam.updateMatrixWorld(true);
          const root=flash.parent;
          if(!w.prop.sighted)throw Error('ADS '+g.model);
          for(const label of ['sight axis','reticle']){
            const obj=root.getObjectByName(label);
            if(!obj&&label==='reticle')continue;
            obj.getWorldPosition(point).project(cam);
            const error=Math.hypot(point.x*width/2,point.y*height/2);
            if(!Number.isFinite(error)||error>2)throw Error(g.model+' '+label+' '+error);
            maxError=Math.max(maxError,error);
          }
          if(w.prop.preview(g.id,'rest',0,0,true).getObjectByName('eyepiece')?.visible)
            throw Error('Live scope leaked into preview '+g.model);
        }
      }
      return maxError;
    }""")
    print("90 settled sight positions, maximum error in CSS pixels", max_error)
    # Sweep the occupied magazine geometry, including the bottom of the belt
    # box. Bounding the grip or magazine origin alone would miss a clipped base.
    extents = page.evaluate("""()=>{
      const {match:m,world:w}=rexGame,cam=w.handCam,p=new THREE.Vector3(),matrix=new THREE.Matrix4();
      const {release,seat}=Rex.loadMarks,bottom={};
      m.focus=false;m.aim=0;m.stride=0;
      for(const [width,height] of [[390,844],[844,390],[360,800],[800,360],[568,320],[768,1024],[1366,768],[1920,1080]]){
        cam.aspect=width/height;
        for(const id of [23,33,38,43]){
          const g=Rex.gear[id];
          m.give(id);m.time+=1;m.cool=0;m.item.ammo=0;m.fill();
          for(let i=0;i<=80;i++){
            const f=release+(seat-release)*i/80;
            m.reload=m.reloadDuration*(1-f**(1/g.reloadPhase));
            const root=w.prop(m,m.time+=.01,[],cam.aspect,.01,{reduce:false}).parent;
            const mag=root.getObjectByName('magazine'),points=mag.geometry.attributes.position;
            if(!mag.parent.visible||!points.count)throw Error(g.model+' missing magazine');
            cam.updateMatrixWorld(true);
            matrix.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse).multiply(mag.matrixWorld);
            for(let k=0;k<points.count;k++){
              p.fromBufferAttribute(points,k).applyMatrix4(matrix);
              if(!(Math.max(Math.abs(p.x),Math.abs(p.y),Math.abs(p.z))<=1))
                throw Error([g.model,width,height,'magazine clip',f,p.toArray()].join(' '));
              bottom[g.model]=Math.max(bottom[g.model]||0,(1-p.y)/2);
            }
          }
        }
      }
      return bottom;
    }""")
    print("4 feeds x 8 camera aspects x 81 positions, lowest fraction of screen", extents)
    assert not errors, errors
    browser.close()
