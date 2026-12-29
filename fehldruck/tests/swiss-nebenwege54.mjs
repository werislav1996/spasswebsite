// Zusätzliche Durchläufe ab Kapitelbeginn. Für Luzern bis Adlerauge
// dieselbe Prüfung mit node tests/see54.mjs 5 6 7 13 starten.
import assert from 'node:assert/strict'
import {spielen} from './swiss-weg.mjs'
import {newGame} from '../mission.js'
import {karte} from '../swiss-karte.js'
import {kennung} from '../swiss-reihenfolge.js'
import {nebenwege54} from '../swiss-nebenwege54.js'
for(const n of (process.argv.length>2?process.argv.slice(2).map(Number):[1,2,3,4,8,9,10,11,12])){
 const s=newGame(false,kennung(n)),m=karte(s.op)
 s.difficulty='normal'
 const pfad=m.guides[n===2?1:0].map(p=>p.name)
 const {name,linien}=nebenwege54(m)
 const ast=linien[0].map(p=>p.name)
 function ueber(von,nach,...zwischen){
  const a=pfad.indexOf(von),b=pfad.indexOf(nach,a+1)
  assert(a>=0&&b>a,m.id+' '+von+' → '+nach)
  pfad.splice(a+1,b-a-1,...zwischen)
 }
 switch(n){
  case 1:ueber('Arkaden','Ladenpassage','Arkadenausgang','Buchbinderei','Schaufensterplatz');break
  case 2:ueber('Ankunftshalle','Annahme West','Sperrgepäck','Fundbüro','Zollkontrolle');break
  case 3:ueber('Servicehalle','Waschplatz','Prüfspur','Diagnoseplatz','Teilelager','Hofquerung');break
  case 4:ueber('Waldtor','Garagenrampe','Heckenweg','Orangerie','Orangenhain');break
  case 8:ueber('Lastenlift','Bergportal',...ast.slice(1,-1));break
  case 9:ueber('Bergstation','Kameraplatz',...ast,'Helideck');break
  case 10:ueber('Nordhalle','Hallengasse',...ast.slice(0,-1));break
  case 11:ueber('Requisite','Kulissenbau',...ast.slice(0,-1));break
  case 12:ueber('Publikumsfoyer','Dachterrasse',...ast.slice(1));break
 }
 assert(pfad.includes(name))
 let gesehen=false
 const q=spielen(s,0,()=>{},{leitweg:pfad,zwischenhalt:({z})=>{if(z.name===name)gesehen=true}})
 assert(gesehen&&s.sw.done&&s.mode==='report',name)
 console.log(m.id,name,q.sekunden,'s',q.meter,'m')
}
