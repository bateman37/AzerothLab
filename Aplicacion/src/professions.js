// Profession metadata is independent of class. Snapshot reviewed 23/12/2026.
// A missing Blizzard response is not evidence that the character has no professions.
const professionCatalog={
 164:{name:'Herrería',slug:'blacksmithing',aliases:['blacksmithing','herreria'],kind:'primary',craft:true},
 165:{name:'Peletería',slug:'leatherworking',aliases:['leatherworking','peleteria'],kind:'primary',craft:true},
 171:{name:'Alquimia',slug:'alchemy',aliases:['alchemy','alquimia'],kind:'primary',craft:true},
 182:{name:'Herboristería',slug:'herbalism',aliases:['herbalism','herboristeria'],kind:'primary'},
 186:{name:'Minería',slug:'mining',aliases:['mining','mineria'],kind:'primary'},
 197:{name:'Sastrería',slug:'tailoring',aliases:['tailoring','sastreria','costura'],kind:'primary',craft:true},
 202:{name:'Ingeniería',slug:'engineering',aliases:['engineering','ingenieria'],kind:'primary',craft:true},
 333:{name:'Encantamiento',slug:'enchanting',aliases:['enchanting','encantamiento'],kind:'primary',craft:true},
 393:{name:'Desuello',slug:'skinning',aliases:['skinning','desuello'],kind:'primary'},
 129:{name:'Primeros auxilios',slug:'first-aid',aliases:['first aid','primeros auxilios'],kind:'secondary',craft:true},
 185:{name:'Cocina',slug:'cooking',aliases:['cooking','cocina'],kind:'secondary',craft:true},
 356:{name:'Pesca',slug:'fishing',aliases:['fishing','pesca'],kind:'secondary'}
}
const professionSources={cooldowns:'https://www.wowhead.com/forever/news/take-advantage-of-profession-cooldowns-for-goldmaking-in-wow-forever-383979',overview:'https://www.wowhead.com/forever/guide/professions/overview',racials:'https://www.wowhead.com/forever/guide/new-race-class-combinations'}
function professionId(job){const id=Number(job?.id??job?.profession?.id);if(professionCatalog[id])return id;const n=norm(job?.name||'').trim();return Number(Object.keys(professionCatalog).find(k=>professionCatalog[k].aliases.includes(n)))||0}
function manualJobs(){
 if(!Object.hasOwn(plan.notes,'w9100'))return null
 try{const a=JSON.parse(plan.notes.w9100);if(!Array.isArray(a))return null;const ids=[...new Set(a.map(Number))].filter(id=>professionCatalog[id]);return ids.filter(id=>professionCatalog[id].kind==='primary').slice(0,2).concat(ids.filter(id=>professionCatalog[id].kind==='secondary'))}catch{return null}
}
function activeJobs(){
 const manual=manualJobs(),received=Array.isArray(profile?.jobs)?profile.jobs:[]
 if(manual!==null)return manual.map(id=>({...received.find(j=>professionId(j)===id),id,name:professionCatalog[id].name,kind:professionCatalog[id].kind,source:'manual'}))
 if(profile?.jobsInfo&&['missing','invalid'].includes(profile.jobsInfo.status)||profile?.missing?.includes('professions'))return []
 return [...new Map(received.map(j=>{const id=professionId(j);return [id,{...j,id,name:professionCatalog[id]?.name||j.name,kind:professionCatalog[id]?.kind||j.kind,source:'blizzard'}]}).filter(([id])=>id)).values()]
}
const jobName=id=>professionCatalog[id]?.name||'Profesión desconocida'
const jobData=id=>activeJobs().find(j=>j.id===Number(id))
const hasJob=id=>!!jobData(id)
function levelJob(id){if(!hasJob(id))return null;const manual=Number(plan.notes['w'+id]);if(Number.isInteger(manual)&&manual>0&&manual<=300)return manual;const v=jobData(id)?.level;return typeof v==='number'&&v>0?Math.min(300,v):null}
function professionGuide(id){const p=professionCatalog[id];return p?'https://www.wowhead.com/forever/'+(p.craft?'profession-leveling-guides/'+p.slug:'guide/professions/'+p.slug+'/overview-leveling'):''}
const professionRecipeNames={18560:['Tela lunar','Mooncloth'],11459:['Piedra filosofal',"Philosopher's Stone"],17187:['Transmutar arcanita','Transmute: Arcanite'],1317279:['Transmutar legionita','Transmute: Legionite'],20051:['Vara de arcanita rúnica','Vara arcanita con runas','Runed Arcanite Rod'],25128:['Aceite de zahorí','Wizard Oil']};
function recipeKnown(spell,id){const job=jobData(id);if(!job)return false;const r=atlas.recipes.find(r=>r[0]===Number(spell)),names=[r?.[10],...(professionRecipeNames[spell]||[])].filter(Boolean).map(norm);return job.recipeIds?.map(Number).includes(Number(spell))||!!job.recipes?.some(n=>names.includes(norm(n)))}
const professionMilestoneData=[
 {key:'c18560',job:197,min:230,title:'Aprender Tela lunar',description:'Compra el patrón a Qia en Vista Eterna, Cuna del Invierno. Empieza a producir tela lunar en cuanto puedas.',details:'2 telas viles por tela lunar; requiere una poza de la luna. Reutilización de 95 horas. El tiempo perdido entre usos no se acumula.',url:'https://www.wowhead.com/forever/item=14526/pattern-mooncloth',spell:18560,critical:true},
 {key:'c11459',job:171,min:225,title:'Preparar la Piedra filosofal',description:'Compra la receta al alquimista Morterozugg en Gadgetzan y fabrica la herramienta para tus transmutaciones.',details:'Conserva la piedra. Antes de invertir, comprueba los materiales y el siguiente objetivo de transmutación.',url:'https://www.wowhead.com/forever/spell=11459/philosophers-stone',spell:11459,critical:true},
 {key:'c17187',job:171,min:275,title:'Aprender Transmutar arcanita',description:'Morterozugg, Gadgetzan. Requiere Piedra filosofal, 1 barra de torio y 1 cristal Arcano por uso.',details:'Reutilización de 47 horas compartida con Transmutar legionita. Compara ambos resultados antes de gastar el uso disponible.',url:'https://www.wowhead.com/forever/spell=17187/transmute-arcanite',spell:17187,critical:true},
 {key:'c1317279',job:171,min:275,title:'Valorar Transmutar legionita · alternativa',description:'Revisa la receta de botín de Monte Hyjal o su disponibilidad en subasta antes de invertir. Es una alternativa a la arcanita.',details:'Usa Piedra filosofal, 1 barra de torio pesado y 1 cristal vil. Comparte las 47 horas con arcanita: elige según tus materiales y tu objetivo.',url:'https://www.wowhead.com/forever/item=284871/recipe-transmute-legionite',spell:1317279},
 {key:'r9201651',job:165,min:250,title:'Conseguir el Salero',description:'Encarga el dispositivo a un ingeniero o búscalo en subasta para convertir sal de roca profunda en sal refinada.',details:'Un uso cada 71 horas. El requisito para usarlo es Peletería 250; fabricar el dispositivo es un trabajo de Ingeniería.',url:'https://www.wowhead.com/forever/item=15846/salt-shaker',critical:true},
 {key:'c20051',job:333,min:290,title:'Preparar la Vara de arcanita rúnica',description:'Compra la fórmula a Lorelae Cantinvernal en Claro de la Luna y reúne los materiales para fabricar la vara.',details:'Desbloquea encantamientos que exigen esta herramienta. La marca confirma que conoces la receta; comprueba también que has fabricado la vara.',url:'https://www.wowhead.com/forever/item=16243/formula-runed-arcanite-rod',spell:20051,critical:true},
 {key:'c25128',job:333,min:275,title:'Conseguir la fórmula de Aceite de zahorí',description:'La ficha de Forever sitúa la fórmula en Silithus. Comprueba la disponibilidad actual de Kania y la fase antes de viajar.',details:'Opción por confirmar en el vendedor de tu reino, no un desbloqueo urgente. Revisa coste y uso en tu grupo. Encantamiento no tiene aquí una transmutación de varios días equivalente a Tela lunar.',url:'https://www.wowhead.com/forever/item=20755/formula-wizard-oil',spell:25128},
 {key:'r9201821',job:182,min:1,title:'Trazar una ruta de hierbas para tus recetas',description:'Activa la búsqueda de hierbas y elige una zona acorde con tu habilidad. Reserva las plantas de tus próximos elixires y tintes.',details:'La guía de Herboristería de Forever recoge hierbas, requisitos y zonas. No se asigna un tiempo de transmutación a esta profesión de recolección.',url:'https://www.wowhead.com/forever/guide/professions/herbalism/overview-leveling'},
 {key:'r9201861',job:186,min:1,title:'Revisar minerales y fundiciones aprendidas',description:'Prepara pico, rastreo y una ruta para los materiales de tu profesión de fabricación o tus encargos.',details:'Consulta los nuevos minerales de Forever y las fundiciones disponibles a tu habilidad antes de comprar material.',url:'https://www.wowhead.com/forever/guide/professions/mining/overview-leveling'},
 {key:'r9203931',job:393,min:1,title:'Preparar herramientas y ruta de desuello',description:'Comprueba que llevas una herramienta válida y que tu habilidad permite desollar las criaturas de la zona elegida.',details:'Reserva los tipos de cuero que necesita tu siguiente patrón o el peletero de tu grupo.',url:'https://www.wowhead.com/forever/guide/professions/skinning/overview-leveling'},
 {key:'r9201641',job:164,min:200,title:'Elegir objetivos antes de especializar Herrería',description:'Consulta armas, armaduras y requisitos de especialización de tu build antes de gastar materiales en una cadena.',details:'Prioriza una receta con uso real para tu personaje o grupo. Las ramas de especialización no se deducen de la clase.',url:'https://www.wowhead.com/forever/profession-leveling-guides/blacksmithing'},
 {key:'r9202021',job:202,min:200,title:'Revisar herramientas y especialización de Ingeniería',description:'Conserva las herramientas de fabricación y elige los dispositivos que necesitas para PvE o PvP antes de especializarte.',details:'Comprueba si cada objeto exige Ingeniería para usarlo y si requiere una rama concreta. No se presupone que una misma rama sea mejor para todos.',url:'https://www.wowhead.com/forever/profession-leveling-guides/engineering'},
 {key:'r9201291',job:129,min:1,title:'Revisar vendas y pociones de curación',description:'En Forever, Primeros auxilios también fabrica pociones de curación. Prepara los consumibles adecuados a tu nivel.',details:'Revisa instructores y recetas de esta versión antes de seguir una ruta antigua de Classic.',url:'https://www.wowhead.com/forever/guide/professions/overview'},
 {key:'r9201851',job:185,min:1,title:'Elegir una comida útil para tu función',description:'Consulta las recetas disponibles y prepara la comida que encaje con tu especialización y el contenido de hoy.',details:'Compara el coste del plato con sus ingredientes y confirma si tu grupo ya aporta una mejora equivalente.',url:'https://www.wowhead.com/forever/profession-leveling-guides/cooking'},
 {key:'r9203561',job:356,min:1,title:'Preparar caña, señuelos y peces objetivo',description:'Elige los peces que necesitan tus recetas y revisa la habilidad necesaria antes de viajar a la zona.',details:'La guía de Pesca incluye instructores, equipo y aumentos de habilidad de Forever.',url:'https://www.wowhead.com/forever/guide/professions/fishing/overview-leveling'}
]
const professionCooldowns=[
 {id:197,job:197,min:230,hours:95,title:'Tela lunar',spell:18560,key:'w930197',url:'https://www.wowhead.com/forever/spell=18560/mooncloth',text:'2 telas viles · poza de la luna'},
 {id:171,job:171,min:275,hours:47,title:'Arcanita / legionita',key:'w930171',url:professionSources.cooldowns,text:'Reutilización compartida entre ambas transmutaciones mayores'},
 {id:165,job:165,min:250,hours:71,title:'Salero',key:'w930165',url:'https://www.wowhead.com/forever/item=15846/salt-shaker',text:'Sal de roca profunda → sal de roca profunda refinada'}
]
function professionMilestones(){
 const jobs=activeJobs(),a=professionMilestoneData.filter(m=>jobs.some(j=>j.id===m.job))
 for(const j of jobs){
  if(j.kind==='primary')a.push({key:'r921'+j.id,job:j.id,min:225,title:'Desbloquear el rango artesano de '+j.name,description:j.id===333?'Visita a Annora dentro de Uldaman para ampliar el límite a 300.':'Comprueba el rango artesano y visita al instructor que permite continuar hasta 300.',details:'Si ya tienes un máximo de 300 confirmado por Blizzard, este paso se completa automáticamente.',url:j.id===333?'https://www.wowhead.com/forever/guide/professions/enchanting/overview':professionGuide(j.id),critical:levelJob(j.id)>=225&&(j.max??0)<=225&&(j.level??0)<=225})
 }
 return a
}
function professionAuto(key){
 if(key[0]==='c'){const id=Number(key.slice(1));const m=professionMilestoneData.find(m=>m.spell===id);const job=m?.job||atlas.recipes.find(r=>r[0]===id)?.[1];return !!job&&recipeKnown(id,job)}
 if(/^r921\d+$/.test(key)){const job=jobData(Number(key.slice(4)));return Number(job?.max)>225||Number(job?.level)>225}
 return false
}
function cooldownState(c,now=Date.now()){
 const raw=plan.notes[c.key],used=Number(raw),valid=Number.isSafeInteger(used)&&used>0&&used<=now
 if(!valid)return {status:'unknown',used:null,due:null,remaining:0}
 const due=used+c.hours*3600000,remaining=Math.max(0,due-now)
 return {status:remaining?'waiting':'ready',used,due,remaining}
}
const visibleCooldowns=()=>professionCooldowns.filter(c=>hasJob(c.job))
function durationText(ms){const minutes=Math.ceil(ms/60000),days=Math.floor(minutes/1440),hours=Math.floor(minutes%1440/60);return (days?days+' d ':'')+(hours?hours+' h ':'')+(!days&&!hours?minutes+' min':'')}
function cooldownCard(c){
 const s=cooldownState(c),lv=levelJob(c.job),locked=lv!==null&&lv<c.min,status=locked?'Requiere '+c.min:s.status==='unknown'?'Sin uso registrado':s.status==='waiting'?'Faltan '+durationText(s.remaining):'Revisar: uso disponible',tone=locked?'locked':s.status==='ready'?'ready':s.status==='waiting'?'waiting':'unknown'
 return '<article class="professionCooldown '+tone+'"><div class="between"><h3>'+esc(c.title)+'</h3>'+pill(status,locked?'grey':s.status==='ready'?'good':'amber')+'</div><p>'+esc(jobName(c.job)+' '+c.min+' · '+c.hours+' horas · '+c.text)+'</p>'+(s.used?'<p>Último uso registrado: '+clock(s.used)+'<br>Próximo uso estimado: '+clock(s.due)+'</p>':'<p>Confirma el tiempo disponible en el juego. La API no comunica este contador.</p>')+'<div class="flex">'+(!locked?go('cooldownUse:'+c.id,'Lo he usado ahora','primary'):'')+go('cooldownEdit:'+c.id,'Indicar fecha y hora','text')+(s.used?go('cooldownClear:'+c.id,'Borrar registro','text'):'')+ext(c.url,'Fuente')+'</div></article>'
}
function milestoneCard(m){
 const done=has(m.key),level=levelJob(m.job),locked=level!==null&&level<m.min
 return '<article class="professionMilestone '+(m.critical&&!done?'important ':'')+(done?'finished':'')+'"><div class="flex">'+mark(m.key)+'<div class="body"><h3>'+esc(m.title)+'</h3><div class="flex">'+pill(jobName(m.job)+' '+m.min)+(done?pill('Confirmado','good'):m.critical?pill('PRIORIDAD ALTA','amber'):'')+(locked?pill('Preparar · aún no llegas al nivel','grey'):'')+'</div><p>'+esc(m.description)+'</p><details><summary>Requisitos y dónde conseguirlo</summary><p>'+esc(m.details)+'</p><div class="flex">'+ext(m.url,'Fuente en Forever')+(atlas.recipes.some(r=>r[0]===m.spell)?go('recipe:'+m.spell,'Materiales y cantidades','text'):'')+'</div></details></div>'+go('note:'+m.key,icon('edit',16)+'<span class="sr">Nota</span>','muted')+'</div>'+(plan.notes[m.key]?'<p class="note">'+esc(plan.notes[m.key])+'</p>':'')+'</article>'
}
function priorityProfessionCards(){
 const urgent=professionMilestones().filter(m=>m.critical&&!has(m.key)),cd=visibleCooldowns()
 if(!urgent.length&&!cd.length)return ''
 return '<section class="professionPriority"><div class="title"><h2>No dejes pasar estos desbloqueos</h2><p>Solo para tus profesiones. Las recetas se contrastan con Blizzard; los usos de fabricación se registran a mano.</p></div>'+urgent.map(milestoneCard).join('')+(cd.length?'<h3>Fabricaciones con reutilización</h3><div class="professionCooldowns">'+cd.map(cooldownCard).join('')+'</div>':'')+'</section>'
}
function professionGuideCards(){
 const jobs=activeJobs();if(!jobs.length)return msg(profile?.missing?.includes('professions')||profile?.jobsInfo?.status==='missing'?'Profesiones sin datos: vuelve a sincronizar o indícalas manualmente en Economía.':'Sin profesiones seleccionadas. Al sincronizar aparecerán las guías de tu personaje.')
 return box('Guías de tus profesiones',jobs.map(j=>'<div class="row"><div class="body"><b>'+esc(j.name)+'</b><p>'+esc((levelJob(j.id)??'Nivel sin confirmar')+' · '+(j.kind==='secondary'?'Secundaria':'Principal'))+'</p></div>'+ext(professionGuide(j.id),'Guía de '+j.name)+'</div>').join(''))
}
function professionPanel(){
 const jobs=activeJobs(),manual=manualJobs()!==null,status=manual?'Selección manual de este personaje':profile?.jobsInfo?.status==='missing'||profile?.missing?.includes('professions')?'Blizzard no ha devuelto las profesiones':jobs.length?'Profesiones del perfil de Blizzard':profile?'No hay profesiones confirmadas':'Sincroniza para conocer tus profesiones'
 return box('Profesiones del personaje','<div class="pad"><p>'+esc(status)+'</p>'+(jobs.length?'<div class="professionSummary">'+jobs.map(j=>go('profession:'+j.id,'<b>'+esc(j.name)+'</b><span>'+esc(levelJob(j.id)??'Nivel sin confirmar')+(j.max?' / '+esc(j.max):'')+'</span>','tile')).join('')+'</div>':msg('No se asignan profesiones ni niveles por tu clase.'))+'<div class="flex">'+go('professionManual','Indicar profesiones manualmente','glass')+(manual?go('professionReset','Usar profesiones de Blizzard','text'):'')+'</div></div>')
}
function professionPage(id,withLevelForm=true){
 const j=jobData(id);if(!j)return professionPanel()+msg('Esta profesión no está confirmada para el personaje actual.')
 const level=levelJob(id),list=professionMilestones().filter(m=>m.job===id)
 const form=withLevelForm?'<form id="lvlForm" data-job="'+id+'" class="flex"><input type="number" aria-label="Nivel actual" name="level" required min="1" max="300" value="'+(level??'')+'">'+submit('Usar nivel')+(plan.notes['w'+id]?actionButton('jobreset:'+id,'Usar nivel del perfil','text'):'')+'</form>':''
 return professionPanel()+box('Guía de '+esc(j.name),'<div class="pad"><p>Habilidad actual: '+esc(level??'sin confirmar')+'. '+(j.source==='manual'?'Selección manual.':'Datos de Blizzard.')+'</p>'+form+'<div class="flex">'+ext(professionGuide(id),'Guía de progreso e instructores')+'</div></div>'+list.map(milestoneCard).join(''))+(visibleCooldowns().some(c=>c.job===id)?'<div class="professionCooldowns">'+visibleCooldowns().filter(c=>c.job===id).map(cooldownCard).join('')+'</div>':'')
}
function professionTabs(){const jobs=activeJobs();return ['Subasta','Favoritos','Profesiones',...(hasJob(333)?['Desencantar']:[]),...(jobs.some(j=>atlas.recipes.some(r=>r[1]===j.id))?['Recetas']:[]),...jobs.map(j=>j.name)]}
function editProfessions(){
 const jobs=activeJobs(),primary=jobs.filter(j=>j.kind==='primary').map(j=>j.id),secondary=jobs.filter(j=>j.kind==='secondary').map(j=>j.id),options=Object.entries(professionCatalog).filter(([,p])=>p.kind==='primary')
 const choose=(i)=>'<label>Profesión principal '+(i+1)+'<select name="primary'+i+'"><option value="">Sin profesión</option>'+options.map(([id,p])=>'<option value="'+id+'" '+(Number(id)===primary[i]?'selected':'')+'>'+esc(p.name)+'</option>').join('')+'</select></label>'
 show('Profesiones de este personaje','<p>Usa esta selección si Blizzard no devuelve tus profesiones o necesitas corregirlas. Se guarda solo en este perfil.</p><form id="professionForm">'+choose(0)+choose(1)+'<fieldset><legend>Profesiones secundarias conocidas</legend>'+Object.entries(professionCatalog).filter(([,p])=>p.kind==='secondary').map(([id,p])=>'<label class="professionCheck"><input type="checkbox" name="secondary" value="'+id+'" '+(secondary.includes(Number(id))?'checked':'')+'>'+esc(p.name)+'</label>').join('')+'</fieldset><p class="error" role="alert"></p>'+submit('Guardar profesiones')+'</form>')
}
async function saveProfessions(values){
 const prim=[values.get('primary0'),values.get('primary1')].filter(Boolean).map(Number),secondary=values.getAll('secondary').map(Number)
 if(new Set(prim).size!==prim.length){modal.querySelector('.error').textContent='Elige dos profesiones distintas o deja una vacía.';return false}
 if(prim.some(id=>professionCatalog[id]?.kind!=='primary')||secondary.some(id=>professionCatalog[id]?.kind!=='secondary'))return false
 const ids=[...new Set([...prim,...secondary])]
 if(await save(x=>{x.notes.w9100=JSON.stringify(ids)})){hideDialog();resetList();render();return true}return false
}
function localDateTime(ms){const d=new Date(ms),pad=n=>String(n).padStart(2,'0');return d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate())+'T'+pad(d.getHours())+':'+pad(d.getMinutes())}
function editCooldown(id){const c=visibleCooldowns().find(c=>c.id===Number(id));if(!c)return;const s=cooldownState(c);show('Registrar último uso · '+c.title,'<p>Indica cuándo lo usaste realmente en el juego. Se calcularán '+c.hours+' horas desde esa fecha. El registro es manual y solo de este personaje.</p><form id="cooldownForm" data-cooldown="'+c.id+'"><label>Fecha y hora local<input type="datetime-local" name="used" required max="'+localDateTime(Date.now())+'" value="'+localDateTime(s.used||Date.now())+'"></label><p class="error" role="alert"></p>'+submit('Guardar último uso')+'</form>')}
async function saveCooldown(id,value){const c=visibleCooldowns().find(c=>c.id===Number(id)),used=new Date(value).getTime();if(!c||!Number.isSafeInteger(used)||used<=0||used>Date.now()){modal.querySelector('.error').textContent='Indica una fecha válida que no esté en el futuro.';return false}if(await save(x=>{x.notes[c.key]=String(used)})){hideDialog();return true}return false}
async function professionAction(a,k){
 if(a==='profession'){const id=Number(k);if(jobData(id))navigateTo('economia:'+jobName(id));return true}
 if(a==='professionManual'){editProfessions();return true}
 if(a==='professionReset'){await save(x=>{delete x.notes.w9100});return true}
 if(a==='cooldownEdit'){editCooldown(k);return true}
 if(a==='cooldownUse'||a==='cooldownClear'){const c=visibleCooldowns().find(c=>c.id===Number(k));if(c)await save(x=>{if(a==='cooldownUse')x.notes[c.key]=String(Date.now());else delete x.notes[c.key]});return true}
 return false
}
const classRouteDetails={
 mage:[['r1','Resplandor Arcano y hechizos de grupo','Revisa Resplandor Arcano, los rangos del instructor y los reactivos que realmente necesitas.','Consulta tu libro de hechizos y la guía de tu especialización.'],['q7463','El refresco arcano · agua para el grupo','Biblioteca de La Masacre: recoge la misión antes de ir a por Hydrospawn en el ala este.','La misión permite aprender Conjurar agua de rango 7.'],['q84149','Empezar Hechicero · T0.5','Conserva las piezas de Magister para las entregas. Revisa primero si el conjunto encaja en tu equipo objetivo.','La primera entrega es en Forjaz. La posición de una pieza cambia con los bonus de conjunto.']],
 rogue:[['r940201','Venenos, herramientas y apertura','Comprueba venenos, ganzúas y habilidades de utilidad antes de entrar con tu grupo.','Revisa en la guía activa los venenos adecuados y los requisitos de armas.'],['r940202','Armas para '+ 'tu especialización','Contrasta mano principal y secundaria con la build seleccionada.','Asesinato exige atender a los requisitos de dagas; no copies automáticamente una pareja de otra build.']],
 shaman:[['r940301','Tótems y rangos de apoyo','Revisa tus misiones y habilidades de tótems pendientes y asigna los que necesita el grupo.','La selección cambia entre Elemental, Mejora y Restauración; consulta la guía activa.'],['r940302','Imbuidos y equipo por función','Comprueba arma, escudo o mano izquierda y los imbuidos de la especialización elegida.','Prepara sanación o daño según tu función de hoy.']],
 druid:[['r940401','Formas, resurrección y apoyo','Revisa tus formas, rangos y habilidades de apoyo antes de entrar.','Confirma reactivos de resurrección y acuerda el uso de Estimular con el grupo.'],['r940402','Equipo separado para cada función','Mantén objetivos distintos para Gato, Oso, Equilibrio y Restauración.','El arma de feral se valora por sus bonificaciones para la forma; no solo por su DPS.']],
 warrior:[['r940501','Armas y preparación de combate','Comprueba el entrenamiento de las armas que vas a usar y tus habilidades de postura.','Elige la pareja de armas o arma de dos manos según la guía activa.'],['r940502','Kit de tanque o daño','Prepara escudo y habilidades defensivas si vas a tanquear; revisa tu equipo de daño para la otra función.','Acordad marcas, interrupciones y control de amenaza antes de empezar.']]
}
function raceRouteEntry(){
 const race=profile?.race;if(!race)return null
 const r=norm(race),pvp=buildMode==='pvp';let n=0,text='Consulta las raciales de tu personaje y coloca las activas que utilices en la barra.'
 if(/gnome|gnomo|gnoma/.test(r)){n=1;text=pvp?'Revisa Artista del escape para raíces y ralentizaciones; reserva ¡Eureka! para tu ventana de presión.':'Incluye ¡Eureka! en tu planificación de daño y recursos.'}
 else if(/dwarf|enano|enana/.test(r)){n=2;text='Prepara Forma de piedra como respuesta defensiva y cuenta Precisión del artesano al revisar el golpe.'}
 else if(/human|humano|humana/.test(r)){n=3;text=pvp?'Planifica Voluntad de sobrevivir y Percepción contra aturdimientos y sigilo.':'Revisa tus pasivas raciales de crítico y espíritu al valorar el equipo.'}
 else if(/night elf|elfo de la noche|elfa de la noche|elfo nocturno|elfa nocturna/.test(r)){n=4;text='Revisa Luz de Elune y Fusión de las Sombras; coloca ambas en la barra para usarlas cuando corresponda.'}
 else if(/skyborne|celeste|cielonacido|cielonacida/.test(r)){n=5;text='Revisa Read Leyline y Walk on Air de tu variante de Alianza antes de planificar recursos y desplazamientos.'}
 return {key:'r950'+n,title:'Raciales · '+race,description:text,details:'Comprueba las descripciones actuales en el juego. Fuente: '+professionSources.racials,group:'Raza',url:professionSources.racials}
}
function routeEntries(){
 const entries=plan.tasks.map(t=>({key:t.id,title:t.title,description:'Objetivo personal',details:'',group:'Personales'}))
 entries.push(...professionMilestones().map(m=>({...m,group:'Profesiones'})))
 if(!classInfo())return entries
 // Shared entries preserve old keys only where their meaning is unchanged.
 entries.push(
 {key:'q4182',title:'Comenzar el acceso a Onyxia',description:'Completa La amenaza de los dragonantes y continúa la cadena de Alianza.',details:'Misiones muestra las entregas y el siguiente paso sin confirmar.',group:'Comunes',action:'misiones:Onyxia'},
 {key:'q6502',title:'Conseguir el Amuleto Pirodraco',description:'Entrega la sangre de Drakkisath a Haleh al final de tu acceso a Onyxia.',details:'Confirma que llevas el amuleto cuando vayas a la banda.',group:'Comunes',action:'misiones:Onyxia'},
 {key:'r900001',title:'Revisar talentos y rangos de '+specName(),description:'Contrasta la build seleccionada y aprende los rangos pendientes en el instructor.',details:'Las guías de esta versión siguen tu clase, especialización y objetivo PvE/PvP.',group:'Comunes',action:'guias'},
 {key:'r900002',title:'Revisar Legado y puntos disponibles',description:'Asigna tus puntos a la función que vas a jugar y revisa los desafíos de profesiones.',details:'No se copia el reparto personal del mago ni se presupone cuántos puntos tienes.',group:'Comunes'},
 {key:'r900003',title:'Preparar consumibles y encantamientos',description:'Comprueba comida, pociones y mejoras del equipo adecuadas a tu función.',details:'En la pestaña Banda tienes la revisión de equipo y preparación común.',group:'Comunes',action:'ruta:Banda'},
 {key:'r900004',title:'Elegir la siguiente mazmorra',description:'Compara el botín pendiente y su posición para tu build actual.',details:'El planificador usa el mismo ranking que Equipo.',group:'Comunes',action:'mazmorras'},
 {key:'r12',title:'Revisar tus reales y recompensas',description:'Consulta al vendedor antes de gastar y compara cada recompensa con el equipo objetivo.',details:'Revisa las alternativas por ranura; no todas las compras compensan para tu función.',group:'Comunes',action:'equipo'}
 )
 entries.push(...(classRouteDetails[activeClass()]||[]).map(([key,title,description,details])=>({key,title,description,details,group:'Clase',action:key[0]==='q'?'quest:'+key.slice(1):'guias'})))
 const race=raceRouteEntry();if(race)entries.push(race)
 return entries
}
const routeTasks=()=>routeEntries().map(e=>[e.key,e.title,e.description,e.details])
