"""Unreal Tedament · Waffen im lokalen Chrome mit WebGL 2.

python tests/miaulennium-models.py
python tests/miaulennium-models.py --shots <neuer Ordner ausserhalb des Projekts>
python tests/miaulennium-models.py --silhouettes <neuer Ordner ausserhalb des Projekts>

--shots verwendet den Reaktorblick aus VERGLEICH.md und die Gegenrichtung.
--silhouettes mischt die vier Waffen. Nur die Konsole verrät die Reihenfolge.
"""
import argparse
import base64
import json
import random
from pathlib import Path

from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
GAME = ROOT / "miaulennium"
IDS = [9, 8, 4, 5]


def open_game(browser):
    p = browser.new_page(viewport={"width": 1366, "height": 768})
    errors = []
    p.on("pageerror", lambda error: errors.append(str(error)))
    p.on("console", lambda msg: errors.append(msg.text) if msg.type == "error" else None)
    p.add_init_script("""window.requestAnimationFrame=f=>{window.frame=f;return 1};
        let tick=0; window.advance=n=>{for(let i=0;i<n;i++)frame((++tick)*120)};""")
    p.context.set_offline(True)
    p.goto((GAME / "index.html").as_uri())
    p.evaluate("document.fonts.ready")
    p.evaluate("""()=>document.querySelector('[data-page="dominion"]').click()""")
    p.wait_for_timeout(350)
    p.evaluate("""()=>{
        const {game:g,view:v}=MIA.session(), a=g.player, draw=v.draw;
        g.step=()=>{};v.draw=()=>{};advance(65);v.draw=draw;
        Object.assign(a,{x:-13,y:7,z:13,yaw:.71,pitch:.01,swap:0,grace:0,dead:false,health:100,
          armor:0,shield:0,hit:0,confirm:0,vx:0,vy:0,vz:0,remote:null,grounded:true});
        for(let n=0;n<13;n++){a.owned[n]=true;a.ammo[n]=13}
        window.pose=([id,yaw,action])=>{
          Object.assign(a,{weapon:id,yaw,vx:action===1?9.5:0,kick:action===2?.77:0,alt:false,
            loaded:0,charge:0,spin:action===2?1:0,cluster:false,links:0,linking:false});
          a.stride=1.07;a.walkSpeed=Math.abs(a.vx);v.shake=0;g.time=3;advance(1);
          return [v.r.info.render.calls,v.r.info.render.triangles];
        };
    }""")
    assert not errors, errors
    return p, errors


def capture(p, folder):
    report = {}
    for n in IDS:
        for side, yaw in [("Kern", .71), ("Steg", .71 + 3.141593)]:
            for i, action in enumerate(["Stand", "Lauf", "Feuer"]):
                calls, tris = p.evaluate("a=>pose(a)", [n, yaw, i])
                if not report:
                    report = p.evaluate("""()=>{
                        const {view:v}=MIA.session(), gl=v.r.getContext(), data=gl.getExtension('WEBGL_debug_renderer_info');
                        return {device:data?gl.getParameter(data.UNMASKED_RENDERER_WEBGL):gl.getParameter(gl.RENDERER),
                            resolution:[gl.drawingBufferWidth,gl.drawingBufferHeight],fov:v.settings.fov};
                    }""")
                p.screenshot(path=folder / f"{n}-{side}-{action}.jpg", quality=93)
                if i == 0 and side == "Kern":
                    timing = p.evaluate("""()=>{
                        const {view:v}=MIA.session(), r=v.r, gl=r.getContext(), sample=new Uint8Array(4);
                        const steps=[];
                        for(let i=0;i<6;i++){
                            const start=performance.now();
                            r.clear();r.render(v.hand,v.fpCam);
                            gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,sample);
                            if(i)steps.push(+(performance.now()-start).toFixed(2));
                        }
                        return steps.sort((a,b)=>a-b)[2];
                    }""")
                    report[n] = dict(calls=calls, triangles=tris, hand_median_ms_with_readback=timing)
        print(n, report[n], flush=True)
    (folder / "Messung.json").write_text(json.dumps(report, indent=2), encoding="utf-8")


