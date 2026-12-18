import {roomNames,furniture} from '../rooms/world.js';
import {basics} from '../rooms/basics.js';
import {furnitureArt} from './furniture-art.js';
import {icon} from './icons.js';

const items=new Map([...basics,...furniture].map(item=>[item.id,item]));
const tabs=[['room','Im Raum','home'],['stored','Lager','crate'],['catalog','Katalog','shop']];
const groups=[['','Alle Stücke'],['owned','Im Besitz'],...furniture.filter(f=>!f.variant).map(f=>[f.type,f.name.split(' ')[0]])];
const coin='<span class="coin" aria-hidden="true">'+icon('paw')+'</span>';
const button=(cmd,text,sym,cls='',value='')=>'<button type="button" class="'+cls+'" data-edit="'+cmd+'" data-id="'+value+'" aria-label="'+text+'" title="'+text+'">'+
  (sym?icon(sym):'')+(cls.includes('iconOnly')?'':'<span>'+text+'</span>')+'</button>';
const options=(values,current)=>values.map(([id,name])=>'<option value="'+id+'"'+(id===current?' selected':'')+'>'+name+'</option>').join('');

// The room remains interactive behind the inventory. Only one input owner
// receives a tap. The selected object is independent of the camera angle.
export function createDecorator(g,done){
  const {world,actor,audio,view,state,canvas}=g;
  const root=document.querySelector('#decor');
  const originalLabel=canvas.getAttribute('aria-label');
  const read=s=>root.querySelector(s);
  let room=0,tab='room',group='',selected=null,placing=false,undo=null,inspect=null,moving=false;
  const busy=()=>!!(actor.route.length||actor.air||actor.fill);
  const placed=item=>world.layout.find(p=>p.id===item.id);
  const owns=item=>!!item.keys||state.unlocked.includes(item.id);
  const stored=item=>item.keys?world.isStored(item.id):owns(item)&&!placed(item);
  const inRoom=item=>item.keys?!stored(item)&&item.room===room:world.layout.some(p=>p.id===item.id&&world.roomAt(p)===room);
  const cost=item=>owns(item)?0:item.price;
  const block=(item,p=actor.cat)=>{
    if(item.keys)return world.basicBlock(item.id,p);
    const current=item.mount?world.layout.find(row=>items.get(row.id)?.type===item.type):null;
    return world.inUse(current?.id||item.id,p)?'cat':'';
  };
  const labels={floor0:'Teppich',floor2:'Teppich',blanket:'Fensterbank',tv:'Fernseher',step:'Kletter&shy;landschaft',
    rail:'Handtuch&shy;halter',towel:'Handtuch&shy;bank',toyShelf:'Spielzeug&shy;regal',floor1:'Napf&shy;unterlage',
    wardrobe:'Kleider&shy;schrank',hutch:'Küchen&shy;schrank',flowers:'Blumen&shy;kasten'};
  const title=item=>labels[item.id]||item.name.replace('Fensterliege','Fenster&shy;liege');
  root.innerHTML='<div class="worktop">'+
    '<div class="roomBar">'+button('done','Fertig','check','primary')+
      '<div class="roomPicker">'+button('prev','Voriger Raum','left','iconOnly')+
      '<select aria-label="Raum auswählen" id="decorRoom">'+options(roomNames.map((name,i)=>[i,name]),0)+'</select>'+
      button('next','Nächster Raum','right','iconOnly')+'</div>'+
      button('reset','Ansicht zurücksetzen','view','iconOnly')+'</div>'+
    '<div id="itemAction" aria-live="polite"></div></div>'+
    '<aside class="cupboard"><div class="shopTitle"><h2>Einrichten</h2><div class="balance">'+coin+'<span></span></div></div>'+
    '<nav aria-label="Einrichtung">'+tabs.map(([id,text,sym])=>button('tab',text,sym,'',id)).join('')+'</nav>'+
    '<div id="decorFilter"><select data-catalog aria-label="Katalog filtern">'+options(groups,'')+'</select></div>'+
    '<div id="decorList"></div></aside>';
  const list=read('#decorList'),actions=read('#itemAction'),picker=read('#decorRoom'),filter=read('[data-catalog]');
  const slot=item=>item.type==='art'&&world.isStored('sofa')?'Wohnzimmerwand':
    item.mount?.label||(item.keys?roomNames[item.room]:'');
  function tile(item){
    const have=owns(item),here=tab==='catalog'&&placed(item);
    let sub='';
    if(tab==='catalog')sub=here?roomNames[world.roomAt(here)]:have?'Im Lager':coin+item.price;
    if(tab==='stored')sub=slot(item)||'Freier Platz';
    const hint=tab==='catalog'&&!have?item.price+' Münzen':sub;
    const label=item.name+(hint?', '+hint:'');
    return '<button class="piece" aria-label="'+label+'" title="'+label+'" data-edit="select" data-id="'+item.id+'" aria-pressed="'+(selected===item)+'">'+
      furnitureArt(item)+'<span>'+title(item)+'</span>'+(sub?'<small class="'+(cost(item)>state.coins?'short':'')+'">'+sub+'</small>':'')+'</button>';
  }
  function inventory(reset=false){
    const top=reset?0:list.scrollTop;
    const stock=[...items.values()].filter(stored);
    read('.balance span:last-child').textContent=state.coins;
    read('.balance').setAttribute('aria-label',state.coins+' Münzen');
    for(const b of root.querySelectorAll('[data-edit=tab]')){
      b.setAttribute('aria-pressed',b.dataset.id===tab);
      if(b.dataset.id==='stored')b.lastElementChild.textContent='Lager'+(stock.length?' ('+stock.length+')':'');
    }
    picker.value=room;
    read('#decorFilter').hidden=tab!=='catalog';filter.value=group;
    const rows=tab==='room'?[...items.values()].filter(inRoom):tab==='stored'?stock:
      furniture.filter(item=>!group||(group==='owned'?owns(item):item.type===group));
    const empty=tab==='stored'?['Dein Lager ist leer.','Wähle ein Möbelstück im Raum und tippe auf „Einlagern“.']:
      tab==='room'?['Hier ist Platz.','Hol etwas aus dem Lager oder schau im Katalog nach.']:
      ['Noch keine Käufe','Im Katalog findest du neue Möbel für Ted.'];
    list.innerHTML=rows.length?'<div class="pieces">'+rows.map(tile).join('')+'</div>':
      '<div class="noPieces">'+icon(tab==='stored'?'crate':'home')+'<strong>'+empty[0]+'</strong><span>'+empty[1]+'</span>'+
      button('tab',tab==='stored'?'Zum Raum':'Zum Katalog','right','',tab==='stored'?'room':'catalog')+'</div>';
    list.scrollTop=top;
    context();
  }
  function context(){
    const item=selected;
    world.editRoom(room,item&&inRoom(item)?item.id:'');
    canvas.style.cursor=placing?'crosshair':'pointer';
    if(!item){
      actions.innerHTML=undo?'<div class="actionBody success"><span>'+icon('check')+undo.item.name+' eingelagert</span>'+button('undo','Rückgängig','undo')+'</div>':
        '<div class="editHint">'+icon(tab==='room'?'touch':tab==='stored'?'crate':'shop')+
        (tab==='room'?'Tippe ein Möbelstück an.':tab==='stored'?'Wähle ein Stück zum Aufstellen.':'Wähle ein Stück für Ted.')+'</div>';
      return;
    }
    const present=item.keys?!stored(item):!!placed(item);
    const price=cost(item);
    let note='',controls='';
    if(moving)note='Ted ist unterwegs …';
    else if(placing){
      note='Tippe auf freien Boden.'+(price?' Erst dann zahlst du '+price+' Münzen.':'');
    }else if(block(item)==='cat'){
      note='Ted braucht etwas Abstand.';
      controls=button('call','Ted weglocken','paw','primary');
    }else if(present){
      if(!item.keys&&!item.mount)controls+=button('move','Versetzen','move');
      controls+=button('store','Einlagern','crate','primary');
    }else if(item.keys){
      if(block(item)==='space'){
        note='Der alte Platz ist belegt.';
        controls=button('tab','Platz schaffen','home','','room');
      }else{
        note='Am alten Platz · '+roomNames[item.room];
        controls=button('put','Zurückstellen','undo','primary');
      }
    }else if(price>state.coins){
      note='Dir fehlen '+(price-state.coins)+(price-state.coins===1?' Münze.':' Münzen.');
    }else{
      note=item.mount?slot(item):
        price?price+' Münzen beim Aufstellen.':'Wähle den Platz im Raum.';
      controls=button(item.mount?'put':'move',price?(item.mount?'Kaufen · '+price:'Platz wählen'):(item.mount?'Anbringen':'Aufstellen'),item.mount?'check':'move','primary');
    }
    actions.innerHTML='<div class="actionBody"><div class="picked">'+furnitureArt(item)+'<div><strong>'+item.name+'</strong>'+
      (note?'<small>'+note+'</small>':'')+'</div></div>'+controls+button('cancel',placing?'Aufstellen abbrechen':'Auswahl aufheben','close','iconOnly')+'</div>';
  }
  function camera(){
    view.set('room',room);view.angle=.055;view.pitch=.79;
    picker.value=room;
  }
  function changeRoom(n){
    room=(n+roomNames.length)%roomNames.length;
    if(!placing){selected=null;tab='room';}
    undo=null;camera();inventory(true);
  }
  function select(item,fromRoom=false){
    if(!item)return;
    if(fromRoom)tab='room';
    const target=item.room??item.mount?.room??(placed(item)?world.roomAt(placed(item)):room);
    if(target!==room){room=target;camera();}
    selected=item;placing=false;undo=null;
    if(fromRoom)inventory();
    else{
      for(const b of list.querySelectorAll('.piece'))b.setAttribute('aria-pressed',b.dataset.id===item.id);
      context();
    }
    if(fromRoom)read('.piece[aria-pressed=true]')?.scrollIntoView({block:'nearest'});
  }
  function commit(){
    if(actor.spot&&!world.spots[actor.spot])actor.spot='';
    g.save();placing=false;inventory();
  }
  function lure(){
    // A passable point can still be on a rug, or too close to the legs
    // of a stool. Leave room both to store and to undo the operation.
    const spot=placed(selected),origin=world.centers[room];
    const targets=[[0,0],[0,1.15],[0,-1.15],[-1.3,0],[1.3,0],[-1,1],[1,1],[-1,-1],[1,-1]]
      .map(([x,z])=>({...origin,x:origin.x+x,z:origin.z+z}));
    for(const p of [...targets,...world.centers.filter(c=>c!==origin)]){
      if(block(selected,p)==='cat'||!world.free(p,.29))continue;
      if(spot&&Math.abs(spot.x-p.x)<selected.w/2+.46&&Math.abs(spot.z-p.z)<selected.d/2+.46)continue;
      if(actor.go({...p,gait:'run'},'sit',5)){
        audio.play('reply');update();return;
      }
    }
    g.notify('Ted findet gerade keinen freien Weg.');
  }
  function store(){
    const item=selected,old=placed(item);
    if(!(item.keys?world.storeBasic(item.id,actor.cat):world.remove(item.id,actor.cat))){
      g.notify('Ted braucht Platz. Locke ihn kurz weg.');context();return;
    }
    if(inspect===item)inspect=null;
    undo={item,old};selected=null;tab='room';
    audio.play('rustle');commit();
  }
  function put(item,p,restoring=false){
    const price=cost(item);
    if(price>state.coins)return;
    const ok=item.keys?world.restoreBasic(item.id,actor.cat):
      p&&world.roomAt(p)===room&&world.place(item.id,p,actor.cat);
    if(!ok){
      g.notify(item.keys?'Am alten Platz ist zu wenig Raum.':'Hier ist zu wenig Platz. Halte Abstand zu Ted, Möbeln und Türen.');
      context();return;
    }
    if(price){state.coins-=price;state.unlocked.push(item.id);audio.play('unlock');}
    else audio.play('rustle');
    if(!item.keys&&!restoring)inspect=item;
    tab='room';selected=item;undo=null;commit();
    read('.piece[aria-pressed=true]')?.scrollIntoView({block:'nearest'});
  }
  function open(n,warehouse,item){
    room=n;tab=warehouse?'stored':'room';group='';selected=item;moving=busy();
    placing=false;inspect=undo=null;
    document.body.classList.add('arranging');
    root.hidden=false;view.decorating=true;
    canvas.setAttribute('aria-label','Möbel antippen, zum Drehen ziehen oder mit zwei Fingern zoomen.');
    camera();view.resize();inventory(true);
    read('[data-edit=done]').focus({preventScroll:true});
  }
  function close(){
    root.hidden=true;document.body.classList.remove('arranging');
    g.cancelInput();world.editRoom(null);view.decorating=false;
    canvas.setAttribute('aria-label',originalLabel);canvas.style.cursor='';
    view.resize();done();
    if(inspect&&!busy()&&placed(inspect))actor.inspect(inspect);
    document.querySelector('#dock [data-value=rooms]').focus({preventScroll:true});
  }
  function cancel(){
    if(placing)placing=false;else selected=null;
    undo=null;inventory();
  }
  function back(){if(placing||selected)cancel();else close();}
  function tap(ray,p){
    if(placing){if(!busy())put(selected,p);return;}
    const id=world.pickFurniture(ray);
    if(id)select(items.get(id),true);
    else if(selected||undo)cancel();
  }
  function update(){
    if(moving!==busy()){moving=busy();context();}
  }
  root.addEventListener('change',e=>{
    if(e.target===picker)changeRoom(+picker.value);
    if(e.target===filter){group=filter.value;selected=undo=null;placing=false;inventory(true);}
  });
  root.addEventListener('click',e=>{
    const b=e.target.closest('button[data-edit]');
    if(!b)return;
    const {edit:cmd,id}=b.dataset;
    audio.play('click');
    if(cmd==='done'){close();return;}
    if(cmd==='select'){select(items.get(id));return;}
    if(cmd==='tab'){
      if(tab===id&&id==='catalog')group='';
      tab=id;placing=false;selected=undo=null;inventory(true);return;
    }
    if(cmd==='next'||cmd==='prev'){changeRoom(room+(cmd==='next'?1:-1));return;}
    if(cmd==='reset'){camera();return;}
    if(cmd==='cancel'){cancel();return;}
    if(busy()){g.notify('Ted ist noch unterwegs.');return;}
    if(cmd==='undo'&&undo){put(undo.item,undo.old,true);return;}
    if(!selected)return;
    switch(cmd){
      case 'store':store();break;
      case 'put':put(selected,selected.mount);break;
      case 'move':placing=true;context();break;
      case 'call':lure();break;
    }
  });
  return {open,back,tap,update,get active(){return !root.hidden;}};
}
