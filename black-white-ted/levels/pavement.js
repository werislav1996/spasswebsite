import {boundaries} from './footprints.js';
import {ground,levels} from './data.js';

// Eine horizontale Scheibe zwischen zwei aufeinanderfolgenden Ecken besteht
// aus einem oder mehreren Trapezen. Zusätzliche Schnitte übernehmen die
// Steigungswechsel und das Fugenraster, auch in schmalen Seitenhallen.
function cuts(l,axis,lo,hi){
  const values=new Set([lo,hi]);
  const cut=n=>{if(lo<n&&n<hi)values.add(n);};
  for(let x=Math.ceil(lo/3)*3;x<=hi;x+=3){cut(x-.014);cut(x+.014);}
  for(const [key,a,b,c,d] of l.terrain)if(axis===key)[a,b,c,d].forEach(cut);
  if(axis==='z'){
    for(const [,z] of l.outline)cut(z);
    // In den letzten Metern einer Querneigung flacht der Boden zur Galerie ab.
    if(l.terrain[0][0]==='x')for(let j=0;j<=8;j++)cut(l.annex.start-j*3/8);
  }
  return [...values].sort((a,b)=>a-b);
}
function clip(points,x,side){
  const out=[];
  let prev=points.at(-1);
  for(const p of points){
    const a=side*(prev[0]-x),b=side*(p[0]-x);
    if((a<0)!==(b<0))out.push([x,prev[1]+(p[1]-prev[1])*a/(a-b)]);
    if(b>=0)out.push(p);
    prev=p;
  }
  return out;
}
const edgeX=(e,z)=>e.x+e.dx*(z-e.z)/e.dz;
function shade(index,x,z){
  const i=Math.floor(x/3)+15,j=Math.floor(z/3)+15,joint=200+(i+2*j)%4*12;
  if(Math.abs(x-3*Math.round(x/3))<.014||Math.abs(z-3*Math.round(z/3))<.014)return 68;
  switch(index){
    case 1:return 159+(j%2)*24;
    case 2:return 90;
    case 3:return (i+j)%2?176:244;
    case 4:return 179+((i+j)%3)*26;
    case 5:return 153+(i%2)*16;
    case 7:return (i+j)%2?202:242;
    default:return joint;
  }
}
export function tessellate(index){
  const l=levels[index],[x,X,z,Z]=l.bounds,xs=cuts(l,'x',x,X),zs=cuts(l,'z',z,Z);
  const positions=[],indices=[],tones=[];
  for(let j=1;j<zs.length;j++){
    const a=zs[j-1],b=zs[j],m=(a+b)/2;
    const edges=boundaries[index].filter(e=>e.back<m&&e.front>m).sort((u,v)=>edgeX(u,m)-edgeX(v,m));
    for(let k=0;k<edges.length;k+=2){
      const left=edges[k],right=edges[k+1];
      const poly=[[edgeX(left,a),a],[edgeX(left,b),b],[edgeX(right,b),b],[edgeX(right,a),a]];
      const min=Math.min(poly[0][0],poly[1][0]),max=Math.max(poly[2][0],poly[3][0]);
      for(let i=1;i<xs.length;i++){
        const u=xs[i-1],v=xs[i];
        if(v<=min||u>=max)continue;
        const line=min<u?clip(poly,u,1):poly,patch=v<max?clip(line,v,-1):line;
        if(patch.length<3)continue;
        const id=positions.length/3,c=shade(index,(u+v)/2,m)/255;
        for(const [px,pz] of patch){
          positions.push(px,ground(index,px,pz),pz);
          tones.push(c,c,c);
        }
        for(let n=2;n<patch.length;n++){
          const [x0,z0]=patch[0],[x1,z1]=patch[n-1],[x2,z2]=patch[n];
          if((z1-z0)*(x2-x0)-(x1-x0)*(z2-z0)>1e-10)indices.push(id,id+n-1,id+n);
        }
      }
    }
  }
  return {positions,tones,indices};
}
export function pavement(stage,index){
  const {positions,tones,indices}=tessellate(index),T=window.THREE;
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(positions,3));
  geo.setAttribute('color',new T.Float32BufferAttribute(tones,3));
  geo.setIndex(indices);geo.computeVertexNormals();geo.computeBoundingSphere();
  stage.owned.add(geo);stage.root.add(new T.Mesh(geo,stage.ink('vertex')));
}
