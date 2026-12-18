'use strict';
// IMA ADPCM, 16 kHz mono. Je Ruf ein unabhängiger Block ohne Netzanforderung.
// Nur tatsächlich gehörte Rufe landen im Pufferspeicher des AudioContext.
L4.speechBank=function speechBank(ctx){
  const decoded=new Map();
  const change=[-1,-1,-1,-1,2,4,6,8];
  const steps=[7,8,9,10,11,12,13,14,16,17,19,21,23,25,28,31,34,37,41,45,50,55,60,66,73,80,
    88,97,107,118,130,143,157,173,190,209,230,253,279,307,337,371,408,449,494,544,598,658,
    724,796,876,963,1060,1166,1282,1411,1552,1707,1878,2066,2272,2499,2749,3024,3327,3660,
    4026,4428,4871,5358,5894,6484,7132,7845,8630,9493,10442,11487,12635,13899,15289,16818,
    18500,20350,22385,24623,27086,29794,32767];
  function get(e,level){
    const clip=L4.spokenLine(e,level);
    if(!clip)return null;
    if(decoded.has(clip))return decoded.get(clip);
    const bytes=atob(clip[1]),buffer=ctx.createBuffer(1,bytes.length*2,16000);
    const samples=buffer.getChannelData(0);
    let value=0,index=0;
    for(let i=0;i<samples.length;i++){
      const b=bytes.charCodeAt(i>>1),n=i%2?b&15:b>>4,step=steps[index];
      let diff=step>>3;
      if(n&1)diff+=step>>2;
      if(n&2)diff+=step>>1;
      if(n&4)diff+=step;
      value=Math.min(32767,Math.max(-32768,value+((n&8)?-diff:diff)));
      index=Math.max(0,Math.min(88,index+change[n&7]));
      samples[i]=value/32768;
    }
    decoded.set(clip,buffer);
    return buffer;
  }
  return {get};
};
L4.spokenLine=function spokenLine(e,level){
  const voice=L4.clips?.[e.speaker??e.who];
  if(!voice)return null;
  let key=e.reason;
  if(key==='warning')key=e.enemy;
  if(key==='action'||key==='approach'||key==='defend'&&e.finalCall)key+=level>>2;
  return Object.hasOwn(voice,key)?voice[key]:null;
};
// Beim Tod oder beim Öffnen einer Kammer benennt der Spieltext zusätzlich
// die betroffene Person. Ted behält auch bei stummem Spiel seinen Warntext.
L4.caption=function caption(e,level){
  if(!e)return '';
  const words=L4.spokenLine(e,level)?.[0];
  if(!words||e.reason==='fallen'||e.reason==='rescue')return e.text;
  return L4.names[e.speaker]+': '+words;
};
