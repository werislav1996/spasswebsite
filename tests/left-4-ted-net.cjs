'use strict';
const assert=require('node:assert/strict');
const {createService}=require('../left-4-ted/server.cjs');
const {once}=require('node:events');
const sleep=t=>new Promise(resolve=>setTimeout(resolve,t));
(async()=>{
  const service=createService(),{server}=service;
  server.listen(0,'127.0.0.1');
  await once(server,'listening');
  const url='http://127.0.0.1:'+server.address().port;
  const call=async(op,fields,code=200)=>{
    const res=await fetch(url+'/'+op,{method:'POST',body:JSON.stringify(fields)});
    assert.equal(res.status,code);
    return res.json();
  };
  async function watch(p){
    const control=new AbortController();
    const res=await fetch(url+'/watch',{method:'POST',body:JSON.stringify(p),signal:control.signal});
    assert.equal(res.status,200);
    const reader=res.body.pipeThrough(new TextDecoderStream()).getReader();
    let buf='';
    return {disconnect:()=>control.abort(),async next(test){
      for(let i=0;i<64;i++){
        while(!buf.includes('\n')){
          const {value,done}=await reader.read();assert.ok(!done);buf+=value;
        }
        const at=buf.indexOf('\n'),frame=JSON.parse(buf.slice(0,at));buf=buf.slice(at+1);
        if(test(frame))return frame;
      }
      throw Error('Kein passender Zustand');
    }};
  }
  try{
    const players=[],connections=[];
    for(let i=0;i<4;i++){
      const p=await call('join',{hero:i,code:players[0]?.code,level:4,difficulty:1});
      players.push(p);connections.push(await watch(p));
      assert.equal(p.hero,i);
    }
    const [host,peer]=players;
    await call('join',{code:host.code},400);
    await call('start',peer,400);await call('hero',{...peer,hero:2},400);
    const room=service.rooms.get(host.code);
    const forged=(room.runSeed+1)>>>0;
    await call('start',{...host,runSeed:forged});
    const first=await connections[0].next(f=>f.state?.heroes.length===4);
    assert.ok(first.state.heroes.every(h=>!h.bot));
    assert.notEqual(first.state.variant.seed,forged);
    assert.deepEqual(first.state.variant,L4.variation(room.runSeed,4));
    for(const stream of connections.slice(1)){
      const view=await stream.next(f=>f.serial===1);
      assert.deepEqual(view.state.variant,first.state.variant);
      assert.deepEqual(view.state.items,first.state.items);
    }
    await call('input',{...peer,serial:1,seq:1,input:{forward:1,fire:true,yaw:0,light:true,hp:5000}});
    const frame=await connections[3].next(f=>f.state?.heroes[1].light&&f.state.time>.19);
    assert.ok(frame.state.heroes[1].hp<=100);assert.ok(frame.state.heroes[1].z<first.state.heroes[1].z);
    assert.ok(frame.state.heroes[1].mag<first.state.heroes[1].mag);
    assert.equal(first.state.objective,frame.state.objective);
    assert.deepEqual(first.state.enemies.map(e=>e.id),frame.state.enemies.map(e=>e.id));
    // Der Client überträgt ausschliesslich die Rohwinkel. Die vierte Person
    // muss für die Salve genau den einmal simulierten Rückstoss empfangen.
    const look={yaw:.22,pitch:.11,fire:true};
    const local=L4.game({level:4,humans:[0,1,2,3],seed:7342});
    const shots=s=>s.events.filter(e=>e.kind==='shot'&&e.who===0);
    for(let i=0;i<24;i++)local.step(1/60,{0:look});
    const reference=shots(local.state).slice(0,3);
    assert.equal(reference.length,3);
    assert.ok(reference[1].aimPitch>reference[0].aimPitch);
    await call('input',{...host,serial:1,seq:1,input:{...look,recoilPitch:.7,recoilYaw:.4}});
    const burst=await connections[3].next(f=>shots(f.state).length>=3);
    await call('input',{...host,serial:1,seq:2,input:{...look,fire:false}});
    const shooter=burst.state.heroes[0];
    assert.equal(shooter.pitch,look.pitch);
    assert.equal(shooter.yaw,look.yaw);
    assert.ok(shooter.recoilPitch>0);
    for(const [i,e] of shots(burst.state).slice(0,3).entries()){
      assert.ok(Math.abs(e.aimPitch-reference[i].aimPitch)<.0001);
      assert.ok(Math.abs(e.aimYaw-reference[i].aimYaw)<.0001);
    }
    connections[1].disconnect();
    await connections[0].next(f=>f.state?.heroes[1].bot);
    connections[1]=await watch(peer);
    const returned=await connections[1].next(f=>!f.state.heroes[1].bot&&f.state.time>frame.state.time);
    assert.deepEqual(returned.state.variant,first.state.variant);
    await call('away',{...players[2],away:true});await connections[0].next(f=>f.state.heroes[2].bot);
    await call('away',{...players[2],away:false});await connections[0].next(f=>!f.state.heroes[2].bot);
    await call('next',host,400);await call('ping',{token:'falsch'},401);
    // Nur die Kapitelgrenze herstellen. Den Raum und die Streams weiterbenutzen.
    room.game.state.status='lost';
    await call('next',{...host,runSeed:forged});
    const retry=await connections[1].next(f=>f.serial===2);
    assert.deepEqual(retry.state.variant,first.state.variant);
    room.game.state.status='won';
    await call('next',host);
    const next=await connections[1].next(f=>f.serial===3);
    assert.equal(next.level,5);
    assert.deepEqual(next.state.variant,L4.variation(first.state.variant.seed,5));
    // Gleicher Raum, jetzt im Atrium. Nur Aufstellung und Feuerkontakt
    // vorgeben. Die Testuhr hält zwischen den Paketen an, damit die echten
    // Streamabbrüche unabhängig von der Rechnerlast exakt denselben Tick treffen.
    const {game}=room,{state,step}=game,patient=state.heroes[1];
    state.items=[];state.enemies=[];state.projectiles=[];
    Object.assign(patient,{x:0,z:-1,y:0,hp:1});
    Object.assign(state.heroes[2],{x:0,z:0,y:0});
    let remaining=0,seq=0;
    game.step=(dt,inputs)=>{if(remaining>0){remaining--;step(dt,inputs);}};
    async function sharedFrame(when){
      const views=await Promise.all(connections.filter(Boolean).map(stream=>
        stream.next(f=>f.serial===next.serial && when(f.state))));
      const [view,...others]=views.map(f=>f.state);
      for(const other of others){
        assert.equal(other.time,view.time);
        assert.deepEqual(other.heroes,view.heroes);
        assert.deepEqual(other.events,view.events);
      }
      return view;
    }
    async function play(ticks,inputs={}){
      let view;
      while(ticks>0){
        // Gehaltene Eingaben vor dem 500-ms-Leerlauf des Dienstes erneuern.
        seq++;
        await Promise.all(players.map((p,i)=>connections[i] &&
          call('input',{...p,serial:next.serial,seq,input:inputs[i]||{}})));
        remaining=Math.min(ticks,12);
        const until=state.time+remaining/60;
        ticks-=remaining;
        view=await sharedFrame(s=>s.time>=until-.0001);
      }
      return view;
    }
    async function toggleConnection(i){
      if(connections[i]){
        connections[i].disconnect();
        connections[i]=null;
      }else connections[i]=await watch(players[i]);
      return sharedFrame(s=>s.heroes[i].bot===!connections[i]);
    }
    const bandage={slot:4,shove:true},rescue={2:{use:true}};
    const jump=await play(24,{1:{jump:true},2:bandage});
    assert.equal(jump.heroes[2].useKind,'heal');
    assert.equal(jump.heroes[2].aidTarget,1);
    assert.ok(jump.heroes[2].progress>0);
    state.projectiles.push({id:955,kind:'fire',owner:3,x:0,y:0,z:-1,life:.04,radius:.35});
    const hit=await play(1,{2:bandage});
    assert.ok(hit.heroes[1].down && hit.heroes[1].y>1.18);
    assert.equal(hit.heroes[2].aidTarget,null);
    assert.equal(hit.heroes[2].progress,0);
    assert.equal(hit.heroes[2].useKind,'revive');
    const lost=await toggleConnection(1);
    assert.equal(lost.heroes[1].y,hit.heroes[1].y);
    const landed=await play(30);
    assert.ok(landed.heroes[1].bot && landed.heroes[1].down);
    assert.equal(landed.heroes[1].y,0);
    assert.equal(hit.heroes[1].airborne,true);
    assert.equal(landed.heroes[1].airborne,false);
    assert.equal(landed.heroes[1].vy,0);
    assert.ok(landed.heroes[1].landedAt>hit.time);
    const contacts=landed.events.filter(e=>e.kind==='land' && e.who===1);
    assert.deepEqual(contacts.map(e=>e.time),[landed.heroes[1].landedAt]);
    const back=await toggleConnection(1);
    assert.ok(back.heroes[1].down && !back.heroes[1].bot);
    assert.equal(back.heroes[1].landedAt,landed.heroes[1].landedAt);
    const held=await play(168,rescue);
    const helper=held.heroes[2];
    assert.equal(helper.useKind,'revive');
    assert.equal(helper.aidTarget,1);
    assert.ok(Math.abs(helper.progress-.9)<.005 && helper.kit && held.heroes[1].down);
    const cut=await toggleConnection(2);
    assert.equal(cut.heroes[2].progress,0);
    assert.equal(cut.heroes[2].aidTarget,null);
    const bot=await play(24);
    assert.ok(bot.heroes[1].down && bot.heroes[2].bot);
    assert.ok(Math.abs(bot.heroes[2].progress-24/186)<.0001);
    const human=await toggleConnection(2);
    assert.equal(human.heroes[2].progress,0);
    assert.equal(human.heroes[2].aidTarget,null);
    const pending=await play(185,rescue);
    assert.ok(pending.heroes[1].down && pending.heroes[2].progress>.99);
    const saved=await play(2,rescue);
    assert.equal(saved.heroes[1].down,false);
    assert.equal(saved.heroes[1].y,0);
    assert.equal(saved.heroes[2].revives,1);
    assert.equal(saved.heroes[2].aidTarget,null);
    assert.equal(saved.heroes[2].progress,0);
    assert.ok(saved.heroes[2].kit);
    assert.deepEqual(saved.events.filter(e=>e.kind==='revive').map(e=>[e.who,e.helper]),[[1,2]]);
    game.step=step;
    console.log('Koop · Vier gleiche Sichten auf Verband, Sturz und Rettung. Abbruch im Flug und bei '+(helper.progress*100).toFixed(2)+' % bestanden.');
    await call('leave',host);
    const f=await connections[1].next(f=>f.players.length===3);
    assert.notEqual(f.host,0);
    for(const p of players.slice(1))await call('leave',p);
    await sleep(50);assert.equal(service.rooms.size,0);
    console.log('Koop · Vier Clients, Rechte, gemeinsame Welt, Eingaben, Bot-Übernahme, Rückkehr, Raumwechsel und Aufräumen bestanden.');
  } finally {service.stop();}
})().catch(e=>{console.error(e);process.exitCode=1;});
