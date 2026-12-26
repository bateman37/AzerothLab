import {DatabaseSync} from 'node:sqlite'
import {readFile,mkdir,rename,copyFile,rm,stat} from 'node:fs/promises'
import {gunzipSync} from 'node:zlib'
import {join} from 'node:path'
import {homedir} from 'node:os'
export const dataFolder=join(process.env.LOCALAPPDATA || join(homedir(),'.local','share'),'AzerothLab')
const schema=`CREATE TABLE IF NOT EXISTS personal_plan(owner_key TEXT PRIMARY KEY,revision INTEGER NOT NULL,body TEXT NOT NULL);
CREATE TABLE IF NOT EXISTS characters(slug TEXT PRIMARY KEY,body TEXT NOT NULL);
CREATE TABLE IF NOT EXISTS profile_cache(slug TEXT PRIMARY KEY,at INTEGER NOT NULL,body TEXT NOT NULL);
CREATE TABLE IF NOT EXISTS meta(key TEXT PRIMARY KEY,value TEXT NOT NULL);`
const ttl=30*86400000
const exists=async p=>{try{await stat(p);return true}catch(e){if(e.code==='ENOENT')return false;throw e}}
export async function connectPlan(root=dataFolder){
 await mkdir(root,{recursive:true,mode:0o700})
 const file=join(root,'AzerothLab.db'),prev=join(root,'AzerothLab.anterior.db'),temp=prev+'.tmp'
 let db,recovery=false,migrated=false
 function open(p){let d=new DatabaseSync(p);try{if(d.prepare('PRAGMA quick_check').get().quick_check!=='ok')throw Error('Base danada');return d}catch(e){d.close();throw e}}
 const fresh=!(await exists(file))
 if(!fresh){try{db=open(file)}catch(e){if(!(await exists(prev)))throw Error('SQLite no se puede abrir; se conserva el original.');const checked=open(prev);checked.close();await rename(file,file+'.danado-'+Date.now());await copyFile(prev,file);db=open(file);recovery=true}}
 else db=open(file)
 db.exec('PRAGMA journal_mode=DELETE; PRAGMA synchronous=FULL; PRAGMA busy_timeout=5000;'+schema)
 // The old compressed database is never modified. Retry migration after interruption.
 if(!db.prepare("SELECT value FROM meta WHERE key='migration' ").get()){
  const legacy=[join(root,'AzerothLab.pg.gz'),join(root,'AzerothLab.anterior.pg.gz')];let imported=false,found=false,lastError
  for(const old of legacy){if(!(await exists(old)))continue;found=true;let pg
   try{const {PGlite}=await import('@electric-sql/pglite');const raw=gunzipSync(await readFile(old),{maxOutputLength:256*1024*1024});pg=await PGlite.create({loadDataDir:new Blob([raw])});const rows=(await pg.query('SELECT owner_key,revision,body FROM personal_plan')).rows;
    db.exec('BEGIN IMMEDIATE');try{for(const r of rows){JSON.parse(r.body);db.prepare('INSERT OR IGNORE INTO personal_plan VALUES (?,?,?)').run(r.owner_key,r.revision,r.body)}db.prepare("INSERT INTO meta VALUES ('migration','legacy')").run();db.exec('COMMIT')}catch(e){db.exec('ROLLBACK');throw e}imported=true;migrated=true;if(old===legacy[1])recovery=true;break
   }catch(e){lastError=e}finally{await pg?.close().catch(()=>{})}}
  if(found&&!imported){db.close();throw Error('No se pudo migrar el plan antiguo. Los archivos .pg.gz siguen intactos. '+String(lastError?.message||'').slice(0,120))}
  if(!imported)db.prepare("INSERT INTO meta VALUES ('migration','clean')").run()
 }
 function prune(){db.prepare('DELETE FROM profile_cache WHERE at<=?').run(Date.now()-ttl)}
 prune()
 let chain=Promise.resolve()
 function locked(fn){const run=chain.then(fn);chain=run.catch(()=>{});return run}
 async function backup(){await rm(temp,{force:true});db.exec("VACUUM INTO '"+temp.replaceAll("'","''")+"'");await rename(temp,prev)}
 const pool={query(sql,params){return locked(async()=>{const values=[];const text=sql.replace(/\$(\d+)/g,(_,n)=>{values.push(params[+n-1]);return '?'});if(/^(INSERT|UPDATE) /i.test(sql))await backup();return {rows:db.prepare(text).all(...values)}})}}
 const local={
  profiles:()=>locked(()=>{prune();const row=db.prepare("SELECT body FROM personal_plan WHERE owner_key='personal'").get();return [...new Set([row&&JSON.parse(row.body).slug,...db.prepare('SELECT slug FROM characters ORDER BY slug').all().map(r=>r.slug)].filter(Boolean))]}),
  getCache:slug=>locked(()=>{prune();const r=db.prepare('SELECT body FROM profile_cache WHERE slug=?').get(slug);return r?JSON.parse(r.body):null}),
  putCache:(slug,p)=>locked(()=>{prune();db.prepare('INSERT INTO profile_cache VALUES (?,?,?) ON CONFLICT(slug) DO UPDATE SET at=excluded.at,body=excluded.body').run(slug,p.at,JSON.stringify(p))}),
  switchPlan:(slug,rev)=>locked(async()=>{const row=db.prepare("SELECT revision,body FROM personal_plan WHERE owner_key='personal'").get();if((row?.revision||0)!==rev)return null;const old=row?JSON.parse(row.body):null;if(old?.slug===slug)return {plan:old,revision:rev};await backup();db.exec('BEGIN IMMEDIATE');try{if(old?.slug)db.prepare('INSERT INTO characters VALUES (?,?) ON CONFLICT(slug) DO UPDATE SET body=excluded.body').run(old.slug,row.body);const saved=slug?db.prepare('SELECT body FROM characters WHERE slug=?').get(slug):null;const firstName=slug&&old&&!old.slug&&!db.prepare('SELECT slug FROM characters LIMIT 1').get();const plan=saved?JSON.parse(saved.body):firstName?{slug,marks:old.marks,notes:old.notes,tasks:old.tasks}:{slug,marks:{},notes:{},tasks:[],...(!slug?{detached:true}:{})};const revision=rev+1;db.prepare("INSERT INTO personal_plan VALUES ('personal',?,?) ON CONFLICT(owner_key) DO UPDATE SET revision=excluded.revision,body=excluded.body").run(revision,JSON.stringify(plan));db.exec('COMMIT');return {plan,revision}}catch(e){db.exec('ROLLBACK');throw e}}),
  clearCache:()=>locked(()=>db.exec('DELETE FROM profile_cache')),
  backup:()=>locked(async()=>{await backup();return prev})
 }
 return {pool,local,engine:'SQLite local · Este PC',recovery,migrated,close:async()=>{await chain;db.close()}}
}
