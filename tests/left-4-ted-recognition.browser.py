"""Aufnahmen der Gegner ohne Namenshinweis und dieselben Angriffe im vollständigen Spielmix.

Aufnahme mit gestellten Positionen, echten Klangquellen und 32 Aktualisierungen pro Sekunde.
Bei einem Vergleich der Warnzeit wird dieselbe Szene mit stummem Aushollaut erneut gemischt.
"""
import base64
import json
import os
from pathlib import Path
import wave

from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
OUT = Path(os.environ['L4_SHOTS']) if os.environ.get('L4_SHOTS') else None
KINDS=['common','springer','faenger','blaeh','koloss','trauernde']

RENDER = r"""async spec=>{
 const {k,take,full=false,reference=false,save=false}=spec;
 const fps=32,rate=24000,seconds=full?6:3.5;
 const ctx=new OfflineAudioContext(2,seconds*rate,rate);
 const pause=ctx.suspend.bind(ctx),thaw=ctx.resume.bind(ctx),AC=window.AudioContext,random=Math.random,infected=L4.infected;
 let seed=6831+k*29+take*17,seq=0;
 window.AudioContext=function(){return ctx};
 Math.random=()=>((seed=(1664525*seed+1013904223)>>>0)/4294967296);
 Object.defineProperty(ctx,'state',{get:()=> 'running'});
 ctx.suspend=ctx.resume=async()=>{};
 L4.infected=(c,bus)=>{
   const emit=bus.emit;
   return infected(c,{...bus,emit:(p,clip,opts)=>emit(p,clip,
      reference&&opts.tag==='wind'?{...opts,gain:0}:opts)});
 };
 try{
  const level=full?3+4*(k%3):[0,6,8][(k+take)%3],map=L4.map(level);
  const origin=full?map.exit:map.start;
  const {x,z}=origin,y=map.floor(x,z);
  const heroes=[0,1,2,3].map(id=>({id,x:x+id*.6,y,z,yaw:0,pitch:0,
    hp:100,temp:0,reload:0,weapon:'uzi',slot:1,speed:0}));
  const kind=['common','springer','faenger','blaeh','koloss','trauernde'][k];
  const move=['melee','leap','pull','spray','rock','lunge'][k];
  const dir=(k+take)%4,side=dir===0?-1:dir===1?1:0,back=dir===3;
  const distance=take<2?6:[1.2,5,6,3,8,2.3][k];
  const enemy={kind,id:40+take,variant:(k*3+take)%16,x:x+side*distance,y,z:z+(side?0:back?distance:-distance),
   yaw:Math.PI,action:'idle',speed:0,dead:false,leap:0,victim:null,rage:kind==='trauernde'?.1:0,wind:0};
  const crowd=k===0&&take===5;
  const targets=[enemy];
  if(crowd)for(let j=0;j<7;j++)targets.push({...enemy,id:70+j,x:x+(j-3)*.7,z:z-5-(j%2),variant:j,speed:3.5,action:'hunt'});
  const s={level,heroes,enemies:kind?targets:[],stage:0,time:0,open:{},intensity:.65,alarm:0,phase:'Angriff'};
  const sound=L4.sound({effects:67,music:full?36:0});
  const start=full?2:.5, duration=L4.attackTimes[move]||0;
  const onset=start+(kind==='trauernde'&&take>=2?.625:0);
  const strike=Math.ceil((onset+duration)*fps)/fps;
  const sight=L4.nav(map,s).sight;
  sound.init();
  function frame(i){
   const t=i/fps,events=[];
   const at=n=>i===Math.round(n*fps);
   const send=(type,pos,props={})=>events.push({id:++seq,time:t,kind:type,x:pos.x,y:pos.y,z:pos.z,who:pos.id,...props});
   const warn=cue=>send('warn',enemy,{enemy:kind,cue,attackKind:move,duration});
   s.time=t;
   if(full){
     s.stage=map.tasks.length-1;s.rescue={kind:map.rescue.kind,phase:t<4?'approach':'boarding',arrivalAt:4,phaseAt:t<4?0:4};
     if(at(.25))send('say',heroes[1],{speaker:1,reason:'approach'});
     if(at(4))send('rescue',map.exit,{phase:'boarding',vehicle:s.rescue.kind});
     if(at(4.375))send('say',heroes[2],{speaker:2,reason:'boarding'});
   }
   if(take>=4&&t>=start-.375&&t<start+1.75&&i%4===0){
     send('shot',heroes[2],{weapon:'uzi'});
     if(i%8===0)send('shot',heroes[3],{weapon:'m16'});
     send('impact',{x:x+1,y,z:z-6},{mat:'steel'});
   }
   if(!kind&&take%3!==0&&i%16===6)send('step',heroes[take%2+1],{mat:take%2?'steel':'stone'});
   if(kind){
     if(at(start)&&take<2)warn('call');
     if(take>=2){
       if(kind==='trauernde'&&at(start)){enemy.rage=1;enemy.rageAt=t;warn('rage')}
       if(at(onset)){
         Object.assign(enemy,{action:'wind',attackKind:move,windAt:t,windDuration:duration});
         warn('wind');
       }
       if(t>=onset)enemy.wind=Math.max(0,onset+duration-t);
       if(at(strike)){
         enemy.action='attack';enemy.attack=.42;
         if(move==='spray')send('burst',enemy,{mode:'spray',radius:5.5});
         if(move==='rock')send('throw',enemy,{weapon:'rock'});
         if(move==='pull'){enemy.victim=0;send('grab',enemy,{target:0,enemy:kind});}
         if(move==='melee'||move==='lunge')send('strike',enemy,{enemy:kind,attackKind:move,landed:!!(take%2),target:0});
       }
       if(move==='leap'&&t>=strike){
         enemy.leap=t<strike+.5625?Math.min(.999,.001+(t-strike)/.55):0;
         if(at(strike+.5625)){enemy.victim=0;send('grab',enemy,{target:0,enemy:kind});}
       }
       if(t>=strike+.5625)Object.assign(enemy,{action:enemy.victim===0?'grab':'idle',attack:0,attackKind:null});
     }
   }
   sound.tick(s,heroes[0],map,events,sight);
  }
  frame(0);
  const pending=[];
  for(let i=1;i<seconds*fps;i++)pending.push(pause(i/fps).then(()=>{frame(i);return thaw()}));
  const buf=await ctx.startRendering();await Promise.all(pending);
  const data=[buf.getChannelData(0),buf.getChannelData(1)];
  const peak=Math.max(...data.map(a=>a.reduce((v,x)=>Math.max(v,Math.abs(x)),0)));
  const result={peak,level,kind,dir,move,crowd,onset,contact:kind==='springer'?strike+.5625:strike};
  if(reference)window.reference=data;
  else if(take===2){
   let delta=0,first=null;
   for(let i=onset*rate;i<strike*rate;i++){
     const dif=Math.max(...data.map((a,c)=>Math.abs(a[i]-window.reference[c][i])));
     delta=Math.max(dif,delta);
     if(first===null&&dif>.001)first=i/rate;
   }
   Object.assign(result,{first,delta});
  }
  if(save){
   const raw=new Uint8Array(buf.length*4),view=new DataView(raw.buffer);
   let str='';
   for(let c=0;c<2;c++)for(let j=0;j<buf.length;j++)view.setInt16(4*j+c*2,32767*data[c][j],true);
   for(let j=0;j<raw.length;j+=8192)str+=String.fromCharCode(...raw.subarray(j,j+8192));
   result.pcm=btoa(str);
  }
  return result;
 }finally{L4.infected=infected;window.AudioContext=AC;Math.random=random}
}"""


