// Sample only the facial coat. The source photographs stay outside the site.
// Angles and landmark scales were taken from 05 and 15, in the skull's local frame.
// Run on an empty local tools page with two File objects from the reference folder.
export async function coatField(sun,boss){
  async function source(file){
    const image=await createImageBitmap(file);
    const c=document.createElement('canvas');c.width=image.width;c.height=image.height;
    const g=c.getContext('2d');g.drawImage(image,0,0);image.close();
    const data=g.getImageData(0,0,c.width,c.height).data;
    return (x,y)=>{
      const i=(Math.round(y)*c.width+Math.round(x))*4;
      return Math.log(16+.28*data[i]+.56*data[i+1]+.16*data[i+2]);
    };
  }
  const A=await source(sun),B=await source(boss),n=288;
  const ratio=(v,a,b)=>Math.min(1,Math.max(0,(v-a)/(b-a)));
  const smooth=v=>v*v*(3-2*v);
  const raw=new Float64Array(n*n),mask=raw.slice();
  for(let j=0;j<n;j++)for(let i=0;i<n;i++){
    const x=(i/(n-1)-.5)*.304,y=(j/(n-1)-.5)*.27;
    const k=j*n+i,u=Math.abs(x);
    const oval=Math.hypot(x/.149,(y+.002)/.136);
    const eye=Math.hypot((u-.064)/.039,(y-.014-.23*(u-.064))/.026);
    const nose=Math.hypot(x/.03,(y+.054)/.018);
    mask[k]=smooth(ratio(.985-oval,0,.145))*smooth(ratio(eye,1,1.45))*smooth(ratio(nose,1,1.42));
    if(!mask[k])continue;
    // Use the observed height of eyes, nose, pad rows and chin in each
    // photograph. The bridge is foreshortened more on the seated view.
    const ay=238-(y-.013)*(y>.013?1340:1040);
    const by=390-(y-.013)*(y>.013?815:741);
    const a=A(226+944*x+4*ratio(-y,0,.07),ay-17*x);
    const b=B(397+780*x-69*(y-.013),by-68*x);
    const sunWeight=.77-.47*smooth(ratio(-y,.005,.079));
    raw[k]=a*sunWeight+b*(1-sunWeight);
  }
  // Local log-contrast removes most directional illumination. Exclude
  // specular eye pixels, the moving nose, whiskers outside the face and the room.
  let s='';
  for(let j=0;j<n;j++)for(let i=0;i<n;i++){
    const k=j*n+i;
    let total=0,mass=0;
    if(mask[k])for(let b=Math.max(0,j-27);b<=Math.min(n-1,j+27);b+=3)
      for(let a=Math.max(0,i-27);a<=Math.min(n-1,i+27);a+=3){
        const idx=b*n+a,w=mask[idx]/(1+.0058*((a-i)**2+(b-j)**2));
        total+=w*raw[idx];mass+=w;
      }
    const detail=mask[k]*(raw[k]-total/Math.max(.001,mass));
    s+=String.fromCharCode(Math.min(255,Math.max(0,Math.round(128+detail*216))));
  }
  return btoa(s);
}
