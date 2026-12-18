import {levels} from '../levels/data.js';
import {heroes} from '../combat/rules.js';

// Jede Fundstelle erzählt eine Szene abseits der Hauptsendung.
export const strips=[
 ['Das Mindestgebot',0,'Hier steht «dreizehn Dosen, mit Inhalt».',3,'Der Inhalt ist ein Fernsehsender. Ich reklamiere.','KLACK'],
 ['Billette vorweisen',1,'Der Automat gibt mir nur ein Ticket für die Hinfahrt.',2,'Die Rückfahrt steht bei den Hauptpreisen.','RATSCH'],
 ['Stücklohn',0,'Wieso hat die Presse eine Stempeluhr?',1,'Sie hat die Gewerkschaft gegründet. Wir sind ihre Pause.','KLOPF'],
 ['Der Geldkoffer',2,'Achtundachtzig Millionen. Drei Zentimeter dick.',3,'Schieb ihn unter die Tür. Endlich ist der Luftzug weg.','KRRK'],
 ['Reisezeit',1,'Ich fahre seit einer Stunde neben derselben Schnecke.',0,'Sie hat gerade den Blinker gesetzt.','TÖÖT'],
 ['Der kleine Grenzverkehr',3,'Am andern Ende der A1 wartet mein Mittagessen.',2,'Keine Sorge. Der Lieferwagen steht direkt hinter uns.','BRUMM'],
 ['Frisch gewogen',3,'Die Waage sagt «Artikel unbekannt».',1,'Du hast die Taste für regionale Spezialitäten erwischt.','PIEP'],
 ['Kasse vier',2,'Der Bon ist länger als mein Arbeitsvertrag.',0,'Dreh ihn um. Das ist dein Arbeitsvertrag.','RRRT'],
 ['Foto der Fahrt',0,'Sie wollen zwölf Franken für ein Foto von meiner Angst.',3,'Für fünf verkaufe ich dir das Negativ.','BLITZ'],
 ['Freier Fall',1,'Hat jemand das Ende der Achterbahn gesehen?',2,'Ja. Es wird gerade auf den nächsten Wagen geschraubt.','ZISCH'],
 ['Gute Führung',2,'Wenn wir leise sind, kommen wir früher raus.',3,'Ich schnurre auf Bewährung.','BRRR'],
 ['Schnittbericht',0,'Die haben meinen Sieg rückwärts abgespielt!',1,'Immerhin hast du jetzt das ganze Mobiliar repariert.','SIRRR'],
 ['Qualitätskontrolle',3,'In dieser Dose sind exakt drei Erbsen.',0,'Schreib vier auf. Eine hat sich unter dem Deckel versteckt.','PLOPP'],
 ['Schichtwechsel',1,'Das Band transportiert die Stechuhr zum Ausgang.',2,'Sie hat als Erste gemerkt, wie spät es ist.','TICK'],
 ['Pendenzen',2,'Auf dem letzten Traktandum steht nur «Katze».',3,'Ausgezeichnet. Der Rest der Sitzung entfällt.','TACK'],
 ['Die Unterschrift',0,'Ted, der Vertrag braucht noch deinen Pfotenabdruck.',3,'Sieh auf der Rückseite nach. Ich sass die ganze Zeit drauf.','PATSCH']
];

export function illustration(section,index,cls=''){
 const url=section==='finale'?'finale':(section==='boss'?'boss-':section==='chapter'?'kapitel-':'blatt-')+'abcd'[Math.floor(index/4)];
 const x=index%2?99.65:.35,y=(index>>1)%2?99.65:.35;
 return `<div class="plate ${cls}" aria-hidden="true" style="background-image:url('./art/${url}.webp');background-position:${x}% ${y}%"></div>`;
}

export function readPage(d,id,button){
 if(!d.secrets.includes(id)||!strips[id])return '';
 const [title,a,text,b,answer,noise]=strips[id],level=levels[id>>1];
 const panel=(who,line)=>`<div class="vignette"><div><small>${heroes[who].name}</small><p>${line}</p></div></div>`;
 const owned=[...d.secrets].sort((x,y)=>x-y),pos=owned.indexOf(id);
 return `<article class="comicSheet"><div class="row"><span class="kicker">ZH 13 / ${level.name} / Blatt ${id+1}</span>${button('gallery','Zur Galerie')}</div>
 <h1>${title}</h1><div class="strip original">${illustration("strip",id)}${panel(a,text)}<strong>${noise}!</strong>${panel(b,answer)}</div>
 ${owned.length<2?'':`<div class="row">${button('page','‹ Vorheriges Blatt',owned[(pos+owned.length-1)%owned.length])}${button('page','Nächstes Blatt ›',owned[(pos+1)%owned.length])}</div>`}</article>`;
}
