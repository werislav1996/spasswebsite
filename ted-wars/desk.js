/* Das Einsatzheft teilt keine Speicherung mit dem Katalog oder anderen Spielen. */
(function(root){
  'use strict';
  const $=id=>document.getElementById(id);
  const W=WarWorld,C=WarCampaign;
  const el=(tag,text,cls)=>{
    const node=document.createElement(tag);
    if(text!=null)node.textContent=text;
    if(cls)node.className=cls;
    return node;
  };
  const button=(label,fn,cls='paperKey')=>{
    const b=el('button',label,cls);b.type='button';b.onclick=fn;return b;
  };
  function field(parent,label,control){
    const l=el('label',null,'field');l.append(el('span',label),control);parent.append(l);return control;
  }
  function input(value,length,type='text'){
    const n=el('input');n.type=type;n.value=value;
    if(type==='text')n.maxLength=length;
    return n;
  }
  function select(current,choices){
    const s=el('select');
    for(const item of choices){
      const [id,name]=Array.isArray(item)?item:[item,item];
      s.add(new Option(name,id));
    }
    s.value=current;return s;
  }
  const pick=(v,opts,d)=>opts.includes(v)?v:d;
  const bounded=n=>Number.isSafeInteger(n)&&n>=0?n:0;
  const seed=()=>Math.floor(Math.random()*4294967296);
  const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
  const rulesDefault={count:2,hp:140,turn:15,limit:300,flood:180,wind:1,rise:1,best:1,disabled:[]};
  function validRules(r){
    const a={...rulesDefault};
    for(const [k,list] of Object.entries({count:[2,3,4],turn:[10,15,20,30,45,60],limit:[180,300,480,600],flood:[60,120,180,240,360,480],hp:[60,100,140,200,250],wind:[0,.5,1,1.5],rise:[0,.5,1,2],best:[1,3,5]}))
      a[k]=pick(r?.[k],list,a[k]);
    a.disabled=WAR_WEAPONS.filter(w=>Array.isArray(r?.disabled)&&r.disabled.includes(w.id)).map(w=>w.id);
    if(!WAR_WEAPONS.some(w=>w.owner==='all'&&w.damage&&w.ammo===Infinity&&!a.disabled.includes(w.id)))a.disabled=[];
    return a;
  }
  class WarDesk{
    constructor({renderer,audio,refresh,launch,toast}){
      this.renderer=renderer;this.audio=audio;this.refresh=refresh;this.launch=launch;this.toast=toast;
      this.dialog=$('desk');this.content=$('deskContent');this.warning=$('saveWarning');
      this.teams=W.teams(this.read('teams'));
      this.rules=validRules(this.read('rules'));
      this.maps=[];
      const maps=this.read('maps');
      if(Array.isArray(maps))for(const map of maps.slice(0,20)){
        try{this.maps.push(W.decode(map));}catch{this.error('Eine beschädigte Karte wurde übersprungen.');}
      }
      const stats=this.read('record')||{};
      this.stats={games:bounded(stats.games),shots:bounded(stats.shots),damage:bounded(stats.damage),best:bounded(stats.best),kills:bounded(stats.kills),
        completed:C.missions.filter(m=>Array.isArray(stats.completed)&&stats.completed.includes(m.id)).map(m=>m.id)};
      const last=this.read('island');
      this.theme=W.theme(last?.theme).id;this.seed=Number.isInteger(last?.seed)?last.seed>>>0:seed();
      this.slot=this.maps[last?.slot]?+last.slot:-1;
      this.generator=this.map?.generator??(last&&last.generator!==2?1:2);
      this.edition=2;
      this.series=null;
      this.dialog.addEventListener('close',()=>{this.preview=null;this.content.replaceChildren();if($('app').dataset.screen==='menu')this.refresh();});
      $('deskClose').onclick=()=>this.dialog.close();
      document.querySelectorAll('[data-page]').forEach(b=>{
        const i=b.dataset.page;
        b.onclick=()=>{this.audio.unlock();this.audio.event({type:'selected',weapon:b.dataset.icon});this.open(i);};
        if(b.dataset.icon){const img=el('img');img.src=this.renderer.icon(b.dataset.icon,96);img.alt='';b.prepend(img);}
      });
      this.updateMenu();
    }
    read(key){
      try{return JSON.parse(localStorage.getItem('ted-wars-'+key+'-v1'));}
      catch{this.error('Lokale Daten nicht lesbar. Diese Sitzung funktioniert auch ohne Speicher.');return null;}
    }
    write(key,value){
      try{localStorage.setItem('ted-wars-'+key+'-v1',JSON.stringify(value));return true;}
      catch{this.error('Speichern gescheitert. Änderungen gelten nur für diese Sitzung.');return false;}
    }
    error(message){this.warning.hidden=false;this.warning.textContent=message;}
    get map(){return this.maps[this.slot]||null;}
    updateMenu(){
      $('islandTitle').textContent=(this.map?.name||W.theme(this.theme).name)+' · '+(this.map?.seed??this.seed);
      $('islandTitle').title='Landschaft und Regeln wählen';
      $('progressStamp').textContent=this.stats.completed.length+' / 30';
      this.teams.slice(0,2).forEach((team,i)=>{
        const b=document.querySelector('[data-team="'+i+'"]');
        const copy=b.lastElementChild;
        copy.replaceChildren(document.createTextNode(team.name.toUpperCase()),el('small',team.members.map(p=>p.name).join(' & ')));
        b.querySelectorAll('img').forEach((img,j)=>{img.src=this.renderer.portrait(W.face(team.members[j].role));img.alt=team.members[j].name;});
      });
    }
    open(page){
      this.preview=null;this.content.replaceChildren();
      $('deskTitle').textContent=({campaign:'Die letzte Dose',teams:'Teamverwaltung',rules:'Landschaft & Regeln',editor:'Landschaftseditor',weapons:'Waffenarsenal',stats:'Statistiken'})[page];
      if(!this.dialog.open)this.dialog.showModal();
      this.dialog.dataset.page=page;
      this[page==='teams'?'teamPage':page==='rules'?'rulePage':page==='stats'?'record':page]();
      this.dialog.scrollTop=0;$('deskClose').focus({preventScroll:true});
    }
    group(cls='deskRow',parent=this.content){const div=el('div',null,cls);parent.append(div);return div;}
    note(s,parent=this.content){const p=el('p',s,'note');parent.append(p);return p;}
    accept(label,fn){this.content.append(button(label,fn,'main-button'));}
    campaign(id){
      const chosen=C.missions.find(m=>m.id===id)||C.missions.find(m=>!this.stats.completed.includes(m.id))||C.missions[29];
      const m=C.lookup(chosen.id,this.edition);
      this.content.replaceChildren();
      const top=this.group();
      const chapter=field(top,'Kapitel',select(m.chapter,C.chapters.map((title,i)=>[i,(i+1)+' · '+title])));
      chapter.onchange=()=>this.campaign(+chapter.value*5+1);
      const edition=field(top,'Missionen 17 & 27',select(this.edition,[[2,'Neue Parcours'],[1,'Original']]));
      edition.onchange=()=>{this.edition=+edition.value;this.campaign(m.id);};
      top.append(el('strong',this.stats.completed.length+' von 30 geschafft','stamp'));
      const missions=this.group('missionTabs');
      for(const q of C.missions.filter(q=>q.chapter===m.chapter)){
        const b=button((this.stats.completed.includes(q.id)?'✓ ':'')+q.id+' · '+q.title,()=>this.campaign(q.id));
        b.classList.toggle('chosen',q.id===m.id);missions.append(b);
      }
      const previewGame=new WarGame({seed:m.seed}).start({mission:m.id,edition:this.edition});
      const row=this.group('briefing'),photo=el('img');photo.src=this.renderer.portrait(W.face(m.hero),190);photo.alt=W.cast[m.hero];row.append(photo);
      const copy=this.group('orders',row);
      copy.append(el('h3',C.description(m)),el('p',m.brief));
      const loadout=previewGame.inventory().map(w=>w.id);
      this.note(W.theme(m.theme).name+' · '+m.limit+' s · '+(C.solo(m)?'Solo':m.foes+' Gegner')+(loadout.length<12?' · '+loadout.map(id=>WAR_WEAPON_BY_ID[id].name).join(', '):''),copy);
      const preview=this.makePreview();
      preview(previewGame);
      this.accept('MISSION '+m.id+' STARTEN',()=>{this.dialog.close();this.launch(m.id);});
    }
    teamPage(){
      const draft=W.teams(this.teams);
      const cards=this.group('teamCards');
      draft.forEach((team,i)=>{
        const card=this.group('teamCard',cards);
        card.style.setProperty('--team',team.color);
        const header=this.group('deskRow',card),color=field(header,'Farbe',input(team.color,null,'color'));
        color.oninput=()=>{team.color=color.value;card.style.setProperty('--team',color.value);};
        const name=field(header,'Team '+(i+1),input(team.name,20));name.oninput=()=>team.name=name.value;
        team.members.forEach((p,j)=>{
          const line=this.group('deskRow member',card);
          const img=el('img');img.alt='';img.src=this.renderer.portrait(W.face(p.role));line.append(img);
          const role=field(line,'Figur',select(p.role,Object.entries(W.cast)));
          const nick=field(line,'Rufname',input(p.name,20));nick.oninput=()=>p.name=nick.value;
          role.onchange=()=>{p.role=role.value;p.name=nick.value=W.cast[p.role];img.src=this.renderer.portrait(W.face(p.role));};
        });
        const fields=this.group('costumes',card);
        for(const [k,label] of Object.entries({hat:'Kopfbedeckung',grave:'Grabstein',music:'Siegesmusik',voice:'Sprachstil'})){
          const s=field(fields,label,select(team[k],W.options[k]));
          s.onchange=()=>{team[k]=s.value;if(k==='music'&&this.audio.enabled){this.audio.unlock();this.audio._ending(0,s.value);}};
        }
      });
      this.note('Die ersten zwei Teams spielen auch gegen die KI. General und King Ted tragen ihren eigenen Helm oder ihre Krone.');
      this.accept('TEAMS ÜBERNEHMEN',()=>{this.teams=W.teams(draft);this.write('teams',this.teams);this.dialog.close();});
    }
    rulePage(){
      const row=this.group();
      const island=field(row,'Landschaft',select(this.map?'slot'+this.slot:this.theme,[
        ...W.themes.map(t=>[t.id,t.name]),...this.maps.map((m,i)=>['slot'+i,'Eigene · '+m.name])]));
      const generation=field(row,'Gelände',select(this.generator,[[2,'Neue Formen'],[1,'Brücken · Original']]));
      const num=field(row,'Seed',input(this.map?.seed??this.seed,10));num.inputMode='numeric';
      const shuffle=button('Würfeln',()=>{num.value=seed();update();});row.append(shuffle);
      const preview=this.makePreview(),caption=this.note('');
      const update=()=>{
        const map=island.value.startsWith('slot')?this.maps[+island.value.slice(4)]:null;
        num.disabled=shuffle.disabled=!!map;
        if(map)num.value=map.seed;
        const theme=W.theme(map?.theme||island.value);
        generation.disabled=!!map||theme.id==='classic';
        if(map)generation.value=map.generator;
        caption.textContent=theme.material+' · '+(map?'Eigene Karte':theme.id==='classic'?'Historische Insel mit festen Höhen':
          +generation.value===1?'Brückeninsel':W.landscape(theme,+num.value));
        preview({terrain:new WarTerrain(+num.value,theme.id,map,+generation.value),waterY:map?.water||826,props:map?.objects||[]});
      };
      island.onchange=num.onchange=generation.onchange=update;update();
      const opts=this.group('settingsGrid'),r={...this.rules};
      for(const [key,title,values] of [
        ['count','Lokale Teams',[2,3,4]],['turn','Sekunden pro Zug',[10,15,20,30,45,60]],['hp','Leben pro Figur',[60,100,140,200,250]],
        ['wind','Wind',[[0,'Windstill'],[.5,'Brise'],[1,'Normal'],[1.5,'Sturm']]],
        ['limit','Spieldauer',[[180,'3 min'],[300,'5 min'],[480,'8 min'],[600,'10 min']]],
        ['flood','Flutbeginn',[[60,'1:00'],[120,'2:00'],[180,'3:00'],[240,'4:00'],[360,'6:00'],[480,'8:00']]],
        ['rise','Wasseranstieg',[[0,'Bleibt gleich'],[.5,'Langsam'],[1,'Normal'],[2,'Flut']]],
        ['best','Lokale Serie',[[1,'Einzelspiel'],[3,'Best of 3'],[5,'Best of 5']]]]){
        const s=field(opts,title,select(r[key],values));s.onchange=()=>r[key]=+s.value;
      }
      const list=el('details');list.append(el('summary','Ausrüstung festlegen · KI und lokales Spiel'));this.content.append(list);
      const checks=this.group('checks',list);
      const guns=WAR_WEAPONS.map(w=>{
        const l=el('label'),check=input('',null,'checkbox');check.checked=!r.disabled.includes(w.id);
        l.append(check,document.createTextNode(w.name));checks.append(l);return [w,check];
      });
      this.note('Im Training sind alle Waffen frei. Bei drei oder vier Teams gewinnt die erste Mannschaft mit zwei bzw. drei Siegen. Remis zählen nicht.');
      const error=this.note('');
      this.accept('REGELN & KARTE ÜBERNEHMEN',()=>{
        if(!/^\d{1,10}$/.test(num.value)||+num.value>4294967295){error.textContent='Gib einen Seed zwischen 0 und 4294967295 ein.';return;}
        if(r.rise&&r.flood>=r.limit){error.textContent='Wähle den Flutbeginn vor Spielende oder schalte den Wasseranstieg aus.';return;}
        if(!guns.some(([w,b])=>b.checked&&w.owner==='all'&&w.damage&&w.ammo===Infinity)){
          error.textContent='Mindestens Bazooka, Handgranate oder Handfeuerwaffe aktivieren.';return;
        }
        r.disabled=guns.filter(([,b])=>!b.checked).map(([w])=>w.id);
        this.rules=validRules(r);this.slot=island.value.startsWith('slot')?+island.value.slice(4):-1;
        this.theme=this.map?.theme||island.value;this.seed=+num.value;this.generator=+generation.value;
        this.write('rules',this.rules);this.saveIsland();this.dialog.close();
      });
    }
    saveIsland(){this.write('island',{slot:this.slot,theme:this.theme,seed:this.seed,generator:this.generator});}
    makePreview(edit=false){
      const canvas=el('canvas',null,'mapPreview');canvas.setAttribute('aria-label','Kartenvorschau');
      this.content.append(canvas);
      const preview=this.preview=new WarRenderer(canvas,this.renderer.images);
      return (g,spawns=[])=>{
        preview.resize();
        const scene={units:[],props:[],beams:[],effects:[],projectiles:[],time:0,...g};
        preview.render(scene,0,{menu:true,menuCrew:false,overview:true,reducedMotion:true});
        const c=preview.ctx;
        c.save();c.translate(preview.ox,preview.oy);c.scale(preview.camera.scale,preview.camera.scale);
        if(g.mission)WarArt.marks.call(preview,c,g,0);
        for(const [i,p] of (g.units||spawns).entries())if(p){
          const x=p.x,y=p.y,team=p.team??Math.floor(i/2);
          c.fillStyle=p.color||this.teams[team].color;c.strokeStyle='#282339';c.lineWidth=4;
          c.beginPath();c.arc(x,y-23,23,0,7);c.fill();c.stroke();
          c.textAlign='center';c.font='bold 26px sans-serif';c.fillStyle='#251d35';c.fillText(p.name?.[0]||String(i+1),x,y-15);
        }
        c.restore();
      };
    }
    weapons(){
      const row=this.group();
      const filter=field(row,'Koffer',select('any',[['any','Alle 52'],['all','Gemeinsame'],...Object.entries(W.cast).slice(0,4)]));
      const info=this.group('orders catalogue'),grid=this.group('weapon-grid');
      const show=w=>{
        info.replaceChildren(el('h3',w.name+' · '+(w.ammo===Infinity?'∞':w.ammo+'×')+(w.damage?' · '+w.damage+' HP':'')),el('p',w.description));
        for(const b of grid.children)b.classList.toggle('selected',b.dataset.weapon===w.id);
      };
      filter.onchange=()=>{
        const list=WAR_WEAPONS.filter(w=>filter.value==='any'||filter.value===w.owner);grid.replaceChildren();
        for(const w of list){
          const b=button('',()=>{this.audio.event({type:'selected',weapon:w.id});show(w);},'weapon-tile');
          b.dataset.weapon=w.id;const img=el('img');img.src=this.renderer.icon(w.id,96);img.alt='';
          b.append(img,el('span',w.name));grid.append(b);
        }
        show(list[0]);
      };
      filter.onchange();
    }
    record(){
      const grid=this.group('settingsGrid');
      for(const [n,label] of [[this.stats.games,'Gefechte'],[this.stats.shots,'Aktionen'],[this.stats.damage,'Gegnerschaden'],[this.stats.kills,'Abschüsse'],[this.stats.best,'Bester Treffer'],[this.stats.completed.length+'/30','Missionen']]){
        const item=this.group('statStamp',grid);item.append(el('h3',n),el('span',label));
      }
      this.note('Abgeschlossene Gefechte auf diesem Gerät, alle Teams zusammen. Das Training zählt nicht.');
      C.chapters.forEach((title,i)=>{this.note(title+' · '+this.stats.completed.filter(id=>Math.floor((id-1)/5)===i).length+'/5');});
    }
    finish(g){
      if(g.mode==='training')return;
      const s=this.stats;s.games++;s.best=Math.max(s.best,g.stats.bestHit);
      for(const k of ['shots','damage','kills'])s[k]+=g.stats[k].reduce((a,b)=>a+b,0);
      if(g.mission&&g.winner===0&&!s.completed.includes(g.mission.id))s.completed.push(g.mission.id);
      this.write('record',s);
      if(this.series&&Number.isInteger(g.winner)){
        this.series.score[g.winner]++;
        this.series.done=this.series.score[g.winner]>this.series.best/2;
      }
    }

    editor(){
      const blank=()=>({version:1,generator:this.generator,name:'Meine Insel',seed:this.seed,theme:this.theme,water:826,objects:[],spawns:[],strokes:[]});
      let data=this.map?W.decode(this.map):blank(),terrain,drag=null,frame=0;
      const history=[];
      const head=this.group();
      const name=field(head,'Kartenname',input(data.name,32)),island=field(head,'Bauplan',select(data.theme,W.themes.map(t=>[t.id,t.name])));
      const num=field(head,'Seed',input(data.seed,10));num.inputMode='numeric';
      const bar=this.group();
      const tool=field(bar,'Werkzeug',select('1',[
        ['1','Boden zeichnen'],['0','Gelände entfernen'],['4','Holz'],['6','Mauer'],['5','Streu'],
        ['barrel','Fass'],['mine','Mine'],['crate','Kiste'],['clear','Objekt entfernen'],
        ...this.teams.flatMap((t,i)=>t.members.map((p,j)=>['s'+(i*2+j),'Start '+(i*2+j+1)+' · '+p.name]))]));
      const brush=field(bar,'Radius',input(28,null,'range'));brush.min=5;brush.max=72;
      const water=field(bar,'Wasserstand',input(data.water,null,'range'));water.min=380;water.max=880;
      const preview=this.makePreview(true),canvas=this.preview.canvas;canvas.classList.add('editing');
      const status=this.note('Zeichne direkt in die Karte. Starts rasten auf trockenem Boden ein. Ohne Markierung gilt die Standardposition.');
      const redraw=()=>{frame=0;if(canvas.isConnected)preview({terrain,waterY:data.water,props:data.objects},data.spawns);};
      const queue=()=>{if(!frame)frame=requestAnimationFrame(redraw);};
      const load=map=>{
        data=W.decode(map);name.value=data.name;num.value=data.seed;water.value=data.water;island.value=data.theme;
        terrain=new WarTerrain(data.seed,data.theme,data);redraw();
      };
      const remember=()=>{history.push(W.decode(data));if(history.length>24)history.shift();};
      const readInputs=()=>{
        if(!/^\d{1,10}$/.test(num.value)||+num.value>4294967295)throw new Error('Seed von 0 bis 4294967295 eingeben.');
        data.seed=+num.value;data.theme=island.value;data.name=name.value.trim()||'Meine Insel';data.water=+water.value;
      };
      const run=fn=>async()=>{try{await fn();}catch(e){status.textContent=e.message;}};
      const rebuild=run(()=>{remember();readInputs();load(data);});
      island.onchange=num.onchange=rebuild;water.oninput=()=>{data.water=+water.value;queue();};
      name.oninput=()=>data.name=name.value;
      const change=(x,y)=>{
        const kind=tool.value;
        if(/^\d$/.test(kind)){
          if(data.strokes.length>=4000){status.textContent='Maximal 4000 Pinselabdrücke. Nutze Rückgängig.';return;}
          const r=+brush.value;
          data.strokes.push({x,y,r,m:+kind});terrain.paint(x,y,r,+kind);
        }else if(kind==='clear'){
          data.objects=data.objects.filter(p=>Math.hypot(p.x-x,p.y-y)>45);
          data.spawns=data.spawns.map(p=>p&&Math.hypot(p.x-x,p.y-y)>45?p:null);
        }else{
          const spot=WarGame.prototype._safeSpot.call({terrain,waterY:data.water,units:[],
            _onFloor:WarGame.prototype._onFloor,_bodyBlocked:WarGame.prototype._bodyBlocked},x,y,40);
          if(!spot){status.textContent='Hier fehlt trockener Boden.';return;}
          if(kind.startsWith('s')){
            const index=+kind.slice(1);
            while(data.spawns.length<=index)data.spawns.push(null);
            data.spawns[index]=spot;
          }else if(data.objects.length<48)data.objects.push({...spot,kind});
          else status.textContent='Maximal 48 Gegenstände.';
        }
        queue();
      };
      const draw=e=>{
        const pt=this.preview.toWorld(e.clientX,e.clientY);
        const x=clamp(Math.round(pt.x),0,1599),y=clamp(Math.round(pt.y),0,899);
        if(!drag){remember();change(x,y);}
        else if(/^\d$/.test(tool.value)){
          const dx=x-drag.x,dy=y-drag.y,n=Math.ceil(Math.hypot(dx,dy)/(.43*brush.value));
          for(let i=1;i<=n;i++)change(Math.round(drag.x+dx*i/n),Math.round(drag.y+dy*i/n));
        }
        drag={id:e.pointerId,x,y};
      };
      canvas.onpointerdown=e=>{if(drag||e.button!==0)return;canvas.setPointerCapture(e.pointerId);draw(e);};
      canvas.onpointermove=e=>{if(drag?.id===e.pointerId)draw(e);};
      canvas.onlostpointercapture=canvas.onpointercancel=canvas.onpointerup=e=>{if(drag?.id===e.pointerId)drag=null;};
      const actions=this.group(),file=input('',null,'file');file.accept='.json,application/json';file.hidden=true;
      file.onchange=run(async()=>{
        const f=file.files?.[0];if(!f)return;file.value='';
        if(f.size>500000)throw new Error('Die Kartendatei ist zu gross.');
        const map=W.decode(JSON.parse(await f.text()));remember();load(map);status.textContent='Importiert. Mit «Speichern & wählen» lokal ablegen.';
      });
      const validated=()=>{
        readInputs();const map=W.decode(data);
        new WarGame({seed:map.seed}).start({mode:'hotseat',rules:this.rules,teams:this.teams,map});
        return map;
      };
      actions.append(file,button('Rückgängig',()=>{if(history.length)load(history.pop());else status.textContent='Keine frühere Änderung.';}),
        button('Neu',()=>{remember();load({...blank(),seed:seed()});}),button('Import',()=>file.click()),
        button('Export',run(()=>{
          const map=validated(),a=el('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(map)],{type:'application/json'}));
          a.download=map.name+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000);
        })));
      this.accept('SPEICHERN & WÄHLEN',run(()=>{
        const map=validated();let slot=this.maps.findIndex(m=>m.name===map.name);
        if(slot<0){if(this.maps.length>=20)throw new Error('20 Karten belegt. Vergib den Namen einer bestehenden Karte zum Ersetzen.');slot=this.maps.length;}
        if(this.maps[slot]&&JSON.stringify(this.maps[slot])!==JSON.stringify(map)&&!confirm('Die Karte «'+map.name+'» ersetzen?'))return;
        this.maps[slot]=map;this.slot=slot;this.theme=map.theme;this.seed=map.seed;this.generator=map.generator;
        this.write('maps',this.maps);this.saveIsland();this.dialog.close();
      }));
      load(data);
    }
  }
  root.WarDesk=WarDesk;
})(globalThis);
