// Begehbare Verbindungen im Bahnhof. Genau dieselben Mittellinien
// dienen zum Zeichnen, für Kartenklicks und für die Durchgangstests.
import {puPunkt as p} from './puost.js'
import {westPunkt as w} from './puwest.js'
import {rib} from './plaetze.js'

function ziel(name,target,u,d,azimut,pitch){
 const [x,z]=p(u,d)
 return {name,target,x,z,yaw:azimut*Math.PI/180+Math.asin(.0235),pitch,passage:true}
}
function west(name,target,u,d,azimut,pitch,unten=false){
 const [x,z]=w(u,d)
 return {name,target,x,z,yaw:azimut*Math.PI/180+Math.asin(.024),pitch,unten,passage:true}
}
export const bahnziele=[
 {name:'Hausperron',target:'Gleis 1 am Aufnahmegebäude',x:-308.7,z:-241.76,yaw:-1.161,pitch:.008,passage:true},
 ziel('Laubengang','Gedeckter Weg an der Schultheissenstrasse',-56.35,22.17,89,.026),
 ziel('Stadttreppe','Von der Schultheissenstrasse zu Gleis 1',-29.6,22,87,-.431),
 ziel('Rampe','Vom östlichen Rampenknick zum Südeingang',10.45,21.08,272,.065),
 ziel('PU Ost','Durchgang zur Ribimatte',.18,22.22,358,.013),
 ziel('Gleis 2 / 3','Treppe vom Mittelperron in die Unterführung',-17.32,7.61,90,-.203),
 ziel('Abzweig','Vom Nordportal zu den Perrons',.23,1.65,184,-.053),
 ziel('Nordportal','Veloständer und Eingang an der Ribimatte',0,-20.52,180,-.045),
 {name:'Busplatz',target:'Regionalbus am Hausperron',x:-305.6,z:-242.4,yaw:1.89,pitch:.025,passage:true},
 west('Westtreppe','Vom Hausperron in die PU West',-17.39,16.23,90,-.207),
 west('PU West','Unter den Gleisen zum Mittelperron',-.357,15.94,3,-.07,true),
 west('Lift','Lift zwischen Bahnhofplatz und Westunterführung',.425,16.17,87,.072),
 west('Rampe West','Rampe zum Mittelperron',-42.27,.018,90,-.054),
 {name:'Mittelperron',target:'Wartebereich zwischen Gleis 2 und 3',x:-288.214,z:-256.202,yaw:4.82366,pitch:.057,passage:true},
 {name:'Spieltörli',target:'Eingang zum Spielplatz Ribimatte',x:-186.15,z:-324.39,yaw:-.531,pitch:-.171,passage:true},
 {name:'Tischminigolf',label:'Minigolf',target:'Tischminigolf und Fitnessparcours',x:-145.72,z:-325.5,yaw:-.197,pitch:-.087,passage:true}
]
function linie(line,tief=false){
 const pieces=[]
 let distance=0
 for(let i=1;i<line.length;i++){
   const [x,z]=line[i-1],[u,v]=line[i],len=Math.hypot(u-x,v-z)
   pieces.push({x,z,dx:(u-x)/len,dz:(v-z)/len,len,dist:distance})
   distance+=len
 }
 return {line,pieces,distance,tief}
}
export const bahnhofwege=[
 linie([[-343.74,-241.46],[-343.74,-246.23],[-324.2,-245.75],p(-36.48,19.18),
   p(-17.4,19.18),p(-17.4,20.76),p(0,20.76),p(0,7.67),p(0,-22),
   rib(106.38,36.5),rib(106.38,22),rib(95,22),rib(95,8),rib(86,8),rib(86,0),[-187,-332]]),
 linie([[-305.6,-242.4],[-308.7,-241.76],[-314.97,-241.57],[-316.12,-240.41],[-323.82,-240.51],
   [-324.2,-240.94],[-324.2,-245.75]]),
 linie([p(-57.42,22),p(-28,22),p(-17.4,22),p(-17.4,20.76)]),
 linie([p(-28,22),p(-28,24.56),p(43.68,24.56),p(43.68,20.76),p(0,20.76)]),
 linie([p(-53.5,7.67),p(0,7.67)]),
 linie([[-343.74,-241.46],w(-17.39,16.23),w(.12,16.23),w(.12,0),w(14.32,0),w(14.32,2.22)],true),
 linie([w(-42.02,2.22),w(-42.02,0),w(.12,0)],true),
 linie([w(.12,16.23),w(1.723,16.23)],true),
 linie([w(-42.02,2.22),w(14.32,2.22),w(124,2.22),p(-18.91,7.67)]),
 linie([[-187,-332],[-183.68,-329.471],[-178.4,-327.245],[-174.61,-325.88],[-169.6,-324.56],
   [-163.9,-322.302],[-158.422,-321.526],[-157.43,-324.4],[-156.11,-330.96],[-155.467,-334.32],
   [-152.588,-334.772],[-150.679,-332.696],[-146.727,-332.672],[-146.125,-329.18],[-145.72,-325.5]])
]
