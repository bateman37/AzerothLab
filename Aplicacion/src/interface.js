const tablists={misiones:['Zonas','Onyxia','Hechicero','Ojo de la Bestia','Otras'],ruta:['Objetivos','Banda','Notas'],mazmorras:['Prioridad','Botín'],reputaciones:['Prioridad','Todas'],economia:['Subasta','Favoritos','Desencantar','Recetas','Sastrería','Encantamiento'],guias:['Builds','Recursos']}
const sectionTabs=()=>section==='economia'?professionTabs():section==='misiones'&&!isMage()?['Zonas','Onyxia','Clase','Otras']:tablists[section]
function select(id,options,current,label){return '<select id="'+id+'" aria-label="'+esc(label)+'">'+options.map(([id,n])=>'<option value="'+esc(id)+'" '+(String(id)===String(current)?'selected':'')+'>'+esc(n)+'</option>').join('')+'</select>'}
const search=(p,options)=>'<div class="flex search"><input type="search" id="query" value="'+esc(query)+'" aria-label="'+esc(p)+'" placeholder="'+esc(p)+'">'+(options?select('filter',options.map(n=>[n,n]),filter,'Filtrar'):'')+'</div>'
const switcher=(a,buttons,current)=>'<div class="tabs">'+buttons.map(([k,n])=>go(a+':'+k,esc(n),k===current?'active':'')).join('')+'</div>'
const localPlan=()=>/integrado|local|este pc/i.test(db)||location.hostname==='127.0.0.1'
function head(){
 $('#side').innerHTML='<a href="#inicio" class="brand">'+logo+'Azeroth<span>Lab</span></a><small>WOW FOREVER</small><nav>'+nav.map(([id,n,t])=>'<a href="#'+id+'" '+(section===id?'aria-current="page"':'')+'>'+icon(n)+t+'</a>').join('')+'</nav><div class="bottom">'+go('personaje',icon('user')+'Mi personaje')+(localPlan()?go('updates',icon('sync',17)+'Actualizaciones'):'')+'<div class="line">'+icon('crystal')+'<span>'+(localPlan()?'Plan local':'Web privada')+'<br><small>EU Normal · v1.0.3</small></span></div></div>'
 $('#top').innerHTML=go('menu',icon('menu',24)+'<span class="sr">Menú</span>','hamb')+'<span class="crumb">'+esc(nav.find(x=>x[0]===section)?.[2]||'Mi personaje')+'</span><span class="status">'+(busy?'Consultando Blizzard…':pending?'Guardando…':profile?'Blizzard · '+clock(profile.at):ready?'Modo manual · '+(localPlan()?'Este PC':'Plan web'):'Sin conexión')+'</span>'+characterExportButton()+go('connect',icon('sync',17)+(busy?'Sincronizando':profile?'Actualizar':'Sincronizar'),'primary')
 $('#warning').innerHTML=alertText?'<div class="warn">'+esc(alertText)+' '+go('reload','Recargar','text')+'</div>':profile?.missing.length?'<div class="warn">'+esc(profile.missing.includes('equipment')?gearMessage(profile):'Consulta parcial de Blizzard.')+' '+go('personaje','Ver qué datos faltan','text')+'</div>':''
}
const draws={inicio:home,equipo:equipment,misiones:questPage,mazmorras:farmPage,reputaciones:repPage,economia:marketPage,ruta:routePage,guias:guides,personaje:character}
function render(){
 known=new Set(profile?.done.map(q=>q[0])||[])
 hideHover();head()
 const ts=sectionTabs()
 if(ts&&!ts.includes(tab))tab=ts[0]
 $('#main').innerHTML=(ts?'<div class="bar"><h1>'+esc(nav.find(v=>v[0]===section)[2])+'</h1>'+switcher('tab',ts.map(x=>[x,x]),tab)+'</div>':'')+draws[section]()
 $('#main').dataset.view=section
}
function resetList(){query='';filter='Todo';page=0}
function navigate(){
 let [id,t,arg]=location.hash.slice(1).split(':')
 try{t=decodeURIComponent(t||'')}catch{t=''}
 section=Object.hasOwn(draws,id)?id:'inicio'
 let opts=sectionTabs()
 tab=opts?.includes(t)?t:opts?.[0]||''
 zone=section==='misiones'&&tab==='Zonas'&&(Object.hasOwn(atlas.zones,arg)||arg==='extra')?arg:''
 runId=section==='mazmorras'&&runs[+arg]?+arg:-1
 farmId=section==='mazmorras'?(Object.hasOwn(farmInstances,arg)?arg:oldFarmRuns[runId]||''):''
 resetList();if(modal.open)hideDialog()
 render();window.scrollTo(0,0)
}
function navigateTo(path){
 const hash='#'+path.split(':').map(encodeURIComponent).join(':')
 if(location.hash===hash)navigate();else location.hash=hash
}
const hover=$('#hover')
let currentHover
function hideHover(){hover.hidden=true;currentHover=null}
function showHover(t){
 const slot=t.dataset.slot,id=Number(t.dataset.tip||(t.dataset.mosaic==='current'?gearAt(+slot)?.id:0))
 if(!t.isConnected||!id&&slot===undefined)return
 currentHover=t
 const dest=modal.open?modal:document.body
 if(hover.parentElement!==dest)dest.append(hover)
 hover.innerHTML=t.dataset.mosaic?mosaicTip(t):t.dataset.pair!==undefined?compare(+t.dataset.pair,id):slot!==undefined?compare(+slot):cardItem(id)
 hover.hidden=false
 const r=t.getBoundingClientRect(),width=hover.offsetWidth,height=hover.offsetHeight
 const left=r.right+width+12<window.innerWidth?r.right+9:r.left-width-9>0?r.left-width-9:Math.max(6,window.innerWidth-width-8)
 hover.style.left=left+'px';hover.style.top=Math.max(6,Math.min(window.innerHeight-height-7,r.top-16))+'px'
 if(id&&!tip(id).name)loadItem(id)?.then(()=>{if(currentHover===t&&tip(id).name)showHover(t)})
}
document.addEventListener('error',e=>{if(e.target.tagName==='IMG')e.target.hidden=true},true)
document.addEventListener('pointerover',e=>{if(e.pointerType==='touch')return;let t=e.target.closest?.('[data-tip],[data-slot]');if(window.innerWidth<740&&!t?.dataset.mosaic)return;if(!t)hideHover();else if(t!==currentHover)showHover(t)})
document.addEventListener('pointerout',e=>{if(currentHover&&!currentHover.contains(e.relatedTarget))hideHover()})
document.addEventListener('focusin',e=>{const t=e.target.closest?.('[data-tip],[data-slot]');if(t&&t.matches(':focus-visible')&&(window.innerWidth>=740||t.dataset.mosaic))showHover(t);else hideHover()})
document.addEventListener('keydown',e=>{if(e.key==='Escape')hideHover()})
window.addEventListener('resize',hideHover)
document.addEventListener('scroll',hideHover,true)
document.addEventListener('input',e=>{
 if(e.target.id==='batchQty'){
  const n=e.target.valueAsNumber,r=atlas.recipes.find(t=>t[0]===Number(e.target.dataset.spell))
  modal.querySelector('.batch').innerHTML=r&&Number.isInteger(n)&&n>=1&&n<=9999?batchResult(r,n):msg('Introduce de 1 a 9999 fabricaciones.')
  return
 }
 if(e.target.id==='query'){
 const pos=e.target.selectionStart;query=e.target.value;page=0;render()
 const input=$('#query');input.focus({preventScroll:true});input.setSelectionRange(pos,pos)
}})
document.addEventListener('change',async e=>{
 const {id,value}=e.target
 if(id==='filter'){filter=value;page=0}
 else if(id==='region'){region=+value;focusPoint='';zoom=1;selected=restoreTrail(region);resetList()}
 else if(id==='farmGrouping'){farmGrouping=['ranura','jefe','ranking'].includes(value)?value:'ranura'}
 else if(id==='gearSlotFilter'){gearSlotFilter=value==='all'||/^([0-9]|1[0-6])$/.test(value)?value:'all'}
 else if(id==='rankMode'){return save(x=>{x.notes.w32=value})}
 else if(id==='classChoice'&&!profile?.className&&(!value||classes[value])){return save(x=>{if(value)x.notes.w30=value;else delete x.notes.w30;delete x.notes.w31})}
 else if(id==='specChoice'&&classInfo()?.specs[value]){return save(x=>{x.notes.w31=value})}
 else if(id==='savedCharacter'&&value){if(await switchCharacter(value)){hideDialog();render();if(config)sync({slug:value})}return}
 else if(id==='goal'&&sessionGoals.includes(value)){return save(x=>{x.notes.w21=value})}
 else if(id==='time'&&sessionTimes.includes(+value)){return save(x=>{x.notes.w20=value})}
 else return
 render()
})
document.addEventListener('submit',async e=>{
 e.preventDefault();const f=e.target,v=new FormData(f)
 if(f.id==='professionForm'){await saveProfessions(v)}
 else if(f.id==='cooldownForm'){await saveCooldown(f.dataset.cooldown,v.get('used'))}
 else if(f.id==='lvlForm'){const n=Number(v.get('level'));if(n>=1&&n<=300)await save(x=>{x.notes['w'+f.dataset.job]=String(Math.floor(n))})}
 else if(f.id==='syncForm'){
 const slug=String(v.get('slug')).trim().normalize('NFC').toLowerCase().replace(/\s+/g,'-')
 if(!/^[\p{L}\p{M}]{1,28}(-[\p{L}\p{M}]{1,28}){1,2}$/u.test(slug)){f.querySelector('.error').textContent='Escribe nombre y apellido separados por un espacio.';return}
 const b={slug,clientId:v.get('cid')?.trim(),secret:v.get('secret')?.trim(),remember:!!f.querySelector('[name=remember]')?.checked};f.reset();hideDialog();await sync(b)
 }else if(f.id==='noteForm'){
 const t=v.get('text').trim(),key=f.dataset.key
 if(await save(x=>{if(t)x.notes[key]=t;else delete x.notes[key]}))hideDialog()
 }else if(f.id==='taskForm'){
 const title=v.get('title').trim()
 if(title&&await save(x=>x.tasks.unshift({id:'t'+Date.now(),title}))) {hideDialog();resetList();render()}
 }
})
document.addEventListener('click',async e=>{
 const btn=e.target.closest('[data-do]')
 if(!btn){if(!e.target.closest('#side')||e.target.closest('a'))document.body.classList.remove('opened');return}
 hideHover();let [a,k,l]=btn.dataset.do.split(':')
 if(a==='menu'){document.body.classList.toggle('opened');return}
 document.body.classList.remove('opened')
 if(a==='close')hideDialog()
 else if(a==='reload')location.reload()
 else if(a==='connect'){if(!ready)return notice('Recarga la página para volver a conectar.');connect()}
 else if(a==='exportCharacter')exportCharacter()
 else if(a==='refreshGear'){
  if(busy)return
  if(!config||!plan.slug)return connect()
  await sync({slug:plan.slug})
 }
 else if(a==='selectSpec')$('#specChoice')?.focus()
 else if(a==='selectMode')$('#rankMode')?.focus()
 else if(a==='gearView')changeGearView(k)
 else if(a==='gearDiff')showGearDiff()
 else if(a==='changeKeys'||a==='keepKeys'){syncError='';connect(a==='changeKeys',modal.querySelector('[name=slug]').value)}
 else if(a==='forget')await forgetKeys()
 else if(a==='name'){
 const value=modal.querySelector('[name="slug"]').value.trim().normalize('NFC').toLowerCase().replace(/\s+/g,'-')
 if(!/^[\p{L}\p{M}]{1,28}(-[\p{L}\p{M}]{1,28}){1,2}$/u.test(value)){modal.querySelector('.error').textContent='Escribe el nombre y el apellido del personaje.';return}
 const changed=value!==plan.slug
 if(await switchCharacter(value)){syncError='';hideDialog();render();notice('Personaje seleccionado. Sus marcas son independientes.')}
 }
 else if(a==='unlink'){if(await switchCharacter('')){hideDialog();syncError='';render()}}
 else if(a==='updates')updateDialog()
 else if(['profession','professionManual','professionReset','cooldownEdit','cooldownUse','cooldownClear'].includes(a))await professionAction(a,k)
 else if(a==='backup'){try{const r=await request('backup',{confirm:true});notice('Copia creada');show('Copia de seguridad','<p>Guardada en:</p><p>'+esc(r.file)+'</p><p>Para restaurar manualmente, cierra AzerothLab y conserva una copia del archivo actual antes de sustituirlo por el respaldo. No compartas la carpeta con las credenciales.</p>')}catch(e){notice(e.message)}}
 else if(a==='mark'&&!auto(k)){if(await save(x=>{x.marks[k]=!x.marks[k]}))notice(has(k)?'Marcado como hecho':'Vuelve a estar pendiente')}
 else if(a==='note')show('Nota personal','<form data-key="'+k+'" id="noteForm"><label>Tu nota<textarea name="text" rows="5" maxlength="700">'+esc(plan.notes[k])+'</textarea></label>'+submit('Guardar nota')+'</form>')
 else if(a==='new')show('Nuevo objetivo','<form id="taskForm"><label>Objetivo<input name="title" maxlength="150" required placeholder="Por ejemplo, comprar aceite de zahorí"></label>'+submit('Añadir a mi ruta')+'</form>')
 else if(a==='delete'){if(confirm('¿Eliminar este objetivo y su nota?'))await save(x=>{x.tasks=x.tasks.filter(t=>t.id!==k);delete x.marks[k];delete x.notes[k]})}

 else if(a==='item')itemModal(+k)
 else if(a==='slot'||a==='compare')slotModal(+k,l?+l:undefined)
 else if(a==='easyRoute')easyRoute()
 else if(a==='reals')showReals()
 else if(a==='rankingInfo')showRankingInfo()
 else if(a==='wear'){
 const i=+k,id=+l
 if(await save(x=>{
 if(i>=10&&i<14)for(let t of [10,11,12,13])if(manualGear(t)===id)delete x.notes['w'+(600+t)]
 if(i===14&&itemRaw(id)[4]===17)delete x.notes.w615
 if(i===15&&itemRaw(manualGear(14))[4]===17)delete x.notes.w614
 x.notes['w'+(600+i)]=String(id);x.marks['i'+id]=true
 }))hideDialog()
 }
 else if(a==='unwear'){if(await save(x=>delete x.notes['w'+(600+Number(k))]))hideDialog()}
 else if(a==='mag')show('Conjunto de '+setName(),activeSet().map(id=>item(id)).join('')+(isMage()?go('misiones:Hechicero','Ver canjes de Hechicero','primary'):ext('https://www.zockify.com/forever/'+activeClass()+'/sets/','Guía de conjuntos')))
 else if(a==='quest')questModal(+k)
 else if(a==='todo'){if(await save(x=>x.marks['q'+k]=false))questModal(+k)}
 else if(a==='qmark'){if(await save(x=>x.marks['q'+k]=!has('q'+k)))questModal(+k)}
 else if(['have','lack','clear','fav'].includes(a)){
 if(await save(x=>{let i='i'+k;if(a==='clear')delete x.marks[i];else if(a==='fav')x.marks['f'+k]=!has('f'+k);else x.marks[i]=a==='have'&&!has(i)}))if(modal.open)itemModal(+k)
 }
 else if(a==='jobreset')await save(x=>delete x.notes['w'+k])
 else if(a==='savemap'){
 const key='w'+(100000+region)
 if(!selected.length)return notice('Añade al menos una parada.')
 if(await save(x=>{x.notes[key]=selected.map(p=>[p[3],p[5],p[1],p[2]].join('.')).join(',');x.notes.w22=String(region)}))notice('Recorrido guardado en '+zoneName(region))
 }
 else if(a==='restoremap'){selected=restoreTrail(region);filter='Ruta';page=0;query='';render()}
 else if(a==='patterns'){patterns=!patterns;render()}
 else if(a==='prices')updateMarket()
 else if(a==='history')priceHistory(+k)
 else if(a==='recipe')recipeModal(+k,+l||1)
 else if(a==='basket'){$('#basket')?.focus();$('#basket')?.scrollIntoView({block:'start'})}
 else if(a==='expandSteps'){
  const all=[...document.querySelectorAll('.craftStep')],expand=all.some(d=>!d.open)
  for(const d of all)d.open=expand
  btn.textContent=expand?'Contraer todos':'Desplegar todos'
 }
 else if(a==='learn'){const field=$('#batchQty'),n=field?.validity.valid?field.valueAsNumber:1;if(await save(x=>x.marks['c'+k]=!has('c'+k)))recipeModal(+k,n)}
 else if(a==='pg'){page=+k;render();window.scrollTo(0,0)}
 else if(a==='zone')navigateTo('misiones:Zonas:'+k)
 else if(a==='zones')navigateTo('misiones:Zonas')
 else if(a==='farm'){if(modal.open)hideDialog();navigateTo('mazmorras:Prioridad'+(k==='all'?'':':'+k))}
 else if(a==='run')navigateTo('mazmorras:Prioridad'+(+k<0?'':':'+k))
 else if(a==='focus'){runFocus=k;render()}
 else if(a==='map')notice('El mapa se ha retirado. Consulta la zona y sus coordenadas en la ficha.')
 else if(a==='tab'||Object.hasOwn(draws,a))navigateTo(a==='tab'?section+':'+k:btn.dataset.do)
})
document.addEventListener('toggle',e=>{
 if(e.target.classList?.contains('craftStep')){
  const btn=$('[data-do="expandSteps"]')
  if(btn)btn.textContent=$('.craftStep:not([open])')?'Desplegar todos':'Contraer todos'
 }
},true)
modal.addEventListener('cancel',()=>modal.innerHTML='')
window.addEventListener('hashchange',navigate)
window.addEventListener('pageshow',e=>{if(e.persisted){profile=null;location.reload()}})
document.addEventListener('visibilitychange',async()=>{if(!document.hidden&&ready&&!pending&&!busy&&!modal.open){
 if(profile&&Date.now()-profile.at>30*86400000){profile=null;render()}
 try{const a=await request('plan');setConnection(a.connection);if(a.revision!==version){const saved=readSavedPlan(a.plan);if(saved.slug!==plan.slug)restoreProfile(a.cached,saved.slug);plan=saved;version=a.revision;characterList=a.characters||[];applySelection();render();notice('Plan actualizado desde otro dispositivo')}}catch{notice('No se pudo comprobar el estado del plan.')}
}})
begin()
