import {clear,eyes,add,vec,clamp,dist} from './space.js'
const T=globalThis.THREE,W=208,H=123
export function contactStrip(renderer,scene,cast,main,audio){
 const strip=document.getElementById('strip'),cam=new T.PerspectiveCamera(43,W/H,.035,52)
 const target=new T.WebGLRenderTarget(W,H,{depthBuffer:true})
 target.texture.colorSpace=T.SRGBColorSpace
 const pixels=new Uint8Array(W*H*4),data=new ImageData(W,H)
 const memory=new Map(),effects=scene.getObjectByName('Druckfarbe und Hülsen')
 let last=-1,sequence=null,rare=-5
 function reset(){memory.clear();last=-1;sequence=null;rare=-5;strip.replaceChildren();strip.hidden=true}
 function start(s,e,opt){
  if(opt.strip==='off')return
  if(sequence&&!e.boss&&s.t-sequence.start<1.1){
   sequence.count++;strip.dataset.count='×'+sequence.count;return
  }
  const multi=(e.special&&s.t-rare>=1.5||e.boss)&&opt.strip==='full'
  if(multi)rare=s.t
  const saved=memory.get(e.target)||[]
  const before=saved.find(q=>q.time>s.t-.22&&q.time<s.t)
  const enemy={...s.enemies[e.target]}
  sequence={start:s.t,e,count:1,multi,index:0,before:before||{enemy:{...enemy,dead:-1,hp:10,hit:-4},time:s.t-.1},enemy}
  strip.replaceChildren();strip.dataset.count='';strip.hidden=false;strip.className=multi?'triple':'single';audio.play('camera')
 }
 function capture(s,seq,i,opt){
  const e=seq.e,r=cast.rigs[e.target],now=s.enemies[e.target],at=i===0?seq.before.enemy:i===1?seq.enemy:now
  const visible=r.root.visible;r.root.visible=true
  cast.pose(r,at,i===0?seq.before.time:i===1?seq.start+.065:s.t)
  const falling=i===2&&at.fallFrom>at.y+.19
  const y=i===0?(e.boss?1.7:1.43):i===1?clamp(e.at.y-at.y,.33,1.82):falling?.95:.69
  const focus={x:at.x,y:at.y+y,z:at.z},look=eyes(s.p)
  const a=Math.atan2(look.x-at.x,at.z-look.z),d=i===0?(e.boss?2.14:1.66):i===1?(e.boss?2.64:2.09):4.5
  let pos=add(focus,vec(a+[-.38,.33,-.64][i]),d)
  pos.y+=i===2?1.74:i===1?-.19:.12
  if(falling){
   // Für die Totale von der freien Seite der Kante hinaufsehen.
   for(const offset of [.62,-.62,0,1.32,-1.32]){
    const side=add(focus,vec(at.fall+offset),3.68)
    side.y=at.y+.68
    if(clear(s,focus,side,.02)&&clear(s,{...focus,y:at.y+1.52},side,.02)){pos=side;break}
   }
  }
  if(!clear(s,focus,pos,.02))pos=add(focus,vec(a),Math.min(d,dist(look,focus)))
  if(!clear(s,focus,pos,.04))pos=look
  cam.position.copy(pos);cam.lookAt(focus.x,focus.y,focus.z)
  const canvas=document.createElement('canvas');canvas.width=W;canvas.height=H
  const ctx=canvas.getContext('2d')
  if(opt.low&&i>0){
   const point=new T.Vector3(focus.x,focus.y,focus.z).project(main)
   const src=renderer.domElement,h=src.height*.54,w=h*W/H
   if(Math.abs(point.x)<1&&Math.abs(point.y)<1&&point.z<1){
    ctx.drawImage(src,clamp((point.x+1)*src.width*.5-w/2,0,src.width-w),clamp((1-point.y)*src.height*.5-h/2,0,src.height-h),w,h,0,0,W,H)
   }else renderPanel()
  }else renderPanel()
  function renderPanel(){
   const saved=renderer.getRenderTarget()
   const visibleFX=effects?.visible,arm=r.limbs[0].arm
   const armVisible=arm.visible
   if(i===0){if(effects)effects.visible=false;arm.visible=true}
   try{
    renderer.setRenderTarget(target);renderer.render(scene,cam);renderer.readRenderTargetPixels(target,0,0,W,H,pixels)
   }finally{
    if(effects)effects.visible=visibleFX
    arm.visible=armVisible;renderer.setRenderTarget(saved)
   }
   for(let n=0;n<H;n++)data.data.set(pixels.subarray((H-1-n)*4*W,(H-n)*4*W),n*W*4)
   ctx.putImageData(data,0,0)
  }
  cast.pose(r,now,s.t);r.root.visible=visible
  const word=e.ko?'Z Z Z':e.press?'ABGELEHNT':e.id==='bow'?'SIRR':e.id==='roll'?'RUMMS':e.id==='pump'?'KRAK':e.boss?'SCHLUSS':'PAK'
  if(i===1||!seq.multi){
   ctx.save();ctx.translate(W*.68,H*.78);ctx.rotate(-.14);ctx.font='30px Block';ctx.lineWidth=5;ctx.strokeStyle='#fffbed';ctx.strokeText(word,-15,0,77)
   ctx.fillStyle=opt.gore==='off'||e.ko?'#0b544e':'#c12223';ctx.fillText(word,-15,0,77);ctx.restore()
  }
  ctx.fillStyle='#121315';ctx.fillRect(0,0,30,21);ctx.font='17px Block';ctx.fillStyle='#fffbea';ctx.fillText('0'+(i+1),7,16)
  ctx.save();ctx.translate(7,100);ctx.fillStyle='#f5f0de';ctx.fillRect(-4,-6,61,27);ctx.fillStyle='#1c1a19'
  if(e.id==='bow'){ctx.fillRect(2,4,48,3);ctx.strokeStyle='#111';ctx.lineWidth=3;ctx.beginPath();ctx.arc(20,5,13,-1.4,1.4);ctx.stroke()}
  else if(e.ko){ctx.font='20px Block';ctx.fillText('GRIFF',1,14)}
  else{ctx.fillRect(2,2,['mp','rifle','pump','carbine'].includes(e.id)?49:32,6);ctx.fillRect(7,7,7,11);if(e.id==='revolver')ctx.fillRect(11,-1,12,12);if(e.id==='mp')ctx.fillRect(21,5,6,14)}
  ctx.restore()
  if(innerWidth<760||innerHeight<470)strip.replaceChildren()
  strip.append(canvas)
 }
 function render(s,opt){
  if(s.t-last>.047){
   for(const e of s.enemies){
    if(!cast.rigs[e.id].root.visible||e.hp<=0)continue
    const list=memory.get(e.id)||[]
    list.push({time:s.t,enemy:{...e}});while(list.length&&list[0].time<s.t-.31)list.shift()
    memory.set(e.id,list)
   }
   last=s.t
  }
  if(!sequence)return
  const q=sequence,age=s.t-q.start
  if(age>=1.16||s.mode!=='play'||opt.strip==='off'){strip.hidden=true;sequence=null;return}
  if(age>.89&&!q.out){q.out=true;audio.play('paper')}
  strip.style.transform='translate(-50%,'+(-130*clamp((age-.91)/.24))+'%)'
  if(q.index<(q.multi?3:1)&&age>=[0,.095,.24][q.index])capture(s,q,q.index++,opt)
 }
 return {start,render,reset}
}
