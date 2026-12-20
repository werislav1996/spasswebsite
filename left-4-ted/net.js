'use strict';
// Der Server besitzt die Welt. Zwei empfangene Stände reichen zum Interpolieren.
// Nur der Blick der lokalen Figur wird ohne Netzverzögerung dargestellt.
L4.connect = async function connect(url, options, receive, message) {
  const base = new URL(url);
  if(!['http:','https:'].includes(base.protocol)) throw Error('HTTP- oder HTTPS-Adresse eingeben.');
  const endpoint=base.href.replace(/\/$/,'');
  let token,seq=0,closed=false,ctrl,online=false,latest,before,stamp=0,heartbeat;
  const call=async (action,data={},stream=false)=>{
    const res=await fetch(endpoint+'/'+action,{method:'POST',
      headers:{'Content-Type':'application/json'},body:JSON.stringify({...data,token}),
      signal:stream?ctrl.signal:AbortSignal.timeout(4500),keepalive:action==='leave',credentials:'omit'});
    if(stream&&res.ok)return res;
    const value=await res.json();
    if(value.error)throw Object.assign(Error(value.error),{expired:res.status===401});
    return value;
  };
  const join=await call('join',options);
  token=join.token;
  const api={...join, call, get online(){return online;},
    close(){
      if(closed)return;
      closed=true;clearInterval(heartbeat);ctrl?.abort();call('leave').catch(()=>{});
      removeEventListener('pagehide',leave);
    },
    input(input){
      if(!online||!latest?.state)return;
      call('input',{seq:++seq,serial:latest.serial,input}).catch(()=>{if(!closed)ctrl?.abort();});
    },
    sample(){
      const s=latest?.state;
      if(!s||!before)return s;
      const k=Math.min(1,(performance.now()-stamp)/Math.max(20,1000*(s.time-before.time)));
      if(k>=1)return s;
      function blend(current,old){
        const index=new Map(old.map(v=>[v.id,v]));
        return current.map(v=>{
          const p=index.get(v.id);
          // Beim ersten Bodenkontakt gehören Füsse, Geräusch und Pose zur
          // selben Position, auch an der Kante einer Kiste.
          if(!p || p.airborne && !v.airborne || Math.hypot(p.x-v.x,p.z-v.z)>4)return v;
          const delta=v.yaw-p.yaw;
          return {...v,x:p.x+(v.x-p.x)*k,z:p.z+(v.z-p.z)*k,y:p.y+(v.y-p.y)*k,
            yaw:p.yaw+Math.atan2(Math.sin(delta),Math.cos(delta))*k};
        });
      }
      return {...s,heroes:blend(s.heroes,before.heroes),enemies:blend(s.enemies,before.enemies)};
    }};
  const leave=()=>api.close();
  addEventListener('pagehide',leave);
  heartbeat=setInterval(()=>{if(online)call('ping').catch(()=>ctrl?.abort());},3200);
  async function watch(){
    ctrl=new AbortController();
    let timeout;
    try{
      const stream=await call('watch',{},true);
      const reader=stream.body.pipeThrough(new TextDecoderStream()).getReader();
      let buf='';
      while(!closed){
        timeout=setTimeout(()=>ctrl.abort(),7000);
        const {value,done}=await reader.read();
        clearTimeout(timeout);
        if(done) break;
        const lines=(buf+value).split('\n');
        buf=lines.pop();
        for(const line of lines){
          if(!line)continue;
          const frame=JSON.parse(line);
          before=latest?.serial===frame.serial&&online?latest.state:null;
          latest=frame;stamp=performance.now();
          const recovered=!online;
          online=true;
          receive(frame,recovered);
        }
      }
    } catch(err){
      if(!closed&&err.expired){api.close();message(err.message,true);return;}
      if(!closed&&err.name!=='AbortError'&&!(err instanceof TypeError))console.error(err);
    } finally {clearTimeout(timeout);}
    if(!closed){online=false;message('Verbindung unterbrochen · neuer Versuch …');setTimeout(()=>{if(!closed)watch();},1400);}
  }
  setTimeout(()=>{if(!closed)watch();},0);
  return api;
};
