let sessionTime=90,goal='Prebanda'
function restoreSession(){
 sessionTime=90;goal='Prebanda'
 if(sessionTimes.includes(+plan.notes.w20))sessionTime=+plan.notes.w20
 if(sessionGoals.includes(plan.notes.w21))goal=plan.notes.w21
 if(plan.notes.w22&&Object.hasOwn(atlas.maps,plan.notes.w22))region=Number(plan.notes.w22)
 if(plan.notes['w'+(100000+region)])selected=restoreTrail(region)
}
const gearKeys=()=>preIds().map(keyI)
function raidChecklist(){
 const a=[
 ['r960001','Equipo, talentos y función','Revisa la build seleccionada, el estado del equipo y las habilidades aprendidas.','Acuerda si harás daño, sanación o tanque antes de entrar.'],
 ['r960002','Consumibles de tu función','Prepara comida, pociones y mejoras temporales que encajen con tu guía actual.','Compara precios y requisitos antes de gastar.'],
 ['r960003','Reparaciones y espacio','Repara, libera bolsas y revisa tus suministros.','Evita entrar con el equipo deteriorado o sin espacio para botín.'],
 ['r960004','Interrupciones y defensivos','Acordad controles, interrupciones y el uso de defensivos.','Revisa las mecánicas y las asignaciones del grupo.']
 ]
 if(isMage())a.push(['r13','Recursos del mago','Comprueba agua, gemas de maná y reactivos de tus hechizos.','Revisa los suministros con tu build actual.'])
 if(activeClass()==='rogue')a.push(['r960201','Venenos y herramientas','Prepara venenos y los consumibles de tu build.','Comprueba las aplicaciones de ambas armas.'])
 if(activeClass()==='shaman')a.push(['r960301','Tótems e imbuidos','Prepara los tótems y los imbuidos acordados con tu grupo.','Comprueba los rangos de tus hechizos.'])
 if(activeClass()==='druid')a.push(['r960401','Apoyo del druida','Revisa resurrección en combate, reactivos y tu función.','Acordad quién recibe Estimular.'])
 if(activeClass()==='warrior')a.push(['r960501','Armas y escudo','Prepara las armas de la función asignada y un escudo si vas a tanquear.','Revisa defensivos y control de amenaza.'])
 return a
}
const raidTasks=()=>raidChecklist().map(t=>t[0])
function raidPage(){
 if(!classInfo())return classSelectors()+connectEmpty('Sincroniza o selecciona una clase para preparar tu ruta de banda.')
 const tasks=raidChecklist(),n=doneN(raidTasks()),worn=[0,2,3,4,5,6,8,9,14].filter(i=>gearAt(i)),missing=worn.filter(i=>!gearAt(i).ench?.length)
 return classSelectors()+'<div class="split"><div>'+box('Preparación · '+n+' / '+tasks.length,'<div class="pad">'+progress(n,tasks.length)+'<p>Lista manual para '+esc(selectionTitle())+'. Revisa las marcas antes de cada salida.</p></div>'+tasks.map(task).join(''))+'</div><div>'+box('Accesos y grupo','<div class="row"><div class="body"><b>Onyxia · Alianza</b><p>'+chains[0][2].filter(q=>qDone(q[0])).length+' / '+chains[0][2].length+' entregas confirmadas.</p>'+go('misiones:Onyxia','Revisar la cadena','glass')+'</div></div><div class="row"><div class="body"><b>Hyjal y Cavernas del Túmulo</b><p>Consulta la preparación de la banda y las recompensas que sirven a tu especialización.</p>'+go('mazmorras','Ver botín por instancia','text')+'</div></div>')+box('Revisión de equipo','<div class="pad"><p>'+ (worn.length?'Sin encantamiento detectado en '+(missing.map(i=>slots[i]).join(', ')||'ninguna de las ranuras analizadas')+'. Confírmalo en el juego.':'Sincroniza el personaje para revisar los encantamientos.')+'</p><div class="flex">'+go('equipo','Comparar piezas','glass')+go('guias','Build y consumibles','glass')+'</div></div>')+'</div></div>'
}
const sessionGoals=['Prebanda','Onyxia','Reputación','Oro','Banda']
const sessionTimes=[30,60,90,120,180,240]

