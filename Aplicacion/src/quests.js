const zoneLevelOverrides={1:10,12:10,38:20,40:20,10:30,11:30,44:25,33:45,8:45,3:45,4:55,16:55,46:60,28:58,139:60,618:60,490:55,616:60,1377:60,361:55,440:50,47:50,357:50,17:25,331:30,405:40,400:40,51:55,2057:60,2017:60,2557:60,1584:60,1583:60}
function zoneDifficulty(z,qs){const ls=qs.map(q=>q[3]).filter(n=>n>0&&n<=60).sort((a,b)=>a-b);return zoneLevelOverrides[z]??ls[Math.floor((ls.length-1)*.75)]??0}
let zone='',page=0
const questIndex=new Map(atlas.quests.map(q=>[q[0],q]))
const zoneName=z=>atlas.zones[z]||'Otras entregadas'
const qName=id=>byQ(id)?.[1]||questIndex.get(id)?.[1]||'Misión '+id
const matches=(...a)=>!query||norm(a.join(' ')).includes(norm(query.trim()))
const qDone=id=>has('q'+id)
const fullLog=()=>profile?.done?.length&&!profile.missing.includes('quests/completed')
const stateLabels=['Entregada','Pendiente','Bloqueada','Revisar','Sin verificar','Alternativa']
const stateColors=['good','red','amber','grey','grey','grey']
function questState(q){
 if(qDone(q[0]))return 0
 if(q[8].some(qDone))return 5
 if(q[9].match(/[?pe]/)||q[2]===16941||!q[4].length)return 3
 if(q[6].length&&!q[6].some(qDone)||q[7].some(i=>!qDone(i))){
   if(!fullLog())return plan.marks[keyQ(q[0])]===false?1:4
   if(q[6].length&&!q[6].some(i=>questIndex.has(i)||qDone(i))||q[7].some(i=>!questIndex.has(i)&&!qDone(i)))return 3
   return 2
 }
 return fullLog()||plan.marks[keyQ(q[0])]===false?1:4
}
const stateBadge=n=>pill(stateLabels[n],stateColors[n])
const aliasSet=new Set(Object.values(aliases).flat())
function journal(){
 const extra=new Map(profile?.done.filter(([id])=>(!questIndex.has(id)||!isMage()&&questIndex.get(id)[9].includes('c'))&&!aliasSet.has(id))||[])
 return atlas.quests.filter(q=>isMage()||!q[9].includes('c')).concat([...extra].map(([id,n])=>[id,n||'Misión '+id,'extra',0,[],[],[],[],[],'',[],0]))
}
function paged(list,draw,size=8,empty='No hay coincidencias.'){
 if(!list.length)return msg(empty)
 let pages=Math.ceil(list.length/size)
 page=Math.max(0,Math.min(pages-1,page))
 return list.slice(page*size,(page+1)*size).map(draw).join('')+(pages>1?'<div class="pager">'+(page?go('pg:'+(page-1),'Anterior','text'):'')+'<span>'+(page+1)+' de '+pages+' · '+list.length+' resultados</span>'+(page+1<pages?go('pg:'+(page+1),'Siguiente','text'):'')+'</div>':'')
}
function questRow(q){
 let [id,n,z,lv,a]=q
 return '<div class="row">'+mark(keyQ(id))+'<div class="body">'+go('quest:'+id,esc(byQ(id)?.[1]||n),'plain')+'<p>'+(lv>0?'Niv. '+lv+' · ':'')+esc(a[0]||zoneName(z))+(a.length>1?' · '+formatPoint(a):'')+'</p></div>'+stateBadge(questState(q))+'</div>'
}
function historyPage(){
 const groups=new Map(),rows=journal(),done=rows.filter(q=>qDone(q[0])).length
 for(const q of rows){const key=String(q[2]);if(!groups.has(key))groups.set(key,[]);groups.get(key).push(q)}
 const intro='<p class="hint">'+(fullLog()?'En rojo figuran las misiones sin entrega registrada y sin requisitos pendientes conocidos.':'Sin historial de Blizzard, las entregas se confirman a mano. Sin verificar indica que faltan datos.')+' '+(isMage()?'Catálogo de Alianza para mago.':'Catálogo común de Alianza procedente de la versión de mago; las cadenas exclusivas de esta clase están pendientes de ampliar.')+' Incluye alternativas y eventos. Orden por nivel orientativo de zona.</p>'
 if(!zone){
 let a=[...groups].map(([z,qs])=>[z,qs.filter(q=>qDone(q[0])).length,qs.length,qs.filter(q=>questState(q)===1).length,qs]).filter(([z,n,l,r,qs])=> (matches(zoneName(z))||qs.some(q=>matches(q[0],q[1],q[4][0])))&&(filter==='Todo'||filter==='Completas'&&n===l||filter==='Incompletas'&&n<l||filter==='Con progreso'&&n>0)).sort((a,b)=>zoneDifficulty(b[0],b[4])-zoneDifficulty(a[0],a[4])||zoneName(a[0]).localeCompare(zoneName(b[0]),'es'))
 return '<div class="bar"><h2>Por zona · '+done+' / '+rows.length+'</h2>'+search('Zona, misión, PNJ o ID',['Todo','Incompletas','Con progreso','Completas'])+'</div>'+intro+'<div class="tileGrid">'+a.map(([z,n,l,r,qs])=>go('zone:'+z,'<b>'+esc(zoneName(z))+'</b><small>Nivel orientativo '+zoneDifficulty(z,qs)+'</small><span class="between"><span>'+n+' / '+l+' hechas</span>'+(r?pill(r+' pendientes','red'):n===l?pill('Completa','good'):'')+'</span>'+progress(n,l),'tile')).join('')+'</div>'
 }
 let list=groups.get(zone)||[],view=list.filter(q=>matches(q[0],q[1],q[4][0],q[5][0])&&(filter==='Todo'||stateLabels[questState(q)]===filter)).sort((a,b)=>[5,0,1,3,2,4][questState(a)]-[5,0,1,3,2,4][questState(b)]||a[3]-b[3])
 return '<div class="bar">'+go('zones','Todas las zonas','glass')+search('Nombre, PNJ o ID',['Todo',...stateLabels])+'</div>'+box(esc(zoneName(zone))+' · '+list.filter(q=>qDone(q[0])).length+' / '+list.length, view.length?view.map(questRow).join(''):msg('No hay coincidencias.'))+intro
}
const formatPoint=a=>(a[2]/10).toFixed(1)+' · '+(a[3]/10).toFixed(1)
const qRef=id=>questIndex.has(id)?go('quest:'+id,(qDone(id)?'✓ ':'')+esc(qName(id)),'text'):ext('https://www.wowhead.com/forever/es/quest='+id,'Misión '+id)
function questModal(id){
 const q=questIndex.get(id),g=byQ(id)
 if(!q)return show('Entrega registrada',link('quest',id))
 const [,,z,lv,a,b,any,all,other,f,items,next]=q,s=questState(q)
 const place=(name,w)=>w.length?'<div class="between"><span>'+name+' · '+esc(w[0])+(w.length>1?' · '+esc(zoneName(w[1]))+' '+formatPoint(w):'')+'</span>'+'</div>':''
 const refs=(t,ids)=>ids.length?'<div>'+t+'<div class="flex">'+ids.map(qRef).join('')+'</div></div>':''
 show(qName(id),'<div class="between">'+stateBadge(s)+'<small>'+esc(zoneName(z))+' · '+(lv>0?'Nivel '+lv+' · ':'')+'#'+id+'</small></div>'+
 (g?'<p>'+rich(g[3])+'</p>':'')+place('Inicio',a)+place('Entrega',b.length?b:!f.includes('n')?a:[])+
 (s===3?'<p>'+[!a.length?'Inicio sin identificar o mediante objeto':'',z===16941?'Libranza de fabricación':'',f.includes('p')?'Repetible':'',f.includes('e')?'Evento':'',f.includes('?')?'Disponibilidad sujeta a requisitos del personaje':''].filter(Boolean).join(' · ')+'</p>':'')+
 refs('Completa una de estas misiones',any.filter(a=>questIndex.has(a)).length?any.filter(a=>questIndex.has(a)):any)+refs('Requisitos',all)+refs('Alternativas ya entregadas',other.filter(qDone))+
 (items.length?'<div>Objetos de misión<div class="stack">'+items.map(n=>item(n)).join('')+'</div></div>':'')+refs('Continuación',next?[next]:[])+((id===84149||id===84165||id===84181)?'<p>La entrega siguiente exige completar varios pasos. Abre la continuación para ver los requisitos y el lugar.</p>':'')+
 (plan.notes[keyQ(id)]?'<p>'+esc(plan.notes[keyQ(id)])+'</p>':'')+
 '<div class="flex">'+(!completed(id)?go('qmark:'+id,qDone(id)?'Volver a pendiente':'Marcar entregada','primary')+(s===4?go('todo:'+id,'Confirmar pendiente','glass'):''):'')+go('note:q'+id,'Nota','text')+link('quest',id)+'</div>')
}
function questPage(){
 if(tab==='Zonas')return historyPage()
 if(tab==='Clase'&&!classInfo())return classSelectors()+connectEmpty('Selecciona una clase o sincroniza tu personaje para consultar sus misiones.')
 if(tab==='Clase')return box('Misiones de '+esc(className()),'<div class="pad"><p>El catálogo local incluye las misiones generales. Las cadenas exclusivas de esta clase no están completas; consulta la guía de clase y registra tus objetivos personales.</p>'+ext(specGuide(),'Guía de tu clase y build')+' '+go('ruta','Añadir objetivos','glass')+'</div>')
 if(tab==='Otras'&&!isMage())return box('Misiones útiles',chains[3][2].filter(q=>q[0]!==7463).map(([id,name,z,h])=>row(keyQ(id),name,z+' · '+h)).join(''))
 const i=['Onyxia','Hechicero','Ojo de la Bestia','Otras'].indexOf(tab),[title,sub,qs]=chains[i],n=qs.filter(q=>qDone(q[0])).length,first=qs.find(q=>!qDone(q[0]))?.[0]
 return box(esc(title)+' · '+n+' / '+qs.length,'<div class="pad">'+esc(sub)+progress(n,qs.length)+'</div>'+qs.map(([id,name,z,h])=>'<div class="row">'+mark('q'+id)+'<div class="body">'+go('quest:'+id,esc(name),'plain')+' '+(first===id&&i!==3?pill('Siguiente','amber'):'')+'<p>'+esc(z)+' · '+(i===1?['Lleva 20 de oro y 15 muestras de sangre a Deliana.','Completa la cadena de Mux antes de entregar a Deliana.','Supera las pruebas de Anthion y reúne las tres piezas.','Termina las pruebas y vuelve a Deliana.'][qs.findIndex(x=>x[0]===id)]:rich(h))+'</p>'+(i===1?'<div class="stack">'+questIndex.get(id)[10].map(n=>item(n)).join('')+'</div>':'')+(plan.notes['q'+id]?'<p class="note">'+esc(plan.notes['q'+id])+'</p>':'')+'</div>'+go('note:q'+id,icon('edit')+'<span class="sr">Nota</span>','muted')+'</div>').join(''),i<2?ext(i?guideSource.t05:guideSource.ony,'Guía'):'')
}
const ranks=['Odiado','Hostil','Adverso','Neutral','Amistoso','Honorable','Reverenciado','Exaltado']
const repGoals=[
 [529,'Alba Argenta',6,'Scholomance y Stratholme. Prioriza Honorable para la primera fórmula y sigue hasta Reverenciado para la segunda.',[19446,19447]],
 [2819,'Los Observadores',7,'Cavernas del Túmulo. Revisa el anillo en cada rango desde Amistoso. Intendente en Cuna del Invierno, 52.8, 40.4.',[275969,275973,275977,275982]],
 [2765,'Guardianes de Hyjal',6,'Sube en la banda de Hyjal para la segunda pieza artesanal de T1.',[274379]],
 [576,'Fauces de Madera',6,'Sastrería 300. Si compras las hombreras hechas, puedes posponer esta reputación.',[19218]],
 [730,'Guardia Pico Tormenta',7,'Valle de Alterac. Interesa si usas arma de una mano.',[19315]],
 [59,'Hermandad del Torio',5,'Revisa el patrón del intendente en BRD antes de invertir en entregas.',[19219]],
 [609,'Círculo Cenarion',5,'Misiones en Silithus. Objetivo secundario para Encantamiento.',[20733]]
]
const faction=(id,name)=>profile?.reps.find(a=>a.id===id||norm(a.name).includes(norm(name)))
const rankIndex=r=>{const t=[...ranks,'Hated','Hostile','Unfriendly','Neutral','Friendly','Honored','Revered','Exalted'].findIndex(n=>norm(n)===norm(r?.rank));return t>=0?t%8:r?.tier}
const repReady=i=>{const [id,n,g]=repGoals[i];return has('u'+i)||rankIndex(faction(id,n))>=g}
function repPage(){
 if(!classInfo()&&tab!=='Todas')return classSelectors()+connectEmpty('Sincroniza o selecciona una clase para consultar tus objetivos de reputación.')
 if(tab!=='Todas'&&!isMage())return box('Reputaciones de nivel 60',[[529,'Alba Argenta',6,'Scholomance y Stratholme'],[2819,'Los Observadores',7,'Cavernas del Túmulo'],[2765,'Guardianes de Hyjal',6,'Banda de Hyjal'],[730,'Guardia Pico Tormenta',7,'Valle de Alterac'],[576,'Fauces de Madera',5,'Frondavil y Cuna del Invierno']].map(([id,n,g,h])=>{const r=faction(id,n);return '<div class="row"><div class="body"><b>'+esc(n)+'</b><p>'+esc(h)+' · '+esc(r?.rank||'Sin confirmar')+'</p>'+(r?.max?progress(r.value,r.max):'')+'</div>'+pill(r&&rankIndex(r)>=g?'Cumplida':ranks[g],r&&rankIndex(r)>=g?'good':'amber')+'</div>'}).join('')+'<div class="pad">'+ext(bisGuide(),'Consultar recompensas apropiadas a tu especialización')+'</div>')
 if(tab==='Todas')return profile?.reps.length?box('Reputaciones recibidas',paged(profile.reps.filter(r=>matches(r.name)).sort((a,b)=>a.name.localeCompare(b.name)),r=>'<div class="row between">'+esc(r.name)+'<span>'+esc(r.rank)+' · '+esc(r.value??'—')+' / '+esc(r.max??'—')+'</span></div>',10),search('Buscar facción')):connectEmpty('Sincroniza para recibir la lista completa de facciones.')
 const a=repGoals.map((v,i)=>[...v,i]).filter(v=>![0,3,5,6].includes(v[5])||([0,6].includes(v[5])?hasJob(333):hasJob(197))).sort((a,b)=>Number(repReady(a[5]))-Number(repReady(b[5]))||a[5]-b[5])
 return '<p class="hint">Prioridad para mazmorras, banda y profesiones. Marca el objetivo si ya lo alcanzaste. Las metas cumplidas pasan al final.</p>'+box('Objetivos de reputación',a.map(([id,n,g,h,ids,i])=>{
 let r=faction(id,n),t=rankIndex(r),end=repReady(i),autoDone=t>=g
 return '<div class="row rep">'+(autoDone?icon('ok'):mark('u'+i))+'<div class="body"><div class="between"><b>'+esc(n)+'</b>'+pill((end?'Cumplida · ':'Meta · ')+ranks[g],end?'good':'amber')+'</div><p>'+(r?esc(ranks[t]||r.rank)+(r.max?' · '+r.value+' / '+r.max:''):'Rango sin confirmar')+(end?'':i===1&&t<7?' · Próximo anillo en '+ranks[Math.max(4,t+1)]:i===0&&!(t>=5)?' · Primer paso en Honorable':'')+'</p>'+(r?.max&&t<7?progress(r.value,r.max):'')+'<p>'+esc(h)+'</p><details><summary>Recompensas y guía</summary><div class="stack">'+ids.map(n=>item(n)).join('')+(i<4?ext(data.resources[i][4],'Guía de reputación'):'')+'</div></details>'+(plan.notes['u'+i]?'<p class="note">'+esc(plan.notes['u'+i])+'</p>':'')+'</div>'+go('note:u'+i,icon('edit')+'<span class="sr">Nota</span>','muted')+'</div>'
 }).join(''))
}
