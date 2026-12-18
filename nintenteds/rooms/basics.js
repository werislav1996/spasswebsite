// Der Grundriss ist zugleich das Lager der Erstausstattung. Die drei
// Kletterstufen teilen sich einen Aufstieg und bilden deshalb ein Möbel.
const names=[
  {blanket:'Fensterbank mit Decke',sofa:'Sofa',tree:'Kratzbaum',table:'Couchtisch',box:'Karton',
    cave:'Katzenhöhle',tv:'Fernseher mit Kommode',shelf:'Bücherregal',lamp:'Stehlampe',floor0:'Wohnzimmerteppich'},
  {fridge:'Kühlschrank',dining:'Esstisch',chair:'Stuhl',stool:'Hocker',hutch:'Küchenschrank',floor1:'Napfunterlage'},
  {bed:'Bett',wardrobe:'Kleiderschrank',nightstand:'Nachttisch',laundry:'Wäschekorb',basket:'Katzenbett',
    dresser:'Kommode',floor2:'Schlafzimmerteppich'},
  {towel:'Handtuchbank',bathbasket:'Wäschekorb',rail:'Handtuchhalter',floor3:'Badematte'},
  {tunnel:'Katzentunnel',step:'Kletterlandschaft',hammock:'Hängematte',carton:'Spielkarton',
    board:'Kratzbrett',toyShelf:'Spielzeugregal',floor4:'Spielmatte'},
  {bench:'Gartenbank',shed:'Gartenhaus',apple:'Apfelbaum',flowers:'Blumenkasten',terrace:'Gartentisch',bush:'Strauch'}
]
export const basics=names.flatMap((group,room)=>Object.entries(group).map(([id,name])=>({
  id,name,room,keys:id==='step'?['step','perch','summit']:[id]
})))
const byKey=new Map(basics.flatMap(item=>item.keys.map(key=>[key,item])))
export function basicFor(key){return byKey.get(key)}
