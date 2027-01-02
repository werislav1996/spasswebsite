"""Chrome/Playwright, isolated storage, static subpath, optional screenshots in TEDOOM_SHOTS."""
import base64
import functools
import gzip
import http.server
import json
import os
from pathlib import Path
import threading
from urllib.parse import urlsplit

from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
SHOTS = os.getenv("TEDOOM_SHOTS")
legacy = json.loads(gzip.decompress(Path(__file__).with_name("tedoom-v4.json.gz").read_bytes()))


class Handler(http.server.SimpleHTTPRequestHandler):
    def do_GET(self):
        if not urlsplit(self.path).path.startswith("/spiele/"):
            self.send_error(404)
            return
        self.path = self.path[len("/spiele"):]
        super().do_GET()

    def log_message(self, *args):
        pass


def combat_cost(page):
    """Repeatable complement to the live FPS sample. Excludes DOM, audio and display time."""
    sample = page.evaluate("""async()=>{
        const r=new TedoomRenderer(document.createElement('canvas'),TEDOOM_ASSETS);
        await r.ready;
        r.resize(1024,576);
        const game=new TedoomModel({level:'E3M7',seed:73021});
        const s=game.state,key=s.pickups.find(a=>a.type==='key'),samples=[];
        Object.assign(s.player,{x:key.x,y:key.y,god:30,weapon:6,owned:[1,2,6],angle:-Math.PI/2});
        s.player.ammo.energy=200;
        for(const e of s.enemies)e.active=true;
        let peak=0;
        for(let i=0;i<150;i++){
            const start=performance.now();
            game.step(1/60,{fire:true});
            r.events(game.consumeEvents());r.render(s);
            if(i>=30)samples.push(performance.now()-start);
            peak=Math.max(peak,s.projectiles.length);
        }
        samples.sort((a,b)=>a-b);
        return {median:samples[59],p95:samples[113],enemies:s.enemies.length,peak,shots:s.stats.shots};
    }""")
    assert sample["peak"] > 0 and sample["enemies"] >= 10
    print("E3M7 model + canvas, ms / 512x288, 120 frames after 30 warm-up", sample)


