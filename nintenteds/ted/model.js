import {createFur,V,clamp,mix,PI,abs,sin,cos,max,min} from './fur.js';
import {sequenceNames,sample} from './sequences.js';
import {portraits} from './portraits.js';
import {registerPose} from './portrait-rig.js';
import {restMotion,restingLeg} from './rest.js';
import {plant,stridePose} from './gait.js';
import {createHead} from './face.js';
import {spine,leg,tail} from './body.js';
const T=THREE;
export const motions={
  ...sequenceNames,
  stand:'Stehen',sit:'Sitzen',lie:'Liegen',walk:'Gehen',run:'Rennen',creep:'Schleichen',back:'Ausweichen',spin:'Drehen',look:'Beobachten',tilt:'Kopf neigen',
  blink:'Langsam blinzeln',yawn:'Gähnen',stretch:'Pfoten strecken',hindStretch:'Beine strecken',arch:'Katzenbuckel',shake:'Kopf schütteln',lick:'Nase lecken',sniff:'Schnuppern',wave:'Winken',
  paw:'Pfote',otherPaw:'Andere Pfote',rub:'Köpfchen geben',cheek:'Wange reiben',side:'Auf die Seite',roll:'Rolle',curlPaws:'Pfoten anwinkeln',knead:'Milchtritt',wrap:'Schwanz anlegen',
  wiggle:'Lauern',peek:'Um die Ecke',groom:'Pfote lecken',wash:'Gesicht waschen',hindGroom:'Hinterbein putzen',bellyGroom:'Bauch putzen',shoulderGroom:'Schulter putzen',tailGroom:'Schwanz putzen',earScratch:'Ohr kratzen',fluff:'Fell ausschütteln',
  sleep:'Schlafen',sideSleep:'Seitenschlaf',backSleep:'Rückenschlaf',cover:'Pfote vor dem Gesicht',nap:'Dösen',dream:'Träumen',wake:'Aufwachen',
  crouch:'Kauern',jump:'Springen',highJump:'Hoch springen',bat:'Anstupsen',catch:'Fangen',carry:'Tragen',drop:'Loslassen',kick:'Strampeln',scratch:'Kratzen',rear:'Aufrichten',
  eat:'Fressen',dry:'Kauen',drink:'Trinken',treat:'Leckerli',beg:'Am Napf warten',chin:'Kinn heben',brush:'Bürsten',call:'Zum Menschen',trill:'Trillern',chatter:'Klappern',cuddle:'Kuscheln',hand:'Hand berühren',greet:'Begrüssen',pet:'Streicheln'
};
const familiar=new Map(portraits.map(entry=>[entry.id,entry]));
const sleeping=['sleep','sideSleep','backSleep','cover','nap','dream'];
export const isSleeping=a=>sleeping.includes(a)||['coil','turnSleep','dreamTail','pawPillow'].includes(a);
export function createTed(){
  const root=new T.Group(),torso=new T.Group(),rollAxis=new T.Group();
  root.add(rollAxis);rollAxis.add(torso);
  const coat=createFur(),body=spine(torso,coat),face=createHead(torso,createFur(true)),tailPose=tail(torso,coat);
  const legs=[leg(torso,-1,true,coat),leg(torso,1,true,coat),leg(torso,-1,false,coat),leg(torso,1,false,coat)];
  const settleRest=restMotion();
  let remembered=null,recall=0,previousBack=0,release=0,exitWeight=0,entryTime=0;
  const accents={pitch:0,yaw:0,roll:0,lid:0,ear:0};
  const gaze=new T.Vector2(),target=V(),weights={},hits=[];
  root.traverse(m=>{if(m.userData.zone)hits.push(m)});
  const state={root,head:face.head,hits,legs,body,open:0,breath:0,action:'sleep',time:0,step:0};
  let t=0,step=0,breathPhase=0,tailPhase=0,nextBlink=2.7,blinkTime=-5,blinkLength=.34,lookX=0,lookY=0,first=true,spinAngle=0,rollAngle=0,handSide=-1;
  const w=(...keys)=>keys.reduce((n,key)=>n+(weights[key]||0),0);
  const orient=(v,goal,d)=>mix(v,goal,1-Math.exp(-d));
  state.update=function(dt,params={}){
    let {action='stand',bell,speed=0,air=0,land=0,light=1,focus=null,pet=null,mouth=0,quality='high',alert=0,carrying=false,onStep=()=>{},onLick=()=>{},freezeLook=false}=params;
    const portrait=params.portrait;
    t+=dt;
    if(state.action!==action){
      state.action=action;state.time=0;
      if(!portrait&&action==='backSleep')previousBack=(previousBack+1)%3;
      if(action==='hand')handSide=pet?.zone==='frontPaw'&&pet.dir>0?1:-1;
    }
    state.time+=dt;
    const ramp=clamp((state.time-.5*dt)/(speed?.07:.158));
    const blend=1-Math.exp(-dt*(speed?11:7.4)*(.085+.915*ramp));
    for(const key in weights){
      weights[key]*=1-blend;
      if(weights[key]<.0001)delete weights[key];
    }
    const amp=first?1:blend;
    const phrase=sample(params.sequence||action,params.phase??state.time);
    if(phrase){
      weights[phrase.a]=(weights[phrase.a]||0)+amp*(1-phrase.k);
      weights[phrase.b]=(weights[phrase.b]||0)+amp*phrase.k;
    }else weights[action]=(weights[action]||0)+amp;
    for(const k in accents)accents[k]=mix(accents[k],phrase?.[k]||0,clamp(amp*1.85));
    const sleep=w(...sleeping),groom=w('groom','wash','hindGroom','bellyGroom','shoulderGroom','tailGroom');
    const feed=w('eat','drink','dry'),activePet=pet?.power||0,zone=pet?.zone;
    const belly=w('bellyGroom'),scratchEar=w('earScratch'),hindWash=w('hindGroom'),tailWash=w('tailGroom');
    let lie=clamp(sleep+w('lie','side','roll','curlPaws','kick','cuddle')+.56*belly);
    let sit=clamp(.44*belly+w('sit','wrap','chin','pet','greet','trill','beg','wave','paw','otherPaw','tilt','blink','brush','hand','earScratch','yawn','wash','groom','hindGroom','tailGroom','chatter','wake','rub','cheek','look','lick'));
    const play=clamp(w('catch','bat','kick','crouch','wiggle','run','highJump','jump','rear','chatter','scratch')+air);
    const run=clamp(w('run')),stride=.49+.17*run;
    const gaitSpeed=speed||({walk:.55,run:1.6,creep:.23,back:-.35,stroll:.29,tunnelRun:1.27,call:.75}[action]||0);
    const walk=w('walk','run','creep','back','call');
    step+=dt*gaitSpeed*PI*2/stride;
    breathPhase+=dt*(2.38-.81*sleep+.47*run);
    tailPhase+=dt*(2+play*4);
    const breath=.5+.5*sin(breathPhase+.21*sin(.73*t));
    const excitement=w('wiggle','crouch','creep');
    const sway=.007*sin(t*1.42)+.027*w('wiggle')*sin(t*14)+.013*walk*sin(step);
    const arch=w('arch')+activePet*(zone==='back'?.73:.1);
    const reaching=bell?.phase==='reach'?sin(PI*clamp(bell.t/1.26)):0;
    const lower=.081*excitement+.076*reaching+land*.078+.08*feed+.029*air;
    const rear=w('rear','scratch')+.49*w('catch');
    const stretch=w('stretch');
    const u=clamp(state.time/1.35);
    const turn=2*PI*u*u*(3-2*u);
    // Interrupted tricks settle on the shorter arc back to a neutral pose.
    const settle=a=>Math.atan2(sin(a),cos(a))*Math.exp(-7*dt);
    spinAngle=action==='spin'?turn:settle(spinAngle);
    rollAngle=action==='roll'?turn:settle(rollAngle);
    const rest=settleRest(dt,t,w('side','sideSleep','kick')*1.38+w('backSleep')*2.94-.125*belly,rollAngle,lie,w('kick'),breath,portrait?.roll);
    const roll=rest.angle;
    if(!portrait){
      // A cat has to turn onto its chest before pushing up to stand.
      const grounded=clamp((1-cos(roll))*1.7);
      lie=max(lie,grounded);sit=min(sit,1-lie);
    }
    state.rest=rest;
    body.pose({lie,sit,breath,step,walk,run,lower,arch,rear,wag:sway+activePet*(pet?.brush?.026:.008)*(pet?.dir||0),stretch,rest});
    rollAxis.position.y=rest.pivot;torso.position.y=-.181;
    rollAxis.rotation.z=roll+.068*w('fluff')*sin(27*t);
    rollAxis.rotation.y=spinAngle;
    const arc=w('jump','highJump')*max(0,sin(clamp((state.time-.16)/.72)*PI));
    if(!params.sequence&&['ascend','descend'].includes(action))rollAxis.position.y+=.38*sin(PI*clamp((state.time-.1)/.71));
    rollAxis.position.y+=arc*(action==='highJump'?.57:.28);
    const jumpLift=air+arc;
    const low=feed*.213+w('sniff','drop')*.175;
    const press=activePet*(zone==='chin'?.045:.012);
    const lean=activePet*(pet?.brush?.023:.011)*(pet?.dir||0);
    const wash=w('wash','groom');
    const washing=w('wash'),wetting=w('groom');
    const hx=sway+lean-.016*sleep+.063*w('peek')+.045*w('rub','cheek')*sin(t*4)+.037*activePet*(pet?.dir||0)-.07*groom-.057*hindWash-.082*scratchEar-.05*tailWash;
    const hy=.498-.092*reaching+.097*sit-.264*lie-.056*sleep-.104*stretch-.073*excitement-low+.23*rear
      +.004*breath+.009*walk*cos(step*2)+.009*run*cos(step*2-.5)-.064*groom+.006*feed*sin(t*13)+press-.062*land
      -.117*hindWash-.178*scratchEar-.129*tailWash+.011*groom*sin(t*10)-.017*wetting+.007*scratchEar*sin(t*18);
    const hz=.275-.127*sit+.027*lie+.023*feed-.228*rear-.056*groom-.057*scratchEar+.073*tailWash+.049*hindWash;
    const headTuck=rest.back*.038+rest.side*.018;
    // Keep one cheek near the bedding while the chest turns underneath.
    const height=hy+rest.back*(.007+.014*breath)-rest.side*.011;
    face.head.position.set(hx+headTuck+rest.bend*.21+walk*.007*sin(step+.64),
      height,hz+rest.length*.49+.011*run*sin(step*2-.32));
    state.headHeight=height;
    let gx=freezeLook?0:.13*sin(t*.67)+.085*sin(t*1.9),gy=freezeLook?0:.04*sin(t*.85);
    if(focus){
      target.copy(focus);root.worldToLocal(target);target.sub(face.head.position);
      gx=clamp(Math.atan2(target.x,target.z),-.96,.96);
      gy=clamp(Math.atan2(target.y,Math.hypot(target.x,target.z)),-.58,.54);
    }
    gx*=1-sleep;gy*=1-sleep;
    gaze.x=orient(gaze.x,clamp((gx-lookX)*.68,-.265,.265),dt*18);
    gaze.y=orient(gaze.y,clamp((gy-lookY)*.74,-.17,.17),dt*18);
    lookX=orient(lookX,gx*.8,dt*4.8);lookY=orient(lookY,gy*.84,dt*4.8);
    const yawn=w('yawn')*sin(PI*clamp(state.time/2.4))**2;
    const turning=.53*hindWash+1.18*w('shoulderGroom')+.38*tailWash+.45*wash+.32*scratchEar;
    face.head.rotation.set(accents.pitch+(bell?.phase==='lost'?.45:0)+.37*reaching-lookY*(1-feed)+feed*.64+.48*w('sniff','drop')+.68*groom+.23*hindWash+.32*tailWash+.20*belly+.08*groom*sin(t*10)+.23*scratchEar-.48*yawn
      -.35*w('chin')+.1*sleep+.72*rest.back+.18*rest.side+.12*excitement-activePet*(zone==='chin'?.45:.16)+.055*w('beg','trill')*sin(t*8),
      accents.yaw+.33*rest.back+.16*rest.side+lookX*(1-feed)-turning+.46*w('shake','fluff')*sin(t*23)+.22*activePet*(pet?.dir||0)+.31*w('peek')+.15*w('chatter')*sin(t*4),
      accents.roll+.61*scratchEar-.58*rest.back-.18*rest.side-.44*rest.twist-.31*w('tilt','peek')+.11*w('rub','cheek')*sin(t*3)+.18*sleep+.022*sin(t*1.53)+.11*activePet*(pet?.dir||0),'YXZ');
    face.head.rotation.x=clamp(face.head.rotation.x,-.86,1.01);
    face.head.rotation.y=clamp(face.head.rotation.y,-1.22,1.22);
    // A few familiar postures also recur during an ordinary visit. Keep
    // head tracking and free movement as soon as the visitor reaches in.
    const familiarId=action==='backSleep'?[1,22,25][previousBack]:action==='sideSleep'?7:action==='sit'?15:action==='lie'?5:0;
    const desired=!portrait&&!pet&&!speed&&!focus&&familiarId&&state.time>.32?familiar.get(familiarId):null;
    // Fade the old target all the way to zero before assigning another.
    // Switching directly to a new photo can move a rear paw across the belly.
    if(!remembered)remembered=desired;
    if(desired&&desired===remembered){
      const strength=action==='sit'?.32:action==='lie'?.36:rest.amount*.69;
      release=0;entryTime+=dt;
      recall=orient(recall,strength,dt*1.78*clamp((entryTime-.5*dt)/.18));
    }else if(remembered){
      if(!release)exitWeight=recall;
      release+=dt;entryTime=0;
      const u=clamp(release/.44);
      recall=exitWeight*(1-u*u*(3-2*u));
      if(u===1){remembered=null;release=0;}
    }
    const match=portrait||(recall>0?remembered:null);
    const portraitFit=match?registerPose(match,rest,body,face.head,t,breath,portrait?1:recall):null;
    body.support(rest);
    if(t>nextBlink){blinkTime=t;blinkLength=.22+Math.random()**2*.75;nextBlink=t+2+Math.random()*6;}
    const blink=sin(PI*clamp((t-blinkTime)/blinkLength))**2;
    const open=portrait?clamp(portrait.open-(t>1.4?blink:0)):clamp(.91-.14*w('wake')*max(0,1-state.time/1.3)+.09*play-.95*sleep-.84*yawn-.93*w('blink')-.23*groom-.85*activePet-blink-accents.lid);
    state.open=open;state.yawn=yawn;state.breath=breath;state.step=step;
    const tongue=w('lick','drink','eat','treat')+groom;
    const rate=action==='drink'?19:action==='dry'?16:10;
    if((tongue+feed)>.41&&Math.floor(t*rate/(2*PI))!==Math.floor((t-dt)*rate/(2*PI)))onLick();
    const meow=clamp((portrait?.id===11?.28:0)+mouth+yawn+feed*(.28+.2*sin(t*rate))+.16*groom+.22*w('chatter')*abs(sin(t*26))+ .19*w('carry','treat')+(carrying?.16:0));
    face.update({t,open,gaze,pupil:clamp(.262+.239*play+.435*(1-light)+.03*sin(t*1.15),.14,.62),light,
      foldEar:[-1,1].map(s=>clamp((.12-.19*cos(roll)-s*.165*sin(roll))*4)*clamp(Math.abs(roll))),
      earTurn:accents.ear,noseLick:action==='lick',ears:play+alert-.45*activePet-(zone==='tail'?1:0),meow,lick:tongue*max(0,sin(t*rate)),sniff:w('sniff','beg'),sleep});
    face.fuzz.visible=quality!=='low';body.fuzz.visible=quality==='high';
    const pending=portraitFit?[]:null;
    for(const l of legs){
      const {s,front}=l,track=stridePose(l,step,stride,walk,run);
      const {lift,z:strideZ}=track;
      const bone=body.bones[front?5:2].position;
      const shoulderPhase=sin(step+(front?.47:2.66))*walk;
      const top=V(s*(front?.065+.006*sit:.083)+bone.x,
        bone.y+.005-(front?.035*sit:.022+lie*.036)+s*.019*shoulderPhase,
        bone.z+strideZ*.23-(front?.021*sit:0)+s*.019*shoulderPhase);
      const foot=V(s*(front?.058:.086),.0385+(.061+.032*run)*lift,(front?.184:-.218)+strideZ);
      if(front){
        const show=(s===handSide?w('hand'):0)+(s===-1?w('paw','wave','groom','wash','cover'):w('otherPaw','bat'))+w('catch');
        foot.x+=s*(.028*lie-.006*sit)+.048*w('wave')*sin(t*8);
        foot.z+=lie*(s<0?.164:.204)+stretch*.16+show*.13+rear*.085+.058*w('scratch')*sin(t*9+s);
        foot.y+=.231*show+.42*rear+(s<0?.14*wash:0)+.048*w('knead')*(1+s*sin(t*6))+.08*w('scratch')*s*sin(t*9);
        if(s<0){
          foot.y+=.053*w('wave')*sin(t*8)-.094*w('cover')-.031*wetting;
          const pass=.5+.5*sin(t*5.4);
          foot.x-=.066*wash+.017*pass*washing;
          foot.y+=washing*(.111*pass-.024);
          foot.z-=wetting*.097+washing*(.062+.04*pass);
        }
        foot.y+=.104*w('curlPaws')+.14*jumpLift;
        foot.z-=.145*w('curlPaws')+.083*jumpLift;
        foot.x+=s*.039*belly;
        foot.z-=.093*belly;
        if(s>0){
          const bat=w('bat');
          foot.y+=bat*(-.18+.127*clamp((state.time-.32)*4));
          foot.z+=bat*.132;foot.x-=bat*.085*sin(state.time*5);
          if(bell?.phase==='reach'){
            const u=clamp((bell.t-.35)*1.12),hook=u*(2-u);
            const blend=clamp(bell.t*4)*clamp((1.2-bell.t)*3);
            foot.z=mix(foot.z,.455-.37*hook,blend);
            foot.x=mix(foot.x,.043-.087*hook,blend);
            foot.y=mix(foot.y,.042+.02*hook,blend);
          }
        }
        if(zone==='frontPaw'&&s===(pet.dir>0?1:-1))foot.y+=activePet*.067;
      } else {
        foot.x+=s*.043*sit;
        foot.z+=.145*sit+.115*lie-.156*w('hindStretch')+.078*w('kick')*s*sin(t*14);
        foot.y+=.115*jumpLift+.056*w('kick')+.032*w('dream')*max(0,sin(t*4))**8;
        if(s<0){
          foot.y+=.187*hindWash+(.367+.026*sin(t*18))*scratchEar+.235*belly;
          foot.x-=.044*hindWash+.161*scratchEar+.102*belly;
          foot.z+=.235*hindWash+(.108+.026*cos(t*18))*scratchEar+.13*belly;
        }
        if(zone==='hindPaw'&&s===(pet.dir>0?1:-1))foot.y+=activePet*.06;
      }
      const repose=restingLeg(l,top,foot,rest);
      const planted=plant(l,foot,track,root,speed>.026&&walk>.48&&air<.001&&land<.08);
      if(planted)onStep();
      const pitch=lift*.34+jumpLift*.22+(!front&&s<0?.83*scratchEar+.55*hindWash+.72*belly:0);
      if(pending)pending.push({leg:l,top,foot,pitch,repose});
      else l.set(top,foot,pitch,lie+sit,repose);
    }
    if(pending){
      portraitFit.limbs(pending);
      for(const {leg,top,foot,pitch,repose} of pending)leg.set(top,foot,pitch,lie+sit,repose);
    }
    tailPose({sit,lie,walk,step,t,roll,rest,portraitFit,tailWash,tailPhase,excite:play,sleep,swish:sin(t*5)*activePet,base:body.bones[1].position,
      twitch:action==='dreamTail'?.059*sin(state.time*23)*max(0,sin(state.time*2.17))**6:0,
      wrap:w('wrap')+w('sleep')*.33});
    first=false;
  };
  state.zone=function(hit){
    const key=hit.object.userData.zone,p=hit.point.clone();
    if(key==='head'){
      face.head.worldToLocal(p);
      if(p.y<-.087)return 'chin';
      if(p.y>.084)return p.z<.045?'ear':'crown';
      if(p.y<.009&&abs(p.x)>.051)return p.x<0?'cheekL':'cheekR';
      return 'forehead';
    }
    if(key==='body'){
      torso.worldToLocal(p);
      if(p.z>.22)return p.y>body.bones[5].position.y?'neck':'chest';
      if(p.y<body.bones[3].position.y-.045)return 'belly';
      return p.z>.11?'shoulder':'back';
    }
    if(key==='shoulder'||key==='thigh'){
      const paw=hit.object.userData.paw;
      const touched=paw?paw.worldToLocal(p).y<.054:torso.worldToLocal(p).y<.104;
      return touched?(key==='thigh'?'hindPaw':'frontPaw'):key;
    }
    return key;
  };
  return state;
}