def run():
    if OUT:
        OUT.mkdir(exist_ok=True,parents=True)
    with sync_playwright() as p:
        browser=p.chromium.launch(channel='chrome')
        page=browser.new_page()
        errors=[]
        page.on('pageerror',lambda e:errors.append(str(e)))
        page.goto((ROOT/'left-4-ted/index.html').as_uri())
        rows=[]
        for k in range(7):
            for take in range(7 if k<6 else 6):
                full=take==6
                args=dict(k=k,take=5 if full else take,full=full)
                if k<6 and take==2:
                    page.evaluate(RENDER,dict(**args,reference=True))
                row=page.evaluate(RENDER,dict(**args,save=bool(OUT)))
                row['file']=('Mix-'+KINDS[k] if full else str(k*6+take))+'.wav'
                row['take']=take
                if OUT:
                    with wave.open(str(OUT/row['file']),'wb') as out:
                        out.setparams((2,2,24000,0,'NONE',''))
                        out.writeframes(base64.b64decode(row.pop('pcm')))
                assert 0 < row['peak'] < .999 and not errors, (row, errors)
                if k<6 and take==2:
                    print(row['kind'], row['onset'],row['first'],row['contact'],flush=True)
                    assert row['delta']>.01 and row['first']<row['contact'],row
                rows.append(row)
        if OUT:
            (OUT/'Aufloesung.json').write_text(json.dumps(rows, indent=2),encoding='utf-8')
        browser.close()
        print('36 Gegner, sechs Kontrollproben, sechs Gefechtsmischungen geprüft')


if __name__=='__main__':
    run()
