// Recomendaciones de Arcano para Forever. Cada lista es de la misma ranura.
// Los objetivos de entrada y la ficha de estadísticas son independientes de este orden.
const orderPvE=[
 [226935,22267,18727,16686],
 [22403,12103,14558,13141],
 [226936,18681,22412,16689,11624],
 [272411,18350,11623,12465],
 [14152,18385,16688,18532],
 [226929,18497,13958,16683],
 [226930,13253,18387,16684],
 [18405,272393,11662,16685],
 [226933,13170,16687,11841],
 [226931,22231,11822,16682],
 [272406,22339,22433,12543,18103],
 [22339,22433,12543,18103,272406],
 [272438,13968,12930,22268,13213,276744,270276],
 [13968,12930,22268,13213,276744,270276,272438],
 [22383,13964,18396,17719,13937,18534],
 [19315,22329,18316,221344,19308],
 [13938,22408,18761,275837]
]
const realCost={272411:75,272406:75,272393:100,272438:125}
const lead={
 226935:['Hechicero','T0.5 · Corona de magíster y última entrega de Deliana en Forjaz.'],
 226936:['Hechicero','T0.5 · Manto de magíster y entrega de Anthion.'],
 226929:['Hechicero','T0.5 · Ataduras de magíster y primera entrega de Deliana en Forjaz.'],
 226930:['Hechicero','T0.5 · Guantes de magíster, cadena de Mux y segunda entrega de Deliana.'],
 226933:['Hechicero','T0.5 · Leotardos de magíster y entrega de Anthion.'],
 226931:['Hechicero','T0.5 · Botas de magíster y entrega de Anthion.'],
 22267:['Turbante','UBRS · General Drakkisath.'],18727:['Carmesí','Stratholme · Magistrado Barthilas.'],16686:['Magíster','Scholomance · Maestro oscuro Gandling.'],
 22403:['Conchas','Stratholme vivo · Cañonero jefe Willey.'],12103:['Mystaria','Stratholme vivo · Balnazzar.'],14558:['Lady Maye','Botín de mundo poco frecuente · También en la subasta.'],13141:['Gnarr','UBRS · General Drakkisath.'],
 18681:['Entierro','Scholomance · Jefes de las salas inferiores.'],22412:['Thuzadin','Stratholme no-muerto · Barón Osahendido.'],16689:['Magíster','Scholomance · Ras Levescarcha.'],11624:['Dura','BRD · Alta interrogadora Gerstahn.'],
 272411:['Tejido arcano'],18350:['Amplific.','La Masacre Oeste · Magister Kalendris.'],11623:['Duendes','BRD · Maestro de canes Grebmar.'],12465:['Ocaso','Templo de Atal’Hakkar · Morphaz, Hazzas, Sastrón o Guadañasueños.'],
 14152:['Archimago','Sastrería 295 · Confección propia. Busca el patrón en los pirománticos de LBRS.'],18385:['Perpetua','La Masacre Oeste · Immol’thar.'],16688:['Magíster','UBRS · General Drakkisath.'],18532:['Oleada','La Masacre Norte · Tributo de los ogros.'],
 18497:['Sublimes','La Masacre Norte · Guardias Slip’kik o Mol’dar.'],13958:['Grilletes','LBRS · Recompensa de la misión de Maxwell, en Vigilia de Morgan.'],16683:['Magíster','Botín comerciable de Cumbre de Roca Negra · También en la subasta.'],
 13253:['Poder','LBRS · Intendente Zigris.'],18387:['Chispa','La Masacre Oeste · Tsu’zee, aparición poco frecuente.'],16684:['Magíster','Botín comerciable de Scholomance · También en la subasta.'],
 18405:['Archimago','Sastrería · Encargo a otro sastre o subasta.'],272393:['Cordón'],11662:['Ban’thok','BRD · Ok’thor en la arena. El jefe de la arena varía.'],16685:['Magíster','Botín comerciable de mazmorras de nivel alto · También en la subasta.'],
 13170:['Sudario','LBRS · Alto señor Omokk.'],16687:['Magíster','Stratholme no-muerto · Barón Osahendido.'],11841:['Diseñador','BRD · Finoso Virunegro.'],
 22231:['Kayser','LBRS · Maestro de guerra Voone.'],11822:['Omnitiro','BRD · Señor gólem Argelmach.'],16682:['Magíster','Stratholme · Cantor del bosque Forresten.'],
 272406:['Canalizador'],22339:['Brujería','UBRS · Lord Valthalak, invocación de la cadena T0.5.'],22433:['Mauricio','Scholomance · Maestro oscuro Gandling.'],12543:['Forjaz','BRD · Salva a la princesa y elige este anillo al entregar La sorpresa de la princesa en Forjaz.'],18103:['Reflexión','UBRS · Jefe de Guerra Rend Puño Negro.'],
 272438:['Analizador'],13968:['Ojo','LBRS · Recoge las órdenes de Vermiothalak. En UBRS mata a Drakkisath y elige el Ojo al entregar la misión.'],12930:['Junco','UBRS · Jed Vigía de las Runas, aparición poco frecuente.'],22268:['Emblema','UBRS · General Drakkisath. Especialmente interesante contra dragonantes.'],13213:['Telabrasada','LBRS · Madre Telabrasada.'],276744:['Zarla','Alcaz · Rugellama.'],270276:['Vilrama','Tierras del Interior · Cadena de Picoafilado en Jintha’Alor.'],
 22383:['Hoja sabia','Herrería · Encargo o subasta. Compra opcional.'],13964:['Bruja','Scholomance · Maestro oscuro Gandling. Es una daga de mano principal.'],18396:['Tallador','La Masacre Oeste · Príncipe Tortheldrin.'],17719:['Focal','Maraudon · Manitas Gizlock. Puedes conservarla mientras haces mazmorras.'],13937:['Rector','Scholomance · Maestro oscuro Gandling. Bastón a dos manos.'],18534:['Magi ogro','La Masacre Norte · Cofre del tributo. Bastón a dos manos.'],
 19315:['Therazane','Valle de Alterac · Guardia de Pico Tormenta, Exaltado.'],22329:['Enfoque','Stratholme vivo · Cofre de Jarien y Sothos tras invocar a ambos.'],18316:['Obsidiana','La Masacre Este · Sigue a Pusillín hasta el último combate.'],221344:['Libro','Misión de mago · Una lección sobre escritura.'],19308:['Dominación','Valle de Alterac · Guardia de Pico Tormenta, Exaltado. Solo potencia los hechizos arcanos.'],
 13938:['Pluma','Scholomance · Maestro oscuro Gandling.'],22408:['Ritssyn','Stratholme no-muerto · Barón Osahendido.'],18761:['Olvido','Scholomance · Caballero de la Muerte Atracoscuro, invocación de misión.'],275837:['Lanzavil','Monte Hyjal · Elige la varita al entregar Ahora, la venganza es amarga.'],
 280455:['T1','Guarida de Onyxia · Onyxia.'],278495:['Pacto','Cima Hyjal · El Rey Salvaje.'],280454:['T1','Cima Hyjal · Kathris.'],278270:['Putrefacción','Cima Hyjal · Ancient of Decay.'],280450:['T1','Cima Hyjal · El Rey Salvaje.'],280208:['Rey','Cima Hyjal · Valdrus Blackthorne.'],280451:['T1','Cavernas del Túmulo · Ravus y Darlissa.'],278520:['Lunar','Cima Hyjal · Batallón Perdido en el Tiempo.'],280452:['T1','Cima Hyjal · Tracker Stillwind.'],278395:['Vermis','Cima Hyjal · Nythus the Dreambound.'],278304:['Prisma','Cima Hyjal · Anara Chillwind.'],278229:['Soulrip','Cima Hyjal · Kathris. Bastón a dos manos.'],278226:['Lamentos','Cima Hyjal · Old Gloomlurker.']
}
for(const [id,[,location]] of Object.entries(lead)){
 sources.set(+id,realCost[id]?'Pix Xizzix · Bahía del Botín (28.4, 75.8) · '+realCost[id]+' reales deslustrados de Minahonda.':location)
}
for(const id of [273928,273929,273930,273931,273932,273933,273934,273935,273939])sources.set(id,'Canje de pieza de banda: consulta la guía de Forever para la moneda y el vendedor.')
for(const [id,n] of [[272395,100],[272399,100]])sources.set(id,'Pix Xizzix · Bahía del Botín · '+n+' reales deslustrados de Minahonda.')
sources.set(18404,'Recompensa alternativa de la misión de la cabeza de Onyxia (Alianza).')
sources.set(17075,'Guarida de Onyxia · Onyxia.')
sources.set(226404,'Saquea jefes elegibles de mazmorra. Una vez al día por jefe. Canje en Bahía del Botín con Pix Xizzix, 28.4, 75.8.')
const rankBadge=id=>realCost[id]?realCost[id]+' reales':lead[id]?.[0]||itemName(id)
function rankList(i){
 let ids=specCandidates(i)
 // La otra ranura de cada pareja no puede aportar de nuevo el mismo objeto único.
 if(i>=10&&i<14){
  const other=gearAt(i%2?i-1:i+1)?.id
  ids=ids.filter(id=>id!==other&&!(i>=12&&[272437,272438].includes(other)&&[272437,272438].includes(id)))
  if(i%2&&ids.length>1){const first=specCandidates(i-1).find(id=>id!==gearAt(i)?.id);if(ids[0]===first)ids.push(ids.shift())}
 }
 return [...new Set(ids)]
}
const gearViewKey='azerothlab.gearView'
let gearView='list'
try{if(localStorage.getItem(gearViewKey)==='mosaic')gearView='mosaic'}catch{}
function changeGearView(view){
 if(!['list','mosaic'].includes(view)||view===gearView)return
 gearView=view
 try{localStorage.setItem(gearViewKey,view)}catch{}
 render()
 $('[data-do="gearView:'+view+'"]')?.focus?.({preventScroll:true})
}
function gearViewSelector(){
 return '<div class="viewPicker" role="group" aria-label="Vista de equipo">'+
 [['list','Lista','list'],['mosaic','Mosaico','home']].map(([value,label,symbol])=>
 '<button data-do="gearView:'+value+'" aria-pressed="'+(value===gearView)+'">'+icon(symbol,16)+label+'</button>').join('')+'</div>'
}
// Both views share the same ordered list, slot ownership and comparison actions.
function gearChoiceState(i,id){
 const e=gearAt(i),same=e?.id===id,previous=same&&profile?.equipmentInfo?.retained
 const state=previous?'lastRead':same?'wearing':has(keyI(id))?'collected':''
 const tag=previous?'Última lectura':same?e.manual?'Puesta a mano':'Puesta':state?'La tienes':statusItem(id)
 return {state,tag,worn:state==='wearing',checked:state==='collected'}
}
function emptySlotText(i){
 if(i===15&&itemRaw(gearAt(14)?.id)[4]===17)return 'Arma a dos manos'
 return manualAllowed()?'Sin confirmar':'Sin pieza equipada'
}
function emptyPicksText(i){
 return i===15&&['arms','guardian','feral','enhancement'].includes(activeSpec())?'Esta configuración usa un arma a dos manos.':'No hay alternativas verificadas en esta ranura.'
}
function mosaicIcon(id){
 // A readable fallback for missing, offline or failed icon requests.
 const words=itemName(id).trim().split(/\s+/).filter(w=>w.length>2)
 const initials=words.length>1?words[0][0]+words.at(-1)[0]:itemName(id).slice(0,2)
 return itemIcon(id).replace(/<svg.*?<\/svg>/,()=>'<span class="tileLetters" aria-hidden="true">'+esc(initials.toUpperCase())+'</span>')
}
function mosaicSlot(i){
 const e=gearAt(i),w=e?.id,picks=rankList(i),label=slotLabel(i)
 const changed=profile?.equipmentInfo?.changes?.some(x=>x.i===i)
 const note=profile?.equipmentInfo?.retained?'Última lectura':changed?'Cambio':e?.manual?'Manual':''
 const name=w?itemName(w):emptySlotText(i)
 const current='<button class="tileCurrent" data-mosaic="current" data-slot="'+i+'" data-do="slot:'+i+'" aria-label="'+esc([label,note,name].filter(Boolean).join(' · '))+'">'+
 (w?mosaicIcon(w):'<span class="relic tileEmpty">'+icon(i>=14?'wand':'gear',19)+'</span>')+
 '<span><b>'+esc(label)+'</b><small class="'+(w?quality(w):'')+'">'+esc((note?note+' · ':'')+name)+'</small></span></button>'
 const tiles=picks.map((id,n)=>{
  const {state,tag,worn}=gearChoiceState(i,id)
  const desc=[label,'Opción '+(n+1),itemName(id),gearStage(i,id),tag].join(' · ')
  return '<button class="tilePick '+state+'" data-mosaic="option" data-tip="'+id+'" data-pair="'+i+'" data-do="compare:'+i+':'+id+'" aria-label="'+esc(desc)+'"'+(worn?' aria-current="true"':'')+'>'+
   mosaicIcon(id)+'<span class="tileRank" aria-hidden="true">'+(n+1)+'</span>'+
   (state?'<span class="tileMark">'+icon(worn?'gear':state==='lastRead'?'clock':'ok',12)+'</span>':'')+'</button>'
 }).join('')
 return '<section id="gear-slot-'+i+'" aria-label="'+esc(label)+'" class="tileRow'+(changed?' swapped':'')+'">'+current+
 '<div class="tileStrip">'+(tiles||'<p>'+esc(emptyPicksText(i))+'</p>')+'</div></section>'
}
function mosaicTip(t){
 const current=t.dataset.mosaic==='current',i=Number(current?t.dataset.slot:t.dataset.pair)
 const id=current?gearAt(i)?.id:Number(t.dataset.tip),pos=rankList(i).indexOf(id)+1
 const context=[slotLabel(i),current?profile?.equipmentInfo?.retained?'Última lectura':'Tu equipo':'Opción '+pos,pos?gearStage(i,id):''].filter(Boolean).join(' · ')
 const detail=gearPlanData.itemNotes?.[id]
 return '<div class="tileDetail">'+(id?cardItem(id,context):'<div class="wow"><small>'+esc(context)+'</small><p>'+esc(emptySlotText(i))+'</p></div>')+
 (detail?'<p>'+esc(detail)+'</p>':'')+'</div><div class="tileTipFoot">Pulsa para abrir la comparación completa</div>'
}
let gearSlotFilter='all'
function rankedSlot(i){
 const e=gearAt(i),id=e?.id,changed=profile?.equipmentInfo?.changes?.some(x=>x.i===i)
 const picks=rankList(i)
 const retained=!!profile?.equipmentInfo?.retained
 const position=picks.indexOf(id)+1
 const right=picks.map((choice,n)=>{
  const {state,tag,worn,checked}=gearChoiceState(i,choice)
  const note=gearPlanData.itemNotes?.[choice]
  const stats=itemStatSummary(choice)
  return '<li class="gearChoice '+state+'"><span class="choiceRank" aria-label="Posición '+(n+1)+'">'+(n+1)+'</span><button class="choiceItem"'+(worn?' aria-current="true"':'')+' data-tip="'+choice+'" data-pair="'+i+'" data-do="compare:'+i+':'+choice+'">'+itemIcon(choice)+'<span><b class="'+quality(choice)+'">'+esc(itemName(choice))+'</b><small>'+esc(gearStage(i,choice))+'</small></span></button><div class="choiceInfo">'+(stats?'<p class="choiceStats">'+esc(stats)+'</p>':'<p class="choiceStats">Consulta la ficha para ver las estadísticas.</p>')+'<p class="choiceSource">'+esc(gearSource(choice))+'</p>'+(note?'<p class="choiceCaveat">'+esc(note)+'</p>':'')+'</div><div class="choiceActions">'+pill(tag,worn?'gold':checked?'good':'grey')+go('compare:'+i+':'+choice,'Comparar','text')+'</div></li>'
 }).join('')
 const marker=position&&!retained?'<span class="rankPlace" aria-label="Puesto '+position+' de la lista">Puesta · '+position+'.ª</span>':''
 const name=id?itemName(id):emptySlotText(i)
 return '<section class="slotList'+(changed?' swapped':'')+'" id="gear-slot-'+i+'"><div class="slotHeading"><div><h2>'+esc(slotLabel(i))+'</h2><small>'+picks.length+' opciones · '+esc(selectionTitle())+'</small></div><button class="slotEquipped" data-slot="'+i+'" data-do="slot:'+i+'">'+(id?itemIcon(id):'<span class="relic emptyGear">'+icon(i>=14?'wand':'gear',19)+'</span>')+'<span><small>'+esc(retained?'Última lectura':e?.manual?'Puesta a mano':'Tu equipo')+' '+marker+'</small><b class="'+quality(id)+'">'+esc(name)+'</b></span></button></div>'+(right?'<ol class="gearChoices">'+right+'</ol>':msg(emptyPicksText(i)))+'</section>'
}
function rankBlock(group){
 return group.map(rankedSlot).join('')
}
function showReals(){
 const totals=[['Scholomance',13],['LBRS',10],['Terraza del Modelador',10],['Stratholme · Vivo',8],['Stratholme · No-muerto',7],['Blackmaw Hold',7],['UBRS',6],['Templo de Atal’Hakkar',6],['La Masacre · Oeste',5],['La Masacre · Este',5],['La Masacre · Norte',3]]
 show('Reales de Minahonda','<p>Saquea a los jefes de mazmorra que dan reales. Solo puedes cobrarlos una vez al día por jefe, aunque reinicies la instancia.</p><div class="easyAdvice"><b>Pix Xizzix · Bahía del Botín · /way 28.4 75.8</b><p>Recoge también su misión semanal antes de salir a las mazmorras.</p>'+ext('https://www.wowhead.com/forever/es/npc=227853','Ver a Pix en el mapa')+'</div>'+
 [272411,272406,272393,272438].map(id=>'<div class="between realLine">'+item(id)+'<b>'+realCost[id]+'</b></div>').join('')+'<h2>Reales por recorrido completo</h2><p>Son cantidades orientativas. Si os saltáis jefes o ya los has saqueado hoy, obtendrás menos.</p>'+
 totals.map(([z,n])=>'<div class="between realLine"><span>'+z+'</span><b>'+n+'</b></div>').join('')+'<p>En La Masacre Oeste dan uno cada uno Tendris, Kalendris, Illyanna, Immol’thar y el príncipe Tortheldrin.</p>'+ext('https://www.method.gg/wow-forever/tarnished-undermine-reals-in-wow-forever-how-to-farm-them-and-all-items','Method · Detalle por jefe'))
}
function equipment(){
 if(!supported())return '<div class="equipTitle"><h1>Equipo</h1>'+gearViewSelector()+classSelectors()+'</div>'+msg(!classInfo()&&!profile?.className?'Elige una clase o sincroniza tu personaje para ver el equipo.':classInfo()&&!activeSpec()?'Elige una especialización para ver las piezas de tu clase.':'Recomendaciones disponibles para Mago, Pícaro, Chamán, Druida y Guerrero de Alianza nivel 60.')
 const ids=preIds(),covered=doneN(ids.map(keyI))
 const heading='<div class="equipTitle"><h1>Equipo</h1>'+gearViewSelector()+classSelectors()+'</div>'
 const all=Array.from({length:17},(_,i)=>i),shown=all.filter(i=>gearSlotFilter==='all'||String(i)===gearSlotFilter)
 const mosaic=gearView==='mosaic'
 const controls='<div class="bar equipBar equipTools"><label>Ranura '+select('gearSlotFilter',[['all','Todas las ranuras'],...all.map(i=>[i,slotLabel(i)])],gearSlotFilter,'Filtrar ranura')+'</label>'+
 '<div class="flex rankActions">'+go('reals','Reales de Minahonda','text')+go('easyRoute','Objetivos · '+covered+'/'+ids.length,'glass')+go('mazmorras','Planificar farmeo','glass')+'</div></div>'
 const table=mosaic?'<div class="tileBoard">'+shown.map(mosaicSlot).join('')+'</div>':'<div class="gearList">'+rankBlock(shown)+'</div>'
 const legend='<div class="equipmentLegend"><span class="keyWorn">'+icon('gear',15)+' Puesta</span><span class="keyOwned">'+icon('ok',15)+' La tienes</span>'+
 (profile?.equipmentInfo?.retained?'<span>'+icon('clock',14)+' Última lectura</span>':'')+
 '<span class="equipmentHint">'+(mosaic?'Pasa el ratón para ver la ficha. Pulsa para comparar.':'Orden orientativo por ranura. Pulsa para comparar.')+'</span>'+
 go('rankingInfo','Criterios','text')+(profile?go('personaje','Estadísticas','text'):go('connect','Cargar equipo','text'))+'</div>'
 const source='<details class="equipmentMore"><summary>'+esc(selectionTitle())+' · Prioridades y fuentes</summary><p>'+esc(specPriority())+' · '+ext(buildMode==='pvp'?pvpGuide():bisGuide(),'Guía completa de Forever')+'</p>'+
 recommendationSummary()+gearReviewPanel()+'</details>'
 return heading+controls+gearStatus()+source+legend+table
}
function showRankingInfo(){
 show('Cómo se ordena el equipo','<p>Cada ranura muestra tu pieza y todas las alternativas del catálogo para '+esc(selectionTitle())+'. Las posiciones corresponden a esta selección y fase. Las marcas son independientes por personaje.</p><p>Las guías sirven de referencia para corregir y ampliar las listas. El color de rareza y el nivel de objeto no deciden por sí solos el orden. Un conjunto, el límite de golpe, el enemigo o una activación pueden cambiar cuál te conviene. Las listas no calculan el DPS de tu personaje.</p><p>En anillos y alhajas se tiene en cuenta la otra ranura de la pareja. Un arma de dos manos se debe comparar con el conjunto de ambas manos.</p><p>La ficha compara datos disponibles y señala los datos parciales. No convierte daño de una escuela en poder mágico general ni asigna puntos de mejora inventados.</p><p>Prioridades: '+esc(specPriority())+'</p>'+ext(buildMode==='pvp'?pvpGuide():bisGuide(),'Guía de la selección actual'))
}
function acquisition(i,id){
 const farmLinks=(gearPlanData.acquisition[id]||[]).map(x=>go('farm:'+x.run,'Ver botín de '+esc(gearPlanData.instances[x.run][0]),'glass')).join('')
 if(!originalMage())return id?'<div class="easyAdvice"><b>'+esc(gearStage(i,id))+'</b><p>'+esc(gearSource(id))+'</p><div class="flex">'+farmLinks+link('item',id)+'</div></div>':''
 const source=sources.get(id)
 if(!source)return ''
 let path=''
 if(realCost[id]||id===226404)path=go('reals','Cómo conseguir los reales','glass')
 else if(id===13968)path=go('misiones:Ojo de la Bestia','Ver cadena','text')
 else if(id===12543)path=go('quest:4363','Ver misión','text')
 else if(id===275837)path=link('quest',96322)
 else if(source.startsWith('T0.5'))path=go('misiones:Hechicero','Ver cadena de Hechicero','text')
 else {
  const idx=runs.findIndex(r=>source.startsWith(r[0]))
  if(idx>=0)path=go('run:'+idx,'Ver mazmorra','text')
 }
 const note=id===22383?'Si prefieres ahorrar, conserva la Espada focal de inventor y compara la daga de Gandling o el Tallador de mentes del príncipe Tortheldrin.':id===13964&&gearAt(i)?.id===17719?'Con esta daga ganas 12 de poder con hechizos, 8 de intelecto y 4 de penetración, pero pierdes 1 % de crítico.':id===18316&&gearAt(i)?.id===221344?'El adorno cambia 1 de poder con hechizos por 0,5 % de crítico. Tu libro también es válido para empezar.':id===easyIds[i]?easyHints[i]:''
 return note||path||farmLinks?'<div class="easyAdvice">'+(note?'<p>'+esc(note)+'</p>':'')+(farmLinks||path)+'</div>':''
}
