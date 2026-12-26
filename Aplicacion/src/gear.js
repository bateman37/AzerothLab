const invSlots=[1,2,3,16,5,9,10,6,7,8,11,11,12,12,13,23,26]
const statsLabels=['Poder con hechizos','Intelecto','Aguante','Espíritu','Crítico %','Golpe %','Penetración','Armadura']
const sources=new Map([[17719,'Maraudon · Manitas Gizlock'],[221344,'Misión de mago'],[276744,'Alcaz · Rugellama'],...data.loot.map(([id,n,z,b])=>[id,z+' · '+b]),...mag.map(([id,n,s])=>[id,s]),...pre.concat(bis).filter(Boolean).map(([id,n,s])=>[id,s])])
const slotOf=id=>{let i=atlas.items[id]?.[4];return invSlots.indexOf(({20:5,17:13,21:13,15:26,14:23,22:23,25:26,28:26})[i]||i)}
const slotLabel=i=>i===16?(['rogue','warrior'].includes(activeClass())?'A distancia':activeClass()==='shaman'?'Tótem':activeClass()==='druid'?'Ídolo':'Varita'):slots[i]
const itemRaw=id=>atlas.items[id]||[]
const manualGear=i=>Number(plan.notes['w'+(600+i)])||0
const mainSlot=i=>lookupSlot(profile?.eq,i)
const manualAllowed=()=>!profile||(!profile.eq.length&&profile.missing.includes('equipment'))
const gearAt=i=>mainSlot(i)||(manualAllowed()&&manualGear(i)?{id:manualGear(i),manual:true,ench:[],stats:[]}:null)
const manualOn=id=>types.some((_,i)=>gearAt(i)?.manual&&gearAt(i).id===+id)
const tip=id=>book.tips[id]||{}
const eqId=id=>profile?.eq.find(x=>x.id===+id)
const itemName=id=>eqId(id)?.name||({272411:'Capa de tejido Arcano',272393:'Cordón de mago'})[id]||itemRaw(id)[0]||tip(id).name||allItems.get(+id)?.[1]||'Objeto '+id
const quality=id=>'q'+(tip(id).q??itemRaw(id)[1]??1)
const statusItem=id=>own(+id)?(manualOn(id)?'Puesto a mano':profile?.equipmentInfo?.retained?'Lectura anterior':'Equipado'):plan.marks[keyI(id)]?'Lo tengo':plan.marks[keyI(id)]===false?'Me falta':'Sin confirmar'
const markedEquipped=id=>!!(own(+id)&&!profile?.equipmentInfo?.retained)
const badge=id=>pill(statusItem(id),markedEquipped(id)?'equippedPill':profile?.equipmentInfo?.retained&&eqId(id)?'grey':has(keyI(id))?'good':plan.marks[keyI(id)]===false?'red':'grey')
const pendingIcons=new Map()
function loadItem(id){
 if(!id||(book.tips[id]&&!book.tips[id].partial)||pendingIcons.has(id))return pendingIcons.get(id)
 const req=request('item?id='+Number(id)).then(d=>{if(d.name)book.tips[id]={...d,live:true}}).catch(()=>{}).finally(()=>pendingIcons.delete(id))
 pendingIcons.set(id,req);return req
}
async function loadGear(){const p=profile,queue=p.eq.map(x=>x.id);await Promise.all([1,2,3].map(async()=>{while(queue.length&&profile===p)await loadItem(queue.shift())}));if(profile===p&&section==='equipo'&&!modal.open)render()}
function itemIcon(id){
 const i=tip(id).icon||itemRaw(id)[2],src=book.icons[i]?'data:image/jpeg;base64,'+book.icons[i]:typeof i==='string'&&/^[a-zA-Z_0-9-]+$/.test(i)?'https://wow.zamimg.com/images/wow/icons/large/'+i.toLowerCase()+'.jpg':''
 return '<span class="relic '+quality(id)+'">'+icon(slotOf(id)===14?'wand':'crystal',20)+(src?'<img alt="" src="'+src+'">':'')+'</span>'
}
function item(id,title='',compact=false){
 if(!id)return ''
 return '<button class="item '+quality(id)+(markedEquipped(id)?' markedEquipped':'')+'" data-do="item:'+Number(id)+'" data-tip="'+Number(id)+'">'+(compact?'':itemIcon(id))+'<span>'+esc(title||itemName(id))+'</span>'+badge(id)+'</button>'
}
const wordItems=[...allItems.values()].map(([id,name])=>[name,id]).concat([[ 'Escrito sobre Resplandor Arcano',18600],['Comisión del Alba Argenta',12846],['Amuleto Pirodraco',16309],['aceite de zahorí',20750],['partículas arcanas',17020],['Laúd encantado',279976],['Pozo de maná',279956],['Cuenco con pescado',279967],['muestras de sangre de Cuna del Invierno',21928],['Ojo de la Bestia',13968],['Runa del Alba',19812],['ataduras',16683],['Cordón de mago',272393],['Reales',226404],['sello de Ascensión',12344],['Vaina de semilla reanimadora',274379],['Rousing Seed Pod',274379]])
for(const id of [275969,275973,275977,275982,272393,274379,279976,279956,279967])if(!sources.has(id))sources.set(id,({275969:'Los Observadores · Amistoso',275973:'Los Observadores · Honorable',275977:'Los Observadores · Reverenciado',275982:'Los Observadores · Exaltado',272393:'Pix Xizzix · 100 reales',274379:'Guardianes de Hyjal · Reverenciado'})[id]||'Campamento')
const wordMap=new Map(wordItems.map(([n,id])=>[norm(n),id]))
const wordRegex=new RegExp('('+[...wordMap.keys()].sort((a,b)=>b.length-a.length).map(x=>x.replace(/[.*+?^\${}()|[\]\\]/g,'\\$&')).join('|')+')','gi')
function rich(s){
 let start=0,out='';s=String(s||'')
 for(const m of norm(s).matchAll(wordRegex)){out+=esc(s.slice(start,m.index))+item(wordMap.get(m[0]),s.slice(m.index,m.index+m[0].length),true);start=m.index+m[0].length}
 return out+esc(s.slice(start))
}
function cardItem(id,label=''){
 if(!id)return '<div class="wow"><small>'+esc(label)+'</small><p>Sin pieza confirmada</p></div>'
 const t=tip(id),e=eqId(id),raw=itemRaw(id),lvl=e?.ilvl||t.lv||raw[3],need=t.min||raw[8],s=slotOf(id),facts=Object.entries(itemStats(id)).filter(([,v])=>v),display=facts.length?facts:e?.stats||[]
 return '<div class="wow">'+(label?'<small>'+esc(label)+'</small>':'')+'<div class="flex">'+itemIcon(id)+'<strong class="'+quality(id)+'">'+esc(itemName(id))+'</strong></div>'+badge(id)+(lvl?' <span class="gold">Nivel de objeto '+esc(lvl)+'</span>':'')+
 '<div>'+esc(t.bound)+'</div><div>'+esc(raw[4]===17?'Dos manos':(slotLabel(s)||'').replace(/ [12]$/,''))+'</div>'+
 display.map(([n,v])=>'<div>+'+esc(v)+' '+esc(n)+'</div>').join('')+(t.partial?'<small>Ficha parcial contrastada · '+esc(t.checkedAt||'')+' · consulta datos actuales</small>':'')+
 (need?'<div>Nivel necesario '+esc(need)+'</div>':'')+
 (e?.ench||[]).map(a=>'<div class="ice">'+esc(a)+'</div>').join('')+
 (t.effects||[]).map(a=>'<div class="lime">'+esc(a)+'</div>').join('')+
 (t.set?'<div class="gold">'+esc(t.set)+'</div>'+(t.setBonuses||[]).map(b=>'<div class="setBonus">('+b.pieces+') '+esc(b.text)+'</div>').join(''):'')+
 (sources.has(id)?'<p>'+esc(sources.get(id))+'</p>':'')+
 (minPrice(id)?'<p>Subasta · '+money(minPrice(id))+'</p>':'')+
 (raw[5]?'<p>Venta · '+money(raw[5])+'</p>':'')+
 (!t.name&&!e?.stats?.length?'<small>Ficha básica · #'+id+'</small>':'')+'</div>'
}
let buildMode='pre',focusSlot=0
const alternatives=i=>rankList(i)
function target(i){
 if(i===15&&itemRaw(rankList(14)[0])[4]===17)return undefined
 return rankList(i)[0]
}
function itemStats(id){
 const t=tip(id),out={}
 for(const name of t.knownStats||[])out[name]=0
 for(const [i,v] of (t.stats||[]).entries())if(Number.isFinite(v)&&(!t.partial||v))out[statsLabels[i]]=v
 for(const [n,v] of t.attrs||[])if(Number.isFinite(v))out[({'Maná/5 s':'Maná cada 5 s','Daño con hechizos':'Poder con hechizos'})[n]||n]=v
 return out
}
function itemStatSummary(id){
 const s=itemStats(id),r=roleType(),order=r==='physical'?['DPS del arma','Poder de ataque','Agilidad','Fuerza','Golpe %','Crítico %','Aguante']:r==='tank'?['Armadura','Aguante','Agilidad','Fuerza','DPS del arma']:r==='heal'?['Sanación','Poder con hechizos','Maná cada 5 s','Intelecto','Espíritu','Crítico %']:['Poder con hechizos','Daño Arcano','Daño Fuego','Daño Escarcha','Daño Naturaleza','Golpe %','Crítico %','Intelecto','Maná cada 5 s']
 return order.filter(k=>s[k]).slice(0,5).map(k=>(k==='DPS del arma'?'':'+')+s[k]+' '+k).join(' · ')
}
function setImpact(i,id){
 const old=gearAt(i)?.id
 const uncertain=[0,2,4,5,6,7,8,9].some(slot=>{const k=gearAt(slot)?.id;return k&&tip(k).schemaVersion!==2})||tip(id).partial
 const sets=[...new Map([old,id].map(k=>tip(k)).filter(t=>t.set).map(t=>[t.setId||t.set,t])).values()]
 if(!sets.length)return ''
 const lines=sets.map(t=>{
  const belongs=k=>k&&(t.setItems?.includes(k)||t.setId&&tip(k).setId===t.setId||tip(k).set===t.set)
  const before=types.reduce((n,_,slot)=>n+Number(!!belongs(gearAt(slot)?.id)),0),after=before-Number(!!belongs(old))+Number(!!belongs(id))
  const changes=(t.setBonuses||[]).filter(b=>(before>=b.pieces)!==(after>=b.pieces))
  return '<div class="setComparison"><b>'+esc(t.set)+' · '+before+' → '+after+' piezas '+(uncertain?'identificadas':'equipadas')+'</b>'+(uncertain?'<p>Recuento parcial: faltan fichas completas para confirmar todos los bonus del conjunto. Compruébalos en el juego.</p>':'')+(uncertain?[]:changes).map(b=>'<p class="'+(after>=b.pieces?'lime':'setLoss')+'">'+(after>=b.pieces?'Activas':'Pierdes')+' el bonus de '+b.pieces+' piezas: '+esc(b.text)+'</p>').join('')+(!t.setBonuses?.length?'<p>Comprueba el bonus del conjunto en el juego; falta su ficha detallada.</p>':'')+'</div>'
 }).join('')
 return '<div class="setReview">'+lines+'<small>Se cuentan las piezas equipadas confirmadas; los objetos guardados o marcados en bolsas no activan bonus.</small></div>'
}
function difference(i,id){
 const old=gearAt(i)?.id
 if(!old||!id||id===old)return ''
 let advice=''
 if(i===12||i===13)advice='<p>Los usos, activaciones y condiciones del enemigo pueden decidir entre estas alhajas.</p>'
 if(i>=14&&i<=15&&[old,id,gearAt(14)?.id].some(a=>itemRaw(a)[4]===17))return '<p>Compara ambas manos en conjunto: un arma a dos manos sustituye al arma principal y a la pieza de la mano izquierda.</p>'+setImpact(i,id)
 const a=itemStats(old),b=itemStats(id)
 const diff=Object.keys(b).filter(k=>Object.hasOwn(a,k)&&a[k]!==b[k]&&k!=='Velocidad del arma').map(k=>{const n=Math.round((b[k]-a[k])*100)/100;return pill((n>0?'+':'')+n+' '+k,n>0?'good':'red')})
 return (diff.length?'<div class="flex delta">'+diff.join('')+'</div>':'<p>No hay diferencias numéricas comparables en las fichas disponibles.</p>')+setImpact(i,id)+advice+'<p>Las cifras describen el cambio, sin predecir tu daño, sanación o supervivencia. El poder de una escuela se muestra por separado; los bonus de conjunto y el límite de golpe pueden cambiar la elección.</p>'
}
function compareTarget(i){
 const options=rankList(i)
 if(i===15&&!target(i)&&!gearAt(i))return undefined
 return options.find(id=>id!==gearAt(i)?.id)||options[0]
}
function compare(i,id){
 if(!id)id=compareTarget(i)
 return '<div class="twins">'+cardItem(gearAt(i)?.id,profile?.equipmentInfo?.retained?'Última lectura válida':'Llevas puesto')+(id?cardItem(id,gearAt(i)?.id===id?'Objetivo equipado':rankList(i).includes(id)?'Opción '+(rankList(i).indexOf(id)+1)+' · '+slotLabel(i):'Alternativa para comparar'):'<div class="wow">Sin alternativa en el catálogo para esta ranura.</div>')+'</div>'+difference(i,id)
}
function slotModal(i,id,again=false){
 if(!id)id=compareTarget(i)
 focusSlot=i
 show(slotLabel(i),compare(i,id)+acquisition(i,id)+'<div class="flex">'+(id?go('item:'+id,'Ver objeto y marcar','primary'):'')+(manualAllowed()?((id?go('wear:'+i+':'+id,'Lo llevo puesto','glass'):'')+(manualGear(i)?go('unwear:'+i,'Vaciar ranura','text'):'')+go('connect','Ver mi equipo real','text')):'')+'</div>'+(enchantHint(i)?'<div class="easyAdvice"><b>Encantamiento orientativo</b><p>'+esc(enchantHint(i))+'</p>'+ext(specGuide(),'Ver recomendaciones exactas de la build')+'</div>':'')+(alternatives(i).some(a=>a!==id)?'<h2>Otras opciones ('+alternatives(i).filter(a=>a!==id).length+')</h2>':'')+alternatives(i).filter(a=>a!==id).map(a=>'<div class="row gearAlternative"><div class="body">'+item(a)+'<small>'+esc('#'+(rankList(i).indexOf(a)+1)+' de '+rankList(i).length+' · '+gearStage(i,a)+' · '+gearSource(a))+'</small></div>'+go('compare:'+i+':'+a,'Comparar','text')+'</div>').join('')+'<small>Posición dentro del catálogo para esta build y fase. Consulta las condiciones de conjunto y obtención.</small>')
 modal.dataset.current='slot-'+i+'-'+(id||0)
 if(!again){const current=modal.dataset.current;Promise.all([id,gearAt(i)?.id].filter(Boolean).map(k=>loadItem(k))).then(()=>{if(modal.open&&modal.dataset.current===current)slotModal(i,id,true)})}
}
function itemModal(id,again=false){
 let r=atlas.recipes.find(t=>t[6]===id||t[8]===id),s=slotOf(id),q=data.loot.find(a=>a[0]===id)
 show('Ficha de objeto',cardItem(id)+(q?'<p>'+esc(q.slice(2).join(' · '))+'</p>':'')+'<div class="flex">'+(own(id)?'':go('have:'+id,has(keyI(id))?'Marcar que me falta':'Lo tengo','primary')+(plan.marks[keyI(id)]===undefined?go('lack:'+id,'Me falta','glass'):go('clear:'+id,'Sin confirmar','glass')))+go('fav:'+id,icon('star',16)+(has('f'+id)?'Quitar de favoritos':'Favorito'),'glass')+go('note:i'+id,'Nota','text')+'</div>'+ (plan.notes[keyI(id)]?'<p class="note">'+esc(plan.notes[keyI(id)])+'</p>':'')+
 '<div class="flex">'+(realCost[id]||id===226404?go('reals','Cómo conseguir los reales','glass'):'')+(s>=0?go('compare:'+s+':'+id,'Comparar','text'):'')+(r?go('recipe:'+r[0],'Fabricación','text'):'')+go('history:'+id,'Histórico AH','text')+link('item',id)+'</div>'+disenchant(id)+'<small>La API confirma lo equipado. Las marcas manuales incluyen tus bolsas y tu banco.</small>')
 modal.dataset.current=String(id)
 if(!again&&(!tip(id).name||tip(id).partial))loadItem(id)?.then(()=>{if(modal.open&&modal.dataset.current===String(id)&&tip(id).name)itemModal(id,true)})
}
const magItems=()=>mag.map(([id,n,s])=>'<div class="between">'+item(id)+'<small>'+esc(s)+'</small></div>').join('')
