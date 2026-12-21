/* The projectionist's measurement sheet. All readings come from RangeMatch.
   Overlay markers are drawn in CSS pixels after the two cameras have rendered. */
(function(R){
'use strict';
const $=id=>document.getElementById(id);
const text=(id,value)=>{if($(id).textContent!==value)$(id).textContent=value};
const amber='#ffbd63',mint='#7aeadd';
const phases={grip:'Greifen',release:'Entnahme',openLid:'Deckel auf',seat:'Einsetzen',
  shell:'Patrone',gripLid:'Deckel',rack:'Verschluss',check:'Prüfen',closeLid:'Deckel zu',
  close:'Schliessen',ready:'Bereit'};
const name=g=>g.model||g.name;
const rate=s=>s.shots?Math.round(100*s.hits/s.shots)+' %':'–';
const caption=s=>name(R.gear[s.id])+' · '+R.stages[s.level]+'\n'+s.hits+'/'+s.shots+' Treffer · '+rate(s)+' · '+s.heads+' Kopf · '+s.peak.toFixed(2)+'°';
const mark=(g,x,y,r,color,solid=false)=>{
  g.beginPath();g.arc(x,y,r,0,Math.PI*2);
  if(solid){g.fillStyle=color;g.fill()}else{g.strokeStyle=color;g.stroke()}
};
function path(g,trace,x,y,scale,color){
  let start=true;
  g.strokeStyle=color;g.beginPath();
  for(const p of trace){
    if(!p){start=true;continue}
    if(start)g.moveTo(x,y);
    g.lineTo(x+scale*p.x,y-scale*p.y);start=false;
  }
  g.stroke();
}
function plot(current,ref){
  const g=$('rangePlot').getContext('2d');
  g.clearRect(0,0,640,276);
  g.lineWidth=1;g.font='bold 21px monospace';g.fillStyle='#dbc9ad';g.textAlign='center';
  let limit=.5;
  for(const s of [ref,current])if(s){
    limit=Math.max(limit,Math.ceil(2*s.peak)/2);
    for(const p of s.points)limit=Math.max(limit,Math.ceil(2*Math.hypot(p.x,p.y))/2);
  }
  for(const x of [160,480]){
    g.fillText(x===160?'RÜCKSTOSS':'TREFFER',x,25);
    for(const r of [28,56,84,112])mark(g,x,152,r,'#a3b7ac70');
    g.beginPath();g.moveTo(x-120,152);g.lineTo(x+120,152);
    g.moveTo(x,40);g.lineTo(x,264);g.stroke();
  }
  g.lineWidth=3;
  for(const s of [ref,current])if(s){
    const color=s===ref?mint:amber;
    path(g,s.trace,160,152,112/limit,color);
    for(const p of s.points)mark(g,480+p.x*112/limit,152-p.y*112/limit,p.head?7:5,color,s===current);
  }
  text('rangeLegend','Aussenring '+limit+'° · Ausschlag zur Eingabe. Punkte zeigen direkte Kontakte. Grosse Punkte markieren Köpfe.');
}
R.rangeBooth=function(resume,menu){
  const gun=$('rangeGun'),tier=$('rangeTier'),distance=$('rangeDistance');
  const move=$('rangeMove'),slow=$('rangeSlow'),info=$('rangeInfo'),overlay=$('rangeOverlay');
  const g=overlay.getContext('2d');
  let match,vector,frames=0,elapsed=0,fps=0;
  for(const [i,family] of R.families.entries()){
    const group=document.createElement('optgroup');group.label=family;
    for(const model of R.gear.filter(v=>v.family===i)){
      const title=model.model&&model.model!==model.name?model.model+' · '+model.name:model.name;
      group.append(new Option(title,model.id));
    }
    gun.append(group);
  }
  R.stages.forEach((stage,i)=>tier.add(new Option(stage,i)));
  function refresh(){
    const m=match,s=m.measurement;
    gun.value=m.item.id;tier.value=m.item.level;tier.disabled=!!m.reload;
    distance.value=m.distance;move.checked=m.moving;slow.checked=m.slowMotion;info.checked=m.instruments;
    text('rangeCurrent',caption(s));text('rangeRef',m.reference?caption(m.reference):'Reihe merken, dann Waffe oder Stufe wechseln.');
    text('rangeGroup','Gruppe '+(m.group+1)+'/12 ›');
    $('rangePin').disabled=!s.shots;
    plot(s,m.reference);
  }
  gun.onchange=()=>{match.select(+gun.value);refresh()};
  tier.onchange=()=>{match.use(+tier.value);refresh()};
  distance.onchange=move.onchange=()=>{match.setupTargets(+distance.value,move.checked);refresh()};
  slow.onchange=()=>{match.slowMotion=slow.checked};
  info.onchange=()=>{match.instruments=info.checked};
  $('rangeGroup').onclick=()=>{match.skip();refresh()};
  $('rangeHome').onclick=()=>{match.resetPosition();resume()};
  $('rangePin').onclick=()=>{match.pin();refresh()};
  $('rangeClear').onclick=()=>{match.resetMeasurement();refresh()};
  $('rangeExit').onclick=menu;$('rangeResume').onclick=$('rangeContinue').onclick=resume;
  return {
    activate(active){
      document.body.classList.toggle('testing',active);
      $('rangePause').hidden=!active;
      text('mapButton',active?'Test · M':'M');
      $('mapButton').setAttribute('aria-label',active?'Waffentest einstellen':'Karte öffnen');
      $('action').setAttribute('aria-label',active?'Nächste Stufe':'Aktion');
      text('action',active?'↑':'E');
      overlay.hidden=true;match=null;frames=elapsed=fps=0;
    },
    open(m,touch){
      match=m;
      const help=touch?'⇄ wechselt die Waffe, ↑ die Stufe. Tippe auf ⊕ zum Zielen, halte ◎ für Dauerfeuer. R lädt nach.':
        '1–4 und Q wechseln die Waffe, N die Gruppe und E die Stufe. Mit C zielen, mit R nachladen. M öffnet diese Tafel.';
      text('rangeHelp',help+' Ein Stufenwechsel ist nach dem Nachladen wieder möglich.');
      refresh();
    },
    hud(m,touch){
      const s=m.measurement;
      text('zone','Waffentest'+(m.slowMotion?' · ¼×':''));
      text('mission',s.hits+'/'+s.shots+' Treffer · '+rate(s));
      text('signal',touch?'⇄ Waffe · ↑ Stufe':'1–4 Waffe · E Stufe · N Gruppe');
      text('reserve',' / ∞');
      text('slotinfo','Gruppe '+(m.group+1)+'/12 · Platz '+(m.slot+1)+'/4');
    },
    draw(m,world,dt){
      overlay.hidden=!m.instruments;
      if(!m.instruments)return;
      if((elapsed+=dt)>.45){fps=Math.round((frames+1)/elapsed);frames=elapsed=0}else frames++;
      const w=innerWidth,h=innerHeight;
      if(overlay.width!==w||overlay.height!==h){overlay.width=w;overlay.height=h}
      g.clearRect(0,0,w,h);
      const offset=world.aimOffset,x=(1+(offset?.x||0))*w/2,y=(1-(offset?.y||0))*h/2;
      const radius=Math.max(1,m.spread*h/(2*Math.tan(world.camera.fov*Math.PI/360)));
      g.lineWidth=1.5;
      mark(g,x,y,radius,'#95fff6b0');mark(g,x,y,2,mint,true);
      vector??=new THREE.Vector3();
      const muzzle=world.prop.motion.latest?.left&&m.item.id===0&&m.item.plus?world.prop.left:world.prop.right;
      muzzle.getWorldPosition(vector).project(world.handCam);
      if(Math.abs(vector.z)<1)mark(g,(1+vector.x)*w/2,(1-vector.y)*h/2,6,amber);
      for(const q of m.marks){
        vector.copy(q).project(world.camera);
        if(Math.abs(vector.z)<1)mark(g,(1+vector.x)*w/2,(1-vector.y)*h/2,4,'#ff7352',true);
      }
      const box=$('location').getBoundingClientRect(),left=box.left,top=box.bottom+4;
      const beat=m.reload&&m.loadPlan.beats[m.loadStep-1];
      const phase=m.reload?(phases[beat?.action]||'Laden')+' '+Math.round((1-m.reload/m.reloadDuration)*100)+' %':
        m.aim>.9?'Visier':'Hüfte';
      const nearest=Math.min(...m.enemies.map(e=>R.dist(e,m.player)));
      const label=(fps||'–')+' FPS · '+(isFinite(nearest)?nearest.toFixed(1)+' m':'–')+' · '+phase;
      g.font='bold 12px monospace';g.fillStyle='#060b10ba';
      g.fillRect(left,top,g.measureText(label).width+14,22);
      g.fillStyle='#ffe9c7';g.fillText(label,left+7,top+15);
      const edge=Math.min(96,h*.21);
      g.fillStyle='#060b10ba';g.fillRect(left,top+24,edge,edge);
      const cx=left+edge/2,cy=top+24+edge/2;
      mark(g,cx,cy,edge*.45,'#e0ded483');
      if(m.reference)path(g,m.reference.trace,cx,cy,edge*.1125,mint);
      path(g,m.measurement.trace,cx,cy,edge*.1125,amber);
    }
  };
};
})(Rex);
