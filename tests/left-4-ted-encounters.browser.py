"""Prüfszenen für Runde 4A mit den echten WebGL-Modellen, Kameras und Angriffen."""
import base64
import json
import os
from pathlib import Path
from playwright.sync_api import sync_playwright

ROOT=Path(__file__).resolve().parents[1]
OUT=Path(os.environ['L4_SHOTS']) if os.environ.get('L4_SHOTS') else None

PORTRAITS=r"""()=>{
 const T=THREE,bank=L4.art.resources(),scene=new T.Scene();
 const r=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});
 r.setSize(448,576);
 const camera=new T.PerspectiveCamera(55,448/576,.02,60);
 const key=new T.DirectionalLight(0xffffff,2.1);
 key.position.set(3,4,4);
 scene.add(key,new T.HemisphereLight(0xfff7eb,0xc8c8c8,1.85));
 const solid=new T.MeshBasicMaterial({color:0x151919});
 const kinds=['common','springer','faenger','blaeh','koloss','trauernde'];
 const actions=['melee','leap','pull','spray','rock','lunge'];
 let last;
 window.pose=(k,view,distance)=>{
   last?.dispose();
   const angle=[0,1.57,Math.PI,-.57,-1.35,2.6,.1,.7,-1.3,2.7][view];
   const wind=view>=6, black=view>=3&&view<6,move=actions[k],t=L4.attackTimes[move];
   const a={kind:kinds[k],id:10+k,variant:(view+3)%16,x:0,y:0,z:0,yaw:Math.PI-angle,
    hp:52,dead:false,victim:null,rage:wind?1:.1,wind:wind?.17*t:0,attackKind:wind?move:null,
    windDuration:t,windAt:1-.83*t,attack:0,speed:0,action:wind?'wind':'idle'};
   const actor=last=L4.art.actor(bank,a);
   scene.add(actor.mesh);
   actor.update(a,1,1/60,false);
   scene.overrideMaterial=black?solid:null;
   scene.background=new T.Color(black?0xedece3:0x7e9192);
   camera.position.set(0,1.62,distance);camera.lookAt(0,1.25,0);
   r.render(scene,camera);
   if(r.getContext().getError())throw Error('WebGL');
   return r.domElement.toDataURL('image/png').split(',')[1];
 };
 window.release=()=>{last.dispose();solid.dispose();bank.dispose();r.dispose();r.forceContextLoss()};
}"""

