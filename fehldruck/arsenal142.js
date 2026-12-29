import {profil} from './waffenprofil.js'

// Ein Gurt, ein Druckbehälter, eine Vierfachkassette und ein Satz Zielkarten.
export const arsenal142={
 steinwaechter:{art:'belt',...profil('Stativgeschütz Steinwächter',3400,'Gewehre',{standard:80,light:50,long:120,beltDrum:100},
  [.097,.359,5.16,.227,3.86,4.42,42,.023,1.04,118],
  'Als MG aus der Hand feuern. T stellt das Geschütz auf freier Fläche auf oder nimmt es wieder auf.',
  {stock:'factory pad skeleton none',griff:'rubber tape wide contour',visier:'iron dot holo prism thermal',lauf:'KSVH',mund:'standard brake',
   stuetze:'none vertical',modus:'auto',laser:true,reserve:160})},
 gletscher:{art:'tank',...profil('Schaumwerfer Gletscher',2450,'Werkzeuge',{standard:50,light:35,long:75,clear:50,pack:90,clearPair:90},
  [.08,.215,1.14,.08,2.23,2.65,6,.016,.78,18],
  'Feuer halten, um Schaum zu versprühen. R wechselt den Druckbehälter.',
  {stock:'none',lauf:'KSV',griff:'rubber tape wet contour',visier:'iron dot reflex',stuetze:'none vertical',modus:'auto',laser:true,reserve:100})},
 metalstorm:{art:'stick',...profil('Metal Storm',3200,'Gewehre',{standard:24,light:16,long:36,clear:24,extra:48},
  [.17,.238,3.42,.133,1.89,2.26,36,.012,.83,97],
  'B programmiert die vier Rohre für Einzelschüsse, Dreier- oder Sechsersalven. R tauscht die gesamte Kassette.',
  {stock:'factory pad skeleton telescopic stumpf none',lauf:'KS',griff:'rubber tape target contour',visier:'iron dot holo prism',stuetze:'none vertical angled',laser:true,reserve:96})},
 alpenblick:{art:'stick',...profil('Zielgerät Alpenblick',2900,'Präzision',{standard:3,light:2,long:5},
  [1.2,.17,.41,.11,1.59,2.16,0,.001,.55,198],
  'Feuer halten, um ein Ziel zu erfassen. Zum Anfordern loslassen. Der Serienkartensatz reicht für drei Einsätze.',
  {stock:'none',lauf:'KSV',griff:'rubber tape wet contour steep skeleton target',visier:'scope thermal iron',zoom:[4,8],laser:true,reserve:3})}
}
export const neu142=Object.keys(arsenal142)
export const sorten142={
 steinwaechter:['normal','hard','tracer'],gletscher:['normal'],
 metalstorm:['normal','hard','tracer','fire','explosive'],alpenblick:['normal']
}
export const namen142={steinwaechter:'Gurtmunition',gletscher:'Haftschaum',metalstorm:'Vierfachkassette',alpenblick:'Zielkarte'}
