import test from 'node:test'
import assert from 'node:assert/strict'
import vm from 'node:vm'
import {readFile} from 'node:fs/promises'
const base=new URL('../src/',import.meta.url)
async function context(){
 const atlas=JSON.parse(await readFile(new URL('atlas.json',base),'utf8'))
 const code=(await Promise.all(['professions.js','market.js','agenda.js'].map(x=>readFile(new URL(x,base),'utf8')))).join('\n')
 const c=vm.createContext({assert,console,Date,JSON,Number,Math,Set,Map,atlas,book:{prices:{},date:1}})
 vm.runInContext(`let plan={notes:{},marks:{},tasks:[]},profile=null,buildMode='pre',tab='Profesiones',filter='Todo',query='';
 const norm=x=>String(x).toLowerCase().normalize('NFD').replace(/[\\u0300-\\u036f]/g,'');
 const esc=x=>String(x??'').replace(/[<>"'&]/g,c=>'&#'+c.charCodeAt(0)+';');
 const ext=(url,t)=>'<a href="'+url+'">'+t+'</a>',go=(a,t,c='')=>'<button data-do="'+a+'">'+t+'</button>',pill=(t)=>'<span>'+t+'</span>',msg=t=>'<p>'+t+'</p>',box=(t,b)=>'<section><h2>'+t+'</h2>'+b+'</section>',icon=()=>'',mark=k=>'<button data-mark="'+k+'"></button>',submit=t=>'<button>'+t+'</button>',select=()=>'',clock=x=>new Date(x).toISOString(),item=id=>'Item '+id,itemRaw=id=>atlas.items[id]||[],itemName=id=>atlas.items[id]?.[0]||'',matches=()=>true,paged=(a,fn)=>a.map(fn).join(''),progress=()=>'',rich=x=>x;
 const actionButton=(a,t,c='')=>go(a,t,c).replace('<button','<button type="button"');
 const activeClass=()=>plan.notes.w30||'',classInfo=()=>['mage','rogue','shaman','druid','warrior'].includes(activeClass())?{}:null,specName=()=>plan.notes.w31||'Sin especialización',isMage=()=>activeClass()==='mage';
 const has=k=>!!plan.marks[k]||professionAuto(k),doneN=ks=>ks.filter(has).length;
 const chains=[['Onyxia','',[ [4182,'Inicio','Zona','Instrucción'],[6502,'Amuleto','UBRS','Final'] ]]],preIds=()=>[],keyI=id=>'i'+id;
 `+code,c)
 return c
}
const run=(c,s)=>vm.runInContext(s,c)
test('Profesiones reales, ausentes y cambio de personaje no heredan Sastrería ni Encantamiento',async()=>{
 const c=await context()
 run(c,`assert.equal(activeJobs().length,0);assert.equal(levelJob(197),null);assert(!professionTabs().includes('Sastrería'));assert(!professionPanel().includes('205'));
 profile={jobs:[{id:182,name:'Herbalism',level:241,max:300},{id:171,name:'Alchemy',level:275,max:300}],jobsInfo:{status:'ready'},missing:[]};
 assert.deepEqual(Array.from(activeJobs(),j=>j.id),[182,171]);assert(professionTabs().includes('Alquimia'));assert(!professionTabs().includes('Desencantar'));assert(!professionTabs().includes('Sastrería'));assert(!professionTabs().includes('Encantamiento'));assert.equal(levelJob(171),275);
 assert(professionGuideCards().includes('/alchemy'));assert(professionGuideCards().includes('/herbalism/'));assert(!professionGuideCards().includes('/tailoring'));assert(!professionGuideCards().includes('/enchanting'));
 plan.notes.w197='205';assert.equal(levelJob(197),null);
 profile={jobs:[],jobsInfo:{status:'missing'},missing:['professions']};assert.equal(activeJobs().length,0);assert(!professionTabs().includes('Sastrería'));
 profile={jobs:[{name:'Costura',level:238,max:300},{name:'Encantamiento',level:290,max:300}],missing:[]};assert.deepEqual(Array.from(activeJobs(),j=>j.id),[197,333]);assert(professionTabs().includes('Desencantar'));assert.equal(levelJob(333),290);
 plan={notes:{},marks:{},tasks:[]};profile={jobs:[{id:182,name:'Herboristería',level:120,max:150},{id:171,name:'Alquimia',level:115,max:150}],missing:[]};assert.equal(levelJob(197),null);assert(!professionMilestones().some(m=>m.job===197));`)
})
test('La selección manual es explícita, validada y nunca se infiere de la clase',async()=>{
 const c=await context()
 run(c,`plan.notes={w30:'mage',w197:'205',w333:'225'};assert.equal(activeJobs().length,0);
 plan.notes.w9100='[171,182,356]';assert.deepEqual(Array.from(activeJobs(),j=>j.id),[171,182,356]);assert.equal(levelJob(171),null);assert.equal(professionTabs().filter(x=>x==='Pesca').length,1);
 plan.notes.w9100='[]';assert.equal(activeJobs().length,0);
 plan.notes.w9100='[171,182,333,171,999999]';assert.deepEqual(Array.from(activeJobs(),j=>j.id),[171,182]);
 plan.notes.w9100='invalid';assert.equal(manualJobs(),null);assert.equal(activeJobs().length,0);`)
})
test('Desbloqueos de profesión: recetas conocidas, artesano, requisitos y ausencia de falsos cooldowns',async()=>{
 const c=await context()
 run(c,`profile={jobs:[{id:197,name:'Sastrería',level:230,max:300,recipeIds:[18560],recipes:[]},{id:333,name:'Encantamiento',level:290,max:300,recipeIds:[20051],recipes:[]}],missing:[]};
 assert(professionAuto('c18560'));assert(professionAuto('c20051'));assert(professionAuto('r921333'));assert(!professionAuto('c17187'));
 assert.equal(visibleCooldowns().length,1);assert.equal(visibleCooldowns()[0].hours,95);assert(!professionCooldowns.some(c=>c.job===333));
 assert(!priorityProfessionCards().includes('PRIORIDAD ALTA'));assert(priorityProfessionCards().includes('Tela lunar'));
 profile.jobs[0].recipeIds=[];assert(priorityProfessionCards().includes('PRIORIDAD ALTA'));assert(professionMilestones().find(m=>m.key==='c18560').description.includes('Qia'));
 profile={jobs:[{id:171,name:'Alquimia',level:275,max:300,recipeIds:[],recipes:[]}],missing:[]};assert.equal(visibleCooldowns().length,1);assert.equal(visibleCooldowns()[0].hours,47);assert(visibleCooldowns()[0].text.includes('compartida'));assert(professionMilestones().some(m=>m.key==='c11459'));assert(professionMilestones().some(m=>m.key==='c1317279'));profile.jobs[0].recipes=['Transmute: Legionite'];assert(professionAuto('c1317279'));assert.equal(visibleCooldowns().length,1);
 profile={jobs:[{id:165,name:'Peletería',level:250,max:300}],missing:[]};assert.equal(visibleCooldowns()[0].hours,71);`)
})
test('Los contadores parten de uso manual, comparten el de alquimia y están aislados por perfil',async()=>{
 const c=await context()
 run(c,`const moon=professionCooldowns.find(c=>c.id===197),alch=professionCooldowns.find(c=>c.id===171),now=Date.now();
 assert.equal(cooldownState(moon,now).status,'unknown');plan.notes[moon.key]=String(now);let s=cooldownState(moon,now);assert.equal(s.status,'waiting');assert.equal(s.due,now+95*3600000);assert.equal(s.remaining,95*3600000);
 assert.equal(cooldownState(moon,now+95*3600000).status,'ready');assert.equal(cooldownState(alch,now).status,'unknown');
 const original=JSON.stringify(plan);plan={notes:{},marks:{},tasks:[]};assert.equal(cooldownState(moon,now).status,'unknown');plan=JSON.parse(original);assert.equal(cooldownState(moon,now).status,'waiting');
 plan.notes[moon.key]=String(now+1);assert.equal(cooldownState(moon,now).status,'unknown');plan.notes[moon.key]='invalid';assert.equal(cooldownState(moon,now).status,'unknown');`)
})
test('Rutas comunes, de las cinco clases, raza y profesión usan marcas independientes',async()=>{
 const c=await context()
 run(c,`plan.tasks=[{id:'t42',title:'Mi objetivo'}];assert.equal(routeTasks().length,1);profile={jobs:[{id:171,name:'Alchemy',level:275,max:300}],missing:[]};assert(routeEntries().some(e=>e.group==='Profesiones'));assert(!routeEntries().some(e=>e.group==='Clase'));
 for(const cls of ['mage','rogue','shaman','druid','warrior']){plan.notes={w30:cls,w31:cls==='druid'?'guardian':'test'};profile={race:'Gnomo',jobs:[{id:182,name:'Herbalism',level:250,max:300},{id:171,name:'Alchemy',level:275,max:300}],missing:[]};const es=routeEntries();assert(es.some(e=>e.group==='Comunes'));assert(es.some(e=>e.group==='Clase'));assert(es.some(e=>e.group==='Raza'));assert(es.some(e=>e.group==='Profesiones'));assert(es.some(e=>e.key==='t42'));assert(es.every(e=>/^[iqrutfecbpw][0-9]{1,16}$/.test(e.key)));assert.equal(new Set(es.map(e=>e.key)).size,es.length);assert.equal(es.some(e=>e.key==='q7463'),cls==='mage');assert(!es.some(e=>e.key==='c18560'));}
 plan.notes={w30:'warrior'};profile.race='Enano';assert(raceRouteEntry().description.includes('Forma de piedra'));profile.race='Humano';buildMode='pvp';assert(raceRouteEntry().description.includes('Percepción'));`)
})

