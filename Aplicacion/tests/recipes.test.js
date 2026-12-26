import test from 'node:test'
import assert from 'node:assert/strict'
import vm from 'node:vm'
import {parseHTML} from 'linkedom'
import app from '../worker/index.js'
test('663 recetas, estimaciones, suma por tramo, patrones y configuración de la conexión',async()=>{
 const fetchPart=async path=>(await app.fetch(new Request('https://test.invalid/'+path),{})).text()
 const {window,document}=parseHTML(await fetchPart(''))
 const client=await fetchPart('app.js')
 const ctx=vm.createContext({window,document,location:{hash:''},assert,structuredClone,setTimeout,clearTimeout})
 vm.runInContext(client.replace(/begin\(\)\s*$/,'')+`
 modal.showModal=()=>modal.open=true;modal.close=()=>modal.open=false
 assert.equal(atlas.recipes.length,663)
 for(const r of atlas.recipes){
  const qty=needed(r,15)
  assert.ok(qty.length)
  for(const [i,m] of qty.entries()){
   assert.ok(itemRaw(m.id)[0])
   assert.ok(m.each>0)
   assert.equal(m.qty,r[7][i][1]*15)
  }
  assert.equal(qty.reduce((s,m)=>s+m.subtotal,0),cost(r)*15)
 }
 plan.notes.w9100='[197,333]'
 for(const allow of [true,false]){
  patterns=allow
  for(const j of [197,333])for(const lv of [1,205,225,249,280,299,300]){
   const x=pathFor(j,lv)
   if(allow)assert.equal(x.l,300,j+' desde '+lv)
   const {goods,books}=billFor(x.sequence)
   assert.equal(books.size,x.books.size)
   if(!allow)assert.equal(books.size,0)
   const sum=m=>[...m].reduce((a,[id,q])=>a+buyPrice(id)*q,0)
   assert.equal(sum(goods)+sum(books),x.total)
   assert.ok([...goods.values()].every(q=>Number.isSafeInteger(q)&&q>0))
   plan.notes['w'+j]=String(lv)
   const out=levelingPlan(j)
   if(lv===300){assert.ok(out.includes('al máximo'));continue}
   if(x.sequence.length){
    assert.ok(out.includes('Por receta'))
    assert.equal(out.split('<details class="craftStep"').length-1,x.sequence.length)
    assert.ok(!out.includes('undefined'))
   }
  }
 }
 setConnection({kind:'windows',managed:false,stored:false})
 connect()
 assert.ok(modal.querySelector('[name=remember]').hasAttribute('checked'))
 setConnection({kind:'web',managed:false,stored:true})
 connect()
 assert.ok(modal.textContent.includes('Olvidar claves'))
 assert.ok(!modal.querySelector('[name=secret]'))
 connect(true)
 assert.ok(modal.querySelector('[name=secret]'))
 assert.ok(modal.querySelector('[name=remember]').hasAttribute('checked'))
 setConnection({kind:'once',managed:false,stored:false})
 connect()
 assert.equal(modal.querySelector('[name=remember]'),null)
 `,ctx)
})
