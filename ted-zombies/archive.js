// The archive displays the simulation's definitions and the same prop as the press.
(function(R,T){
'use strict';
const $=id=>document.getElementById(id);
const fmt=n=>n.toLocaleString('de-CH',{maximumFractionDigits:2});
const price=n=>n?fmt(n)+' P':'gratis';
R.archive=(found,opts)=>{
  const pick=$('catalog'),category=$('category'),canvas=$('exhibit');
  const camera=new T.PerspectiveCamera(32,1,.05,12),scene=new T.Scene();
  const key=new T.DirectionalLight('#ffe3bd',2.22);key.position.set(-3,5,2);
  const rim=new T.DirectionalLight('#99ccff',2.35);rim.position.set(1,3,-2);
  scene.add(key,rim,new T.HemisphereLight('#d2e6ff','#8a7565',1.75));
  let display,item,level=0,exhibit,yaw=1.34,pitch=.12,drag,dirty=true;
  const stages=R.stages.map((name,i)=>{
    const b=document.createElement('button');b.textContent=name;
    b.style.setProperty('--tier',R.tierColors[i]);
    b.onclick=()=>{level=i;update()};
    $('grade').append(b);return b;
  });
  function update(){
    item=R.gear[+pick.value];
    const g=item,v=g.levels[level],wall=R.sites.find(s=>s.kind==='wall'&&s.id===g.id);

    $('folio').textContent=String(pick.selectedIndex+1).padStart(2,'0')+' / '+pick.length;
    $('className').textContent=R.families[g.family]+'  ·  '+(g.rare?'Selten  ·  ':'')+(g.starter?'Startwaffe':found.has(g.id)?'Entdeckt':'Noch nicht gefunden');
    $('propName').textContent=R.displayName({id:g.id,level});
    $('propInfo').textContent=(g.wall?g.model+' · ':'')+(level?g.name+' in Serie · ':'')+g.description;
    const mode=v.single?'Einzeln':g.burst?g.burst+'er-Folge':g.id===44?'Repetierer':'Automatisch';
    $('values').replaceChildren();
    for(const [title,n] of [['Magazin',v.cap],['Reserve',v.stock],['Grundschaden',fmt(v.damage)],['Takt',fmt(v.interval*1000)+' ms'],['Laden',fmt(g.load)+' s'],[g.id===15||g.id===17?'Radius':'Reichweite',fmt(v.reach)+' m']]){
      const dt=document.createElement('dt'),dd=document.createElement('dd');
      dt.textContent=title;dd.textContent=n;$('values').append(dt,dd);
    }
    const desc=level?price(R.upgradePrices[level-1])+' · '+v.effect:
      mode+(g.pellets>1?' · '+g.pellets+' Pellets · volle Wirkung bis '+g.near+' m':'')+' · '+fmt(100*g.speed)+' % Tempo';
    $('specialty').textContent=desc+' · '+g.feel.label+' · Anlegen '+g.feel.aimMs+' ms';$('specialty').style.color=R.tierColors[level];
    $('source').textContent=(wall?R.rooms[wall.r]+' · Wand '+price(g.cost):'Filmkiste · '+price(R.boxPrice)+' je Ziehung')+
      '  /  Munition '+price(g.refill)+(wall?' an der Wand':' an der Kasse');
    stages.forEach((b,i)=>b.setAttribute('aria-pressed',i===level));
    dirty=true;
  }
  function populate(){
    const classic=category.value==='classic';
    pick.replaceChildren();
    R.families.forEach((label,i)=>{
      const group=document.createElement('optgroup');group.label=label;
      for(const g of R.gear.filter(g=>g.classic===classic&&g.family===i))
        group.append(new Option(g.wall?g.model+' · '+g.name:g.name,g.id));
      if(group.children.length)pick.append(group);
    });
    reset();
  }
  function reset(){yaw=1.34;pitch=.12;update()}
  function step(n){pick.selectedIndex=(pick.selectedIndex+n+pick.length)%pick.length;reset()}
  $('prevProp').onclick=()=>step(-1);$('nextProp').onclick=()=>step(1);
  pick.onchange=reset;category.onchange=populate;
  canvas.onpointerdown=e=>{
    drag={x:e.clientX,y:e.clientY,yaw,pitch};canvas.setPointerCapture(e.pointerId);
  };
  canvas.onlostpointercapture=()=>{drag=null};
  canvas.onpointermove=e=>{
    if(!drag)return;
    yaw=drag.yaw+(e.clientX-drag.x)*.012;
    pitch=R.clamp(drag.pitch+(e.clientY-drag.y)*.011,-1.38,1.38);dirty=true;
  };
  canvas.onkeydown=e=>{
    if(e.key==='ArrowLeft'||e.key==='ArrowRight'){
      e.preventDefault();yaw+=e.key==='ArrowLeft'?-.23:.23;dirty=true;
    }
  };
  function show(){
    if(!display){
      display=R.createDisplay(canvas,{antialias:true,alpha:true});
      display.renderer.setPixelRatio(Math.min(2,devicePixelRatio));populate();
    }else update();
  }
  function render(t){
    const w=canvas.clientWidth,h=canvas.clientHeight;
    if(!display||!w||!h)return;
    const {renderer}=display,ratio=renderer.getPixelRatio();
    if(canvas.width!==Math.floor(w*ratio)||canvas.height!==Math.floor(h*ratio)){
      renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix();dirty=true;
    }
    if(!dirty&&(opts.reduce||level<2))return;
    const next=R.collection().prop.preview(item.id,'archive',level,t,opts.reduce);
    if(exhibit!==next){exhibit?.removeFromParent();scene.add(next);exhibit=next}
    const radius=Math.max(item.classic?2.46:2.72,3.91/camera.aspect);
    camera.position.set(radius*Math.sin(yaw)*Math.cos(pitch),radius*Math.sin(pitch),radius*Math.cos(yaw)*Math.cos(pitch));
    camera.lookAt(0,0,0);renderer.render(scene,camera);display.present();dirty=false;
  }
  return {show,render};
};
})(Rex,THREE);
