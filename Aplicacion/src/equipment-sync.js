// La comparación solo vive en esta pestaña. Nunca forma parte del plan ni del almacén de credenciales.
const freshnessHint='¿Faltan piezas? Sal al selector de personajes con ellas puestas y vuelve a comprobar. Blizzard puede tardar en publicarlas.'
const lookupSlot=(list,i)=>list?.find(o=>o.type===types[i]||!o.type&&norm(o.slot)===norm(slots[i]))
function combineProfile(p,slug,previous){
 const old=previous?.slug===slug?previous:null
 const before=old?.equipmentInfo
 const info={...p.equipmentInfo,readAt:p.at}
 // Diferenciar la hora de consulta de la fecha de origen y del último inicio de sesión.
 if(!info.issue&&(p.missing.includes('equipment')||!p.eq.length))info.issue='empty'
 if(!info.issue&&before?.modified&&info.modified&&info.modified<before.modified)info.issue='older'
 const reuse=info.issue&&old?.eq.length&&p.at-before?.readAt<43200000
 if(info.issue){
  if(!p.missing.includes('equipment'))p.missing.push('equipment')
  p.eq=reuse?old.eq:[]
  info.readAt=reuse?before.readAt:null
  info.modified=reuse?before.modified:null
  info.extras=reuse?before.extras:[]
  info.retained=!!reuse
 }else if(old?.eq.length){
  info.changes=slots.flatMap((slot,i)=>{
   const a=lookupSlot(old.eq,i),b=lookupSlot(p.eq,i)
   if(a?.id===b?.id)return []
   return [{i,from:a?.name||itemNameSafe(a?.id),to:b?.name||itemNameSafe(b?.id)}]
  })
 }
 if(p.missing.includes('quests/completed')&&old?.done.length&&p.at-(old.questsAt||old.at)<43200000){
  p.done=old.done
  p.questsAt=old.questsAt||old.at
 }
 return {...p,slug,equipmentInfo:info}
}
const itemNameSafe=id=>id?itemRaw(id)[0]||tip(id).name||'Objeto '+id:'Vacía'
function gearMessage(p){
 const info=p.equipmentInfo||{}
 if(info.issue){
  const reason=info.issue==='older'?'Blizzard devolvió una versión anterior':info.status===429?'Blizzard ha limitado las consultas':info.issue==='empty'?'Blizzard devolvió la lista vacía':info.issue==='format'?'Formato de equipo incompleto':info.issue==='character'?'El equipo recibido corresponde a otro perfil':'Equipo sin actualizar'+(info.status?' (HTTP '+info.status+')':'')
  return reason+(info.retained?' · Se conserva la lectura anterior':'')
 }
 const n=info.changes?.length
 return p.eq.length+' piezas'+(n===undefined?' recibidas':n===0?' · Sin cambios':n===1?' · 1 cambio':' · '+n+' cambios')
}
function gearStatus(){
 const p=profile
 if(!p)return ''
 const g=p.equipmentInfo||{},when=g.modified?'Fecha de Blizzard · '+clock(g.modified):g.readAt?'Leído · '+clock(g.readAt):''
 const changes=g.changes?.length?go('gearDiff','Ver cambios','text'):''
 const action=busy?'<span>Consultando…</span>':go('refreshGear',icon('sync',15)+(g.issue?'Reintentar':'Comprobar equipo'),'text')
 const status=syncError?'Último intento fallido · Se muestra el perfil anterior':gearMessage(p)
 return '<div class="gearSync '+(g.issue||syncError?'caution':'')+'"><div class="syncLine"><strong role="status">'+esc(status)+'</strong>'+changes+(when?'<span>'+esc(when)+'</span>':'')+action+'</div>'+
 '<div class="syncHint">'+(g.status===429?'Espera unos minutos antes de volver a intentarlo.':esc(freshnessHint))+'</div></div>'
}
function showGearDiff(){
 const changes=profile?.equipmentInfo?.changes||[]
 show('Cambios de equipo',changes.map(({i,from,to})=>'<div class="row"><div class="body"><small>'+slots[i]+'</small><p>Antes · '+esc(from)+'</p><b class="lime">Ahora · '+esc(to)+'</b></div></div>').join('')+'<p>Se comparan las dos últimas lecturas válidas de esta pestaña. Se cuentan cambios de objeto por ranura.</p>')
}
