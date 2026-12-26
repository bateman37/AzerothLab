import test from 'node:test'
import assert from 'node:assert/strict'
import {DatabaseSync} from 'node:sqlite'
import {readFileSync} from 'node:fs'
import {randomBytes} from 'node:crypto'
import app from '../worker/index.js'

function web(){
 const db=new DatabaseSync(':memory:')
 for(const f of ['0000_plan','0001_battle_vault'])db.exec(readFileSync('drizzle/'+f+'.sql','utf8'))
 return {db,env:{AZEROTHLAB_VAULT_KEY:randomBytes(32).toString('hex'),DB:{prepare:q=>({bind:(...args)=>({first:()=>db.prepare(q).get(...args)})})}}}
}
const slug='maga-prueba',host='https://test.invalid'
const manual={clientId:'example-client',secret:'example-secret',remember:true,slug}
const request=(env,path,params,owner='alice',origin=host)=>app.fetch(new Request(host+'/api/'+path,{method:params?'POST':'GET',headers:{'oai-authenticated-user-id':owner,origin,'x-azerothlab':'0.4','content-type':'application/json'},body:params?JSON.stringify(params):undefined}),env)
function setup(t){
 const s={calls:0,deny:false,ttl:3600,revoked:'',empty:false}
 t.mock.method(globalThis,'fetch',async(u,opt)=>{
  if(u==='https://oauth.battle.net/token'){
   s.calls++
   if(s.deny)return new Response(null,{status:401})
   return Response.json({access_token:'example-token-'+s.calls,expires_in:s.ttl})
  }
  assert.equal(new URL(u).hostname,'eu.api.blizzard.com')
  if(opt.headers.Authorization==='Bearer '+s.revoked)return new Response(null,{status:401})
  if(s.empty)return new Response(null,{status:404})
  return Response.json({name:'Maga',surname:'Prueba',level:60})
 })
 return s
}
test('Web · autorización, aislamiento, renovación con 401 y borrado sin alterar el plan',async t=>{
 const {db,env}=web(),s=setup(t)
 const plan={slug,marks:{q42:true},notes:{w333:'232'},tasks:[]}
 assert.equal((await request(env,'plan',{plan,revision:0})).status,200)
 let r=await request(env,'sync',manual)
 assert.equal(r.status,200)
 const body=await r.json()
 assert.deepEqual(body.connection,{kind:'web',stored:true,managed:false})
 assert.doesNotMatch(JSON.stringify(body),/example-client|example-secret|example-token/)
 let record=()=>db.prepare('SELECT * FROM battle_vault WHERE owner_key=?').get('alice')
 const old=record()
 assert.ok(old.sealed)
 assert.doesNotMatch(JSON.stringify(old),/example-/)
 const info=await (await request(env,'plan')).json()
 assert.equal(info.configured,true)
 assert.doesNotMatch(JSON.stringify(info),/example-|sealed/)
 assert.equal((await request(env,'sync',{slug},'bob')).status,428)
 assert.equal((await request(env,'sync',{slug})).status,200)
 assert.equal(s.calls,1)
 s.revoked='example-token-1'
 assert.equal((await request(env,'sync',{slug})).status,200)
 assert.equal(s.calls,2)
 assert.notEqual(record().sealed,old.sealed)
 const after=record()
 s.deny=true
 assert.equal((await request(env,'sync',{...manual,secret:'invalid-value'})).status,403)
 assert.deepEqual(record(),after)
 s.deny=false
 assert.equal((await request(env,'forget',{confirm:true},'alice','https://foreign.invalid')).status,403)
 assert.equal((await request(env,'forget',{confirm:true},'')).status,401)
 assert.equal((await request(env,'forget',{confirm:false})).status,400)
 await request(env,'forget',{confirm:true},'bob')
 assert.deepEqual(record(),after)
 assert.equal((await request(env,'forget',{confirm:true})).status,200)
 assert.equal(record(),undefined)
 assert.deepEqual((await (await request(env,'plan')).json()).plan,plan)
 assert.equal((await request(env,'sync',{slug})).status,428)
})
test('Web · sesión puntual, token caducado, protección y cambio de credenciales',async t=>{
 const {db,env}=web(),s=setup(t)
 const saved=async()=> (await (await request(env,'plan')).json()).connection.stored
 await request(env,'sync',{...manual,remember:false})
 assert.equal(await saved(),false)
 s.empty=true
 assert.equal((await request(env,'sync',manual)).status,404)
 assert.equal(await saved(),false)
 s.empty=false
 await request(env,'sync',manual)
 assert.equal(await saved(),true)
 const real=Date.now
 t.mock.method(Date,'now',()=>real()+3700000)
 const prev=s.calls
 assert.equal((await request(env,'sync',{slug})).status,200)
 assert.equal(s.calls,prev+1)
 assert.equal((await request(env,'sync',{...manual,clientId:'another-client'})).status,200)
 db.exec("INSERT INTO battle_vault SELECT 'bob',rev,sealed FROM battle_vault WHERE owner_key='alice'")
 assert.equal((await request(env,'sync',{slug},'bob')).status,409)
 assert.equal((await request(env,'sync',{slug})).status,200)
 const broken={...env,AZEROTHLAB_VAULT_KEY:randomBytes(32).toString('hex')}
 assert.equal((await request(broken,'sync',{slug})).status,409)
 const basic={...env,AZEROTHLAB_VAULT_KEY:undefined}
 assert.equal((await request(basic,'sync',manual)).status,409)
 assert.equal((await request(basic,'sync',{...manual,remember:false})).status,200)
 assert.equal((await request({...basic,BLIZZARD_CLIENT_ID:manual.clientId,BLIZZARD_CLIENT_SECRET:manual.secret},'sync',{slug})).status,200)
})
test('Servidor · un fallo de cifrado no se notifica como guardado',async t=>{
 setup(t)
 const VAULT={kind:'windows',status:async()=>false,revision:async()=>null,write:async()=>{throw Error('locked')}}
 const r=await (await request({VAULT},'sync',manual)).json()
 assert.match(r.saveWarning,/no se ha podido guardar/)
 assert.equal(r.connection.stored,false)
 assert.equal(r.level,60)
})
