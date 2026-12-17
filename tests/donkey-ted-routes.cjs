// Commands use world coordinates. Each command only produces button states.
// c = ladder, u = jump to ladder, e = switch, j = jump from x to x,
// f = spring, r = jump to ring, a = release to landing, t = transfer,
// m = jump to moving support, b = jump off it, w = walk, x = reach Lara.
const fs=require("node:fs"),path=require("node:path");
const DT=Function(["levels","engine"].map(name=>fs.readFileSync(path.join(__dirname,"../donkey-ted/"+name+".js"),"utf8")).join("\n")+"\nreturn DT;")();
const plans=[
  "c224 c504 c282 c451 x",
  "m509,409 b304 c151 j352,521 c532 x",
  "j86,212 r259,429 a693 c705 c502 x",
  "r591,420 a107 c75 c244 x",
  "e127 m184,283 b405 c661 e564 j350,191 c178 x",
  "e91 j338,594 c687 c452 c180 x",
  "r568,406 a97 c75 j227,390 c396 x",
  "e163 c347 f643,530 j425,218 c215 x",
  "f490,294 c258 u195 j407,578 c687 x",
  "e142 f339,471 e614 c681 j455,292 e278 c237 x",
  "m633,390 b108 c99 j333,516 c591 x",
  "u188,370 b673 c689 j443,255 c248 x",
  "m571,383 b117 c91 j238,433 c518 x",
  "m164,276 b420 m568,671 b525 c291 j371,563 x",
  "m617,394 b143 e148 c78 e179 c254 j371,544 c569 x",
  "r177,352 a676 c693 j440,266 c225 x",
  "m661,512 m0,246 b78 c61 j379,588 w603 c574 x",
  "j171,322 j369,529 f612,460 j400,237 j203,63 c56 c369 x",
  "f612,466,1 a239,1 b75 c60 j196,372 x",
  "e76 m122,235 r0,444 a697 c707 j481,286 e287 c269 x",
  "w508 j508,359 m167,67 b192 c544 x",
  "r158,377 a673 c692 j433,229 c217 x",
  "r165,338 a610,1 b483 c362 w244 x",
  "e651 j319,73 c63 e163 c682 j367,196 c173 x",
  "e101 m176,275 b396 c685 j440,250 e244 c205 j338,523 x",
  "m131,235 b349 j480,619 m642,717 b537 c493 j435,274 x",
  "j677,534 r501,333 a57 c48 j202,372 u398 j433,623 x",
  "r114,267 t493 a692 c704 m570,382 b149 c83 x",
  "j675,545 r508,342 a103,1 b233 j422,612 u668 x",
  "w103 e54 r132,277 t493 a675 e716 c698 j401,226 e226 m193,85 b207 j339,536 w631 c550 x"
].map(s=>s.split(" "));

