import test from 'node:test'
import assert from 'node:assert/strict'
import vm from 'node:vm'
import {readFile,mkdtemp,rm} from 'node:fs/promises'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {connectPlan} from '../local-db.mjs'

const source=name=>readFile(new URL('../src/'+name,import.meta.url),'utf8')
async function profileUI(){
 const elements=new Map(),node=()=>({dataset:{},innerHTML:'',open:false,className:'',querySelector(){return node()},showModal(){this.open=true},close(){this.open=false}})
 const document={querySelector(q){if(!elements.has(q))elements.set(q,node());return elements.get(q)}}
 const context=vm.createContext({document,assert,console,structuredClone,setTimeout:()=>0,clearTimeout(){},Date,Response,Request,URL})
 const helpers=`const data={loot:[],route:[]},chains=[],pre=[],bis=[],aliases={},magIds=[];let buildMode='pre',page=3;
 const manualOn=()=>false,preIds=()=>[],rich=String,gearMessage=()=>'',loadGear=()=>{},localPlan=()=>true;
 const restoreSession=()=>{},render=()=>{},head=()=>{},navigate=()=>{},startUpdateUI=()=>{};
 const routeTasks=()=>plan.tasks.map(t=>[t.id,t.title,'Objetivo personal','']);
 const select=(id,options,current,label)=>'<select id="'+id+'">'+options.map(([k,v])=>'<option value="'+k+'" '+(k===current?'selected':'')+'>'+v+'</option>').join('')+'</select>';
 const matches=(...values)=>!query||values.some(v=>String(v).toLowerCase().includes(query.toLowerCase()));
 const search=()=>'<input type="search">';`
 vm.runInContext(helpers+'\n'+await source('app.js')+'\n'+await source('classes.js'),context)
 return code=>vm.runInContext(code,context)
}

test('Primera apertura vacía, migración anónima sin identidad y selección manual explícita',async()=>{
 const run=await profileUI()
 run(`assert.equal(activeClass(),'');assert.equal(activeSpec(),'');assert.equal(activeSet().length,0);assert.equal(names(),'Mi personaje');assert.equal(activeGuideRows().length,0);
 const emptyHome=adaptiveHome();assert(emptyHome.includes('Sincronizar personaje'));assert(!emptyHome.includes('/maga.webp'));assert(!emptyHome.includes('Magitruja'));
 assert.equal(classSelectors().match(/value="mage" selected/),null);
 const old={slug:'',marks:{q4182:true},notes:{q4182:'Continúo aquí'},tasks:[{id:'t42',title:'Mi tarea'}]};const migrated=readSavedPlan(old);assert.equal(migrated.slug,'');assert.equal(migrated.detached,true);assert.equal(migrated.marks.q4182,true);assert.equal(migrated.notes.q4182,'Continúo aquí');assert.equal(old.slug,'');
 const saved={...old,slug:'maga-ejemplo'};assert.equal(readSavedPlan(saved).slug,'maga-ejemplo');
 plan.notes.w30='warrior';plan.notes.w31='protection';assert.equal(activeClass(),'warrior');assert.equal(activeSpec(),'protection');assert.equal(activeSet().length,8);`)
})

test('Guías: 48 selecciones aisladas por clase, especialización y PvE/PvP; Oso usa Feral Tank',async()=>{
 const run=await profileUI()
 run(`let n=0;for(const [cls,c] of Object.entries(classes))for(const spec of Object.keys(c.specs))for(const mode of ['pre','bis','pvp']){
 profile=null;plan=blank();plan.notes={w30:cls,w31:spec,w32:mode};query='anterior';filter='Fuego';applySelection();assert.equal(query,'');assert.equal(filter,'Todo');
 const rows=activeGuideRows();assert.equal(rows.length,2,cls+'/'+spec+'/'+mode);assert(rows.every(r=>r.cls===cls&&r.spec===spec&&r.mode===mode));
 assert(rows.every(r=>r.url.includes('/'+cls+'/')));assert(rows.every(r=>mode==='pvp'?r.url.includes('foreverbattlegrounds.com'):!r.url.includes('foreverbattlegrounds.com')));
 const html=adaptiveGuides();assert(html.includes(selectionTitle().replaceAll('&','&#38;')));assert(!html.includes('históricas'));assert(!html.includes('Magitruja'));n++;
 }assert.equal(n,48);
 plan.notes={w30:'druid',w31:'guardian',w32:'pvp'};applySelection();assert.equal(pvpBuild(),'https://foreverbattlegrounds.com/classes/druid/feral-tank/');assert.equal(pvpGuide(),'https://foreverbattlegrounds.com/gearing/druid/feral-tank/');assert(bisGuide().endsWith('/druid/feral/bis-gear-tank'));
 plan.notes.w31='feral';assert(bisGuide().endsWith('/druid/feral/bis-gear-dps'));
 plan.notes.w31='restoration';assert(specTip().includes('Rejuvenecimiento'));assert(!specTip().includes('Escudo de agua'));plan.notes.w30='shaman';assert(specTip().includes('Escudo de agua'));
 `)
})

