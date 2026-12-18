// Geometrie in Weltpixeln. Die Angaben hier werden nie ausgewürfelt.
export const road = (kind,width,...points) => ({kind,width,points});
export const field = (kind,x,y,w,h) => ({kind,x,y,w,h});
const cover = {fence:65,hay:95,car:165,log:120,container:220};
export function group(kind,r,...positions) {
  return positions.map(([x,y,scale=1,angle=0])=>{
    const hp=cover[kind];
    return {kind,x,y,r:r*scale,angle,scale,...(hp?{hp,max:hp}:{})};
  });
}
export const row = (kind,r,x,y,dx,dy,count,scale=1) => group(kind,r,...Array.from({length:count},
  (_,i)=>[x+i*dx,y+i*dy,scale,Math.atan2(dy,dx)]));
