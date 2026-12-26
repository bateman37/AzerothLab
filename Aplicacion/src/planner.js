// A single source of ranking truth: the same rankList() used by Equipment.
// Rank numbers are computed before instance, search and status filters.
const farmInstances=gearPlanData.instances
const farmSources=gearPlanData.acquisition
const oldFarmRuns=['scholo','strat','dm','brd','lbrs','ubrs']
let farmId='',farmGrouping='ranura'
const farmName=id=>farmInstances[id]?.[0]||''
const farmRelated=(id,run)=>id===run||id==='strat'&&run.startsWith('strat-')||id==='dm'&&run.startsWith('dm-')
function farmState(i,id,rank,list){
 const current=gearAt(i)?.id,previous=!!profile?.equipmentInfo?.retained,position=list.indexOf(current)+1
 if(current===id)return {code:previous?'compare':'equipped',label:previous?'Lectura anterior':'Equipada',current,position}
 if(previous)return {code:'compare',label:'Revalidar equipo',current,position}
 if(position&&position<=rank)return {code:'lower',label:'Tu pieza está mejor situada',current,position}
 if(has(keyI(id)))return {code:'owned',label:'La tienes',current,position}
 if(position&&position>rank)return {code:'upgrade',label:'Mejor posición',current,position}
 return {code:'compare',label:current?'Tu pieza no está en el ranking':'Sin pieza confirmada',current,position}
}
function farmRows(){
 const rows=new Map()
 for(let i=0;i<17;i++){
  const list=rankList(i)
  for(const [j,id] of list.entries()){
   for(const source of farmSources[id]||[]){
    const k=source.run+'|'+id+'|'+source.boss+'|'+source.kind
    if(!rows.has(k))rows.set(k,{id,source,ranks:[]})
    rows.get(k).ranks.push({i,rank:j+1,total:list.length,...farmState(i,id,j+1,list)})
   }
  }
 }
 return [...rows.values()].map(x=>({...x,best:Math.min(...x.ranks.map(r=>r.rank)),pending:x.ranks.some(r=>['upgrade','compare'].includes(r.code)&&!has(keyI(x.id)))}))
}
const farmSort=(a,b)=>a.best-b.best||a.ranks[0].i-b.ranks[0].i||itemName(a.id).localeCompare(itemName(b.id),'es')
function farmSummary(rows){
 const unique=[...new Map(rows.map(r=>[r.id,r])).values()],needs=new Map()
 for(const row of rows)for(const r of row.ranks){
  if(!['upgrade','compare'].includes(r.code)||has(keyI(row.id)))continue
  const score=r.rank===1?5:r.rank<=3?3:r.rank<=5?1:0
  if(score>(needs.get(r.i)||0))needs.set(r.i,score)
 }
 return {n:unique.length,first:unique.filter(r=>r.best===1).length,top:unique.filter(r=>r.best<=3).length,pending:unique.filter(r=>r.pending).length,score:[...needs.values()].reduce((a,b)=>a+b,0),slots:needs.size}
}
function farmFilter(row){
 const fields=[itemName(row.id),String(row.id),row.source.boss,row.source.kind,farmName(row.source.run),...row.ranks.map(r=>slotLabel(r.i))]
 if(query&&!norm(fields.join(' ')).includes(norm(query.trim())))return false
 return filter==='Todo'||filter==='Top 3'&&row.best<=3||filter==='Top 5'&&row.best<=5||filter==='Pendientes'&&row.pending||filter==='Mejor posición'&&row.ranks.some(r=>r.code==='upgrade')||filter==='Ya tengo'&&has(keyI(row.id))||filter==='Botín directo'&&row.source.kind==='Botín'
}
function farmHeader(row){
 return '<div class="farmItem"><div class="farmItemInfo">'+item(row.id)+'<small>'+esc((['strat','dm'].includes(row.source.run)?farmName(row.source.run).replace('Todas las alas','Ala por confirmar'):farmName(row.source.run))+(row.source.boss?' · '+row.source.boss:' · Jefe por confirmar'))+'</small><div class="flex farmFlags">'+pill(row.source.kind,row.source.kind==='Botín'?'grey':'amber')+pill(row.source.evidence,'grey')+'</div></div><div class="farmRanks">'+row.ranks.map(r=>'<div class="farmRank"><span class="farmPlace '+(r.rank===1?'farmFirst':r.rank<=3?'farmTop':'')+'">#'+r.rank+'<small> / '+r.total+'</small></span><div><b>'+esc(slotLabel(r.i))+'</b><small>'+esc(gearStage(r.i,row.id)+' · '+r.label+(r.position&&r.code!=='equipped'?' (#'+r.position+' actual)':''))+'</small></div>'+go('compare:'+r.i+':'+row.id,'Comparar','text')+'</div>').join('')+'</div></div>'
}
function farmGroups(rows){
 if(!rows.length)return msg('No hay piezas de este catálogo que coincidan. No significa que la instancia no tenga botín útil. Cambia el filtro o el objetivo de equipo.')
 if(farmGrouping==='jefe'){
  const groups=new Map()
  for(const r of rows.sort(farmSort)){const k=farmName(r.source.run)+' · '+(r.source.boss||'Jefe por confirmar');if(!groups.has(k))groups.set(k,[]);groups.get(k).push(r)}
  return [...groups].map(([name,rs])=>box(esc(name)+' · '+rs.length,rs.map(farmHeader).join(''))).join('')
 }
 if(farmGrouping==='ranking')return box('Orden por mejor puesto',rows.sort(farmSort).map(farmHeader).join(''))
 const groups=new Map()
 // Keep paired slots in the same row so rings/trinkets are never counted twice.
 for(const r of rows){const i=r.ranks[0].i,k=i===11?10:i===13?12:i;if(!groups.has(k))groups.set(k,[]);groups.get(k).push(r)}
 return [...groups].sort(([a],[b])=>a-b).map(([i,rs])=>box(esc(i===10?'Anillos':i===12?'Abalorios':slotLabel(i))+' · '+rs.length,rs.sort(farmSort).map(farmHeader).join(''))).join('')
}
function farmPage(){
 const controls=classSelectors()+'<p class="farmIntro"><b>'+esc(selectionTitle())+'</b> · Selecciona una mazmorra o banda. Los puestos son los de Equipo para tu objetivo actual, no una clasificación por nivel de objeto.</p>'
 if(!supported())return controls+msg('Planificador disponible para las cinco clases de Alianza a nivel 60.')
 const rows=farmRows(),opts=['Todo','Top 3','Top 5','Pendientes','Mejor posición','Ya tengo','Botín directo']
 const total=new Set(Array.from({length:17},(_,i)=>rankList(i)).flat()).size,known=new Set(rows.map(r=>r.id)).size
 const foot='<p class="hint">Cobertura: '+known+' de '+total+' objetos recomendados tienen una instancia asociada. El resto incluye fabricación, reputación, PvP, vendedores y fuentes aún no identificadas. El orden es editorial, no simulado. Las fuentes heredadas y las fichas parciales se deben contrastar tras hotfixes. La prioridad es una ayuda para organizar el farmeo; no calcula probabilidades ni tiempo.</p>'
 const controls2=search('Objeto, jefe, ranura o instancia',opts)+' '+select('farmGrouping',[['ranura','Agrupar por ranura'],['jefe','Agrupar por jefe'],['ranking','Ordenar por ranking']],farmGrouping,'Agrupar botín')
 if(farmId&&farmInstances[farmId]||tab==='Botín'){
  const base=farmId?rows.filter(r=>farmRelated(farmId,r.source.run)):rows
  const s=farmSummary(base),filtered=base.filter(farmFilter)
  return controls+'<div class="bar">'+go('farm:all','← Todas las instancias','glass')+'<h2>'+esc(farmId?farmName(farmId):'Todo el botín recomendado')+'</h2>'+go('equipo','Ver ranking completo','text')+'</div><div class="farmMetrics"><div><b>'+s.n+'</b><small>Objetos distintos</small></div><div><b>'+s.first+'</b><small>En puesto #1</small></div><div><b>'+s.top+'</b><small>En top 3</small></div><div><b>'+s.pending+'</b><small>Por conseguir / comparar</small></div></div><div class="bar farmTools">'+controls2+'</div><p class="hint">'+new Set(filtered.map(r=>r.id)).size+' objetos visibles · puestos calculados antes de filtrar. Una pieza puede aparecer en las dos ranuras de una pareja; el total solo la cuenta una vez.</p>'+farmGroups(filtered)+foot
 }
 const cards=Object.entries(farmInstances).filter(([id])=>!['strat','dm'].includes(id)||rows.some(r=>r.source.run===id)).map(([id,[name,type,area]])=>({id,name,type,area,...farmSummary(rows.filter(r=>farmRelated(id,r.source.run)))})).sort((a,b)=>b.score-a.score||b.top-a.top||b.n-a.n||a.name.localeCompare(b.name,'es'))
 const card=c=>'<button class="farmCard" data-do="farm:'+c.id+'"><div class="between"><strong>'+esc(c.name)+'</strong>'+icon('right',18)+'</div><small>'+esc(c.area)+'</small><div class="farmCardStats"><span><b>'+c.n+'</b> piezas</span><span><b>'+c.top+'</b> top 3</span><span><b>'+c.first+'</b> #1</span></div><div class="between"><small>'+c.pending+' por conseguir / comparar</small><span class="farmScore">'+c.score+' pts</span></div></button>'
 return controls+'<div class="bar"><h2>¿Dónde merece la pena ir?</h2>'+go('tab:Botín','Ver todo el botín','glass')+'</div><p class="hint">Prioridad por ranuras pendientes: 5 puntos por puesto #1, 3 por #2–3 y 1 por #4–5; solo se suma la mejor opción por ranura. Si tu pieza actual está mejor situada no puntúa. Los objetos que ya tienes no suman. No incluye tasas de caída.</p>'+['Mazmorra','Banda'].map(type=>'<h2 class="farmSection">'+(type==='Mazmorra'?'Mazmorras':'Bandas')+'</h2><div class="farmGrid">'+cards.filter(c=>c.type===type).map(card).join('')+'</div>').join('')+foot
}
