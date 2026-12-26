import test from 'node:test'
import assert from 'node:assert/strict'
import {mkdtemp,readFile,rm,writeFile} from 'node:fs/promises'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {randomBytes,createCipheriv,createDecipheriv} from 'node:crypto'
import {localVault} from '../local-vault.mjs'
const key=randomBytes(32)
// Doble de prueba para aislar el guardado de las llamadas al sistema.
async function mockProtection(bytes,encrypt){
 if(encrypt){
  const iv=randomBytes(12),c=createCipheriv('aes-256-gcm',key,iv)
  return Buffer.concat([iv,c.update(bytes),c.final(),c.getAuthTag()])
 }
 const d=createDecipheriv('aes-256-gcm',key,bytes.subarray(0,12))
 d.setAuthTag(bytes.subarray(-16))
 return Buffer.concat([d.update(bytes.subarray(12,-16)),d.final()])
}
async function roundtrip(t,codec){
 const folder=await mkdtemp(join(tmpdir(),'AzerothLab prueba á '))
 t.after(()=>rm(folder,{recursive:true,force:true}))
 const file=join(folder,'BattleNet.v1.dpapi')
 const v=localVault(folder,codec),data={clientId:'fake-id',secret:'secret-of-test',token:'not-a-real-token',until:Date.now()+3600000}
 assert.equal(await v.status(),false)
 assert.ok(await v.write(data,null))
 assert.equal(await v.status(),true)
 const disk=await readFile(file)
 for(const x of [data.clientId,data.secret,data.token])assert.equal(disk.includes(Buffer.from(x)),false)
 const restart=localVault(folder,codec)
 const r=await restart.read()
 assert.deepEqual(r.value,data)
 assert.equal(await v.write({...data,token:'new-token'},r.rev),true)
 assert.equal((await restart.read()).value.token,'new-token')
 assert.equal(await v.write(data,r.rev),false)
 const rev=await restart.revision()
 await restart.clear()
 assert.equal(await v.write(data,rev),false)
 assert.equal(await v.read(),null)
 await writeFile(file,'invalid')
 await assert.rejects(v.read())
 await restart.clear()
 assert.equal(await v.status(),false)
}
test('Archivo local · reinicio, sustitución, borrado y escritura obsoleta',t=>roundtrip(t,mockProtection))
test('DPAPI de Windows · ida y vuelta real',{skip:process.platform!=='win32'},t=>roundtrip(t))
