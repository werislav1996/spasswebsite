'use strict';
// Die Kameraden folgen den Porträts in assets/cast. Alle Maschinen und
// Kulissen bestehen aus Rasterpixeln. Nur m.targets liefert Trefferflächen.
const crewColours={
  h:'#4b2937',b:'#874539',B:'#b66643',p:'#ffd8a0',s:'#e69570',
  n:'#291933',e:'#fff3e3',w:'#fffcc1',r:'#d7516a',y:'#ffb942',
  d:'#303058',v:'#a88bf5',c:'#79f2d9',k:'#11122b',a:'#595074'
};
const crew=[
  [
    '.....bbbbbb......','...bbBBBBBbbb....','..bBBBBbbbbbbh...','..bbbbbpppphbh...',
    '.bbhpppppppphhb..','.bhpppppppppphh..','.hhpbbhppphbbph..','.shpppppppppphs..',
    '.sppenhppphenpps.','.spppspppppsppps.','..sppppspspppps..','..bppspppappspb..',
    '...bssnhhhnssb...','...bbsssssbbb....','....hbbbbbbh.....','...yyhsssshyyp...',
    '..yByyhhhhyyByy..','.yBBByyyyyyBBByy.'
  ],[
    '......kkkkk......','....kkdaaddkk....','...kdaaddddddk...','..kdddhppphdddk..',
    '..kdhppppppphdk..','.kkhppppppppphkk.','.dkpnhhppphhnpkd.','.dkpppppppppppkd.',
    '.dkpennpppnnepkd.','.dkpeenpppneepkd.','.dkpppppspppppkd.','.dksppppswpppskd.',
    '..ksppprrrpppsk..','..kksspppppsskk..','..dkkhsspsshkkd..','...rrhsssshhrr...',
    '..rrrhhppphhrrr..','.rrhrrrrrrrrrhrr.'
  ],[
    '.....hhhhhhh.....','...hhbbbhbbbhh...','..hbbBBhbbBBbhh..','..hbBbhppphbbbh..',
    '.hbBbhppppphbbbh.','.hbbhppppppphbbh.','.bbhppppppphhbbh.','hbbhphhpppppphbbh',
    'hbhpppppppenphbbh','hbhpneppppppphbhh','bhhpppppspppshbbh','hbhpsppwppppshhbh',
    'hbhhspppprrshbbbh','hbbhhsprrpshhbbh.','.hbbhhspsshhbhh..','.hhvvhsssshhvvh..',
    '..vvvhhppphhvvv..','.vvddvvvvvvvddvv.'
  ]
];

function colleague(c,who,x,y,scale=1){
  c.save();c.translate(x,y);c.scale(scale,scale);
  if(who===3){
    if(tedSoft.naturalWidth)c.drawImage(tedSoft,-9,-10,18,19);
  }else{
    crew[who].forEach((line,j)=>{
      for(let i=0;i<line.length;i++){
        const col=crewColours[line[i]];
        if(col)box(c,i-8,j-9,1,1,col);
      }
    });
  }
  c.restore();
}

// Der Arm greift beim Abschluss ans Tor, an die Bremse oder an den Hebel.
function operator(c,who,x,y,handX,handY){
  const coat=[palette.y,palette.p,palette.v][who];
  if(who!==1){
    box(c,x-11,y+20,31,2,'#688294');
    box(c,x-9,y+22,27,2,'#394964');
  }
  box(c,x-6,y+8,13,8,coat);
  for(const dx of [-4,2]){
    box(c,x+dx,y+16,3,4,'#7080a9');
    box(c,x+dx,y+19,5,1,'#d0d5e3');
  }
  colleague(c,who,x,y);
  const sign=Math.sign(handX-x);
  const elbowX=x+8*sign,elbowY=y+10;
  const steps=Math.max(Math.abs(handX-elbowX),Math.abs(handY-elbowY));
  for(let i=0;i<steps;i++){
    const a=i/steps;
    box(c,elbowX+(handX-elbowX)*a-1,elbowY+(handY-elbowY)*a-1,3,3,coat);
  }
  box(c,handX-2,handY-2,5,5,'#ffd8a0');
}

