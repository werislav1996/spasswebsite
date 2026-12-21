import {black,charcoal,slate,steel,light,paper,white,red,ox,petrol} from './world-ink.js';
import {truckBox,yardLight} from './space.js';
import {tedPosition} from './layout.js';
const T=globalThis.THREE,P=Math.PI,R=P/2;
export function street(k,prints,moving,fadeGroup,scene) {
  const {box,cyl,halo,wire,flat,quad,shaft,shade,sign,poster,begin,end,random}=k;
  // Hochnebel, Wolkenbänder, Schrebergartenlichter und die Silhouette hinter dem Viadukt.
  const sky=new T.Mesh(new T.SphereGeometry(154,24,12),new T.ShaderMaterial({
    side:T.BackSide,depthWrite:false,
    vertexShader:`varying vec3 v;
      void main(){v=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader:`varying vec3 v;
    void main(){vec3 d=normalize(v);float k=max(0.,d.y);
    float bands=sin(26.*d.y+d.x*4.3)*.032+sin(d.x*4.+61.*d.y)*.014;
    vec3 c=mix(vec3(.79,.786,.737),vec3(.14,.158,.19),smoothstep(.01,.76,k+bands));
    gl_FragColor=vec4(c,1.);}`
  }));
  sky.position.set(50,0,42);sky.renderOrder=-8;scene.add(sky);
  function factory(x,z,w,h,d){
    box(x,h/2,z,w,h,d,charcoal,2);box(x,h,z,w+.55,.29,d+.55,black);
    box(x-w*.22,h+.7,z+.5,w*.28,1.21,d*.63,slate);
    wire(x,h,z,x,h+4,z,.065,black);wire(x-1.5,h+3.5,z,x+1.5,h+3.5,z,.059,black);
    const side=z>80?-1:1;
    for(let j=0;j<3;j++)for(let i=0;i<5;i++){
      box(x-w*.42+i*w*.21,h-j*2.7-1.8,z+side*(d/2+.025),w*.12,1.39,.04,random()<.36?light:black,12);
    }
  }
  for(let i=0;i<9;i++){
    factory(12*i+1,i<5?108:95,11.2,10+random()*13,8);
    factory(12*i+2,-8,12.17,16+random()*18,8);
  }
  for(let i=0;i<5;i++){factory(-7,12+i*17,9,11+random()*12,14);factory(i<=3?123:112,10+i*17,11,9+random()*15,15);}
  for(let i=0;i<7;i++){box(15*i,2.3,87,1.34,4.6,2,slate);box(15*i,4.36,87,5,.7,3,black);}
  box(50,5.1,87,125,1.03,3.3,charcoal);box(50,5.75,87,125,.35,3.6,steel);
  for(const z of [77.8,79.25]){box(52,.019,z,104,.027,.055,light);wire(-3,6.5,z,107,6.5,z,.045,black);}
  for(const x of [5,33,63,95]){
    cyl(x,3.6,82,.19,7.2,.19,black);
    wire(x,7.19,82,x,6.59,76,.072,charcoal);
    box(x,6.54,77,1.52,.21,.52,black);box(x,6.43,77,1.47,.06,.47,white,12);
    quad(x,6.4,76.7,3.4,1.7,1,paper,13,0,P);
    flat(x,.024,77,7,8,paper,13);
  }
  for(let x=1;x<103;x+=5.1)flat(x,.016,72,2.3,.105,light);
  for(const x of [11,18,24.5,30.6])for(let z=35;z<65;z+=2.56)flat(x,.014,z,.085,1.91,light);
  for(let j=0;j<8;j++)flat(19.5,.018,69+j*.56,6,.23,light);
  for(const [x,z,a] of [[17,64,0],[18,56,.18],[20,43,-.27],[23.5,36,0],[54,68,R],[39,69,R],[24,73,R]])
    poster(prints.arrow,x,.029,z,1.72,2.3,a,0,-R);
  // Der Kiosk bleibt von der Ostseite offen. Die gebrochene obere Scheibe folgt der ersten Kugel.
  box(13,1.61,74.5,4.56,3.22,5.02,charcoal,17);
  box(13.98,3.44,74.48,8.73,.32,6.13,black);
  box(13.98,3.59,74.48,8.79,.11,6.2,steel,7);
  for(let i=0;i<24;i++)box(18.3,3.32,71.62+i*.249,.17,.37,.25,i%2?paper:red);
  box(15.34,1.97,74.5,.16,1.94,4.63,black);
  box(15.5,1.9,74.5,.14,1.71,4.53,slate,6);
  for(const z of [72.3,73.52,75.18,76.61])box(15.61,2.06,z,.15,2.03,.072,black);
  for(let i=0;i<11;i++) {
    box(15.63,1.22,72.52+i*.38,.17,.59,.325,i%3===0?red:light);
    // Die Ausgabe in den Drahtfächern folgt dem Drucklauf in paper.js.
  }
  for(let j=0;j<5;j++){
    const zz=72.67+j*.86;
    box(15.67,2.19,zz,.13,.83,.71,j%2?paper:ox);
    if(j===2)poster(prints.rota,15.76,2.2,zz,.64,.77,R,(j-2)*.04);
  }
  box(15.61,2.97,74.49,.18,.38,4.95,red,12);
  sign('MORGENROT',15.72,2.97,74.5,3.51,.34,R,white,red);
  // Der Korpus ist unter dem Tresen ausgespart. Die federnde Klappe geht in
  // beide Richtungen auf und schliesst jeweils erst hinter dem Schwanz.
  box(15.65,.5,74.01,.67,1,3.97,red,6);
  box(15.65,.5,76.897,.67,1,.16,red,6);
  box(15.65,.791,76.41,.67,.315,.84,red,6);
  box(15.31,.319,76.41,.04,.639,.84,black);
  box(15.66,.016,76.41,.72,.028,.83,black);
  for(const side of [-1,1])box(16.012,.33,76.41+side*.398,.061,.65,.06,black);
  const flap=begin(16.01,.61,76.41);flap.name='Katzenklappe';
  box(16.01,.311,76.41,.043,.593,.751,black);
  for(const j of [-1,1]){
    box(16.01+.022*j,.297,76.41,.022,.49,.665,slate,6);
    for(const side of [-1,1])box(16.01+.036*j,.302,76.41+side*.107,.02,.206,.044,paper,0,0,0,0);
    box(16.01+.036*j,.355,76.41,.018,.038,.25,paper);
  }
  end();moving.push(s=>{flap.rotation.z=1.43*(tedPosition(s).flap||0);});
  box(15.65,.95,74.5,.99,.113,5.03,paper);
  box(15.79,1.025,74,.55,.04,.78,light,14);
  box(16.012,.64,74,.081,.25,1.05,black);
  sign('AUSGABE',16.055,.66,74,.99,.18,R,paper,null);
  sign('NACHTVERKAUF',16.004,.68,75.41,1.09,.28,R,paper,ox);
  box(16.002,.627,76.41,.11,.081,.869,black);
  sign('TED',16.063,.755,76.41,.41,.175,R,paper,black);
  box(15.7,3.16,74.5,.33,.09,4.46,white,12);
  flat(16.7,.015,74.5,4.9,6.6,paper,13);
  for(const x of [15.37,18.24])box(x,1.71,72.43,.086,3.43,.095,black);
  box(16.8,2.394,72.43,2.84,1.82,.022,light,8);
  box(16.82,1.478,72.43,2.89,.046,.046,black);
  sign('KIOSK',13.2,2.67,71.94,3.88,.75,P,white,red);
  sign('KIOSK',13.2,2.67,77.06,3.88,.75,0,white,red);
  sign('24 h',15.96,2.82,72.48,.86,.44,0,black,paper,-.08);
  const hole=begin(17,1.73,72.45);
  poster(prints.crack,17,1.73,72.46,.63,.63);poster(prints.crack,17,1.73,72.398,.63,.63,P);end();
  moving.push(s=>{hole.visible=!!s.flags.shot;});
  // Leuchtschrift und Wartungsgerüst über dem Tor.
  for(const x of [13.45,25.55]){
    box(x,2.89,66,.91,5.78,.88,slate,2);box(x,1.03,66,.96,.31,.95,paper,11);
    box(x,5.68,66,1.1,.23,1.12,black);box(x,6.74,66,.23,2.1,.23,black);
    box(x,5.18,66.51,.41,.36,.16,white,12);
  }
  box(19.5,5.89,66.26,11.48,1.23,.21,red,12);
  box(19.5,5.89,65.74,11.48,1.23,.21,ox);
  for(const [z,angle] of [[66.39,0],[65.61,P]]){
    const q=z>66?1:-1;
    sign('M',19.5-4.7*q,5.83,z,1.39,1.36,angle,paper,black,.258);
    sign('ORGENROT',19.5+.77*q,5.9,z,9.62,1.17,angle,white,null);
  }
  sign('▼   LIEFERHOF   ·   01',19.5,4.93,66.17,5.26,.48,0,black,paper);
  for(const x of [14.4,18.8,23.75])box(x,5.25,66,.71,.11,1.06,white,12);
  box(15,.748,65.48,.54,1.5,.56,black);box(15,1.28,65.783,.49,.43,.076,petrol,12);
  sign('TOR 01',15,.862,65.79,.47,.21,0,white,null);
  // Eine gemalte Wegfolge bleibt im Regen und ohne HUD lesbar.
  box(14.91,1.979,65.517,.091,1.183,.079,black);
  sign('DIANA',14.923 ,2.537,65.593,1.159,.347,0,white,black);
  sign('▼  SIGNAL',14.923,2.174,65.593,1.162,.359,0,black,petrol);
  const callLight=begin(15,1.276,65.837);
  halo(15,1.276,65.837,.344,.344,.162,white,12);
  quad(15,1.276,65.853,1.461,1.461,1,petrol,13);
  end();
  const accepted=begin(15,1.276,65.86);
  box(15,1.276,65.862,.42,.32,.053,petrol,12);
  sign('✓  OK',15,1.28,65.895,.384,.239,0,black,petrol);
  end();
  moving.push(s=>{
    accepted.visible=!!s.flags.call;
    const travel=s.t-s.vanAt;
    accepted.position.z=65.86-(travel>=0&&travel<.28?.06*Math.sin(Math.PI*travel/.28):0);
    callLight.visible=!s.flags.call;
    callLight.scale.setScalar(1+.104*Math.sin(s.t*3.4));
  });
  for(let i=0;i<3;i++){
    const x=15.608+i*.524,z=67.34+i*1.245;
    flat(x,.029,z,1.054,.102,petrol,0,-.395);
    flat(x+.067,.03,z-.186,.574,.102,petrol,0,.751);
  }
  wire(13.392,5.487,65.76,14.096,5.085,62.65,.067,black);
  wire(12.33,5.481,65.76,12.326,5.085,62.65,.053,black);
  box(12.33,5.485,65.76,2.084,.098,.093,black);
  box(14.096,4.54,62.65,3.88,1.032,.111,black);
  sign('←  LOGE',14.096,4.779,62.722,3.643,.423,0,white,ox);
  sign('ANNAHME  ↑',14.096,4.284,62.722,3.642,.419,0,black,paper);
  for(const side of [-1,1]){
    box(14.096+side*1.771,4.49,62.655,.053,1.214,.16,steel);
  }
  box(9,3.66,52.5,9.32,.38,14.1,charcoal,6);
  box(9,3.48,59.49,8.37,.83,.24,red);
  sign('PFÖRTNER',9,3.51,59.64,6.36,.73,0,paper,red);
  sign('LOGE',13.21,2.564,52,3.173,.496,R,black,paper);
  poster(prints.rota,5.23,1.87,48,1.75,1.27,R);
  box(5.69,1.42,50,.59,1.09,1.25,black);
  box(5.986,1.42,50,.025,.97,1.12,light,7);
  sign('SCHLÜSSEL',6.02,1.81,50,1.09,.17,R,paper,red);
  for(let i=0;i<5;i++)cyl(6.014,1.51,49.61+i*.193,.042,.115,.042,black,0,0,0,R);
  // Rampenvordach und Uhrenturm.
  box(24.5,5.91,35.58,14.85,.31,7.66,charcoal,6);
  for(let i=0;i<5;i++)box(18.85+i*2.82,5.72,35.6,.14,.43,7.66,black);
  box(24.4,5.86,39.45,14.66,.41,.11,light,11);
  box(23.5,4.84,32.47,7.01,.91,.29,black);
  sign('ROLLENANNAHME',23.5,4.83,32.642,6.92,.83,0,white,red);
  sign('02',16.4,3.62,32.24,4.24,3.83,0,paper,null);
  box(19.66,1.34,32.37,.54,.86,.27,slate);box(19.66,1.34,32.514,.4,.32,.03,petrol,12);
  box(21.5,12.72,29.6,6.62,7.28,5.95,slate,2);box(21.5,16.47,29.6,7.01,.42,6.29,black);
  box(21.5,16.82,29.6,6.9,.29,6.2,red);
  const clock=(x,y,z,size,back=false)=>{
    const side=back?-1:1;
    cyl(x,y,z,size+.2,.19,size+.2,black,0,R);
    poster(prints.dial,x,y,z+.112*side,size,size,back?P:0);
    const make=(h,w,c,depth)=>{
      const g=begin(x,y,z+depth*side);
      box(x,y+h*.38,z+depth*side,w,h,.035,c,12);end();return g;
    };
    const a=make(size*.384,size*.018,black,.135),b=make(size*.502,size*.012,red,.168);
    cyl(x,y,z+.183*side,size*.056,.063,size*.056,red,12,R);
    moving.push(s=>{
      const m=s.flags.started?60:s.flags.bossDead?59:s.flags.stopped?57:[47,47,49,51,54,57][s.stage]||47;
      a.rotation.z=-side*(4+m/60)*P/6;b.rotation.z=-side*m*P/30;
    });
  };
  clock(21.5,13.32,32.64,5.32);
  clock(49,7.29,65.51,3.48,true);
  clock(39.5,6.76,32.43,3.42);
  // Kamin und fahl beleuchtete Fabrikfenster.
  cyl(31,15,28,3.24,30,3.24,red,2);
  for(let i=0;i<11;i++)cyl(31,11.2+i*1.8,28,3.44,.15,3.44,black);
  cyl(31,28.94,28,3.27,1.77,3.27,paper,2);cyl(31,30,28,3.83,.42,3.83,black);
  for(let j=0;j<2;j++)box(30.68+j*.6,20,29.69,.068,19,.053,black);
  for(let j=0;j<40;j++)box(31,10.7+j*.47,29.7,.74,.048,.053,black);
  for(let i=0;i<5;i++){
    const x=6.45+i*6.03;
    box(x,8.01,32.24,4.53,2.73,.18,black);
    for(let j=0;j<5;j++)box(x-1.73+j*.869,8.03,32.35,.765,2.4,.045,j===i?steel:light,12);
    box(x,8.6,32.405,4.43,.075,.097,black);
  }
  for(const [x,t] of [[41,'VERLAG'],[54,'AUSFAHRT'],[73,'VERSAND  1'],[91,'VERSAND  2']]){
    sign(t,x,6.72,66.24,9,1.34,0,paper,ox);
    box(x,5.73,66.57,8.36,.2,1.58,charcoal);
    box(x,5.57,66.72,6.89,.11,.19,white,12);
  }
  // Lichtfinger des Scheinwerfers, Wagen unterbricht den Kegel.
  const lamp=begin(32.03,7.41,40);
  cyl(32.03,7.41,40,.929,.807,.929,black);
  cyl(32.03,7.015,40,.748,.137,.748,0xffdf82,12);
  halo(32.03,6.938,40,.817,.817,.136,white,12,R);
  end();
  const beam=begin(32.03,7.41,40);
  shaft(32.03,6.91,40,6.7,1,6.7,0xffe9a8,15);
  shaft(32.03,6.91,40,5.11,1,5.11,0xffeecd,15);end();
  const pool=begin(19,.049,54);
  flat(19,.049,54,7.4,6.97,0xffed9d,13);
  flat(19,.052,54,5.1,4.94,0xfff7c7,13);
  for(let i=0;i<38;i++){
    const a=i*P/19;
    wire(19+3.22*Math.sin(a),.037,54+3.22*Math.cos(a),19+3.22*Math.sin(a+.122),.037,54+3.22*Math.cos(a+.122),.055,0xffe397,'beam',12);
  }
  end();
  const spot=new T.SpotLight(0xffecb2,684,30,.19,.29,2);
  spot.position.set(32.03,7.41,40);scene.add(spot,spot.target);
  const down=new T.Vector3(0,-1,0),delta=new T.Vector3();
  moving.push(s=>{
    const {x,z,blocked}=yardLight(s);
    delta.set(x-32.03,-7.41,z-40);
    const b=truckBox(s);
    const near=Math.max((b.right-32.03)/delta.x,(b.back-40)/delta.z,1-b.high/7.41);
    const far=Math.min((b.left-32.03)/delta.x,(b.front-40)/delta.z,1);
    const cut=blocked&&near<far?near:1;
    const reach=delta.length();
    beam.scale.set(cut,reach*cut,cut);
    lamp.quaternion.setFromUnitVectors(down,delta.normalize());beam.quaternion.copy(lamp.quaternion);
    spot.target.position.set(x,.049,z);
    spot.angle=Math.atan2(3.35,reach);spot.distance=reach*cut+6;
    spot.intensity=s.p.x<46&&s.p.z>23?684:0;
    pool.position.set(x,.049,z);pool.visible=!blocked;
    k.uniforms.searchBeam.value.set(x,z,3.35,blocked?0:1);
  });
  const count=1250,pos=new Float32Array(count*6);
  for(let i=0;i<count;i++){
    const a=random()*48-24,b=random()*23,c=random()*48-24;
    pos.set([a,b,c,a+.034,b-.39,c-.017],i*6);
  }
  const rg=new T.BufferGeometry();rg.setAttribute('position',new T.BufferAttribute(pos,3));
  const rain=new T.LineSegments(rg,new T.ShaderMaterial({
    transparent:true,depthWrite:false,uniforms:{time:{value:0}},
    vertexShader:`uniform float time;varying float alpha;
      void main(){
        vec3 p=position;
        float y=mod(p.y+float(gl_VertexID%2)*.39-time*16.,23.)-float(gl_VertexID%2)*.39;
        p.xz+=cameraPosition.xz; p.x+=.45-.074*y; p.y=y;
        bool canopy=(p.x>9.4&&p.x<18.5&&p.z>71.4&&p.z<77.7&&p.y<3.65)||(p.z<39.6&&p.z>31.8&&p.x>17.&&p.x<32.&&p.y<6.);
        alpha=(!canopy && (p.z>66. || (p.z>32.&&p.x<34.)))?.43:0.;
        gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
      }`,
    fragmentShader:`varying float alpha;void main(){gl_FragColor=vec4(.975,.969,.92,alpha);}`
  }));rain.frustumCulled=false;scene.add(rain);
  moving.push(s=>{rain.material.uniforms.time.value=s.t||0;rain.visible=s.p.z>46||s.p.x<36;});
}
