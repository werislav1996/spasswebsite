// Begehbare Verbindungen im Bahnhof. Genau dieselben Mittellinien
// dienen zum Zeichnen, für Kartenklicks und für die Durchgangstests.
import {puPunkt as p} from './puost.js'
import {rib} from './plaetze.js'

function ziel(name,target,u,d,azimut,pitch){
 const [x,z]=p(u,d)
 return {name,target,x,z,yaw:azimut*Math.PI/180+Math.asin(.0235),pitch,passage:true}
}
export const bahnziele=[
 {name:'Hausperron',target:'Gleis 1 am Aufnahmegebäude',x:-308.7,z:-241.76,yaw:-1.161,pitch:.008,passage:true},
 ziel('Laubengang','Gedeckter Weg an der Schultheissenstrasse',-56.35,22.17,89,.026),
 ziel('Stadttreppe','Von der Schultheissenstrasse zu Gleis 1',-29.6,22,87,-.431),
 ziel('Rampe','Vom östlichen Rampenknick zum Südeingang',10.45,21.08,272,.065),
 ziel('PU Ost','Durchgang zur Ribimatte',.18,22.22,358,.013),
 ziel('Gleis 2 / 3','Treppe vom Mittelperron in die Unterführung',-17.32,7.61,90,-.203),
 ziel('Abzweig','Vom Nordportal zu den Perrons',.23,1.65,184,-.053),
 ziel('Nordportal','Veloständer und Eingang an der Ribimatte',0,-20.52,180,-.045)
]
function linie(line){
 const pieces=[]
 let distance=0
 for(let i=1;i<line.length;i++){
   const [x,z]=line[i-1],[u,v]=line[i],len=Math.hypot(u-x,v-z)
   pieces.push({x,z,dx:(u-x)/len,dz:(v-z)/len,len,dist:distance})
   distance+=len
 }
 return {line,pieces,distance}
}
export const bahnhofwege=[
 linie([[-343.74,-241.46],[-343.74,-246.23],[-324.2,-245.75],p(-36.48,19.18),
   p(-17.4,19.18),p(-17.4,20.76),p(0,20.76),p(0,7.67),p(0,-22),
   rib(106.38,36.5),rib(106.38,22),rib(95,22),rib(95,8),rib(86,8),rib(86,0),[-187,-332]]),
 linie([[-308.7,-241.76],[-314.97,-241.57],[-316.12,-240.41],[-323.82,-240.51],
   [-324.2,-240.94],[-324.2,-245.75]]),
 linie([p(-57.42,22),p(-28,22),p(-17.4,22),p(-17.4,20.76)]),
 linie([p(-28,22),p(-28,24.56),p(43.68,24.56),p(43.68,20.76),p(0,20.76)]),
 linie([p(-53.5,7.67),p(0,7.67)])
]
