// Gemeinsame Achsen für Kollision, Weltmodell, Sensor und Strichplatte.
import {add,vec,clamp} from './space.js'
import {laufDelta,aufsatzLaenge} from './arms-punkte.js'

export function zoomFunk(d,i){
 if(i.zoomStep)d.stufe=clamp((d.stufe||0)+i.zoomStep,0,2)
 d.zoom=!!i.aim||!!d.stufe
}
export function rohrlage(d,g){
 const v=vec(d.yaw,d.pitch),oben=vec(d.yaw,d.pitch+Math.PI/2)
 const sockel={x:d.x,y:d.y+(g?.id==='steinwaechter'?.932:.257),z:d.z}
 const mg=g?.id==='steinwaechter'
 const laenge=mg?.531+(laufDelta(g)+aufsatzLaenge(g))*.001:.43
 const achse=mg?add(sockel,oben,.018):sockel
 return {achse,v,laenge,mund:add(achse,v,laenge)}
}
export function optik(d,g,zeit){
 const {achse,v}=rohrlage(d,g),turm=g.id==='steinwaechter'
 const oben=vec(d.yaw,d.pitch+Math.PI/2)
 const p=add(add(achse,oben,turm?.18:.103),v,turm?-.09:-.045)
 const rueck=d.schuss<0?0:clamp(1-(zeit-d.schuss)/.094)
 const fov=d.zoom?(d.stufe===2?19:32):turm?71:d.kamera<34?61:82
 return {...p,yaw:d.yaw,pitch:d.pitch+.004*rueck,art:turm?'turm':'kette',fov}
}
export function feuerlinie(s,d,g,aimHit){
 const {achse,v,laenge,mund}=rohrlage(d,g)
 const turm=g.id==='steinwaechter'
 const nah=aimHit(s,achse,v,laenge)
 const zu=!!(nah.body||nah.victim)
 const hit=zu?nah:aimHit(s,mund,v,turm?118:d.load==='normal'?73:56)
 return {von:mund,v,hit,zu}
}
export function hitze(d,t){
 return Math.max(0,(d.waerme||0)-Math.max(0,t-d.schuss)*.135)
}
export function schusswaerme(d,t){
 d.waerme=Math.min(1,hitze(d,t)+.045)
}
