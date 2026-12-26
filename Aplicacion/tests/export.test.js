import test from 'node:test'
import assert from 'node:assert/strict'
import vm from 'node:vm'
import app from '../worker/index.js'

const origin='http://127.0.0.1:47604',slug='maga-ejemplo'
const code=(await (await app.fetch(new Request(origin+'/app.js'),{})).text()).replace(/begin\(\)\s*$/,'')
const now=Date.now()
const base={slug,name:'Maga Ejemplo',level:60,className:'Mago',spec:'Arcano',at:now,missing:[],eq:[],equipmentInfo:{readAt:now},done:[],stats:[],talents:[],reps:[],jobs:[]}
function setup(p,extra={}){
 const el=()=>({dataset:{},open:false,style:{},classList:{remove(){},toggle(){}},addEventListener(){},showModal(){this.open=true},close(){this.open=false}})
 const els=new Map(),events={}
 const document={querySelector(q){if(!els.has(q))els.set(q,el());return els.get(q)},addEventListener(name,fn){events[name]=fn},body:el()}
 const context=vm.createContext({document,window:el(),location:{hostname:'127.0.0.1'},now,p,events,setTimeout(){},clearTimeout(){},...extra})
 const run=source=>vm.runInContext(source,context)
 run(code+";\nready=true;plan={...blank(),slug:'maga-ejemplo'};restoreProfile(p,plan.slug);section='personaje';applySelection()")
 return run
}