def combat_checks(page):
    """Use the shipped renderer and model at fixed times, independent of wall-clock FPS."""
    result = page.evaluate("""async capture=>{
        const r=new TedoomRenderer(document.createElement('canvas'),TEDOOM_ASSETS);
        await r.ready;
        r.resize(800,450);
        const check=(ok,why)=>{if(!ok)throw Error(why);};
        const sheets={};
        function record(name,caption,cols=3){
            if(!capture)return;
            const sheet=sheets[name]??={canvas:document.createElement('canvas'),n:0};
            const c=sheet.canvas,w=r.width,h=r.height+29;
            if(!sheet.n){c.width=w*cols;c.height=h*(6/cols);}
            const g=c.getContext('2d'),x=(sheet.n%cols)*w,y=Math.floor(sheet.n/cols)*h;
            g.fillStyle='#151718';g.fillRect(x,y,w,h);
            g.drawImage(r.canvas,x,y);
            g.fillStyle='#ffdc94';g.font='bold 15px monospace';
            g.fillText(caption,x+10,y+h-9);
            sheet.n++;
        }
        function scene(slot){
            const game=new TedoomModel({level:'E1M1',seed:101}),s=game.state,p=s.player;
            const door=s.doors.find(d=>d.id==='carrot_entry');
            Object.assign(p,{x:24,y:34.5,angle:Math.PI,z:0,weapon:slot,owned:[1,2,3,4,5,6,7,8,9]});
            Object.assign(p.ammo,TedoomModel.AMMO_CAPS);
            const barrel=s.barrels[0],enemy=s.enemies[0],pickup=s.pickups[0];
            for(const obj of [barrel,enemy,pickup])Object.assign(obj,{x:20.5,y:34.5,z:0});
            const wave=s.enemies.filter(e=>['martin','diana'].includes(e.type));
            s.enemies=[];s.barrels=[];s.pickups=[];s.decor=[];
            return {game,s,p,door,barrel,enemy,pickup,wave};
        }

        // Same camera, time, lighting and weapon. Only the tested sprite changes.
        function aperture(){
            const {game,s,p,door,barrel,enemy,pickup}=scene(2);
            const pixels=()=>new Uint32Array(r.g.getImageData(0,0,r.width,r.height).data.buffer);
            const projectile={type:'plasma',x:20.5,y:34.5,z:.78};
            const near=34*s.map.width+22;
            door.open=0;
            r.render(s);const dark=pixels();
            s.projectiles=[projectile];r.render(s);
            check(!r.litCells[near]&&pixels().every((v,i)=>v===dark[i]),'closed door blocks plasma and its light');
            door.open=1;r.render(s);
            const glow=r.litCells[near];
            check(glow&&glow.color[2]>glow.color[0],'blue plasma light through open door');
            s.projectiles=[];
            function count(list,obj,save=false){
                // A moving plasma light can legitimately illuminate the floor nearer
                // than its source. Isolate sprite coverage from lighting here.
                r.render(s,{reducedMotion:true});
                const empty=pixels();
                if(save)record('Toxinwerk',Math.round(door.open*100)+' %   ohne Fass',2);
                s[list]=[obj];r.render(s,{reducedMotion:true});s[list]=[];
                const image=pixels();
                let changed=0;
                for(let i=0;i<image.length;i++)if(image[i]!==empty[i]){
                    check(r.depthPixels[i]>=3.5-.0001,'Sprite over solid surface: '+list+' @ '+i);
                    changed++;
                }
                if(save)record('Toxinwerk',Math.round(door.open*100)+' %   mit Fass   '+changed+' Pixel',2);
                return changed;
            }
            const rows=[];
            for(const open of [0,.25,.4,.6,.84,.85,1]){
                door.open=open;
                const counts=[count('barrels',barrel,[.25,.4,.84].includes(open)),count('enemies',enemy),
                              count('pickups',pickup),count('projectiles',projectile)];
                s.barrels=[barrel];
                s.projectiles=[{...projectile,x:p.x,vx:-15,vy:0,vz:0,owner:'player',radius:.1,life:2.2,damage:18}];
                for(let i=0;i<20;i++)game._updateProjectiles(1/60);
                rows.push({open,counts,hit:barrel.hp<24,solid:game.isSolid(door.x,door.y)});
                s.barrels=[];barrel.hp=24;
            }
            door.sunken=true;door.open=.7;
            const upper=count('enemies',enemy);
            s.doors.push({...door,id:'second',x:22,sunken:false,open:.46});
            const between=count('enemies',enemy);
            door.open=1;
            const lower=count('enemies',enemy);
            check(between>0&&between<upper&&between<lower,'occlusion by successive doors');
            s.doors.pop();
            // Insert a narrow foreground strip in the middle of a single
            // sprite. Both disjoint visible pieces must match the reference.
            r.render(s);
            const background=r.g.getImageData(0,0,r.width,r.height),empty=new Uint32Array(background.data.buffer);
            const obj={kind:'enemy',obj:enemy,x:enemy.x,y:enemy.y,depth:3.5,horizontal:0};
            r.drawObject(obj,s);
            const full=pixels(),start=(Math.floor(r.half)-5)*r.width,end=start+10*r.width;
            r.g.putImageData(background,0,0);r.depthPixels.fill(1,start,end);
            r.drawObject(obj,s);
            const clipped=pixels(),regions=[0,0,0];
            for(let i=0;i<full.length;i++)if(full[i]!==empty[i]){
                const region=i<start?0:i<end?1:2;
                regions[region]++;
                check(clipped[i]===(region===1?empty[i]:full[i]),'split sprite row '+Math.floor(i/r.width));
            }
            check(regions.every(n=>n>0),'empty split fixture');
            return {rows,upper,raster:[r.width,r.height]};
        }
        const cast=new Map();
        for(const level of TedoomModel.LEVELS){
            const world=new TedoomModel({level:level.id,seed:101}).state;
            for(const e of world.enemies)cast.set(e.type==='boss'?e.bossForm:e.type,e);
        }
        check(cast.size===24,'invasion roster');
        for(const [name,e] of cast){
            const front=r.enemySprite(e,0,true);
            const rect=r.portraitRects.get(front);
            check(rect&&rect.face!=='ted'&&rect.height>0,'finisher anchor '+name);
            const actor={...e,state:'move',anim:1,walkAngle:0};
            const poses=new Set();
            for(let i=0;i<8;i++){
                const a=i*Math.PI/4;
                poses.add(r.enemySprite(actor,.1,false,{x:e.x+Math.cos(a),y:e.y+Math.sin(a)}));
            }
            check(poses.size===8,'view angles '+name);
            for(const phase of [{state:'windup',attackProgress:.75},{state:'attack'},{hit:.1},{hp:0,deadTime:.42}]){
                check(r.enemySprite({...e,...phase},.1,false)!==front,'combat pose '+name);
            }
        }
        const lara=cast.get('reactor');
        check(lara.crowned&&r.enemySprite(lara,0,true).toDataURL()!==
              r.enemySprite({...lara,crowned:false},0,true).toDataURL(),'distinct final boss');
        // Trigger each move through the model. Render the approach, extraction,
        // break and recovery with the real player weapon, including non-shotguns.
        const moves=new Set();
        for(const [name,source] of cast){
            const level=({reactor:'E4M8',heart:'E2M8',cannon:'E3M8'})[name]||'E1M1';
            const game=new TedoomModel({level,seed:101}),s=game.state,p=s.player;
            const slot=[3,9,2][moves.size%3],boss=source.type==='boss';
            Object.assign(p,{hp:63,weapon:slot,owned:[1,2,3,9]});
            const target={...source,hp:1,x:p.x+Math.cos(p.angle),y:p.y+Math.sin(p.angle),z:p.z,
                state:boss?'exhausted':'stagger',finisherReady:boss,staggerTime:2,frozen:false};
            s.enemies=[target];
            r.render(s);
            game.step(.01,{finish:true});
            const f=s.finisher;
            check(f&&f.enemyId===target.id&&f.boss===boss,'finisher target '+name);
            check(f.impactTime===(boss?1.18:.44)&&f.duration===(boss?2.2:.86),'timing '+name);
            const frames=new Set();
            let impacts=0;
            for(const time of [0,f.impactTime*.72,f.impactTime-.01,f.impactTime+.13,f.duration-.04]){
                while(f.elapsed<time-1e-6)game.step(Math.min(time-f.elapsed,.05));
                const hit=time>=f.impactTime;
                const events=game.consumeEvents();
                impacts+=events.filter(e=>e.type==='finisherImpact').length;
                r.events(events);
                r.render(s,{reducedMotion:time>f.duration-.05});
                const pose=r.lastFinisherPose;
                check(pose?.type===target.type&&pose.faceRect.width>0&&!r.lastWeaponPose,'close-up '+name);
                check(pose.impact===hit&&p.hp===(hit?88:63)&&s.stats.finishers===+hit&&impacts===+hit,'impact '+name);
                if(name==='reactor'&&time>2)check(pose.caption==='KRONE GEBROCHEN!','crowned finisher');
                if(time===0)moves.add(pose.move);
                frames.add(pose.frame);
                if((name==='martin'||name==='cannon')&&time>0&&time<f.duration-.05)
                    record('Finisher',pose.move+'   +'+time.toFixed(2)+' s');
            }
            check(frames.size===4,'finisher phases '+name);
            game.step(.05);r.render(s);
            check(!s.finisher&&!r.lastFinisherPose&&r.lastWeaponPose?.slot===slot,'weapon return '+name);
            check(!game.consumeEvents().some(e=>e.type==='finisherImpact'),'no repeat impact '+name);
        }
        check(moves.size===24,'one finisher per enemy and boss form');
        const visibility=aperture();

        // Live hitscan into a known hangar wall. Compare the world buffer with
        // and without the same impacts, independently of HUD, sparks and gun.
        {
            const g=new TedoomModel({level:'E1M1'}),s=g.state,p=s.player;
            Object.assign(p,{angle:Math.PI/2,weapon:9,owned:[1,2,9]});p.ammo.food=4;
            r.render(s);g._fire();r.events(g.consumeEvents());r.render(s);
            check(r.marks.holes.length===20&&r.marks.floor.length===2,'double shotgun wall and shells');
            s.time=1.9;r.render(s);
            const marked=r.floorImage.data.slice();
            r.marks.cells.clear();r.render(s);
            check(marked.some((v,i)=>v!==r.floorImage.data[i]),'visible wall impacts');
            r.render(new TedoomModel({level:'E4M6'}).state);
            check(!r.marks.floor.length&&!r.marks.holes.length,'map reset');
        }

        // Actual door interaction, then an attack down the narrow west passage.
        // Reposition existing actors, keep normal damage, movement and AI.
        function fight(atDoor){
            const {game,s,p,door,wave}=scene(6);
            Object.assign(p,atDoor?{x:23}:{x:21.5,y:26.5,angle:-Math.PI/2});
            s.enemies=wave.slice(0,atDoor?2:6);
            s.enemies.forEach((e,i)=>Object.assign(e,atDoor?{x:19.5-1.5*i,y:34.5}:{x:21.5,y:24.5-1.7*i},
                                                  {active:!atDoor,attackCooldown:.1}));
            r.render(s);
            let firstHit=null,incoming=0;
            for(let i=0;i<480;i++){
                const target=s.enemies.find(e=>e.hp>0);
                if(!target)break;
                const turn=TedoomModel.angleDiff(Math.atan2(target.y-p.y,target.x-p.x)-p.angle);
                game.step(1/60,{use:i===0&&atDoor,fire:!atDoor||i>=15,turn,strafe:atDoor&&i>35&&i<46?1:0});
                const events=game.consumeEvents();
                if(firstHit===null&&events.some(e=>e.type==='plasmaHit'&&e.hit))firstHit=door.open;
                incoming=Math.max(incoming,s.projectiles.filter(b=>b.owner==='enemy').length);
                if(i<=(atDoor?45:165)){r.events(events);r.render(s);}
                if(atDoor?[8,15,19,23,27,45].includes(i):[0,35,50,80,110,165].includes(i)){
                    const label=atDoor?'Tor '+Math.round(door.open*100)+' %':'Gang';
                    record(atDoor?'Tuerkampf':'Gangwelle',label+'   '+s.time.toFixed(2)+' s   '+s.stats.shots+' Schuss');
                }
            }
            check(p.hp>0&&s.stats.kills===s.enemies.length,'unfinished fight');
            if(atDoor)check(firstHit>0&&firstHit<.85&&Math.abs(p.y-34.5)>.1,'hit through opening + strafe');
            else check(incoming>0,'no return fire');
            return {kills:s.stats.kills,hp:p.hp,shots:s.stats.shots,hits:s.stats.hits,firstHit,incoming};
        }
        const fights=[fight(true),fight(false)];
        const rates=[20,30,45,60,90,120,144];
        const cadence=rates.map(hz=>[1,2,3,4,5,6,7,8,9].map(slot=>{
            const {game,s,p}=scene(slot);
            p.god=20;
            let launches=0;
            for(let i=0;i<6*hz;i++){
                game.step(1/hz,{fire:true});
                const fired=game.consumeEvents().filter(e=>e.type==='shot'||e.type==='melee');
                if(fired.length)check(fired.length===1&&p.lastShotTime===s.time&&p.fireAnim>0,'shot clock');
                launches+=fired.length;
            }
            check(s.stats.shots===launches,'launch count');
            return launches;
        }));

        // Feed real shot events to the renderer at selected frame boundaries.
        // Audio is checked against the Web Audio sources, independent of speaker output.
        const audio=new TedoomAudio();
        audio.setVolumes(0,.6);
        check(await audio.unlock(),'Web Audio');
        audio.setMode('play');
        const voices=()=>[...audio.voices.values()].filter(v=>v.tag==='weaponAction');
        const playing=name=>[...audio.voices.keys()].filter(v=>v.buffer===audio.buffers.get('fx:'+name)).length;
        const cueTimes=[];
        const play=audio._play.bind(audio);
        audio._play=(buffer,opts)=>{
            if(opts?.tag==='weaponAction')cueTimes.push(opts.at);
            return play(buffer,opts);
        };
        function action(slot,reducedMotion=false){
            const {game,s,p,door,enemy}=scene(slot);
            door.open=1;
            r.render(s,{reducedMotion});
            function tick(dt,fire=false){
                game.step(dt,{fire});
                const events=game.consumeEvents();
                audio.events(events,p,s);r.events(events);r.render(s,{reducedMotion});
                return r.lastWeaponPose;
            }
            return {s,p,enemy,tick};
        }
        for(const name of ['pump','double']){
            const sprite=r.images[name],grip=r.paws[name];
            check(sprite.naturalWidth===256&&sprite.naturalHeight===256,'shotgun sprite '+name);
            check(grip.rest.width===256&&grip.rest.height===256,'assembled grip '+name);
        }
        check(r.images.paws.naturalWidth===896&&r.images.paws.naturalHeight===896,'shared paw pair');
        check(r.images.pouch.naturalWidth===138&&r.images.morsel.naturalWidth===17,'food sprites');
        const ssg=action(9);
        const poses=[];
        for(const [i,frame] of [[0,'fire'],[5,'break'],[11,'eject'],[17,'load'],[20,'load'],[24,'close']]){
            while(ssg.s.time<(i+.5)*.05)ssg.tick(.05,ssg.s.time===0);
            const pose=r.lastWeaponPose;
            check(pose.raster&&pose.muzzle.length===2&&pose.muzzle.flat().every(Number.isFinite),'projected twin barrels');
            if(i===0)check(pose.muzzle[0][0]<pose.muzzle[1][0],'distinct muzzle positions');
            if(i===11)check(pose.open>.99&&pose.seated===0,'open empty breech');
            check(pose.frame===frame,'shotgun phase '+pose.frame+' at '+i);
            const label={fire:'Schuss',break:'Aufklappen',eject:'Auswurf',load:'Laden',close:'Schliessen'};
            record('Doppelflinte',label[frame]+'   +'+(i*.05).toFixed(2)+' s');
            poses.push(pose.seated);
        }
        check(poses[3]===1&&poses[4]===2,'shell seating');
        while(ssg.s.time<1.6)ssg.tick(.05);
        check(r.lastWeaponPose.frame==='idle'&&r.lastWeaponPose.open===0&&r.lastWeaponPose.seated===2,'closed breech');
        const cueOffsets=cueTimes.map(t=>Math.round((t-cueTimes[0])*1000));
        check(cueOffsets.join()==='0,180,260,580,720,940','shell sound spacing '+cueOffsets);
        check(voices().length>0,'reload not scheduled');
        audio.events([{type:'weaponSwitch',weapon:2}],ssg.p,ssg.s);
        check(!voices().length,'reload after switch');
        const pump=action(3);
        record('Futterflinte','Bereit');
        pump.tick(.05,true);
        record('Futterflinte','Schuss');
        for(let i=1;i<=7;i++){
            pump.tick(.05);
            if(i===3)record('Futterflinte','Nachglühen');
            if(i===7)record('Futterflinte','Hülsenauswurf');
        }
        check(r.lastWeaponPose.pump>0&&voices().length>0,'pump');
        audio.pause(true);
        check(!audio.voices.size,'reload after pause');
        audio.pause(false);
        for(let i=0;i<6;i++){
            pump.tick(.05);
            if(i===1)record('Futterflinte','Pumpgriff hinten');
        }
        check(r.lastWeaponPose.pump===0,'fore-end must return after cycling');
        record('Futterflinte','Pumpgriff vorn');
        action(4).tick(.016,true);
        check(playing('launcher')===1,'duplicate rocket sound');
        const plasma=action(6,true);
        plasma.s.enemies=[Object.assign(plasma.enemy,{frozen:true})];
        const launch=plasma.tick(.016,true);
        check(launch.pulse>0&&plasma.s.projectiles.length===1&&playing('plasma')===1,'plasma launch');
        for(let i=0;i<3;i++)plasma.tick(.05);
        check(!r.effects.some(e=>e.type==='plasmaHit')&&!playing('plasmahit'),'premature impact');
        plasma.tick(.05);
        check(plasma.s.stats.hits===1&&r.effects.some(e=>e.type==='plasmaHit'&&e.start===plasma.s.time)
              &&playing('plasmahit')===1&&!r.worldFlash,'impact light and sound');
        const bfg=action(7,true);
        bfg.tick(.05,true);
        for(let i=0;i<6;i++)bfg.tick(.05);
        check(r.lastWeaponPose.charging&&Math.abs(r.lastWeaponPose.chargeProgress-.5)<.01,'BFG charge');
        for(let i=0;i<6;i++)bfg.tick(.05);
        check(!r.lastWeaponPose.charging&&bfg.s.stats.shots===1&&bfg.s.projectiles.length===1,'BFG release');
        const saw=action(8);
        record('Nahkampf','Säge · bereit');
        const air=saw.tick(.05,true);
        record('Nahkampf','Säge · Leerlauf');
        check(air.sawing&&!air.sawContact,'chain in air');
        saw.s.enemies=[Object.assign(saw.enemy,{x:saw.p.x-1})];
        for(let i=0;i<3;i++)saw.tick(.05,true);
        check(r.lastWeaponPose.sawContact&&playing('sawcontact')===1,'saw contact');
        record('Nahkampf','Säge · Kontakt');
        check(!saw.tick(.05).sawing,'saw release');
        const gatling=action(5);
        const phases=[.05,.049,.05,.012,.047,.05].map(dt=>gatling.tick(dt,true).rotor);
        check(new Set(phases).size===phases.length,'repeating rotor');
        const spin=r.lastWeaponPose.spin;
        check(gatling.tick(.05).spin>0&&r.lastWeaponPose.spin<spin,'spin down');
        for(let i=0;i<15;i++)gatling.tick(.05);
        check(r.lastWeaponPose.ready&&!r.lastWeaponPose.spin,'Gatling rest');
        const paw=action(1,true);
        check(paw.tick(.02,true).frame===1,'paw windup');
        record('Nahkampf','Pfote · Ausholen');
        check(paw.tick(.05).frame===2,'paw strike');
        record('Nahkampf','Pfote · Schlag');
        paw.tick(.05);check(paw.tick(.05).frame===3,'paw recovery');
        record('Nahkampf','Pfote · Rückzug');
        const hud=new TedoomHUD(document.createElement('canvas'));
        for(const slot of [1,2,3,4,5,6,7,8,9]){
            const {s,p}=scene(slot),box=TedoomHUD.HOTSPOTS[slot]||TedoomHUD.HOTSPOTS.aux;
            const mark=()=>{
                hud.render(s,null,{reducedMotion:true});
                const pixel=hud.g.getImageData(box.x+1,slot===1?box.y-1:box.y+box.height-2,1,1).data;
                return pixel.slice(0,3).join();
            };
            const ready=mark();p.weaponCooldown=TedoomModel.WEAPONS[slot].interval/2;
            check(mark()!==ready,'cooldown mark '+slot);
            p.weaponCooldown=0;
            if(slot!==1){
                p.ammo[TedoomModel.WEAPONS[slot].pool]=0;
                check(mark()!==ready,'empty mark '+slot);
            }
        }
        for(const kind of ['wind','drip','boil','press','cavern','grid']){
            audio.events([{type:'roomTone',kind}],paw.p,paw.s);
            const buffer=audio.buffers.get('fx:room-'+kind);
            check(buffer&&buffer.duration>2&&buffer.getChannelData(0).some(x=>Math.abs(x)>.02),'room '+kind);
        }
        audio.dispose();
        const images=Object.fromEntries(Object.entries(sheets).map(([k,v])=>[k,v.canvas.toDataURL().split(',')[1]]));
        return {visibility,fights,cadence,images};
    }""", bool(SHOTS))
    for name, payload in result.pop("images").items():
        target = Path(SHOTS) / "Bildfolgen"
        target.mkdir(exist_ok=True, parents=True)
        (target / (name + ".png")).write_bytes(base64.b64decode(payload))
    v = result["visibility"]
    rows = v["rows"]
    print("E1M1 barrel, enemy, item and plasma pixels", [row["counts"] for row in rows])
    assert v["raster"] == [400, 225]
    assert not any(rows[0]["counts"])
    assert all(0 < n < full for n, full in zip(rows[1]["counts"][:2], rows[-1]["counts"]))
    assert 0 < v["upper"] < rows[-1]["counts"][1]
    assert all(rows[2]["counts"])
    assert rows[4]["counts"] == rows[5]["counts"] == rows[6]["counts"]
    assert [row["hit"] for row in rows] == [False, False, True, True, True, True, True]
    assert [row["solid"] for row in rows] == [True, True, True, True, True, False, False]
    assert result["cadence"] == [[13, 20, 7, 6, 60, 38, 3, 50, 4]] * 7, result["cadence"]
    print("24 finishers, 7 fire rates, weapon poses and audio OK. Door fight / corridor", result["fights"])


