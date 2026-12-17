// Gelenke relativ zur Auflagefläche. Blick, Ohren und Schnauze bleiben im lokalen Kopfraum.
(() => {
  'use strict';
  const { PI, sin, cos, atan2, exp, min, max, hypot, abs } = Math;
  const clamp = (x, a = 0, b = 1) => max(a, min(b, x));
  const mix = (a, b, f) => a + (b - a) * f;
  const ease = x => clamp(x) ** 2 * (3 - 2 * clamp(x));
  const tau = 2 * PI;
  function oval(c, x, y, rx, ry, color, a = 0) {
    c.fillStyle = color;
    c.beginPath(); c.ellipse(x, y, rx, ry, a, 0, tau); c.fill();
  }
  function shadow(c, x, y, w, h, opacity = .6) {
    c.save(); c.translate(x, y); c.scale(w, h);
    const g = c.createRadialGradient(0,0,0,0,0,1);
    g.addColorStop(0,'rgba(18,9,8,'+opacity+')'); g.addColorStop(1,'rgba(12,8,12,0)');
    oval(c,0,0,1,1,g); c.restore();
  }
  function piece(c, img, rect, x, y, w, h, a = 0, flip = 1) {
    c.save(); c.translate(x,y); c.rotate(a); c.scale(flip,1);
    c.drawImage(img,...rect,-w/2,-h/2,w,h); c.restore();
  }
  function cut(img, rect, draw) {
    const [x,y,w,h] = rect, layer = document.createElement('canvas');
    layer.width=w; layer.height=h;
    const c=layer.getContext('2d'); c.translate(-x,-y);
    if(draw) draw(c);
    else c.drawImage(img,0,0);
    return layer;
  }
  // Weiche Übergänge lassen die kurzen Haare den Rand eines beweglichen Teils bedecken.
  function patch(img,x,y,w,h) {
    return cut(img,[x-w,y-h,2*w,2*h],c=>{
      c.drawImage(img,0,0); c.globalCompositeOperation='destination-in';
      c.translate(x,y); c.scale(w,h);
      const g=c.createRadialGradient(0,0,.63,0,0,1);
      g.addColorStop(0,'#fff'); g.addColorStop(1,'#fff0'); oval(c,0,0,1,1,g);
      c.fillStyle=g; c.fillRect(-1,-1,2,2);
    });
  }
  // Kopf (x,y,Neigung), Becken/Brust (x,y,Drehung,Breite,Länge), Pfoten, Hinterläufe, Schweif.
  const poses = {
    sit:    [  0,-333, 0,     0,-150, 0, 274,301, -55,  0,  55,  0, 111,-77,  0,  0],
    lounge: [-12,-289,-.065,  4,-142,-.08,303,280,-74,  2,  69,  0, 122,-63, .17, .2],
    lean:   [  0,-314, .01,   0,-158, 0, 278,305, -78,  8,  72,  7, 104,-89, -.1, .1],
    loaf:   [ -9,-205, .035, 22,-112,-.32,299,216,-103,  2,  55,  1, 100,-72, .13, .6],
    side:   [-121,-143,-.32, 48,-119,-1.27,229,323,-176, 0, -59,  3, 124,-72,-.28, .78],
    curl:   [ -76,-133,-.44, 30,-119,-.97,233,309, -68,-7,  11,-13, 115,-79,-.43,1],
    arm:    [  96,-214, .22, 26,-149, .52,256,307, -35,-22, 146, 74, 102,-82, .26, .3],
    stand:  [   7,-346, .03,  4,-196, .06,223,270, -64,  0,  61,  2,  85,-84, .04, .1],
    prowl:  [ -35,-220,-.075,24,-138,-.82,235,298, -99,  0, 53,  1,  99,-74,-.36, .25],
    phone:  [   9,-308,-.105, 2,-144, .02,287,290, -83,-12, 75,  1, 111,-75, .07, .15],
    stretch:[ -54,-177, .08, 22,-153, -.8,223,295,-148, 36,  49, 27,  94,-95, .17, .25]
  };
  class TedCat {
    constructor(art) {
      this.art=art;
      this.rig=[...poses.lounge];
      this.state={};
      this.prone=0;
      const body=art.body;
      // Eine Schulterkappe verhindert harte Schnittkanten bei gebeugten Vorderbeinen.
      this.forearm=cut(body,[817,105,252,514],c=>{
        c.beginPath(); c.roundRect(817,105,252,514,124);c.clip();c.drawImage(body,0,0);
      });
      this.upper=cut(body,[817,0,252,410],c=>{
        c.beginPath();c.roundRect(817,0,252,410,122);c.clip();c.drawImage(body,0,0);
      });
      this.zones=[];
      this.time=0; this.blinkAt=1.65; this.blinkStart=-2; this.blinkTime=.3;
      this.nextEar=2.4; this.flick=-2;
      const head=art.head;
      this.ears=[0,1].map(i=>cut(head,[0,0,1254,510],c=>{
        if(i){c.translate(1254,0);c.scale(-1,1);}
        c.beginPath(); c.moveTo(0,0); c.lineTo(472,0); c.lineTo(448,220);
        c.quadraticCurveTo(265,213,135,449); c.lineTo(0,470); c.closePath(); c.clip();
        if(i){c.translate(1254,0);c.scale(-1,1);}
        c.drawImage(head,0,0);
      }));
      this.skull=cut(head,[0,0,1254,1254],c=>{
        c.beginPath(); c.moveTo(0,587); c.bezierCurveTo(203,384,154,144,627,151);
        c.bezierCurveTo(1102,144,1051,384,1254,587);
        c.lineTo(1254,1254); c.lineTo(0,1254); c.closePath(); c.clip(); c.drawImage(head,0,0);
      });
      this.nose=patch(head,644,803,154,109);
      this.jaw=patch(head,644,1032,282,155);
      this.cheeks=[patch(head,470,862,170,122),patch(head,810,862,170,122)];
      // Lidtextur und Iris aus dem lokalen Porträt. Kein Pixelzugriff auf file://-Bilder nötig.
      this.lids=[433,840].map(x=>patch(head,x,478,148,92));
      this.eyeTexture=[375,895].map(x=>cut(head,[x,596,15,33]));
    }
    step(dt, v) {
      const t=this.time+=dt, r=this.rig, s=this.state;
      if(t>this.blinkAt) {
        this.blinkStart=t; this.blinkTime=Math.random()<.22 ? .75+Math.random()*.65 : .16+Math.random()*.19;
        this.blinkAt=t+this.blinkTime+1.65+Math.random()*5.6;
      }
      if(t>this.nextEar){this.earSide=Math.random()<.5?-1:1;this.flick=t;this.nextEar=t+1.3+Math.random()*7;}
      const b=(t-this.blinkStart)/this.blinkTime;
      const blink=b>=0&&b<1?min(ease(b*3.3),ease((1-b)*1.8)):0;
      for(const [k,value] of Object.entries(v)) {
        if(typeof value!=='number') continue;
        const speed=k==='close'?11:k==='x'||k==='y'||k==='scale'?12:k==='lookX'||k==='lookY'?10:15;
        if(k==='roll'&&s[k]<-PI&&value>-.5)s[k]+=tau;
        s[k]=mix(s[k]??value,value,1-exp(-dt*speed));
      }
      this.prone=mix(this.prone,['curl','side'].includes(v.pose)?1:0,1-exp(-dt*7.5));
      const target=poses[v.pose]||poses.sit;
      for(let i=0;i<r.length;i++)r[i]=mix(r[i],target[i],1-exp(-dt*(v.quick?10:5.6)));
      const breath=(sin(t*2.08+.44*sin(t*.69))+.2*sin(t*3.52))*(1+s.close*.5);
      const pace=sin(t*14)*s.run, amount=v.reduce?.32:1;
      const lean=s.lookX*11 + s.press*16 + sin(.75*t)*2*amount;
      this.rhythm={breath,pace,amount,blink};
      const answer = v.sign*Math.sin(v.answer*PI*3.6)*sin(v.answer*PI);
      this.headX=r[0]+lean+pace*3+(v.sign<0?answer*21:0)+s.shake*6*sin(t*28);
      this.headY=r[1]-breath*3+s.lookY*7+s.dip*55-s.chin*18+(v.sign>0?answer*17:0)+abs(pace)*5+v.voice.open*2;
      this.headA=r[2]+s.tilt + s.lookX*.068 + s.press*.12 + (v.sign<0?answer*.15:0)+sin(t*1.48)*.014*amount;
      this.headScale=(.255+s.focus*.018-s.close*.006)*(1-.06*abs(s.lookX));
      this.ground=s.y-s.jump;
      this.receiver={x:s.x+(this.headX-151)*s.scale,y:this.ground+(this.headY+12)*s.scale};
      this.s=s;
    }
    hit(x,y) {
      for(let i=this.zones.length-1;i>=0;i--){
        const z=this.zones[i],dx=x-z.x,dy=y-z.y;
        if(((dx*cos(z.a)+dy*sin(z.a))/z.w)**2+((dy*cos(z.a)-dx*sin(z.a))/z.h)**2<=1)return z.kind;
      }
      return '';
    }
    zone(kind,x,y,w,h,a=0){
      const s=this.s, k=s.scale;
      this.zones.push({kind,x:s.x+x*k,y:this.ground+y*k,w:w*k,h:h*k,a});
    }
    eye(c,i,closed,wide,mood) {
      const d=i?1:-1,x=i?840:433,y=i?607:609, s=this.s;
      c.save(); c.translate(x,y); c.rotate(-d*.235); c.scale(d,1);
      const top=-36+closed*46-wide*12;
      // Der Lidschluss folgt der schrägen Augenachse.
      c.beginPath(); c.moveTo(-90,9); c.bezierCurveTo(-59,-48,38,-54,90,-20);
      c.bezierCurveTo(55,65,-33,80,-90,9); c.closePath();
      c.fillStyle='#1b1514';c.fill();c.save(); c.clip();
      const g=c.createRadialGradient(4,26,4,0,15,88);
      g.addColorStop(0,'#c6ad66');g.addColorStop(.52,'#96814b');g.addColorStop(.94,'#483519');g.addColorStop(1,'#16120d');
      c.fillStyle=g;c.fillRect(-100,-70,200,150);
      c.globalAlpha=.28; c.drawImage(this.eyeTexture[i],-96,-50,192,111);c.globalAlpha=1;
      const px=s.lookX*d*39-2,py=-11+s.lookY*23;
      oval(c,px,py,24+clamp(.04+s.wide*.43+mood*.47)*33,48,'#0d090a');
      oval(c,px-8*d,py-10,5.9,5.3,'#fff9e9');
      oval(c,px+3*d,py-14,2.7,2.7,'#f9f9ff9c');
      const shade=c.createLinearGradient(0,-38,0,24);
      shade.addColorStop(0,'#0c0707be');shade.addColorStop(1,'#16071a00');
      c.fillStyle=shade;c.fillRect(-100,-70,200,140); c.restore();
      if(closed>.005){
        const seam=top+closed*8;
        c.save(); c.beginPath(); c.moveTo(-120,-77); c.lineTo(125,-77); c.lineTo(112,-20);
        c.quadraticCurveTo(30,seam*1.7,-92,9); c.closePath();c.clip();
        c.drawImage(this.lids[i],-150,-104,300,202); c.restore();
        c.save(); c.beginPath(); c.moveTo(-110,9);c.quadraticCurveTo(30,seam*1.7+(1-closed)*155,105,-18);
        c.lineTo(116,95);c.lineTo(-110,96);c.closePath();c.clip();c.drawImage(this.lids[i],-149,-65,298,182);c.restore();
        c.beginPath(); c.moveTo(-86,9); c.quadraticCurveTo(30,seam*1.7,91,-17);
        c.strokeStyle='rgba(24,16,14,'+min(1,closed*3)+')';c.lineWidth=6;c.stroke();
      }
      c.restore();
    }
    face(c,v) {
      const s=this.s,t=this.time,{blink,amount}=this.rhythm,k=this.headScale;
      c.save(); c.translate(this.headX,this.headY); c.rotate(this.headA); c.scale(k,k);
      c.translate(-627,-627);
      const cheek=v.voice.open, open=max(cheek,s.yawn,s.lick*.4), look=s.lookX;
      const closed=clamp(max(blink,s.close,s.yawn*.91));
      for(let i=0;i<2;i++){
        const d=i?1:-1, x=i?959:295;
        const twitch=this.earSide===d?sin(clamp((t-this.flick)*4)*tau)*.135:0;
        const ear=d*(twitch*amount + s.fear*.42-s.focus*.12 + .021*sin(t*1.72+d)+s['ear'+i]*.29);
        c.save(); c.translate(x,347);c.rotate(ear);c.translate(-x,-347);
        c.drawImage(this.ears[i],0,0);c.restore();
      }
      c.drawImage(this.skull,0,0);
      for(let i=0;i<2;i++)this.eye(c,i,closed,s.wide,v.dark);
      const sniff=2.5*sin(t*3)+s.sniff*10*sin(21*t);
      const jaw=88*open+58*s.yawn;
      if(open>.015){
        c.drawImage(this.jaw,362,877+jaw*.56);
        c.save();c.translate(643,916);
        const w=116-46*v.voice.round+33*s.yawn;
        c.beginPath(); c.moveTo(-w,34); c.quadraticCurveTo(-28,29,0,0); c.quadraticCurveTo(28,28,w,34);
        c.bezierCurveTo(w*.52,35+jaw,-w*.52,35+jaw,-w,34); c.closePath();
        c.fillStyle='#210e16';c.fill(); c.save(); c.clip();
        oval(c,0,39+jaw*.77-v.voice.tongue*18,w*.6,jaw*.31,'#b7636b');
        oval(c,-12,38+jaw*.74-v.voice.tongue*17,w*.35,jaw*.19,'#dc8e8d'); c.restore(); c.restore();
      }
      for(let i=0;i<2;i++){
        const d=i?1:-1, off=d*open*12;
        c.drawImage(this.cheeks[i],(i?640:300)+off,740-open*11+sniff*.37);
        c.lineCap='round';
        for(let n=0;n<6;n++){
          const x=642+d*(160+(n%2)*41)+off, y=834+n*17;
          const dy=(n-2)*43+sin(t*2+n*.43+d)*9+open*34+s.sniff*sin(t*17)*13;
          c.beginPath(); c.moveTo(x,y);c.quadraticCurveTo(x+d*192,y+dy*.18,x+d*(357+n%3*30),y+dy+55);
          c.lineWidth=1.8;c.strokeStyle='rgba(255,247,224,'+(.28+n*.033)+')';c.stroke();
        }
      }
      c.drawImage(this.nose,490+look*4,694+sniff-open*5);
      if(s.lick>.02){
        c.save(); c.translate(644,946);c.rotate(s.lickDir*.62);
        const len=s.lick*(s.drink?176:-149);
        c.beginPath();c.moveTo(-37,0);c.bezierCurveTo(-60,len*1.24,60,len*1.24,37,0);
        const g=c.createLinearGradient(0,0,0,len);g.addColorStop(0,'#803b49');g.addColorStop(.66,'#eea5a2');g.addColorStop(1,'#d48180');
        c.fillStyle=g;c.fill(); c.restore();
      }
      c.restore();
      const point=(kind,x,y,w,h)=>this.zone(kind,this.headX+(x*cos(this.headA)-y*sin(this.headA))*k,
        this.headY+(x*sin(this.headA)+y*cos(this.headA))*k,w*k,h*k,this.headA);
      point('head',0,0,565,554);
      for(let d of [-1,1]){
        point(d<0?'ear0':'ear1',d*388,-385,191,205);
        point('cheek',d*331,172,225,211);
      }
      point('chin',0,409,292,138);point('nose',14,178,137,119);
    }
    tail(c,front) {
      const r=this.rig,s=this.s,t=this.time, curl=r[15];
      const swing=(sin(t*1.42+.72*sin(t*.56))*23+s.tail*53*sin(t*8))*this.rhythm.amount;
      let ox,oy;
      // Ringsegmente folgen einer Kurve vom Becken bis zur frei schwingenden Spitze.
      const n=30;
      for(let i=0;i<=n;i++){
        const u=i/n, a=u*PI*.99;
        const x=mix(93+107*sin(a*.83)+swing*u*u,135+76*sin(a*1.4)-211*u*u,curl);
        const y=mix(-110+(211-88*s.floorContact)*u+41*sin(a)+swing*u*.32,-87+104*sin(a*.58)+swing*u*.16,curl);
        if(i && ((i>12)===front)){
          const w=63-19*u;
          const seg=i===n?100:21, sy=i===n?1153:650+Math.floor(i*16);
          piece(c,this.art.body,[855,sy,170,seg],(x+ox)/2,(y+oy)/2,w,hypot(x-ox,y-oy)+5+(i===n?24:0),atan2(ox-x,y-oy));
          this.zone('tail',x,y,w*.65,w*.65);
        }
        ox=x;oy=y;
      }
    }
    limb(c,side,x,y,toX,toY,bend,front) {
      const d=hypot(toX-x,toY-y);
      const a=atan2(x-toX,toY-y);
      const coat=this.art.body;
      if(!bend&&d>133){
        piece(c,coat,[817,0,252,620],(x+toX)/2,(y+toY)/2,93,d+17,a);
      } else {
        // Zweigliedrige Kette. Schulter und Pfote sind die Ziele, der Ellbogen knickt aussen ab.
        const ex=mix(x,toX,.56)+side*(bend?32:15),ey=max(y,toY-53)+min(72,abs(toY-y)*.63+18);
        const upper=atan2(x-ex,ey-y),lower=atan2(ex-toX,toY-ey);
        const arm=(img,angle,px,py,H,W)=>{
          c.save();c.translate(px,py);c.rotate(angle);c.drawImage(img,-W/2,-H/2,W,H);c.restore();
        };
        arm(this.upper,upper,(x+ex)/2,(y+ey)/2,hypot(x-ex,y-ey)+47,90);
        const forearm=()=>arm(this.forearm,lower,(ex+toX)/2,(ey+toY)/2,hypot(ex-toX,ey-toY)+56,88);
        if(front)front.push(forearm);else forearm();
      }
      this.zone(side<0?'paw0':'paw1',toX,toY-15,47,50,a);
    }
    draw(c,v,handset) {
      this.zones.length=0;
      const s=this.s,t=this.time,r=this.rig;
      if(s.alpha<.01)return;
      c.save();c.globalAlpha*=s.alpha;
      shadow(c,s.x,s.y-4,251*s.scale,45*s.scale,.82/(1+s.jump/44));
      shadow(c,s.x,s.y+1,178*s.scale,16*s.scale,.88/(1+s.jump/22));
      c.translate(s.x,this.ground);c.scale(s.scale,s.scale);
      c.translate(0,-113);c.rotate(s.roll);c.translate(0,113);
      const {breath,pace}=this.rhythm;
      const wiggle=s.wiggle*sin(t*15)*14;
      this.tail(c,false);
      const prone=this.prone;
      // Beim Hinlegen verlagert sich das Gewicht zuerst auf den Hinterlauf, dann auf die Brust.
      if(s.run>.035){
        for(const side of [-1,1]){
          const x=r[3]+96*side+wiggle;
          const stride=side*pace;
          piece(c,this.art.body,[817,0,252,620],x-stride*29,-83-abs(stride)*11,79,156-stride*17,-stride*.29);
        }
      }
      if(prone<.997){
        c.save();c.globalAlpha*=1-prone;
        const w=r[6]*1.32+breath*4, h=r[7]*1.11+breath*5;
        c.translate(r[3]+wiggle*.57,-h*.49-24*s.run); c.rotate(r[5]*.19);
        c.drawImage(this.art.seated,-w/2,-h/2,w,h);c.restore();
      }
      if(prone>.003){
        c.save();c.globalAlpha*=min(1,prone*1.6);
        const w=433+breath*4, h=231+breath*4;
        c.drawImage(this.art.lying,-w*.45,-h+7,w,h); c.restore();
        this.zone('belly',110,-86,105,75);
      }
      this.zone('belly',r[3],r[4]+36,r[6]*.46,r[7]*.47,r[5]);
      shadow(c,this.headX,this.headY+122,147,61,.74);
      const paws=[];
      for(let i=0;i<2;i++){
        const side=i?1:-1, j=8+2*i;
        const reach=s['paw'+i];
        let x=r[j]+pace*side*38+side*reach*37,y=r[j+1]-max(0,side*pace)*48-reach*90;
        const ax=side*65+r[3]*.22+r[0]*.28, ay=min(-128,r[4]-63);
        if(prone>.98&&reach<.02){
          this.zone(i?'paw1':'paw0',i?-61:-162,-10,52,30);continue;
        }
        if(i===0){
          if(v.phone){
            const f=s.lift, grip=max(f,s.reach);
            const px=(v.phone.x-s.x+v.phone.w*.22)/s.scale, py=(v.phone.y-.937*v.phone.w-this.ground)/s.scale;
            const targetX=mix(px,this.headX-155,f),targetY=mix(py,this.headY+22,f)-sin(PI*f)*85/s.scale;
            x=mix(x,max(-299,targetX),grip);y=mix(y,targetY,grip);
          }
        } else {
          x=mix(x,this.headX+53,s.groom);y=mix(y,this.headY+110,s.groom);
        }
        if(y>-8)shadow(c,x,4,61,14,.8);
        const front=i===0&&(s.lift>.06||s.reach>.24)||i===1&&s.groom>.15;
        c.save();c.globalAlpha*=clamp(1-prone*(1-reach));
        this.limb(c,side,ax,ay,x,y,front||reach>.6,front?paws:null);
        c.restore();
      }
      this.tail(c,true);
      this.face(c,v);
      c.restore();
      handset(this.receiver);
      if(paws.length){
        c.save(); c.translate(s.x,this.ground);c.scale(s.scale,s.scale);c.globalAlpha=s.alpha;
        for(const draw of paws)draw(); c.restore();
      }
    }
  }
  Object.assign(globalThis,{TedCat,TedDraw:{oval,shadow,piece,clamp,mix,ease}});
})();