test('Informe de un perfil sincronizado · ID, estadísticas, profesiones, equipo y separación de objetivos',async t=>{
 const slots=['HEAD','SHOULDER','CHEST','WRIST','HANDS','FINGER_1','FINGER_2','TRINKET_1','TRINKET_2','TABARD']
 const gear=[16686,16689,16688,16683,16684,990001,990002,990003,990004,990005].map((id,i)=>({
  item:{id},slot:{type:slots[i]},level:{value:59},stats:i===0?[{type:{name:'Intelecto'},value:12}]:[],enchantments:i===0?[{display_string:'+8 de Intelecto'}]:[]}))
 const data={'':{name:'Maga',surname:'Ejemplo',id:77,level:60,character_class:{name:'Mago'},guild:{name:'SecretoHermandad'},active_spec:{name:'Arcano'}},
  equipment:{equipped_items:gear},statistics:{health:100,power:4500,power_type:{name:'Maná'},strength:{effective:60},spell_hit:0,spell_crit:{value:11.5,rating:42},fire_resistance:15,custom:'SecretoStats'},
  specializations:{specializations:[{specialization:{name:'Arcano'},talents:[{talent:{name:'Enfoque Arcano'},talent_rank:5}]}]},
  reputations:{reputations:[{faction:{id:529,name:'Alba Argenta'},standing:{name:'Reverenciado',tier:6,value:0,max:21000}}]},
  professions:{primaries:[{profession:{id:197,name:'Sastrería'},skill_points:300,max_skill_points:300,known_recipes:[{id:18560,name:'Tela lunar'}]}],secondaries:[{profession:{id:129,name:'Primeros auxilios'},skill_points:287,max_skill_points:300}]},
  'quests/completed':{quests:[{id:8907},{id:4182},{id:444444,name:'SecretoMision'}]}}
 t.mock.method(globalThis,'fetch',async u=>{
  if(String(u).includes('oauth.battle.net'))return Response.json({access_token:'SecretoToken',expires_in:3600})
  return Response.json(data[new URL(u).pathname.split('/').slice(5).join('/')]||{})
 })
 const r=await app.fetch(new Request(origin+'/api/sync',{method:'POST',headers:{origin,'oai-authenticated-user-id':'SecretoUsuario','x-azerothlab':'0.4','content-type':'application/json'},body:JSON.stringify({slug,clientId:'SecretoId',secret:'SecretoClave'})}),{})
 assert.equal(r.status,200)
 const run=setup(await r.json())
 run("Object.assign(plan.notes,{w31:'frost',w32:'pvp',w609:'16682',w9100:'[171]',q4182:'SecretoNota'});plan.tasks=[{title:'SecretoTarea'}];plan.marks.i16687=true;plan.marks.q4183=true;applySelection()")
 const {body,filename}=run('characterReport()')
 assert.match(filename,/^AzerothLab_maga-ejemplo_\d{8}-\d{6}Z\.txt$/)
 for(const x of ['Maga Ejemplo','Magíster · 5 piezas · Cabeza, Hombros, Pecho, Muñecas, Manos','Bonus de 5 piezas','200 p. de maná','ID 16688','Pies · Sin confirmar','Encantamientos · +8 de Intelecto','Intelecto = 12','ID 990001','ID 990002','ID 990003','ID 990004','Tabardo','ID 990005','Reverenciado · 0 / 21000','Enfoque Arcano · rango 5','Sastrería','300 / 300','Primeros auxilios','Tela lunar','18560','ID 8907','ID 4182','Maná = 4500','Golpe mágico = 0','Fuerza = 60','Resistencia · Fuego = 15','Crítico mágico = 11.5','Blizzard · Arcano','objetivo · Escarcha','PvP'])assert(body.includes(x),x)
 assert.doesNotMatch(body,/Secreto|Alquimia|16682|16687|ID 4183|undefined|NaN|\[object Object\]|https?:\/\//)
})
test('Sin perfil, en cambio de personaje o con datos caducados no se genera un informe ajeno',()=>{
 const run=setup(null)
 assert.equal(run('characterReport()'),null)
 run('exportCharacter()')
 assert.match(run('modal.innerHTML'),/Sincroniza primero/)
 const valid=setup(base)
 assert.equal(valid('characterReport(now+30*86400000)'),null)
 assert.equal(valid("plan.slug='otro-perfil';characterReport()"),null)
})
test('La lectura conservada y una sincronización fallida se señalan, sin revelar el texto del error',()=>{
 const run=setup({...base,missing:['equipment','professions','specializations','quests/completed'],talents:[{name:'Oculto',rank:4}],jobs:[{id:197,name:'Oculto'}],eq:[{id:16688,type:'CHEST'}],done:[[84149,'']],questsAt:now-600000,equipmentInfo:{readAt:now-600000,retained:true}})
 const {body}=run("syncError='SecretoError';characterReport(now)")
 assert.match(body,/Lectura anterior conservada/);assert.match(body,/Falló el último intento/)
 assert.match(body,/Lectura anterior de misiones/);assert.match(body,/ID 16688/)
 assert.doesNotMatch(body,/Secreto|Oculto/)
})
test('Estadísticas y talentos sin respuesta, modo manual y ranuras incompletas',()=>{
 const run=setup({...base,missing:['equipment','statistics','specializations','professions','reputations']})
 const {body}=run("plan.notes={w600:'16686',w9100:'[197,333]'};plan.marks.i16688=true;characterReport(now)")
 assert.equal((body.match(/ · Sin confirmar/g)||[]).length,17)
 assert.match(body,/Equipo sin confirmar/);assert.match(body,/Sin datos confirmados/)
 assert.doesNotMatch(body,/16686|16688|Sastrería|Encantamiento|Magíster/)
})
test('El botón dispara solo una descarga de texto UTF-8 y no accede a la red',async()=>{
 let clicks=0,blob,target,revoked=false,timer
 const run=setup({...base,name:'Maga Prueba',stats:[['Espíritu',234]]},{
  Blob,URL:{createObjectURL(b){blob=b;return 'blob:local'},revokeObjectURL(h){revoked=h==='blob:local'}},
  setTimeout(fn,ms){if(ms===30000)timer=fn},
  fetch(){assert.fail('El botón no debe hacer solicitudes')},
  capture(a){target=a;clicks++}
 })
 run("document.createElement=()=>({click(){capture(this)},remove(){}});document.body.append=()=>{};head()")
 assert.match(run("$('#top').innerHTML"),/Exportar personaje para ChatGPT/)
 const click="events.click({target:{closest(){return {dataset:{do:'exportCharacter'}}}}})"
 await run("busy=true;"+click);assert.equal(clicks,0)
 await run("busy=false;"+click)
 assert.equal(clicks,1);assert.equal(target.href,'blob:local');assert.match(target.download,/\.txt$/)
 assert.equal(blob.type,'text/plain;charset=utf-8');assert.match(await blob.text(),/Espíritu = 234/)
 assert.deepEqual([...new Uint8Array(await blob.arrayBuffer()).slice(0,3)],[239,187,191])
 timer();assert(revoked)
})
test('La caché y el informe conservan la misma lectura si Blizzard devuelve equipo anterior y descartan datos ajenos',async t=>{
 const saved={...base,eq:[{type:'CHEST',id:16688}],equipmentInfo:{readAt:now-600000,modified:now-800000,extras:[{id:98000,slot:'Tabardo'}]}}
 let cached
 const env={LOCAL:{getCache:()=>saved,putCache:(_slug,p)=>{cached=p}},BLIZZARD_CLIENT_ID:'TestClient',BLIZZARD_CLIENT_SECRET:'TestKey'}
 t.mock.method(globalThis,'fetch',async u=>{
  const path=new URL(u).pathname
  if(path==='/token')return Response.json({access_token:'Example',expires_in:3600})
  if(path.endsWith('/'+slug))return Response.json({id:42,name:'Maga',surname:'Ejemplo',level:60})
  if(path.endsWith('/equipment'))return Response.json({equipped_items:[{item:{id:16682},slot:{type:'FEET'}}]},{headers:{'Last-Modified':new Date(now-900000).toUTCString()}})
  if(path.endsWith('/statistics'))return Response.json({character:{id:43},health:987654})
  return Response.json({})
 })
 const r=await app.fetch(new Request(origin+'/api/sync',{method:'POST',headers:{origin,'oai-authenticated-user-id':'test','x-azerothlab':'0.4','content-type':'application/json'},body:JSON.stringify({slug})}),env)
 assert.equal(r.status,200)
 assert.equal(cached.equipmentInfo.issue,'older')
 assert.equal(cached.equipmentInfo.readAt,saved.equipmentInfo.readAt)
 const {body}=setup(cached)('characterReport()')
 assert.match(body,/Lectura anterior conservada/);assert.match(body,/ID 16688/);assert.match(body,/ID 98000/)
 assert.doesNotMatch(body,/987654|16682/)
})
