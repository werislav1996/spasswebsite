import {createFur,V,clamp,mix,PI,abs,sin,cos,max,min} from './fur.js';
import {sequenceNames,sample,ease,pawCare,jumpMotion} from './sequences.js';
import {portraits} from './portraits.js';
import {registerPose} from './portrait-rig.js';
import {restMotion,restingLeg} from './rest.js';
import {plant,stridePose,turningSteps,adjustTurn} from './gait.js';
import {playMotion,pinStroke} from './play-motion.js';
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
  const settleRest=restMotion(),jump=jumpMotion(),pivotSteps=turningSteps();
  const touch={power:0,side:0,along:0,brush:0,chin:0,cheek:0,back:0,frontL:0,frontR:0,hindL:0,hindR:0};
  const playPoint=V(),pawPoint=V(),toyPose=playMotion();
  let careTime=0,licking=false,attackTime=5,attack='',rollTime=2,spinTime=2;
  let remembered=null,recall=0,previousBack=0,release=0,exitWeight=0,entryTime=0;
  const accents={pitch:0,yaw:0,roll:0,lid:0,ear:0};
  const gaze=new T.Vector2(),target=V(),weights={},hits=[];
  root.traverse(m=>{if(m.userData.zone)hits.push(m)});
  const state={root,head:face.head,hits,legs,body,poseVersion:0,playCue:null,open:0,breath:0,action:'sleep',time:0,step:0};
  let t=0,step=0,breathPhase=0,nextBlink=2.7,blinkTime=-5,blinkLength=.34,lookX=0,lookY=0,first=true,spinAngle=0,rollAngle=0,handSide=-1;
  const w=(...keys)=>keys.reduce((n,key)=>n+(weights[key]||0),0);
  const orient=(v,goal,d)=>mix(v,goal,1-Math.exp(-d));
  state.update=function(dt,params={}){
    let {action='stand',bell,speed=0,air=0,land=0,light=1,focus=null,pet=null,mouth=0,quality='high',alert=0,carrying=false,onStep=()=>{},onLick=()=>{},freezeLook=false}=params;
    const portrait=params.portrait;
    t+=dt;
    const changed=state.action!==action;
    const before=state.action;
    if(changed){
      state.action=action;state.time=0;
      if(!portrait&&action==='backSleep')previousBack=(previousBack+1)%3;
      if(action==='hand')handSide=pet?.zone==='frontPaw'&&pet.dir>0?1:-1;
    }
    const cleaning=action==='groom'||action==='wash';
    if(cleaning&&before!=='groom'&&before!=='wash')careTime=0;
    if(cleaning)careTime+=dt;
    state.time+=dt;
    const flight=jump(action,changed,dt,!!params.sequence||air>0);
    const cue=state.playCue,kind=cue?.kind;
    const dip=toyPose.update(cue,dt,root);
    const missed=kind==='miss'?sin(PI*clamp(cue.age/.41)):0;
    if(kind==='carry')focus=null;
    const strike=action==='catch'||action==='feather'||action==='bat';
    if(changed&&strike){
      attackTime=0;attack=action;
      playPoint.set(0,action==='bat'?.075:.50,.43);
    }
    // The authored feather sequence finishes in a stand. Keep that pose until
    // the next command, even if the toy keeps moving beyond the reach.
    if(strike&&action!=='feather'&&attackTime>1.22)attackTime=0;
    attackTime+=dt;
    const swat=attack==='bat';
    const pin=swat&&kind==='pin';
    const hunting=ease(attackTime,0,swat?.204:.288)*(1-ease(attackTime,pin?.345:swat?.276:.387,swat?.58:.785));
    const brace=swat?hunting*(kind==='cross'?1:.54):0;
    if(strike&&attackTime<(swat?.21:.264)&&focus){
      target.copy(focus);root.worldToLocal(target);
      const k=1-Math.exp(-dt*27);
      playPoint.x=mix(playPoint.x,clamp(target.x,-.18,.18),k);
      playPoint.y=mix(playPoint.y,clamp(target.y,swat?.055:.105,swat?.26:.67),k);
      playPoint.z=mix(playPoint.z,clamp(target.z,.23,.54),k);
    }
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
    const feed=w('eat','drink','dry'),zone=pet?.zone;
    const force=clamp(pet?.power||0),dir=clamp(pet?.dir||0,-1,1);
    // A stroke can cross several mesh zones within one frame. The head,
    // spine and individual paws follow the finger at different rates.
    const react=(key,value,rate)=>touch[key]=orient(touch[key],force*value,dt*rate);
    const activePet=react('power',1,12);
    const strokeSide=react('side',dir,9),brushing=react('brush',+!!pet?.brush,9);
    react('along',clamp(pet?.along||0,-1,1),8);
    react('chin',zone==='chin'?1:0,11);
    react('cheek',zone==='cheekL'?-1:zone==='cheekR'?1:0,10);
    react('back',zone==='back'?1:zone==='shoulder'?.74:zone==='belly'?.23:.12,7);
    for(const side of [-1,1]){
      const suffix=side<0?'L':'R',weight=clamp(.5+.7*side*dir);
      react('front'+suffix,zone==='frontPaw'?weight:0,13);
      react('hind'+suffix,zone==='hindPaw'?weight:0,13);
    }
    const belly=w('bellyGroom'),scratchEar=w('earScratch'),hindWash=w('hindGroom'),tailWash=w('tailGroom');
    let lie=clamp(sleep+w('lie','side','roll','curlPaws','kick','cuddle')+.56*belly);
    let sit=clamp(.44*belly+w('sit','wrap','chin','pet','greet','trill','beg','wave','paw','otherPaw','tilt','blink','brush','hand','earScratch','yawn','wash','groom','hindGroom','tailGroom','chatter','wake','rub','cheek','look','lick'));
    const play=clamp(w('catch','bat','kick','crouch','wiggle','run','highJump','jump','rear','chatter','scratch')+air);
    const run=clamp(w('run')),stride=.49+.17*run;
    // In a stationary preview there is no measured room velocity. Blend
    // the cadence along with the pose when the visitor changes gait.
    const previewGait=['walk','run','creep','back','stroll','tunnelRun','call'].includes(action);
    const gaitSpeed=speed||(previewGait?
      (action==='stroll'?.29:.55)*w('walk')+(action==='tunnelRun'?1.27:1.6)*run
      +.23*w('creep')-.35*w('back')+.75*w('call'):0);
    const walk=w('walk','run','creep','back','call');
    step+=dt*gaitSpeed*PI*2/stride;
    breathPhase+=dt*(2.38-.81*sleep+.47*run);
    const breath=.5+.5*sin(breathPhase+.21*sin(.73*t));
    const excitement=w('wiggle','crouch','creep');
    const sway=.007*sin(t*1.42)+.027*w('wiggle')*sin(t*14)+.013*walk*sin(step);
    const arch=w('arch')+(.57*touch.back+.09*brushing)*(1-lie);
    // The trick rotates the torso beneath a stationary root. Count the last
    // fraction of the revolution before wrapping the angle to zero.
    const spinDuration=1.84;
    if(changed&&action==='spin'&&spinTime>=spinDuration)spinTime=0;
    const turnStart=ease(spinTime,0,spinDuration);
    spinTime+=dt;
    const turnEnd=ease(spinTime,0,spinDuration);
    spinAngle=turnEnd<1?2*PI*turnEnd:0;
    const turnRate=(params.turn||0)+(dt>0?2*PI*(turnEnd-turnStart)/dt:0);
    const turnStep=pivotSteps(dt,turnRate,(1-lie)*(1-sit)*(1-walk)*(1-air),spinAngle);
    const reaching=bell?.phase==='reach'?sin(PI*clamp(bell.t/1.26)):0;
    const landing=Math.max(flight.absorb,land*ease(1-land,0,.27));
    const lower=.081*excitement+.076*reaching+landing*.078+.08*feed+.029*air+.064*flight.load+.034*(swat?hunting:0)+.084*dip;
    const grab=swat?0:hunting;
    const rear=w('rear','scratch')+grab*(.17+.46*ease(playPoint.y,.20,.62));
    const stretch=w('stretch');
    // Complete a committed turn instead of snapping back to the initial
    // heading when a tap interrupts a trick just before its halfway point.
    if(changed&&action==='roll'&&rollTime>=1.35)rollTime=0;
    rollTime+=dt;
    rollAngle=rollTime<1.35?2*PI*ease(rollTime,.12,1.35):0;
    const rest=settleRest(dt,t,w('side','sideSleep','kick')*1.38+w('backSleep')*2.94-.125*belly,rollAngle,lie,w('kick'),breath,portrait?.roll);
    const roll=rest.angle;
    if(!portrait){
      // A cat has to turn onto its chest before pushing up to stand.
      const grounded=clamp((1-cos(roll))*1.7);
      lie=max(lie,grounded);sit=min(sit,1-lie);
    }
    state.rest=rest;
    body.pose({lie,sit,breath,step,walk,run,lower,arch,rear,wag:sway-.049*brace+.016*strokeSide+.012*touch.cheek+.009*turnStep.effort*sin(turnStep.phase),stretch,rest});
    rollAxis.position.y=rest.pivot;torso.position.y=-.181;
    rollAxis.rotation.z=roll+.068*w('fluff')*sin(27*t);
    rollAxis.rotation.y=spinAngle;
    rollAxis.position.y+=flight.y;
    const jumpLift=clamp(air+flight.reach);
    const low=feed*.213+w('sniff','drop')*.175;
    const press=.029*touch.chin+.009*activePet-.019*flight.load;
    const lean=(.025*strokeSide+.027*touch.cheek)*(1-.68*lie);
    const wash=w('wash','groom');
    const washing=w('wash');
    const care=pawCare(careTime,washing/max(.001,wash));
    const wetPaw=wash*care.wet,wipe=wash*care.wipe;
    const lickPaw=wetPaw*care.lick;
    const stroke=activePet;
    const hx=sway+lean-.016*sleep+.063*w('peek')+.045*w('rub','cheek')*sin(t*4)+.016*strokeSide-.07*groom-.015*wipe-.057*hindWash-.082*scratchEar-.05*tailWash;
    const hy=.498-.092*reaching+.097*sit-.264*lie-.056*sleep-.104*stretch-.073*excitement-low+.23*rear
      +.004*breath+.009*walk*cos(step*2)+.009*run*cos(step*2-.5)-.064*groom+.006*feed*sin(t*13)+press-.062*landing
      -.117*hindWash-.178*scratchEar-.129*tailWash+.011*(groom-wash)*sin(t*10)-.018*wetPaw-.009*lickPaw+.014*wipe+.007*scratchEar*sin(t*18);
    const hz=.275-.127*sit+.027*lie+.023*feed-.228*rear-.056*groom-.057*scratchEar+.073*tailWash+.049*hindWash+.013*touch.along-.013*touch.chin;
    const headTuck=rest.back*.038+rest.side*.018;
    // Keep one cheek near the bedding while the chest turns underneath.
    const height=hy+rest.back*(.007+.014*breath)-rest.side*.011;
    face.head.position.set(hx+headTuck+rest.bend*.21+walk*.007*sin(step+.64),
      height,hz+rest.length*.49+.011*run*sin(step*2-.32));

    let gx=freezeLook?0:.13*sin(t*.67)+.085*sin(t*1.9),gy=freezeLook?0:.04*sin(t*.85);
    if(focus){
      target.copy(focus);root.worldToLocal(target);target.sub(face.head.position);
      gx=clamp(Math.atan2(target.x,target.z),-.96,.96);
      gy=clamp(Math.atan2(target.y,Math.hypot(target.x,target.z)),-.58,.54);
    }
    const attention=(1-sleep)*(1-.86*wash)*(1-.66*activePet);
    gx*=attention;gy*=attention;
    gaze.x=orient(gaze.x,clamp((gx-lookX)*.68,-.265,.265),dt*18);
    gaze.y=orient(gaze.y,clamp((gy-lookY)*.74,-.17,.17),dt*18);
    lookX=orient(lookX,gx*.8,dt*4.8);lookY=orient(lookY,gy*.84,dt*4.8);
    const yawn=w('yawn')*sin(PI*clamp(state.time/2.4))**2;
    const turning=.53*hindWash+1.18*w('shoulderGroom')+.38*tailWash+.45*wash+.32*scratchEar;
    face.head.rotation.set(accents.pitch+(bell?.phase==='lost'?.45:0)+.37*reaching-lookY*(1-feed)+feed*.64+.48*w('sniff','drop')+.68*groom+.23*hindWash+.32*tailWash+.20*belly+.08*(groom-wash)*sin(t*10)+.065*lickPaw-.14*wipe+.23*scratchEar-.48*yawn
      -.35*w('chin')+.1*sleep+.72*rest.back+.18*rest.side+.12*excitement-.154*activePet-.28*touch.chin+.054*brushing*sin(t*4.2)+.055*w('beg','trill')*sin(t*8),
      accents.yaw+.33*rest.back+.16*rest.side+lookX*(1-feed)-turning+.46*w('shake','fluff')*sin(t*23)+.15*strokeSide+.14*touch.cheek-.065*wipe+.088*turnStep.yaw+.31*w('peek')+.15*w('chatter')*sin(t*4),
      accents.roll+.61*scratchEar-.58*rest.back-.18*rest.side-.44*rest.twist-.31*w('tilt','peek')+.21*wipe-.135*touch.cheek-.052*strokeSide+.11*w('rub','cheek')*sin(t*3)+.18*sleep+.022*sin(t*1.53)+.074*strokeSide,'YXZ');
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
    if(!portrait){
      toyPose.nod(face.head,dip);
      body.neck(face.head,rest,groom,scratchEar,dip);
    }
    body.support(rest);
    state.headHeight=face.head.position.y;
    if(t>nextBlink){blinkTime=t;blinkLength=.22+Math.random()**2*.75;nextBlink=t+2+Math.random()*6;}
    const blink=sin(PI*clamp((t-blinkTime)/blinkLength))**2;
    const open=portrait?clamp(portrait.open-(t>1.4?blink:0)):clamp(.91-.14*w('wake')*max(0,1-state.time/1.3)+.09*play-.95*sleep-.84*yawn-.93*w('blink')-.23*groom-.85*activePet-blink-accents.lid);
    state.open=open;state.yawn=yawn;state.breath=breath;state.step=step;
    const tongue=w('lick','drink','eat','treat')+groom-wash;
    const rate=action==='drink'?19:action==='dry'?16:10;
    if(lickPaw>.22&&!licking)onLick();
    licking=lickPaw>.22;
    if((tongue+feed)>.41&&Math.floor(t*rate/(2*PI))!==Math.floor((t-dt)*rate/(2*PI)))onLick();
    const meow=clamp((portrait?.id===11?.28:0)+mouth+yawn+feed*(.28+.2*sin(t*rate))+.16*groom+.22*w('chatter')*abs(sin(t*26))+ .19*w('carry','treat')+(carrying?.16:0));
    face.update({t,dt,stroke,strokeSide,brushing,wetPaw,wipe,hunting,open,gaze,pupil:clamp(.262+.239*play+.435*(1-light)+.03*sin(t*1.15),.14,.62),light,
      foldEar:[-1,1].map(s=>clamp((.12-.19*cos(roll)-s*.165*sin(roll))*4)*clamp(Math.abs(roll))),
      earTurn:accents.ear+.45*missed,noseLick:action==='lick',ears:play-.94*missed+alert-.45*activePet-(zone==='tail'?1:0),meow:max(meow,toyPose.jaw),lick:clamp(lickPaw+tongue*max(0,sin(t*rate))),sniff:w('sniff','beg'),sleep});
    face.fuzz.visible=quality!=='low';body.fuzz.visible=quality==='high';
    body.coat.update();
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
      adjustTurn(l,foot,turnStep);
      if(front){
        top.z+=s*.031*brace;
        top.y-=s*.010*brace;
        if(missed){
          const correct=sin(PI*clamp((cue.age-(s<0?.082:0))/.27));
          foot.y+=.023*correct;
          foot.z+=.029*correct;
        }
        const show=(s===handSide?w('hand'):0)+(s===-1?w('paw','wave','cover'):w('otherPaw'));
        foot.x+=s*(.028*lie-.006*sit)+.048*w('wave')*sin(t*8);
        foot.z+=lie*(s<0?.164:.204)+stretch*.16+show*.13+rear*.085+.058*w('scratch')*sin(t*9+s);
        foot.y+=.231*show+.42*w('rear','scratch')+.048*w('knead')*(1+s*sin(t*6))+.08*w('scratch')*s*sin(t*9);
        if(s<0){
          foot.y+=.053*w('wave')*sin(t*8)-.094*w('cover');
          if(wash>.0001){
            // Follow the left corner of the moving muzzle. Lift outside the
            // cheek, then sweep inward past the ear and down the cheek.
            pawPoint.set(-.023-.127*care.wipe-.082*care.outward-.043*care.pass,
              -.117+.198*care.wipe,.222-.160*care.wipe+.023*care.outward-.012*care.pass);
            pawPoint.multiply(face.head.scale).applyQuaternion(face.head.quaternion).add(face.head.position);
            // Leave room for the raised fur on the paw, including the curved wrist.
            pawPoint.y-=.0415*(1-care.wipe);
            pawPoint.z-=.006;
            foot.lerp(pawPoint,care.lift*ease(wash,0,.91));
          }
        }
        foot.y+=.104*w('curlPaws')+.14*jumpLift;
        foot.z-=.145*w('curlPaws')+.083*jumpLift;
        foot.x+=s*.039*belly;
        foot.z-=.093*belly;
        if(s>0){
          if(bell?.phase==='reach'){
            const u=clamp((bell.t-.35)*1.12),hook=u*(2-u);
            const blend=clamp(bell.t*4)*clamp((1.2-bell.t)*3);
            foot.z=mix(foot.z,.455-.37*hook,blend);
            foot.x=mix(foot.x,.043-.087*hook,blend);
            foot.y=mix(foot.y,.042+.02*hook,blend);
          }
        }
        if(attack&&(hunting||(!swat&&attackTime<.81))&&(s>0||!swat)&&bell?.phase!=='reach'){
          // The collision check uses the toe, 45 mm ahead of the wrist.
          // The trailing paw follows the lead a fraction of a beat later.
          const amount=s>0||swat?hunting:
            ease(attackTime,.033,.323)*(1-ease(attackTime,.402,.81));
          pawPoint.copy(playPoint);
          pawPoint.x+=swat?(pin?0:.065*sin(attackTime*12-2.52)):s*.061;
          pawPoint.z-=swat?.094:.029;
          pawPoint.y+=(swat?.083:.042)*sin(PI*amount)+(swat?.022:s*.014-.033);
          if(pin)pinStroke(pawPoint,attackTime);
          foot.lerp(pawPoint,amount);
        }
        foot.y+=.067*(s<0?touch.frontL:touch.frontR);
      } else {
        foot.x+=s*.043*sit;
        foot.z+=.145*sit+.115*lie-.156*w('hindStretch')+.078*w('kick')*s*sin(t*14);
        foot.y+=.115*jumpLift+.056*w('kick')+.032*w('dream')*max(0,sin(t*4))**8;
        if(s<0){
          foot.y+=.187*hindWash+(.367+.026*sin(t*18))*scratchEar+.235*belly;
          foot.x-=.044*hindWash+.161*scratchEar+.102*belly;
          foot.z+=.235*hindWash+(.108+.026*cos(t*18))*scratchEar+.13*belly;
        }
        foot.y+=.06*(s<0?touch.hindL:touch.hindR);
      }
      const repose=restingLeg(l,top,foot,rest);
      repose.coat=body.coat;
      if(!portrait)repose.spine=body.bones;
      const planted=plant(l,foot,track,root,speed>.026&&walk>.48&&air<.001&&land<.08,turnStep);
      if(planted)onStep();
      const pitch=lift*.34+jumpLift*.22+(front&&s<0?care.lift*wash*(.04+.29*care.wipe):0)+(front&&(s>0||!swat)?hunting*(swat?.05:.18):0)+(!front&&s<0?.83*scratchEar+.55*hindWash+.72*belly:0);
      if(pending)pending.push({leg:l,top,foot,pitch,repose});
      else l.set(top,foot,pitch,lie+sit,repose);
    }
    if(pending){
      portraitFit.limbs(pending);
      for(const {leg,top,foot,pitch,repose} of pending)leg.set(top,foot,pitch,lie+sit,repose);
    }
    tailPose({dt,t,bones:body.bones,roll:rollAxis.rotation.z,rest,sit,lie,sleep,walk,step,run,turnRate,
      hunt:excitement,excite:play,greet:w('greet','trill','call'),touch:activePet,
      tipTouch:params.tipTouch||(zone==='tail'?force:0),wrap:w('wrap'),tailWash,air:jumpLift,land:landing,
      dream:w('dream')*sin(t*22)*max(0,cos(t*3.6))**2,portraitFit:portrait?portraitFit:null});
    first=false;
    state.poseVersion++;
    cue?.follow?.();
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
