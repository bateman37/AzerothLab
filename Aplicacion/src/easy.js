// Cada ranura tiene una opción principal y piezas que ya sirven si se poseen.
// Los anillos y las alhajas se emparejan independientemente de su orden en el personaje.
const preLabel=()=>'Ruta fácil'
const easyList=i=>{
 const options=[easyIds[i],...easyOptions[i]]
 if(i>=10&&i<14)return [...options,...[[22339,275982],[18103],[272438,12930],[]][i-10]]
 const ordered=orderPvE[i]
 return [...new Set([...options,...ordered.slice(0,ordered.indexOf(easyIds[i]))])]
}
function easyTargets(){
 if(!originalMage()){
  const used=new Set()
  const result=[];for(let i=0;i<17;i++){if(i===15&&itemRaw(result[14])[4]===17){result[i]=undefined;continue}const opts=rankList(i).filter(k=>!(i>=10&&i<14&&used.has(k)));const id=opts.includes(gearAt(i)?.id)?gearAt(i).id:opts.find(k=>has(keyI(k)))||opts[0];if(i>=10&&i<14&&id)used.add(id);result[i]=id}return result
 }
 const ids=easyIds.map((id,i)=>{
  const candidates=[...easyList(i),pre[i][0],bis[i]?.[0]].filter(Boolean)
  const worn=gearAt(i)?.id
  return candidates.includes(worn)?worn:candidates.find(k=>own(k))||candidates.find(k=>has(keyI(k)))||id
 })
 for(const i of [10,12]){
  // Dos anillos o alhajas buenos también cubren la pareja si son del mismo grupo.
  const allowed=[...new Set([i,i+1].flatMap(j=>[...easyList(j),pre[j][0],bis[j]?.[0]]).filter(Boolean))]
  const worn=[gearAt(i)?.id,gearAt(i+1)?.id]
  const available=[...new Set([...worn.filter(k=>allowed.includes(k)),...allowed.filter(k=>has(keyI(k)))])]
  if(available.length>=2){ids[i]=available[0];ids[i+1]=available[1]}
  if(worn[0]===ids[i+1]||worn[1]===ids[i])[ids[i],ids[i+1]]=[ids[i+1],ids[i]]
 }
 return ids
}
const preIds=()=>easyTargets().filter(Boolean)
function easyIndex(i){
 const chosen=easyTargets()[i]
 if(i>=10&&i<14){
  const pair=i%2?i-1:i+1
  if([...easyList(pair),pre[pair][0],bis[pair]?.[0]].includes(chosen))return pair
 }
 return i
}
function easyRoute(){
 if(!originalMage()){const ids=preIds(),pending=ids.filter(id=>!has(keyI(id)));return show('Objetivos · '+esc(selectionTitle()),'<p>Objetivos orientativos de la selección actual. '+(ids.length-pending.length)+'/'+ids.length+' confirmados.</p>'+pending.map(id=>'<div class="row gearAlternative"><div class="body">'+item(id)+'<small>'+esc(gearSource(id))+'</small></div>'+link('item',id)+'</div>').join('')+ext(buildMode==='pvp'?pvpGuide():bisGuide(),'Consultar guía completa'))}

 const pending=easyTargets().map((id,i)=>has(keyI(id))?null:easyDrops[easyIndex(i)]).filter(Boolean)
 const groups=runs.map(([zone],i)=>({zone,i,rows:pending.filter(row=>row[2].startsWith(zone)&&!row[3].includes('BoE'))})).filter(g=>g.rows.length).sort((a,b)=>b.rows.length-a.rows.length)
 const other=pending.filter(r=>!groups.some(g=>g.rows.includes(r)))
 show('Prebanda fácil · '+(17-pending.length)+'/17','<p>Cuenta lo equipado y lo marcado como conseguido. Las piezas que ya te sirven cubren su ranura. Puedes comparar las alternativas al pulsar en el equipo.</p>'+
 (pending.length?groups.map(({zone,i,rows})=>'<section class="easyGroup"><div class="between"><b>'+zone+' · '+rows.length+'</b>'+go('run:'+i,'Ver mazmorra','text')+'</div>'+rows.map(r=>'<div>'+item(r[0])+'<small>'+esc(r[2]+' · '+r[3])+'</small></div>').join('')+'</section>').join('')+
 (other.length?'<h2>Botín que puedes intercambiar</h2>'+other.map(r=>item(r[0])).join(''):''):msg('Tienes cubiertas las 17 ranuras del plan inicial.'))+
 '<p>La selección combina piezas de mazmorras, misiones y objetos que ya puedes aprovechar. El botín depende del azar. No hace falta completar las 17 para entrar en banda.</p>'+ext(guideSource.easy,'Icy Veins · Arcano')+' '+ext('https://www.zockify.com/forever/mage/arcane/','Zockify · Alternativas'))
}
