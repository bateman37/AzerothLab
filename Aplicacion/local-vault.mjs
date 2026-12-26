// Solo el proceso local puede leer estas claves. PowerShell recibe datos por stdin.
import {spawn} from 'node:child_process'
import {join} from 'node:path'
import {readFile,mkdir,writeFile,rename,rm} from 'node:fs/promises'
import {randomUUID,createHash} from 'node:crypto'

function dpapi(bytes,protect){
 const root=process.env.SystemRoot||'C:\\Windows'
 const shell=join(root,'System32','WindowsPowerShell','v1.0','powershell.exe')
 const cmd=[
  "$ErrorActionPreference='Stop'",
  'Add-Type -AssemblyName System.Security',
  '$data=[Convert]::FromBase64String([Console]::In.ReadToEnd())',
  "$salt=[Text.Encoding]::UTF8.GetBytes('AzerothLab/Battle.net/v1')",
  '$out=[Security.Cryptography.ProtectedData]::'+(protect?'Protect':'Unprotect')+'($data,$salt,[Security.Cryptography.DataProtectionScope]::CurrentUser)',
  '[Console]::Out.Write([Convert]::ToBase64String($out))'
 ].join(';')
 return new Promise((resolve,reject)=>{
  const child=spawn(shell,['-NoLogo','-NoProfile','-NonInteractive','-Command',cmd],{
   windowsHide:true,stdio:['pipe','pipe','ignore'],timeout:12000,
   env:{SystemRoot:root,windir:root,TEMP:process.env.TEMP,TMP:process.env.TMP,USERPROFILE:process.env.USERPROFILE,LOCALAPPDATA:process.env.LOCALAPPDATA,APPDATA:process.env.APPDATA,PATH:join(root,'System32')}
  })
  let result=''
  const fail=()=>reject(Error('Protección de Windows no disponible.'))
  child.once('error',fail);child.stdin.on('error',fail)
  child.stdout.on('data',v=>{result+=v.toString('ascii');if(result.length>65536)child.kill()})
  child.once('close',code=>{
   const enc=result.trim()
   if(code!==0||!enc||enc.length>65536||!/^[A-Za-z0-9+/]+=*$/.test(enc))return fail()
   resolve(Buffer.from(enc,'base64'))
  })
  child.stdin.end(bytes.toString('base64'))
 })
}
export function localVault(dir,codec=process.platform==='win32'?dpapi:null){
 if(!codec)return null
 const file=join(dir,'BattleNet.v1.dpapi')
 let chain=Promise.resolve()
 function locked(fn){
  const task=chain.then(fn)
  chain=task.catch(()=>{})
  return task
 }
 async function current(){
  try{
   const bytes=await readFile(file)
   return {rev:createHash('sha256').update(bytes).digest('hex'),bytes}
  }catch(e){if(e.code!=='ENOENT')throw e;return null}
 }
 return {
  kind:'windows',
  status:()=>locked(async()=>!!await current()),
  read:()=>locked(async()=>{
   const stored=await current()
   if(!stored)return null
   const raw=await codec(stored.bytes,false)
   try{return {value:JSON.parse(raw.toString('utf8')),rev:stored.rev}}finally{raw.fill(0)}
  }),
  write:(value,rev)=>locked(async()=>{
   if(((await current())?.rev??null)!==rev)return false
   const raw=Buffer.from(JSON.stringify(value))
   let sealed
   try{sealed=await codec(raw,true)}finally{raw.fill(0)}
   if(!sealed?.length)throw Error('No se pudo cifrar.')
   await mkdir(dir,{recursive:true,mode:0o700})
   const tmp=file+'.'+randomUUID()+'.tmp'
   try{
    await writeFile(tmp,sealed,{mode:0o600,flag:'wx',flush:true})
    await rename(tmp,file)
   }finally{await rm(tmp,{force:true}).catch(()=>{})}
   return true
  }),
  revision:()=>locked(async()=>(await current())?.rev??null),
  clear:()=>locked(()=>rm(file,{force:true}))
 }
}