/* Kurzer, begrenzter Bildpuffer. Keine zweite Simulation, keine erneute Wertung. */
(function(root){
  'use strict';
  class WarReplay{
    constructor(canvas,button){
      this.canvas=canvas;this.button=button;
      button.onclick=()=>this.stop();this.clear();
    }
    clear(){
      this.source=null;this.frames=[];this.recording=false;this.playing=false;this.score=0;this.age=0;
      this.button.hidden=true;this.explosions=0;this.damage=0;
    }
    event(e,enabled,game){
      if(!enabled)return;
      if(e.type==='fire'){
        if(!this.recording)this.clear();
        if(game)this.source={seed:game.seed,theme:game.terrain.theme.id,generator:game.terrain.generator??1,
          mission:game.mission?.id,edition:game.mission?.edition??1};
        this.recording=true;
        if(['holy','board','meteor','doom'].includes(e.weapon))this.score++;
      }
      if(!this.recording)return;
      if(e.type==='explosion'&&!e.small)this.explosions++;
      if(e.type==='hit')this.damage+=e.damage;
      if(e.type==='death')this.score++;
    }
    capture(dt){
      if(!this.recording||this.playing)return;
      this.age+=dt;if(this.age<1/12)return;this.age=0;
      const el=this.frames.length>=36?this.frames.shift():document.createElement('canvas');
      const f=Math.min(1,720/this.canvas.width,405/this.canvas.height);
      el.width=Math.round(this.canvas.width*f);el.height=Math.round(this.canvas.height*f);
      el.getContext('2d').drawImage(this.canvas,0,0,el.width,el.height);this.frames.push(el);
    }
    ready(g){
      if(!this.recording||!['resolve','over'].includes(g.phase)||g._attackPending()||g._moving()||this.frames.length<5)return false;
      if(!this.score&&this.damage<54&&this.explosions<3)return false;
      this.recording=false;this.playing=true;this.age=0;this.button.hidden=false;return true;
    }
    draw(dt){
      this.age+=dt;
      const frame=this.frames[Math.floor(this.age*10)];
      if(!frame){this.stop();return;}
      const c=this.canvas.getContext('2d');c.save();c.resetTransform();c.drawImage(frame,0,0,this.canvas.width,this.canvas.height);c.restore();
    }
    stop(){this.clear();}
  }
  root.WarReplay=WarReplay;
})(globalThis);