test('Cambio de personaje no hereda imagen, profesiones ni equipo; dato desconocido no inventa especialización',async()=>{
 const run=await profileUI()
 run(`plan={...blank(),slug:'maga-ejemplo'};restoreProfile({slug:'maga-ejemplo',at:Date.now(),className:'Mago',spec:'Arcano',jobs:[{id:197,name:'Sastrería'}],eq:[{id:16688,type:'CHEST'}],img:'https://render.worldofwarcraft.com/avatar.jpg'},plan.slug);assert.equal(profile.jobs[0].id,197);assert(profile.img);assert.equal(activeSpec(),'arcane');
 plan={...blank(),slug:'druida-ejemplo'};restoreProfile({slug:'druida-ejemplo',at:Date.now(),className:'Druida',spec:'Restauración',jobs:[{id:171,name:'Alquimia'},{id:182,name:'Herboristería'}],img:''},plan.slug);assert.equal(activeClass(),'druid');assert.equal(activeSpec(),'restoration');assert.equal(profile.jobs.length,2);assert.equal(profile.eq.length,0);assert.equal(profile.img,'');
 restoreProfile({slug:'maga-ejemplo',at:Date.now(),className:'Mago'},plan.slug);assert.equal(profile,null);
 restoreProfile({slug:plan.slug,at:Date.now(),className:'Druida',img:'javascript:alert(1)'},plan.slug);assert.equal(profile.img,'');assert.equal(activeSpec(),'');assert.equal(supported(),false);assert(adaptiveGuides().includes('no ha indicado tu especialización'));
 restoreProfile({slug:plan.slug,at:Date.now()-31*86400000,className:'Druida'},plan.slug);assert.equal(profile,null);
 `)
})

async function professionsAPI(){
 const context=vm.createContext({Response,Request,URL,console,Date})
 vm.runInContext((await source('api.js')).replace('export default {fetch:handler}','')+'\nthis.readJobs=readProfessions;this.normalizeProfile=normalized;',context)
 return {readJobs:context.readJobs,normalized:context.normalizeProfile}
}

test('Profesiones Blizzard: ID, categoría, todos los niveles/recetas y lista vacía frente a consulta fallida',async()=>{
 const {readJobs}=await professionsAPI()
 const response={character:{id:42},primaries:[{profession:{id:171,name:{es_ES:'Alquimia'}},tiers:[{tier:{name:'Alquimia clásica'},skill_points:285,max_skill_points:300,known_recipes:[{id:17187,name:'Transmutar: arcanita'}]},{skill_points:1,max_skill_points:75,known_recipes:[{id:11480,name:'Transmutar: oro'},{id:17187,name:'Transmutar: arcanita'}]}]},{profession:{id:182,name:'Herboristería'},skill_points:300,max_skill_points:300}],secondaries:[{profession:{id:185,name:'Cocina'},skill_points:225,max_skill_points:300,known_recipes:[]}]}
 const out=readJobs(response,42)
 assert.equal(out.jobsInfo.status,'ready');assert.equal(out.jobs.length,3)
 const alch=out.jobs.find(j=>j.id===171);assert.equal(alch.name,'Alquimia');assert.equal(alch.kind,'primary');assert.equal(alch.level,285);assert.equal(alch.max,300);assert.deepEqual([...alch.recipeIds],[17187,11480]);assert.equal(alch.knownRecipesAvailable,true)
 assert.equal(out.jobs.find(j=>j.id===185).kind,'secondary');assert.equal(out.jobs.find(j=>j.id===182).knownRecipesAvailable,false)
 assert(!out.jobs.some(j=>j.id===197||j.id===333))
 assert.equal(readJobs(null,42).jobsInfo.status,'missing');assert.equal(readJobs({},42).jobsInfo.status,'invalid');assert.equal(readJobs({primaries:[],secondaries:[]},42).jobsInfo.status,'empty')
 const malformed=readJobs({primaries:[null,{}],secondaries:[]},42);assert.equal(malformed.jobsInfo.status,'invalid');assert.equal(malformed.jobs.length,0);assert.equal(malformed.jobsInfo.partial,true)
 const unknownLevel=readJobs({primaries:[{profession:{id:171,name:'Alquimia'}}],secondaries:[]},42);assert.equal(unknownLevel.jobs[0].level,null);assert.equal(unknownLevel.jobs[0].max,null)
 const wrong=readJobs(response,84);assert.equal(wrong.jobsInfo.status,'invalid');assert.equal(wrong.jobs.length,0)
})

