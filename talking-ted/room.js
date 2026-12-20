(() => {
  'use strict';
  const {clamp,shadow,piece,oval,mix}=TedDraw;
  const {sin,cos,PI,min,max,abs}=Math;
  const sprites={
    base:[37,50,437,451],receiver:[520,184,496,190],
    bowl:[17,619,472,316],carrot:[530,541,463,443],bird:[1036,592,487,369]
  };
  const TAU=PI*2;
  function image(art,key) {
    if(art[key])return Promise.resolve();
    const pic=new Image();
    pic.src='art/'+key+'.webp';
    return pic.decode().then(()=>{art[key]=pic;});
  }
  class TedRoom {
    constructor(canvas){
      this.canvas=canvas;this.ctx=canvas.getContext('2d',{alpha:false});
      this.art={};this.pending=new Map();this.air=0;this.out=0;this.night=0;this.lift=0;this.sofa=0;this.pan=0;
      this.dust=Array.from({length:39},()=>[Math.random(),Math.random(),Math.random()]);
    }
    load(key){
      if(!this.pending.has(key))this.pending.set(key,image(this.art,key));
      return this.pending.get(key);
    }
    async ready(){
      await Promise.all(['head','seated','lying','pillow','body','turn','walk','props','kibble','pouch','night','boss','tilt','director',this.l.back].map(key=>this.load(key)));
    }
    layout(quality=1){
      const {clientWidth:w,clientHeight:h}=this.canvas;
      const half=w*500/h, vertical=half<538;
      const dpr=min(2,devicePixelRatio,Math.sqrt(2690000/(w*h)))*quality;
      this.canvas.width=Math.round(w*dpr);this.canvas.height=Math.round(h*dpr);
      this.ctx.setTransform(this.canvas.width/(half*2),0,0,this.canvas.height/1000,this.canvas.width/2,0);
      this.ctx.imageSmoothingEnabled=true;
      // Im Querformat stehen die Näpfe links und die Karotte rechts neben dem Würfelknopf.
      const dock=document.querySelector(vertical?'.dock':'.controls');
      const bottom=min(877,dock.getBoundingClientRect().top*1000/h-16);
      const clearance=document.querySelector('#decide').offsetWidth*500/h+17;
      const floor=bottom-13,baseWidth=vertical?2*half:max(1410,2*half);
      // Im schmalen Hochformat Platz für die Statusanzeige über Teds Ohren lassen.
      const headroom=vertical&&w<700?(565-120*1000/h)/446:1.04;
      const scale=vertical?clamp(half/267,.78,min(1.04,headroom)):1.025;
      const back=vertical?'mobile':'room';
      const tableX=vertical?-half*.763:max(-half+115,-baseWidth*.284);
      const phone={x:tableX,y:vertical?625:554,w:vertical?min(half*.363,146):185};
      const seat=vertical?565:566;
      const win={x:half*(vertical?.756:.688),y:vertical?277:241};
      // Relative Positionen sind zugleich die Ziele für Finger, Maus und Teds Bewegung.
      const r=vertical?min(half*.36,118):min(half*.19,142,(half-clearance-15)/3.8);
      const food={x:vertical?-half*.211:-max(min(342,half*.395),clearance+r*1.55),y:floor-12,w:r};
      const water={x:vertical?half*.17:food.x+r*1.08,y:floor-1,w:r*.9};
      // Unterkante auf dem Teppich. Dieselben Masse gelten für Bild, Griff und Ausgiessen.
      const pack=(key,x,w)=>{
        const h=w*384/(key==='kibble'?283:306);
        return {key,x,y:floor-5-h*.5,w,h};
      };
      const dry=pack('kibble',vertical?-half*.837:food.x-r*1.82,r*.72);
      const packet=pack('pouch',vertical?-half*.54:food.x-r*.93,r*.65);
      const carrot={x:vertical?half*.46:max(min(154,half*.19),clearance+r*.42),y:floor-(vertical?59:37),w:r*.79};
      const lamp={x:vertical?-half*.818:-min(half*.91,baseWidth*.409),y:vertical?282:144};
      const pillow={x:vertical?-half*.903:-min(half*.908,baseWidth*.451),y:vertical?454:419};
      const sparrow={x:half*(vertical?.82:.695),y:vertical?321:292,w:min(half*.264,101)};
      const insect={x:vertical?-half*.805:-baseWidth*.31,y:vertical?402:249};
      const photos=vertical?[[.153,.196,.072,.039],[.282,.204,.056,.046],[.203,.255,.045,.026]]:
        [[.188,.083,.05,.097],[.283,.104,.043,.087],[.229,.214,.034,.064]];
      this.l={half,vertical,back,seat,scale,floor,baseWidth,win,phone,food,water,
        dry,packet,carrot,lamp,pillow,sparrow,insect,
        photos:photos.map(([x,y,w,h])=>({x:(x-.5)*baseWidth,y:y*1000,w:w*baseWidth,h:h*1000})),
        ball:{half,top:floor-100,bottom,beside:vertical?0:carrot.x+carrot.w*.55+61,chair:vertical?half*.8:baseWidth*.22,sofa:-half*.805,seatY:seat}};
      this.load(back);
      return this.l;
    }
    hit(x,y,v){
      const {half,vertical,win,photos,food,water,phone,dry,packet,carrot,lamp,pillow,sparrow,insect}=this.l;
      const near = (p,rx,ry) => abs(x-p.x)<rx && abs(y-p.y)<ry;
      if(v.photo)return 'dismiss';
      if(v.night){
        const w=max(half*2,1290);
        return near({x:-.34*w-this.pan*(w*.5-half),y:282},w*.063,115)?'night':'scratch';
      }
      if(v.outside)return 'dismiss';
      if(v.scene==='sofa')return '';
      if(v.scene!=='fly'&&near(insect,36,36))return 'fly';
      if(near(lamp,vertical?half*.16:115,vertical?53:83))return 'night';
      if(near(pillow,vertical?max(33,half*.112):86,vertical?37:77))return 'sleep';
      if(v.scene!=='bird'&&near(sparrow,max(31,sparrow.w*.57),max(33,sparrow.w*.48)))return 'bird';
      if(photos.some(p=>abs(p.x-x)<max(p.w*.66,27)&&abs(p.y-y)<max(p.h*.69,32)))return 'photo';
      if(x>half*.82&&y>415&&y<732&&!vertical)return 'photo';
      if(x<-half*.82&&y>315&&y<682&&!vertical)return 'sofa';
      if(abs(x-phone.x)<phone.w*.72&&y>phone.y-phone.w*1.35&&y<phone.y+11)return 'phone';
      if(v.scene!=='ball'){
        const limited=['fly','distance'].includes(v.scene);
        if(!limited){
          const finger=22000/this.canvas.clientHeight,limit=(packet.x-dry.x)/2;
          const onPack=p=>near(p,min(limit,max(finger,p.w*.58)),max(finger,p.h*.56));
          if(onPack(dry))return 'dry';
          if(onPack(packet))return 'wet';
          if(near(carrot,carrot.w*.59,carrot.w*.45))return 'carrot';
        }
        for(const [b,action] of [[food,'wet'],[water,'water']]){
          if(abs(x-b.x)<b.w*.53 && abs(y-b.y+b.w*.26)<max(31,b.w*.42))return action;
        }
      }
      if(x>win.x-half*.16&&y>58&&y<(vertical?454:605))return y<(vertical?320:305)?'window':'balcony';
      return '';
    }
    icon(key,x,y,w,h,angle=0,flip=1){
      piece(this.ctx,this.art.props,sprites[key],x,y,w,h,angle,flip);
    }
    background(v,dt,cat){
      const c=this.ctx,l=this.l,{half,vertical,photos,baseWidth:b,win}=l;
      const t=v.clock;
      const backdrop=this.art[l.back]||this.art.room||this.art.mobile;
      c.drawImage(backdrop,-b/2,0,b,1000);
      for(const [i,p] of photos.entries()){
        const img=this.art[['boss','tilt','director'][i]];
        c.save();c.translate(p.x,p.y);
        if(i===1){c.beginPath();c.ellipse(0,0,p.w*.5,p.h*.5,0,0,TAU);c.clip();}
        c.drawImage(img,0,img.height*(i===2?.4:.21),img.width,img.width*1.07,-p.w*.5,-p.h*.5,p.w,p.h);
        c.fillStyle='#b3602035';c.fillRect(-p.w*.5,-p.h*.5,p.w,p.h);c.restore();
      }
      this.air=mix(this.air,+v.open,1-Math.exp(-dt*3));
      if(this.air>.008){
        c.save();c.globalAlpha=this.air;
        // Der Flügel dreht um den vorhandenen Pfosten. Der Blick auf die Berge bleibt ortsfest.
        const hinge=half*(vertical?.706:.56),size=half*(vertical?.1:.155)*this.air;
        const x=hinge-size,base=vertical?415:571;
        c.beginPath();c.moveTo(hinge,-10);c.lineTo(x,-10);c.lineTo(x,base+size*.34);c.lineTo(hinge,base);c.closePath();
        const glass=c.createLinearGradient(x,0,hinge,0);
        glass.addColorStop(0,'#a7d9ef45');glass.addColorStop(.68,'#fefdf337');glass.addColorStop(1,'#88c2d330');
        c.fillStyle=glass;c.fill();c.lineWidth=8;c.strokeStyle='#8d532e';c.stroke();
        c.lineWidth=4.5;c.strokeStyle='#ffecc6';c.stroke();
        c.beginPath();c.moveTo(x+2,base*.49);c.lineTo(hinge,base*.46);c.stroke();
        c.fillStyle='#996335';c.fillRect(x-5,base*.57,9,29);
        c.fillStyle='#f3c478';c.fillRect(x-7,base*.58,17,5);
        for(let i=0;i<5;i++){
          const dy=sin(t*2.3+i*1.6),u=(t*.32+i*.213)%1;
          c.strokeStyle='rgba(255,252,221,'+(.48*sin(PI*u))+')';c.lineWidth=1.6;
          c.beginPath();c.moveTo(hinge+24-u*size,147+58*i);
          c.quadraticCurveTo(hinge-u*size,151+58*i+dy*19,hinge-21-u*size,140+58*i+dy*10);c.stroke();
        }c.restore();
      }
      if(!v.reduce){
        for(const [a,b,d] of this.dust){
          oval(c,half*(.12+a*.84)+sin(t*.43+b*TAU)*27,((b*598+t*(2+d*10))%598),d*1.6+.33,d*1.6+.31,
            'rgba(255,249,211,'+(.27+.17*sin(t+a*12))+')');
        }
      }
      const {sparrow,insect}=l;
      if(v.scene!=='bird'){
        const {x,y,w}=sparrow;
        this.icon('bird',x,y,w,w*.76,v.reduce?0:.055*sin(t*3)*cos(t*.7)**8);
      }
      if(v.scene!=='fly'){
        const drift=v.reduce?0:sin(t*1.75)*8;
        this.insect(insect.x+drift,insect.y-drift*.65,t,vertical?1.17:1.34,v.reduce);
      }
      // Einzelne helle Haare liegen direkt in der Sitzmulde.
      c.strokeStyle='#d7d3b547';c.lineWidth=.72;
      for(let i=0;i<18;i++){
        const x=sin(17*i)*(vertical?half*.43:231),y=l.seat-7-(i*19)%35;
        c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x+5,y+5,x+(i%2?12:-7),y+2);c.stroke();
      }
      if(v.sofa)this.load('sofa');
      this.sofa=mix(this.sofa,this.art.sofa?(v.sofa||0):0,1-Math.exp(-dt*8));
      if(this.sofa>.002){
        c.save();c.globalAlpha=this.sofa;
        const w=max(half*2,1080);
        c.drawImage(this.art.sofa,-w/2,0,w,1000);c.restore();
      }
      if(v.outside)this.load('balcony');
      this.night=mix(this.night,v.night||0,1-Math.exp(-dt*(v.night?12:6)));
      this.out=mix(this.out,this.art.balcony?(v.outside||0):0,1-Math.exp(-dt*8));
      if(this.out>.005){
        c.save();c.globalAlpha=this.out;
        const width=max(half*2,1180);
        c.drawImage(this.art.balcony,-width/2,0,width,1000);
        if(v.cold){c.fillStyle='#95c5eb58';c.fillRect(-half,0,half*2,1000);}
        c.restore();
      }
      if(this.night>.005){
        const w=max(half*2,1290),img=this.art.night;
        this.pan=mix(this.pan,v.pan||0,1-Math.exp(-dt*5));
        const shift=this.pan*(w*.5-half);
        c.save(); c.globalAlpha=this.night;c.drawImage(img,-w/2-shift,0,w,1000);
        // Kontakt der beiden Vorderpfoten mit der Bettdecke. Die Falten sinken zur Pfote hin ein.
        const s=cat.s;
        if(v.turn<=.4&&cat.prone<.93&&s.flight<.1)for(const foot of cat.feet){
          const x=s.x+foot.x*s.scale,y=s.y-3+foot.load*7;
          const depth=clamp(1+foot.y/38)*(4+foot.load*15+clamp(s.run)*6);
          c.save();c.beginPath();c.ellipse(x,y,58,29,0,0,TAU);c.clip();
          for(let j=-5;j<5;j++){
            const px=x+j*12,dent=depth*(1-(j+.5)**2/30);
            c.drawImage(img,((px+shift)/w+.5)*img.width,(y-30)*img.height/1000,12.3/w*img.width,60*img.height/1000,
              px,y-30,12.4,60+dent);
          }c.restore();
          shadow(c,x,y,61,21,min(.73,depth*.085));
        }
        c.restore();
      }
      if(v.pillow)this.pillow(l.vertical?0:-155,l.floor,201,85,v.pillow);
      if(v.bird){
        const {x,y,w}=v.bird;this.icon('bird',x,y,w,w*.76,sin(t*13)*.066);
      }
    }
    insect(x,y,t,size,reduce){
      const c=this.ctx;
      c.save();c.translate(x,y);c.scale(size,size);c.rotate(.42);
      for(const d of [-1,1]){
        c.strokeStyle='#392919';c.lineWidth=1;
        for(const h of [0,4]){
          c.beginPath();c.moveTo(d*3,h);c.lineTo(d*6,h+1);c.lineTo(d*8,h+4);c.stroke();
        }
        oval(c,d*6,-3,7,3.4,'#edf9ffde',d*(reduce?.53:.55+.28*sin(t*36)));
        c.strokeStyle='#604f41ab';c.stroke();
      }
      oval(c,0,2,4,6,'#241c15');oval(c,0,-2,4.1,3.6,'#26403e');
      for(const d of [-1,1])oval(c,d*2.65,-3.8,1.65,1.7,'#993819');
      c.restore();
    }
    pillow(x,y,w,h,alpha){
      const c=this.ctx;c.save();c.translate(x,y);c.globalAlpha=alpha;
      shadow(c,0,8,w*1.16,h*.9,.69);
      c.drawImage(this.art.pillow,-w,-h,2*w,1.31*h);c.restore();
    }
    telephone(v,end) {
      const c=this.ctx,{x,y,w}=this.l.phone;
      const f=this.lift,a=mix(0,-1.29-end.hand*.56,f)+(v.ring||0);
      const rx=mix(x,end.x,f),ry=mix(y-w*.937,end.y,f)-sin(PI*f)*85;
      const len=mix(w*1.22,211*this.l.scale,f),sx=rx-cos(a)*len*.421,sy=ry-sin(a)*len*.421;
      c.save();c.globalAlpha*=clamp(1-this.out-this.night-this.sofa);
      const startX=x-w*.39,startY=y-w*.16;
      c.lineCap='round';
      // Die Spirale hängt zwischen dem Anschluss an der Basis und dem bewegten Hörer.
      for(const [width,color] of [[5.4,'#471012'],[2.6,'#bb3523'],[.8,'#ff9b6c']]){
        c.lineWidth=width*(this.l.vertical?.76:1);c.strokeStyle=color;c.beginPath();
        for(let j=0;j<=166;j++){
          const u=j/166,phi=u*TAU*24,q=sin(PI*u), coil=q**.25;
          const px=mix(startX,sx,u)+q*(w*(-.22+.6*f)+f*12*sin(v.clock*3))+cos(phi)*6*coil;
          const py=mix(startY,sy,u)+q*(w*.65+f*66)+sin(phi)*6*coil;
          c.lineTo(px,py);
        }c.stroke();
      }
      shadow(c,x,y-2,w*.72,w*.14,.78);
      this.icon('base',x,y-w*.51,w,w*1.03);
      // Auf der rechten Seite zeigen die beiden Muscheln nach links zum Kopf.
      const right=end.hand>.5;
      this.icon('receiver',rx,ry,len,len*.38,right?a+PI:a,right?-1:1);
      c.restore();
    }
    bowl(b,water,v) {
      const {x,y,w}=b, c=this.ctx;
      shadow(c,x,y-3,w*.66,w*.12,.7);
      this.icon('bowl',x,y-w*.255,w,w*.53);
      c.save();c.translate(x,y-w*.362);
      c.beginPath();c.ellipse(0,0,w*.404,w*.112,0,0,TAU);c.clip();
      if(water){
        const g=c.createLinearGradient(0,-w*.11,0,w*.12);
        g.addColorStop(0,'#47898f');g.addColorStop(1,'#b0e6e0');
        oval(c,0,0,w*.402,w*.11,g);
        c.strokeStyle='#f3fffb';c.lineWidth=1.3;
        for(let j=1;j<=2;j++){
          const p=(v.clock*(v.scene==='water'?2.7:.25)+j*.5)%1;
          c.save();c.globalAlpha*=1-p;c.beginPath();c.ellipse(0,0,w*.41*p,w*.11*p,0,0,TAU);c.stroke();c.restore();
        }
      }else if(v.fill&&v.scene!=='water'){
        const dry=v.scene==='dry';
        if(!dry)oval(c,0,0,w*.411*v.fill,w*.12*v.fill,'#aa5828');
        for(let i=0;i<v.fill*53;i++){
          const a=sin(i*62.4)*w*.36,b=sin(i*3.27)*w*.082;
          oval(c,a,b,w*.047,w*.029,i%2?'#6a331c':'#9f4a21',i);
          oval(c,a-1,b-1,w*.032,w*.017,dry?'#ba7440':'#e39c63',i);
        }
      }c.restore();
    }
    drawPack(pack,v,selected){
      const c=this.ctx,img=this.art[pack.key],b=this.l.food;
      const lift=selected&&!v.reduce?v.packLift:0,tilt=selected&&!v.reduce?v.packTilt:0;
      const w=pack.w*(1+lift*.15),h=pack.h*(1+lift*.15);
      const x=mix(pack.x,b.x-w*.46,lift);
      const y=mix(pack.y,b.y-b.w*1.72,lift)-sin(PI*lift)*b.w*.43;
      const angle=tilt*2.16;
      shadow(c,x,pack.y+pack.h*.49,w*(.78+lift*.38),w*.17,.85-.65*lift);
      piece(c,img,[0,0,img.width,img.height],x,y,w,h,angle);
      if(!lift||!v.pour)return;
      // Flugbahn ab der gekippten oberen Ecke bis zur Innenkante des Napfs.
      const sx=x+w*.37*cos(angle)+h*.45*sin(angle),sy=y+w*.37*sin(angle)-h*.45*cos(angle);
      const dry=pack.key==='kibble',count=dry?26:12;
      for(let i=0;i<count;i++){
        const p=(v.pour.elapsed-v.pour.duration*i/(count-1))/v.pour.fall;
        if(p<0||p>1)continue;
        const tx=b.x+b.w*.24*sin(i*7.1),ty=b.y-b.w*(.36+.05*cos(i*4));
        const px=mix(sx,tx,p),py=mix(sy,ty,p*p),r=b.w*(dry?.034:.054);
        oval(c,px,py,r,r*(dry?.84:1.33),dry?'#783b16':'#a44820',i+p*3);
        oval(c,px+r*.18,py-r*.32,r*.66,r*.41,dry?'#d9954b':'#f2ae6c',i+p*3);
      }
    }
    foreground(v,cat,ball) {
      const c=this.ctx,l=this.l,{half,food,water,seat,scale}=l;
      if(v.hide)this.pillow(0,seat+34,238*scale,169*scale,v.hide);
      if(v.carrot){
        c.save(); c.globalAlpha=v.carrot;
        this.icon('carrot',min(half*.49,264),seat-54,171*scale,165*scale,-.44+sin(v.t*3)*.09);c.restore();
      }
      if(v.fly){
        const {x,y}=v.fly;
        if(v.net){
          const p=cat.zones.find(z=>z.kind==='paw1');
          if(p){
            // Das Netz ist am Türrahmen befestigt und weicht nur bei der Kralle aus.
            c.save();c.globalAlpha*=v.net;
            const left=p.x-21, width=max(90,half-left), bottom=l.floor-28;
            const pull=17+7*sin(v.t*18);
            c.fillStyle='#253e421b';c.fillRect(left,0,width,bottom);
            c.strokeStyle='#f4ecdfa1';c.lineWidth=.74;
            c.beginPath();
            for(let i=0;i<width;i+=9){
              const x=left+i,dx=pull*Math.exp(-i*i/5900);
              c.moveTo(x,0);c.lineTo(x,p.y-105);c.quadraticCurveTo(x-dx*2,p.y,x,p.y+102);c.lineTo(x,bottom);
            }
            for(let y=0;y<bottom;y+=9){
              c.moveTo(left,y);
              c.quadraticCurveTo(p.x+24,y+pull*Math.exp(-((p.y-y)**2)/2000),left+102,y);
              c.lineTo(half,y);
            }
            c.stroke();c.fillStyle='#654534';c.fillRect(left-9,0,9,bottom+7);c.fillRect(left,bottom,width,7);
            c.fillStyle='#f2ca8a';c.fillRect(left-4,0,3,bottom+3);
            c.restore();
          }
        }
        this.insect(x,y,v.clock,1,v.reduce);
      }
      if(!ball.active&&this.night<.98&&this.out<.97&&v.scene!=='sofa'){
        c.save();c.globalAlpha=clamp(1-this.night-this.out-this.sofa);
        this.bowl(food,false,v);this.bowl(water,true,v);
        if(v.morsel){
          const {x,y,alpha,spin}=v.morsel,w=food.w;
          c.save();c.globalAlpha*=alpha;
          const px=food.x+x*w,py=food.y+y*w;
          shadow(c,px,food.y+w*.09,w*.12,w*.035,.7);
          oval(c,px,py,w*.067,w*.05,'#67331b',spin);
          oval(c,px,py-w*.019,w*.054,w*.032,v.scene==='dry'?'#d79854':'#c36c3e',spin);
          c.restore();
        }
        if(!['fly','distance'].includes(v.scene)){
          const {packet:p,carrot:k,dry}=l;
          this.drawPack(dry,v,v.scene==='dry');
          this.drawPack(p,v,v.scene==='wet');
          if(!v.carrot){
            shadow(c,k.x,k.y+k.w*.23,k.w*.82,k.w*.17,.61);
            this.icon('carrot',k.x,k.y,k.w,k.w*.93,.57);
          }
        }
        c.restore();
      }
      if(this.night<.98&&this.out<.3&&!v.net&&!['sofa','distance','fly'].includes(v.scene)){
        const above=v.hunt && (ball.drag || ball.z>v.hunt.height);
        if(above)cat.overBall?.();
        c.save();c.globalAlpha*=1-this.night;ball.draw(c);c.restore();
        if(!above)cat.overBall?.();
      }
      const dim=mix(v.dark,.38,this.night);
      if(dim>0){
        c.fillStyle='rgba(29,28,81,'+dim*.54+')';c.fillRect(-half,0,half*2,1000);
      }
      if(v.photo){
        const w=min(half*1.3,395),h=w*1.33;
        c.save();c.globalAlpha=v.photo;c.fillStyle='#10090978';c.fillRect(-half,0,half*2,1000);
        c.translate(-half*.073,424);c.rotate(-.064);shadow(c,6,20,w*.9,h*.75,.73);
        c.fillStyle='#fff1cc';c.fillRect(-w/2-14,-h/2-14,w+28,h+79);c.drawImage(this.art.boss,-w/2,-h/2,w,h);
        c.fillStyle='#482f21';c.textAlign='center';c.font='800 '+min(20,w/17)+'px Nunito, sans-serif';
        c.fillText('Vom Kratzbaum gesprungen,',0,h/2+24,w);
        c.fillText('Ellbogen verstaucht. Weitergespielt.',0,h/2+49,w);
        c.restore();
      }
    }
    draw(v,dt,cat,ball){
      this.background(v,dt,cat);
      this.lift=cat.s.lift;
      if(this.lift<.015)this.telephone(v,cat.receiver);
      // Ted läuft vor dem Karton und dem Kissen. Sein Gesicht bleibt sichtbar.
      ball.drawToys(this.ctx);
      cat.draw(this.ctx,v,end=>{if(this.lift>=.015)this.telephone(v,end);});
      this.foreground(v,cat,ball);
    }
  }
  globalThis.TedRoom=TedRoom;
})();
