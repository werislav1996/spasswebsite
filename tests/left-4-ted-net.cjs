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
    await call('start',host);
    const first=await connections[0].next(f=>f.state?.heroes.length===4);
    assert.ok(first.state.heroes.every(h=>!h.bot));
    await call('input',{...peer,serial:1,seq:1,input:{forward:1,fire:true,yaw:0,light:true,hp:5000}});
    const frame=await connections[3].next(f=>f.state?.heroes[1].light&&f.state.time>.19);
    assert.ok(frame.state.heroes[1].hp<=100);assert.ok(frame.state.heroes[1].z<first.state.heroes[1].z);
    assert.ok(frame.state.heroes[1].mag<first.state.heroes[1].mag);
    assert.equal(first.state.objective,frame.state.objective);
    assert.deepEqual(first.state.enemies.map(e=>e.id),frame.state.enemies.map(e=>e.id));
    connections[1].disconnect();
    await connections[0].next(f=>f.state?.heroes[1].bot);
    connections[1]=await watch(peer);
    await connections[1].next(f=>!f.state.heroes[1].bot&&f.state.time>frame.state.time);
    await call('away',{...players[2],away:true});await connections[0].next(f=>f.state.heroes[2].bot);
    await call('away',{...players[2],away:false});await connections[0].next(f=>!f.state.heroes[2].bot);
    await call('next',host,400);await call('ping',{token:'falsch'},401);
    await call('leave',host);
    const f=await connections[1].next(f=>f.players.length===3);
    assert.notEqual(f.host,0);
    for(const p of players.slice(1))await call('leave',p);
    await sleep(50);assert.equal(service.rooms.size,0);
    console.log('Koop · Vier Clients, Rechte, gemeinsame Welt, Eingaben, Bot-Übernahme, Rückkehr, Raumwechsel und Aufräumen bestanden.');
  } finally {service.stop();}
})().catch(e=>{console.error(e);process.exitCode=1;});