function warehouseScene(c,g){
  const m=g.mission;
  const accent=['#ffba60','#ff8891','#c6a4ff','#7bffdb'][g.wave];
  // Funkzeile ausserhalb der Flugbahnen der Gegner.
  box(c,12,90,296,23,'#121732');
  box(c,12,90,2,23,accent);
  colleague(c,g.wave,29,102);
  label(c,m.hint,163,98,1,'#fff4cc');
  for(let j=0;j<4;j++)box(c,279+6*j,98,4,7,j<=g.wave?accent:'#44476d');

  if(g.wave===0)receiving(c,g);
  if(g.wave===1)conveyor(c,g);
  if(g.wave===2)switchboard(c,g);
  if(g.wave===3)chief(c,g);
}

function targetFrame(c,target,edge,fill){
  const {x,y,w,h}=target,left=x-(w-1)/2,top=y-(h-1)/2;
  box(c,left,top,w,h,edge);
  box(c,left+1,top+1,w-2,h-2,fill);
}
function checkmark(c,x,y){
  for(let j=0;j<3;j++)box(c,x-3+j,y+j,2,2,'#9dffce');
  for(let j=0;j<5;j++)box(c,x-1+j,y+2-j,2,2,'#9dffce');
}
function receiving(c,g){
  const m=g.mission;
  const lift=reduced.matches&&m.outro?1:m.outro;
  const bottom=168-Math.round(45*lift);
  for(const x of [46,269]){
    box(c,x,121,6,48,'#272b54');box(c,x+2,121,2,48,'#41416d');
  }
  for(let y=122;y<bottom-2;y+=5){
    box(c,52,y,217,4,'#141a34');
    box(c,52,y,217,1,'#232d52');
  }
  box(c,50,119,221,4,'#3e4775');
  box(c,50,bottom,221,3,'#394367');
  for(let i=0;i<12;i++)box(c,55+18*i,bottom,7,2,'#96634d');
  if(lift){
    const grip=126+Math.round(23*lift);
    for(let y=120;y<grip+7;y+=3)box(c,43,y,2,2,'#c59b74');
    operator(c,0,28,133,44,grip);
  }
  for(const [index,target] of m.targets.entries()){
    const x=target.x,y=target.y-Math.round(27*lift);
    if(index===1)box(c,138,y-1,45,3,'#4a4c6e');
    // Geschlossene Schlösser haben ein Schlüsselloch, offene einen Haken.
    box(c,x-4,y-8,2,5,target.done?palette.c:palette.y);
    box(c,x-3,y-9,7,2,target.done?palette.c:palette.y);
    box(c,x+3,y-8,2,target.done?1:5,target.done?palette.c:palette.y);
    if(target.done){
      box(c,x-6,y-4,13,11,'#245469');
      checkmark(c,x,y);
      sparkle(c,x+8,y-6,2,palette.w);
    }else{
      targetFrame(c,target,palette.w,'#ea8b43');
      box(c,x-5,y-5,11,3,palette.y);
      box(c,x-2,y-2,5,4,palette.d);box(c,x-1,y,3,4,palette.d);
    }
  }
}

