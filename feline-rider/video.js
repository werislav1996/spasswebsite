// Ersatz für Browser, deren MediaRecorder trotz aktiver Videospur keine Daten liefert.
// WebP enthält bei verlustbehafteter Kodierung ein vollständiges VP8-Schlüsselbild.
// https://developers.google.com/speed/webp/docs/riff_container
// https://www.matroska.org/technical/elements.html
(() => {
  'use strict';
  const F=globalThis.FR;
  function bytes(value){
    const a=[];
    do{a.unshift(value%256);value=Math.floor(value/256)}while(value);
    return new Uint8Array(a);
  }
  function element(id,...parts){
    const blob=new Blob(parts.map(p=>typeof p==='number'?bytes(p):p));
    let marker=128;
    while(blob.size>=marker-1)marker*=128;
    return new Blob([bytes(id),bytes(marker+blob.size),blob]);
  }
  function webm(width,height,frames){
    const e=element;
    const header=e(0x1a45dfa3,e(0x4286,1),e(0x42f7,1),e(0x42f2,4),e(0x42f3,8),
      e(0x4282,'webm'),e(0x4287,2),e(0x4285,2));
    const duration=new ArrayBuffer(8);
    new DataView(duration).setFloat64(0,frames.length*1000/30);
    const info=e(0x1549a966,e(0x2ad7b1,1000000),e(0x4d80,'Feline Rider'),
      e(0x5741,'Nassfutter Studios'),e(0x4489,duration));
    const tracks=e(0x1654ae6b,e(0xae,e(0xd7,1),e(0x73c5,1),e(0x83,1),e(0x86,'V_VP8'),
      e(0x23e383,33333333),e(0xe0,e(0xb0,width),e(0xba,height))));
    const groups=[];
    for(let i=0;i<frames.length;i+=150){
      const blocks=frames.slice(i,i+150).map((frame,j)=>{
        const t=Math.round(j*1000/30);
        return e(0xa3,new Uint8Array([0x81,t>>8,t&255,0x80]),frame);
      });
      groups.push(e(0x1f43b675,e(0xe7,Math.round(i*1000/30)),...blocks));
    }
    return new Blob([header,e(0x18538067,info,tracks,...groups)],{type:'video/webm'});
  }
  async function keyframe(canvas){
    const blob=await new Promise(resolve=>canvas.toBlob(resolve,'image/webp',.9));
    if(!blob||blob.type!=='image/webp')throw Error('WebP fehlt');
    const data=new DataView(await blob.arrayBuffer());
    for(let i=12;i+8<data.byteLength;){
      const length=data.getUint32(i+4,true);
      if(data.getUint32(i)===0x56503820&&i+8+length<=data.byteLength)
        return blob.slice(i+8,i+8+length);
      i+=8+length+(length&1);
    }
    throw Error('Kein VP8-Bild');
  }
  F.renderVideo=async({track,rate,zoom,prefs,width,height},end,progress)=>{
    const canvas=document.createElement('canvas');
    const ride=new F.Ride(track);
    const view={canvas,ride,track,prefs,camera:{x:0,y:0,z:zoom},mode:'play',rideZoom:zoom,follow:true};
    F.attachView(view,{width,height});
    const frames=[],count=Math.max(2,Math.ceil(end/(4*rate))+1);
    for(let i=0;i<count;i++){
      const tick=Math.min(end,Math.round(4*i*rate));
      while(ride.state.tick<tick)ride.step();
      view.chase(1/30,i===0);view.render(tick/120);
      frames.push(await keyframe(canvas));
      if(i%20===0)progress(Math.round(i*100/count));
    }
    return webm(canvas.width,canvas.height,frames);
  };
})();
