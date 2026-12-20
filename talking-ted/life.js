// Eine Spieluhr für Abläufe, Übergänge und Pausen. Kein nachlaufender Szenen-Timer.
(() => {
  'use strict';
  const {sin,cos,abs,min,max,random,PI}=Math;
  const {ease,clamp,mix}=TedDraw;
  const range=(a,b)=>a+random()*(b-a);
  const pick=items=>items[Math.floor(random()*items.length)];
  const pulse=(t,start,end,fade=.23)=>ease((t-start)/fade)*ease((end-t)/fade);
  const softPart=part=>['cheek','head','chin'].includes(part);
  const defaults={pose:'lounge',x:0,y:580,scale:1,jump:0,roll:0,alpha:1,run:0,wiggle:0,
    close:0,focus:0,tilt:0,press:0,wide:0,fear:0,sniff:0,dip:0,chin:0,shake:0,tail:0,
    paw0:0,paw1:0,ear0:0,ear1:0,lick:0,lickDir:0,drink:0,yawn:0,groom:0,lift:0,reach:0,
    ring:0,hand:0,glance:0,glanceX:0,knead0:0,knead1:0,turn:0,yaw:0,chew:0,chewSide:0,
    push:0,land:0,flight:0,extension:0,lookX:0,lookY:0,sign:0,answer:0,quick:false};
  class TedLife {
    constructor(audio,ui,ball) {
      Object.assign(this,{audio,ui,ball,time:0,age:0,scene:'idle',pose:'lounge',mic:'off',
        next:range(7,12),manual:-10,decideAt:0,sign:0,lastTouch:-10,patTime:0,touch:null,wait:0,
        sight:{x:0,y:0,until:0},glance:0,callCount:0,open:false,air:0,ambient:0,
        greeted:false,past:[],bell:0,weather:random()<.49,napping:false,firstPhoto:true});
      // Session only. Keep a toy name or a hang-up, never microphone data.
      this.memories=new Map();
      this.reminders={ball:0,phone:0};
      this.remindAfter=0;
      this.mood={hunger:.72,tired:.38,cuddle:range(.42,.9),play:.32,curiosity:.62,
        patience:.86,content:.54,attention:.73,hour:new Date().getHours()};
      this.likes={sauce:.94,quiet:range(.35,.66),company:range(.48,.88)};
    }
    get phone(){return this.scene==='phone';}
    get stuck(){return this.scene==='fly'&&this.age>=4&&this.age<6&&!this.freed;}
    get away(){return this.scene==='away'&&this.age>1.1&&this.age<8.3;}
    status(){
      this.ui.status({phone:this.phone,mic:this.mic,night:this.scene==='night',away:this.away,
        place:['night','balcony','sofa'].includes(this.scene)?this.scene:'idle',thinking:!!this.decideAt,
        stuck:this.stuck,ball:this.ball.active,feeding:['wet','dry','water'].includes(this.scene),
        raised:['idle','phone','hang','sleep','wake','groom','stretch','yawn','carrot','bird','pups'].includes(this.scene)});
    }
    fx(name,pan=0,gain=1){this.audio.fx(name,pan,gain);}
    say(group,id){
      if(this.decideAt||this.time-this.manual<1.5||this.audio.busy||this.mic==='recording')return false;
      return this.audio.say(group,id);
    }
    point(x,y){this.sight={x,y,until:this.time+2.4};this.mood.attention=1;}
    micChanged(state){
      const was=this.mic;
      if(state!=='off')this.remindAfter=max(this.remindAfter,this.time+5);
      this.mic=['asking','listening','playing','recording'].includes(state)?state:'off';
      if(was==='playing'&&state==='off'&&this.scene==='idle'&&random()<.3)this.echoAt=this.time+.68;
      this.status();
    }
    answer(yes,long){
      if(this.scene==='away')this.enter('return');
      if(this.scene==='sleep')this.enter('wake');
      this.manual=this.time;this.sign=yes?1:-1;
      const g=yes?'ja':'nein';
      this.audio.say(g,long?undefined:g+'_01');
      this.wait=this.age+range(5,8);
    }
    heard(){
      if(this.phone&&this.time-this.manual>1.3){
        this.replyAt=max(this.age+.48,2.35);this.wait=this.replyAt+range(5,10);
      }
    }
    reply(fromMic=false){
      if(this.audio.busy||this.time-this.manual<1.6||this.mic==='recording')return;
      const r=random()*(fromMic ? .9 : 1);
      if(r<.7)this.answer(r<.35,random()<.26);
      else if(r<.9)this.say('telefon');
      else if(r<.975)this.fx(pick(['purr','sigh','laugh']));
      this.eyeRoll=this.age;
    }
    remember(kind,toy){
      if(this.reminders[kind]>=2)return;
      const due=this.memories.get(kind)?.due??this.time+12;
      this.memories.set(kind,{kind,toy,due});
    }
    releaseToy(x,y,stamp){
      if(!this.ball.drag)return;
      this.ball.up(x,y,stamp);
      if(this.ball.power>80)this.remember('ball',this.ball.material);
    }
    recall(){
      if(!this.memories.size||this.time<this.remindAfter||this.age<2||this.touch||
         this.time-this.lastTouch<2||this.time-this.manual<3||this.audio.busy||this.mic!=='off')return;
      for(const [kind,memory] of this.memories){
        if(this.time<memory.due)continue;
        const phone=kind==='phone',again=this.reminders[kind]++>0;
        const text=phone
          ? (again?'Schon wieder aufgelegt. Ich war noch beim Miau.':'Du hast vorhin aufgelegt. Ich hätte Ja gesagt.')
          : (again?memory.toy+'? Diesmal holst du das Ding.':memory.toy+' von vorhin? Ich weiss genau, wer geworfen hat.');
        this.memories.delete(kind);
        this.remindAfter=this.time+24;
        this.recollection={kind,at:this.time};
        this.next=max(this.next,this.age+4);
        this.fx(phone?'sigh':'chirp',phone?-.45:.35,.62);
        this.ui.caption(text,3.4);
        break;
      }
    }
    enter(scene) {
      const old=this.scene;
      if(old==='phone'&&scene!=='phone'&&this.age<this.maxCall)this.remember('phone');
      this.recollection=null;
      if(old==='phone'&&scene!=='hang')this.fx('hang',-.45);
      if(old==='ball'&&scene!=='ball')this.ball.stop();
      if(old==='fly')this.audio.loop('fly',false);
      if(old==='sleep')this.audio.loop('snore',false);
      if(old==='night'){this.audio.loop('wind',this.open);this.audio.loop('snore',false);}
      if(old==='balcony')this.audio.loop('wind',this.open);
      if(scene!==old&&this.mic!=='off')this.audio.listen(null);
      this.echoAt=this.replyAt=0;
      this.scene=scene;this.age=0;this.seed=random();this.lastStep=0;this.freed=false;
      this.stopPet();
      switch(scene) {
        case 'idle':this.next=range(6,13);break;
        case 'phone':this.eyeRoll=0;this.wait=range(6.2,9);this.maxCall=range(58,103);this.callCount++;this.fx('ring',-.56);break;
        case 'hang':if(this.time-this.manual>.55)this.audio.say('auflegen');break;
        case 'night':this.audio.loop('wind',false);this.napping=false;break;
        case 'sleep':this.audio.loop('snore',true);break;
        case 'wake':this.fx('spring');this.mood.tired=.2;break;
        case 'wet':this.fx('pouch',-.3);break;
        case 'dry':this.fx('box',-.36);break;
        case 'bird':this.fx('bird',.78);break;
        case 'balcony':this.weather=!this.weather;this.fx('window',.73);this.audio.loop('wind',true);break;
        case 'carrot':this.fx('rustle',.65,.55);break;
        case 'away':case 'distance':case 'sofa':this.fx('spring');break;
        case 'pups':this.farted=true;break;
        case 'fly':this.audio.loop('fly',true,.7);break;
        case 'photo':
          this.say('baum',this.firstPhoto?'baum_03':undefined);
          this.firstPhoto=false;break;
      }
      this.status();
    }
    act(a) {
      if(a==='decide'){
        if(this.decideAt)return;
        if(this.mic!=='off')this.audio.listen(null);
        this.audio.stop(this.audio.speech);
        this.ui.caption('');
        if(this.scene==='away'||this.scene==='sleep')this.enter('idle');
        if(this.scene==='night'&&this.napping)this.age=22.75;
        if(this.scene==='idle'){this.pose='sit';this.next=max(this.next,this.age+6);}
        this.stopPet();
        this.manual=this.time;this.sign=0;this.replyAt=this.echoAt=0;
        this.decideAt=this.time+(this.ui.settings.reduce?.45:1.14);
        this.wait=this.age+range(7,10);
        this.status();
        return;
      }
      this.decideAt=0;
      if(a==='yes'||a==='no'||a==='yesLong'||a==='noLong')return this.answer(a.startsWith('yes'),a.endsWith('Long'));
      if(a==='random'){
        if(this.scene==='away')this.enter('return');
        if(this.scene==='sleep')this.enter('wake');
        if(this.scene==='idle'&&this.pose==='curl')this.pose='sit';
        const line=this.audio.randomLine();
        this.manual=this.time;this.replyAt=0;this.echoAt=0;
        this.wait=this.age+range(6,10);
        this.sign=line?.id.startsWith('ja_')?1:line?.id.startsWith('nein_')?-1:0;
        return;
      }
      if(a==='mic'){
        if(!this.phone&&this.mic==='recording'){this.audio.finishEcho();return;}
        if(this.mic!=='off'){
          const stopping=this.mic==='playing';
          this.audio.listen(null);
          // Ein bewusster Stopp soll keinen spontanen Nachsatz auslösen.
          this.echoAt=0;
          if(stopping)this.next=max(this.next,this.age+2);
          return;
        }
        if(!this.phone){this.enter('idle');this.pose='lean';}
        this.audio.listen(this.phone?'phone':'echo');return;
      }
      if(a==='phone') {
        this.hangLift=this.view?.lift||0;this.hangHand=this.view?.hand||0;
        this.enter(this.phone?'hang':'phone');return;
      }
      if(a==='window'){
        this.open=!this.open;this.audio.loop('wind',this.open);this.fx('window',.65);
        if(this.scene==='idle'&&this.open)this.enter('window');
        else if(this.scene==='window')this.enter('idle');return;
      }
      if(a==='ball'){
        if(this.scene!=='ball')this.enter('ball');this.ball.start();this.status();return;
      }
      if(a==='help'&&this.stuck){this.freed=true;this.fx('click');this.fx('purr');this.age=6;return;}
      if(a==='call'){this.enter('return');return;}
      if(a==='night'&&this.scene==='night'){this.enter('idle');return;}
      if(a==='sleep'&&this.scene==='sleep'){this.enter('wake');return;}
      this.enter(a);
    }
    stopPet(){
      if(this.purring)this.audio.loop('purr',false);
      this.purring=false;this.touch=null;
    }
    // Die Kontaktdauer läuft unabhängig vom Abstand zwischen sichtbaren Reaktionen.
    petFor(seconds,rubbing,part){
      if(!this.touch)return;
      this.lastTouch=this.time;
      this.touch.until=max(this.touch.until,this.time+.16);
      if(!softPart(part))return;
      const m=this.mood;
      this.patTime+=seconds*(rubbing?1.35:1);
      m.content=clamp(m.content+.12*seconds);m.cuddle=clamp(m.cuddle-.06*seconds);
      const limit=(1.1+2.5*m.content+2.3*m.cuddle)*this.likes.company+1.25;
      if(this.scene==='idle'&&(this.patTime>limit||m.cuddle<.11||m.patience<.08)){
        m.cuddle=.09;m.patience=.16;this.patTime=0;this.enter('distance');
      }
    }
    pet(part,style,x) {
      if(!part||this.stuck||this.away)return;
      if(this.scene==='night'&&this.view?.bedPhase==='curl'&&style==='tap'){
        this.age+=22.85-this.age%46;this.audio.loop('snore',false);this.napping=false;
      }
      if(this.scene==='sleep'&&part!=='cheek'&&part!=='chin')this.enter('wake');
      if(this.scene==='distance'&&this.age<5)return;
      const m=this.mood,soft=softPart(part);
      if(!soft&&this.purring)this.stopPet();
      const more=style!=='tap';
      const dt=this.time-this.lastTouch;
      const elapsed=more&&this.touch?.until>=this.time?dt:0;
      if(dt>2.6)this.patTime=0;
      this.lastTouch=this.time;
      this.touch={part,style,x,until:this.time+(more?.77:.57)};
      if(soft&&(more||part!=='head')){
        if(!more)this.patTime+=.53;
        this.petFor(elapsed,style==='rub',part);
        if(!this.touch)return;
        if(!this.purring&&m.cuddle>.19){
          this.purring=true;this.audio.loop('purr',true);
          if(this.scene==='idle'&&random()<.21)this.say('kraulen');
        }
        if(this.scene==='idle'&&more)this.pose='loaf';
      }else if(!more){
        if(part==='nose') {this.sneeze=random()<.38;this.fx(this.sneeze?'sneeze':'chirp',0,.6);}
        else if(part==='belly'){m.patience-=.14;this.fx('spring');if(this.scene==='idle')this.pose=pick(['side','lounge','loaf']);}
        else if(part.startsWith('paw'))this.fx('step',0,.63);
        else if(part==='head'&&this.scene==='idle'&&random()<.45)this.fx('meow');
      }
    }
    autonomous(){
      const m=this.mood;
      if(this.touch||this.mic!=='off'||this.audio.busy||this.time-this.manual<3)return;
      const options=[['pose',3.5],['groom',1],['stretch',.61],['yawn',m.tired*1.43],['bird',m.curiosity*.9],
        ['fly',m.curiosity*.72],['ball',m.play*1.21],['away',.23],['sofa',.24],
        ['sleep',m.tired*.8],['hungry',m.hunger*.92],['look',1.35]];
      if(!this.farted&&['lounge','side','loaf'].includes(this.pose))options.push(['pups',.08]);
      const available=options.filter(([id])=>!this.past.includes(id));
      let n=random()*available.reduce((a,[,w])=>a+w,0);
      const event=available.find(([,w])=>(n-=w)<=0)?.[0]||'pose';
      this.past=[...this.past.slice(-2),event];this.next=this.age+range(6,14);
      if(event==='pose'){
        this.pose=pick(['sit','arm','side','loaf','lounge','curl'].filter(p=>p!==this.pose));
        this.fx('spring',0,.33);if(random()>.4+this.likes.quiet*.7)this.say('sessel');
      }else if(event==='hungry'){this.fx('beg');if(random()>.3)this.say('hunger');this.pose='lean';}
      else if(event==='look'){if(random()>.75)this.say('beobachten');this.pose='sit';}
      else this.act(event);
    }
    step(dt,l) {
      const last=this.age;
      this.age+=dt;this.time+=dt;
      const t=this.age,now=this.time,m=this.mood,scene=this.scene;
      const at=(n)=>last<n&&t>=n, span=(a,b)=>ease((t-a)/(b-a));
      const beat=(a,b,f)=>pulse(t,a,b,f);
      const {half,seat,scale,floor,win,phone,food}=l;
      m.hunger=clamp(m.hunger+dt*.0028);
      m.tired=clamp(m.tired+dt*(scene==='sleep'?-.053:.0021));
      m.cuddle=clamp(m.cuddle+dt*.008);m.play=clamp(m.play+dt*(scene==='ball'?-.045:.004));
      m.patience=clamp(m.patience+dt*.009);m.attention=clamp(m.attention-dt*.019);
      m.curiosity=clamp(m.curiosity+dt*(scene==='bird'||scene==='fly'?-.05:.003));
      if(now>=this.glance){
        this.glance=now+range(1.6,5.3)+m.tired;
        this.eyes=random()<.58?[0,0]:[range(-.95,.95),range(-.55,.56)];
      }
      if(this.decideAt&&now>=this.decideAt){
        this.decideAt=0;this.manual=now;this.sign=this.audio.decide();
        this.wait=t+range(6,9);this.replyAt=this.echoAt=0;
      }
      if(this.echoAt&&now>this.echoAt){this.echoAt=0;this.say('beobachten');}
      if(this.touch&&this.touch.until<now)this.stopPet();
      const v={...defaults,scene,t,clock:now,pose:this.pose,scale,y:seat,voice:this.audio.frame(),
        open:this.open,dark:m.hour<7||m.hour>=20?.36:m.hour>=17?.14:0,reduce:this.ui.settings.reduce,
        sign:this.sign,answer:clamp((now-this.manual)/.92),lookX:this.eyes[0],lookY:this.eyes[1]};
      const look=(x,y)=>{
        v.lookX=clamp((x-v.x)/(max(145,half*.58)),-1,1);
        v.lookY=clamp((y-v.y+285*v.scale)/294,-1,1);
      };
      const leap=(from,to,height)=>{
        const duration=to-from,u=clamp((t-from)/duration);
        const {f,air,push,land,reach}=TedMotion.leap(u);
        v.jump=height*air;v.push=push;v.land=land;v.flight=air;v.extension=reach;
        if(at(from+duration*.78))this.fx('step',0,.64);
        return f;
      };
      const trip=(a,b,c,d,h)=>t<c?leap(a,b,h):1-leap(c,d,h*1.38);
      const travel=(x,y,k,p)=>{
        v.x=x*p;v.y=mix(seat,y,p);v.scale=mix(scale,k,p);
      };
      const end=(after,pose='lounge')=>{if(t>after){this.pose=pose;this.enter('idle');}};
      if(now<this.sight.until&&m.attention>.25)look(this.sight.x,this.sight.y);
      if(now-this.manual<1.5&&!this.sign){
        v.tilt=.09*sin((now-this.manual)*PI);v.ear0=-.31;v.focus=.8;
      }
      if(this.mic!=='off'){v.focus=1;v.ear0=v.ear1=-.3;}
      switch(scene){
        case 'idle':
          if(this.pose==='curl')v.close=.98;
          if(this.mic!=='off')v.pose='lean';
          this.recall();
          if(this.recollection && now-this.recollection.at<2.6 && this.mic==='off' &&
             !this.touch && now-this.manual>2.6){
            const call=this.recollection.kind==='phone';
            v.pose='sit';v.close=0;v.focus=.85;
            if(call){look(phone.x,phone.y);v.ear0=-.4;v.tilt=-.14;}
            else{look(this.ball.x,this.ball.y);v.paw1=.6;v.tail=.45;}
          }
          if(t>=this.next)this.autonomous();
          break;
        case 'phone':case 'hang': {
          const active=scene==='phone';
          v.pose=active||t<.8?'phone':'lounge';
          v.lift=active?span(1.26,2.07):this.hangLift*(1-span(.43,1.23));
          v.phone=phone;
          TedMotion.call(v,active,this.hangHand||0);
          v.reach=active?beat(.83,2.29,.37):this.hangLift*beat(.28,1.67,.38);
          v.x=-max(0,abs(phone.x)-247*scale)*v.reach*(1-v.lift);
          v.tilt=-.14*v.reach*(1-v.lift);
          v.ring=active&&t<1.25?sin(t*54)*.053:0;
          v.ear0=active?beat(.05,.72):0;v.ear1=active?beat(.21,.58):0;
          if(active){
            if(t<.8||t>1.1&&t<1.65)look(phone.x,phone.y);
            else if(t<2.4){v.lookX=v.lookY=0;v.close=.24;}
            if(at(1.32))this.fx('pick',-.5);
            if(at(2.12)&&this.time-this.manual>1.3&&(this.manual<=now-t||!this.audio.busy)&&this.mic!=='recording')this.audio.say('anruf',this.callCount===1?'anruf_01':undefined);
            if(t>2.35){
              v.tilt=.085*sin(t*1.1)+.04*sin(t*2.12);
              if(sin(t*.92)>.84)look(win.x,win.y);
              if(this.eyeRoll&&t-this.eyeRoll<1.15&&!v.glance)v.lookY=-.48*sin(PI*(t-this.eyeRoll)/1.15);
              if(v.glance){v.lookY=-.11;v.lookX=0;v.tilt-=.065*v.glance;}
              if(this.mic==='recording'){v.lookX=0;v.lookY=-.12;v.tilt=-.135;}
              if(this.replyAt&&t>this.replyAt){this.replyAt=0;this.reply(true);}
              if(t>this.wait&&this.mic==='off'){this.wait=t+range(5,10);this.reply();}
              if(t>this.maxCall){this.hangLift=1;this.hangHand=v.hand;this.enter('hang');}
            }
          }else{
            if(t<1.5)look(phone.x,phone.y);
            if(at(1.28))this.fx('hang',-.58);end(1.72);
          }break;
        }
        case 'groom':case 'stretch':case 'yawn':
          v.pose=scene==='stretch'?'stretch':'lounge';
          if(scene==='groom'){
            v.groom=beat(.15,3.65,.46);v.lick=v.groom*max(0,sin(t*10));v.lickDir=1;v.close=.64;v.tilt=.17;
            if(at(.9)||at(1.56)||at(2.13)||at(2.8))this.fx('lick');
          }else if(scene==='yawn'){v.yawn=beat(.18,2.46,.82);v.chin=v.yawn;if(at(.43))this.fx('yawn');}
          else{v.close=.72;v.tail=beat(.35,1.92);if(at(.2))this.fx('spring');}
          end(scene==='groom'?4:2.87,'loaf');break;
        case 'sleep':
          v.pose='curl';v.close=span(.21,1.1);v.tilt=-.04;v.ear0=sin(t*.6)**18*.35;
          if(t>24+this.seed*28)this.enter('wake');break;
        case 'wake':
          v.pose='sit';v.quick=true;v.focus=v.wide=beat(0,1.24,.13);end(1.5,'sit');break;
        case 'distance':case 'away':case 'return':{
          const away=scene==='away',back=scene==='return';
          const p=back?1-leap(.03,1.82,115):away?trip(.16,1.54,8.28,10.66,85):trip(.62,1.82,7.6,9.2,82);
          travel(away||back?-half-219:min(half*.51,390),floor,.64,p);
          v.pose=p>.99?'loaf':'stand';v.lookX=v.lookY=0;v.tilt=.07;
          if(away&&(at(2.13)||at(5.44)))this.fx('distant',-.88,.8);
          if(!away&&!back&&at(2.62)&&this.seed>.56)this.say('abstand');
          if((away&&at(10.5))||(back&&at(1.82)))this.say('allein');
          end(back?2.3:away?11:9.7,'loaf');break;
        }
        case 'pups':
          v.pose='lounge';v.tail=beat(.23,.75,.19);
          if(at(.45))this.fx('fart');v.sniff=beat(1.6,2.7);v.tilt=beat(2.2,4.8)*.16;
          if(t>2.4){v.lookX=v.lookY=0;}
          if(at(3.65))this.say('pups');
          if(t>5.3&&this.seed>.63&&!this.open)this.enter('distance');else end(6);break;
        case 'photo':
          v.photo=beat(0,6.8,.29);look(-half*.6,180);
          if(at(3.46))this.say('baum','baum_04');end(6.92);break;
        case 'sofa':{
          const drop=span(2.63,3.48),p=trip(0,1,6.23,7.53,59);
          const perch=min(half*.18,166),landing=l.vertical?0:-155;
          travel(mix(perch,landing,drop),mix(554,floor-17,drop),min(.83,scale*.84),p);
          v.sofa=p;v.close=beat(.85,2.68,.42);
          v.pose='side';v.roll=-PI*2*drop;v.wide=beat(2.74,3.56,.15);v.pillow=p;
          if(at(3.38))this.fx('thud',-.7);if(at(4.16))this.say('sofa');end(7.6);break;
        }
        case 'ball':{
          this.ball.update(dt,min(scale,1),m.play);
          if(!this.ball.active){this.pose='loaf';this.enter('idle');break;}
          const a=this.ball.cat;
          v.focus=.75;v.pose='lean';v.quick=true;
          if(a){
            Object.assign(v,{x:a.x,y:a.y,scale:a.scale*min(scale,1),jump:a.jump,run:a.run,
              flight:a.flight,push:a.push,land:a.land,extension:a.extension,
              wiggle:a.wiggle,pose:a.rest>.06?'curl':a.crouch>.34?'prowl':'stand',close:a.rest});
            v.hunt=a.foot;
            v[a.pawSide===1?'paw1':'paw0']=a.paw;
            v.dip=a.crouch*.63+.22*a.paw;
            if(a.turn)v.tilt=.19*a.pawSide*a.turn/.24;
          }
          const bell=this.ball.bell, age=bell?this.ball.clock-bell.at:Infinity;
          if(age<.32)v[bell.side<0?'ear0':'ear1']+=.94*(1-ease((age-.09)/.23));
          look(age<.09?bell.x:this.ball.x,age<.09?bell.y:this.ball.y);
          if(this.ball.kind===2){
            // Beim Steigen den Scheitel vorwegnehmen, danach der echten Höhe folgen.
            const apex=this.ball.z+max(0,this.ball.vz)**2/4160;
            v.dip-=.62*clamp((apex+this.ball.z)/395);
            v.lookY=clamp(v.lookY-.38*clamp(apex/190),-1,1);
          }
          if(this.ball.mode==='search'){
            const wait=this.ball.kind===1&&this.ball.hidden==='chair'?.36:0;
            v.dip+=.41*ease((this.ball.timer-wait)/.38);
            v.tilt=(a?.pawSide||1)*.16*ease(this.ball.timer/.4);
          }
          break;
        }
        case 'wet':case 'dry':case 'water':{
          const wet=scene==='wet',water=scene==='water',dry=scene==='dry';
          const p=trip(1.47,2.31,5.67,6.72,89);
          const bowl=water?l.water:food;
          travel(bowl.x+10,bowl.y-7,min(.71,scale*.85),p);
          v.pose=t<1.53?'lean':t<2.16?'stand':t<5.68?'loaf':'sit';
          v.quick=wet&&m.hunger>.45;v.focus=wet?1:.43;v.wide=wet?beat(.04,2.14):0;
          v.ear0=v.ear1=-beat(.01,.81)*.65;
          look(bowl.x,bowl.y);v.paw0=wet?beat(.31,1.46)*abs(sin(t*8)):dry?beat(2.1,2.71):0;
          if(!water){
            const pack=dry?l.dry:l.packet,start=.78,duration=.62,fall=.24;
            v.packLift=beat(.02,2.13,.65);v.packTilt=beat(.32,1.94,.45);
            if(!v.reduce&&t<1.48){
              const raisedY=mix(pack.y,bowl.y-bowl.w*1.72,v.packLift);
              look(mix(pack.x,bowl.x,v.packLift),mix(raisedY,bowl.y,span(start,1.48)));
            }
            if(t>=start&&t<=start+duration+fall)v.pour={elapsed:t-start,duration,fall};
            v.fill=span(start+fall,start+fall+duration)*(1-span(dry?5.45:2.46,dry?6.7:4.83));
            if(at(start+fall))this.fx(dry?'kibble':'wetFood',bowl.x/half);
          }
          v.sniff=dry?beat(1.85,3.51):beat(4.71,5.45);
          if(water){
            v.dip=beat(2.04,4.93,.39)*(.78+.18*sin(t*11));
            // Pro Zungenschlag ein kurzer Laut, ohne Wasserstrahl beim Start.
            const phase=(t-2.23)*17;
            v.drink=beat(2.13,4.78);v.lick=v.drink*max(0,sin(phase));
            if(t>2.23&&t<4.78&&Math.floor(phase/(2*PI))>Math.floor((phase-dt*17)/(2*PI))){
              this.fx('drink',bowl.x/half,range(.8,1.03));
            }
          }else TedMotion.meal(v,this.seed);
          v.lick+=beat(4.86,5.6,.22);
          v.lickDir=beat(4.89,5.6)*.48;
          if(wet&&at(.62))this.fx('tear');
          if(wet&&at(.21))this.say(random()<.72?'nass':'acht');
          if(wet&&at(1.29)&&!this.audio.busy)this.fx('beg');
          if(dry&&(at(3.33)||at(3.67)))this.fx('crunch',bowl.x/half,range(.83,1.05));
          if(dry&&t>3.45){v.tilt=.14;v.lookX=v.lookY=0;v.pose='lounge';}
          if(dry&&at(3.97))this.say('trocken');
          if(wet&&(at(2.65)||at(3.27)||at(3.89)||at(4.51)))this.fx('eat',bowl.x/half,range(.86,1.08));
          if(at(5.12)){this.fx('lick');m.hunger=clamp(m.hunger-(wet?.44:dry?.04:0));m.content=clamp(m.content+(wet?this.likes.sauce*.34:.04));}
          end(6.84,'lounge');break;
        }
        case 'carrot':case 'bird':{
          const root=scene==='carrot';
          const notice=root?.26+this.seed*.57:.22;
          const hide=root?beat(1.31,4.59,.71):beat(2.37,3.64,.44);
          v.pose=t<1.07?'sit':t<4.82?'loaf':'lean';v.quick=true;
          v.wide=beat(notice,4.44,.17);v.fear=beat(notice+.36,4.26,.26);
          v.paw0=v.paw1=v.fear*.61;v.hide=hide;v.tilt=-.09*hide;
          v.y+=hide*(root?60:48)*scale;v.x=(this.seed>.5?1:-1)*hide*scale*42;
          v.wiggle=root?0:beat(.55,2.41);
          if(root){
            v.carrot=beat(0,4.46,.45);
            if(t>notice)look(min(half*.49,264),seat-54);
            if(at(1.15))this.fx('spring');
            if(at(1.98))this.say('karotte');
          }else {
            const close=beat(1.6,3.5,.96),f=span(0,.99),out=span(4.18,5.41);
            v.bird={x:mix(half+110,win.x,f)-close*min(104,half*.19)+out*287,
              y:win.y+sin(5*t)*6-145*(1-f+out)+close*58,w:(.88+close*.56)*min(140,half*.31)};
            look(v.bird.x,v.bird.y);
            if(at(1.44)||at(4.07))this.fx('chirp');if(at(2.36))this.fx('bird',.76);
            if(at(3.36))this.say('vogel');
          }
          end(5.84,'sit');break;
        }
        case 'fly':{
          const p=trip(1.13,1.97,6.51,7.52,97);
          travel(min(half*.51,481)*(.46+.54*span(2.25,3.8)),floor-47,.69,p);
          if(t>=2.17&&t<3.39)leap(2.17,3.39,86);
          v.pose=t<1.19?'prowl':'stand';v.wiggle=beat(.09,1);v.run=beat(1.98,3.56)*(1-v.flight);
          const f=span(3.05,3.96);
          const x=mix(sin(t*4.81)*half*.47+cos(t*12)*23,win.x+span(4.3,5.33)*half,f);
          const y=mix(281+sin(t*7)*85+cos(t*15.73)*27,floor-261,f);
          v.fly={x,y};look(x,y);v.focus=.75;
          if(t<5||at(5))this.audio.loop('fly',t<5,x/half);
          v.paw1=beat(2.13,2.92)+beat(3.43,6.35)*1.4;
          v.net=beat(3.26,6.54,.52);
          if(this.stuck){
            v.paw1+=sin(18*t)*.16;v.lookX=v.lookY=0;v.tilt=-.1;
            if(at(4.22))this.say('netz');
          }
          if(at(1.21)||at(3.87))this.fx('scratch',.45,.37);
          if(at(1.41)&&this.seed>.7)this.say('fliege');
          if(at(6.1)&&!this.freed)this.fx('spring',.47,.6);
          end(7.75,'sit');break;
        }
        case 'window':{
          const p=trip(.16,1.19,5.37,6.79,72);
          travel(min(half*.68,half-102),floor-155,.55,p);
          v.pose='sit';v.lookX=.72+.23*sin(t*2);v.lookY=-.38+.22*sin(t*3);
          v.ear1=.17*cos(t*3.1);v.focus=.66;
          if(at(2.25))this.say('beobachten');end(6.96,'sit');break;
        }
        case 'balcony':{
          const warm=this.weather,until=warm?10:4;
          const p=trip(.03,1.33,until,until+1.38,76);
          travel(min(half*.34,262)*sin(PI*p),floor-12,.78,p);
          v.outside=p;v.pose=t>2&&warm?'side':'stand';v.paw1=beat(1.16,2.36);
          v.sniff=beat(1.36,2.56);v.tilt=warm?.05:-.16;
          v.lookX=sin(t*1.83)*.83;v.lookY=-.63;v.cold=!warm;
          if(at(2.4)){
            const candidates=warm?['01','06','07','08','09','10']:['01','02','03','04','05'];
            const recent=this.audio.history.recent.balkon||[];
            const ids=candidates.map(n=>'balkon_'+n),fresh=ids.filter(id=>!recent.includes(id));
            this.say('balkon',pick(fresh.length?fresh:ids));
          }
          if(at(until+.84))this.fx('window',.69);
          end(until+1.48,'loaf');break;
        }
        case 'night': {
          v.night=span(0,.73);v.close=.72*beat(.08,.56,.21);
          const a=TedMotion.bed(v,l);
          if(at(.84))this.say('nacht');
          if(a<0){
            if(v.bedPhase==='knead'&&now-this.lastStep>.51){this.fx('step',0,.18);this.lastStep=now;}
            const asleep=v.bedPhase==='curl'&&t%46>10.8;
            if(asleep!==this.napping){this.audio.loop('snore',asleep);this.napping=asleep;}
            break;
          }
          const west=a<11,u=a%11;
          const walk=pulse(u,0,4.3,.56)+pulse(u,7.78,10.97,.53);
          const dir=west?-1:1,p=pulse(u,0,10.97,3.9);
          v.x=dir*p*min(half-106,727);
          v.pan=dir*p;
          v.y=mix(seat,floor-36-p*125+sin(u*2.24)*18*walk,v.night);
          v.scale=mix(scale,min(scale,.75)-p*.18,v.night);
          v.pose=walk>.04?'stand':'sit';v.run=walk*v.night;
          v.lookX=dir*walk;v.focus=.64;
          const scratch=pulse(u,5.09,7.67,.31);
          if(scratch>0){
            v[west?'paw0':'paw1']=scratch*(1.32+.57*sin(u*26));v.lookX=dir;v.lookY=-.69;
            if(now-this.lastStep>.32){this.fx('scratch',dir*.65,.61);this.lastStep=now;}
          }
          if(u>=1.25&&u-dt<1.25)this.say('nacht');
          if(u>5.15&&u-dt<=5.15)this.say('kratzen');
          break;
        }
      }
      if(v.run>.24&&now-this.lastStep>.23){this.fx('step',v.x/half,.34);this.lastStep=now;}
      if(this.touch){
        const {part,style,x}=this.touch, rubbing=style==='rub', held=style==='hold';
        const amt=held?.64:rubbing?1:.8;
        if(part==='head'){
          v.close=.81;v.tilt=-x*.18;v.lookX=x;
          v.ear0+=.38*max(0,-x);v.ear1+=.38*max(0,x);
        }
        if(part.startsWith('ear')){v[part]=amt;v.lookX=part==='ear0'?-.75:.75;v.tilt=v.lookX*.14;}
        if(part==='nose'){v.sniff=1;if(this.sneeze){v.shake=.81;v.close=.91;}}
        if(part==='chin'||part==='cheek'||this.purring){
          v.close=rubbing?1:held?.68:.88;v.press=x*amt;v.chin=part==='chin'?1:.26;
          if(rubbing)v.press+=.16*sin(now*14);
          if(style==='stroke'){v.tail=.38;v.tilt=x*.085;}
          if(scene==='idle')v.scale*=1.055;
        }
        if(part==='belly'){v.paw0=amt;v.paw1=amt*.77;v.roll=.16*x;}
        if(part.startsWith('paw')){v[part]=amt;v[part==='paw0'?'paw1':'paw0']=.32;}
        if(part==='tail'){v.tail=amt;v.lookX=v.lookY=0;}
      }
      if(now-this.manual<1.12){v.close=0;v.lookX=v.lookY=0;}
      if(this.decideAt){
        const f=clamp((now-this.manual)/(this.decideAt-this.manual));
        const side=sin(2*PI*f)*(v.reduce?.24:1);
        v.focus=1;v.close=0;v.lookX=-.86*side;v.lookY=-.5*sin(PI*f);
        v.tilt=.125*side;v.ear0-=max(0,side)*.6;v.ear1+=min(0,side)*.6;
      }
      TedMotion.expression(v,m,this.purring);
      if(v.reduce){v.roll*=.09;v.jump*=.28;v.wiggle*=.22;v.shake=0;v.ring*=.2;}
      v.floorContact=clamp((v.y-seat)/120);
      if(l.vertical&&['side','curl'].includes(v.pose)&&scene==='idle')v.scale*=.9;
      if(l.vertical&&v.pose==='arm')v.x-=18;
      if(scene==='distance'||scene==='fly')v.x=min(v.x,half-118);
      if(v.pose==='stand'&&v.run>.15)v.tilt+=.045*sin(14*now);
      this.status();return this.view=v;
    }
  }
  globalThis.TedLife=TedLife;
})();
