import test from 'node:test'
import assert from 'node:assert/strict'
import {DatabaseSync} from 'node:sqlite'
import {readFileSync} from 'node:fs'
import {randomUUID} from 'node:crypto'
import vm from 'node:vm'
import {parseHTML} from 'linkedom'
import pg from 'pg'
import app from '../worker/index.js'

const schema=readFileSync('drizzle/0000_plan.sql','utf8')
function d1(){
 const sql=new DatabaseSync(':memory:')
 sql.exec(schema)
 return {DB:{prepare:q=>({bind:(...args)=>({first:()=>sql.prepare(q).get(...args)})})}}
}
const base='https://example.test'
const req=(env,p='/api/plan',data,owner='a',origin=base)=>app.fetch(new Request(base+p,{method:data?'POST':'GET',headers:{origin,'Content-Type':'application/json','x-azerothlab':'0.4','oai-authenticated-user-id':owner},body:data?JSON.stringify(data):undefined}),env)
const plan={slug:'maga-ejemplo',tasks:[{id:'t12',title:'Gandling'}],notes:{t12:'Apuntar grupo'},marks:{i16686:true}}
async function flow(env){
 const owner=randomUUID()
 const read=async()=>await (await req(env,undefined,null,owner)).json()
 const write=(revision,p=plan)=>req(env,undefined,{revision,plan:p},owner)
 assert.equal((await read()).plan,null)
 assert.equal((await (await write(0)).json()).revision,1)
 assert.equal((await write(0)).status,409)
 assert.equal((await req(env,undefined,null,randomUUID()).then(x=>x.json())).plan,null)
 assert.deepEqual((await read()).plan,plan)
 const updated={...plan,marks:{q4182:true}}
 assert.equal((await (await write(1,updated)).json()).revision,2)
 assert.equal((await write(1)).status,409)
 assert.deepEqual((await read()).plan,updated)
}
test('SQL de D1 con SQLite · identidad, persistencia y ediciones concurrentes',()=>flow(d1()))
test('PostgreSQL · guardado y concurrencia en transacción reversible',{skip:!process.env.TEST_DATABASE_URL},async()=>{
 const client=new pg.Client({connectionString:process.env.TEST_DATABASE_URL,connectionTimeoutMillis:4000})
 await client.connect()
 try{
  await client.query('BEGIN')
  await client.query(schema.replace('CREATE TABLE IF NOT EXISTS','CREATE TEMPORARY TABLE'))
  await flow({POOL:client})
 }finally{await client.query('ROLLBACK');await client.end()}
})
test('Acceso anónimo, origen ajeno y campos no persistibles',async()=>{
 const e=d1(),post={revision:0,plan}
 assert.equal((await req(e,undefined,null,'')).status,401)
 assert.equal((await req(e,undefined,post,'a','https://foreign.test')).status,403)
 for(const extra of [{secret:'fixture'},{done:[]},{notes:[]},{tasks:[null]},{marks:{arbitrary:true}}])
 assert.equal((await req(e,undefined,{revision:0,plan:{...plan,...extra}})).status,400)
 assert.equal((await req(e,'/api/sync',{slug:'mal'})).status,400)
 assert.equal((await req(e,'/api/sync',{slug:plan.slug})).status,428)
})
test('OAuth de prueba, perfil parcial, privacidad, equipo, profesiones, talentos y misiones',async t=>{
 const e=d1()
 const calls=[]
 const parts={'':{name:'Maga',surname:'Ejemplo',level:60},equipment:{equipped_items:[{item:{id:16686},name:'Corona',slot:{type:'HEAD',name:'Cabeza'}}]},statistics:{intellect:{effective:275}},specializations:{talents:[{talent:{name:'Prueba'},talent_rank:3}]},professions:{primaries:[{profession:{name:'Sastrería'},tiers:[{skill_points:290,max_skill_points:300}]}]},'quests/completed':{quests:[{id:4182,name:'La amenaza'}]},'character-media':{assets:[]}}
 t.mock.method(globalThis,'fetch',async(u,opt)=>{
  calls.push(u)
  if(u==='https://oauth.battle.net/token')return Response.json({access_token:'token-prueba'})
  const url=new URL(u)
  if(url.searchParams.get('namespace')!=='profile-forever-eu'||opt.headers.Authorization!=='Bearer token-prueba')return new Response(null,{status:401})
  const key=url.pathname.replace('/profile/wow/character/maga-ejemplo','').replace(/^\//,'')
  return parts[key]?Response.json(parts[key]):new Response(null,{status:503})
 })
 const resp=await req(e,'/api/sync',{slug:plan.slug,clientId:'client-test',secret:'secret-test'})
 const p=await resp.json()
 assert.equal(calls.length,9)
 assert.equal(resp.status,200)
 assert.deepEqual(p.missing,['reputations'])
 assert.equal(p.eq[0].id,16686);assert.equal(p.done[0][0],4182)
 assert.equal(p.jobs[0].level,290);assert.equal(p.talents[0].rank,3)
 assert.equal(p.stats[0][1],275)
 assert.doesNotMatch(JSON.stringify(p),/token-prueba|client-test|secret-test/)
 assert.equal((await (await req(e)).json()).plan,null)
})
test('Las nueve vistas y todas las pestañas funcionan con y sin perfil',async()=>{
 const html=await (await req({},'/')).text()
 const js=await (await req({},'/app.js')).text()
 const {window,document}=parseHTML(html)
 window.scrollTo=()=>{}
 const context=vm.createContext({window,document,location:{hash:''},assert,structuredClone,fetch:()=>{},setTimeout,clearTimeout})
 vm.runInContext(js.replace(/begin\(\)\s*$/,'')+`
 ready=true; navigate()
 assert.equal(nav.length,8);assert.equal(Object.keys(draws).length,9)
 assert.equal(names(),'Mi personaje');plan.notes={w30:'mage',w31:'arcane'};applySelection()
 assert.equal(readSavedPlan({slug:'',marks:{q4182:true}}).marks.q4182,true)
 assert.equal(readSavedPlan({slug:'',detached:true}).slug,'')
 assert.equal(readSavedPlan({slug:'otra-maga'}).slug,'otra-maga')
 assert.equal(dungeonGroups().length,6);const before=dungeonGroups().find(x=>x.zone==='UBRS').preN
 plan.marks.i13968=true;plan.marks.i22268=true
 assert.equal(dungeonGroups().find(x=>x.zone==='UBRS').preN,before-2)
 plan=blank()
 assert.equal(chains[0][2].length,16)
 assert.equal(magIds.map(keyI).filter(has).length,0)
 plan.notes={w30:'mage',w31:'arcane',w9100:'[197,333]',w197:'205',w333:'225'};plan.marks.i16683=true;applySelection()
 assert.equal(pre.length,17); assert.equal(bis.filter(Boolean).length,16)
 assert.ok([...pre,...bis.filter(Boolean),...allQ,...data.loot].every(t=>Number.isSafeInteger(t[0])&&t[0]>0))
 for(const p of [null,{level:60,name:'Test',at:Date.now(),done:[[4182,'Dragonantes']],eq:[{name:'Corona',type:'HEAD',id:16686,ench:[],stats:[]}],stats:[],talents:[],reps:[],jobs:[],missing:['reputations']}]){
 profile=p
 for(const id of Object.keys(draws)) for(const t of (section=id,sectionTabs())||['']){
 location.hash='#'+id+':'+encodeURIComponent(t);navigate()
 assert.equal(section,id);assert.equal(tab,t)
 assert.ok($('#main').textContent.length>20)
 assert.ok(!$('#main').textContent.includes('undefined'))
 }
 }
 assert.ok(has('i16686')&&has('q4182'))
 assert.ok(!plan.marks.q4182)

 location.hash='#misiones:Zonas';navigate()
 query='4182';render();assert.ok($('#main').textContent.includes('Estepas Ardientes'))
 location.hash='#misiones:Zonas:46';navigate();query='4182';render()
 assert.ok($('#main').textContent.includes('Entregada'))
 query='9999';render();assert.ok(!$('#main').textContent.includes('Dragonantes'))
 modal.showModal=()=>modal.open=true;modal.close=()=>modal.open=false
 for(const q of allQ){questModal(q[0]);assert.ok(modal.textContent.length>15)}
 for(const m of ['pre','pvp','bis']){
 buildMode=m
 assert.equal((equipment().match(/data-slot=/g)||[]).length,17)
 for(let i=0;i<17;i++){slotModal(i);assert.ok(modal.textContent.includes('Llevas puesto'))}
 }
 for(const id of [16683,13968,14152,278229,20749]){itemModal(id);assert.ok(modal.textContent.includes(itemName(id)))}
 assert.equal(statusItem(16686),'Equipado')
 assert.equal(statusItem(16683),'Lo tengo')
 assert.ok(rich('Toga del Archimago').includes('data-tip="14152"'))
 assert.equal(questState(questIndex.get(4182)),0)
 assert.equal(questState(questIndex.get(4183)),1)
 assert.equal(questState(questIndex.get(4184)),2)
 assert.ok(atlas.quests.length>3000&&atlas.recipes.length>650)
 assert.ok(getPoints(616).some(x=>x[5]===93615))
 assert.ok(Number.isFinite(deValue(16683)))
 assert.ok(Number.isFinite(cost(atlas.recipes.find(r=>r[6]===14152))))
 assert.ok(!money(NaN).includes('0'))
 for(let r of [197,333]){
 assert.ok(levelingPlan(r).includes('Lista de compra'))
 const x=pathFor(r,r===197?205:225)
 assert.equal(x.l,300);assert.ok(x.total>0)
 assert.equal(x.books.size,x.sequence.filter(s=>s.fee).length)
 }
 assert.equal(gearAt(0).id,16686);assert.ok(compare(0).includes('Las cifras describen el cambio'));assert.ok(!compare(0).includes('Valor orientativo'))
 plan.notes.w600='226935';assert.equal(gearAt(0).id,16686)
 plan.notes.w100616='q.93615.313.503';assert.equal(restoreTrail(616).length,1)
 assert.equal(target(15),undefined)

 profile.reps=[{name:'Alba Argenta',id:529,rank:'Reverenciado'}];assert.ok(repReady(0))
 profile=null;render();assert.equal(gearAt(0).id,226935);assert.ok(!has('q4182'));assert.equal(questState(questIndex.get(4182)),4)
 `,context)
})

test('Consultas de mercado y fichas limitadas a identificadores y al mercado de la maga',async t=>{
 const e=d1()
 assert.equal((await req(e,'/api/history?id=x')).status,400)
 assert.equal((await req(e,'/api/item?id=123',null,'')).status,401)
 const market='forever.normal.alliance.eu'
 const mock=t.mock.method(globalThis,'fetch',async u=>{
   if(u.includes('wowhead'))return Response.json({name:'Sombrero',icon:'inv_head_04',quality:2,tooltip:'<b><!--stat5-->+15</b>'})
   if(u.includes('prices'))return Response.json({market,updated:1,items:[{id:14047,min:260,median:300,qty:200}]})
   return Response.json({market,days:[{day:20111,median:300,min:200,qty:25}]})
 })
 assert.equal((await (await req(e,'/api/item?id=42')).json()).stats[1],15)
 assert.deepEqual((await (await req(e,'/api/prices')).json()).prices[14047],[260,300,200])
 assert.deepEqual((await (await req(e,'/api/history?id=14047')).json()).days,[[20111,300,200,25]])
 assert.equal(mock.mock.calls.length,3)
 mock.mock.restore()
})
