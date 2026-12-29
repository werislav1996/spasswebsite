// 3.2d ergänzt die vorhandenen Kit-II-Gehäuse und Modellnummern.
import {detailsGewehre,ankerGewehre,probenGewehre} from './werkstatt-32d-gewehre.js'
import {detailsPraezision,ankerPraezision,probenPraezision} from './werkstatt-32d-praezision.js'

export const details32d={...detailsGewehre,...detailsPraezision}
export const ids32d=Object.keys(details32d)
export const anker32d={...ankerGewehre,...ankerPraezision}
export const proben32d={...probenGewehre,...probenPraezision}
