import test from 'node:test'
import assert from 'node:assert/strict'
import vm from 'node:vm'
import app from '../worker/index.js'
import {mkdtemp,rm,writeFile,readFile} from 'node:fs/promises'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {gzipSync} from 'node:zlib'
import {PGlite} from '@electric-sql/pglite'
import {connectPlan} from '../local-db.mjs'
function el(){return {innerHTML:'',dataset:{},style:{},classList:{remove(){},toggle(){}},addEventListener(){},append(){},scrollTop:0,open:false,showModal(){this.open=true},close(){this.open=false}}}
async function ui(source){const js=await (await app.fetch(new Request('http://127.0.0.1:47604/app.js'),{})).text();const elements=new Map();const document={querySelector(q){if(!elements.has(q))elements.set(q,el());return elements.get(q)},addEventListener(){},body:el()};return vm.runInContext(js.replace(/begin\(\)\s*$/,'')+'\n'+source,vm.createContext({document,window:{addEventListener(){},scrollTo(){}},location:{hostname:'127.0.0.1',hash:'#equipo'},console,structuredClone,setTimeout,clearTimeout,assert}))}
test('48 combinaciones: renderizado de equipo, objetivos, comparacion y vistas; misiones sin paginacion',async()=>{
 await ui(`ready=true;let results=[];for(const [cls,c] of Object.entries(classes))for(const spec of Object.keys(c.specs)){let sets=[];for(const mode of ['pre','bis','pvp']){plan.notes={w30:cls,w31:spec,w32:mode};applySelection();section='equipo';tab='';render();const lists=Array.from({length:17},(_,i)=>rankList(i));assert(lists.flat().length>20,cls+'/'+spec+'/'+mode);sets.push(JSON.stringify(lists));assert($('#main').innerHTML.includes(selectionTitle().replaceAll('&','&#38;')));assert(compare(0,lists[0][0]).length>50);assert(preIds().length>10);for(const sec of Object.keys(draws)){section=sec;tab='';render();assert($('#main').innerHTML.length>25,sec)}results.push([cls,spec,mode,lists.flat().length]);}assert.equal(new Set(sets).size,3,cls+'/'+spec)};assert.equal(results.length,48);assert.equal(detectClass('Druida'),'druid');assert.equal(detectClass('Guerrero'),'warrior');section='misiones';tab='Zonas';render();assert(!$('#main').innerHTML.includes('class="pager"'));assert(!$('#main').innerHTML.includes('data-do="map'));tab='Onyxia';render();assert(!$('#main').innerHTML.includes('class="pager"'));assert.equal(($('#main').innerHTML.match(/data-do="mark:q/g)||[]).length,16);console.log(JSON.stringify(results))`)
})
test('Migracion real PGlite 0.9.5, conservacion, aislamiento y copia SQLite',async()=>{
 const dir=await mkdtemp(join(tmpdir(),'az-migrate-'));let pg,db;try{const a={slug:'maga-prueba',notes:{w31:'arcane',q4182:'nota'},marks:{i16686:true,q4182:true},tasks:[{id:'t42',title:'Gandling'}]};pg=await PGlite.create();await pg.exec('CREATE TABLE personal_plan(owner_key TEXT PRIMARY KEY, revision INTEGER,body TEXT)');await pg.query('INSERT INTO personal_plan VALUES ($1,$2,$3)',['personal',7,JSON.stringify(a)]);const dump=await pg.dumpDataDir('none');const bytes=gzipSync(Buffer.from(await dump.arrayBuffer()));await writeFile(join(dir,'AzerothLab.pg.gz'),bytes);await pg.close();pg=null;db=await connectPlan(dir);assert.equal(db.migrated,true);const read=async()=>JSON.parse((await db.pool.query('SELECT body,revision FROM personal_plan WHERE owner_key=$1',['personal'])).rows[0].body);assert.deepEqual(await read(),a);const b=await db.local.switchPlan('picaro-prueba',7);assert.deepEqual(b.plan.marks,{});assert.equal(b.revision,8);const c=await db.local.switchPlan('maga-prueba',8);assert.deepEqual(c.plan,a);assert.deepEqual(new Set(await db.local.profiles()),new Set(['maga-prueba','picaro-prueba']));await db.local.putCache('maga-prueba',{at:Date.now(),eq:[]});assert(await db.local.getCache('maga-prueba'));await db.local.putCache('picaro-prueba',{at:Date.now()-31*86400000});assert.equal(await db.local.getCache('picaro-prueba'),null);await db.local.backup();assert.deepEqual(await readFile(join(dir,'AzerothLab.pg.gz')),bytes);await db.close();db=null;db=await connectPlan(dir);assert.deepEqual(await read(),a);assert.equal(db.migrated,false)}finally{await pg?.close();await db?.close();await rm(dir,{recursive:true,force:true})}
})

