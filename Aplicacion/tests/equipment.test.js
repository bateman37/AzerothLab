import test from 'node:test'
import assert from 'node:assert/strict'
import vm from 'node:vm'
import {parseHTML} from 'linkedom'
import app from '../worker/index.js'

const host='https://test.invalid'
const slug='maga-prueba'
const env={BLIZZARD_CLIENT_ID:'test-fixture',BLIZZARD_CLIENT_SECRET:'fixture-secret'}
function mockBlizzard(t,gear){
 let count=0
 t.mock.method(globalThis,'fetch',async(u,opt)=>{
  if(u==='https://oauth.battle.net/token')return Response.json({access_token:'fixture-token',expires_in:3600})
  const url=new URL(u)
  assert.equal(url.searchParams.get('namespace'),'profile-forever-eu')
  const k=url.pathname.split('/'+slug)[1]
  assert.equal(opt.headers['Cache-Control'],'no-cache')
  if(!k)return Response.json({name:'Maga',surname:'Prueba',id:123,level:60})
  if(k==='/quests/completed')return Response.json({quests:[{id:5102}]})
  if(k==='/professions')return Response.json({primaries:[],secondaries:[]})
  if(k==='/equipment')return gear(++count)
  return Response.json({})
 })
 return async()=>{
  const r=await app.fetch(new Request(host+'/api/sync',{method:'POST',headers:{origin:host,'x-azerothlab':'0.4','content-type':'application/json','oai-authenticated-user-id':'fixture'},body:JSON.stringify({slug})}),env)
  assert.equal(r.status,200)
  assert.match(r.headers.get('Cache-Control'),/no-store/)
  const p=await r.json()
  assert.doesNotMatch(JSON.stringify(p),/fixture-token|fixture-secret/)
  return {p,count}
 }
}
test('Forever · revalida, reintenta una vez, normaliza IDs, nombres y ranuras sin nivel',async t=>{
 const date='Sun, 20 Dec 2026 14:25:00 GMT'
 const run=mockBlizzard(t,n=>n===1?new Response(null,{status:503}):Response.json({equipped_items:[
  {item:{id:'22268'},slot:{type:'TRINKET_1'},name:{es_ES:'Emblema'}},
  {item:{key:{href:'https://eu.api.blizzard.com/data/wow/item/13968?namespace=static-forever-eu'}},slot:'TRINKET2'},
  {item:{id:17719},slot:{type:'MAIN_HAND'},name:'Espada',stats:[null,{type:{name:'Crítico'},value:1}]},
  {id:18316,slot:{name:'Mano izquierda'}},{id:13938,slot:{type:'RANGEDRIGHT'}},
  {id:777,slot:{type:'TABARD'}}
 ]},{headers:{'Last-Modified':date}}))
 const {p,count}=await run()
 assert.equal(count,2);assert.equal(p.equipmentInfo.modified,Date.parse(date))
 assert.deepEqual(p.eq.map(e=>e.id),[22268,13968,17719,18316,13938])
 assert.deepEqual(p.eq.map(e=>e.type),['TRINKET_1','TRINKET_2','MAIN_HAND','OFF_HAND','RANGED'])
 assert.equal(p.eq[0].name,'Emblema');assert.equal(p.equipmentInfo.extras[0].id,777);assert.deepEqual(p.missing,[])
})
test('Forever · distingue límite, vacío, error de formato y equipo de otro personaje sin perder misiones',async t=>{
 let response
 const run=mockBlizzard(t,()=>response())
 for(const [make,issue,calls] of [
  [()=>new Response(null,{status:429}),'http',1],
  [()=>Response.json({equipped_items:[] }),'empty',3],
  [()=>Response.json({equipped_items:[{slot:{type:'NECK'}}]}),'format',5],
  [()=>Response.json({character:{id:999},equipped_items:[] }),'character',6],
  [()=>new Response(null,{status:503}),'http',8]
 ]){
  response=make
  const {p,count}=await run()
  assert.equal(p.equipmentInfo.issue,issue);assert.equal(count,calls)
  assert.deepEqual(p.missing,['equipment']);assert.equal(p.done[0][0],5102)
 }
})
async function ui(source){
 const read=async path=>(await app.fetch(new Request(host+'/'+path),{})).text()
 const {window,document}=parseHTML(await read(''))
 window.scrollTo=()=>{}
 const client=await read('app.js')
 const ctx=vm.createContext({window,document,location:{hash:'#equipo',hostname:'test.invalid'},assert,structuredClone,setTimeout,clearTimeout})
 return vm.runInContext(client.replace(/begin\(\)\s*$/,'')+`
 modal.showModal=()=>modal.open=true;modal.close=()=>modal.open=false
 ready=true;navigate()
 const testItem=(i,id)=>({type:types[i],id,name:itemNameSafe(id),ench:[],stats:[]})
 const snap=(eq,modified=100,issue='')=>({at:Date.now(),name:'Maga Prueba',eq,done:[[4182,'Q']],equipmentInfo:{modified,issue},missing:issue?['equipment']:[],stats:[],jobs:[],talents:[],reps:[]})
 `+source,ctx)
}
test('Web · una segunda sincronización compara por ranura, conserva lecturas ante fallos y aísla personajes',async()=>{
 await ui(`(async()=>{
 let next=snap([testItem(14,17719),testItem(15,221344),testItem(12,276744)])
 request=async()=>structuredClone(next)
 const refresh=async()=>sync({slug:plan.slug})
 await refresh()
 assert.ok($('#main').textContent.includes('3 piezas recibidas'))
 await refresh()
 assert.ok($('#main').textContent.includes('Sin cambios'))
 next=snap([testItem(12,22268),testItem(14,13964),testItem(15,221344)],110)
 await refresh()
 assert.ok($('#main').textContent.includes('2 cambios'))
 assert.equal(document.querySelectorAll('.swapped').length,2)
 assert.equal(gearAt(12).id,22268)
 showGearDiff()
 assert.ok(modal.textContent.includes('Espada focal de inventor'))
 assert.ok(modal.textContent.includes('Espada de bruja'))
 hideDialog()
 next=snap([],0,'empty');next.done.push([5102,'Entregada'])
 await refresh()
 assert.equal(gearAt(14).id,13964);assert.ok(completed(5102))
 assert.ok($('#main').textContent.includes('Se conserva la lectura anterior'))
 assert.equal(statusItem(13964),'Lectura anterior')
 assert.ok(!$('#toast').textContent.includes('Perfil actualizado'))
 next=snap([testItem(14,17719)],90)
 await refresh()
 assert.equal(profile.equipmentInfo.issue,'older');assert.equal(gearAt(14).id,13964)
 assert.equal(combineProfile(snap([],0,'empty'),'otra-maga',profile).eq.length,0)
 next=snap([testItem(14,13937)],130)
 await refresh()
 assert.equal(gearAt(14).id,13937);assert.equal(gearAt(15),null)
 assert.ok(document.querySelector('[data-slot="15"]').textContent.includes('Sin pieza equipada'))
 assert.equal(Object.keys(plan.notes).length,0)
 clearTimeout(expire);clearTimeout(timeId)
 })()`)
})
test('Prebanda fácil · 17 ranuras, ahorro en las dos manos, alhajas intercambiables y rutas coherentes',async()=>{
 await ui(`
 plan.notes={w30:'mage',w31:'arcane',w32:'pre'};applySelection();render()
 assert.equal(buildMode,'pre');assert.equal(easyDrops.length,17)
 assert.ok(easyDrops.every(x=>x&&x[3]))
 for(const [i,id] of easyIds.entries()){
  assert.equal(slotOf(id),slotOf(pre[i][0]),slots[i])
  if(tip(id).partial)assert.ok(tip(id).attrs?.length&&cardItem(id).includes('Ficha parcial'));else assert.equal(tip(id).stats.length,8)
  assert.ok(![22383,19315,18405,14152,272411,272406].includes(id))
 }
 profile=combineProfile(snap([testItem(14,17719),testItem(15,221344),testItem(12,22268),testItem(13,13968),testItem(10,12543),testItem(11,22433)]),plan.slug,null)
 render()
 const coveredIds=easyTargets()
 assert.equal(coveredIds[14],17719);assert.equal(coveredIds[15],221344)
 assert.equal(coveredIds[12],22268);assert.equal(coveredIds[10],12543)
 assert.equal(new Set(coveredIds).size,17)
 assert.equal(doneN(gearKeys()),6)
 assert.ok($('#main').textContent.includes(itemName(17719)))
 assert.ok($('#main').textContent.includes('Puesta'))
 assert.ok(compare(14,13964).includes('Espada de bruja'))
 assert.ok(compare(14,13964).includes('Scholomance'))
 assert.ok(compare(15,18316).includes('Adorno obsidiano'))
 for(let i=0;i<17;i++){slotModal(i);assert.ok(!modal.textContent.includes('undefined'))}
 easyRoute()
 assert.ok(modal.textContent.includes('6/17'))
 assert.ok(!modal.textContent.includes(itemName(17719)))
 assert.ok(!modal.textContent.includes('Adorno obsidiano'))
 assert.equal(dungeonGroups().find(x=>x.zone==='Scholomance').preN,2)
 assert.equal(target(14),22383)
 assert.equal(rankList(10).includes(22433),false);assert.equal(rankList(11).includes(12543),false)
 assert.equal(document.querySelectorAll('.gearChoice.wearing').length>=2,true)
 assert.ok(document.querySelector('[data-pair="14"][data-tip="17719"]').closest('.gearChoice').classList.contains('wearing'))
 profile=null;render()
 assert.equal(easyTargets()[14],13964);assert.equal(easyTargets()[15],18316)
 assert.ok($('#main').textContent.includes('Objetivos · 0/17'))
 `)
})
test('Equipo único · todas las opciones comparan en su ranura con origen, vendedor y coste',async()=>{
 await ui(`
 plan.notes={w30:'mage',w31:'arcane',w32:'pre'};applySelection();render()
 for(const mode of ['pre','bis','pvp']){
  buildMode=mode;render()
  assert.equal(document.querySelectorAll('.slotList').length,17)
  assert.equal(document.querySelectorAll('.gearChoice').length,types.reduce((n,_,i)=>n+rankList(i).length,0))
  for(const [i,t] of types.entries()){
   const els=Array.from(document.querySelectorAll('[data-pair="'+i+'"]'))
   assert.ok(els.length>=4);assert.equal(els.length,rankList(i).length)
   const ids=els.map(n=>Number(n.dataset.tip))
   assert.equal(ids.join(','),rankList(i).join(','))
   assert.equal(new Set(ids).size,ids.length)
   for(const id of rankList(i)){
    assert.equal(slotOf(id),slotOf(pre[i][0]),t+' · '+id)
    assert.ok(sources.get(id),t+' · '+id)
    const preview=compare(i,id)
    assert.ok(preview.includes(esc(itemName(id))))
    assert.ok(preview.includes(esc(sources.get(id))))
    slotModal(i,id);assert.ok(!modal.textContent.includes('undefined'))
   }
  }
 }
 buildMode='pre';render()
 assert.equal(rankList(14).slice(0,4).join(','),'22383,20069,13937,22335')
 assert.ok(compare(3,272411).includes('Pix Xizzix'))
 assert.ok(compare(10,272406).includes('75 reales'))
 showReals()
 assert.ok(modal.textContent.includes('28.4 75.8'))
 assert.ok(modal.textContent.includes('La Masacre · Oeste'))
 `)
})
test('Ruta · dos anillos de la parte alta de la lista cubren ambas ranuras',async()=>{
 await ui(`
 plan.notes={w30:'mage',w31:'arcane',w32:'pre'};applySelection();render()
 profile=combineProfile(snap([testItem(10,272406),testItem(11,22339),testItem(12,272438),testItem(13,13968)]),plan.slug,null)
 assert.equal(easyTargets().slice(10,14).join(','),'272406,22339,272438,13968')
 assert.equal(doneN(gearKeys()),4)
 assert.ok(!rankList(10).includes(22339))
 assert.ok(!rankList(13).includes(272438))
 `)
})
test('Lista y mosaico · distingue puesta, conseguida y lectura previa al cambiar pieza, alhajas y anillos',async()=>{
 await ui(`
 plan.notes={w30:'mage',w31:'arcane',w32:'pre'};applySelection();render()
 const pick=(slot,id)=>document.querySelector('[data-pair="'+slot+'"][data-tip="'+id+'"]')
 const worn=(slot,id,tag='Puesta')=>{
  const el=pick(slot,id)
  assert.ok(el.closest('.gearChoice').classList.contains('wearing'))
  assert.equal(el.getAttribute('aria-current'),'true')
  assert.equal(el.closest('.gearChoice').querySelector('.pill').textContent,tag)
  assert.equal(el.closest('.gearChoice').classList.contains('collected'),false)
 }
 plan.marks.i13964=true
 profile=combineProfile(snap([testItem(14,17719),testItem(12,22268),testItem(13,13968),testItem(10,12543),testItem(11,22433)]),plan.slug,null)
 render()
 worn(14,17719);worn(10,12543);worn(11,22433);worn(12,22268);worn(13,13968)
 assert.equal(document.querySelector('[data-slot="14"] .rankPlace').textContent,'Puesta · '+(rankList(14).indexOf(17719)+1)+'.ª')
 assert.ok(pick(14,13964).closest('.gearChoice').classList.contains('collected'))
 assert.equal(pick(14,13964).getAttribute('aria-current'),null)
 assert.ok(item(17719).includes('markedEquipped'))
 assert.ok(!item(13964).includes('markedEquipped'))
 profile=combineProfile(snap([testItem(14,13964),testItem(12,13968),testItem(13,22268),testItem(10,22433),testItem(11,12543)],105),plan.slug,profile)
 render()
 worn(14,13964);worn(10,22433);worn(11,12543);worn(12,13968);worn(13,22268)
 assert.ok(!pick(14,17719).closest('.gearChoice').classList.contains('wearing'))
 assert.equal(document.querySelectorAll('.gearChoice.wearing').length,5)
 gearView='mosaic';render();assert.equal(document.querySelectorAll('.tilePick.wearing').length,5);gearView='list'
 profile=combineProfile(snap([],0,'empty'),plan.slug,profile);render()
 assert.equal(document.querySelectorAll('.gearChoice.wearing').length,0)
 assert.equal(document.querySelectorAll('.gearChoice.lastRead').length,5)
 assert.equal(pick(14,13964).closest('.gearChoice').querySelector('.pill').textContent,'Última lectura')
 profile=null;plan.notes.w614='17719';render();worn(14,17719,'Puesta a mano')
 buildMode='bis';render()
 assert.equal(document.querySelector('[data-slot="14"] .rankPlace').textContent,'Puesta · '+(rankList(14).indexOf(17719)+1)+'.ª')
 assert.equal(document.querySelectorAll('.gearChoice.wearing').length,1)
 assert.ok(item(17719).includes('equippedPill'))
 `)
})
