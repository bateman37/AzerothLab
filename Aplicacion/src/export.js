// Exportación local por lista de campos. Nunca serializar el plan, el perfil completo
// ni la respuesta de conexión. El texto se genera únicamente al pulsar el botón.
function characterExportButton(){
 if(!profile&&section!=='personaje')return ''
 const disabled=busy||pending
 const label='Exportar personaje para ChatGPT'
 return '<button class="glass exportCharacter" data-do="exportCharacter" aria-label="'+label+'" title="'+
 (disabled?'Espera a que termine la operación':label+' · Descargar TXT en este dispositivo')+'"'+(disabled?' disabled':'')+'>'+
 icon('download',17)+'<span>Exportar <span>personaje </span>para ChatGPT</span></button>'
}
function canExportCharacter(p,now){
 return !!(p&&plan.slug&&p.slug===plan.slug&&Number.isFinite(p.at)&&p.at>now-30*86400000)
}
function characterReport(now=Date.now()){
 const p=profile
 if(!canExportCharacter(p,now))return null
 const text=v=>typeof v==='string'?v.replace(/[\u0000-\u001f\u007f-\u009f\u2028\u2029\u202a-\u202e\u2066-\u2069]/g,' ').replace(/\s+/g,' ').trim():''
 const number=v=>Number.isFinite(v)?String(v):''
 const value=v=>number(v)||text(v)||'Sin datos'
 const date=v=>Number.isFinite(v)&&v>0&&v<8640000000000000?new Date(v).toISOString().replace('T',' ').slice(0,19)+' UTC':'Sin fecha'
 const list=v=>Array.isArray(v)?v:[]
 const idOf=v=>Number.isSafeInteger(v)&&v>0?v:null
 const pairs=v=>list(v).filter(a=>Array.isArray(a)&&text(a[0])&&(number(a[1])||text(a[1]))).map(([k,v])=>text(k)+' = '+value(v))
 const unavailable='Sin datos confirmados en esta consulta.'
 const rows=['AZEROTHLAB 1.0.3  /  WOW FOREVER  /  EU',
  'Personaje · '+(text(p.name)||displayName(plan.slug)),
  'Consulta de Blizzard · '+date(p.at),'Archivo creado · '+date(now),
  'Estos datos corresponden a la última lectura guardada. El equipo del juego puede haber cambiado.']
 const section=title=>rows.push('',title,'─'.repeat(title.length))
 const lines=a=>rows.push(...(a.length?a.map(s=>'- '+s):[unavailable]))
 if(syncError)rows.push('Aviso · Falló el último intento de sincronización. Se muestra el perfil anterior.')
 section('PERSONAJE')
 rows.push('Nivel · '+value(p.level),'Clase · '+value(p.className),'Especialización comunicada por Blizzard · '+value(p.spec),
  'Raza · '+value(p.race),'Facción · '+value(p.faction),'Reino o modalidad · '+value(p.realm),'Nivel de objeto equipado · '+value(p.ilvl))

 const info=p.equipmentInfo||{},readAt=info.readAt||p.at
 const previous=!!(info.retained||info.issue||p.missing.includes('equipment'))
 const equipped=types.map((_,i)=>readAt>now-30*86400000?lookupSlot(p.eq,i):null)
 const count=equipped.filter(e=>idOf(e?.id)).length
 section('EQUIPO POR RANURA')
 rows.push('Piezas identificadas · '+count+' de '+types.length+' ranuras de combate')
 if(count)rows.push((previous?'ATENCIÓN · Lectura anterior conservada, sin reconfirmar':'Lectura del equipo')+' · '+date(readAt))
 else rows.push('Equipo sin confirmar. Vuelve a sincronizar el personaje.')
 if(count&&info.modified)rows.push('Última modificación indicada por Blizzard · '+date(info.modified))
 rows.push('Una ranura sin datos puede estar vacía o faltar en la respuesta. Se excluyen bolsas, banco, marcas manuales y objetivos BiS.')
 const groups=new Map()
 function piece(slot,item){
  const id=idOf(item?.id)
  if(!id){rows.push('- '+slot+' · Sin confirmar');return}
  const name=text(item.name)||text(tip(id).name)||text(itemRaw(id)[0])||text(allItems.get(id)?.[1])
  const label=name?(name+(text(item.name)?'':' (nombre de catálogo)')):'Nombre sin resolver'
  rows.push('- '+slot+' · '+label+' · ID '+id+(number(item.ilvl)?' · nivel '+item.ilvl:''))
  const ench=list(item.ench).map(text).filter(Boolean),stats=pairs(item.stats)
  if(ench.length)rows.push('  Encantamientos · '+ench.join(' / '))
  if(stats.length)rows.push('  Atributos · '+stats.join(' / '))
 }
 equipped.forEach((e,i)=>{
  const slot=i===16?'A distancia / reliquia':slots[i]
  piece(slot,e)
  if(!idOf(e?.id))return
  const t=tip(e.id),magister=magIds.includes(e.id)
  const name=magister?'Magíster':text(t.set)
  if(!name)return
  const key=magister?'magister':idOf(t.setId)||name
  if(!groups.has(key))groups.set(key,{name,slots:[],bonuses:[]})
  const group=groups.get(key)
  group.slots.push(slot)
  if(list(t.setBonuses).length)group.bonuses=t.setBonuses
 })
 if(count)for(const e of list(info.extras))if(idOf(e?.id))piece(text(e.slot)||'Otra ranura',e)
 if(groups.size){
  section('CONJUNTOS IDENTIFICADOS EN ESA LECTURA')
  rows.push('AzerothLab identifica las piezas por ID. Los bonus proceden del catálogo local y pueden faltar fichas.')
  for(const g of groups.values()){
   rows.push('- '+g.name+' · '+g.slots.length+' '+(g.slots.length===1?'pieza':'piezas')+' · '+g.slots.join(', '))
   for(const b of g.bonuses)if(idOf(b?.pieces)&&b.pieces<=g.slots.length&&text(b.text))rows.push('  Bonus de '+b.pieces+' piezas · '+text(b.text))
  }
 }

 section('ESTADÍSTICAS')
 lines(p.missing.includes('statistics')?[]:pairs(p.stats))
 section('TALENTOS')
 const talents=p.missing.includes('specializations')?[]:list(p.talents).filter(t=>text(t?.name)&&Number.isFinite(t.rank)&&t.rank>0)
 lines(talents.map(t=>[text(t.tree),text(t.name),'rango '+t.rank].filter(Boolean).join(' · ')))
 if(!talents.length)rows.push('La especialización o la guía elegida no determina los puntos invertidos.')
 section('REPUTACIONES')
 const factions=p.missing.includes('reputations')?[]:list(p.reps).filter(r=>text(r?.name)||idOf(r?.id))
 lines(factions.map(r=>{
  const rank=text(r.rank)||ranks[r.tier]||'Rango sin confirmar'
  return [text(r.name),idOf(r.id)?'ID '+r.id:'',rank,number(r.value)?r.value+(number(r.max)?' / '+r.max:''):''].filter(Boolean).join(' · ')
 }))
 section('PROFESIONES Y RECETAS')
 const jobs=p.missing.includes('professions')||['missing','invalid'].includes(p.jobsInfo?.status)?[]:list(p.jobs).filter(j=>text(j?.name)||idOf(j?.id))
 if(p.jobsInfo?.partial)rows.push('Respuesta parcial de profesiones.')
 if(!jobs.length)rows.push(p.jobsInfo?.status==='empty'?'Blizzard devolvió una lista vacía.':unavailable)
 for(const j of jobs){
  const name=text(j.name)||text(professionCatalog[j.id]?.name)||'Profesión'
  rows.push('- '+[name,idOf(j.id)?'ID '+j.id:'',j.kind==='primary'?'principal':j.kind==='secondary'?'secundaria':'','nivel '+value(j.level)+(number(j.max)?' / '+j.max:'')].filter(Boolean).join(' · '))
  const recipes=list(j.recipes).map(text).filter(Boolean),ids=list(j.recipeIds).filter(idOf)
  if(recipes.length)rows.push('  Recetas comunicadas · '+recipes.join(' / '))
  if(ids.length)rows.push('  IDs de recetas · '+ids.join(', '))
  if(!recipes.length&&!ids.length)rows.push(j.knownRecipesAvailable?'  Lista de recetas vacía.':'  Recetas sin confirmar.')
 }

 // Solo hitos del catálogo que figuran en la respuesta. Una ausencia no implica
 // que la misión esté pendiente, ni que todas las etapas previas se hayan hecho.
 const done=new Set(list(p.done).map(q=>q?.[0]).filter(idOf))
 const milestones=[]
 for(const [chain,,quests] of chains.slice(0,detectClass(p.className)==='mage'?2:1)){
  for(const [id,title] of quests){
   const match=[id,...(aliases[id]||[])].find(n=>done.has(n))
   if(match)milestones.push(chain+' · '+title+' · ID '+match)
  }
 }
 if(milestones.length&&(p.questsAt||p.at)>now-30*86400000){
  section('HITOS DE MISIONES COMPLETADOS')
  rows.push('Selección de hitos del catálogo. La lista no abarca toda la cadena.')
  if(p.missing.includes('quests/completed')||p.questsAt)rows.push('Lectura anterior de misiones · '+date(p.questsAt))
  lines(milestones)
 }
 section('PLAN ACTUAL DE AZEROTHLAB')
 rows.push('Preferencias del plan, independientes de los talentos y del equipo observado.')
 if(activeSpec())rows.push('Especialización objetivo · '+specName())
 rows.push('Modo · '+({pre:'PvE prebanda',bis:'PvE banda',pvp:'PvP'}[buildMode]||'Sin seleccionar'))
 if(sessionGoals.includes(goal)&&sessionTimes.includes(sessionTime))rows.push('Hoy · '+goal+' · '+sessionTime+' min')
 const slug=plan.slug.replace(/[^\p{L}\p{M}-]/gu,'').slice(0,70)||'Personaje'
 const stamp=new Date(now).toISOString().slice(0,19).replace(/[-:]/g,'').replace('T','-')
 return {filename:'AzerothLab_'+slug+'_'+stamp+'Z.txt',body:rows.join('\r\n')+'\r\n'}
}
function exportCharacter(){
 if(busy||pending)return notice('Espera a que termine la operación y vuelve a intentarlo.')
 if(!canExportCharacter(profile,Date.now())){
  show('Exportar personaje para ChatGPT','<p>Sincroniza primero el personaje con Blizzard. Así el archivo incluirá las piezas que llevas equipadas y no las que has marcado a mano.</p>'+go('connect','Sincronizar con Blizzard','primary'))
  return
 }
 let url,link
 try{
  const report=characterReport()
  const file=new Blob(['\uFEFF',report.body],{type:'text/plain;charset=utf-8'})
  url=URL.createObjectURL(file)
  link=document.createElement('a')
  link.download=report.filename
  link.href=url
  document.body.append(link)
  link.click()
  notice('Descarga del TXT iniciada. Revísalo y adjúntalo a ChatGPT cuando quieras.')
 }catch{
  notice('No se pudo crear el TXT. Actualiza el perfil y vuelve a intentarlo.')
 }finally{
  link?.remove()
  if(url)setTimeout(()=>URL.revokeObjectURL(url),30000)
 }
}
