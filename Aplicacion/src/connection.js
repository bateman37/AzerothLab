let connection={kind:'once',stored:false,managed:false}
function setConnection(c){
 if(c){connection=c;config=!!(c.managed||c.stored)}
}
const actionButton=(k,n,style='text')=>go(k,n,style).replace('<button','<button type="button"')
function connectionPanel(edit){
 const {kind,stored,managed,unavailable}=connection
 const local=kind==='windows',canSave=local||kind==='web'
 const place=local?'en este PC':'en tu cuenta de la web privada'
 const remove=stored?actionButton('forget','Olvidar claves','text erase'):''
 if(managed)return '<div class="credential"><b>Credenciales configuradas en el servidor</b><p>La conexión usa las variables de entorno.</p>'+remove+'</div>'
 if(stored&&!edit)return '<div class="credential savedBox"><b>'+icon('ok')+' Conexión guardada</b><p>Las claves están cifradas '+place+'. El token se renueva al sincronizar cuando hace falta.</p><div class="flex">'+actionButton('changeKeys','Cambiar claves')+remove+'</div></div>'
 return '<div class="credential"><b>'+(stored?'Sustituir credenciales':'Credenciales de aplicación')+'</b><p>Usa las claves de tu aplicación de '+ext('https://develop.battle.net/access/clients','Battle.net')+'. Nunca escribas la contraseña de juego.</p>'+
 '<label>Client ID<input name="cid" autocomplete="off" spellcheck="false" autocapitalize="off" required maxlength="256"></label><label>Client Secret<input name="secret" type="password" autocomplete="new-password" spellcheck="false" required maxlength="256"></label>'+
 (canSave?'<label class="saveChoice"><input name="remember" type="checkbox" checked '+(stored?'disabled':'')+'>Recordar conexión '+place+'</label><small>'+(stored?'Conservarás las anteriores hasta que se valide la nueva conexión. '+actionButton('keepKeys','Cancelar cambio'):local?'Windows cifra las claves y el token para tu usuario. Desmarca la casilla para una sola consulta.':'Tus claves y el token se cifran en el servidor y se vinculan a tu cuenta. Desmarca la casilla para una sola consulta.')+'</small>':
 '<small>'+(unavailable?'El guardado de claves no está disponible. ':'')+'Solo se usarán para esta consulta.</small>')+'</div>'
}
function connect(edit=false,slug=displayName(plan.slug)){
 if(busy)return notice('La sincronización está en curso.')
 show('Conectar personaje','<form id="syncForm" class="connectForm"><label>Nombre y apellido · Forever EU<input required name="slug" placeholder="Nombre Apellido" value="'+esc(slug)+'" maxlength="58"></label>'+
 (characterList.length?'<label>Personajes guardados'+select('savedCharacter',[['','Seleccionar…'],...characterList.map(s=>[s,displayName(s)])],'','Personajes guardados')+'</label>':'')+connectionPanel(edit)+'<p class="error" role="alert">'+esc(syncError)+'</p>'+submit('Sincronizar ahora')+'</form><div class="connectInfo"><p>'+esc(db)+' · Cada personaje conserva sus propias marcas y objetivos.</p><div class="flex">'+go('name','Guardar solo el nombre','text')+(plan.slug?go('unlink','Desvincular personaje','text'):'')+'</div></div>')
}
async function forgetKeys(){
 if(busy||!confirm('¿Borrar el Client ID, el secreto y el token guardados aquí? Se conservarán el personaje y todas las marcas.'))return
 const btn=modal.querySelector('[data-do="forget"]')
 if(btn)btn.disabled=true
 busy=true;head()
 try{
  const a=await request('forget',{confirm:true})
  setConnection(a.connection);profile=null;syncError='';clearTimeout(expire);hideDialog()
  notice('Claves eliminadas. Tu progreso sigue guardado.')
 }catch(e){if(btn)btn.disabled=false;const el=modal.querySelector('.error');if(el)el.textContent=e.message;else notice(e.message)}
 finally{busy=false;render()}
}