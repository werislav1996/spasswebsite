// Die Nebenwege werden von den einzelnen Ortsproben und der
// vergleichenden Spielprobe mit denselben Zwischenzielen angesteuert.
import assert from 'node:assert/strict'
import {nebenwege54} from '../swiss-nebenwege54.js'

const routen={
 5:['Schiffskai',['Seeterrasse','Werftquai'],[]],
 6:['Aussentor',[],['Fahrweg','Hoftor','Werkzeugraum','Segelmacherei','Packerei','Transporthof']],
 7:['Obere Galerie',[],['Wendeplatz','Festungstor']],
 13:['Prüfgalerie',[],[]]
}
export function nebenpfad(m){
 const n=m.n
 if(routen[n]){
  const [ab,davor,danach]=routen[n],modell=m.guides[n===13?0:1].map(p=>p.name)
  assert(modell.includes(ab))
  const leitweg=[...modell.slice(0,modell.indexOf(ab)+1),...davor,...m.see54.wege[0].map(p=>p.name),...danach]
  const {name}=nebenwege54(m)
  assert(leitweg.includes(name),name)
  return {name,leitweg}
 }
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
 return {name,leitweg:pfad}
}
