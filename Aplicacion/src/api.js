// No se guarda ningún perfil importado. Las rutas privadas almacenan solo el plan del usuario.
const response=(body,status=200,mime='application/json; charset=utf-8')=>new Response(typeof body==='string'?body:JSON.stringify(body),{status,headers:{
 'Content-Type':mime,'Cache-Control':'private, no-store','X-Content-Type-Options':'nosniff','Referrer-Policy':'no-referrer',
 'Content-Security-Policy':"default-src 'self'; img-src 'self' data: https://*.worldofwarcraft.com https://*.blizzard.com https://wow.zamimg.com https://render.worldofwarcraft.com; style-src 'self' 'unsafe-inline'; script-src 'self'; object-src 'none'; base-uri 'none'; form-action 'self'; frame-ancestors 'self'"
}})
const err=(error,status=400)=>response({error},status)
const arr=a=>Array.isArray(a)?a:[]
const label=x=>typeof x==='string'?x:x?.es_ES||x?.en_US||x?.en_GB||x?.es_MX||''
const nameOf=x=>label(x?.name)||label(x)
const val=x=>typeof x==='number'?x:x?.effective??x?.value??x?.rating??x?.base??null
const validKey=/^[\p{L}\p{M}]{1,28}(-[\p{L}\p{M}]{1,28}){1,2}$/u
function talentInfo(s){
 const out=[]
 function walk(t,tree='',depth=0){
  if(!t||depth>8||typeof t!=='object')return
  const branch=nameOf(t.specialization)||nameOf(t.talent_tree)||nameOf(t.tree)||tree
  const name=nameOf(t.talent)||nameOf(t.spell)||nameOf(t.tooltip?.spell_tooltip?.spell)||nameOf(t)
  const rank=t.talent_rank??t.rank??t.points_spent??t.spent_points??t.points
  if(name&&typeof rank==='number'&&rank>0)out.push({name,rank,tree:branch})
  for(const [k,v] of Object.entries(t))if(!['links','_links','character','key','media','tooltip'].includes(k))walk(v,branch,depth+1)
 }
 walk(s)
 return [...new Map(out.map(a=>[a.tree+'|'+a.name,a])).values()].slice(0,200)
}
// El perfil puede carecer de nivel de objeto. Solo son imprescindibles la ranura y el ID.
const equipmentSlots=new Map()
for(const [type,aliases] of Object.entries({
 HEAD:['CABEZA'], NECK:['CUELLO'], SHOULDER:['SHOULDERS','HOMBROS'],
 BACK:['CLOAK','ESPALDA'], CHEST:['ROBE','PECHO'], WRIST:['WRISTS','MUÑECAS'],
 HANDS:['HAND','MANOS'], WAIST:['CINTURA'], LEGS:['PIERNAS'], FEET:['PIES'],
 FINGER_1:['FINGER1','RING1','ANILLO1','DEDO1'], FINGER_2:['FINGER2','RING2','ANILLO2','DEDO2'],
 TRINKET_1:['TRINKET1','ALHAJA1','ABALORIO1'], TRINKET_2:['TRINKET2','ALHAJA2','ABALORIO2'],
 MAIN_HAND:['WEAPONMAINHAND','MANO PRINCIPAL','MAINHAND'], OFF_HAND:['WEAPONOFFHAND','MANO IZQUIERDA','OFFHAND','SEGUNDA MANO'],
 RANGED:['RANGEDRIGHT','RANGEDWEAPON','WAND','VARITA','A DISTANCIA'],
 OTHER:['SHIRT','BODY','TABARD','CAMISA','TABARDO','BAG','AMMO','COSMETIC']
}))for(const key of [type,...aliases])equipmentSlots.set(slotCode(key),type)
function slotCode(v){return String(v||'').normalize('NFD').toUpperCase().replace(/[^A-Z0-9]/g,'').replace(/^INVSLOT/,'')}
function readEquipment(data){
 const rows=data?.equipped_items??data?.equippedItems
 if(!Array.isArray(rows))return {issue:'format',eq:[]}
 const seen=new Set(),eq=[],extras=[]
 for(const v of rows){
  const slot=nameOf(v?.slot),type=equipmentSlots.get(slotCode(v?.slot?.type))||equipmentSlots.get(slotCode(slot))
  const id=Number(v?.item?.id??v?.id??v?.item?.key?.href?.match?.(/\/item\/(\d+)/)?.[1])
  if(type==='OTHER'){
   const label={SHIRT:'Camisa',BODY:'Camisa',CAMISA:'Camisa',TABARD:'Tabardo',TABARDO:'Tabardo',COSMETIC:'Cosmético',AMMO:'Munición'}[slotCode(v?.slot?.type||slot)]
   if(label&&Number.isSafeInteger(id)&&id>0)extras.push({id,slot:label,name:nameOf(v)||nameOf(v.item),ilvl:val(v.level)})
   continue
  }
  if(!type||seen.has(type)||!Number.isSafeInteger(id)||id<=0)return {issue:'format',eq:[]}
  seen.add(type)
  eq.push({id,type,slot:slot||type,name:nameOf(v)||nameOf(v.item),ilvl:val(v.level),
   ench:arr(v.enchantments).map(e=>label(e?.display_string)||nameOf(e)||nameOf(e?.enchantment)||(Number.isSafeInteger(e?.enchantment_id)?'ID '+e.enchantment_id:'')).filter(Boolean),
   stats:arr(v.stats).filter(Boolean).map(a=>[nameOf(a.type)||a.type?.type,val(a)]).filter(a=>a[0])})
 }
 return {eq,extras,issue:eq.length?'':'empty'}
}
// A profession list belongs to this response only. Missing data is not an
// empty trained list, and is never filled with the previous character's jobs.
function readProfessions(value,characterId){
 const info={source:'blizzard',readAt:Date.now(),status:'missing'}
 if(value==null)return {jobs:[],jobsInfo:info}
 if(typeof value!=='object'||Array.isArray(value)||characterId&&value.character?.id&&String(characterId)!==String(value.character.id))return {jobs:[],jobsInfo:{...info,status:'invalid'}}
 const hasPrimary=Array.isArray(value.primaries),hasSecondary=Array.isArray(value.secondaries)
 if(!hasPrimary&&!hasSecondary)return {jobs:[],jobsInfo:{...info,status:'invalid'}}
 const jobs=[],seen=new Map();let malformed=0
 for(const [field,kind] of [['primaries','primary'],['secondaries','secondary']])for(const x of arr(value[field])){
  if(!x||typeof x!=='object'){malformed++;continue}
  const name=nameOf(x.profession)||nameOf(x)
  const rawId=Number(x.profession?.id??x.id),id=Number.isSafeInteger(rawId)&&rawId>0?rawId:null
  if(!name&&!id){malformed++;continue}
  const tiers=arr(x.tiers).filter(t=>t&&typeof t==='object')
  const relevant=tiers.find(t=>/classic|cl[aá]sic|forever/i.test(nameOf(t.tier)))||tiers.find(t=>Number.isFinite(t.skill_points))||x
  const numeric=n=>typeof n==='number'&&Number.isFinite(n)&&n>=0?n:null
  const lists=[x,...tiers].filter(t=>Array.isArray(t.known_recipes))
  const recipes=lists.flatMap(t=>t.known_recipes)
  const recipeIds=[...new Set(recipes.map(r=>Number(r?.id??r?.spell?.id??r)).filter(id=>Number.isSafeInteger(id)&&id>0))]
  const recipeNames=[...new Set(recipes.map(r=>nameOf(r)||nameOf(r?.spell)).filter(Boolean))]
  const job={id,name,kind,level:numeric(relevant.skill_points??x.skill_points),max:numeric(relevant.max_skill_points??x.max_skill_points),recipeIds,recipes:recipeNames,knownRecipesAvailable:lists.length>0}
  const key=id?'id:'+id:'name:'+name.toLowerCase(),previous=seen.get(key)
  if(previous){previous.recipeIds=[...new Set([...previous.recipeIds,...recipeIds])];previous.recipes=[...new Set([...previous.recipes,...recipeNames])];previous.knownRecipesAvailable||=job.knownRecipesAvailable;continue}
  seen.set(key,job);jobs.push(job)
 }
 return {jobs,jobsInfo:{...info,status:jobs.length?'ready':malformed?'invalid':'empty',partial:!!malformed||!hasPrimary||!hasSecondary,primaryAvailable:hasPrimary,secondaryAvailable:hasSecondary}}
}
// Valores de juego explícitos, sin incluir objetos de identidad ni enlaces de la API.
function characterStats(s){
 const fields={
  health:'Salud',power:nameOf(s.power_type)||'Recurso principal',intellect:'Intelecto',stamina:'Aguante',spirit:'Espíritu',
  spell_power:'Poder con hechizos',spell_crit:'Crítico mágico',spell_hit:'Golpe mágico',spell_haste:'Celeridad mágica',armor:'Armadura',
  strength:'Fuerza',agility:'Agilidad',attack_power:'Poder de ataque',ranged_attack_power:'Poder de ataque a distancia',
  healing_power:'Poder de sanación',spell_healing:'Sanación con hechizos',spell_penetration:'Penetración de hechizos',
  mana_regen:'Regeneración de maná',mana_regen_combat:'Regeneración de maná en combate',power_regen:'Regeneración del recurso',
  power_regen_combat:'Regeneración del recurso en combate',health_regen:'Regeneración de salud',
  melee_crit:'Crítico cuerpo a cuerpo',melee_hit:'Golpe cuerpo a cuerpo',melee_haste:'Celeridad cuerpo a cuerpo',
  ranged_crit:'Crítico a distancia',ranged_hit:'Golpe a distancia',ranged_haste:'Celeridad a distancia',
  crit:'Crítico',hit:'Golpe',haste:'Celeridad',defense:'Defensa',defense_skill:'Habilidad de defensa',dodge:'Esquiva',parry:'Parada',
  block:'Bloqueo',block_value:'Valor de bloqueo',resilience:'Temple',expertise:'Pericia',armor_penetration:'Penetración de armadura',
  mastery:'Maestría',versatility:'Versatilidad',lifesteal:'Robo de vida',avoidance:'Evasión',speed:'Velocidad'
 }
 for(const [key,name] of Object.entries({arcane:'Arcano',fire:'Fuego',frost:'Escarcha',nature:'Naturaleza',shadow:'Sombras',holy:'Sagrado'})){
  fields[key+'_resistance']='Resistencia · '+name
  fields[key+'_spell_power']='Poder de hechizos · '+name
  fields[key+'_damage']='Daño · '+name
 }
 for(const [key,name] of Object.entries({main_hand:'Mano principal',off_hand:'Mano izquierda',ranged:'A distancia'})){
  for(const [suffix,stat] of Object.entries({damage_min:'Daño mínimo',damage_max:'Daño máximo',speed:'Velocidad',dps:'DPS',expertise:'Pericia'}))fields[key+'_'+suffix]=name+' · '+stat
 }
 const result=[]
 for(const [key,name] of Object.entries(fields)){
  const sVal=s[key],v=val(sVal)
  if(Number.isFinite(v))result.push([name,v])
  if(Number.isFinite(sVal?.rating)&&sVal.rating!==v)result.push([name+' · índice',sVal.rating])
  if(Number.isFinite(sVal?.percent))result.push([name+' (%)',sVal.percent])
 }
 return result
}
function normalized(root,p,gear){
 for(const k of ['statistics','specializations','reputations','quests/completed']){
  const ref=p[k]?.character?.id
  if(root.id&&ref&&String(ref)!==String(root.id))p[k]=null
 }
 const s=p.statistics||{}
 const stats=characterStats(s)
 const spec=p.specializations||{}
 const {jobs,jobsInfo}=readProfessions(p.professions,root.id)
 if(['missing','invalid'].includes(jobsInfo.status))p.professions=null
 const {eq,...equipmentInfo}=gear
 const quests=p['quests/completed']
 if(!Array.isArray(quests?.quests??quests?.completed_quests))p['quests/completed']=null
 const done=arr(p['quests/completed']?.quests||p['quests/completed']?.completed_quests).map(q=>[Number(q.id||q.quest?.id||q),nameOf(q)||nameOf(q.quest)]).filter(x=>Number.isSafeInteger(x[0]))
 const reps=arr(p.reputations?.reputations).map(x=>({name:nameOf(x.faction),id:x.faction?.id,tier:x.standing?.tier,rank:nameOf(x.standing)||x.standing?.tier?.toString(),value:x.standing?.value,max:x.standing?.max})).filter(x=>x.name)
 let img=arr(p['character-media']?.assets).find(a=>a.key==='avatar')?.value||''
 if(!/^https:\/\/[a-z0-9.-]+\.(worldofwarcraft|blizzard)\.com\//i.test(img))img=''
 return {realm:nameOf(root.realm)||nameOf(root.ruleset),level:root.level,name:[root.name,root.surname].filter(a=>typeof a==='string').join(' '),race:nameOf(root.race),className:nameOf(root.character_class),guild:nameOf(root.guild),faction:nameOf(root.faction),spec:nameOf(root.active_spec)||nameOf(spec.active_specialization),last:root.last_login_timestamp,ilvl:root.equipped_item_level||null,stats,jobs,jobsInfo,eq,equipmentInfo,done,reps,talents:talentInfo(spec),img,at:Date.now(),missing:Object.keys(p).filter(k=>!p[k])}
}
function planOK(p){
 if(!p||typeof p!=='object'||Object.keys(p).some(k=>!['slug','marks','tasks','notes','detached'].includes(k))||(p.detached!==undefined&&p.detached!==true)||typeof p.slug!=='string'||(p.slug&&!validKey.test(p.slug)))return false
 if(![p.marks,p.notes].every(o=>o&&typeof o==='object'&&!Array.isArray(o))||!Array.isArray(p.tasks)||p.tasks.length>100)return false
 return Object.entries(p.marks).every(([k,v])=>/^[iqrutfecbpw][0-9]{1,16}$/.test(k)&&[true,false].includes(v))&&Object.entries(p.notes).every(([k,v])=>/^[iqrutfecbpw][0-9]{1,16}$/.test(k)&&typeof v==='string'&&v.length<=700)&&p.tasks.every(t=>t&&/^t\d{1,16}$/.test(t.id)&&typeof t.title==='string'&&t.title.length<=150&&Object.keys(t).length===2)
}
async function dbQuery(env,owner,rev,body){
 const write=rev!==undefined
 const sql=write?(rev===0?
  'INSERT INTO personal_plan (owner_key,revision,body) VALUES ($1,1,$2) ON CONFLICT(owner_key) DO NOTHING RETURNING revision':
  'UPDATE personal_plan SET body=$2,revision=revision+1 WHERE owner_key=$1 AND revision=$3 RETURNING revision'):
  'SELECT body,revision FROM personal_plan WHERE owner_key=$1'
 const args=write?(rev?[owner,body,rev]:[owner,body]):[owner]
 if(env.POOL)return (await env.POOL.query(sql,args)).rows[0]
 if(env.PG_REST_URL&&env.PG_SERVICE_KEY){
  const u=new URL('/rest/v1/rpc/azeroth_plan',env.PG_REST_URL)
  if(u.protocol!=='https:')throw Error('HTTPS required')
  const r=await fetch(u,{method:'POST',redirect:'error',headers:{'Content-Type':'application/json',apikey:env.PG_SERVICE_KEY,Authorization:'Bearer '+env.PG_SERVICE_KEY},body:JSON.stringify({p_owner:owner,p_rev:rev??null,p_body:body??null})})
  if(!r.ok)throw Error('DB')
  return (await r.json())[0]
 }
 const values=[]
 const dsql=sql.replace(/\$(\d)/g,(_,n)=>{values.push(args[Number(n)-1]);return '?'})
 return env.DB.prepare(dsql).bind(...values).first()
}
async function handler(request,env){
 const url=new URL(request.url),path=url.pathname
 if(path==='/'&&request.method==='GET')return response(page,200,'text/html; charset=utf-8')
 if(path==='/app.js')return response(client,200,'text/javascript; charset=utf-8')
 if(path==='/app.css')return response(css,200,'text/css; charset=utf-8')
 if(path==='/hyjal.svg')return response(art,200,'image/svg+xml')
 if(path==='/maga.webp')return new Response(Uint8Array.from(atob(mage),c=>c.charCodeAt(0)),{headers:{'Content-Type':'image/webp','Cache-Control':'private, max-age=86400'}})
 if(path==='/fuentes')return response(credits,200,'text/plain; charset=utf-8')
 const owner=request.headers.get('oai-authenticated-user-id')
 if(!owner)return err('Inicia sesión para acceder a tu plan privado.',401)
 const db=env.ENGINE||(env.POOL||env.PG_REST_URL&&env.PG_SERVICE_KEY?'PostgreSQL':'D1')
 try{
  if(request.method==='GET'&&['/api/prices','/api/history','/api/item'].includes(path)){
     const id=url.searchParams.get('id')
     if(path!='/api/prices'&&!/^[1-9]\d{0,6}$/.test(id||''))return err('Objeto inválido.')
     const u=path==='/api/item'?'https://nether.wowhead.com/forever/tooltip/item/'+id+'?locale=6':
      'https://forever-gold.de/api/v1/'+(path==='/api/prices'?'prices/forever.normal.alliance.eu':'item/forever.normal.alliance.eu/'+id)
     try{
      const r=await fetch(u,{redirect:'error',signal:AbortSignal.timeout(9000),headers:{Accept:'application/json'}})
      if(!r.ok)return err('Fuente externa sin respuesta.',502)
      const x=await r.json()
      if(path==='/api/item')return x.tooltip?response(itemData(x)):err('Sin ficha',404)
      if(x.market!=='forever.normal.alliance.eu')return err('Mercado incorrecto',502)
      if(path==='/api/history')return response({days:arr(x.days).slice(-45).map(d=>[+d.day,+d.median,+d.min,+d.qty])})
      if(!arr(x.items).length||!x.updated)return err('Datos insuficientes',502)
      return response({date:+x.updated,prices:Object.fromEntries(x.items.filter(i=>i.id>0).map(i=>[+i.id,[+i.min,+i.median,+i.qty]]))})
     }catch{return err('No se pudo consultar la fuente.',502)}
    }
    if(path==='/api/plan'&&request.method==='GET'){
    const row=await dbQuery(env,owner)
    const connection=await connectionState(env,owner)
    const saved=row?JSON.parse(row.body):null;const cached=env.LOCAL&&saved?.slug?await env.LOCAL.getCache(saved.slug):null;return response({connection,plan:saved,cached,characters:env.LOCAL?await env.LOCAL.profiles():[],migrated:!!env.MIGRATED,revision:Number(row?.revision||0),recovered:!!env.RECOVERED,configured:connection.managed||connection.stored,db})
  }
  if(request.method!=='POST'||!['/api/plan','/api/sync','/api/forget','/api/switch','/api/backup'].includes(path))return err('Ruta no encontrada.',404)
  if(request.headers.get('origin')!==url.origin||!request.headers.get('content-type')?.startsWith('application/json')||request.headers.get('x-azerothlab')!=='0.4')return err('Solicitud no permitida.',403)
  const txt=await request.text()
  if(txt.length>96000)return err('Plan demasiado grande.',413)
  let b;try{b=JSON.parse(txt)}catch{return err('Solicitud inválida.')}
  if(!b||typeof b!=='object')return err('Datos inválidos.')
  if(path==='/api/sync'){
   const result=await synchronize(b,env,owner)
   if(result.ok&&env.LOCAL){
    const p=await result.clone().json()
    delete p.connection
    delete p.saveWarning
    const saved=await env.LOCAL.getCache(b.slug)
    const old=saved&&(!saved.slug||saved.slug===b.slug)?saved:null
    const before=old?.equipmentInfo,info=p.equipmentInfo
    // Mantener la misma lectura que en la pestaña al reabrir el perfil.
    if(!info.issue&&before?.modified&&info.modified&&info.modified<before.modified){
     info.issue='older'
     if(!p.missing.includes('equipment'))p.missing.push('equipment')
    }
    if(p.missing.includes('equipment')){
     const reuse=!!(old?.eq?.length&&p.at-(before?.readAt||old.at)<43200000)
     p.eq=reuse?old.eq:[]
     info.retained=reuse
     info.readAt=reuse?before?.readAt||old.at:null
     info.modified=reuse?before?.modified:null
     info.extras=reuse?before?.extras:[]
    }
    if(old&&p.missing.includes('quests/completed')&&old.done?.length&&p.at-(old.questsAt||old.at)<43200000){
     p.done=old.done
     p.questsAt=old.questsAt||old.at
    }
    await env.LOCAL.putCache(b.slug,p)
   }
   return result
  }
  if(path==='/api/switch'){
   if(!env.LOCAL||typeof b.slug!=='string'||(b.slug&&!validKey.test(b.slug))||!Number.isSafeInteger(b.revision))return err('Personaje no valido.')
   const r=await env.LOCAL.switchPlan(b.slug,b.revision);if(!r)return err('Plan modificado en otra ventana. Recarga.',409)
   return response({...r,cached:b.slug?await env.LOCAL.getCache(b.slug):null,characters:await env.LOCAL.profiles()})
  }
  if(path==='/api/backup'){if(!env.LOCAL)return err('Solo modo local.');return response({file:await env.LOCAL.backup()})}
  if(path==='/api/forget'){
   const store=credentialStore(env,owner)
   if(!store||b.confirm!==true)return err('No se ha solicitado el borrado de las claves.',400)
   try{await store.clear();await env.LOCAL?.clearCache();return response({connection:await connectionState(env,owner)})}
   catch{return err('No se pudieron eliminar las credenciales guardadas.',503)}
  }
  if(!Number.isSafeInteger(b.revision)||b.revision<0||!planOK(b.plan))return err('Revisa el formato del plan.')
  const row=await dbQuery(env,owner,b.revision,JSON.stringify(b.plan))
  if(!row)return err('Tu plan ha cambiado en otro dispositivo. Vuelve a cargarlo antes de editar.',409)
  return response({revision:Number(row.revision)})
 }catch{return err('No se pudo leer o guardar el plan. Reintenta la operación.',503)}
}
export default {fetch:handler}