function conveyor(c,g){
  const m=g.mission,crate=m.crate;
  const t=reduced.matches?0:g.t;
  const brake=reduced.matches&&m.outro?1:m.outro;
  const leave=crate.release&&!reduced.matches?1-crate.release/CRATE_EXIT:0;
  const x=Math.round(crate.x+(160-crate.x)*(1-(1-brake)**3)+leave*leave*(345-crate.x)),y=crate.y;
  const belt=reduced.matches?0:Math.round(BELT_SPEED*(t-ROOM_END*brake*brake/2));
  box(c,5,y+13,310,11,'#202944');
  box(c,5,y+13,310,2,'#68779b');box(c,5,y+22,310,2,'#434e72');
  for(let i=0;i<20;i++){
    const px=8+16*i;
    box(c,px,y+15,6,6,'#384869');
    box(c,px+2,y+17,2,2,'#8f9cb6');
    box(c,px-4+belt%16,y+13,6,1,'#aab8dd');
  }
  for(const base of [15,286])for(let i=0;i<3;i++){
    for(let j=-3;j<=3;j++)box(c,base+i*6+3-Math.abs(j),y+j,2,1,'#5e6389');
  }
  // Der letzte Karton rollt aus und klappt auf.
  box(c,x-22,y-12,45,25,'#6d3e46');box(c,x-21,y-11,43,22,'#b76847');
  box(c,x-20,y-10,41,15,'#d68d56');box(c,x-4,y-11,9,22,'#eba965');
  box(c,x-22,y-12,45,2,'#f6c27b');
  label(c,String(crate.index+1),x,y-3,1,'#412941');
  if(brake){
    const py=Math.round(194+18*Math.min(1,brake*2));
    box(c,63,189,9,33,'#3a4765');box(c,66,193,3,25,'#172036');
    box(c,61,py-2,13,5,palette.p);
    operator(c,1,51,201,66,py);
  }
  if(brake>.38){
    const rise=Math.min(1,(brake-.38)*2.5);
    for(const sign of [-1,1]){
      for(let i=0;i<17;i++){
        box(c,x+sign*(21+i),y-11-i*rise*.6,1,3,'#ffe09f');
      }
    }
    const py=Math.round(y-9-16*rise);
    box(c,x-11,py,23,9,'#62efc0');
    for(const side of [-1,1]){
      box(c,x+side*8-2,py-3,5,5,'#a0ffd8');
      box(c,x+side*5-1,py+3,3,2,'#14334a');
    }
    box(c,x-4,py+6,9,3,'#163449');
  }
  for(const clip of m.targets){
    const cx=x+clip.x-Math.round(crate.x),cy=clip.y;
    if(clip.done){
      box(c,cx-4,cy-5,9,11,'#623e4b');checkmark(c,cx,cy);continue;
    }
    const flash=Math.floor(5*t)%2;
    targetFrame(c,clip,palette.w,flash?palette.p:palette.r);
    box(c,cx-2,cy-3,5,2,palette.w);box(c,cx-1,cy-1,3,5,palette.d);
  }
}

function switchboard(c,g){
  const m=g.mission,centre=m.targets[2];
  // Jede Leitung führt von ihrem Schalter über dessen Reihe zur Schutzplatte.
  for(let i=0;i<2;i++){
    const s=m.targets[i],side=i?1:-1;
    const col=s.done?'#344064':s.open?'#629699':'#594e77';
    const railY=i?151:129;
    const wireX=i?292:28;
    box(c,Math.min(wireX,s.x),railY,Math.abs(s.x-wireX)+1,1,col);
    box(c,wireX,railY,1,s.y-railY+1,col);
    box(c,Math.min(wireX,s.x),s.y,Math.abs(wireX-s.x)+1,1,col);
    box(c,Math.min(s.x,centre.x),railY,Math.abs(centre.x-s.x),1,col);
    box(c,centre.x+side*8,Math.min(railY,centre.y),1,Math.abs(railY-centre.y),col);
    if(s.done){
      targetFrame(c,s,'#548b8c','#20384c');checkmark(c,s.x,s.y);
    }else if(s.open){
      targetFrame(c,s,palette.w,'#208b89');
      box(c,s.x-4,s.y-4,9,9,palette.c);
      box(c,s.x-2,s.y-2,5,5,palette.w);
      const remaining=((g.beat%2?0:1)+g.march/rooms[2].march)/2;
      box(c,s.x-8,s.y+10,Math.ceil(17*remaining),1,palette.c);
    }else{
      targetFrame(c,s,'#7e82a9','#34334d');
      for(let j=-5;j<6;j+=3)box(c,s.x-6,s.y+j,13,1,'#777795');
    }
  }
  const x=centre.x,y=centre.y;
  targetFrame(c,centre,centre.open?palette.w:'#6c728d','#644252');
  box(c,x-3,y-6,7,13,palette.y);
  box(c,x-4,y-2,9,5,palette.w);
  for(let i=0;i<2;i++){
    const left=i===0,done=m.targets[i].done;
    const px=left?x-8:x;
    if(done){
      box(c,x+(left?-14:9),y-7,6,15,'#43496c');
      box(c,x+(left?-14:14),y-7,1,15,'#889cb6');
    }else{
      box(c,px,y-8,9,17,'#3e4469');
      for(let j=-6;j<7;j+=4)box(c,px+1,y+j,7,2,'#8287a9');
    }
  }
  if(m.outro){
    const phase=reduced.matches?1:Math.min(1,m.outro*1.8);
    box(c,x-13,174,27,34,'#273354');
    box(c,x-8,177,17,28,palette.d);
    const py=Math.round(179+24*phase);
    box(c,x-2,Math.min(191,py),5,Math.abs(191-py)+1,'#9598c3');
    box(c,x-9,py-2,19,5,palette.p);box(c,x-8,py-2,17,1,palette.w);
    operator(c,2,137,186,x-7,py);
    // Der Kasten ist stromlos, nur die letzte Rolle dreht noch aus.
    bigBrush(c,{x:160,y:226,w:29,h:15,hits:0},Math.round(18*phase*(2-phase)));
  }
}

