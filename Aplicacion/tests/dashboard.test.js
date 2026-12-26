import test from 'node:test'
import assert from 'node:assert/strict'
import vm from 'node:vm'
import app from '../worker/index.js'

const origin='http://127.0.0.1:47604'
const client=(await (await app.fetch(new Request(origin+'/app.js'),{})).text()).replace(/begin\(\)\s*$/,'')
const css=await (await app.fetch(new Request(origin+'/app.css'),{})).text()
const fixture=(testBody,storage=new Map())=>{
 const events={},els=new Map()
 const el=()=>({dataset:{},innerHTML:'',hidden:true,style:{},open:false,addEventListener(){},showModal(){this.open=true},close(){this.open=false},focus(){},scrollTop:0,append(c){c.parentElement=this},classList:{remove(){},toggle(){}}})
 const document={body:el(),querySelector(k){if(!els.has(k))els.set(k,el());return els.get(k)},addEventListener:(k,fn)=>{events[k]=fn}}
 const window={innerWidth:1366,innerHeight:768,scrollTo(){},addEventListener(){}}
 const localStorage={getItem:k=>storage.get(k),setItem:(k,v)=>storage.set(k,v)}
 const ctx=vm.createContext({document,window,localStorage,location:{hostname:'127.0.0.1',hash:'#inicio'},events,assert,console,structuredClone,setTimeout:()=>0,clearTimeout(){}})
 return vm.runInContext(client+';\n(async()=>{ready=true;plan=blank();profile=null;section="inicio";let rev=0;request=async(path,obj)=>path==="plan"?{revision:++rev}:{};const click=a=>events.click({target:{closest:()=>({dataset:{do:a}})}}),change=(id,value)=>events.change({target:{id,value}});'+testBody+'})()',ctx)
}
test('Equipo · selector persistente, filtro compartido y estados manuales',async()=>{
 const saved=new Map()
 await fixture(`
 plan.notes={w30:'mage',w31:'arcane',w604:'16688'}
 plan.marks.i14152=true;applySelection();section='equipo';render()
 assert.equal(gearView,'list')
 await change('gearSlotFilter','4')
 await click('gearView:mosaic')
 const view=$('#main').innerHTML
 assert.equal((view.match(/class="tileRow/g)||[]).length,1)
 assert.equal((view.match(/class="tilePick /g)||[]).length,8)
 assert(view.includes('tilePick collected" data-mosaic="option" data-tip="14152"'))
 assert(view.includes('tilePick wearing" data-mosaic="option" data-tip="16688"'))
 assert(view.includes('Puesta a mano'));assert(view.includes('Toga del Archimago'))
 assert.equal(gearSlotFilter,'4')
 `,saved)
 await fixture(`
 assert.equal(gearView,'mosaic');plan.notes={w30:'mage',w31:'arcane'};applySelection();section='equipo'
 await change('gearSlotFilter','4');await click('gearView:list')
 assert.equal(($('#main').innerHTML.match(/class="gearChoice /g)||[]).length,8)
 assert.equal(gearSlotFilter,'4')
 `,saved)
})
test('Equipo · 48 selecciones, 17 ranuras y el mismo orden sin recortar alternativas',async()=>{
 await fixture(`
 let n=0
 for(const [cls,c] of Object.entries(classes))for(const spec of Object.keys(c.specs))for(const mode of ['pre','bis','pvp']){
   plan.notes={w30:cls,w31:spec,w32:mode};applySelection()
   for(let i=0;i<17;i++){
    const html=mosaicSlot(i),ids=rankList(i)
    assert.deepEqual([...html.matchAll(/data-tip="(\\d+)"/g)].map(m=>Number(m[1])),ids)
    assert(html.includes('id="gear-slot-'+i+'"'));assert(!html.includes('undefined'))
    if(!ids.length)assert(html.includes(emptyPicksText(i)))
    for(const id of ids)assert(html.includes('data-do="compare:'+i+':'+id+'"'))
   }
   n++
 }
 assert.equal(n,48)
 `)
 assert.match(css,/\.todayGrid\{display:grid/);assert.match(css,/\.tileRow\{display:grid/)
})
test('Mosaico · ratón, teclado, salida, pantalla táctil y comparación',async()=>{
 await fixture(`
 plan.notes={w30:'mage',w31:'arcane',w604:'16688'};applySelection();section='equipo';gearView='mosaic';render()
 const t={dataset:{mosaic:'option',tip:'14152',pair:'4'},isConnected:true,closest(){return this},matches(){return true},contains(){return false},getBoundingClientRect(){return {left:1230,right:1275,top:721}}}
 hover.offsetWidth=360;hover.offsetHeight=410
 events.pointerover({pointerType:'mouse',target:t});assert.equal(hover.hidden,false)
 assert(hover.innerHTML.includes(itemName(14152)));assert(hover.innerHTML.includes('Opción 1'));assert(hover.innerHTML.includes(esc(gearSource(14152))))
 assert(parseInt(hover.style.left)+360<1230);assert(parseInt(hover.style.top)+410<=768)
 events.pointerout({relatedTarget:null});assert(hover.hidden)
 events.focusin({target:t});assert(!hover.hidden);events.keydown({key:'Escape'});assert(hover.hidden)
 events.pointerover({target:t,pointerType:'touch'});assert(hover.hidden)
 await click('compare:4:14152');assert(modal.open);assert(modal.innerHTML.includes('Togas de magíster'));assert(modal.innerHTML.includes('Toga del Archimago'))
 hideDialog();t.dataset={mosaic:'current',slot:'4'};events.pointerover({target:t,pointerType:'mouse'});assert(hover.innerHTML.includes(itemName(16688)))
 `)
})
test('Hoy · 30 combinaciones por perfil, el foco va antes de los avisos y se respeta el tiempo',async()=>{
 await fixture(`
 let n=0
 for(const [cls,c] of Object.entries(classes))for(const spec of Object.keys(c.specs)){
  plan.notes={w30:cls,w31:spec,w9100:'[197,171]',w197:'245',w171:'279'};applySelection()
  for(goal of sessionGoals)for(sessionTime of sessionTimes){
   const {items,used,left}=todayPlan()
   assert(items.length>=1&&items.length<=4)
   assert(used>0&&used<=sessionTime);assert.equal(left,sessionTime-used);assert.equal(used,items.reduce((s,t)=>s+t.minutes,0))
   assert(items.every(t=>!t.key||!has(t.key)))
   assert(!items.some(t=>t.key==='c18560'||t.key==='c17187'))
   const first=items[0].action
   if(goal==='Prebanda')assert(first.startsWith(sessionTime<60?'compare:':'farm:'),cls+'/'+spec+' '+first)
   if(goal==='Banda')assert.equal(first,'ruta:Banda')
   if(goal==='Onyxia')assert.equal(first,'quest:4182')
   if(goal==='Reputación')assert.equal(first,'reputaciones')
   if(goal==='Oro')assert(first.startsWith('economia:'))
   n++
  }
 }
 assert.equal(n,480)
 `)
})
test('Hoy · ajustes guardados, objetivos completados, transmutaciones y bloqueos',async()=>{
 await fixture(`
 plan.notes={w30:'mage',w31:'arcane',w9100:'[197,171]',w197:'190',w171:'280'};applySelection();render()
 const html=$('#main').innerHTML
 for(const id of ['time','goal','rankMode','classChoice','specChoice'])assert.equal(html.split('id="'+id+'"').length,2)
 assert(html.indexOf('Plan para hoy')<html.indexOf('Avisos importantes'));assert(!html.includes('neutralCover'))
 assert(html.includes('Arcanita / legionita'));assert(html.includes('Requiere 230'));assert(!html.includes('data-do="cooldownUse:197"'))
 await change('time','30');await change('goal','Onyxia');assert.equal(plan.notes.w21,'Onyxia');assert.equal(plan.notes.w20,'30')
 assert.equal(todayPlan().items[0].action,'quest:4182')
 await click('mark:q4182');assert.equal(todayPlan().items[0].action,'quest:4183')
 await click('cooldownUse:171');assert.equal(cooldownState(professionCooldowns[1]).status,'waiting')
 assert($('#main').innerHTML.includes('Faltan'));await click('cooldownClear:171')
 assert($('#main').innerHTML.includes('Sin uso registrado'))
 plan.notes.w930171=String(Date.now()-48*3600000);await change('goal','Oro')
 assert.equal(todayPlan().items[0].action,'profession:171')
 plan=blank();applySelection();render();assert.equal(sessionTime,90);assert.equal(goal,'Prebanda')
 assert(!$('#main').innerHTML.includes('Arcanita / legionita'));assert($('#main').innerHTML.includes('Sincronizar personaje'))
 `)
})
test('Equipo · última lectura y selección de clase incompleta',async()=>{
 await fixture(`
 profile={name:'Perfil de prueba',className:'Mago',level:60,eq:[{type:'CHEST',id:16688}],equipmentInfo:{retained:true},jobs:[],missing:['equipment'],done:[]}
 applySelection();render();assert($('#main').innerHTML.includes('Elige especialización'))
 await change('specChoice','arcane');section='equipo';gearView='mosaic';render()
 assert(mosaicSlot(4).includes('tilePick lastRead'));assert(!mosaicSlot(4).includes('tilePick wearing'))
 assert(mosaicSlot(4).includes('Última lectura'))
 `)
})
