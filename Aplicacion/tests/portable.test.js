import test from 'node:test'
import assert from 'node:assert/strict'
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import {mkdtemp,readFile,writeFile,rm,stat} from 'node:fs/promises'
import {tmpdir} from 'node:os'
import {fileURLToPath} from 'node:url'
import {join} from 'node:path'
import {setTimeout as delay} from 'node:timers/promises'

const cwd=fileURLToPath(new URL('../',import.meta.url))
const url='http://127.0.0.1:47604'
test('INICIAR · instalación limpia, doble inicio, reinicio y recuperación del plan', {timeout:80000},async t=>{
 const root=await mkdtemp(join(tmpdir(),'AzerothLab prueba ñ '))
 const procEnv={...process.env,LOCALAPPDATA:root,AZEROTHLAB_DATABASE_URL:'',AZEROTHLAB_BLIZZARD_CLIENT_ID:'',AZEROTHLAB_BLIZZARD_CLIENT_SECRET:''}
 const active=new Set()
 t.after(async()=>{
  for(const p of active)if(p.exitCode===null&&p.signalCode===null){p.kill('SIGKILL');await once(p,'exit').catch(()=>{})}
  await rm(root,{recursive:true,force:true})
 })
 function launch(){
  const p=spawn(process.execPath,['local.mjs','--sin-navegador'],{cwd,env:procEnv,stdio:['ignore','pipe','pipe']})
  active.add(p)
  p.output=''
  for(const stream of [p.stdout,p.stderr])stream.on('data',data=>p.output+=data.toString())
  p.once('exit',()=>active.delete(p))
  return p
 }
 async function start(){
  const p=launch()
  for(let i=0;i<180;i++){
   if(p.exitCode!==null)assert.fail(p.output)
   if(p.output.includes(url))return p
   await delay(120)
  }
  assert.fail('Inicio lento '+p.output)
 }
 async function end(p,abrupt=false){
  const done=once(p,'exit')
  p.kill(abrupt?'SIGKILL':'SIGTERM')
  await done
 }
 const get=async()=>await (await fetch(url+'/api/plan')).json()
 const write=(plan,revision,origin=url)=>fetch(url+'/api/plan',{method:'POST',headers:{origin,'content-type':'application/json','x-azerothlab':'0.4'},body:JSON.stringify({plan,revision})})
 const first=await start()
 const js=await (await fetch(url+'/app.js')).text()
 assert.equal((await get()).plan,null)
 const second=launch()
 const [code]=await once(second,'exit')
 assert.equal(code,0)
 assert.match(second.output,/ya estaba iniciada/)
 const a={slug:'maga-ejemplo',marks:{q4182:true,i16686:true},notes:{q4182:'Misiones del sábado'},tasks:[{id:'t42',title:'Gandling'}]}
 assert.equal((await write(a,0,'https://other.invalid')).status,403)
 assert.equal((await write(a,0)).status,200)
 assert.equal((await write(a,0)).status,409)
 await end(first,true)
 const next=await start()
 const saved=await get()
 assert.equal(saved.revision,1)
 assert.deepEqual(saved.plan,a)
 const b={...a,tasks:[],notes:{...a.notes,w604:'14152',w100616:'q.93615.313.503'},marks:{...a.marks,c18457:true,f14152:true,i14152:true,b1:true}}
 assert.equal((await write(b,1)).status,200)
 await end(next)
 const last=await start()
 assert.deepEqual((await get()).plan,b)
 await end(last)
 const file=join(root,'AzerothLab','AzerothLab.db')
 assert.ok((await stat(file)).size>4096)
 await writeFile(file,'Test: damaged snapshot')
 const recovery=await start()
 const restored=await get()
 assert.equal(restored.recovered,true)
 assert.deepEqual(restored.plan,a)
 assert.equal((await write(b,1)).status,200)
 await end(recovery)
 const stable=await start()
 assert.deepEqual((await get()).plan,b)
 assert.equal((await get()).recovered,false)
 await end(stable)
})