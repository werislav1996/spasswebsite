'use strict';

// Offline sound and event rules run independently of any browser or physical device.
const {test}=require('node:test');
const assert=require('node:assert/strict');
const {readFileSync}=require('node:fs');
const {join}=require('node:path');
const {runInNewContext}=require('node:vm');
const html=readFileSync(join(__dirname,'..','mortaltedbat.html'),'utf8');
const start=html.indexOf('/* SEARCH ANCHOR: TEDBAT_AUDIO */');
const sandbox={window:{},atob};
runInNewContext(html.slice(start,html.indexOf('/* MORTAL TEDBAT',start)),sandbox);
const {TedbatAudio,TedbatCalls:{outcome,FightCalls,finishRequest}}=sandbox.window;
const ids=['martin','diana','lara','ted'];
const state=(a='martin',b='diana',flags={})=>({
  phase:'fight',round:1,roundReason:'ko',time:10,winner:0,roundWinner:0,
  fighters:[{id:a,mirror:a===b},{id:b,mirror:a===b}],...flags
});
function mixer(lang='en'){
  const audio=new TedbatAudio(),started=[],stopped=[];
  const control=()=>({gain:{cancelScheduledValues(){},setTargetAtTime(){}},connect(){},disconnect(){}});
  audio.ctx={state:'running',currentTime:1,createGain:control,
    createBuffer(_,n,rate){
      const samples=new Float32Array(n);return {duration:n/rate,getChannelData:()=>samples};
    },
    createBufferSource(){
      return {connect(){},disconnect(){},start(t){started.push({at:t,end:t+this.buffer.duration});},stop(){stopped.push(this);}};
    }};
  audio.actionDuck=control();audio.voiceBus=control();audio.setVoiceLanguage(lang);
  return {audio,started,stopped};
}
test('Onyx bank and Thorsten jokes decode locally, with unclipped peaks and two distinct takes',()=>{
  const {audio}=mixer();
  const variants=['tedbality',...ids.map(id=>id+'Win')];
  for(const lang of ['en','de']){
    audio.setVoiceLanguage(lang);
    const cues=lang==='en'?['round1','round2','round3','fight','finishHer','finishHim','finishThem',
      ...variants,...variants.map(key=>key+'Power'),'friendship','duoWin','counter','comeback','brutal',
      'unstoppable','time','draw','phase','training','rival','showdown','continueRun','gameOver','perfect','knockout']:
      ids.map(id=>id+'Joke');
    for(const key of cues){
      const clip=audio._callBuffer(key);
      assert.ok(clip&&clip.duration>.3&&clip.duration<2.8,key);
      const pcm=clip.getChannelData();
      const peak=pcm.reduce((m,x)=>Math.max(m,Math.abs(x)),0);
      assert.ok(peak>.2&&peak<.99,key);
      if(key.endsWith('Power'))assert.notDeepEqual(pcm,audio._callBuffer(key.slice(0,-5)).getChannelData());
    }
  }
});
test('Finish prompt follows the loser, including the shared boss, not the selected hero',()=>{
  for(const id of ids){
    const who=['martin','ted'].includes(id)?'Him':'Her';
    for(const winner of [0,1]){
      const s=state(id,id,{winner});
      assert.equal(finishRequest(s,'en').cue,'finish'+who);
      assert.equal(finishRequest(s,'de').cue,'finish');
    }
  }
  assert.equal(finishRequest(state('lara','diana',{duo:true}),'en').cue,'finishThem');
  assert.equal(finishRequest(state('lara','diana',{duo:true,winner:1}),'en').cue,'finishHer');
});
test('One verdict fits its fixed victory pose even with sound disabled, duo and mirrors',()=>{
  for(const lang of ['en','de']){
    const {audio}=mixer(lang);
    for(const id of ids)for(const slot of [0,1])for(const duo of [false,true]){
      const winner=duo&&slot?'duo':id;
      for(const finisher of [null,{key:id},{alt:true},{stage:'office'},{variant:'show'},{variant:'friend'},{variant:'vacuum'}]){
        if(duo&&slot&&finisher?.variant)continue;
        const s=state(id,duo?'diana':id,{roundWinner:slot,winner:slot,duo,finisher,flawless:true});
        const result=outcome(s,lang);
        assert.ok(result.cues[0].startsWith(winner+'Win'));
        if(!duo)assert.ok(result.line.startsWith('P'+(slot+1)+' '));
        assert.equal(result.cues.length,2);
        if(finisher?.variant==='friend'){
          assert.equal(result.cues[1],lang==='en'?'friendship':'friendly');
          assert.doesNotMatch(result.title,/TEDBALITY/);
        }else if(!finisher)assert.equal(result.cues[1],'perfect');
        else if(finisher.variant==='show'&&lang==='de'){
          assert.equal(result.cues[1],id+'Joke');
          assert.equal(outcome(s,lang,false).cues[1],'tedbality');
        }else assert.match(result.cues[1],/^tedbality/);
        const length=result.cues.reduce((t,k)=>t+audio._callBuffer(k).duration,.105);
        assert.ok(length<=result.hold,JSON.stringify([length,result]));
      }
    }
  }
});
test('Time, comeback, tie and completed finisher get mutually exclusive calls',()=>{
  const s=state();
  s.fighters[0].comeback=true;
  assert.deepEqual([...outcome(s,'en').cues],['martinWinPower','comeback']);
  s.finisher={stage:'ice'};
  assert.deepEqual([...outcome(s,'en').cues],['martinWinPower','tedbalityPower']);
  s.finisher=null;s.roundReason='time';
  assert.deepEqual([...outcome(s,'en').cues],['time','martinWin']);
  s.roundWinner=null;
  assert.deepEqual([...outcome(s,'en').cues],['draw']);
});
test('A confirmed fourth hit waits for the chain, fifth wins, comments expire and KO cancels',()=>{
  const flow=new FightCalls(),s=state(),victim=s.fighters[1];
  const hit=(combo,counter=false)=>({type:'hit',combo,counter,target:1,source:0});
  victim.receivedComboTimer=.9;victim.comboFrom=0;
  for(const count of [1,2,3,4])assert.equal(flow.poll(s,[hit(count)]),'');
  s.time+=.4;
  assert.equal(flow.poll(s,[hit(5)]),'unstoppable');
  assert.equal(flow.poll(s,[hit(1,true)]),'');
  s.time+=8;
  assert.equal(flow.poll(s,[hit(4)]),'');
  s.time+=.92;victim.receivedComboTimer=0;
  assert.equal(flow.poll(s,[]),'brutal');
  s.time+=8;victim.receivedComboTimer=.9;
  flow.poll(s,[hit(4)]);s.time+=1.1;victim.receivedComboTimer=0;
  assert.equal(flow.poll(s,[]),'');
  assert.equal(flow.poll(s,[{type:'block',counter:true}]),'');
  assert.equal(flow.poll(s,[hit(1,true)]),'counter');
  s.time+=9;victim.receivedComboTimer=.9;flow.poll(s,[hit(4)]);
  s.phase='finish';assert.equal(flow.poll(s,[hit(5)]),'');
  assert.equal(flow.pending.size,0);
  s.phase='fight';s.practice=true;
  assert.equal(flow.poll(s,[hit(5)]),'');
});
test('One interruptible preview plays a whole phrase and never masks a new round',()=>{
  const {audio,started,stopped}=mixer();
  assert.ok(audio.announce('round1',true));
  assert.equal(started.length,3);
  assert.equal(started.every((x,i)=>!i||x.at>started[i-1].end),true);
  assert.equal(audio.sequence(['brutal'],'comment'),false);
  audio.endVoicePreview();assert.equal(stopped.length,3);
  assert.equal(audio.announcer,null);
  assert.ok(audio.sequence(['tedWin','tedbality'],'verdict'));
  assert.ok(started[4].at>started[3].end);
  audio.setVoiceLanguage('de');assert.equal(stopped.length,5);
  audio.setVoiceEnabled(false);assert.equal(audio.announce('fight'),false);
  audio.setVoiceEnabled(true);audio.setMuted(true);
  assert.equal(audio.announce('fight'),false);
});
test('Pressure uses the game clock, only resting fighters breathe and custom music keeps its own mix',()=>{
  const a=new TedbatAudio(),s=state(),tones=[],noises=[];
  a._noise=(...args)=>noises.push(args);a._tone=(...args)=>tones.push(args);
  a.musicLevel=.5;a.imported={audio:{volume:1}};s.tension=3;
  Object.assign(s.fighters[0],{state:'idle',grounded:true,hp:6,maxHp:100});
  a.pressure(s);a.pressure(s);
  assert.equal(tones.length,2);assert.equal(noises.filter(n=>n[5]==='character').length,2);
  assert.ok(a.imported.audio.volume<.5*a.volume);
  s.time+=2;s.fighters[0].state='walk';a.pressure(s);
  assert.equal(tones.length,4);assert.equal(noises.length,2);
  s.practice=true;s.time+=2;a.pressure(s);
  assert.equal(a.intensity,0);assert.equal(a.imported.audio.volume,.5*a.volume);
  assert.equal(tones.length,4);assert.equal(noises.length,2);
});