function uiElement(){return {innerHTML:'',dataset:{},style:{},classList:{remove(){},toggle(){}},querySelector(){return uiElement()},addEventListener(){},append(){},scrollTop:0,open:false,showModal(){this.open=true},close(){this.open=false}}}
async function wholeUI(){
 const {default:app}=await import(process.env.AZEROTHLAB_UI_WORKER||new URL('../worker/index.js',import.meta.url))
 const js=await (await app.fetch(new Request('http://127.0.0.1:47604/app.js'),{})).text(),elements=new Map()
 const document={querySelector(q){if(!elements.has(q))elements.set(q,uiElement());return elements.get(q)},addEventListener(){},body:uiElement()}
 const context=vm.createContext({document,window:{addEventListener(){},scrollTo(){}},location:{hostname:'127.0.0.1',hash:'#inicio'},console,structuredClone,setTimeout:()=>0,clearTimeout(){},assert,Date})
 vm.runInContext(js.replace(/begin\(\)\s*$/,''),context)
 return code=>vm.runInContext(code,context)
}
test('UI completa: estado vacío, herborista/alquimista, todas las profesiones y botones sin doble guardado',async()=>{
 const run=await wholeUI()
 run(`ready=true;plan=blank();profile=null;applySelection();section='inicio';tab='';render();assert(!$('#main').innerHTML.includes('/maga.webp'));assert(!$('#main').innerHTML.includes('Magitruja'));assert(!$('#main').innerHTML.includes('Sastrería'));
 plan={...blank(),slug:'amigo-prueba'};restoreProfile({slug:'amigo-prueba',at:Date.now(),level:60,className:'Druida',spec:'Restauración',race:'Elfo de la noche',faction:'Alianza',jobs:[{id:182,name:'Herboristería',level:300,max:300},{id:171,name:'Alquimia',level:275,max:300}],jobsInfo:{status:'ready'},missing:[],eq:[],done:[]},plan.slug);applySelection();
 section='economia';tab='Profesiones';render();let html=$('#main').innerHTML;assert(html.includes('Alquimia'));assert(html.includes('Herboristería'));assert(!html.includes('data-do="tab:Sastrería"'));assert(!html.includes('data-do="tab:Encantamiento"'));assert(!html.includes('data-do="tab:Desencantar"'));assert(html.includes('Arcanita / legionita'));
 tab='Alquimia';render();assert($('#main').innerHTML.includes('Transmutar legionita'));assert(!$('#main').innerHTML.includes('PRIORIDAD ALTA</span></div><p>La ficha de Forever'));
 section='ruta';tab='Objetivos';render();html=$('#main').innerHTML;assert(html.includes('Formas, resurrección y apoyo'));assert(!html.includes('Resplandor Arcano'));assert(!html.includes('Aprender Tela lunar'));assert(html.includes('Raciales'));
 section='guias';tab='Recursos';render();html=$('#main').innerHTML;assert(html.includes('/alchemy'));assert(html.includes('/herbalism/'));assert(!html.includes('/tailoring'));
 profile.jobs=[];profile.jobsInfo={status:'missing'};profile.missing=['professions'];section='economia';tab='Sastrería';render();assert.equal(tab,'Subasta');assert(!professionTabs().includes('Sastrería'));
 for(const id of Object.keys(professionCatalog).map(Number)){profile.jobs=[{id,name:jobName(id),level:null,max:null}];profile.jobsInfo={status:'ready'};profile.missing=[];section='economia';tab=jobName(id);render();assert($('#main').innerHTML.includes('Habilidad actual: sin confirmar'),id);assert(!$('#main').innerHTML.includes('205 / 300'),id);profile.jobs[0].level=250;profile.jobs[0].max=300;plan.notes['w'+id]='249';render();const reset=$('#main').innerHTML.match(/<button[^>]+data-do="jobreset:[^"]+"[^>]*>/);assert(reset&&reset[0].includes('type="button"'),id);delete plan.notes['w'+id];}
 plan=blank();profile={at:Date.now(),className:'',jobs:[{id:171,name:'Alquimia',level:275,max:300}],missing:[],done:[],eq:[]};applySelection();section='ruta';tab='Objetivos';render();assert($('#main').innerHTML.includes('Preparar la Piedra filosofal'));assert(!$('#main').innerHTML.includes('Resplandor Arcano'));
 `)
})