function bigBrush(c,target,roll){
  const {x,y,done,hits}=target;
  const rim=done?'#667095':palette.w,steel=done?'#303956':'#e77658';
  targetFrame(c,target,rim,steel);
  box(c,x-12,y-5,25,11,'#321e3e');
  for(let j=-4;j<=4;j++){
    for(let i=0;i<23;i++){
      const phase=(i+Math.floor(j*.6)+roll+32)%8;
      const light=done?'#7383a0':j<0?'#fff7b7':'#ed9a4d';
      if(phase<4)box(c,x-11+i,y+j,1,1,phase===3?steel:light);
    }
  }
  for(let i=0;i<2;i++){
    box(c,x-8+9*i,y-11,8,3,'#181937');
    box(c,x-7+9*i,y-10,6,2,i<hits?palette.c:'#6c557c');
  }
  if(done){
    box(c,x-5,y-5,11,11,palette.d);checkmark(c,x,y);
  }
}
function chief(c,g){
  const m=g.mission,b=m.boss,motor=m.targets[2],x=b.x,y=b.y;
  const out=reduced.matches&&m.outro?1:m.outro;
  const turn=reduced.matches?0:Math.floor(26*g.t);
  const jolt=out&&out<.6?Math.round(Math.sin(out*71)*2):0;
  // Zweistufiges Chassis mit gestanzten Lüftungsschlitzen und Lichtern.
  c.save();c.translate(x,y+jolt);
  box(c,-31,-36,63,6,'#535c91');box(c,-27,-38,55,3,'#7389b6');
  box(c,-48,-31,97,43,'#294765');box(c,-56,-24,113,33,'#294765');
  box(c,-59,-18,119,23,'#335779');
  box(c,-45,-31,91,2,'#96bfd3');box(c,-53,-25,107,2,'#608fb0');
  box(c,-59,-4,119,13,'#1e314b');box(c,-55,9,111,4,'#427197');
  for(const sign of [-1,1]){
    c.save();c.scale(sign,1);
    // Schräger Blick, Zierleisten, seitliche Rollenführungen.
    box(c,9,-24,30,11,'#101630');box(c,12,-22,24,7,'#391e41');
    for(let i=0;i<4;i++){
      box(c,12+i*6,-19-i,6,4,out?'#5e566d':'#ff5b69');
      if(!out)box(c,15+i*5,-18-i,4,1,'#ffcf8a');
    }
    box(c,42,-17,10,13,'#182d4c');
    for(let i=0;i<3;i++)box(c,44,-15+4*i,6,2,'#5d84a2');
    box(c,28,12,5,8,'#7999bc');box(c,49,12,5,8,'#7999bc');
    box(c,59,-10,5,14,'#263652');box(c,60,-9,4,8,'#7e6385');
    for(let i=0;i<6;i++)box(c,19+6*i,1,3,3,'#536886');
    c.restore();
  }
  for(let i=0;i<3;i++){
    box(c,-10+7*i,-34,6,4,'#151735');
    box(c,-9+7*i,-33,4,2,motor.hits>i?palette.c:'#a65c61');
  }
  c.restore();
  if(motor.open){
    targetFrame(c,motor,palette.w,'#d25453');
    const cx=motor.x,cy=motor.y;
    box(c,cx-8,cy-7,17,15,'#541f46');
    for(let i=0;i<8;i++){
      const a=i*Math.PI/4+turn*.06;
      box(c,cx+6*Math.cos(a)-1,cy+6*Math.sin(a)-1,3,3,palette.y);
    }
    sparkle(c,cx,cy,4,palette.w);
    box(c,cx-11,cy+13,23,2,'#39446a');
    box(c,cx-11,cy+13,Math.ceil(23*b.window/MOTOR_WINDOW),2,palette.y);
  }else{
    targetFrame(c,motor,'#7695b0','#212b4c');
    for(let j=-8;j<9;j+=4)box(c,x-10,motor.y+j,21,2,'#485985');
    if(b.wait>0&&!out){
      box(c,x-11,motor.y+13,23,2,'#39446a');
      box(c,x-11,motor.y+13,Math.ceil(23*(1-b.wait/MOTOR_WAIT)),2,palette.c);
    }
  }
  for(const brush of m.targets){
    if(brush.kind!=='brush')continue;
    const sign=brush.x<x?-1:1;
    const roll=out?Math.round(26*(g.t-out*BOSS_END)+27*out*(2-out)):turn;
    bigBrush(c,brush,reduced.matches?0:sign*roll);
  }
  if(g.warning)for(const lane of g.warning.lanes){
    warningMark(c,lane.x,lane.y,0);
    for(let j=0;j<5;j++)box(c,lane.x,lane.y+8+6*j,2,2,palette.y);
  }
}
function delivery(c,g){
  const m=g.mission,b=m.boss;
  const drop=reduced.matches?1:Math.max(0,Math.min(1,(m.outro-.2)/.7));
  const x=b.x+(g.x-b.x)*drop;
  can(c,x,b.y+4+(PLAYER_Y-b.y-1)*drop*drop);
  if(drop===1){
    for(const side of [-1,1])sparkle(c,g.x+16*side,PLAYER_Y-9,2,palette.y);
  }
}

