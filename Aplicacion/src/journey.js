let region=616,focusPoint='',zoom=1,selected=[],mapList=[],world=false
const extraPoints=[[616,417,366,'o','Brie',93615],[616,384,472,'o','Solsticio',93615],[616,270,620,'o','Susurropelaje',93615],[618,528,404,'o','Intendente de los Observadores',0],[33,284,758,'o','Pix Xizzix · Reales',0]]
function getPoints(z){
 const out=[]
 for(const [id,n,,lv,a,b] of atlas.quests){
 if(a[1]===z)out.push([z,a[2],a[3],'q',qName(id),id,a[0]])
 if(b[1]===z)out.push([z,b[2],b[3],'t',qName(id),id,b[0]])
 }
 for(const p of atlas.points.concat(extraPoints))if(p[0]===z)out.push(p)
 return [...new Map(out.map(p=>[p.join('|'),p])).values()]
}
const ptName=p=>p[4]+(p[3]==='v'?' · '+itemName(p[5]):'')
const ptKey=p=>p[3]+p[5]+'_'+p[1]+'_'+p[2]+'_'+p[4]
const groupLabel={q:'Inicio',t:'Entrega',d:'Mazmorra',v:'Patrón',o:'Objetivo'}
function pointCard(i){
 let p=mapList[i];if(!p)return
 let [z,x,y,k,n,id,who]=p
 show(n,'<p>'+groupLabel[k]+' · '+esc(who||zoneName(z))+' · '+x/10+', '+y/10+'</p>'+(k==='v'?item(id):id?go('quest:'+id,esc(qName(id)),'text'):'')+go('stop:'+i,selected.some(t=>ptKey(t)===ptKey(p))?'Quitar de la ruta':'Añadir a mi recorrido','primary'))
}
function nearest(list){
 let rest=list.slice(),route=rest.splice(0,1)
 while(rest.length){
 let [,x,y]=route.at(-1),d=p=>Math.hypot((p[1]-x)*1.5,p[2]-y)
 rest.sort((a,b)=>d(a)-d(b));route.push(rest.shift())
 }
 return route
}
function restoreTrail(z){
 const ids=plan.notes['w'+(100000+z)]
 if(!ids)return []
 const points=getPoints(z)
 return ids.split(',').map(serial=>points.find(p=>[p[3],p[5],p[1],p[2]].join('.')===serial)).filter(Boolean)
}
function mapPage(){
 const zones=Object.keys(atlas.maps).sort((a,b)=>zoneName(a).localeCompare(zoneName(b),'es'))
 let options=zones.map(id=>[id,zoneName(id)])
 const places=getPoints(region)
 const pin=p=>focusPoint&&(p[5]&&String(p[5])===focusPoint||p[3]+p[5]===focusPoint)
 const allowed=p=>filter==='Todo'||filter===groupLabel[p[3]]||filter==='Sin entregar'&&p[3]==='q'&&!qDone(p[5])||filter==='Ruta'&&selected.some(s=>ptKey(s)===ptKey(p))
 mapList=places.filter(p=>allowed(p)&&matches(ptName(p),p[5],p[6])).sort((a,b)=>Number(!!pin(b))-Number(!!pin(a))||Number(qDone(a[5]))-Number(qDone(b[5])))
 const polygon=atlas.outlines[region]||[]
 const trail=selected.length>1?'<polyline points="'+selected.map(p=>p[1]+','+p[2]).join(' ')+'" fill="none" stroke="#ffe075" stroke-width="5" stroke-dasharray="10 5"/>':''
 const marks=new Map()
 for(const p of [...selected,...mapList]){const k=p[1]+','+p[2];if(!marks.has(k))marks.set(k,[]);if(!marks.get(k).some(t=>ptKey(t)===ptKey(p)))marks.get(k).push(p)}
 const dots=[...marks.values()].map(points=>{
 let p=points[0],ix=selected.findIndex(t=>ptKey(t)===ptKey(p)),i=mapList.findIndex(t=>ptKey(t)===ptKey(p)),k=p[3]
 let done=points.every(t=>['q','t'].includes(t[3])&&qDone(t[5])),lit=points.some(pin)
 return '<button class="pin '+(lit?'lit ':done?'cleared ':'')+(ix!==-1?'chosen':'')+'" title="'+esc(ptName(p))+'" data-do="'+(i<0?'unstop:'+ix:'pin:'+i)+'" style="left:'+p[1]/10+'%;top:'+p[2]/10+'%">'+(ix>=0?ix+1:points.length>1?points.length:({q:'!',t:'?',v:'V',d:'◆',o:'★'})[k])+'</button>'
 }).join('')
 let map='<div class="mapstage"><div class="chart" style="width:'+zoom*100+'%"><svg viewBox="0 0 1000 1000" preserveAspectRatio="none"><polygon points="'+polygon.join(' ')+'" fill="#214641" stroke="#8eb8a7" stroke-width="3"/></svg>'+
 (region<16000&&region!==616?'<img alt="" src="https://wow.zamimg.com/images/wow/classic/maps/enus/original/'+region+'.jpg">':'')+
 '<div class="gridlines"></div><svg viewBox="0 0 1000 1000" preserveAspectRatio="none">'+trail+'</svg>'+dots+'</div></div>'
 const list=filter==='Ruta'?selected:mapList
 const stops=filter==='Ruta'
 return '<div class="bar">'+select('region',options,String(region),'Zona')+search('Misión, PNJ u objeto',['Todo','Sin entregar','Inicio','Entrega','Mazmorra','Patrón','Objetivo','Ruta'])+'</div>'+
 '<div class="split maparea"><div class="panel"><div class="head"><h2>'+esc(zoneName(region))+'</h2>'+switcher('zoom',[[1,'1×'],[1.5,'1,5×'],[2,'2×'],[3,'3×']],zoom)+'</div>'+map+'<div class="pad">! Inicio · ? Entrega · ◆ Mazmorra · V Patrón · ★ Objetivo. Los números agrupan puntos y las marcas doradas ordenan tus paradas. '+(region>=16000||region===616?'Mapa esquemático.':'Fondo clásico de referencia, si está disponible.')+' Coordenadas de Forever.</div></div><div>'+box(stops?'Mi recorrido':'Puntos · '+list.length,paged(list,(p,i)=>{
 let ix=mapList.indexOf(p),j=selected.findIndex(t=>ptKey(t)===ptKey(p))
 return '<div class="row"><div class="body">'+go(ix<0?'noop':'poi:'+ix,esc(ptName(p)),'plain')+'<p>'+groupLabel[p[3]]+' · '+p[1]/10+', '+p[2]/10+(p[6]?' · '+esc(p[6]):'')+'</p></div>'+go(j>=0?'unstop:'+j:'stop:'+ix,j>=0?'Quitar '+(j+1):'Añadir','text')+'</div>'
 },5,stops?'Añade puntos desde el mapa.':'Sin puntos para este filtro.'),go('trail','Ruta · '+selected.length,'text'))+'<div class="flex">'+go('optimize',selected.length>1?'Ordenar por cercanía':'Sugerir recorrido','glass')+go('clean','Limpiar','text')+go('savemap','Guardar ruta','text')+(plan.notes['w'+(100000+region)]?go('restoremap','Recuperar','text'):'')+'</div><p class="hint">Por proximidad desde la primera parada, sin calcular caminos ni obstáculos. Guarda un recorrido de hasta 30 paradas por zona.</p></div></div>'
}
function mapAction(a,k,l){
 const p=mapList[+k]
 if(a==='map'){region=+k;focusPoint=l||'';zoom=1;selected=restoreTrail(region);navigateTo('mapa');return}
 if(a==='pin'&&p){
 const group=mapList.filter(t=>t[1]===p[1]&&t[2]===p[2])
 if(group.length>1)show('Puntos en '+p[1]/10+', '+p[2]/10,group.map(t=>go('poi:'+mapList.indexOf(t),groupLabel[t[3]]+' · '+esc(ptName(t)),'plain')).join(''));else pointCard(+k)
 return}
 if(a==='poi'){pointCard(+k);return}
 if(a==='zoom')zoom=+k
 if(a==='stop'&&p){
 let i=selected.findIndex(t=>ptKey(t)===ptKey(p))
 if(i<0&&selected.length>=30){if(modal.open)hideDialog();return notice('Has alcanzado 30 paradas.')}if(i<0)selected.push(p);else selected.splice(i,1)
 if(modal.open)hideDialog()
 }
 if(a==='unstop')selected.splice(+k,1)
 if(a==='optimize'){
 let qs=mapList.filter(t=>!['q','t'].includes(t[3])||[1,4].includes(questState(questIndex.get(t[5])))&&(t[3]==='q'||filter==='Entrega'))
 selected=selected.length>1?nearest(selected):nearest([...new Map([...selected,...qs].map(t=>[t[1]+','+t[2],t])).values()]).slice(0,6)
 filter='Ruta';page=0;query=''
 }
 if(a==='clean'){filter='Todo';selected=[];focusPoint='';query='';page=0}
 if(a==='trail'){filter=filter==='Ruta'?'Todo':'Ruta';query='';page=0}
 render()
}
const runs=[
 ['Scholomance',2057,28,75,6,'Recorre las salas inferiores y termina con Gandling.'],
 ['Stratholme',2017,139,90,7,'Decide con el grupo si haréis las dos alas o solo el Barón.'],
 ['La Masacre',2557,357,70,8,'Visita la biblioteca y el ala este para el agua. El cofre de tributo está en el norte.'],
 ['BRD',1584,46,100,9,'Coordina prisión, arena y princesa. No todas las rutas pasan por los tres.'],
 ['LBRS',1583,46,80,10,'Busca las órdenes de Vermiothalak antes de preparar UBRS.'],
 ['UBRS',1583,46,85,11,'Confirma que alguien abre la puerta y lleva la misión de Drakkisath.']
]
let runId=-1,runFocus='Equipo'
const isPre=id=>easyIds.includes(id)
const itemType=id=>isPre(id)?'Prebanda':magIds.includes(id)?'Magister':'Alternativa'
function dungeonGroups(){
 const goals=new Set(preIds())
 return runs.map(([zone,z,map,minutes,step,why],i)=>{
 const loot=data.loot.filter(r=>r[2].includes(zone)||r[2]==='Varias mazmorras'&&i<2)
 const priority=r=>goals.has(r[0])&&!has(keyI(r[0]))
 if(runFocus==='Equipo')loot.sort((a,b)=>Number(priority(b))-Number(priority(a)))
 const left=loot.filter(r=>!has(keyI(r[0]))),preN=left.filter(r=>goals.has(r[0])&&!r[3].includes('BoE')).length,magN=left.filter(r=>magIds.includes(r[0])).length
 const quests=atlas.quests.filter(q=>q[2]===z&&(z!==1583||(i===5?[4734,4735,4764,4765,4766,5047,5102,5160,6502,8995].includes(q[0]):![4734,4735,4764,4765,4766,5047,5102,5160,6502,8995].includes(q[0]))))
 const actionable=quests.filter(q=>[1,4].includes(questState(q))),dawn=i<2&&!repReady(0)
 const key=allQ.filter(q=>q[2].startsWith(zone)&&!qDone(q[0])),objective=key.find(q=>q[0]===chains[0][2].find(x=>!qDone(x[0]))?.[0])
 const score=preN*(runFocus==='Equipo'?12:4)+magN*(runFocus==='Magister'?14:3)+left.length+Math.min(5,actionable.length)*(runFocus==='Misiones'?6:1)+(dawn?(runFocus==='Reputación'?45:3):0)+(objective?15:0)+left.filter(r=>has('f'+r[0])).length*10
 return {zone,z,map,minutes,step,why,i,loot,left,preN,magN,quests,actionable,dawn,key,score}
 }).sort((a,b)=>b.score-a.score)
}
function runPage(){
 if(!isMage())return box('Mazmorras de nivel 60',runs.map(([n,z,m,time])=>'<div class="row"><div class="body"><b>'+esc(n)+'</b><p>≈ '+time+' min · Consulta las misiones de la zona y las fuentes de equipo de '+esc(specName())+'.</p></div>'+go('zone:'+z,'Misiones','text')+'</div>').join('')+'<div class="pad">'+ext(bisGuide(),'Botín por ranura y lugar de obtención')+'</div>')
 if(tab==='Botín')return box('Botín de interés',paged(data.loot.filter(r=>matches(...r,itemName(r[0]))&&(filter==='Todo'||filter===itemType(r[0])||filter==='Sin marcar'&&!has(keyI(r[0])))),lootRow,7),search('Objeto, jefe o lugar',['Todo','Prebanda','Magister','Alternativa','Sin marcar']))
 if(runId>=0){
 const r=dungeonGroups().find(x=>x.i===runId)
 return '<div class="bar">'+go('run:-1','Todas las mazmorras','glass')+'</div>'+box(r.zone+' · ≈ '+r.minutes+' min','<div class="pad">'+esc(r.why)+'<p>'+rich(data.route[r.step][2])+'</p><div class="flex">'+r.key.map(q=>qRef(q[0])).join('')+'</div></div>'+r.loot.map(lootRow).join(''),go('zone:'+r.z,'Misiones de zona · '+r.quests.length,'text'))
 }
 return '<div class="bar"><h2>Qué hacer primero · '+preLabel()+'</h2>'+switcher('focus',['Equipo','Magister','Misiones','Reputación'].map(x=>[x,x]),runFocus)+'</div><div class="tileGrid runs">'+dungeonGroups().map((r,i)=>go('run:'+r.i,'<span class="between"><b>'+r.zone+'</b><small>≈ '+r.minutes+' min</small></span><span class="flex">'+pill(r.preN+' prebanda','amber')+pill(r.magN+' Magister')+(r.dawn?pill('Alba Argenta','good'):'')+'</span><span>'+r.actionable.length+' misiones por revisar · '+r.left.length+' objetos sin marcar</span><small>'+esc(r.why)+'</small>','tile'+(!i?' first':''))).join('')+'</div><p class="hint">Se priorizan tu enfoque, tus favoritos, la cadena de Onyxia y los objetivos sin marcar. El tiempo es aproximado y depende del grupo. Las misiones de Cumbre se reparten por ala de forma orientativa.</p>'
}
function lootRow([id,n,z,b,d]){return '<div class="row"><div class="body">'+item(id)+'<p>'+esc(z)+' · '+esc(b)+'</p><p>'+rich(d)+'</p></div>'+pill(itemType(id),isPre(id)?'amber':'')+'</div>'}
