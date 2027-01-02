"use strict";
(() => {
  const {levels,worlds,create,tick,render,step,powers,audio}=DT;
  const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
  const home=$("#home"), game=$("#game"), panel=$("#panel"), key="donkey-ted.v1";
  const icon=name=>'<svg aria-hidden="true"><use href="#'+name+'"/></svg>';
  const modes={campaign:"Kampagne",arcade:"Arcade",automat:"Automat",endless:"Endlos",time:"Zeitrennen",rush:"Boss-Rush"};
  const store={lastScore:0,highScore:0,music:true,fx:true,talk:true,muted:false,stars:{},best:{},race:{},scores:{}};
  let saved=true;
  try{
    const read=JSON.parse(localStorage.getItem(key));
    if(read){
      for(const prop in store)if(typeof read[prop]===typeof store[prop]&&read[prop]!=null)store[prop]=read[prop];
      for(const [id,count] of Object.entries(store.stars))if(!Number.isInteger(count)||count<0||count>3)delete store.stars[id];
    }
  }catch{saved=false}
  function save(){
    try{localStorage.setItem(key,JSON.stringify(store));saved=true}catch{saved=false}
  }
  const number=L=>(L.world+1)+"–"+(L.id%5+1);
  const stamp=s=>Number.isFinite(s)&&s>0?s.toFixed(2).replace(".",",")+" s":"–";
  const pads=s=>String(s).padStart(2,"0");
  const unlocked=()=>{const k=levels.findIndex(l=>!store.stars[l.id]);return k<0?30:k};
  const total=()=>levels.reduce((n,l)=>n+(store.stars[l.id]||0),0);
  const warning=()=>saved?"":'<p class="detail">Speichern blockiert. Rekorde gelten in diesem Tab.</p>';
  const button=(label,act,cls="")=>'<button class="'+cls+'" data-act="'+act+'">'+label+'</button>';
  const tips='<p class="detail">A/D oder ← → laufen · W/S oder ↑ ↓ klettern · Leertaste springen · E benutzen · Esc pausieren · R Neustart in Kampagne und Zeitrennen</p>';
  const story="Lara hat Teds letzte Futterdose versteckt. Jetzt sitzt sie mit ihm ganz oben auf der Baustelle fest. Bring sie runter, Martin!";
  let g=null,playing=false,last=0,acc=0,worldPage=0,view="",context="",resultAt=0;
  const held=new Set(),touches=new Map();
  let jumpPress=false,usePress=false;
  function clear(){
    held.clear();touches.clear();jumpPress=usePress=false;
    $$("[data-key]").forEach(b=>b.classList.remove("pressed"));
  }
  function sound(name){if(store.fx&&!store.muted)audio.play(name)}
  const scoreText=n=>String(n).padStart(6,"0");
  function highScore(){
    return Math.max(0,store.highScore,...Object.values(store.scores).filter(Number.isFinite));
  }
  function sync(){
    $("#record").textContent=scoreText(highScore());
    $("#lastGame").textContent=scoreText(store.lastScore);
    $("#audio").innerHTML=icon(store.muted?"mute":"sound");
    $("#audio").setAttribute("aria-label",store.muted?"Ton einschalten":"Ton ausschalten");
    const b=$('[data-mode="rush"]'),lock=unlocked()<30;
    b.classList.toggle("locked",lock);b.innerHTML="Boss-Rush"+(lock?icon("lock"):"");
  }
  function show(title,body,line=""){
    panel.innerHTML=(line?'<div class="eyebrow">'+line+'</div>':"")+'<h2 id="heading">'+title+"</h2>"+body;
    if(!panel.open)panel.showModal();panel.scrollTop=0;
    (panel.querySelector(".primary,.selected")||panel.querySelector("button:not(:disabled)"))?.focus({preventScroll:true});
  }
  function backHome(){
    panel.close();playing=false;g=null;game.hidden=true;home.hidden=false;clear();sync();
  }
  function pick(mode,page){
    view=mode;worldPage=DT.clamp(page,0,5);
    const records=mode==="records",campaign=mode==="campaign";
    let body='<div class="pages"><button aria-label="Vorige Welt" data-act="prev" '+(worldPage===0?"disabled":"")+'>'+icon("arrow")+
      '</button><strong>'+worlds[worldPage].name+'</strong><button aria-label="Nächste Welt" data-act="more" '+(worldPage===5?"disabled":"")+'><span style="display:flex;transform:rotate(180deg)">'+icon("arrow")+'</span></button></div>';
    if(campaign&&worldPage===0&&unlocked()===0)body+="<p>"+story+"</p>";
    if(records)body+='<p class="detail">Kampagne und Zeitrennen · '+total()+' von 90 Pfoten</p>';
    if(mode==="time")body+="<p>Freie Levelwahl. Ein Treffer beendet den Lauf.</p>";
    body+='<div class="stack">';
    for(const L of levels.slice(worldPage*5,worldPage*5+5)){
      const id=L.id,locked=campaign&&id>unlocked();
      const sub=records?stamp(store.best[id])+" / "+stamp(store.race[id]):mode==="time"?stamp(store.race[id]):
        (store.stars[id]?icon("paw").repeat(store.stars[id]):locked?icon("lock"):L.boss?"Boss":"Start");
      const tag=records?"div":"button";
      body+='<'+tag+' class="entry '+(campaign&&id===unlocked()?"selected":"")+'" '+(locked?"disabled":"")+
        ' data-act="level-'+id+'">'+number(L)+'<b>'+L.name+'</b><small>'+sub+'</small></'+tag+'>';
    }
    body+="</div>";
    if(records)body+='<div class="stats">'+["arcade","automat","endless","rush"].map(m=>'<div>'+modes[m]+'<b>'+(store.scores[m]||0)+'</b></div>').join("")+'</div>';
    const footer=campaign?'<p class="detail">Je eine Pfote fürs Ziel, für alle Dosen und für einen fehlerfreien Lauf in der Zielzeit.</p>':"";
    show(records?"Rekorde":modes[mode],body+footer+warning()+'<div class="stack">'+button("Zurück","home","dark")+"</div>","Welt "+(worldPage+1)+" / 6");
  }
  function settings(from){
    context=from;
    const entries=[["music","Musik & Umgebung"],["fx","Geräusche"],["talk","Kommentare"]];
    const body=entries.map(([k,label])=>'<div class="setting">'+label+button(store[k]?"Ein":"Aus","toggle-"+k,store[k]?"primary":"")+"</div>").join("");
    show("Einstellungen",'<div class="stack">'+body+button("Steuerung & Spielregeln","help")+button("Zurück","return","dark")+"</div>"+warning());
  }
  function help(){
    show("So geht’s",tips+"<p>Springe mit kurzem oder langem Tastendruck. Laufe im Fallen an eine Kante und zieh dich mit ↑ hoch. Spring zum Ring und halte E. Schwing mit ← und → in Bewegungsrichtung. Spring kurz nach dem tiefsten Punkt ab und halte E für den nächsten Ring.</p>"+
      "<p>Auf dem Handy kannst du mehrere Tasten gleichzeitig halten. Bei Schaltern erscheint eine Aktion. Drücke E am Schalter, halte es am Ventil. Spring mit ↑ an eine hängende Leiter. Die grüne Flagge sichert deinen Standort bis zum nächsten Neustart.</p>"+
      "<p>Eine goldene Dose bringt 500 Punkte, ein knapper Sprung 125. Burger schützen einmal, Helme gegen fallende Teile. Hammer räumen den Weg frei, Energydrinks machen schneller und Federstiefel erhöhen den Sprung.</p>"+
      '<div class="stack">'+button("Zurück","settings","dark")+"</div>");
  }
  function start(id,mode,round=0,lives,score=0){
    resultAt=0;
    clear();panel.close();home.hidden=true;game.hidden=false;
    g=create(id,mode,round,lives??(mode==="time"?1:3),score);
    playing=true;last=performance.now();acc=0;
    $("#level").innerHTML="<small>"+modes[mode]+" <b>"+number(g.L)+"</b></small><span>"+g.L.name+"</span>";
    hud();render(g,0);
  }
  function pause(){
    if(!g||g.state!=="play")return;
    playing=false;clear();context="pause";
    show("Pause","<p>"+g.L.hint+"</p>"+tips+'<div class="stack">'+button("Weiter","resume","primary")+
      button(g.mode==="campaign"||g.mode==="time"?"Level neu starten":"Lauf neu starten","retry")+
      button("Einstellungen","settings")+button("Hauptmenü","home","dark")+"</div>",number(g.L)+" · "+g.L.name);
  }
  function resume(){
    panel.close();clear();last=performance.now();acc=0;playing=true;
  }
  function after(g){
    if(g.mode==="time")return null;
    if(g.mode==="endless")return (g.L.id+1)%30;
    if(g.L.id===29)return null;
    return g.L.id+(g.mode==="rush"?5:1);
  }
  function finish(){
    playing=false;clear();const won=g.state==="won",id=g.L.id,m=g.mode;
    const list=m==="campaign"||m==="time",table=m==="time"?store.race:store.best;
    const record=won&&list&&(!table[id]||g.time<table[id]);
    if(won){
      if(m==="campaign")store.stars[id]=Math.max(store.stars[id]||0,g.rating);
      if(record)table[id]=g.time;
    }
    if(!list)store.scores[m]=Math.max(store.scores[m]||0,g.score);
    store.lastScore=g.score;store.highScore=Math.max(highScore(),g.score);
    save();sync();
    const next=after(g),finale=won&&id===29&&m!=="endless"&&m!=="time";
    const headline=finale?"Lara gerettet!":won?(m==="time"?"Im Ziel!":"Etappe geschafft!"):(g.left<=0?"Zeit abgelaufen!":"Ted gewinnt!");
    const rating=won?'<div class="rating">'+[1,2,3].map(i=>'<span class="'+(g.rating<i?"off":"")+'">'+icon("paw")+"</span>").join("")+"</div>":"";
    const stats='<div class="stats"><div>Zeit<b>'+stamp(g.time)+'</b></div><div>Dosen<b>'+g.gold+' / 3</b></div><div>Punkte<b>'+g.score+"</b></div></div>";
    let text=finale?"Lara zieht die Dose aus der Jacke. Ted schnurrt. Martin nimmt den Lift.":
      won?g.speech.text:"Teds Tipp für den nächsten Versuch";
    if(finale&&m==="campaign")text+=" Boss-Rush ist jetzt offen.";
    const note=won?"Zielzeit "+g.L.par+" s · "+g.hits+" Treffer":g.L.hint;
    const cont=won&&next!==null;
    const choices=(cont?button("Weiter · "+levels[next].name,"next","primary"):"")+
      button(list?"Noch einmal":"Neuer Lauf","retry",cont?"":"primary")+
      (list?button("Levelwahl","list"):"")+button("Hauptmenü","home","dark");
    show(headline,rating+"<p>"+text+"</p>"+stats+'<p class="detail">'+(record?"Persönliche Bestzeit! · ":"")+note+"</p>"+warning()+
      '<div class="stack">'+choices+"</div>",modes[m]+" · "+number(g.L));
  }
  function selectMode(mode){
    if(mode==="campaign"||mode==="time"){pick(mode,mode==="campaign"?Math.floor(Math.min(29,unlocked())/5):0);return}
    if(mode==="rush"&&unlocked()<30){
      show("Boss-Rush","<p>Schliesse die Kampagne ab, um alle sechs Bosse hintereinander herauszufordern.</p><p>"+unlocked()+' / 30 Level</p><div class="stack">'+button("Zurück","home","dark")+"</div>");return;
    }
    const desc={rush:"Sechs Bosse, drei Leben. Jede Maschine hat ihren eigenen Schalter.",arcade:"Drei Leben für alle 30 Level. Jeder Treffer zählt bis zum Ende des Laufs.",endless:"Drei Leben. Ted wird mit jeder Etappe schneller. Wie weit kommst du?"};
    view=mode;
    show(modes[mode],"<p>"+desc[mode]+"</p>"+tips+'<div class="stack">'+button("Start","begin","primary")+(mode==="arcade"?button("Automat · Mit Hammer kein Sprung und keine Leiter","automat"):"")+button("Zurück","home","dark")+"</div>");
  }
  document.addEventListener("click",e=>{
    const b=e.target.closest("button");if(!b||b.dataset.key)return;
    audio.unlock();sound("click");
    if(b.dataset.mode)return selectMode(b.dataset.mode);
    if(b.dataset.panel==="records")return pick("records",0);
    if(b.dataset.panel==="settings")return settings("home");
    if(b.id==="audio"){store.muted=!store.muted;save();sync();return}
    if(b.id==="expandBtn"){
      const promise=document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen();
      promise.catch(()=>{b.hidden=true});return;
    }
    if(b.id==="pause")return pause();
    const a=b.dataset.act||"";
    if(a.startsWith("level-"))return start(Number(a.slice(6)),view);
    if(a.startsWith("toggle-")){
      const k=a.slice(7);store[k]=!store[k];if(store[k]&&k!=="talk")store.muted=false;
      save();sync();settings(context);return;
    }
    switch(a){
      case "home":backHome();break;
      case "prev":pick(view,worldPage-1);break;
      case "more":pick(view,worldPage+1);break;
      case "list":pick(g.mode,g.L.world);break;
      case "automat":start(0,"automat");break;
      case "begin":start(view==="rush"?4:0,view);break;
      case "settings":settings(context);break;
      case "return":context==="pause"?pause():backHome();break;
      case "help":help();break;
      case "resume":resume();break;
      case "next":start(after(g),g.mode,g.round+1,g.mode==="campaign"?3:g.lives,g.score);break;
      case "retry":start(["arcade","automat","endless"].includes(g.mode)?0:g.mode==="rush"?4:g.L.id,g.mode);break;
    }
  });
  panel.addEventListener("cancel",e=>{
    e.preventDefault();if(g?.state==="play")resume();else backHome();
  });
  const codes={KeyA:"left",KeyD:"right",KeyW:"up",KeyS:"down",ArrowLeft:"left",ArrowRight:"right",ArrowUp:"up",ArrowDown:"down",Space:"jump",KeyE:"use"};
  function press(k){if(k==="jump")jumpPress=true;if(k==="use")usePress=true}
  const choices=$$(".choices button");
  function highlight(button){
    for(const b of choices)b.classList.toggle("active",b===button);
  }
  for(const b of choices){
    b.addEventListener("focus",()=>highlight(b));
    b.addEventListener("pointerenter",()=>highlight(b));
  }
  function menuKey(e){
    const dialog=panel.open;
    if(!dialog&&home.hidden)return;
    const list=dialog?[...panel.querySelectorAll("button:not(:disabled)")]:choices;
    const index=list.findIndex(b=>dialog?b===document.activeElement:b.classList.contains("active"));
    if(!dialog&&e.code==="Enter"&&!document.activeElement.closest("nav")){
      e.preventDefault();if(!e.repeat)list[Math.max(0,index)].click();
    }
    if(dialog && ["ArrowLeft","ArrowRight"].includes(e.code) && panel.querySelector(".pages")){
      e.preventDefault();panel.querySelector(e.code==="ArrowLeft"?"[data-act=prev]":"[data-act=more]").click();
    }else if(["ArrowUp","ArrowDown","KeyW","KeyS"].includes(e.code)){
      e.preventDefault();
      const dir=["ArrowUp","KeyW"].includes(e.code)?-1:1;
      list[(index+dir+list.length)%list.length]?.focus();
      sound("click");
    }
  }
  window.addEventListener("keydown",e=>{
    if(e.code==="KeyR"&&!e.repeat&&g&&!panel.open&&["campaign","time"].includes(g.mode)){
      e.preventDefault();if(g.state==="won")return;
      if(g.state==="lost")finish();
      start(g.L.id,g.mode);return;
    }
    if(!playing){menuKey(e);return}
    if(e.code==="Escape"){e.preventDefault();if(!e.repeat)pause();return}
    if(!codes[e.code])return;
    e.preventDefault();
    if(!e.repeat){held.add(e.code);press(codes[e.code])}
  });
  window.addEventListener("keyup",e=>held.delete(e.code));
  for(const b of $$("[data-key]")){
    b.oncontextmenu=e=>e.preventDefault();
    b.onpointerdown=e=>{
      if(!playing)return;
      e.preventDefault();b.setPointerCapture(e.pointerId);
      const k=b.dataset.key;touches.set(e.pointerId,k);press(k);b.classList.add("pressed");
    };
    b.onpointerup=b.onpointercancel=b.onlostpointercapture=e=>{
      touches.delete(e.pointerId);
      if(![...touches.values()].includes(b.dataset.key))b.classList.remove("pressed");
    };
  }
  window.addEventListener("blur",()=>{if(playing)pause()});
  document.addEventListener("visibilitychange",()=>{if(document.hidden&&playing)pause()});
  function content(selector,str){
    const el=$(selector);if(el.textContent!==str)el.textContent=str;
  }
  function hud(){
    const {L,p,time,left}=g;
    if($("#life").childElementCount!==g.lives)$("#life").innerHTML=icon("heart").repeat(g.lives);
    content("#coins span",g.gold+"/3");content("#score",scoreText(g.score));content("#high",scoreText(Math.max(g.score,highScore())));
    const clock=Math.ceil(left);
    content("#clock",g.mode==="time"?stamp(time):pads(Math.floor(clock/60))+":"+pads(clock%60));
    $("#clock").style.color=left<16?"#ff7950":"";
    const danger=L.diana&&g.dianaAt-time<1.4;
    const hint=time<6&&(L.id!==0||p.y<75);
    const mission=danger?"Achtung, Diana greift ein!":p.rope?(g.devices.some(d=>d.pendulum&&d.y>p.rope.y)?"Zum nächsten Ring springen · E halten":"Nach dem Tiefpunkt abspringen"):
      L.boss?DT.objective(g):hint?L.hint:g.mode==="endless"?"Runde "+(g.round+1)+" · Erreiche Lara":
      "Erreiche Lara · Zielzeit "+L.par+" s";
    content("#mission",mission);
    content("#buffs",Object.keys(p.powers).filter(k=>p.powers[k]).map(k=>powers[k]+(p.powers[k]>0?" "+Math.ceil(p.powers[k])+" s":"")).join(" · "));
    const comment=$("#comment");comment.hidden=!store.talk||!g.speech||g.speech.end<time;
    if(!comment.hidden&&comment.dataset.text!==g.speech.text){
      comment.dataset.text=g.speech.text;comment.innerHTML="<b>"+g.speech.who+"</b> · "+g.speech.text;
    }
    $("#action").hidden=!g.prompt;
    $("#action").classList.toggle("atTop",p.y<85);
    if(g.prompt)content("#action",(p.edge?"↑ ":p.rope?"":/^(Erst|Wind|Goldene|Aufgabe)/.test(g.prompt)?"":"E · ")+g.prompt);
    $('[data-key="use"]').classList.toggle("ready",!!g.prompt);
  }
  function frame(now){
    const delta=Math.max(0,Math.min(.12,(now-last)/1000));last=now;
    if(playing){
      const input={};for(const code of held)input[codes[code]]=true;
      for(const key of touches.values())input[key]=true;
      acc+=delta;
      // Consecutive frame timestamps can round a whole tick just below step.
      while(acc+1e-10>=step && g.state==="play"){
        tick(g,{...input,jumpPress,usePress});
        jumpPress=usePress=false;acc-=step;
      }
      for(const event of g.events)sound(event);g.events.length=0;
      if(store.music&&!store.muted)audio.music(g);
      hud();render(g,delta);
      if(g.state!=="play"){resultAt=now;playing=false;clear()}
    }else if(g&&g.state!=="play"&&resultAt){
      if(now-resultAt>=(g.state==="won"&&g.L.id===29?2300:950)){resultAt=0;finish()}
      else{
        const elapsed=(now-resultAt)/1000;g.outro=elapsed;
        g.time+=elapsed;render(g,delta);g.time-=elapsed;
      }
    }
    requestAnimationFrame(frame);
  }
  $("#expandBtn").hidden=!document.fullscreenEnabled;
  sync();requestAnimationFrame(frame);
})();