test('Normalización incorpora la procedencia de profesiones y no oculta respuestas ajenas o incompletas',async()=>{
 const {normalized}=await professionsAPI()
 const root={id:42,name:'Amigo',surname:'Ejemplo',level:60,character_class:{name:'Druida'}}
 const parts=professions=>({professions,equipment:true,'quests/completed':{quests:[]},reputations:{reputations:[]}})
 const good=normalized(root,parts({character:{id:42},primaries:[{profession:{id:182,name:'Herboristería'},skill_points:300,max_skill_points:300}],secondaries:[]}),{eq:[]})
 assert.equal(good.jobs[0].id,182);assert.equal(good.jobsInfo.status,'ready');assert(!good.missing.includes('professions'))
 const bad=normalized(root,parts({character:{id:99},primaries:[{profession:{id:197,name:'Sastrería'}}],secondaries:[]}),{eq:[]})
 assert.equal(bad.jobs.length,0);assert.equal(bad.jobsInfo.status,'invalid');assert(bad.missing.includes('professions'))
})


test('SQLite real: los perfiles recuperan su propia raza, clase y profesiones al cambiar y volver',async()=>{
 const dir=await mkdtemp(join(tmpdir(),'azeroth-identity-'));let db
 try{
  db=await connectPlan(dir)
  const mage={at:Date.now(),name:'Maga Ejemplo',race:'Gnomo',className:'Mago',spec:'Arcano',jobs:[{id:197,name:'Sastrería',level:300,max:300,recipeIds:[],recipes:[]}],eq:[{id:16688,type:'CHEST'}],img:'https://render.worldofwarcraft.com/maga.jpg'}
  const friend={at:Date.now(),name:'Druida Ejemplo',race:'Elfo de la noche',className:'Druida',spec:'Restauración',jobs:[{id:171,name:'Alquimia',level:285,max:300,recipeIds:[],recipes:[]},{id:182,name:'Herboristería',level:300,max:300,recipeIds:[],recipes:[]}],eq:[{id:16706,type:'CHEST'}],img:'https://render.worldofwarcraft.com/druida.jpg'}
  await db.local.putCache('maga-ejemplo',mage);await db.local.putCache('druida-ejemplo',friend)
  const run=await profileUI();let revision=0
  for(const [slug,expected] of [['maga-ejemplo',mage],['druida-ejemplo',friend],['maga-ejemplo',mage]]){
   const switched=await db.local.switchPlan(slug,revision);revision=switched.revision
   const cached=await db.local.getCache(slug)
   run('plan='+JSON.stringify(switched.plan)+';restoreProfile('+JSON.stringify(cached)+','+JSON.stringify(slug)+');applySelection();')
   assert.equal(run('profile.race'),expected.race);assert.equal(run('profile.className'),expected.className);assert.equal(run('profile.img'),expected.img)
   assert.equal(run('profile.jobs.map(j=>j.id).join(",")'),expected.jobs.map(j=>j.id).join(','));assert.equal(run('profile.eq[0].id'),expected.eq[0].id)
  }
 }finally{await db?.close();await rm(dir,{recursive:true,force:true})}
})