function play(g,cmd,wait=0,trace){
  const p=g.p,type=cmd[0],[from,to,flag]=cmd.slice(1).split(",").map(Number);
  const moving=g.floors.find(f=>f.range&&f.origin===(type==="a"?from:to));
  const ring=g.devices.find(d=>d.pendulum&&d.origin===(type==="t"?from:to));
  const lever=g.devices.find(d=>d.origin===from&&DT.switches.includes(d.kind));
  const ladder=g.ladders.find(l=>to?l.carrier===moving&&moving:l.x===from);
  const start=p.floor, rope=p.rope;
  const target=type==="x"?g.goal.x:["a","b","t"].includes(type)?from:to;
  const dir=type==='f'?Math.sign(from-p.x):Math.sign(target-(from&&["j","r","f","m"].includes(type)?from:p.x));
  const airStart=!!rope||type==="b"||(!from&&["m","r"].includes(type));
  let jumped=false,pressed=false,launch=0;
  for(let n=0;n<wait+600;n++){
    if(g.state!=="play"||g.hits)return g.state==="won";
    const k={};
    function steer(x,stop=false){
      const dx=x-p.x;
      const brake=p.vx*Math.abs(p.vx)/(p.floor?(p.floor.kind==="ice"?800:3780):2380);
      const d=stop?dx-brake:dx;
      k.left=d< -2;k.right=d>2;
    }
    if(n<wait){
      if(p.floor?.range&&type==="b")steer(p.floor.a+p.floor.half+dir*(p.floor.half-13),true);
      if(p.rope){
        const sign=Math.sign(rope.omega)||dir;
        k.left=sign<0;k.right=sign>0;
      }
    }else if(type==="x"||type==="w"){
      const x=type==="x"?g.goal.x:from;
      if(type==="w"&&Math.abs(x-p.x)<5)return true;
      steer(x,type!=="x");
    }else if(type==="e"){
      if(lever.on)return true;
      if(Math.abs(p.x-from)<19&&p.floor){
        k.use=lever.kind==="valve"||!pressed;k.usePress=k.use&&!pressed;pressed=k.use;
      }else steer(from,true);
    }else if(type==="c"||type==="u"){
      if(p.floor&&p.floor.row===ladder.row&&Math.abs(p.y-ladder.hi)<20)return true;
      if(p.ladder)k.up=true;
      else if(type==="u"){
        if(!jumped&&Math.abs(from-p.x)>7&&!p.floor?.short)steer(from,true);
        else{
          k.jumpPress=!jumped;k.jump=k.up=true;jumped=true;
          steer(ladder.x,true);
        }
      }else if(Math.abs(from-p.x)<12)k.up=true;
      else steer(from,true);
    }else{
      const grab=type==="t"||type==="r"||type==="f"&&flag;
      if(grab&&p.rope===ring)return true;
      if(!jumped){
        if(airStart||type==="f"&&!p.floor||(p.x-from)*dir>=0){
          if(type!=="f")k.jumpPress=true;
          jumped=true;launch=n;
        }else{
          k.left=dir<0;k.right=dir>0;
        }
      }
      if(jumped){
        if(p.edge){k.up=true}
        else if(n>wait&&p.floor&&(!k.jumpPress)){
          if(grab)return false;
          if(moving&&["m","a"].includes(type))return p.floor===moving;
          return p.floor!==start&&Math.abs(p.x-target)<85&&(type!=="b"||p.y>start.base+20);
        }else{
          k.jump=true;
          if(grab){
            k.use=true;
            if(p.rope===rope&&rope){k.left=dir<0;k.right=dir>0}
            else steer(ring.bx,true);
          }else{
            const goal=moving&&["m","a"].includes(type)?moving.a+moving.half:target;
            if(p.rope){k.left=dir<0;k.right=dir>0}
            else steer(goal,true);
          }
        }
      }
    }
    if(trace)trace(g,k);
    DT.tick(g,k);g.events.length=0;
    if(p.y< -45||p.floor&&p.floor.row<(start?.row??0))return false;
    if(n>launch+180&&jumped&&!p.ladder&&!p.rope&&type!=="u")return false;
    if(n>wait+390&&!p.ladder)return false;
  }
  return false;
}
// Input delays in simulation steps, including time to build swing or wait for traffic.
const delays=[
  [0,0,0,0,0],
  [264,288,0,0,0,0],
  [180,14,196,0,0,0],
  [96,220,0,0,0],
  [0,0,144,0,0,0,0,0],
  [0,0,0,0,0,0],
  [48,220,0,0,0,0],
  [0,0,0,0,0,42],
  [0,0,0,108,0,0],
  [0,0,0,0,0,0,0,0],
  [12,240,0,0,0,0],
  [312,240,0,0,0,0],
  [0,156,42,0,0,0],
  [216,228,144,276,0,0,0],
  [0,192,0,0,0,0,0,0,0],
  [84,236,0,108,0,0],
  [0,132,48,0,0,0,0,0],
  [0,0,0,0,0,0,126,0],
  [48,244,60,84,0,0],
  [0,0,12,68,0,0,0,0,0],
  [0,0,0,108,42,0],
  [108,84,0,0,0,0],
  [108,224,96,0,0,0],
  [0,0,0,0,0,120,0,0],
  [0,0,72,0,24,0,0,0,0],
  [0,48,0,12,156,84,0,0],
  [180,14,200,0,0,0,0,0],
  [84,216,72,0,12,144,0,0],
  [0,192,228,240,0,0,0],
  [0,0,0,228,328,0,0,0,63,276,240,0,0,0,0]
];
function replay(id,mode="campaign",trace){
  const g=DT.create(id,mode);
  for(const [index,cmd] of plans[id].entries()){
    if(!play(g,cmd,delays[id][index],trace))break;
  }
  return g;
}
module.exports={DT,plans,play,delays,replay};

// Browser fixture: send only held keys and their durations. The browser
// derives all button edges itself, including jumps and switch presses.
if(require.main===module){
  const codes={left:"KeyA",right:"KeyD",up:"KeyW",down:"KeyS",jump:"Space",use:"KeyE"};
  const runs=DT.levels.map(L=>{
    const stream=[];
    const g=replay(L.id,"campaign",(_,k)=>{
      const keys=Object.keys(codes).filter(key=>k[key]).map(key=>codes[key]);
      if(stream.length&&String(keys)===String(stream.at(-1).keys))stream.at(-1).steps++;
      else stream.push({keys,steps:1});
    });
    if(g.state!=="won")throw Error(L.name);
    return stream;
  });
  process.stdout.write(JSON.stringify(runs));
}
