// Level 60 Alliance. Curated starting candidates, not a simulator or exhaustive BiS.
const classes={mage:{label:'Mago',specs:{arcane:'Arcano',fire:'Fuego',frost:'Escarcha'},set:'Magister'},rogue:{label:'Pícaro',specs:{assassination:'Asesinato',combat:'Combate',subtlety:'Sutileza'},set:'Oficioscuro'},shaman:{label:'Chamán',specs:{elemental:'Elemental',enhancement:'Mejora',restoration:'Restauración'},set:'Elementos'},druid:{label:'Druida',specs:{balance:'Equilibrio',feral:'Feral · Gato',guardian:'Feral · Oso',restoration:'Restauración'},set:'Corazón salvaje'},warrior:{label:'Guerrero',specs:{arms:'Armas',fury:'Furia',protection:'Protección'},set:'Valor'}}
function detectClass(n){const k=norm(n||'');return ['mage','mago','maga'].includes(k)?'mage':['rogue','picaro','picara'].includes(k)?'rogue':['shaman','chaman','chamana'].includes(k)?'shaman':['druid','druida'].includes(k)?'druid':['warrior','guerrero','guerrera'].includes(k)?'warrior':''}
const activeClass=()=>profile?.className?detectClass(profile.className)||'unsupported':classes[plan.notes.w30]?plan.notes.w30:''
const classInfo=()=>classes[activeClass()]
const className=()=>classInfo()?.label||profile?.className||'Sin clase seleccionada'
const activeSpec=()=>{const specs=classInfo()?.specs||{};const saved=plan.notes.w31;const raw=norm(profile?.spec||'');const detected=activeClass()==='druid'&&['feral combat','combate feral','feral','feral combat (cat)'].includes(raw)?'feral':activeClass()==='druid'&&['guardian','feral tank','oso'].includes(raw)?'guardian':Object.keys(specs).find(k=>[k,norm(specs[k])].includes(raw));return Object.hasOwn(specs,saved)?saved:detected||(!profile?Object.keys(specs)[0]:'')||''}
const specName=()=>classInfo()?.specs[activeSpec()]||'Sin especialización'
const isMage=()=>activeClass()==='mage'
const supported=()=>!!classInfo()&&!!activeSpec()&&(!profile?.level||profile.level===60)&&(!profile?.faction||['alliance','alianza'].includes(norm(profile.faction)))
const originalMage=()=>isMage()&&activeSpec()==='arcane'&&buildMode==='pre'
// Enlaces comprobados el 23/12/2026. Se mapean las excepciones de rol: Oso
// es Feral Tank en Forever, no Guardian de Retail. No se fabrican parámetros
// de filtrado que la web de destino no aplique.
const guideSpecs={mage:['arcane','fire','frost'],rogue:['assassination','combat','subtlety'],shaman:['elemental','enhancement','restoration'],druid:['balance','feral','guardian','restoration'],warrior:['arms','fury','protection']}
const guideCatalog=Object.fromEntries(Object.entries(guideSpecs).map(([cls,specs])=>[cls,Object.fromEntries(specs.map(spec=>{
 const pvpSpec=cls==='druid'&&spec==='guardian'?'feral-tank':spec
 const bisPath=cls==='druid'&&['feral','guardian'].includes(spec)?'feral/bis-gear-'+(spec==='guardian'?'tank':'dps'):spec+'/bis-gear'
 return [spec,{pve:'https://www.zockify.com/forever/'+cls+'/'+spec+'/',bis:'https://www.wowhead.com/forever/guide/classes/'+cls+'/'+bisPath,pvp:'https://foreverbattlegrounds.com/classes/'+cls+'/'+pvpSpec+'/',pvpGear:'https://foreverbattlegrounds.com/gearing/'+cls+'/'+pvpSpec+'/',checked:'2026-12-23'}]
}))]))
const currentGuides=()=>guideCatalog[activeClass()]?.[activeSpec()]
const specGuide=()=>currentGuides()?.pve||'https://www.zockify.com/forever/'
const bisGuide=()=>currentGuides()?.bis||'https://www.wowhead.com/forever'
const pvpGuide=()=>currentGuides()?.pvpGear||'https://foreverbattlegrounds.com/gearing/'
const pvpBuild=()=>currentGuides()?.pvp||'https://foreverbattlegrounds.com/classes/'
const priority={arcane:['Poder con hechizos, intelecto, golpe y crítico','Aguante, poder con hechizos, intelecto'],fire:['Golpe, crítico y poder con hechizos de fuego','Aguante, poder con hechizos, crítico'],frost:['Golpe, crítico y poder con hechizos de escarcha','Aguante, poder con hechizos y control'],assassination:['Dos dagas, crítico, golpe, agilidad y pericia','Dos dagas, golpe, agilidad, crítico, aguante'],combat:['Daño de arma, golpe, crítico, agilidad y pericia','Daño de arma, golpe, agilidad, aguante'],subtlety:['Crítico, golpe, agilidad; daño de arma','Daga principal, golpe, agilidad, aguante'],elemental:['Poder con hechizos de naturaleza, golpe, crítico','Poder con hechizos, aguante, crítico'],enhancement:['Arma a dos manos, fuerza, crítico y poder con hechizos','Daño de arma, fuerza, aguante, crítico'],restoration:['Sanación, intelecto, maná por 5 s y crítico','Sanación, aguante, maná por 5 s, intelecto']}
const specTips={arcane:'Gestiona el maná y los procs de misiles.',fire:'Aprovecha los críticos y el daño sostenido de fuego.',frost:'Prioriza control y críticos de escarcha.',assassination:'Mutilar exige dos dagas. Mantén tus venenos y aprovecha Shank.',combat:'Elige armas de daño elevado; ajusta la mano secundaria y los remates.',subtlety:'Combina Hemorragia, sangrados y Death Mark; para JcJ prioriza control.',elemental:'Usa relámpagos y daño de naturaleza a distancia; conserva maná.',enhancement:'Arma a dos manos, Stormstrike y Maelstrom Weapon.',restoration:'Prioriza la sanación y adapta tus hechizos al daño del grupo.'}
Object.assign(priority,{balance:['Poder con hechizos, golpe, crítico, intelecto','Aguante, poder con hechizos, intelecto, crítico'],feral:['Agilidad, fuerza, golpe, crítico, poder de ataque feral','Aguante, agilidad, fuerza, golpe, movilidad'],guardian:['Armadura, aguante, esquiva, defensa y amenaza','Armadura, aguante, movilidad y supervivencia'],arms:['Daño de arma a dos manos, fuerza, golpe, crítico','Daño de arma a dos manos, aguante, fuerza, crítico'],fury:['Daño de ambas armas, golpe, fuerza, crítico y pericia','Aguante, daño de arma, fuerza, crítico'],protection:['Armadura, aguante, defensa, bloqueo, esquiva y amenaza','Aguante, armadura, bloqueo, control']})
Object.assign(specTips,{balance:'Mantén tus efectos de naturaleza y arcano; controla maná y procs.',feral:'Compara el arma con la guía de Forever: su daño también escala en las formas. Gestiona energía, sangrados y puntos de combo.',guardian:'En oso prioriza armadura, mitigación y amenaza. No usa escudo; es el perfil de tanque de la rama Feral.',arms:'Arma de dos manos; prioriza golpes potentes y gestiona ira.',fury:'Dos armas de una mano; equilibra golpe, críticos y generación de ira.',protection:'Arma de una mano y escudo; combina mitigación y amenaza según el encuentro.'})
const specPriority=()=>activeSpec()==='restoration'&&activeClass()==='druid'?(buildMode==='pvp'?'Sanación, aguante, intelecto, espíritu y supervivencia':'Sanación, espíritu, intelecto y regeneración de maná'):(priority[activeSpec()]?.[buildMode==='pvp'?1:0]||'Elige una especialización para ver sus prioridades.')
function specTip(){
 if(activeSpec()==='restoration')return activeClass()==='druid'?'Combina Rejuvenecimiento y Recrecimiento con Alivio presto; anticipa el daño de grupo para Crecimiento salvaje.':'Mantén Escudo de agua y combina Mareas Vivas con Sanación en cadena según el grupo.'
 return specTips[activeSpec()]||'Selecciona tu especialización.'
}
function eligibleGear(id,mode=buildMode){
 const rule=gearPlanData.itemRules?.[id];if(!rule)return true
 const cls=activeClass(),allowedArmor={mage:0,rogue:1,druid:1,shaman:2,warrior:3},armor=['Cloth','Leather','Mail','Plate'].indexOf(rule.armor)
 if(rule.classes?.length&&!rule.classes.includes(cls))return false
 if(armor>=0&&armor>allowedArmor[cls])return false
 // El ámbito de esta versión sigue siendo Alianza, también al planificar a mano.
 if(rule.faction&&norm(rule.faction)!==norm('Alliance'))return false
 if(mode==='pre'&&rule.phase==='raid')return false
 return true
}
const specCandidates=(i,mode=buildMode)=>{
 if(!supported())return []
 const config=gearPlans[activeClass()]?.[activeSpec()];if(!config)return []
 const pre=config.pre[i]||[], raid=config.raid[i]||[],pvp=config.pvp[i]||[]
 const ids=mode==='bis'?[...raid,...pre]:mode==='pvp'?[...pvp,...pre]:pre
 return [...new Set(ids)].filter(id=>{const type=atlas.items[id]?.[4];return eligibleGear(id,mode)&&type!==undefined&&(i===14?[13,17,21].includes(type):i===15?[13,14,22,23].includes(type):i===16?(isMage()?[26]:['shaman','druid'].includes(activeClass())?[28]:[15,25,26]).includes(type):i===11?type===11:i===13?type===12:slotOf(id)===i)})
}
const selectionTitle=()=>className()+' · '+specName()+' · '+({pre:'PvE · Prebanda',bis:'PvE · Banda',pvp:'PvP'}[buildMode]||'PvE')
function classSelectors(){
 const info=classInfo(),specs=info?[...(!activeSpec()?[['','Selecciona especialización…']]:[]),...Object.entries(info.specs)]:[]
 return '<div class="flex classSelect">'+(!profile?.className?select('classChoice',[['','Selecciona clase…'],...Object.entries(classes).map(([k,v])=>[k,v.label])],activeClass(),'Clase del personaje'):'<span class="pill">'+esc(className())+'</span>')+(info?select('specChoice',specs,activeSpec(),'Especialización')+select('rankMode',[['pre','PvE · Prebanda'],['bis','PvE · Banda'],['pvp','PvP']],buildMode,'Objetivo de equipo'):'')+'</div>'
}
const classSets={mage:magIds,rogue:[16707,16708,16721,16710,16712,16713,16709,16711],druid:[16720,16718,16706,16714,16717,16716,16719,16715],warrior:[16731,16733,16730,16735,16737,16736,16732,16734],shaman:[16667,16669,16666,16671,16672,16673,16668,16670]}
const activeSet=()=>classSets[activeClass()]||[]
const setName=()=>classInfo()?.set||'Conjunto'
function activeGuideRows(){
 const sources=currentGuides();if(!sources)return []
 const cls=activeClass(),spec=activeSpec(),mode=buildMode
 const selected=mode==='pvp'?
  [{kind:'Build',title:specName()+' · Talentos y juego PvP',description:'Build de campos de batalla y funciones de esta especialización.',url:sources.pvp,source:'Forever Battlegrounds'},
   {kind:'Equipo',title:specName()+' · Equipo PvP',description:'Alternativas por ranura. En la guía elige el tramo de nivel 60.',url:sources.pvpGear,source:'Forever Battlegrounds'}]:
  [{kind:'Build',title:specName()+' · Talentos, rotación y consumibles PvE',description:'Guía de la especialización para mazmorras y bandas.',url:sources.pve,source:'Zockify'},
   {kind:'Equipo',title:specName()+' · '+(mode==='bis'?'Equipo de banda':'Equipo de prebanda')+' y alternativas',description:mode==='bis'?'Consulta la sección de banda y las condiciones de conjunto.':'Consulta la sección Pre-Raid y sus alternativas; no exige completar todo el conjunto.',url:sources.bis,source:'Wowhead'}]
 return selected.map(row=>({...row,cls,spec,mode,checked:sources.checked}))
}
function adaptiveGuides(){
 const controls=classSelectors()
 if(!classInfo())return controls+connectEmpty('Sincroniza tu personaje o elige una clase para cargar sus guías.')
 if(!activeSpec())return controls+msg('Blizzard no ha indicado tu especialización. Selecciónala arriba para mostrar las guías adecuadas.')
 if(!supported())return controls+msg('Estas guías de equipo están preparadas para Alianza de nivel 60. Tu perfil se conserva sin modificar.')
 const rows=activeGuideRows().filter(row=>matches(row.title,row.description,row.source))
 return controls+box(esc(selectionTitle()),'<div class="pad"><p>'+esc(specTip())+'</p><p><b>Prioridades:</b> '+esc(specPriority())+'</p><p class="hint">Filtro automático: '+esc(className()+' · '+specName()+' · '+(buildMode==='pvp'?'PvP':buildMode==='bis'?'PvE banda':'PvE prebanda'))+'. Cambia la selección aquí o en Hoy.</p></div>'+
 rows.map(row=>'<div class="row"><div class="body"><b>'+esc(row.title)+'</b><p>'+esc(row.description)+'</p><small>'+esc(row.source)+' · Enlace revisado el 23/12/2026</small></div>'+ext(row.url,'Abrir guía')+'</div>').join('')+(rows.length?'':msg('No hay guías que coincidan con la búsqueda.')),
 search('Buscar en las guías de esta build'))+(tab==='Recursos'?box('Conjuntos de '+esc(className()),'<div class="pad"><p>Referencia de conjuntos y bonificaciones de tu clase. Comprueba los requisitos de la build seleccionada.</p>'+ext('https://www.zockify.com/forever/'+activeClass()+'/sets/','Ver conjuntos de la clase')+'</div>'):'')
}
function adaptiveHome(){
 if(!classInfo())return '<div class="cover neutralCover"><div><small>AZEROTHLAB · WOW FOREVER</small><h1>Tu aventura empieza aquí</h1><p>Sincroniza un personaje para cargar su clase, equipo, profesiones y objetivos.</p><div class="flex">'+go('connect','Sincronizar personaje','primary')+'</div></div></div>'+box('Planificar sin sincronizar','<div class="pad"><p>También puedes elegir una clase para consultar las guías. El equipo y las profesiones seguirán vacíos hasta que los indiques o sincronices.</p>'+classSelectors()+'</div>')
 const targets=preIds(),n=doneN(targets.map(keyI)),label=profile?.level?' · Nivel '+profile.level:' · Plan manual para nivel 60'
 const img=profile?.img?'<img class="profileAvatar" src="'+esc(profile.img)+'" alt="Retrato de '+esc(names())+'">':''
 return '<div class="cover neutralCover"><div>'+img+'<small>ALIANZA · EU NORMAL</small><h1>'+esc(names())+'</h1><p>'+esc(className()+' · '+specName()+label)+'</p>'+classSelectors()+'<div class="flex">'+go('equipo','Ver equipo','primary')+go('personaje','Mi personaje','glass')+'</div></div></div>'+box('Preparación de nivel 60','<div class="pad">'+n+' / '+targets.length+' objetivos confirmados'+progress(n,targets.length)+'</div>'+[['equipo','Comparar equipo'],['misiones:Onyxia','Acceso a Onyxia'],['guias','Build y consumibles'],['ruta','Objetivos personales'],['reputaciones','Reputaciones']].map(([a,t])=>'<div class="row between">'+go(a,t,'plain')+'</div>').join(''))
}