// The plan reserves time for the chosen focus before considering personal tasks.
// Durations are planning blocks, not predictions of drop rates or completion.
function todayRuns(){
 const rows=farmRows().filter(r=>r.pending&&r.ranks.some(x=>gearStage(x.i,r.id)==='Prebanda'))
 return Object.entries(farmInstances).filter(([,v])=>v[1]==='Mazmorra').map(([id])=>{
  const pool=rows.filter(r=>r.source.run===id).sort(farmSort)
  return {id,pool,...farmSummary(pool)}
 }).filter(r=>r.pending).sort((a,b)=>b.score-a.score||b.top-a.top||b.pending-a.pending)
}
function todayReputations(){
 const ids=isMage()?[0,1,2,3,4,5,6].filter(i=>[0,6].includes(i)?hasJob(333):[3,5].includes(i)?hasJob(197):true):[0,1,2,4,3]
 return ids.filter(i=>!repReady(i)).map(i=>repGoals[i])
}
function todayPlan(entries=routeEntries()){
 const items=[]
 let left=sessionTime
 function add(action,title,description,minutes,key='',symbol='route'){
  if(items.length>=4||minutes>left||(key&&has(key)))return false
  items.push({action,title,description,minutes,key,symbol});left-=minutes
  return true
 }
 const next=chains[0][2].filter(q=>!qDone(q[0]))
 if(!classInfo()){
  add('connect',profile?'Revisar el personaje':'Sincronizar personaje',profile?'Este perfil queda fuera de las cinco clases disponibles. Puedes cambiar de personaje.':'Sincroniza con Blizzard o elige una clase en la configuración para empezar en modo manual.',5,'','user')
 }else if(!supported()&&['Prebanda','Banda'].includes(goal)){
  add(activeSpec()?'personaje':'selectSpec',activeSpec()?'Revisar nivel y facción':'Elige especialización',activeSpec()?'El equipo está preparado para Alianza de nivel 60.':'Selecciona tu especialización para ver las piezas y las mazmorras de tu perfil.',5,'','user')
 }else if(goal==='Prebanda'){
  const runs=todayRuns(),first=runs[0]
  if(first){
   const used=new Set()
   for(const run of runs){
    if(left<60||items.length===4)break
    // Do not schedule both a multi-wing entry and one of its wings.
    if([...used].some(id=>farmRelated(id,run.id)||farmRelated(run.id,id)))continue
    used.add(run.id)
    const best=run.pool[0]
    add('farm:'+run.id,farmName(run.id),run.pending+(run.pending===1?' pieza pendiente':' piezas pendientes')+' · '+itemName(best.id)+(best.source.boss?' · '+best.source.boss:''),60,'','target')
   }
   if(left>=15){
    const row=first.pool[0],slot=row.ranks.filter(r=>['upgrade','compare'].includes(r.code)).sort((a,b)=>a.rank-b.rank)[0]
    add('compare:'+slot.i+':'+row.id,'Comparar '+itemName(row.id),slotLabel(slot.i)+' · Puesto '+slot.rank+' · '+farmName(first.id),15,'','gear')
   }
  }else add('equipo','Revisar alternativas de equipo','Sin botín de mazmorra pendiente en la selección. Comprueba las alternativas de fabricación, misiones y reputación.',15,'','gear')
  add('reals','Revisar tus reales y recompensas','Contrasta el coste de las piezas de Minahonda antes de gastar tus reales.',15,'r12','crystal')
 }else if(goal==='Onyxia'){
  if(next.length){
   for(const [index,[id,title,zone,tip]] of next.slice(0,4).entries()){
    if(!add('quest:'+id,title,(index?'Después · ':'')+zone+' · '+tip,25,index?'':'q'+id,'quest'))break
   }
  }else add('ruta:Banda','Acceso a Onyxia completado','Comprueba el Amuleto Pirodraco y prepara los consumibles del grupo.',15,'','gear')
 }else if(goal==='Reputación'){
  const targets=todayReputations()
  if(!targets.length)add('reputaciones','Revisar otras facciones','Ya tienes marcadas las metas de reputación de este perfil.',15,'','flag')
  for(const [id,n,g,h] of targets.slice(0,3)){
   const r=faction(id,n),minutes=Math.min(60,left)
   if(minutes<15)break
   add('reputaciones',n+' · '+ranks[g],(r?.rank?'Rango actual · '+(ranks[rankIndex(r)]||r.rank)+'. ':'')+(isMage()?h:({529:'Scholomance y Stratholme',2819:'Cavernas del Túmulo',2765:'Banda de Hyjal',730:'Valle de Alterac',576:'Frondavil y Cuna del Invierno'})[id]),minutes,'','flag')
  }
 }else if(goal==='Oro'){
  const jobs=activeJobs()
  for(const c of visibleCooldowns()){
   if(cooldownState(c).status==='ready'&&levelJob(c.job)>=c.min)
    add('profession:'+c.job,'Revisar '+c.title,'El plazo estimado ha terminado. Confirma la disponibilidad en el juego.',10,'','clock')
  }
  if(hasJob(333))add('economia:Desencantar','Valorar materiales de encantamiento','Compara el valor de los materiales con el precio de venta de la pieza.',15,'','crystal')
  if(jobs.some(j=>atlas.recipes.some(r=>r[1]===j.id)))add('economia:Recetas','Calcular el coste de fabricación','Elige una receta conocida y contrasta el coste de sus materiales.',20,'','book')
  add('economia:Subasta','Comparar precios en subasta','Revisa los precios y la fecha de la última lectura antes de comprar o vender.',Math.max(15,Math.min(left,30)),'','bag')
  if(jobs.length)add('economia:Profesiones','Preparar materiales',jobs.map(j=>j.name).join(' · ')+'. Revisa las guías y anota qué necesitas conseguir.',20,'','route')
  else add('economia:Profesiones','Indicar tus profesiones','Añádelas al perfil para ajustar las sugerencias de fabricación.',10,'','user')
 }else if(goal==='Banda'){
  const checklist=raidChecklist().filter(([key])=>!has(key))
  if(checklist.length){
   const [key,title,description]=checklist[0]
   add('ruta:Banda',title,description,15,key,'gear')
  }
  if(buildMode!=='bis')add('selectMode','Consultar el equipo de banda','Elige PvE · Banda en la configuración para ver el botín de '+specName()+'.',15,'','gear')
  else add('mazmorras','Elegir el botín de banda','Revisa las piezas de Onyxia, Hyjal y Cavernas del Túmulo para '+specName()+'.',15,'','target')
  if(next.length)add('quest:'+next[0][0],'Acceso a Onyxia · '+next[0][1],next[0][2]+' · '+next[0][3],25,'q'+next[0][0],'quest')
  for(const [key,title,description] of checklist.slice(1))add('ruta:Banda',title,description,10,key,'gear')
 }
 for(const e of entries.filter(e=>e.group==='Personales'))add('ruta',e.title,plan.notes[e.key]||e.description,10,e.key,'star')
 if(supported()&&['Prebanda','Banda'].includes(goal)){
  const extra=entries.filter(e=>e.group==='Clase'||e.key==='r900001'||e.key==='r900003')
  for(const e of extra){
   if(items.length>=3)break
   add(e.action||'ruta',e.title,e.description,15,e.key,e.action==='guias'?'book':'route')
  }
 }
 return {items,left,used:sessionTime-left}
}
function todayMark(key,title){
 return mark(key).replace('Marcar '+key,()=> 'Marcar como hecho · '+esc(title))
}
function todayTask({action,title,description,minutes,key,symbol}){
 return '<li class="todayTask"><button class="taskOpen" data-do="'+esc(action)+'">'+
 '<span class="taskGlyph">'+icon(symbol,20)+'</span><span class="taskBody"><b>'+esc(title)+'</b><span>'+esc(description)+'</span></span>'+
 '<span class="taskTime">'+minutes+' min</span>'+icon('right',16)+'</button>'+
 (key?todayMark(key,title):'')+'</li>'
}
function todayProgress(entries){
 const cards=[
  ...(supported()?[['easyRoute','Equipo','gear',gearKeys()]]:[]),
  ['misiones:Onyxia','Onyxia','quest',chains[0][2].map(q=>'q'+q[0])],
  ['ruta','Mi ruta','route',entries.map(e=>e.key)]
 ]
 return '<div class="todayStats">'+cards.map(([action,title,symbol,keys])=>{
  const count=doneN(keys)
  return go(action,'<span>'+icon(symbol,17)+esc(title)+'</span><b>'+count+' <small>/ '+keys.length+'</small></b>'+progress(count,keys.length),'todayStat')
 }).join('')+'</div>'
}
function todayProfile(){
 const p=profile,avatar=icon('user',23)+(p?.img?'<img src="'+esc(p.img)+'" alt="">':'')
 const subtitle=[p?.level?'Nivel '+p.level:'',p?.race,p?.className?className():p?'Clase sin confirmar':'Modo manual'].filter(Boolean).join(' · ')
 return '<section class="todayBox todayProfile" aria-label="Configuración del personaje"><div class="todayWho">'+
 '<span class="todayAvatar">'+avatar+'</span><div><h2>'+esc(names())+'</h2><p>'+esc(subtitle)+'</p></div>'+
 '<button data-do="personaje" aria-label="Abrir mi personaje">'+icon('right',19)+'</button></div>'+
 classSelectors()+'<div class="todayProfileLinks">'+go('equipo',icon('gear',15)+'Ver equipo','text')+go('guias',icon('book',15)+'Guías','text')+go('personaje','Mi personaje','text')+'</div></section>'
}
function todayCooldown(c){
 const state=cooldownState(c),lv=levelJob(c.job),locked=lv!==null&&lv<c.min
 const label=locked?'Requiere '+c.min:state.status==='unknown'?'Sin uso registrado':state.status==='ready'?'Revisar en el juego':'Faltan '+durationText(state.remaining)
 const more='<details><summary>Detalles del uso</summary><p>'+esc(c.text)+' · '+c.hours+' h</p>'+
 (state.used?'<p>Último uso · '+esc(clock(state.used))+'</p>'+go('cooldownClear:'+c.id,'Borrar registro','text'):'<p>Registra el último uso manualmente. Blizzard no facilita este dato.</p>')+
 ' '+ext(c.url,'Fuente')+'</details>'
 return '<article class="todayCd"><div class="todayCdTitle"><b>'+esc(c.title)+'</b>'+pill(label,locked?'grey':state.status==='ready'?'good':'amber')+'</div>'+
 '<p>'+esc(jobName(c.job)+' '+c.min)+(state.due?' · '+(state.status==='waiting'?'Previsto para el ':'Plazo cumplido el ')+esc(clock(state.due)):' · '+c.hours+' h')+'</p>'+
 '<div class="todayCdActions">'+(!locked?go('cooldownUse:'+c.id,'Lo he usado ahora','glass'):'')+go('cooldownEdit:'+c.id,'Fecha y hora','text')+'</div>'+more+'</article>'
}
function todayAlerts(entries){
 const alerts=entries.filter(e=>e.critical&&!has(e.key)),timers=visibleCooldowns()
 const priorities=alerts.map(e=>{
  const lv=levelJob(e.job)
  return '<article class="todayAlert">'+todayMark(e.key,e.title)+
  '<details><summary>'+esc(e.title)+'<small>'+esc(jobName(e.job)+' '+e.min+(lv!==null&&lv<e.min?' · Nivel actual '+lv:''))+'</small></summary>'+
  '<p>'+esc(e.description)+'</p><p>'+esc(e.details)+'</p><div class="flex">'+go('profession:'+e.job,'Ver profesión','text')+go('note:'+e.key,'Nota','text')+ext(e.url,'Fuente')+'</div>'+
  (atlas.recipes.some(r=>r[0]===e.spell)?go('recipe:'+e.spell,'Materiales y cantidades','text'):'')+
  (plan.notes[e.key]?'<p class="note">'+esc(plan.notes[e.key])+'</p>':'')+'</details></article>'
 }).join('')
 const fallback=activeJobs().length?'<p class="todayQuiet">Sin desbloqueos prioritarios pendientes. Consulta los demás objetivos en Mi ruta.</p>':
 '<div class="todayQuiet"><p>Indica tus profesiones para ver aquí sus desbloqueos y tiempos de reutilización.</p>'+go('professionManual','Elegir profesiones','glass')+'</div>'
 return '<section class="todayBox todayAlerts"><div class="todayBar"><h2>'+icon('bell',18)+'Avisos importantes</h2>'+go('economia:Profesiones','Profesiones','text')+'</div>'+
 (timers.map(todayCooldown).join('')+priorities||fallback)+'</section>'
}
function home(){
 const entries=routeEntries(),{items,used,left}=todayPlan(entries)
 const selects='<div class="todayControls"><label>Tiempo disponible'+select('time',sessionTimes.map(t=>[t,t+' min']),sessionTime,'Tiempo disponible')+'</label>'+
 '<label>Enfoque'+select('goal',sessionGoals.map(g=>[g,g]),goal,'Enfoque')+'</label></div>'
 const reserve=left?left+' min libres':items.length+(items.length===1?' actividad':' actividades')
 const summary='<div class="todayTime" role="status">'+icon('clock',16)+'<b>'+used+' min previstos</b><span>'+reserve+'</span></div>'
 return '<div class="todayGrid"><div class="todayMain"><section class="todayBox sessionPlan"><div class="sessionLead"><h1>Plan para hoy</h1>'+selects+'</div>'+
 '<div class="todayBar">'+summary+go('new',icon('add',15)+'Objetivo','text')+'</div><ol class="todayTasks">'+items.map(todayTask).join('')+'</ol>'+
 '<div class="todayEnd"><span>Tiempos orientativos</span>'+go('ruta','Mi ruta completa'+icon('right',15),'text')+'</div></section>'+
 (classInfo()?todayProgress(entries):'')+'</div><div class="todayRight">'+todayProfile()+todayAlerts(entries)+'</div></div>'
}
function routeEntryView(e){
 if(e.job)return milestoneCard(e)
 return row(e.key,e.title,e.description,(e.details?'<p>'+esc(e.details)+'</p>':'')+(e.url?ext(e.url,'Fuente en Forever'):'')+(e.action?go(e.action,'Abrir objetivo','text'):'')+(e.key[0]==='t'?go('delete:'+e.key,'Eliminar tarea','text'):''),pill(e.group))
}
function routePage(){
 if(tab==='Banda')return raidPage()
 if(tab==='Notas'){
 const notes=Object.entries(plan.notes).filter(([k,v])=>k[0]!=='w'&&matches(v,k))
 return box('Mis notas',paged(notes,([k,v])=>'<div class="row"><div class="body">'+(k[0]==='i'?item(+k.slice(1)):k[0]==='q'?qRef(+k.slice(1)):esc(taskList().find(t=>t[0]===k)?.[1]||repGoals[+k.slice(1)]?.[1]||k))+'<p>'+esc(v)+'</p></div>'+go('note:'+k,icon('edit'),'muted')+'</div>',7,'No hay notas para mostrar.'),search('Buscar nota'))
 }
 const entries=routeEntries(),keys=entries.map(e=>e.key),visible=entries.filter(e=>matches(e.title,e.description,e.details,plan.notes[e.key])&&(filter==='Todo'||filter==='Pendientes'&&!has(e.key)||filter==='Hechos'&&has(e.key)||filter===e.group))
 return classSelectors()+(!classInfo()?connectEmpty('Sincroniza para cargar tu ruta o selecciona una clase para planificar manualmente.'):'')+priorityProfessionCards()+'<div class="bar">'+go('new',icon('add')+'Nuevo objetivo','glass')+search('Buscar objetivo',['Todo','Pendientes','Hechos','Comunes','Clase','Raza','Profesiones','Personales'])+'</div>'+box('Mi progreso · '+doneN(keys)+' / '+keys.length,visible.length?['Personales','Comunes','Clase','Raza','Profesiones'].map(group=>{const list=visible.filter(e=>e.group===group);return list.length?'<h3 class="routeGroup">'+esc(group)+'</h3>'+list.map(routeEntryView).join(''):''}).join(''):msg('No hay objetivos para este filtro.'))
}
function guides(){return adaptiveGuides()+(tab==='Recursos'?professionGuideCards():'')}