def sheet(p, folder, blind):
    order = IDS.copy()
    if blind:
        random.SystemRandom().shuffle(order)
    data = p.evaluate("""({order,blind})=>{
      const {view:v}=MIA.session(), r=v.r, T=THREE, out=document.createElement('canvas');
      const c=out.getContext('2d'), w=688,h=390;
      out.width=w*2;out.height=h*2;
      const mat=new T.MeshBasicMaterial({color:0x050505});
      for(let j=0;j<4;j++){
        const n=order[j],x=w*(j%2),y=h*(j>>1);
        pose([n,.71,0]);
        const hidden=[];
        if(blind){
          v.hand.traverse(o=>{if(o.visible&&o.material?.transparent){o.visible=false;hidden.push(o)}});
          v.hand.overrideMaterial=mat;
        }
        r.clear();r.render(v.hand,v.fpCam);
        c.fillStyle=blind?'#f9faf9':'#202938';c.fillRect(x,y,w,h);
        c.drawImage(r.domElement,604,333,762,435,x+5,y+5,w-10,h-10);
        for(const o of hidden)o.visible=true;
        v.hand.overrideMaterial=null;
      }
      mat.dispose();
      return out.toDataURL('image/png').split(',')[1];
    }""", dict(order=order, blind=blind))
    name = "Silhouetten.png" if blind else "Hand.png"
    (folder / name).write_bytes(base64.b64decode(data))
    print(name, "Reihenfolge", order, flush=True)


MOVEMENT = r"""()=>{
    const {view:v,game:g}=MIA.session(), T=THREE, pi=Math.PI;
    const require=(ok,msg)=>{if(!ok)throw Error(msg)};
    const rig=MIA.character(0), hips=rig.getObjectByName('combatant/0/-1/hips').parent;
    const boots=rig.getObjectsByProperty('name','combatant/0/-1/boot').map(m=>m.parent);
    const base={weapon:4,vx:0,vy:0,vz:-9.5,walkSpeed:9.5,grounded:true,stride:0,stepSide:-1};
    function pose(extra,dt=1/60,t=1) {
        rig.userData.animate({...base,...extra},t,dt);
        rig.updateMatrixWorld(true);
        const [left,right]=boots.map(b=>b.getWorldPosition(new T.Vector3()));
        return {left,right,x:hips.position.x,y:hips.position.y,knee:-boots[0].parent.rotation.x};
    }
    const left=pose({}), right=pose({stride:pi,stepSide:1});
    require(left.left.z<left.right.z && right.right.z<right.left.z,'Falscher Fuss am Kontakt');
    require(pose({stride:pi/2}).right.y>left.right.y+.07,'Schwungbein bleibt am Boden');
    for(const hz of [30,60,120])
        require(pose({},1/hz).left.distanceTo(left.left)<1e-6,'Schritt hängt von Renderzeit ab');
    const rest={walkSpeed:0,vz:0}, air={...rest,grounded:false,vy:7};
    require(pose(air).left.y>pose({...air,vy:-9}).left.y+.09,'Beine im Sprung und Fall');
    for(const side of [-1,1]){
        const dodge=pose({...air,dodgeSide:side}), kick=pose({...air,wallSide:side});
        require(dodge.x*side>.03,'Hüfte führt nicht beim Dodge');
        require((kick.right.x+kick.left.x-2*kick.x)*side>.11,'Wandnahes Bein stösst nicht ab');
    }
    const hard=pose({...rest,landing:1}), soft=pose({...rest,landing:.25});
    require(hard.y<soft.y-.05 && hard.knee>soft.knee+.1,'Knie federn nicht ein');
    require(Math.abs(hard.left.y-soft.left.y)<.02,'Fuss rutscht bei Landung in den Boden');
    require(pose({...rest,exhibit:true},1/60,0).y!==pose({...rest,exhibit:true},1/60,1).y,'Atmung fehlt');
    for (const mode of [{exhibit:true},{podium:1}])
        require(pose({...rest,...mode,landing:1,dodgeSide:1}).y===pose({...rest,...mode}).y,'Restimpuls im Menü');

    const drone=MIA.character(14);
    for(const stride of [0,pi/2,pi,3*pi/2]){
        drone.userData.animate({...base,stride,landing:.5},1,1/60);
        drone.updateMatrixWorld(true);
        const soles=[];
        drone.traverse(o=>{
            if(o.name.includes('/claw'))soles.push(new T.Box3().setFromObject(o,true).min.y);
        });
        require(soles.length===4 && Math.abs(Math.min(...soles))<.015,'Bodenauflage der vier Klauen');
        if(Math.abs(Math.sin(stride))>.9)require(soles.filter(y=>y>.06).length===2,'Diagonales Schrittpaar');
    }
    const a={...g.player,...base,yaw:0,pitch:0,kick:0,swap:0};
    const old={bob:v.settings.bob,calmDamage:v.settings.calmDamage};
    Object.assign(v.settings,{bob:true,calmDamage:false});
    v.shake=v.recoil=0;
    v.draw(a,1/60);
    require(Math.abs(v.cam.position.y-a.y-1.6)<1e-6 && v.cam.rotation.z===0,'Zielachse wippt');
    const hands=(extra,dt=1/60)=>{
        v.poseHands({...a,...extra},1,dt,16/9);
        const cuff=v.hand.getObjectByName('Unterarm rechts');
        return {weapon:v.guns.get(4).position.clone(),elbow:cuff.quaternion.clone()};
    };
    const lead=hands({}), next=hands({stride:pi,stepSide:1});
    require(lead.weapon.x<next.weapon.x && lead.elbow.angleTo(next.elbow)>.001,'Unterarm und Schritt');
    require(lead.weapon.distanceTo(hands({},1/120).weapon)<1e-6,'Handtakt bei 120 Hz');
    const heavy=hands({...rest,landing:1}), light=hands({...rest,landing:.25});
    require(heavy.weapon.y<light.weapon.y-.01 && heavy.elbow.angleTo(light.elbow)>.01,'Unterarm beim Aufprall');
    for(const settings of [{bob:false,calmDamage:false},{bob:true,calmDamage:true}]){
        Object.assign(v.settings,settings);
        require(hands(rest).weapon.distanceTo(hands({landing:1,stride:pi}).weapon)<1e-6,'Ruhige Hand');
    }
    for(const hidden of [{zoom:2},{dead:true},{remote:{x:1,y:2,z:3}}]){
        v.draw({...a,...hidden},1/60);
        require(![...v.guns.values()].some(gun=>gun.visible),'Waffe vor Spezialkamera');
        for(const side of ['links','rechts'])
            require(!v.hand.getObjectByName('Unterarm '+side).visible,'Arm vor Spezialkamera');
    }
    Object.assign(v.settings,old);
}"""


