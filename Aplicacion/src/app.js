const $=q=>document.querySelector(q),esc=s=>String(s??'').replace(/[<>"'&]/g,c=>'&#'+c.charCodeAt(0)+';'),norm=x=>String(x).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'')
const paths={
download:'M12 3v12m-5-5 5 5 5-5M4 15v5h16v-5',
list:'M8 5h13M8 12h13M8 19h13M3 5h1M3 12h1M3 19h1',
clock:'M12 2a10 10 0 1 1 0 20 10 10 0 0 1 0-20M12 6v6l4 2',
bell:'M5 10a7 7 0 0 1 14 0v3l2 4H3l2-4zM10 20q2 3 4 0M12 2v1',
home:'M3 3h7v7H3z M14 3h7v7h-7z M3 14h7v7H3z M14 14h7v7h-7z',
user:'M16 8a4 4 0 1 1-8 0 4 4 0 0 1 8 0M4 21q0-7 8-7t8 7',
quest:'M5 5a2 2 0 0 1 2-2h13v13a4 4 0 0 1-4 4H5a3 3 0 0 1-3-3v-1h12v1a3 3 0 0 0 3 3M5 16V5M9 8h7M9 12h4',
gear:'M12 2l8 3v6q0 7-8 11-8-4-8-11V5z M12 7l3 4-3 5-3-5Z',
route:'M4 18a2.5 2.5 0 1 0 5 0 2.5 2.5 0 1 0-5 0M15 5a2.5 2.5 0 1 0 5 0 2.5 2.5 0 1 0-5 0M9 18h8a3.5 3.5 0 0 0 0-7H7a3 3 0 0 1 0-6h8',
book:'M12 6Q7 2 2 5v14q5-3 10 1 5-4 10-1V5q-5-3-10 1v14',
sync:'M4 10a8 8 0 0 1 14-4l2 3m0-6v6h-6M20 14a8 8 0 0 1-14 4l-2-3m0 6v-6h6',
x:'M6 6l12 12M6 18L18 6',ok:'M4 12l5 5L20 6',add:'M12 4v16M4 12h16',link:'M9 15l6-6 M8 8L5 11a5 5 0 1 0 7 7l2-2m-4-8 2-2a5 5 0 0 1 7 7l-2 2',
flag:'M5 22V3m0 1q4-3 8-1t7 0v10q-3 2-7 0t-8 1',
menu:'M3 5h18M3 12h18M3 19h18',down:'M6 9l6 6 6-6',right:'M9 6l6 6-6 6',edit:'M4 20l5-1L21 7l-4-4L5 15zM13 7l4 4',
star:'M12 2l3 6 7 1-5 5 1 7-6-3-6 3 1-7-5-5 7-1Z',target:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M16 12a4 4 0 1 1-8 0 4 4 0 1 1 8 0M12 12l9-9',
crystal:'M12 2l7 6-1 8-6 6-6-6-1-8Z M5 8h14M9 8l3 14 3-14-3-6-3 6',hat:'M2 18q10 6 20 0l-4-3-2-9 3-3-7 2-6 10zM6 15q6 3 12 0M8 12q4 2 9 0',
wand:'M4 20L16 8M14 5l4-3 4 4-3 4-5-5ZM3 17l4 4M9 13l2 2',
bag:'M4 11Q4 6 12 6t8 5v9H4ZM9 6V3h6v3M4 12h6v3h4v-3h6',eye:'M2 12Q12-3 22 12 12 27 2 12ZM15 12a3 3 0 1 1-6 0 3 3 0 1 1 6 0'
}
const icon=(n,s=19)=>'<svg width="'+s+'" height="'+s+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+paths[n]+'"/></svg>'
const logo='<svg viewBox="0 0 48 48" width="38" height="38" aria-hidden="true"><path fill="none" stroke="#deb278" stroke-width="2" d="M24 2L43 14V34L24 46 5 34V14Z M5 34L24 10 43 34 24 27Z"/><path fill="#f3cf96" d="M24 15L18 28 24 25 30 28Z M24 30l-5 3 5 7 5-7Z"/></svg>'
const portrait='<svg viewBox="0 0 100 100" width="96" height="96" aria-hidden="true"><circle cx="50" cy="50" r="48" fill="#182137" stroke="#8e9bb0"/><circle cx="50" cy="35" r="15" fill="#71809a"/><path d="M20 79q0-26 30-26t30 26" fill="#71809a"/></svg>'
const nav=[['inicio','home','Hoy'],['equipo','gear','Equipo'],['misiones','quest','Misiones'],['mazmorras','target','Mazmorras'],['reputaciones','flag','Reputaciones'],['economia','bag','Economía'],['ruta','ok','Mi ruta'],['guias','book','Guías']]
const blank=()=>({slug:'',detached:true,marks:{},tasks:[],notes:{}})
function readSavedPlan(p){
 if(!p)return blank()
 // Legacy anonymous plans retain progress, but never acquire a guessed identity.
 if(!p.slug)return {...p,slug:'',detached:true}
 return p
}
let plan=blank(),profile=null,version=0,config=false,db='',ready=false,busy=false,pending=false,alertText='',timeId,section='',query='',filter='Todo',tab='',syncError=''
const allQ=chains.flatMap(x=>x[2]),allItems=new Map([...data.loot,...pre,...bis.filter(Boolean)].map(a=>[a[0],a]))
const byQ=id=>allQ.find(q=>q[0]===id)
const own=id=>profile?.eq.some(e=>e.id===id)||manualOn(id)
let known=new Set(); const completed=id=>known.has(id)||aliases[id]?.some(a=>known.has(a))
const keyQ=i=>'q'+i,keyI=i=>'i'+i
const routeKey=i=>data.route[i][3]?keyQ(data.route[i][3]):'r'+i
const auto=k=>k.startsWith('q')?completed(+k.slice(1)):k.startsWith('i')?own(+k.slice(1)):typeof professionAuto==='function'&&professionAuto(k)
const has=k=>!!(plan.marks[k]||auto(k))
const doneN=keys=>keys.filter(has).length
const progress=(v,m)=>'<div class="track"><span style="width:'+Math.min(100,v*100/(m||1))+'%"></span></div>'
const ext=(url,t)=>'<a class="out" target="_blank" rel="noopener noreferrer" href="'+esc(url)+'">'+icon('link',16)+esc(t)+'</a>'
const link=(kind,id)=>ext('https://www.wowhead.com/forever/es/'+kind+'='+Number(id),'Wowhead')
const go=(a,n,cl='')=>'<button class="'+cl+'" data-do="'+esc(a)+'">'+n+'</button>'
const pill=(v,c='')=>'<span class="pill '+c+'">'+esc(v)+'</span>'
const msg=t=>'<div class="empty">'+esc(t)+'</div>'
const pageTitle=(t,p)=>'<div class="title"><h1>'+esc(t)+'</h1><p>'+esc(p)+'</p></div>'
const box=(title,body,more='')=>'<section class="panel"><div class="head"><h2>'+title+'</h2>'+more+'</div>'+body+'</section>'
const pic=(i,n='crystal')=>'<span class="pic p'+i%5+'">'+icon(n,23)+'</span>'
const displayName=slug=>String(slug||'').split('-').filter(Boolean).map(s=>s[0].toUpperCase()+s.slice(1)).join(' ')
const names=()=>profile?.name?.includes(' ')?profile.name:displayName(plan.slug)||profile?.name||'Mi personaje'
const clock=t=>new Date(t).toLocaleString('es-ES',{dateStyle:'short',timeStyle:'short'})
const taskList=()=>routeTasks()
function notice(s){let t=$('#toast');t.textContent=s;t.className='show';clearTimeout(timeId);timeId=setTimeout(()=>t.className='',3600)}
const mark=k=>'<button aria-label="'+(auto(k)?'Confirmado en el perfil':has(k)?'Desmarcar':'Marcar')+' '+esc(k)+'" aria-pressed="'+has(k)+'" class="check '+(has(k)?'checked':'')+'" data-do="mark:'+k+'" '+(auto(k)?'disabled title="Confirmado por Blizzard"':'')+'>'+(has(k)?icon('ok',15):'')+'</button>'
function row(k,t,d,info='',tag='',symbol=''){
 return '<div class="row '+(has(k)?'finished':'')+'">'+mark(k)+symbol+'<div class="body"><b>'+rich(t)+'</b><p>'+rich(d)+'</p>'+(tag?'<div class="meta">'+tag+'</div>':'')+(plan.notes[k]?'<p class="note">'+esc(plan.notes[k])+'</p>':'')+(info?'<details><summary>Detalles</summary>'+info+'</details>':'')+'</div>'+go('note:'+k,icon('edit',16)+'<span class="sr">Nota</span>','muted')+'</div>'
}
function task([k,t,d,b]){
 let id=k[0]==='q'?+k.slice(1):null
 return row(k,t,d,(b?'<p>'+rich(b)+'</p>':'')+(id?link('quest',id):'')+(k[0]==='t'?go('delete:'+k,'Eliminar tarea','text'):''),auto(k)?pill('Blizzard','good'):'')
}
const types=['HEAD','NECK','SHOULDER','BACK','CHEST','WRIST','HANDS','WAIST','LEGS','FEET','FINGER_1','FINGER_2','TRINKET_1','TRINKET_2','MAIN_HAND','OFF_HAND','RANGED']
const connectEmpty=t=>'<section class="panel empty"><p>'+esc(t)+'</p>'+go('connect','Sincronizar con Blizzard','primary')+'</section>'
function character(){
 const p=profile
 const line=(n,v)=>'<div class="row between"><span>'+esc(n)+'</span><b>'+esc(v??'Sin datos')+'</b></div>'
 let jobs=p?.jobs?.map(j=>'<div class="row"><div class="body"><div class="between"><b>'+esc(j.name||(typeof jobName==='function'?jobName(j.id):'Profesión '+j.id))+'</b><span>'+esc(j.level??'—')+' / '+esc(j.max??'—')+'</span></div>'+(j.max&&j.level!=null?progress(j.level,j.max):'')+(j.recipes?.length?'<details><summary>Recetas · '+j.recipes.length+'</summary><p>'+esc(j.recipes.join(' · '))+'</p></details>':'')+'</div></div>').join('')
 const problem={'quests/completed':'misiones',professions:'profesiones',reputations:'reputaciones',equipment:'equipo',statistics:'estadísticas',specializations:'talentos','character-media':'imagen'}
 return classSelectors()+pageTitle(names(),p?'Datos de Blizzard consultados el '+clock(p.at)+'. Las actualizaciones del juego suelen reflejarse tras desconectar.':'Sincroniza para cargar los datos de tu personaje. Las selecciones manuales sirven para planificar.')+
 (!p?connectEmpty('Se necesita una aplicación de Battle.net para leer tu perfil. El plan manual ya está disponible.'):p.missing.length?msg('Blizzard no ha devuelto '+p.missing.map(a=>problem[a]).join(', ')+'. Se conservan tus marcas manuales.'):'')+
 '<div class="split"><div>'+box('Perfil',line('Nivel',p?.level||'Sin sincronizar')+line('Clase',p?.className||(classInfo()?className()+' · selección manual':'Sin seleccionar'))+(p?line('Especialización de Blizzard',p.spec||'Sin confirmar'):'')+line('Especialización objetivo',activeSpec()?specName():'Sin seleccionar')+line('Raza',p?.race)+line('Hermandad',p?.guild)+line('Nivel de equipo',p?.ilvl)+line('Última conexión',p?.last?clock(p.last):'Sin datos'),go('connect','Configurar','text')+go('backup','Copia local','text'))+
 box('Estadísticas',p?.stats.map(([n,v])=>line(n,typeof v==='number'?v.toLocaleString('es-ES'):v)).join('')||msg('Aún no se han obtenido estadísticas.'))+'</div><div>'+
 box('Profesiones',jobs||msg(!p?'Las profesiones se consultarán al sincronizar.':p.jobsInfo?.status==='empty'?'Blizzard no ha informado profesiones aprendidas.':'No se han podido confirmar tus profesiones. Actualiza el perfil o indícalas en Economía.'))+
 box('Talentos',p?.talents.map(x=>line([x.tree,x.name].filter(Boolean).join(' · '),x.rank)).join('')||msg('Sin rangos confirmados. Consulta tus builds objetivo en Guías.'),go('guias','Comparar builds','text'))+
 box('Equipo',line('Equipo',p?gearMessage(p):'—'),go('equipo','Ver equipo','text'))+'</div></div>'
}
async function request(path,obj){
 let r
 try{r=await fetch('/api/'+path,obj?{method:'POST',headers:{'Content-Type':'application/json','X-AzerothLab':'0.4'},body:JSON.stringify(obj)}:{cache:'no-store'})}catch{throw Error('Sin conexión. Comprueba tu red.')}
 const a=await r.json().catch(()=>({error:'Sesión caducada. Recarga la página.'}))
 if(!r.ok||a.error)throw Error(a.error||'No se pudo completar la petición.')
 return a
}
async function save(fn){
 if(!ready||pending){notice(pending?'Espera a que se guarde el cambio anterior.':'Recarga el plan para guardar tus cambios.');return false}
 pending=true;head()
 const next=structuredClone(plan)
 fn(next)
 try{
 const result=await request('plan',{revision:version,plan:next})
 plan=next;version=result.revision;applySelection();alertText='';return true
 }catch(e){alertText=e.message;notice(e.message);if(modal.open)modal.querySelector('.inside').insertAdjacentHTML('afterbegin',msg(e.message));return false}
 finally{pending=false;render()}
}
const modal=$('#modal')
function hideDialog(){if(modal.open)modal.close();modal.innerHTML=''}
function show(title,html){
 delete modal.dataset.current;delete modal.dataset.update;modal.innerHTML='<div class="head"><h2>'+esc(title)+'</h2>'+go('close',icon('x')+'<span class="sr">Cerrar</span>','muted')+'</div><div class="inside">'+html+'</div>'
 if(!modal.open)modal.showModal(); modal.scrollTop=0
}
const submit=t=>'<button class="primary" type="submit">'+esc(t)+'</button>'
let expire,characterList=[]
function restoreProfile(p,slug){
 // The cache key and an explicit cached identity must agree. Old caches without
 // a slug are accepted only in the slot requested from the local database.
 const valid=p&&slug&&(!p.slug||p.slug===slug)&&p.at>Date.now()-30*86400000
 profile=valid?{...p,slug,eq:Array.isArray(p.eq)?p.eq:[],done:Array.isArray(p.done)?p.done:[],jobs:Array.isArray(p.jobs)?p.jobs:[],stats:Array.isArray(p.stats)?p.stats:[],talents:Array.isArray(p.talents)?p.talents:[],reps:Array.isArray(p.reps)?p.reps:[],missing:Array.isArray(p.missing)?p.missing:[],img:/^https:\/\/[a-z0-9.-]+\.(worldofwarcraft|blizzard)\.com\//i.test(p.img||'')?p.img:'',equipmentInfo:{...p.equipmentInfo,readAt:p.equipmentInfo?.readAt||p.at}}:null
 clearTimeout(expire)
 if(profile){const check=()=>{if(!profile)return;const remaining=profile.at+30*86400000-Date.now();if(remaining<=0){profile=null;render()}else expire=setTimeout(check,Math.min(2147483647,remaining))};check()}
}
let appliedSelection=''
function applySelection(){
 buildMode=['pre','bis','pvp'].includes(plan.notes.w32)?plan.notes.w32:'pre'
 const signature=[plan.slug,activeClass(),activeSpec(),buildMode].join('|')
 if(signature!==appliedSelection){query='';filter='Todo';page=0;appliedSelection=signature}
 restoreSession();if(!isMage()&&tab==='Hechicero')tab='Zonas'
}
async function switchCharacter(slug){
 if(pending||!ready)return false
 if(slug===plan.slug)return true
 if(!localPlan()){notice('El selector de perfiles requiere la versión local.');return false}
 pending=true;head()
 try{const a=await request('switch',{slug,revision:version});plan=readSavedPlan(a.plan);syncError='';version=a.revision;characterList=a.characters||[];restoreProfile(a.cached,slug);applySelection();return true}
 catch(e){notice(e.message);return false}finally{pending=false;render()}
}
async function sync(body){
 if(busy||!ready)return
 busy=true;head();syncError=''
 try{
 const p=await request('sync',body)
 setConnection(p.connection)
 if(plan.slug!==body.slug&&!(await switchCharacter(body.slug)))return
 const previous=profile
 const merged=combineProfile(p,body.slug,previous)
 restoreProfile(merged,body.slug)
 const c=detectClass(p.className)
 if(c&&plan.notes.w30!==c)await save(x=>{x.notes.w30=c;delete x.notes.w31})
 loadGear()
 if(p.saveWarning)alertText=p.saveWarning
 const questResult=p.missing.includes('quests/completed')?'Misiones sin actualizar':p.done.length+' misiones'
 notice((body.remember&&connection.stored?'Conexión guardada · ':'')+gearMessage(profile)+' · '+questResult)
 }catch(e){syncError=e.message;notice(syncError);try{setConnection((await request('plan')).connection)}catch{}}
 finally{busy=false;render();if(syncError&&!modal.open)connect(!!body.clientId,displayName(body.slug))}
}
async function begin(){
 try{
 const a=await request('plan')
 version=a.revision;plan=readSavedPlan(a.plan);db=a.db;characterList=a.characters||[];restoreProfile(a.cached,plan.slug);if(a.migrated)alertText='Plan anterior migrado a SQLite. Se conserva la copia original.';if(a.recovered)alertText='Se ha recuperado el guardado anterior.';ready=true;config=a.configured;setConnection(a.connection)
 }catch(e){alertText=e.message+' La vista es de solo lectura.'}
 applySelection();navigate();startUpdateUI()
 if(config&&plan.slug)await sync({slug:plan.slug})
}
