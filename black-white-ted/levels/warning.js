import {activeHazard,spacing,half,stride} from './danger.js';
import {ground} from './data.js';

const T=window.THREE;

// Ein gemeinsames dynamisches Netz pro Arena. Die Ecken folgen dem
// Gelände. Rote Ränder bleiben während der ganzen Vorwarnung stehen.
export function warning(stage){
  let mesh,base,colors,surface,previous;
  const tiles=[];
  function init(){
    const geometry=new T.BufferGeometry();
    const count=stride*stride*6*3;
    base=new T.BufferAttribute(new Float32Array(count),3).setUsage(T.DynamicDrawUsage);
    colors=new T.BufferAttribute(new Float32Array(count),3).setUsage(T.DynamicDrawUsage);
    geometry.setAttribute('position',base);geometry.setAttribute('color',colors);
    surface=new T.MeshBasicMaterial({vertexColors:true,depthWrite:false,transparent:true,
      side:T.DoubleSide,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1});
    surface.forceSinglePass=true;
    mesh=new T.Mesh(geometry,surface);mesh.frustumCulled=false;mesh.renderOrder=1;
    stage.root.add(mesh);stage.owned.add(geometry);stage.owned.add(surface);
  }
  const corners=[[-1,-1],[1,-1],[1,1],[-1,-1],[1,1],[-1,1]];
  function shape(a,level){
    tiles.length=0;
    const mask=a.cells,extent=spacing*.5;
    let t=0;
    for(let key=0;key<mask.length;key++){
      if(!mask[key])continue;
      const i=key%stride-half,j=Math.floor(key/stride)-half;
      const edge=!mask[key+1]||!mask[key-1]||!mask[key+stride]||!mask[key-stride];
      const dir=a.n===3?i*a.side:a.n===4?Math.atan2(i,j+8)*6:a.n===6?Math.hypot(i,j):j;
      tiles.push({edge,dir,light:((i+j+stride*3)%6)<3});
      for(const [sx,sz] of corners){
        const x=a.x+i*spacing+sx*extent,z=a.z+j*spacing+sz*extent;
        base.setXYZ(t++,x,ground(level,x,z,a.y)+.073,z);
      }
    }
    mesh.geometry.setDrawRange(0,t);
    base.needsUpdate=true;
    previous=a;
  }
  stage.jobs.push(g=>{
    const a=activeHazard(g);
    if(!a){if(mesh)mesh.visible=false;previous=null;return;}
    if(!mesh)init();
    if(previous!==a)shape(a,g.level);
    mesh.visible=true;
    const progress=Math.min(1,1-a.left/a.lead);
    surface.opacity=a.fired?.91*Math.max(0,1+a.left/.24):.63+.29*progress;
    let k=0;
    for(const {edge,dir,light} of tiles){
      const sweep=(dir+120-progress*40)%12<1.45;
      const white=a.fired?edge:sweep;
      const red=edge||a.fired||light||progress>.86;
      const r=white||red?1:.011,b=white?1:0;
      for(let n=0;n<6;n++)colors.setXYZ(k++,r,b,b);
    }
    colors.needsUpdate=true;
  });
}
