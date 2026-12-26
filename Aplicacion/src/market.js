let market=book,pricing=false,priceError='',livePrice=false
const money=n=>{if(n==null||!Number.isFinite(n))return 'Sin precio'
 let c=Math.round(Math.abs(n))
 return '<span class="money">'+(n<0?'−':'')+(c>=10000?'<b>'+Math.floor(c/10000)+'o</b> ':'')+(c>=100?Math.floor(c/100)%100+'p ':'')+(c%100)+'c</span>'}
const minPrice=id=>market.prices[id]?.[0]||null
const buyPrice=id=>Math.min(minPrice(id)||Infinity,itemRaw(id)[7]||Infinity)
async function updateMarket(){
 if(pricing)return
 pricing=true;priceError='';render()
 try{const m=await request('prices');if(m.date<market.date)throw Error('La fuente ofrece una lectura anterior.');market=m;livePrice=true}
 catch(e){priceError=e.message+' Se conserva la última lectura.'}
 finally{pricing=false;render()}
}
function deValue(id){
 const list=atlas.dis[itemRaw(id)[6]]
 return list?.reduce((total,[mat,pct,min,max])=>total+(minPrice(mat)||NaN)*pct/10000*(min+max)/2*.95,0)
}
function disenchant(id){
 let list=atlas.dis[itemRaw(id)[6]]
 if(!list)return ''
 const v=deValue(id),diff=v-buyPrice(id)
 return '<div><h2>Desencantar</h2>'+list.map(([id,p,a,b])=>'<div class="between">'+item(id)+'<span>'+p/100+' % · '+a+(a===b?'':'–'+b)+' ud.</span></div>').join('')+'<p>Valor medio tras comisión · '+money(v)+(Number.isFinite(diff)?' · Margen al comprar '+money(diff):'')+'</p><small>La tirada es aleatoria. Referencia con los mínimos publicados y 5 % de comisión.</small></div>'
}
async function priceHistory(id){
 show('Histórico de subasta',item(id)+'<p>Consultando precios diarios…</p>');modal.dataset.current='h'+id
 let days=[]
 try{days=(await request('history?id='+id)).days.filter(d=>d[1]>0)}catch{}
 if(!modal.open||modal.dataset.current!=='h'+id)return
 const max=Math.max(...days.map(d=>d[1])),min=Math.min(...days.map(d=>d[1]))
 const when=v=>new Date(v*86400000).toLocaleDateString('es-ES',{month:'short',day:'numeric'})
 show('Histórico de subasta',item(id)+(days.length>1?'<p>Mediana diaria · '+when(days[0][0])+' a '+when(days.at(-1)[0])+'</p><svg class="graph" viewBox="0 0 500 142" role="img" aria-label="Variación de la mediana diaria"><polyline fill="none" stroke="#77e4db" stroke-width="3" points="'+days.map((d,i)=>[6+i*488/(days.length-1),134-126*(d[1]-min)/(max-min||1)].join(',')).join(' ')+'"/></svg><div class="between"><span>Mín. '+money(min)+'</span><span>Máx. '+money(max)+'</span></div>'+days.slice(-5).reverse().map(d=>'<div class="between">'+when(d[0])+' '+money(d[1])+'<small>'+d[3]+' ud.</small></div>').join(''):msg('Histórico no disponible. Mínimo de la última lectura en la ficha del objeto.'))+ext('https://forever-gold.de/','Forever Gold'))
}
const learned=r=>hasJob(r[1])&&(recipeKnown(r[0],r[1])||has('c'+r[0]))
const cost=r=>r[7].reduce((n,[id,qty])=>n+qty*buyPrice(id),0)
const margin=r=>r[6]&&r[6]!==14152&&minPrice(r[6])?Math.floor(minPrice(r[6])*.95)-cost(r):NaN
const recipeSource=r=>learned(r)?'Aprendida':r[9]?'Instructor':r[8]?'Patrón':'Ver fuente'
// Fuente única para la receta, la estimación del tramo y la cesta.
function needed(r,count=1){
 return r[7].map(([id,each])=>{
  const qty=each*count,unit=buyPrice(id)
  return {id,each,qty,unit,subtotal:unit*qty,shop:Number.isFinite(unit)&&unit===itemRaw(id)[7]}
 })
}
function billFor(sequence){
 const goods=new Map(),books=new Map()
 for(const {r,n,fee} of sequence){
  for(const {id,qty} of needed(r,Math.ceil(n)))goods.set(id,(goods.get(id)||0)+qty)
  if(fee)books.set(r[8],1)
 }
 return {goods,books}
}
function matTable(r,count,label='Tramo'){
 return '<table class="materials"><thead><tr><th>Material</th><th>Por receta</th><th>'+label+'</th><th>Coste</th></tr></thead><tbody>'+
 needed(r,count).map(({id,each,qty,unit,subtotal,shop})=>'<tr><th scope="row">'+item(id)+'</th><td>× '+each+'</td><td><strong>× '+qty+'</strong></td><td>'+money(subtotal)+'<small>'+(Number.isFinite(unit)?shop?'Tienda':'Subasta':'Sin datos')+'</small></td></tr>').join('')+'</tbody></table>'
}
function batchResult(r,n){
 return matTable(r,n,'Total')+'<div class="batchTotal"><span>Coste de materiales · '+n+' ud.</span><b>'+money(cost(r)*n)+'</b></div>'
}
function recipeModal(id,count=1){
 const r=atlas.recipes.find(t=>t[0]===id);if(!r)return
 let [spell,j,l,y,g,grey,result,mats,pattern,npc,name]=r
 const places=pattern?atlas.points.filter(v=>v[5]===pattern):[]
 show(name,'<div class="between">'+pill(jobName(j)+' · '+l)+pill(recipeSource(r),learned(r)?'good':'amber')+'</div>'+(result?item(result):'')+
 '<label class="batchInput">Fabricaciones<input type="number" id="batchQty" data-spell="'+spell+'" inputmode="numeric" min="1" max="9999" step="1" required value="'+count+'"></label><div class="batch" aria-live="polite">'+batchResult(r,count)+'</div><div class="between"><span>Coste por fabricación '+money(cost(r))+'</span><span>Margen por unidad '+money(margin(r))+'</span></div>'+
 (pattern?'<div>Patrón '+item(pattern)+'</div>':'')+places.slice(0,4).map(([z,x,y,,n])=>'<p>'+esc(n)+' · '+esc(zoneName(z))+' · '+(x/10).toFixed(1)+', '+(y/10).toFixed(1)+'</p>').join('')+
 '<div class="flex">'+go('learn:'+id,has('c'+id)?'Quitar marca manual':'Marcar aprendida','glass')+link('spell',id)+'</div><small>Esta simulación no cambia la ruta. Se usa el precio más bajo disponible entre tienda y subasta. El margen descuenta un 5 % de comisión. El patrón se compra aparte.</small>')
}
function recipeLine(r){
 const net=margin(r),n=learned(r)
 return '<div class="row"><div class="body">'+go('recipe:'+r[0],esc(r[10]),'plain')+'<p>'+jobName(r[1])+' '+r[2]+' · '+recipeSource(r)+'</p>'+(r[6]?item(r[6],'',true):'')+'<div class="ingredientLine">'+r[7].map(([id,q])=>item(id,q+' × '+itemName(id),true)).join('')+'</div></div><div class="right">'+money(cost(r))+'<p class="'+(net>0?'lime':'')+'">'+(Number.isFinite(net)?'Margen '+money(net):'Sin margen calculable')+'</p></div></div>'
}
let patterns=true
// Cada transición agrupa un tramo seguido de la misma receta. El coste de adquisición se abona al abrir el tramo.
function pathFor(j,lv){
 const avail=atlas.recipes.filter(r=>r[1]===j&&r[5]>r[2]&&r[3]>=r[2]&&r[3]<=r[4]&&r[4]<=r[5]&&Number.isFinite(cost(r))&&r[0]!==18560&&(learned(r)||r[9]||patterns&&r[8]&&Number.isFinite(buyPrice(r[8])))).map(r=>[r,cost(r),learned(r)||r[9]?0:buyPrice(r[8])])
 const dp=new Map([[lv,{total:0,sequence:[],books:new Set()}]])
 for(let l=lv;l<300;l++){
 const prev=dp.get(l);if(!prev)break
 for(let [r,unit,price] of avail){
 if(r[2]>l||r[5]<=l)continue
 let n=0,fee=prev.books.has(r[8])?0:price
 for(let k=l;k<Math.min(300,r[5]);k++){
 n+=k<r[3]?1:k<r[4]?1/.67:4
 const total=prev.total+Math.ceil(n)*unit+fee
 if(total>=(dp.get(k+1)?.total??Infinity))continue
 const books=new Set(prev.books);if(fee)books.add(r[8])
 dp.set(k+1,{total,sequence:prev.sequence.concat([{r,start:l,end:k+1,n,fee}]),books})
 }
 }
 }
 const l=Math.max(...dp.keys());return {l,...dp.get(l)}
}
function stepView({r,start,end,n,fee},index){
 const count=Math.ceil(n)
 return '<details class="craftStep" '+(index===0?'open':'')+'><summary><span class="rankSpan">'+start+'–'+end+'</span><span class="craftLabel"><b>'+esc(r[10])+'</b><small>≈ '+count+' '+(count===1?'fabricación':'fabricaciones')+' · '+recipeSource(r)+'</small></span>'+money(count*cost(r)+fee)+icon('down',17)+'</summary>'+
 '<div class="craftBreakdown">'+matTable(r,count)+(fee?'<div class="bookCost"><span>Comprar una vez</span>'+item(r[8])+'<b>'+money(fee)+'</b></div>':'')+
 '<div class="between"><span>Por fabricación '+money(cost(r))+'</span>'+go('recipe:'+r[0]+':'+count,'Calcular otra cantidad','text')+'</div></div></details>'
}
function shopping(goods,books){
 const lines=list=>[...list].map(([id,q])=>'<div class="buyRow">'+item(id)+'<strong>× '+q+'</strong><span>'+money(q*buyPrice(id))+'<small>'+(buyPrice(id)===itemRaw(id)[7]?'Tienda':'Subasta')+'</small></span></div>').join('')
 return '<div class="basket" id="basket" tabindex="-1">'+box('Lista de compra',lines(goods)+(books.size?'<h3>Patrones · una sola compra</h3>'+lines(books):''),pill(goods.size+' materiales'))+'<small class="buyHint">Se cuentan todas las fabricaciones de la ruta. Las marcas «Lo tengo» no indican cuántas unidades tienes en las bolsas o el banco.</small></div>'
}
function levelingPlan(j){
 if(!hasJob(j))return professionPanel()+msg('Esta profesión no está confirmada para tu personaje.');
 if(levelJob(j)===null)return professionPage(j)+msg('Introduce tu habilidad actual para calcular una ruta. No se presupone ningún nivel.');
 const lv=Math.min(300,Math.max(1,levelJob(j)))
 const {sequence,total,l}=pathFor(j,lv)
 const {goods,books}=billFor(sequence)
 const label=plan.notes['w'+j]?'Nivel manual':jobData(j)?.level?'Nivel de Blizzard':'Nivel inicial'
 return '<div class="craftTop"><div><h2>'+jobName(j)+' · '+lv+' / 300</h2><small>'+label+' · '+books.size+' '+(books.size===1?'patrón por comprar':'patrones por comprar')+'</small></div><form id="lvlForm" data-job="'+j+'" class="flex"><input type="number" aria-label="Nivel actual" name="level" required min="1" max="300" value="'+lv+'">'+submit('Usar nivel')+(plan.notes['w'+j]?actionButton('jobreset:'+j,'Usar perfil','text'):'')+'</form>'+
 '<button class="glass" data-do="patterns" aria-pressed="'+patterns+'">'+(patterns?icon('ok',17):'')+'Incluir compra de patrones</button></div>'+
 (sequence.length?'<div class="craftTools flex">'+go('expandSteps','Desplegar todos','text')+go('basket','Ver lista de compra','text jumpBuy')+'<details><summary>Cómo se calcula</summary><p>El coste incluye los materiales y cada patrón de pago una sola vez. Las subidas son estimadas según el color de la receta. Naranja 100 %, amarillo 67 % y verde 25 %. Comprueba la disponibilidad de los patrones. Se excluyen viajes y tarifas del instructor.</p></details></div>'+
 '<div class="split craftLayout"><div class="craftPlan">'+box('Tramos hasta '+l,sequence.map(stepView).join(''),'<span class="costCaption">Total estimado '+money(total)+'</span>')+'</div>'+shopping(goods,books)+'</div>':'')+
 (l<300?msg('Falta una receta válida con precios a partir de '+l+'. Marca patrones conocidos en Recetas para ampliar la ruta.'):lv===300?msg('Profesión al máximo. Consulta los márgenes de fabricación en Recetas.'):'')
}
function marketPage(){
 let top='<div class="bar"><span class="hint">EU Normal · Alianza · '+(livePrice?'Actualizado':'Lectura incluida')+' '+clock(market.date*1000)+'</span>'+go('prices',icon('sync',16)+(pricing?'Consultando…':'Actualizar precios'),'glass')+'</div>'+(priceError?msg(priceError):'')
 if(tab==='Profesiones')return top+professionPanel()+priorityProfessionCards()+professionGuideCards();
 const job=activeJobs().find(j=>j.name===tab);
 if(job){const calc=[197,333].includes(job.id)&&levelJob(job.id)!==null;return top+professionPage(job.id,!calc)+(calc?levelingPlan(job.id):'')}
 if(tab==='Desencantar'&&!hasJob(333))return top+professionPanel()+msg('Desencantar requiere Encantamiento.');
 if(tab==='Recetas'){
 const rs=atlas.recipes.filter(r=>hasJob(r[1])&&matches(r[10],r[0],itemName(r[6]),...r[7].map(x=>itemName(x[0])))&&(filter==='Todo'||filter===jobName(r[1])||filter==='Aprendidas'&&learned(r)||filter==='Margen positivo'&&margin(r)>0)).sort((a,b)=>(Number.isFinite(margin(b))?margin(b):-Infinity)-(Number.isFinite(margin(a))?margin(a):-Infinity)||a[2]-b[2])
 return top+box('Coste y margen',paged(rs,recipeLine,6),search('Receta o material',['Todo',...activeJobs().filter(j=>atlas.recipes.some(r=>r[1]===j.id)).map(j=>j.name),'Aprendidas','Margen positivo']))+'<p class="hint">El margen usa el mínimo anunciado para una unidad, menos el 5 % y los materiales. No garantiza una venta.</p>'
 }
 const de=tab==='Desencantar',fav=tab==='Favoritos'
 let ids=fav?Object.keys(plan.marks).filter(k=>k[0]==='f'&&has(k)).map(k=>+k.slice(1)):Object.keys(market.prices).map(Number)
 ids=ids.filter(id=>(!de||atlas.dis[itemRaw(id)[6]])&&matches(id,itemName(id)))
 ids.sort((a,b)=>de?((deValue(b)-buyPrice(b)||-Infinity)-(deValue(a)-buyPrice(a)||-Infinity)):(market.prices[b]?.[2]||0)-(market.prices[a]?.[2]||0))
 return top+box(de?'Comprar y desencantar':fav?'Objetos guardados':'Precios por unidad',paged(ids,id=>{
 let [min,median,qty]=market.prices[id]||[],profit=deValue(id)-buyPrice(id)
 return '<div class="row marketrow">'+go('fav:'+id,icon('star',18)+'<span class="sr">Favorito</span>',has('f'+id)?'shine':'muted')+'<div class="body">'+item(id)+'<p>'+(de?'Valor medio neto '+money(deValue(id)):'Mediana '+money(median)+' · '+(qty??'—')+' ud.')+'</p></div><div class="right">Mín. '+money(min)+(de?'<p class="'+(profit>0?'lime':'')+'">Margen '+money(profit)+'</p>':go('history:'+id,'Histórico','text'))+'</div></div>'
 },8,fav?'Pulsa la estrella de un objeto para guardarlo aquí.':'Sin precios para esta búsqueda.'),search('Objeto o ID'))+'<div class="bar footnote">Pulsa un objeto para ver su ficha y los posibles materiales. '+ext('https://forever-gold.de/en/developers','Forever Gold')+'</div>'
}
