'use strict';
// Selbst erzeugte Rufe für Ted und als Ersatz bei fehlender Sprachaufnahme.
// Der periodische Impuls plus Atemrauschen erregt drei Vokalresonanzen.
// Keine heruntergeladenen Klänge und kein System-Sprachdienst zur Laufzeit.
L4.teamVoices=function teamVoices(ctx){
  const clips=new Map(),bank=L4.speechBank?.(ctx);
  const performers=[
    // Grundton, Resonanzen, Breite, Atemanteil, Silben (Länge und Tonhöhen)
    [111,[565,1100,2460],90,.14,[[.23,.87,1.20,.91],[.32,1.02,.95,.69]]],
    [211,[820,1940,2810],125,.069,[[.14,1.08,1.22,1.16],[.34,1.05,1.37,.82]]],
    [172,[695,1550,3160],150,.19,[[.33,.83,1.12,1.26],[.16,1.18,1.21,.91]]],
    [505,[1060,2430,3520],230,.049,[[.12,.76,1.23,1.1],[.59,.82,1.38,.54]]]
  ];
  function utterance(id,urgent){
    const [pitch,formants,band,air,parts]=performers[id],cat=id===3;
    const step=ctx.sampleRate,speed=urgent?1.12:1;
    const frames=parts.map(a=>Math.floor(a[0]*step/speed));
    const pause=Math.round(step*(cat?.019:id===0?.076:.042));
    const buffer=ctx.createBuffer(1,frames[0]+frames[1]+pause,step);
    const out=buffer.getChannelData(0);
    let offset=0,peak=0,sum=0,rng=301+id;
    for(let syllable=0;syllable<2;syllable++){
      const [,from,to,end]=parts[syllable],count=frames[syllable];
      const resonators=formants.map((_,i)=>{
        const radius=Math.exp(-Math.PI*band*(1+i*.48)/step);
        return {q:radius*radius,r:2*radius,c:0,y:0,prev:0,mix:[1,.52,.31][i]*(1-radius)};
      });
      let phase=0,previous=0;
      for(let j=0;j<count;j++){
        const t=j/count,sec=j/step;
        const glide=cat?.38:.31;
        const contour=t<glide?from+(to-from)*t/glide:to+(end-to)*(t-glide)/(1-glide);
        const vibrato=1+Math.sin(sec*2*Math.PI*(cat?14:6.2))*(cat?.038:.012);
        const f=pitch*contour*vibrato*(urgent?1.19:1);
        phase=(phase+f/step)%1;
        const glottis=phase<.64?Math.sin(Math.PI*phase/.64)**2:0;
        rng=(Math.imul(rng,1664525)+1013904223)>>>0;
        const breath=(rng/2147483648-1)*air*(.18+Math.exp(-t*22));
        const source=(glottis-previous)*4+breath;
        previous=glottis;
        let sample=glottis*.022-.007;
        for(let i=0;i<3;i++){
          const r=resonators[i];
          if(!(j%64)){
            const move=(1-.26*t*t)*(cat?.74+.27*Math.sin(Math.PI*t):1+.073*syllable);
            r.c=r.r*Math.cos(2*Math.PI*formants[i]*move/step);
          }
          const v=r.c*r.y-r.q*r.prev+source;
          r.prev=r.y;r.y=v;
          sample+=v*r.mix;
        }
        const envelope=Math.min(1,j/(step*.016))*Math.min(1,(count-j)/(step*.046))*(1-.34*t);
        const x=sample*envelope;
        out[offset+j]=x;
        peak=Math.max(peak,Math.abs(x));sum+=x*x;
      }
      offset+=count+pause;
    }
    const factor=Math.min(.84/Math.max(.0001,peak),.145/Math.sqrt(sum/out.length));
    for(let j=0;j<out.length;j++)out[j]*=factor;
    return buffer;
  }
  return function get(e,level){
    const id=e.speaker??e.who;
    if(!Number.isInteger(id)||id<0||id>3)return null;
    if(id!==3){
      const voice=bank?.get(e,level);
      if(voice)return voice;
    }
    const urgent=['warning','grab','help','alarm','marked','fallen'].includes(e.reason);
    const key=id*2+Number(urgent);
    if(!clips.has(key))clips.set(key,utterance(id,urgent));
    return clips.get(key);
  };
};
