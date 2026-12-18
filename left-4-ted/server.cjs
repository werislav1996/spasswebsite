'use strict';
// Eigenständiger Koop-Dienst. Die statische Website und der Solomodus benötigen ihn nie.
const http = require('node:http');
const {randomBytes, randomInt} = require('node:crypto');
require('./world.js');
require('./nav.js');
require('./sim.js');

const alphabet = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
const roomCode = () => Array.from({length:6},()=>alphabet[randomInt(alphabet.length)]).join('');
const norm = (n,max) => typeof n === 'number' && Number.isFinite(n) ? Math.max(-max,Math.min(n,max)) : 0;
function controls(input={}) {
  const clean={yaw: norm(input.yaw,1e5),pitch:norm(input.pitch,1.48),
    right:norm(input.right,1),forward:norm(input.forward,1),slot:Math.max(0,norm(input.slot,5)|0)};
  for (const key of ['fire','shove','use','light','jump','crouch','zoom','reload']) clean[key]=input[key]===true;
  return clean;
}
function createService({origins = process.env.L4_ORIGINS || ''}={}) {
  const rooms = new Map(), sessions = new Map();
  const connected = r => [...r.players].filter(p=>p.channel&&!p.away);
  function refresh(r) {
    r.game?.setHumans(connected(r).map(p=>p.hero));
    if(!r.players.has(r.host)||!r.host?.channel)r.host=connected(r)[0]||r.host;
  }
  function begin(r, carry=null) {
    r.game=L4.game({level:r.level,mode:r.mode,difficulty:r.difficulty,runSeed:r.runSeed,
      humans:connected(r).map(p=>p.hero),carry});
    r.carry=carry; r.serial++;
    for(const p of r.players){p.queue=[];p.controls=controls(r.game.state.heroes[p.hero]);p.last=-1;}
  }
  function broadcast(r) {
    const state=r.game?.state;
    const info={serial:r.serial,level:r.level,difficulty:r.difficulty,mode:r.mode,host:r.host?.hero,
      players:[...r.players].map(p=>({hero:p.hero,connected:!!p.channel,away:p.away})),state};
    const line=JSON.stringify(info,(k,v)=>typeof v==='number'&&!Number.isInteger(v)?Math.round(v*10000)/10000:v)+'\n';
    for(const p of r.players) if(p.channel&&p.channel.writableLength<160000) p.channel.write(line);
  }
  function drop(p) {
    const r=p.room;
    p.channel?.end();p.channel=null;r.players.delete(p);sessions.delete(p.token);
    if(!r.players.size)rooms.delete(r.code);else refresh(r);
  }
  function handle(req,res,data) {
    const done=(reply={},code=200)=>{res.writeHead(code,{'Content-Type':'application/json'});res.end(JSON.stringify(reply));};
    const fail=error=>done({error},400);
    const op=req.url;
    let p=sessions.get(data.token);
    if(op==='/join'){
      let r=rooms.get(data.code);
      if(!data.code){
        if(rooms.size>=24)return fail('Der Server ist belegt.');
        let code=roomCode();while(rooms.has(code))code=roomCode();
        r={code,runSeed:randomBytes(4).readUInt32LE(),level:Math.max(0,norm(data.level,11)|0),mode:data.mode==='survival'?'survival':'campaign',
          difficulty:Math.max(0,norm(data.difficulty,3)|0),players:new Set(),serial:0};
        rooms.set(code,r);
      }
      if(!r)return fail('Raumcode unbekannt.');
      const ids=[0,1,2,3].filter(i=>![...r.players].some(q=>q.hero===i));
      if(!ids.length)return fail('Dieser Raum ist voll.');
      p={room:r,hero:ids.includes(data.hero)?data.hero:ids[0],token:randomBytes(24).toString('hex'),
        seen:Date.now(),channel:null,away:false,queue:[],last:-1,controls:{}};
      r.players.add(p);sessions.set(p.token,p);if(!r.host)r.host=p;
      return done({code:r.code,token:p.token,hero:p.hero});
    }
    if(!p)return done({error:'Sitzung abgelaufen. Bitte dem Raum erneut beitreten.'},401);
    const r=p.room;
    p.seen=Date.now();
    if(op==='/watch'){
      p.channel?.end();
      res.writeHead(200,{'Content-Type':'application/x-ndjson','X-Accel-Buffering':'no'});
      p.channel=res;p.away=false;p.queue=[];
      p.controls=controls(r.game?.state.heroes[p.hero]);
      res.on('close',()=>{
        if(p.channel!==res)return;
        p.channel=null;p.seen=Date.now();refresh(r);
      });
      refresh(r);broadcast(r);return;
    }
    if(op==='/leave'){drop(p);return done();}
    if(op==='/hero'){
      if(r.game || ![0,1,2,3].includes(data.hero) || [...r.players].some(q=>q.hero===data.hero))return fail('Figur bereits besetzt.');
      p.hero=data.hero;
    } else if(op==='/start'){
      if(r.host!==p||r.game)return fail('Nur die Raumleitung kann starten.');
      begin(r);
    } else if(op==='/next'){
      if(r.host!==p||!r.game||r.game.state.status==='playing')return fail('Der Einsatz läuft noch.');
      if(r.game.state.status==='won'&&r.mode==='campaign'&&r.level%4!==3){
        r.level++;begin(r,r.game.carry());
      }else begin(r,r.carry);
    } else if(op==='/away'){
      p.away=!!data.away;p.queue=[];refresh(r);
      if(!p.away)p.controls=controls(r.game?.state.heroes[p.hero]);
    } else if(op==='/input'){
      if(r.game&&data.serial===r.serial&&Number.isSafeInteger(data.seq)&&data.seq>p.last&&data.input){
        p.last=data.seq;
        if(p.queue.length>=4)p.queue.shift();
        p.queue.push(controls(data.input));
      }
      return done({hero:p.hero});
    } else if(op!=='/ping') return fail('Unbekannte Aktion.');
    broadcast(r);done({hero:p.hero});
  }
  const allow=new Set(origins.split(',').map(s=>s.trim()).filter(Boolean));
  const server=http.createServer((req,res)=>{
    const origin=req.headers.origin;
    if(origin){
      if(!allow.has(origin)&&origin!=='null'&&!/^https?:\/\/(localhost|127\.0\.0\.1|\[::1\])(:\d+)?$/.test(origin)){
        res.writeHead(403);res.end();return;
      }
      res.setHeader('Access-Control-Allow-Origin',origin);
      res.setHeader('Access-Control-Allow-Methods','POST, OPTIONS');
      res.setHeader('Access-Control-Allow-Headers','Content-Type');
    }
    res.setHeader('Cache-Control','no-store');
    if(req.method==='OPTIONS'){res.writeHead(204);res.end();return;}
    if(req.method!=='POST'){res.writeHead(405);res.end();return;}
    let body='';
    req.on('data',chunk=>{if(body.length<4096)body+=chunk;});
    req.on('end',()=>{
      try{
        if(body.length>4096)throw Error();
        const data=JSON.parse(body);
        if(!data||typeof data!=='object')throw Error();
        handle(req,res,data);
      }catch{if(!res.headersSent)res.writeHead(400);res.end();}
    });
  });
  let tick=0;
  const loop=setInterval(()=>{
    const now=Date.now();
    for(const p of sessions.values()){
      if(!p.channel&&now-p.seen>90000){drop(p);continue;}
      if(p.channel&&now-p.seen>12000)p.channel.destroy();
    }
    for(const r of rooms.values()){
      const playing=connected(r);
      if(playing.length && r.game?.state.status==='playing'){
        const inputs={};
        for(const p of playing){
          if(p.queue.length)p.controls=p.queue.shift();
          if(now-p.seen>500)p.controls=controls(p.controls.yaw==null?{}:{yaw:p.controls.yaw,pitch:p.controls.pitch});
          inputs[p.hero]=p.controls;
        }
        r.game.step(1/60,inputs);
      }
      if(tick%(r.game?.state.status==='playing'?4:30)===0) broadcast(r);
    }
    tick++;
  },1000/60);
  server.on('close',()=>clearInterval(loop));
  return {server,rooms,stop(){clearInterval(loop);for(const p of sessions.values())drop(p);server.close();server.closeAllConnections();}};
}
module.exports={createService};
if(require.main===module) {
  const host=process.env.L4_HOST||'127.0.0.1',port=Number(process.env.L4_PORT||8787);
  createService().server.listen(port,host,()=>console.log('LEFT 4 TED · Koop · http://'+host+':'+port));
}
