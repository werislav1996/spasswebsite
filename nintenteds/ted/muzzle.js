import {V,grid,mesh,curve,sin,cos,PI,sqrt,clamp,mix,abs} from './fur.js';
const T=THREE;

// The nasal planum is wider at its two wings. The curved lower edge
// meets the philtrum, while the top edge blends into the furry bridge.
export function muzzle(head,front){
  const nose=new T.Group();head.add(nose);
  const skin=new T.MeshStandardMaterial({color:0x333238,roughness:.5,vertexColors:true,side:T.DoubleSide});
  const charcoal=new T.MeshStandardMaterial({color:0x170f14,roughness:.94,side:T.DoubleSide});
  const wing=new T.MeshStandardMaterial({color:0x47464a,roughness:.52});
  const lip=new T.MeshStandardMaterial({color:0x36262d,roughness:.96,side:T.DoubleSide});
  const dark=new T.MeshStandardMaterial({color:0x3f1b21,side:T.DoubleSide,vertexColors:true});
  const rose=new T.MeshStandardMaterial({color:0xd57f8a,roughness:.42,vertexColors:true,side:T.DoubleSide});
  const ivory=new T.MeshStandardMaterial({color:0xf7e4ca,roughness:.55,side:T.DoubleSide});
  const pad=grid(50,28,(u,v)=>{
    const a=2*PI*u,edge=sin(v*PI)**.32;
    const x=.0274*(.14+.95*v**.69)*sin(a)*edge;
    const y=-.071+.023*v+.0032*sin(a)**2;
    const z=.171+.0162*cos(a)*edge-.0018*Math.exp(-(x*x)/.000004)*(1-v)
      -.0019*Math.exp(-(((abs(x)-.013)/.005)**2)-((v-.59)/.19)**2);
    return [x,y,z,.48+.68*v+.33*cos(u*92)*sin(v*54)+.31*sin(a)**4];
  });
  mesh(nose,pad,skin,0,0,0,'head');
  nose.scale.x=.964;
  const groove=curve(nose,[[0,-.059,.1855],[0,-.065,.184],[0,-.070,.180],[0,-.076,front(0,-.076)+.001],[0,-.083,front(0,-.083)+.002]],.00076,lip);
  const tongueTip=new T.Object3D();tongueTip.name='Zungenspitze';head.add(tongueTip);
  const teeth=new T.Group();head.add(teeth);
  for(const s of [-1,1]){
    // A short, curved nostril cuts into the turned-up edge of each wing.
    const slit=grid(20,9,(u,v)=>{
      const x=.0046+.0167*u;
      const y=-.063+.01*u+.0026*sin(u*PI)+.0078*(v-.5)*sin(u*PI)**.45;
      return [s*x,y,.1875+.0016*sin(PI*u)-.0081*u**2];
    });
    mesh(nose,slit,charcoal);
    // The nostril turns up under a raised, light-catching outer wing.
    curve(nose,[[s*.006,-.06,.187],[s*.011,-.056,.1875],[s*.016,-.0536,.1849],
      [s*.0206,-.052,.1815]],.00115,wing);
    const fold=[[0,-.082],[.005,-.087],[.012,-.093],[.019,-.096],[.029,-.097]].map(([x,y])=>[s*x,y,front(x,y)+.00044]);
    curve(head,fold,.00064,lip);
    const tooth=new T.ConeGeometry(.0032,.0108,9);
    mesh(teeth,tooth,ivory,s*.021,-.0985,.164).rotation.z=PI-s*.16;
  }
  // A recessed mouth behind the two pads. The chin itself lowers on the
  // skinned skull, so the opening remains continuous in three-quarter views.
  const mouth=mesh(head,grid(40,16,(u,v)=>{
    const x=2*u-1,h=1-x*x;
    return [x*.034,-.010*abs(x)-.042*v*h**.69,.001+.009*h-.021*v*v,.45+.52*v];
  }),dark,0,-.083,.157);
  const tongue=mesh(head,grid(22,18,(u,v)=>[u,v,0,(.58+.5*v)*(1-.22*Math.exp(-((u-.5)**2)/.008))]),rose);
  const pos=tongue.geometry.attributes.position;
  pos.setUsage(T.DynamicDrawUsage);
  let jaw=0;
  return ({t,dt,meow,lick,noseLick,sniff,wetPaw=0})=>{
    const l=clamp(lick),wash=clamp(wetPaw);
    const request=Math.max(meow,.35*l);
    jaw+=(request-jaw)*(1-Math.exp(-(dt??1/60)*(request>jaw?28:17)));
    nose.position.y=sniff*.0019*sin(t*19);
    groove.scale.y=1+sniff*.0015*sin(t*19);
    teeth.visible=jaw>.205;
    teeth.position.y=.005*(1-jaw);
    teeth.scale.x=.77+.23*jaw;
    mouth.visible=jaw>.035;
    mouth.scale.y=.067+1.12*jaw;
    mouth.scale.x=.61+.39*jaw;
    mouth.position.z=.155+.006*jaw;
    const extend=Math.max(l,clamp((jaw-.56)*1.6)*.49);
    tongue.visible=extend>.015;
    const reach=extend*(.036+.012*wash),curl=noseLick?extend:0;
    const xTip=-.023*wash*extend;
    const yTip=-.087-.030*extend+.061*curl;
    const zTip=.174+reach-.021*curl;
    tongueTip.position.set(xTip,yTip,zTip);
    if(tongue.visible){
      for(let j=0;j<=18;j++)for(let i=0;i<=22;i++){
        const a=i/11-1,v=j/18,h=v*v*(3-2*v);
        const width=(.012+.0035*v)*sqrt(1-v**9);
        const x=a*width+xTip*h;
        const y=mix(-.084,yTip,v)+.003*a*a*(1-v)+(.008-.024*curl)*sin(PI*v);
        const z=mix(.152,zTip,v)+(.016+.017*curl)*sin(PI*v);
        pos.setXYZ(23*j+i,x,y,z);
      }
      pos.needsUpdate=true;tongue.geometry.computeVertexNormals();tongue.geometry.computeBoundingSphere();
    }
    return jaw;
  };
}