function warehouseResult(c,g){
  const lost=g.state==='lost',next=rooms[g.wave+1],final=g.state==='won'&&!g.practice;
  box(c,0,87,320,238,'#07091aea');
  box(c,0,89,320,26,'#080a1b');
  if(final){
    label(c,'LIEFERUNG GESICHERT',160,101,2,'#7df1d1');
    for(let i=0;i<4;i++)colleague(c,i,79+54*i,143,2);
    label(c,'DIE LETZTE DOSE GEHÖRT TED',160,171,1,'#ffe49c');
    label(c,g.score+' PUNKTE',160,185,1,'#efeeff');
    can(c,160,264);
    for(const side of [-1,1])sparkle(c,160+side*23,264,2,palette.y);
    return;
  }
  colleague(c,g.wave,160,115,2);
  const title=lost?'NAPF VERLOREN':g.practice?'ÜBUNG GESCHAFFT':'RAUM '+(g.wave+1)+' GESCHAFFT';
  label(c,title,160,143,2,lost?'#ff7886':'#78ffca');
  const text=lost?'RAUM '+(g.wave+1)+'  '+g.mission.name.toUpperCase():
    g.practice?'OHNE REKORD':'WEITER ZU '+next.name.toUpperCase();
  label(c,text,160,166,1,'#ffe39f');
  const reward=g.lives<3?'NEUE DECKUNG +1 LEBEN':'NEUE DECKUNG';
  label(c,lost||g.practice?g.score+' PUNKTE':reward,160,181,1,'#e8efff');
}