test('Planificador: 48 perfiles/objetivos, todas las instancias, puestos exactos, filtros y estado de equipo',async()=>{
 await ui(`ready=true;let rendered=0,rankChecks=0,counts=[];section='mazmorras';tab='Prioridad';
 for(const [cls,c] of Object.entries(classes))for(const spec of Object.keys(c.specs))for(const mode of ['pre','bis','pvp']){
  plan=blank();profile=null;plan.notes={w30:cls,w31:spec,w32:mode};applySelection();query='';filter='Todo';farmId='';farmGrouping='ranura';render();
  const rows=farmRows();assert(rows.length>0,cls+'/'+spec+'/'+mode);assert($('#main').innerHTML.includes('data-do="farm:scholo"'));assert($('#main').innerHTML.includes('data-do="farm:shaper"'));assert(!$('#main').innerHTML.includes('class="pager"'));
  for(const row of rows){assert(farmInstances[row.source.run]);for(const r of row.ranks){const l=rankList(r.i);assert.equal(l[r.rank-1],row.id);assert.equal(r.total,l.length);rankChecks++}}
  const s=farmSummary(rows);assert.equal(s.n,new Set(rows.map(r=>r.id)).size);assert(s.first<=s.top&&s.top<=s.n);assert(s.score<=85);
  for(const id of Object.keys(farmInstances)){farmId=id;render();rendered++;assert($('#main').innerHTML.includes(esc(farmName(id))));assert(!$('#main').innerHTML.includes('class="pager"'))}
  farmId='';tab='Botín';for(const grouping of ['ranura','jefe','ranking']){farmGrouping=grouping;render();assert($('#main').innerHTML.includes('farmPlace'));}
  let first=rows[0];query=String(first.id);filter='Todo';assert(rows.filter(farmFilter).some(r=>r.id===first.id));filter='Top 3';assert(rows.filter(farmFilter).every(r=>r.best<=3));query='';filter='Todo';
  let r=first.ranks[0];plan.notes['w'+(600+r.i)]=String(first.id);assert.equal(farmRows().find(x=>x.id===first.id).ranks.find(t=>t.i===r.i).code,'equipped');delete plan.notes['w'+(600+r.i)];plan.marks[keyI(first.id)]=true;assert(farmRows().filter(x=>x.id===first.id).every(x=>!x.pending));filter='Ya tengo';assert(farmRows().filter(farmFilter).some(x=>x.id===first.id));
  if(spec==='protection')assert(rankList(15).every(id=>itemRaw(id)[4]===14));if(['guardian','feral','enhancement','arms'].includes(spec))assert.equal(rankList(15).length,0);
  counts.push([cls,spec,mode,s.n]);tab='Prioridad';
 }
 assert.equal(counts.length,48);assert.equal(rendered,48*Object.keys(farmInstances).length);console.log('planner details rendered',rendered,'rank checks',rankChecks,'coverage by profile',JSON.stringify(counts));
 plan=blank();profile=null;plan.notes={w30:'mage',w31:'arcane',w32:'pre'};applySelection();location.hash='#mazmorras:Prioridad:0';navigate();assert.equal(farmId,'scholo');location.hash='#mazmorras:Prioridad:shaper';navigate();assert.equal(farmId,'shaper');assert($('#main').innerHTML.includes('data-do="item:280031"'));location.hash='#mazmorras:Prioridad';navigate();assert.equal(farmId,'');
 `)
})