VERIFY = r"""()=>{
    const {view:v,game:g}=MIA.session(), T=THREE, M=MIA, r=v.r;
    const require=(check,message)=>{if(!check)throw Error(message)};
    const fresh=(i,p={})=>({weapon:i,fp:true,ammo:g.player.ammo,grounded:true,...p});
    const update=(o,a,t=2)=>{o.userData.animate(a,t,1/60);o.updateMatrixWorld(true)};
    const finite=o=>o.traverse(m=>require(m.matrixWorld.elements.every(Number.isFinite),'Matrix '+m.name));
    const get=(o,name)=>o.getObjectByName(name);
    const guns=Array.from({length:13},(_,i)=>M.weapon(i,true)), field=guns.map((_,i)=>M.weapon(i,false));
    const stage=new T.Scene(), camera=new T.PerspectiveCamera(60,1,.012,8);
    const solid=new T.MeshBasicMaterial({color:0xffffff});
    const gl=r.getContext(), tile=new Uint8Array(8*8*4);
    const failures=[], budgets=[];
    const pose=(o,a,w,h)=>{
        const p=o.userData.pose(),factor=Math.min(1,w/h/1.26);
        o.position.set(p.x*factor,p.y-(1-factor)*.097,p.z);
        o.rotation.set(p.rx,p.ry*(.15+.85*factor),p.rz);
        update(o,a);
    };
    const draw=o=>{stage.add(o);r.clear();r.render(stage,camera);stage.remove(o)};
    const turn=(o,i)=>{
        const box=o.userData.bounds;
        require(box&&!box.isEmpty(),'Leere Vorschau '+i);
        const ctr=box.getCenter(new T.Vector3());
        const pivot=new T.Group();
        pivot.position.z=-Math.max(.55,box.getSize(new T.Vector3()).length());
        o.position.copy(ctr).negate();o.rotation.set(0,0,0);pivot.add(o);
        update(o,{});
        require(!get(o,'Handschuhe')?.visible,'Hand im Menü '+i);
        for(let j=0;j<12;j++){pivot.rotation.y=j*Math.PI/6;draw(pivot)}
        pivot.remove(o);
    };
    const count=()=>[r.info.memory.geometries,r.info.memory.textures,r.info.programs.length].join('/');
    const renderCycle=()=>{
        for(const [i,o] of guns.entries()){
            pose(o,fresh(i,{kick:.91,alt:true}),480,270);
            draw(o);draw(field[i]);
        }
        return count();
    };
    r.setSize(320,180,false);camera.aspect=16/9;camera.updateProjectionMatrix();
    for(const [i,o] of guns.entries()){
        for(const item of [o,field[i]]){
            require(item.userData.muzzle?.isObject3D,'Mündung '+i);
            for(const alt of [false,true]){
                for(const kick of [0,1,.45,0]){
                    update(item,fresh(i,{alt,kick,fp:item===o,spin:kick,charge:kick,loaded:Math.floor(6*kick)}));
                    finite(item);
                    require(item.userData.muzzle.getWorldPosition(new T.Vector3()).toArray().every(Number.isFinite),
                      'Mündungsposition '+i);
                }
            }
        }
        turn(o,i);
        const drop=M.pickup('weapon',i);
        drop.userData.animate?.({},1,.016);
        const bb=new T.Box3().setFromObject(drop);
        require(!bb.isEmpty(),'Fundstück '+i);
        finite(drop);
        if(M.weapons[i].max)finite(M.pickup('ammo',i));
        pose(o,fresh(i),320,180);draw(o);
        const held=[r.info.render.calls,r.info.render.triangles];
        field[i].position.set(0,0,-1.65);
        field[i].rotation.y=1.12;
        draw(field[i]);
        budgets.push([i,...held,r.info.render.calls,r.info.render.triangles]);
    }
    const first=renderCycle();
    for(let round=0;round<3;round++)require(renderCycle()===first,'GPU-Ressourcen steigen nach Wechsel');
    // Zwei gleichartige Instanzen teilen Geometrie, behalten aber eigene Bewegung und Anzeigen.
    const rocket=guns[9],other=M.weapon(9,true), rotor=get(rocket,'Antrieb');
    require(rotor.geometry===get(other,'Antrieb').geometry,'Trommelpuffer nicht geteilt');
    update(other,fresh(9,{loaded:2}));
    let previous=0;
    for(let n=0;n<=6;n++){
        update(rocket,fresh(9,{loaded:n,lock:n>1,cluster:n>2}));
        const a=rotor.rotation.z;
        require(n===0||a!==previous,'Trommel rastet nicht ein '+n);previous=a;
        draw(rocket);
        require(rotor.material.uniforms.phase.value.w===n,'Geladene Raketen '+n);
        require(rotor.material.uniforms.meter.value.z===Number(n>1),'Zielaufschaltung');
        require(rotor.material.uniforms.meter.value.w===Number(n>2),'Bündel');
        draw(other);
        require(rotor.material.uniforms.phase.value.w===2,'Ladung auf zweite Waffe übertragen');
    }
    update(rocket,fresh(9,{loaded:0,swap:.16}));draw(rocket);
    require(rotor.material.uniforms.phase.value.w===0,'Ladung nach Abbruch');
    const flak=guns[8],shock=guns[4],link=guns[5];
    update(flak,fresh(8,{kick:.5}));
    require(get(flak,'Antrieb').rotation.z>0&&get(flak,'Gegenlager').rotation.z<0,'Flakbacken');
    require(get(flak,'Zuführung').position.x===0,'Flak füttert Granate im Primärfeuer');
    update(flak,fresh(8,{alt:true,kick:.5}));
    require(get(flak,'Zuführung').position.x>200,'Granatenheber');
    for(const [alt,insta] of [[false,false],[true,false],[true,true]]){
        update(shock,fresh(4,{kick:.5,alt,insta}));
        require((get(shock,'Antrieb').position.x<0)===(alt&&!insta),'Schockschienen');
    }
    for(const links of [0,1,2,0])for(const linking of [false,true]){
        update(link,fresh(5,{links,linking,alt:true,kick:.9}));draw(link);
        const arms=[get(link,'Antrieb'),get(link,'Gegenlager')];
        require(arms.filter(a=>a.rotation.z!==0).length===links,'Stromabnehmer');
        require(arms[0].material.uniforms.meter.value.z===Number(linking),'Ausgangsverbindung');
    }
    const pistol=guns[2], sender=guns[12];
    for(const hand of [-1,1]){
        update(pistol,fresh(2,{hand,dual:true,kick:1}));
        require(pistol.userData.muzzle.visible===(hand===1),'Falsche Pistole');
    }
    for(const beacon of [{},null]){
        update(sender,fresh(12,{beacon}));
        require(get(sender,'weapon/12/fine/drive').parent.visible===!beacon,'Zielmodul');
    }
    for(let i=0;i<16;i++){
        const actor=M.character(i,i%2);
        for(let w=0;w<13;w++){
            update(actor,fresh(w,{fp:false,dual:w===2,vx:7,pitch:.36}));
            require(actor.userData.muzzle?.isObject3D&&!!actor.userData.leftMuzzle===(w===2),'Figur '+i+' / '+w);
            finite(actor);
        }
    }
    v.hand.overrideMaterial=solid;
    for(const [W,H] of [[1366,768],[844,390],[390,844]]){
        const w=W/2|0,h=H/2|0;
        r.setSize(w,h,false);camera.aspect=W/H;camera.updateProjectionMatrix();
        for(const i of guns.keys()){
            for(const [alt,kick,walk,swap,extra] of [
                [false,0,0,0],[false,1,0,0],[true,1,0,0],[true,.5,0,0],
                [true,1,1,0],[false,.5,1,0],[false,0,1,.08],[false,0,0,.16],
                [false,1,.5,0],[false,1,2,0],[false,1,0,0,{landing:1}],
                [true,1,0,0,{grounded:false,dodgeSide:1}],[true,1,0,0,{grounded:false,wallSide:1}],
            ]){
                const a=fresh(i,{alt,kick,swap,dual:i===2,loaded:i===9?3:0,
                    stride:walk*Math.PI,walkSpeed:walk?9.5:0,...extra});
                v.poseHands(a,2,1/60,W/H);
                const masked=[];
                v.hand.traverse(m=>{if(m.visible&&m.material?.transparent){masked.push(m);m.visible=false}});
                r.clear();r.render(v.hand,camera);
                gl.readPixels((w>>1)-4,(h>>1)-4,8,8,gl.RGBA,gl.UNSIGNED_BYTE,tile);
                if(tile.some((n,i)=>i%4===3&&n>0))failures.push([i,W,H,alt,kick,walk,swap,extra]);
                for(const m of masked)m.visible=true;
            }
        }
    }
    v.hand.overrideMaterial=null;
    solid.dispose();
    require(gl.getError()===gl.NO_ERROR,'WebGL-Fehler');
    return {gpu:first,budgets,failures};
}"""


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    mode = parser.add_mutually_exclusive_group()
    mode.add_argument("--shots", type=Path)
    mode.add_argument("--silhouettes", type=Path)
    args = parser.parse_args()
    folder = args.shots or args.silhouettes
    if folder:
        folder = folder.resolve()
        if folder.is_relative_to(ROOT):
            parser.error("Bitte ein Verzeichnis ausserhalb des Projekts angeben")
        folder.mkdir(parents=True, exist_ok=False)
    with sync_playwright() as pw:
        browser = pw.chromium.launch(channel="chrome", args=["--enable-unsafe-swiftshader", "--use-angle=swiftshader"])
        p, errors = open_game(browser)
        if args.shots:
            capture(p, folder)
            sheet(p, folder, False)
        if folder:
            sheet(p, folder, True)
        if not args.silhouettes:
            p.evaluate(MOVEMENT)
            checks = p.evaluate(VERIFY)
            print("Geometrien/Texturen/Programme nach vier Durchläufen", checks["gpu"])
            print("ID, Ego-Aufrufe/Dreiecke, Welt-Aufrufe/Dreiecke", checks["budgets"])
            assert not checks["failures"], ("Fadenkreuz verdeckt", checks["failures"])
        assert not errors, errors
        p.close()
        browser.close()


if __name__ == "__main__":
    main()
