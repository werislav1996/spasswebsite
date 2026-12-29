import {abstimmen54} from './anschlag54.js'
import {klasseVon} from './werkstatt-klassen.js'
import {profile} from './impact-profile.js'

// Gleiche Gruppe für Klang und Körper. Das Nachfedern bewegt nur den
// Schultergürtel. Geschoss, HP, KI-Uhr und Waffentakt bleiben unverändert.
const art=(hub,spitze,dauer,ton,pegel)=>Object.freeze({hub,spitze,dauer,ton,pegel})
const kurven={
 pistolen:art(.015,.068,.26,1.11,.81),
 revolver:art(.041,.083,.34,.931,1.13),
 mp:art(.022,.047,.227,1.174,.73),
 gewehre:art(.031,.092,.365,1.018,.99),
 dmr:art(.034,.071,.292,.984,1.07),
 sniper:art(.048,.064,.371,.897,1.17),
 gross:art(.074,.099,.50,.779,1.27),
 flinten:art(.062,.123,.467,.859,1.19),
 lmg:art(.038,.056,.261,.974,.92),
 mg:art(.051,.069,.316,.902,1.06),
 werfer:art(.069,.163,.54,.793,1.21),
 spezial:art(.019,.133,.41,1.088,.85),
 werkzeuge:art(.021,.083,.308,1.188,.88),
 brand:art(.026,.169,.476,1.029,.92),
 neutral:art(0,.12,.14,1,0)
}
const neutral=new Set(['soft','smoke','flash','emp','marker','gas','signal','reel','buoy','decoy'])
const still=new Set(['gaemse','alpenblick','gletscher','taser'])
function basis(id,load,explosiv){
 if(still.has(id)||neutral.has(load))return kurven.neutral
 if(explosiv||load==='explosive'||id==='hornisse'||id==='werfer'&&load!=='fire')return kurven.werfer
 if(id==='flamer'||id==='flamme'||id==='flare'||load==='fire'||load==='dragon')return kurven.brand
 if(load==='slug'||profile[id]?.grosskaliber)return kurven.gross
 if(profile[id]?.schrot||load==='buck'||load==='bird')return kurven.flinten
 if(id==='murmeltier')return kurven.gewehre
 return kurven[klasseVon.get(id)?.key]||kurven.spezial
}

export function profil53(id,load,explosiv=false){
 return abstimmen54(id,load,basis(id,load,explosiv))
}