def run(pw, url):
    executable = os.getenv("TEDOOM_EXECUTABLE")
    options = {"executable_path": executable} if executable else {"channel": os.getenv("TEDOOM_BROWSER", "chrome")}
    browser = pw.chromium.launch(headless=True, **options)
    errors = []
    print("Browser", browser.version)

    def visit(w, h, touch=False, target=url):
        p = browser.new_page(viewport={"width": w, "height": h}, has_touch=touch, is_mobile=touch)
        p.on("pageerror", lambda exc: errors.append(str(exc)))
        p.on("response", lambda r: errors.append(str(r.status) + " " + r.url) if r.status >= 400 else None)
        p.set_default_timeout(15000)
        p.goto(target)
        p.wait_for_function("window.TEDOOM_API?.screen==='start'")
        return p

    def capture(p, name):
        if SHOTS:
            Path(SHOTS).mkdir(exist_ok=True, parents=True)
            p.screenshot(path=Path(SHOTS) / (name + ".png"))

    def boss_cue(p, index, expected):
        p.evaluate('''async i=>{
            await TEDOOM_API.begin(false,i);
            const s=TEDOOM_API.state,b=s.enemies.find(e=>e.type==='boss');
            Object.assign(s.player,{x:b.x+4,y:b.y,angle:Math.PI});
            for(const e of s.enemies)if(e!==b)e.frozen=true;
            b.attackCooldown=0;
            if(i===25)b.attackCount=2;
        }''',index)
        p.wait_for_function("hint=>document.querySelector('#bossCue').textContent.includes(hint)", arg=expected)
        assert p.is_visible("#bossCue")
        assert p.locator("#bossCue").evaluate('''el=>{
            const r=el.getBoundingClientRect();
            return r.left>=0 && r.right<=innerWidth && r.bottom<innerHeight/2 && el.scrollWidth<=el.clientWidth;
        }''')
        capture(p,"boss"+str(index)+"-"+str(p.viewport_size['width']))

    # Follow the catalogue's actual relative link and the game's return link.
    p=browser.new_page(viewport={"width":1366,"height":768})
    p.set_default_timeout(15000)
    catalogue=url.replace("tedoom.html","index.html")
    # Only the catalogue link is under test. Skip unrelated cover downloads.
    p.route("**/assets/thumbnails/**", lambda route: route.abort())
    p.goto(catalogue+"#spiele",wait_until="domcontentloaded")
    link=p.locator('[data-game="tedoom"] a.project')
    assert link.get_attribute("href")=="tedoom.html"
    link.click()
    p.wait_for_function("window.TEDOOM_API?.screen==='start'")
    p.click("#website")
    p.wait_for_url(catalogue,wait_until="domcontentloaded")
    p.close()
    print("Catalogue link and return OK")
    p = visit(1366, 768)
    assert p.inner_text("#levelChoice").startswith("E1M1")
    assert not p.is_visible("#continueBtn")
    # Exercise the hysteresis with controlled frame times, even on fast machines.
    widths=p.evaluate("""()=>{
        const r=Object.create(TedoomRenderer.prototype),map={},out=[];
        r.canvas=document.createElement('canvas');r.g=r.canvas.getContext('2d');
        r.resize(1024,665);
        for(const [n,dt,busy,m] of [[80,.016,true,map],[50,.05,true,map],[40,.05,false,map],
                                  [26,.05,false,map],[24,.05,true,map],[1,.02,false,{}]]){
            const s={map:m,enemies:[],projectiles:busy?Array(8):[]};
            for(let i=0;i<n;i++)r.monitorCombat(s,dt);
            out.push(r.width);
        }
        return out;
    }""")
    assert widths==[512,320,320,512,320,512],widths
    profiles=p.evaluate("""()=>{
        const r=Object.create(TedoomRenderer.prototype),s={map:{},enemies:[],projectiles:Array(6)},out=[];
        r.canvas=document.createElement('canvas');r.g=r.canvas.getContext('2d');
        r.resize(844,390);
        for(const profile of ['auto','ultra','auto']){
            r.setQuality(profile);out.push(r.width);
            for(let i=0;i<40;i++)r.monitorCombat(s,.05);
            out.push(r.width,r.height,r.g.imageSmoothingEnabled);
        }
        r.setQuality('ultra');r.resize(390,844);
        out.push(Math.abs(r.height-r.width*844/390)<1);
        return out;
    }""")
    assert profiles==[400,320,148,False,512,512,237,False,400,320,148,False,True],profiles
    combat_checks(p)
    combat_cost(p)
    capture(p, "menu")
    p.click("#statsBtn")
    assert "E1M9" not in p.inner_text("#entries")
    p.click("#closeFiles")
    p.click("#helpBtn")
    p.click("summary")
    assert "Super-Futterflinte" in p.inner_text("#helpScreen")
    p.click("#closeHelpBtn")
    p.click("#optionsBtn")
    p.check("#unlimited")
    assert p.locator("#quality").input_value()=="auto"
    p.select_option("#quality","ultra")
    p.check("#pistol")
    p.select_option("#controlPreset", "classic")
    p.locator("#musicVolume").fill("0")
    p.locator("#sfxVolume").fill("62")
    p.click("#closeFiles")
    p.click('[data-episode="2"]')
    assert "E3M1" in p.inner_text("#levelChoice")
    p.click('[data-episode="0"]')
    for _ in range(5):
        p.click("#difficultyCycleBtn")
    p.click("#startBtn")
    p.wait_for_function("TEDOOM_API.active")
    assert p.evaluate("TEDOOM_API.state.player.unlimited && TEDOOM_API.state.campaign.pistol")
    y = p.evaluate("TEDOOM_API.state.player.y")
    p.keyboard.down("w")
    p.mouse.down()
    p.wait_for_function("y=>TEDOOM_API.state.player.y<y-.65", arg=y)
    p.wait_for_function("TEDOOM_API.state.stats.shots>=2")
    p.evaluate("dispatchEvent(new Event('blur'))")
    p.wait_for_function("TEDOOM_API.screen==='pause'")
    stopped=p.evaluate("TEDOOM_API.state.stats.shots")
    p.mouse.up()
    p.keyboard.up("w")
    p.click("#resumeBtn")
    p.wait_for_timeout(440)
    after=p.evaluate("TEDOOM_API.state.player.y")
    p.wait_for_timeout(150)
    assert p.evaluate("TEDOOM_API.state.player.y")==after
    assert p.evaluate("TEDOOM_API.state.stats.shots")==stopped
    p.keyboard.press("Tab")
    p.wait_for_function("TEDOOM_API.screen==='map'")
    capture(p, "map")
    p.keyboard.press("Tab")
    p.keyboard.press("F6")
    p.wait_for_function("!!localStorage['tedoom.slot.v5.quick']")
    p.evaluate("TEDOOM_API.pause()")
    t = p.evaluate("TEDOOM_API.state.time")
    p.wait_for_timeout(160)
    assert p.evaluate("TEDOOM_API.state.time") == t
    p.click("#fullscreenBtn")
    p.wait_for_function("!!document.fullscreenElement")
    p.click("#fullscreenBtn")
    p.wait_for_function("!document.fullscreenElement")
    p.click("#saveBtn")
    for n in range(3):
        p.click("#entry" + str(n))
        assert p.evaluate("n=>!!localStorage['tedoom.slot.v5.'+n]", n+1)
    capture(p, "slots")
    p.click("#closeFiles")
    p.click("#resumeBtn")
    p.keyboard.press("F9")
    p.wait_for_function("TEDOOM_API.active")
    assert p.evaluate("TEDOOM_API.state.player.y") < y
    p.reload()
    p.wait_for_function("window.TEDOOM_API?.screen==='start'")
    assert p.evaluate("TEDOOM_API.settings.music===0 && TEDOOM_API.settings.sfx===.62")
    assert p.evaluate("TEDOOM_API.settings.quality==='ultra'")
    p.click("#loadBtn")
    p.click("#entry2")
    assert p.evaluate("TEDOOM_API.state.player.y") < y
    p.evaluate("TEDOOM_API.pause()")
    p.click("#menuBtn")
    p.click("#continueBtn")
    assert p.evaluate("TEDOOM_API.state.levelId") == "E1M1"
    p.evaluate("TEDOOM_API.pause()")
    p.click("#menuBtn")
    p.click("#optionsBtn")
    p.locator("#musicVolume").fill("38")
    p.click("#closeFiles")
    # Each scene uses the normal application entry point. No hero invulnerability needed for spawn frames.
    for i in range(36):
        p.evaluate("i=>TEDOOM_API.begin(false,i)", i)
        p.wait_for_function("i=>TEDOOM_API.state.levelIndex===i && TEDOOM_API.state.time>.065", arg=i)
        if i in [0, 4, 6, 11, 19, 22, 24, 25, 27, 28, 31, 34, 35]:
            capture(p, f"spawn{i}")
    assert not errors, errors
    for i, hint in [(0,"FEUERFÄCHER"),(9,"SALVE"),(20,"ZWEI FÄCHER"),
                    (7,"JETZT · PISTOLE"),(16,"AKKU"),(25,"HINTERS SIEGEL"),(34,"JETZT · PISTOLE")]:
        boss_cue(p,i,hint)
    assert p.inner_text("#bossName")=="ASCHE-LARA"
    print("3 early lessons and 4 finale cues in the live HUD OK")
    p.evaluate("TEDOOM_API.begin(false,10)")
    assert not p.is_visible("#bossCue")
    # Pistol Start owns neither shotgun. Collect both before trying the toggle.
    p.evaluate("""() => {
      const s=TEDOOM_API.state,p=s.player,w=s.pickups.find(a=>a.type==='shotgun');
      p.x=w.x;p.y=w.y;
    }""")
    p.wait_for_function("TEDOOM_API.state.player.weapon===3")
    # Move onto the real weapon pickup, then let the model consume it.
    p.evaluate("""() => {
      const s=TEDOOM_API.state,p=s.player,w=s.pickups.find(a=>a.type==='super');
      p.x=w.x;p.y=w.y;p.god=30;p.angle=-Math.PI/2;
    }""")
    p.wait_for_function("TEDOOM_API.state.player.weapon===9 && TEDOOM_API.state.player.weaponCooldown===0")
    assert p.is_enabled("#weapon9")
    shells = p.evaluate("TEDOOM_API.state.player.ammo.food")
    p.keyboard.down("Control")
    p.wait_for_function("TEDOOM_API.state.player.fireAnim>1.24")
    p.keyboard.up("Control")
    assert p.evaluate("TEDOOM_API.state.player.ammo.food") == shells-2
    for stage, limit in [("break",1.17),("eject",.98),("reload",.66),("close",.29),("ready",.01)]:
        p.wait_for_function("limit=>TEDOOM_API.state.player.fireAnim<limit", arg=limit)
        capture(p, stage)
    p.keyboard.press("2")
    p.wait_for_function("TEDOOM_API.state.player.weapon===2")
    p.keyboard.press("9")
    p.wait_for_function("TEDOOM_API.state.player.weapon===9")
    p.keyboard.press("3")
    p.wait_for_function("TEDOOM_API.state.player.weapon===3")
    p.keyboard.press("3")
    p.wait_for_function("TEDOOM_API.state.player.weapon===9")
    # Stress sample in the last courtyard, with all existing actors active.
    # Relocate the player, grant temporary protection and a plasma weapon.
    p.evaluate("TEDOOM_API.begin(false,24)")
    p.evaluate("""()=>{
        const s=TEDOOM_API.state,p=s.player,key=s.pickups.find(a=>a.type==='key');
        Object.assign(p,{x:key.x,y:key.y,god:30,weapon:6,owned:[1,2,6],angle:-Math.PI/2});
        p.ammo.energy=200;
        for(const a of s.enemies)a.active=true;
    }""")
    p.keyboard.down("Control")
    p.wait_for_function("TEDOOM_API.state.stats.shots>=2")
    sample=p.evaluate("""async()=>{
        let ticks=[],peak=0;
        for(let i=0;i<120;i++){
            ticks.push(await new Promise(requestAnimationFrame));
            peak=Math.max(peak,TEDOOM_API.state.projectiles.length);
        }
        return [119000/(ticks.at(-1)-ticks[0]),peak,TEDOOM_API.state.enemies.length,document.getElementById("game").width]
    }""")
    p.keyboard.up("Control")
    assert sample[1]>0
    print("E3M7 120 frames, fps / peak projectiles / enemies / raster",sample)
    capture(p,"courtyard")
    # Test the intermission UI separately from the route solver.
    p.evaluate("TEDOOM_API.begin(false,2)")
    p.wait_for_function("document.getElementById('game').width===512")
    p.evaluate("""()=>{const s=TEDOOM_API.state;s.next='E1M9';s.phase='won'}""")
    p.wait_for_function("TEDOOM_API.screen==='win'")
    p.wait_for_timeout(1150)
    assert "E1M9" in p.inner_text("#winSubtitle")
    assert p.locator("#routeNodes button").count()==9
    p.locator("#routeNodes button").last.click()
    assert "E1M9" in p.inner_text("#routeInfo") and p.evaluate("TEDOOM_API.state.levelId==='E1M3'")
    capture(p, "result")
    p.click("#nextLevelBtn")
    p.wait_for_function("TEDOOM_API.state.levelId==='E1M9'")
    p.evaluate("TEDOOM_API.state.phase='dead'")
    p.wait_for_function("TEDOOM_API.screen==='dead'")
    p.click("#checkpointBtn")
    p.wait_for_function("TEDOOM_API.active && TEDOOM_API.state.levelId==='E1M9'")
    p.reload()
    p.wait_for_function("window.TEDOOM_API?.screen==='start'")
    p.click("#statsBtn")
    assert "E1M9" in p.inner_text("#entries")
    p.click("#closeFiles")
    p.click("#continueBtn")
    assert p.evaluate("TEDOOM_API.state.levelId") == "E1M9"
    p.close()
    print("36 starts, movement, automap, pause, audio settings, slots, SSG, result, checkpoint OK")
    p = visit(1280,800)
    p.click('[data-episode="3"]')
    assert "E4M1" in p.inner_text("#levelChoice")
    capture(p, "episode4")
    p.click("#startBtn")
    p.wait_for_function("TEDOOM_API.active && TEDOOM_API.state.levelId==='E4M1'")
    p.keyboard.press("F6")
    p.evaluate("TEDOOM_API.pause()")
    p.click("#menuBtn")
    storage="""()=>['checkpoint.v5','slot.v5.quick','progress.v5'].map(k=>localStorage.getItem('tedoom.'+k))"""
    saved=p.evaluate(storage)
    assert all(saved)
    for mode, outcome in [("survival","dead"),("rush","win")]:
        p.click("#"+mode+"Btn")
        p.wait_for_function("TEDOOM_API.active")
        assert p.evaluate("TEDOOM_API.state.arena.mode")==mode
        p.keyboard.press("F6")
        p.keyboard.press("F9")
        p.evaluate("TEDOOM_API.pause()")
        assert not p.is_visible("#saveBtn") and not p.is_visible("#pauseLoad")
        p.click("#restartBtn")
        p.wait_for_function("TEDOOM_API.active")
        assert p.evaluate("TEDOOM_API.state.arena.mode")==mode
        capture(p,mode)
        # Isolate score screens. tests/tedoom.modes.cjs plays through the actual waves.
        p.evaluate("""end=>{const s=TEDOOM_API.state;s.arena.score=785;
                           s.phase=end==='win'?'won':'dead'}""",outcome)
        p.wait_for_function("end=>TEDOOM_API.screen===end",arg=outcome)
        assert "785" in p.inner_text("#"+outcome+"Screen")
        assert p.evaluate("m=>localStorage.getItem('tedoom.arena.'+m+'.normal')",mode)=="785"
        assert not p.is_visible("#checkpointBtn") and not p.is_visible("#nextLevelBtn")
        p.click("#"+outcome+"MenuBtn")
        assert p.evaluate(storage)==saved
    p.click("#continueBtn")
    assert p.evaluate("TEDOOM_API.state.levelId==='E4M1' && !TEDOOM_API.state.arena")
    p.close()
    print("Interactive route, fourth episode and arena restart, scores and save isolation OK")
    for i, expected in enumerate(["E1M1","E2M1","E3M3"]):
        p = visit(1024, 768)
        p.evaluate("""([i,cp])=>{
           localStorage['tedoom.settings.v1']=JSON.stringify({level:i});
           localStorage['tedoom.best.v4']=JSON.stringify({[i+':normal']:85});
           localStorage['tedoom.checkpoint.v4']=JSON.stringify({version:4,difficulty:'normal',snapshot:cp});
        }""", [i,legacy[i]])
        p.reload()
        p.wait_for_function("window.TEDOOM_API?.screen==='start'")
        assert p.inner_text("#levelChoice").startswith(expected)
        assert "1:25" in p.inner_text("#bestTime")
        p.click("#continueBtn")
        assert p.evaluate("TEDOOM_API.state.levelId") == expected
        assert p.evaluate("JSON.parse(localStorage['tedoom.checkpoint.v4']).snapshot.version") == 4
        assert p.evaluate("JSON.parse(localStorage['tedoom.checkpoint.v5']).snapshot.state.levelId") == expected
        p.close()
    print("3 browser migrations, v4 records retained OK")
    p=visit(768,1024)
    p.click("#startBtn")
    p.wait_for_function("TEDOOM_API.active")
    p.keyboard.down("w")
    p.keyboard.down("d")
    p.mouse.down()
    p.wait_for_function("""()=>{const s=TEDOOM_API.state;
        return s.player.x>32 && s.player.y<53 && s.stats.shots>=2;
    }""")
    p.mouse.up()
    p.keyboard.up("w")
    p.keyboard.up("d")
    assert p.evaluate("statusCanvas.width===320 && statusCanvas.height===32")
    capture(p,"desktop-portrait")
    p.close()
    print("Desktop portrait, diagonal movement and fire OK")
    for w,h in [(390,844),(844,390)]:
        p = visit(w,h,True)
        capture(p, "mobile-menu"+str(w))
        p.tap("#optionsBtn")
        p.select_option("#quality","ultra")
        p.tap("#closeFiles")
        p.tap("#startBtn")
        p.wait_for_function("TEDOOM_API.active")
        assert p.is_visible("#fireBtn") and p.is_visible("#movePad")
        assert p.evaluate("statusCanvas.width===320 && statusCanvas.height===32")
        capture(p, "mobile"+str(w))
        pad=p.locator("#movePad").bounding_box()
        trigger=p.locator("#fireBtn").bounding_box()
        session=p.context.new_cdp_session(p)
        points=[{"x":pad["x"]+pad["width"]/2,"y":pad["y"]+14,"id":1},
                {"x":trigger["x"]+trigger["width"]/2,"y":trigger["y"]+trigger["height"]/2,"id":2}]
        session.send("Input.dispatchTouchEvent", {"type":"touchStart","touchPoints":points})
        p.wait_for_function("TEDOOM_API.state.player.y<53 && TEDOOM_API.state.stats.shots>0")
        session.send("Input.dispatchTouchEvent", {"type":"touchEnd","touchPoints":[]})
        assert p.evaluate("TEDOOM_API.state.player.firing===0")
        p.tap("#pauseBtn")
        p.tap("#resumeBtn")
        p.tap("#mapBtn")
        p.tap("#mapCloseBtn")
        assert p.evaluate("TEDOOM_API.active")
        boss_cue(p,0,"FEUERFÄCHER")
        p.set_viewport_size({"width":h,"height":w})
        p.wait_for_timeout(250)
        assert p.is_visible("#movePad") or p.is_visible("#resumeBtn")
        p.close()
    p=visit(1280,720)
    p.click("#startBtn")
    p.evaluate("""()=>{
        const cp=JSON.parse(localStorage['tedoom.checkpoint.v5']);
        cp.snapshot.state.next='E3M8';
        localStorage['tedoom.slot.v5.quick']=JSON.stringify(cp);
        Storage.prototype.setItem=function(){throw new DOMException('quota','QuotaExceededError')};
    }""")
    p.keyboard.press("F9")
    assert "NICHT LESBAR" in p.inner_text("#toast") and p.evaluate("TEDOOM_API.active")
    p.keyboard.press("F6")
    assert "FEHLGESCHLAGEN" in p.inner_text("#toast")
    assert p.evaluate("TEDOOM_API.state.levelId==='E1M1'")
    p.close()
    print("Damaged quicksave and storage write failure OK")
    if os.getenv("TEDOOM_HTTP_ONLY") != "1":
        p=visit(1280,720,target=(ROOT/"tedoom.html").as_uri())
        p.click("#startBtn")
        assert p.evaluate("TEDOOM_API.state.levelId==='E1M1'")
        p.close()
        print("Local file start OK")
    browser.close()
    assert not errors,errors
    print("Simultaneous touch, portrait and landscape, no page or HTTP errors OK")


if __name__ == "__main__":
    handler=functools.partial(Handler,directory=str(ROOT))
    with http.server.ThreadingHTTPServer(("127.0.0.1",0),handler) as server, sync_playwright() as pw:
        threading.Thread(target=server.serve_forever,daemon=True).start()
        try:
            run(pw, f"http://127.0.0.1:{server.server_port}/spiele/tedoom.html")
        finally:
            server.shutdown()
