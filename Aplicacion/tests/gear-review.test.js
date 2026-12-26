import test from 'node:test'
import assert from 'node:assert/strict'
import vm from 'node:vm'
import {readFile} from 'node:fs/promises'
import {itemData} from '../src/itemdata.mjs'
import app from '../worker/index.js'
async function fixture(id){return itemData(JSON.parse(await readFile(new URL('./fixtures/item-'+id+'.json',import.meta.url),'utf8')))}
function el(){return {innerHTML:'',dataset:{},style:{},classList:{remove(){},toggle(){}},addEventListener(){},append(){},scrollTop:0,open:false,showModal(){this.open=true},close(){this.open=false}}}
async function ui(source){const js=await (await app.fetch(new Request('http://127.0.0.1:47604/app.js'),{})).text();const elements=new Map();const document={querySelector(q){if(!elements.has(q))elements.set(q,el());return elements.get(q)},addEventListener(){},body:el()};return vm.runInContext(js.replace(/begin\(\)\s*$/,'')+'\n'+source,vm.createContext({document,window:{addEventListener(){},scrollTo(){}},location:{hostname:'127.0.0.1',hash:'#equipo'},console,structuredClone,setTimeout,clearTimeout,assert}))}
test('Las fichas distinguen escuela, sanación, maná y activaciones sin convertirlos en poder general',async()=>{
 const arc=await fixture(19308);assert.equal(arc.stats[0],0);assert.equal(new Map(arc.attrs).get('Daño Arcano'),31);assert.equal(new Map(arc.attrs).get('Maná cada 5 s'),3)
 const robe=await fixture(18532);assert.equal(robe.stats[0],7);assert.equal(new Map(robe.attrs).get('Sanación'),20);assert.equal(new Map(robe.attrs).get('Maná cada 5 s'),10)
 const use=await fixture(272438);assert.equal(use.stats[0],18);assert.equal(use.stats[4],0);assert(use.effects.some(x=>x.startsWith('Uso:')))
 const wand=await fixture(280031);assert.equal(wand.stats[0],0);assert.equal(new Map(wand.attrs).get('Daño Arcano'),7);assert.equal(wand.stats[4],.5)
 const arch=await fixture(14152);assert.equal(arch.stats[0],40);assert.equal(arch.stats[4],1)
})
test('Conjunto: al cambiar quinta pieza Magister se avisa de perder su bonus, sin contar bolsas',async()=>{
 const t=await fixture(16689);assert.equal(t.setId,181);assert.equal(t.setItems.length,8);assert(t.setBonuses.some(b=>b.pieces===5&&b.text.includes('200')))
 await ui(`plan=blank();profile=null;plan.notes={w30:'mage',w31:'arcane',w32:'pre',w600:'16686',w602:'16689',w604:'16688',w605:'16683',w606:'16684'};applySelection();plan.marks.i16687=true;
 const result=difference(2,22412);assert(result.includes('5 → 4 piezas'));assert(result.includes('Pierdes el bonus de 5 piezas'));assert(result.includes('200'));assert(!result.includes('Mejora estimada'));assert(!result.includes('Valor orientativo'));
 plan.notes.w608='16687';const six=difference(2,22412);assert(six.includes('6 → 5 piezas'));assert(six.includes('Pierdes el bonus de 6 piezas'));assert(!six.includes('Pierdes el bonus de 5 piezas'));
 plan.notes.w600='999999';const partial=difference(2,22412);assert(partial.includes('Recuento parcial'));assert(!partial.includes('Pierdes el bonus')); 
 `)
})
test('La lista vertical muestra todas las alternativas y el filtro de ranura conserva sus posiciones',async()=>{
 await ui(`ready=true;plan=blank();profile=null;plan.notes={w30:'mage',w31:'arcane',w32:'pre'};applySelection();section='equipo';tab='';gearSlotFilter='4';render();const html=$('#main').innerHTML,ids=rankList(4);assert(ids.length>4);assert.equal((html.match(/class="gearChoice /g)||[]).length,ids.length);assert(html.includes('gear-slot-4'));assert(!html.includes('gear-slot-3'));for(const id of ids)assert(html.includes('data-do="compare:4:'+id+'"'));
 gearSlotFilter='all';render();assert.equal(($('#main').innerHTML.match(/id="gear-slot-/g)||[]).length,17);assert(!$('#main').innerHTML.includes('rankPortrait'));
 `)
})
test('Inicio vacío no atribuye clase ni objetos y tolera todas las vistas sin perfil',async()=>{
 await ui(`ready=true;plan=blank();profile=null;applySelection();for(const sec of Object.keys(draws)){section=sec;tab='';render();const html=$('#main').innerHTML;assert(html.length>20,sec);assert(!html.includes('Magitruja'),sec);assert(!html.includes('maga.webp'),sec)};assert.equal(activeClass(),'');assert.equal(Object.keys(plan.marks).length,0);assert.equal(activeJobs().length,0);assert.equal(activeSpec(),'');`)
})
test('Correcciones contrastadas: pecho Arcano y restricciones de clase, armadura, facción y banda',async()=>{
 await ui(`plan=blank();profile=null;plan.notes={w30:'mage',w31:'arcane',w32:'pre'};applySelection();const chest=rankList(4);assert.deepEqual(Array.from(chest.slice(0,3)),[14152,280057,13314]);assert(chest.indexOf(11924)<chest.indexOf(18532));assert.equal(chest.at(-1),18532);assert(gearPlanData.itemNotes[18532].includes('+7'));
 plan.notes={w30:'rogue',w31:'combat'};applySelection();assert(!rankList(4).includes(11726));assert.equal(eligibleGear(11726),false);
 plan.notes={w30:'shaman',w31:'restoration'};applySelection();assert(!rankList(7).includes(272398));assert.equal(eligibleGear(272398),false);
 for(const [cls,c] of Object.entries(classes))for(const spec of Object.keys(c.specs))for(const mode of ['pre','bis','pvp']){plan.notes={w30:cls,w31:spec,w32:mode};applySelection();for(let i=0;i<17;i++)for(const id of rankList(i)){const r=gearPlanData.itemRules[id];assert(!r?.faction||r.faction==='Alliance');assert(!r?.classes?.length||r.classes.includes(cls));if(mode==='pre')assert.notEqual(r?.phase,'raid')}}
 `)
})
