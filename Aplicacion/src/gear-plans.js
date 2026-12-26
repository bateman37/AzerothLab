// Read-only curated recommendation dataset. Personal plans remain in SQLite.
const gearPlans=gearPlanData.plans
for(const [id,v] of Object.entries(gearPlanData.newItems)){
 atlas.items[id]=v.raw
 if(v.stats&&book.tips[id]?.schemaVersion!==2)book.tips[id]={name:v.raw[0],q:v.raw[1],lv:v.raw[3],icon:typeof v.raw[2]==='string'?v.raw[2]:book.tips[id]?.icon||'',min:v.raw[8],attrs:v.stats,effects:v.effects||book.tips[id]?.effects||[],set:v.setName||book.tips[id]?.set||'',partial:true,checkedAt:gearPlanData.asOf}
}
for(const [id,s] of Object.entries(gearPlanData.sources))sources.set(+id,s)
const activeGearPlan=()=>gearPlans[activeClass()]?.[activeSpec()]
function gearStage(i,id){const c=activeGearPlan();if(!c)return '';if(buildMode==='pvp'&&c.pvp[i].includes(id)&&!c.pre[i].includes(id))return 'PvP';if(buildMode==='bis'&&c.raid[i].includes(id)&&!c.pre[i].includes(id))return id>=273884&&id<=273951?'T1 artesanal':'Banda';return 'Prebanda'}
function gearSource(id){return sources.get(id)||'Procedencia sin confirmar localmente. Abre la ficha de Forever para consultar el botín.'}
const roleType=()=>['guardian','protection'].includes(activeSpec())?'tank':activeSpec()==='restoration'?'heal':['arcane','fire','frost','balance','elemental'].includes(activeSpec())?'caster':'physical'
function enchantHint(i){
 const r=roleType(),p=buildMode==='pvp',spec=activeSpec()
 if(i===14){if(r==='heal')return 'Sanación';if(r==='caster')return 'Poder con hechizos';if(r==='tank')return spec==='guardian'?'Agilidad / supervivencia':'Amenaza / supervivencia';return 'Cruzado, daño o agilidad según arma y build'}
 if(i===15)return spec==='protection'?'Aguante o bloqueo en escudo':'Comprueba si la pieza admite encantamiento'
 if(i===16||i>=10||i===7)return ''
 if(i===1||i===2)return 'Consulta encantamientos e inscripciones específicos de Forever en la guía de tu build'
 if(p&&[0,4,5,8,9].includes(i))return 'Aguante / movilidad, según rol'
 if(i===3)return r==='tank'?'Armadura +70':r==='physical'?'Agilidad +5':'Resistencias o estadística de utilidad'
 if(i===4)return r==='tank'?'Aguante / defensa':'Estadísticas +4'
 if(i===5)return r==='physical'?'Fuerza o agilidad':r==='heal'?'Sanación':r==='tank'?'Aguante / defensa':'Intelecto'
 if(i===6)return r==='physical'?'Fuerza o agilidad':r==='heal'?'Sanación':r==='tank'?'Aguante / defensa':'Poder con hechizos'
 if(i===9)return r==='physical'?'Agilidad o velocidad':r==='tank'?'Aguante o velocidad':'Aguante o velocidad'
 if(i===0||i===8)return r==='tank'?'Arcanum de voracidad: aguante':r==='physical'?'Arcanum de voracidad: agilidad/fuerza':'Intelecto / poder con hechizos o sanación'
 return ''
}
function recommendationSummary(){const c=activeGearPlan();if(!c)return '';const lists=Array.from({length:17},(_,i)=>specCandidates(i));const n=new Set(lists.flat()).size;const ownPhase=buildMode==='pre'?'Prebanda':buildMode==='bis'?'Banda':'PvP';const covered=lists.filter((r,i)=>r.some(id=>gearStage(i,id)===ownPhase||buildMode==='bis'&&gearStage(i,id)==='T1 artesanal')).length;return '<div class="gearSummary"><b>'+n+' objetos distintos</b><span>'+covered+' ranuras con propuestas '+ownPhase.toLowerCase()+'</span><span>Catálogo '+gearPlanData.asOf+'</span></div>'}

function gearReviewPanel(){
 const mode=buildMode==='bis'?'raid':buildMode,review=gearPlanData.reviews?.[activeClass()]?.[activeSpec()]?.[mode]
 if(!review)return ''
 return '<details class="gearReview"><summary>Fuentes de esta lista · '+esc(review.date)+'</summary><p>'+esc(review.note)+'</p><div class="flex">'+review.sources.map((url,i)=>ext(url,'Referencia '+(i+1)+' · '+(url.includes('wowhead')?'Wowhead':url.includes('neverff')?'NeverFF':url.includes('foreverbattlegrounds')?'Forever Battlegrounds':'Guía'))).join('')+'</div></details>'
}