STAGE=r"""()=>{
 const v=L4.display({quality:'high',motion:true,effects:0});
 const canvas=document.getElementById('screen');
 canvas.hidden=false;
 const frames={},results={};
 const group=(lv,types,door=false)=>{
   const g=L4.game({level:lv,seed:1,humans:[0,1,2,3]}),s=g.state,p=s.heroes[0];
   const index=g.map.blocks.findIndex(o=>o.door&&!o.safe),wall=g.map.blocks[index];
   const x=door?wall.x:0,z=door?wall.z+2:0;
   for(const h of s.heroes)Object.assign(h,{x:x+(h.id?6+h.id:0),z:z+(h.id?4:0),y:0,yaw:0,pitch:-.08});
   s.enemies=types.map(([kind,dx,d],i)=>{
     const e=s.enemies[i];
     Object.assign(e,{kind,x:x+dx,y:0,z:z-d,hp:kind==='blaeh'?85:kind==='trauernde'?520:1600,yaw:Math.PI,
       variant:i%16,dead:false,wind:0,attack:0,victim:null});
     return e;
   });
   if(door){s.open[index]=true;g.nav.invalidate()}
   s.items=[];s.projectiles=[];
   v.load(g.map,s);
   // Der Türflügel fährt mit sechs Metern pro Sekunde aus dem Bild.
   if(door)v.draw(s,0,.56,null,true);
   function snap(key){
     v.draw(s,0,1/60,null,true);
     frames[key]=canvas.toDataURL('image/jpeg',.9).split(',')[1];
   }
   const tick=(input={})=>g.step(1/60,{0:input});
   return {g,s,p,e:s.enemies[0],snap,tick,index};
 };
 {
   const a=group(0,[['springer',-1.3,5],['faenger',1.4,6],['common',-2.45,5.7],['common',3,7],
    ['common',.15,7],['common',-.8,8],['common',-2.2,8.9],['common',3.6,8],['common',.8,9],['common',2.5,9],['common',-.2,-3]]);
   for(let n=0;n<10;n++){a.tick();v.draw(a.s,0,1/60,null,true)}
   a.snap('Sonnenhof');a.p.light=true;a.snap('Sonnenhof-Licht');
   a.tick({fire:true});a.snap('Sonnenhof-Uzi');
   results.Sonnenhof=a.s.events.some(e=>e.kind==='shot');
 }
 for(const mode of ['spray','death','blocked']){
   const a=group(6,[['blaeh',0,4.25]],true),{s,p,e,g,index}=a;
   p.light=true;
   let settled=false,request=0,wind=false;
   for(let i=0;i<240;i++){
     if(!wind&&e.wind>0&&e.attackKind==='spray'){
       wind=true;
       if(mode==='blocked'){delete s.open[index];g.nav.invalidate();v.draw(s,0,.56,null,true)}
       if(mode==='death')request=1;
       a.snap('Ansatz-'+mode);
     }
     if(request&&!e.dead){
       const pitch=Math.atan2(1.19-p.eye,Math.hypot(p.x-e.x,p.z-e.z));
       a.tick({fire:true,pitch,yaw:0});
     }else a.tick();
     if(s.events.some(x=>x.kind==='burst')){
       v.draw(s,0,1/60,null,true);
       for(let j=0;j<7;j++){a.tick();v.draw(s,0,1/60,null,true)}
       a.snap('Spital-'+mode);
       settled=true;
       break;
     }
   }
   results[mode]={settled,wind,marked:p.marked,dead:e.dead,
    events:s.events.filter(x=>x.kind==='burst').map(x=>x.mode),door:!!s.open[index]};
 }
 {
   const a=group(8,[['trauernde',0,6]]),{p,e,s}=a;
   a.snap('Eichenalp');
   for(let j=0;j<65;j++)a.tick({light:j===0});
   const rising=e.rage;
   for(let j=0;j<45;j++)a.tick({light:j===0,forward:-1});
   const falling=e.rage;
   Object.assign(p,{x:0,z:0});
   for(let i=0;i<480;i++){
     a.tick({light:i===0});
     if(i%3===0)v.draw(s,0,1/20,null,true);
     if(e.rage>.8&&e.rage<1&&!frames.Unruhe)a.snap('Unruhe');
     if(e.rageAt&&s.time-e.rageAt>.11&&!frames.Aufstehen)a.snap('Aufstehen');
     if(e.attackKind==='lunge'&&e.wind>0&&e.wind<.18&&!frames.Ausfall)a.snap('Ausfall');
     if(p.hp<100)break;
   }
   results.rage={rising,falling,hp:p.hp,wind:!!frames.Ausfall};
   const pass=group(8,[['trauernde',2,7]]);
   for(let i=0;i<180;i++)pass.tick({right:i<46?-1:0,forward:1});
   results.pass={rage:pass.e.rage,z:pass.p.z};
   const b=group(8,[['koloss',0,7],['common',-2,6],['common',1.8,6],['common',2.4,7],['common',-3,8]]);
   b.snap('Koloss');
 }
 v.dispose();
 return {frames,results};
}"""


def run():
    if OUT:
        OUT.mkdir(parents=True,exist_ok=True)
    with sync_playwright() as p:
        b=p.chromium.launch(channel='chrome')
        page=b.new_page(viewport={'width':1100,'height':620})
        errors=[]
        page.on('pageerror',lambda e:errors.append(str(e)))
        page.goto((ROOT/'left-4-ted/index.html').as_uri())
        data=page.evaluate(STAGE)
        evidence=data['results']
        print(evidence,flush=True)
        if OUT:
            for key,raw in data['frames'].items():
                (OUT/(key+'.jpg')).write_bytes(base64.b64decode(raw))
            (OUT/'Szenen.json').write_text(json.dumps(evidence,indent=2),encoding='utf8')
        assert evidence['Sonnenhof']
        for mode in ['spray','death','blocked']:
            d=evidence[mode]
            assert d['settled'] and d['wind'] and d['dead']==(mode=='death'),d
            assert (d['marked']>0)==(mode!='blocked'),d
            assert d['events']==['death' if mode=='death' else 'spray'],d
        w=evidence['rage']
        assert 0<w['falling']<w['rising']<1 and w['hp']<100 and w['wind'],w
        assert evidence['pass']['rage']<1 and evidence['pass']['z']<-7,evidence['pass']
        if OUT:
            page.evaluate(PORTRAITS)
            for kind in range(6):
                for distance in (5,12,20):
                    for view in range(10 if distance==12 else 3):
                        raw=page.evaluate('a=>pose(...a)',[kind,view,distance])
                        (OUT/f'{kind}-{distance}-{view}.png').write_bytes(base64.b64decode(raw))
            page.evaluate('release()')
        assert not errors,errors
        b.close()


if __name__=='__main__':
    run()
