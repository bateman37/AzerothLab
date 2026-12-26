async function synchronize(b,env,owner,network=fetch){
 const slug=typeof b.slug==='string'?b.slug.normalize('NFC').toLowerCase():''
 if(!validKey.test(slug))return err('Escribe nombre y apellido tal como aparecen en Forever.')
 const server=managed(env),manual=!server&&(b.clientId!=null||b.secret!=null)
 const store=credentialStore(env,owner)
 const saveNew=manual&&b.remember===true
 if(saveNew&&!store)return err('Este entorno no puede guardar las claves. Puedes hacer una consulta puntual.',409)
 let previous=null,credentials
 try{
  if(server)credentials={clientId:env.BLIZZARD_CLIENT_ID,secret:env.BLIZZARD_CLIENT_SECRET}
  else if(manual){
   credentials={clientId:b.clientId,secret:b.secret}
   if(saveNew)previous=await store.revision()
  }else if(store){
   const record=await store.read()
   previous=record?.rev??null
   credentials=record?.value
  }
 }catch{return err('No se pudieron leer las claves guardadas. Puedes sustituirlas u olvidarlas.',409)}
 const {clientId,secret}=credentials||{}
 if(!clientId||!secret)return err('Faltan las credenciales de aplicación de Battle.net.',428)
 if(![clientId,secret].every(x=>typeof x==='string'&&/^[!-~]{4,256}$/.test(x))||clientId.includes(':'))return err('Revisa las credenciales de aplicación.')
 const timed=(url,options)=>network(url,{...options,signal:AbortSignal.timeout(12000),redirect:'error'})
 const validToken=t=>typeof t==='string'&&/^[!-~]{1,8192}$/.test(t)
 let updated=false,automatic=!server&&!manual,renewing
 async function issue(){
  const auth=await timed('https://oauth.battle.net/token',{method:'POST',headers:{Authorization:'Basic '+btoa(clientId+':'+secret),'Content-Type':'application/x-www-form-urlencoded'},body:'grant_type=client_credentials'})
  if(!auth.ok){
   if(auth.status===429)return err('Battle.net está limitando las consultas. Inténtalo más tarde.',429)
   if(auth.status>=500)return err('Battle.net no está disponible. Inténtalo más tarde.',502)
   return err('Battle.net no ha autorizado la aplicación. Comprueba el Client ID y el secreto.',403)
  }
  const {access_token,expires_in}=await auth.json()
  if(!validToken(access_token))return err('Battle.net no devolvió un token válido.',502)
  const ttl=Number(expires_in)
  credentials.token=access_token
  credentials.until=Number.isFinite(ttl)&&ttl>0?Date.now()+Math.min(ttl,86400)*1000:0
  updated=true
 }
 try{
  if(!validToken(credentials.token)||!(credentials.until>Date.now()+60000)){
   const failed=await issue()
   if(failed)return failed
  }
  const get=async path=>{
   const url='https://eu.api.blizzard.com/profile/wow/character/'+encodeURIComponent(slug)+(path?'/'+path:'')+'?namespace=profile-forever-eu&locale=es_ES'
   const call=()=>timed(url,{headers:{Authorization:'Bearer '+credentials.token,Accept:'application/json','Cache-Control':'no-cache',Pragma:'no-cache'}})
   const used=credentials.token
   const first=await call()
   if(first.status!==401||!automatic)return first
   if(used===credentials.token){
    if(updated)return first
    const failed=await (renewing??=issue())
    if(failed)return failed
   }
   return call()
  }
  const c=await get('')
  if(c.status===404)return err('No se encuentra el personaje en Europa. Comprueba el nombre, sal del personaje y espera unos minutos.',404)
  if(!c.ok)return err(c.status===429?'Límite de Blizzard alcanzado. Vuelve a intentarlo más tarde.':c.status===401||c.status===403?'Battle.net rechazó la conexión. Revisa las claves de la aplicación.':'Perfil no disponible en Blizzard ('+c.status+').',502)
  const root=await c.json()
  if(!root.name||!root.level)return err('El perfil no tiene el formato esperado.',502)
  const parts=['equipment','statistics','specializations','professions','reputations','quests/completed','character-media']
  // Revalidar en origen no obliga al juego a publicar una sesión abierta.
  // Un único reintento para equipo transitoriamente ilegible o no disponible.
  async function fetchGear(){
   for(let attempt=0;attempt<2;attempt++){
    try{
     const r=await get('equipment')
     if(!r.ok){
      if(r.status>=500&&!attempt){await r.body?.cancel();continue}
      return {eq:[],issue:'http',status:r.status}
     }
     const modified=Date.parse(r.headers.get('Last-Modified')||'')
     const data=await r.json()
     if(root.id&&data?.character?.id&&String(root.id)!==String(data.character.id))return {eq:[],issue:'character'}
     const parsed=readEquipment(data)
     if(!parsed.issue||attempt)return {...parsed,modified:Number.isFinite(modified)?modified:null}
    }catch(error){
     if(attempt||error?.name==='TimeoutError')return {eq:[],issue:error?.name==='SyntaxError'?'format':'network'}
    }
   }
  }
  const result=Object.fromEntries(parts.map(k=>[k,null]))
  let gear
  for(let i=0;i<parts.length;i+=4)await Promise.all(parts.slice(i,i+4).map(async k=>{
    if(k==='equipment'){
     gear=await fetchGear()
     result[k]=!gear.issue
    }else{
     try{const r=await get(k);result[k]=r.ok?await r.json():null}catch{result[k]=null}
    }
  }))
  const p=normalized(root,result,gear)
  if(updated&&(saveNew||automatic)){
   try{
    const safe={clientId,secret}
    if(credentials.until>Date.now()+60000)Object.assign(safe,{token:credentials.token,until:credentials.until})
    if(!await store.write(safe,previous))p.saveWarning='La conexión cambió en otra ventana. Se ha respetado ese cambio.'
   }catch{p.saveWarning='Perfil actualizado, pero no se ha podido guardar la nueva conexión. Inténtalo otra vez.'}
  }
  p.connection=await connectionState(env,owner)
  return response(p)
 }catch{return err('No se pudo contactar con Battle.net. Comprueba la red o vuelve a intentarlo.',502)}
}