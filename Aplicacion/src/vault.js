// Solo servidor. La identidad procede de la sesión verificada de la web privada.
function credentialStore(env,owner){
 if(env.VAULT)return env.VAULT
 if(!env.DB||env.POOL||env.PG_REST_URL||!/^[0-9a-f]{64}$/.test(env.AZEROTHLAB_VAULT_KEY||''))return null
 const codec=new TextEncoder()
 const algorithm=iv=>({name:'AES-GCM',iv,additionalData:codec.encode('AzerothLab/v1/'+owner)})
 const key=()=>crypto.subtle.importKey('raw',Uint8Array.from(env.AZEROTHLAB_VAULT_KEY.match(/../g),b=>parseInt(b,16)),'AES-GCM',false,['encrypt','decrypt'])
 const one=(sql,...args)=>env.DB.prepare(sql).bind(owner,...args).first()
 const revision=async()=>(await one('SELECT rev FROM battle_vault WHERE owner_key=?'))?.rev??null
 return {
  kind:'web',revision,status:async()=>!!await revision(),
  async read(){
   const row=await one('SELECT sealed,rev FROM battle_vault WHERE owner_key=?')
   if(!row)return null
   const sealed=Uint8Array.from(atob(row.sealed),c=>c.charCodeAt(0))
   const raw=await crypto.subtle.decrypt(algorithm(sealed.slice(0,12)),await key(),sealed.slice(12))
   return {rev:row.rev,value:JSON.parse(new TextDecoder().decode(raw))}
  },
  async write(value,previous){
   const iv=crypto.getRandomValues(new Uint8Array(12))
   const encrypted=new Uint8Array(await crypto.subtle.encrypt(algorithm(iv),await key(),codec.encode(JSON.stringify(value))))
   const sealed=btoa(String.fromCharCode(...iv,...encrypted))
   const rev=crypto.randomUUID()
   // Solo la versión que se leyó puede renovarse. Olvidar gana a una renovación en curso.
   return !!await (previous==null
    ?one('INSERT INTO battle_vault (owner_key,rev,sealed) VALUES (?,?,?) ON CONFLICT(owner_key) DO NOTHING RETURNING rev',rev,sealed)
    :env.DB.prepare('UPDATE battle_vault SET rev=?,sealed=? WHERE owner_key=? AND rev=? RETURNING rev').bind(rev,sealed,owner,previous).first())
  },
  clear:()=>one('DELETE FROM battle_vault WHERE owner_key=? RETURNING rev')
 }
}
const managed=e=>!!(e.BLIZZARD_CLIENT_ID&&e.BLIZZARD_CLIENT_SECRET)
async function connectionState(env,owner){
 const vault=credentialStore(env,owner)
 try{return {kind:vault?.kind||'once',stored:!!(vault&&await vault.status()),managed:managed(env)}}
 catch{return {kind:'once',stored:false,managed:managed(env),unavailable:true}}
}
