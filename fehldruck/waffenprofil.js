const liste=s=>s.split(' ')
export function profil(name,preis,klasse,magazine,werte,hint,teile={}){
 const [rate,ads,kick,settle,tactical,empty,damage,spread,reach,range,pellets=1]=werte
 const {griff,stock,visier='iron',lauf='S',mund='standard',stuetze='none',modus='single',paar=false,laser=false,zoom=[3,6],reserve,extra=[]}=teile
 return {preis,klasse,magazine,griff:liste(griff),stock:liste(stock),visier:liste(visier),lauf,mund:liste(mund),stuetze:liste(stuetze),
  modus:liste(modus),paar,laser,zoom,reserve,extra,
  gun:{name,cap:magazine.standard,rate,ads,kick,settle,tactical,empty,damage,spread,reach,range,hint,pellets}}
}
