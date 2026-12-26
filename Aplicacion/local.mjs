import {createServer} from 'node:http'
import {spawn} from 'node:child_process'
import {join} from 'node:path'
import {readFile} from 'node:fs/promises'
import {pathToFileURL} from 'node:url'
import {once} from 'node:events'
import {connectPlan,dataFolder} from './local-db.mjs'
import {localVault} from './local-vault.mjs'
import app from './worker/index.js'

const vault=localVault(dataFolder)
const host='127.0.0.1',port=47604,origin='http://'+host+':'+port
let db,ready=false,ending=false
const appVersion=JSON.parse(await readFile(new URL('./package.json',import.meta.url),'utf8')).version
const version='AzerothLab-Windows-'+appVersion
const managed=!!(process.send&&process.env.AZEROTHLAB_BOOT_ROOT)
let updater,exitRequested=false,activeWrites=0
const send=m=>new Promise((resolve,reject)=>process.send(m,e=>e?reject(e):resolve()))
if(managed){const {createUpdater}=await import(pathToFileURL(join(process.env.AZEROTHLAB_BOOT_ROOT,'boot','updater.mjs')).href);updater=createUpdater({current:appVersion,managed,onInstall:async v=>{if(exitRequested)throw Error('La aplicacion se esta cerrando.');exitRequested=true;await finish();await send({type:'install',version:v});process.exit(75)}})}
const updateStatus=()=>updater?.get()||{status:'unmanaged',current:appVersion,message:'Inicia con INICIAR.bat para utilizar el actualizador.'}
const json=(res,status,data)=>{res.writeHead(status,{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store','X-Content-Type-Options':'nosniff'});res.end(JSON.stringify(data))}
function openBrowser(){
 console.log('Abre '+origin+' en tu navegador si no se abre automáticamente.')
 if(process.platform!=='win32'||process.argv.includes('--sin-navegador')||process.env.AZEROTHLAB_BOOT_RESTART==='1')return
 // Sólo se abre una URL fija que apunta a este proceso local.
 const cmd=join(process.env.SystemRoot||'C:\\Windows','System32','cmd.exe')
 const p=spawn(cmd,['/d','/c','start','',origin+'/'],{windowsHide:true,stdio:'ignore'})
 p.on('error',()=>console.log('Abre la dirección indicada manualmente.'))
 p.unref()
}
const server=createServer(async(req,res)=>{
 function stop(code,msg){
  res.writeHead(code,{'Content-Type':'text/plain; charset=utf-8','Cache-Control':'no-store'})
  res.end(msg)
 }
 try{
  if(req.headers.host!==host+':'+port||!/^\/(?!\/)/.test(req.url))return stop(400,'Dirección local no válida')
  if(req.headers.origin&&req.headers.origin!==origin)return stop(403,'Origen no permitido')
  if(req.headers['sec-fetch-site']==='cross-site'&&req.url.startsWith('/api/'))return stop(403,'Acceso no permitido')
  if(!['GET','POST'].includes(req.method))return stop(405,'Método no admitido')
  if(req.method==='GET'&&req.url==='/estado-local')return stop(200,version+(ready?' listo':' iniciando'))
  if(!ready||ending)return stop(503,'Preparando el plan local. Vuelve a cargar en unos segundos.')
  if(req.method==='POST'&&req.headers.origin!==origin)return stop(403,'Origen no válido')
  const parts=[];let size=0
  for await(const buf of req){size+=buf.length;if(size>110000)return stop(413,'Solicitud demasiado grande');parts.push(buf)}
  if(req.url==='/api/actualizaciones'&&req.method==='GET')return json(res,200,updateStatus())
  if(['/api/actualizaciones/comprobar','/api/actualizaciones/instalar'].includes(req.url)){
   if(req.method!=='POST'||req.headers['x-azerothlab']!=='update-v1'||!req.headers['content-type']?.startsWith('application/json'))return json(res,403,{error:'Solicitud no permitida.'})
   if(!updater)return json(res,409,{error:'Inicia con INICIAR.bat.'})
   let body;try{body=JSON.parse(Buffer.concat(parts).toString('utf8'))}catch{return json(res,400,{error:'Solicitud no valida.'})}
   if(req.url.endsWith('/comprobar'))return json(res,200,await updater.check(true))
   if(activeWrites)return json(res,409,{error:'Hay cambios o sincronizaciones en curso. Intentalo al finalizar.'})
   try{return json(res,202,updater.install(body?.version))}catch(e){return json(res,409,{error:e.message})}
  }
  if(req.method==='POST'&&['downloading','verifying','restarting'].includes(updateStatus().status))return json(res,409,{error:'Actualizacion en curso. Espera al reinicio.'})
  const headers=new Headers({'oai-authenticated-user-id':'personal'})
  for(const name of ['origin','content-type','x-azerothlab'])if(req.headers[name])headers.set(name,req.headers[name])
  const request=new Request(origin+req.url,{method:req.method,headers,body:size?Buffer.concat(parts):undefined})
  const writing=req.method==='POST';if(writing)activeWrites++
  try{const result=await app.fetch(request,{VAULT:vault,POOL:db.pool,ENGINE:db.engine,RECOVERED:db.recovery,LOCAL:db.local,MIGRATED:db.migrated,
   BLIZZARD_CLIENT_ID:process.env.AZEROTHLAB_BLIZZARD_CLIENT_ID,
   BLIZZARD_CLIENT_SECRET:process.env.AZEROTHLAB_BLIZZARD_CLIENT_SECRET})
  const bytes=Buffer.from(await result.arrayBuffer())
  res.writeHead(result.status,Object.fromEntries(result.headers));res.end(bytes)
  }finally{if(writing)activeWrites--}
 }catch{if(!res.headersSent)stop(500,'Error al procesar la solicitud.');else res.end()}
})
let closing
async function finish(){
 if(ending)return closing
 ending=true
 closing=(async()=>{if(process.stdin.isTTY&&process.stdin.isRaw)process.stdin.setRawMode(false);process.stdin.pause();if(server.listening){await new Promise(resolve=>{server.close(resolve);server.closeIdleConnections()})}if(db)await db.close()})();return closing
}
async function run(){
 console.log('AzerothLab '+appVersion+'   |   Alianza nivel 60   |   EU Normal')
 try{
  server.listen(port,host)
  await once(server,'listening')
 }catch(e){
  if(e.code!=='EADDRINUSE')throw e
  for(let tries=0;tries<15;tries++){
   const r=await fetch(origin+'/estado-local',{redirect:'error',signal:AbortSignal.timeout(2000)})
   const state=await r.text()
   if(state===version+' listo'){console.log('La aplicación ya estaba iniciada.');openBrowser();return}
   if(state!==version+' iniciando')break
   await new Promise(r=>setTimeout(r,500))
  }
  throw new Error('El puerto 47604 está ocupado. Cierra la otra instancia y vuelve a abrir INICIAR.bat.')
 }
 console.log('Preparando tu plan. La primera apertura puede tardar unos segundos...')
 db=await connectPlan()
 if(managed){
  const health=await app.fetch(new Request(origin+'/api/plan',{headers:{'oai-authenticated-user-id':'personal'}}),{VAULT:vault,POOL:db.pool,ENGINE:db.engine,LOCAL:db.local});if(!health.ok)throw Error('No se pudo leer el plan local al verificar el arranque.');const planHealth=await health.json();if(!Number.isSafeInteger(planHealth.revision))throw Error('Respuesta de plan no valida.');
  const committed=new Promise((resolve,reject)=>{const timeout=setTimeout(()=>reject(Error('El lanzador no confirmo la version.')),120000);const handler=m=>{if(m?.type==='commit'){clearTimeout(timeout);process.off('message',handler);resolve()}};process.on('message',handler);process.once('disconnect',()=>{clearTimeout(timeout);reject(Error('Lanzador desconectado.'))})});
  await send({type:'ready',version:appVersion});await committed
 }
 ready=true
 console.log(db.engine)
 console.log('Tus datos se guardan en '+dataFolder)
 console.log('Deja esta ventana abierta mientras usas AzerothLab. Para salir pulsa Q o Ctrl+C.')
 const stop=()=>{if(exitRequested)return;exitRequested=true;finish().then(()=>process.exit(0)).catch(()=>process.exit(1))}
 process.once('SIGINT',stop)
 process.once('SIGTERM',stop)
 if(managed)process.once('disconnect',stop)
 if(process.stdin.isTTY){
  process.stdin.setRawMode(true)
  process.stdin.resume()
  process.stdin.on('data',data=>{
   const c=data.toString().toLowerCase()
   if(c==='q'||c==='\u0003'){
    stop()
   }
  })
 }
 openBrowser()
 if(updater){void updater.check();setInterval(()=>void updater.check(),6*60*60*1000).unref()}
}
run().catch(async err=>{
 console.error('No se ha podido iniciar AzerothLab.')
 console.error(String(err.message||'Verifica la carpeta de datos.').slice(0,320))
 await finish().catch(()=>{})
 if(managed)process.exit(1)
 process.exitCode=1
})
