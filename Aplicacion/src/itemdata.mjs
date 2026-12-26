// Solo se extraen datos; el HTML de la fuente nunca se inserta en la interfaz.
function itemData(obj){
 const full=String(obj.tooltip||'').slice(0,60000),html=full.split(/<a\b[^>]*item-set=/i)[0]
 const plain=x=>String(x||'').replace(/<[^>]*>/g,' ').replace(/&nbsp;/g,' ').replace(/&amp;/g,'&').replace(/&quot;/g,'"').replace(/&#(\d+);/g,(_,n)=>String.fromCodePoint(Math.min(+n,1114111))).replace(/\s+/g,' ').trim()
 const num=x=>Number(String(x||0).replace(',','.'))||0
 const val=r=>num(html.match(r)?.[1])
 const text=plain(html),desc=plain(html.split('<!--rr-->').at(-1)).split(/Precio de venta|Vender por|Sell Price/)[0]
 const lines=desc.match(/(?:Equipar|Uso|Usar|Equip|Use):.*?(?=(?:Equipar|Uso|Usar|Equip|Use):|$)/g)||[]
 const passive=lines.filter(x=>/^(Equipar|Equip):/.test(x)&&!/(durante|probabilidad de que|chance on|chance to (?:cast|restore|gain|deal|energize|increase)|posibilidad|contra |against |al enfrentarte|cuando |while )/i.test(x)).join(' ')
 const find=r=>num(passive.match(r)?.[1])
 const schools=[['Arcano',/arcan[oa]s?|arcane/i],['Fuego',/fuego|fire/i],['Escarcha',/escarcha|frost/i],['Naturaleza',/naturaleza|nature/i],['Sombras',/sombras?|shadow/i],['Sagrado',/sagrad[oa]|holy/i]]
 const attrs=[['Agilidad',val(/<!--stat3-->\+?(\d+)/)],['Fuerza',val(/<!--stat4-->\+?(\d+)/)]]
 let spell=0,healing=0
 for(const line of lines.filter(x=>passive.includes(x))){
  if(!/daño|damage|sanaci[oó]n|healing/i.test(line))continue
  const school=schools.find(([,re])=>re.test(line))
  const damage=num(line.match(/(?:hasta|up to)\s*([\d.,]+)\s*(?:p\.|puntos?)?\s*(?:el )?(?:daño|(?:spell )?damage)/i)?.[1])||(/daño|damage/i.test(line)?num([...line.matchAll(/(?:hasta(?: en)?|up to)\s*([\d.,]+)/gi)].at(-1)?.[1]):0)
  const heal=num(line.match(/(?:hasta|up to)\s*([\d.,]+)\s*(?:p\.|puntos?)?\s*(?:la )?(?:sanaci[oó]n|healing)/i)?.[1])
  if(school&&damage)attrs.push(['Daño '+school[0],damage])
  else if(damage)spell=Math.max(spell,damage)
  healing=Math.max(healing,heal)
 }
 if(healing&&healing!==spell)attrs.push(['Sanación',healing])
 const mp5=num(text.match(/Restaura\s*\+?\s*([\d.,]+)\s*p\. de man[aá] cada 5 s/i)?.[1]||text.match(/Restores\s*\+?\s*([\d.,]+)\s*mana per 5 sec/i)?.[1]);if(mp5)attrs.push(['Maná cada 5 s',mp5])
 const dps=num(text.match(/\(([\d.,]+)\s*(?:daño por segundo|damage per second)\)/i)?.[1]);if(dps)attrs.push(['DPS del arma',dps])
 const speed=num(text.match(/(?:Velocidad|Speed)\s*([\d.,]+)/i)?.[1]);if(speed)attrs.push(['Velocidad del arma',speed])
 const attack=find(/(?:Aumenta|Increases)(?: en| your)?\s*([\d.,]+)\s*(?:p\.)?\s*(?:el poder de ataque|attack power)/i)||find(/attack power by\s*([\d.,]+)/i);if(attack)attrs.push(['Poder de ataque',attack])
 const stats=[spell,val(/<!--stat5-->\+?(\d+)/),val(/<!--stat7-->\+?(\d+)/),val(/<!--stat6-->\+?(\d+)/),find(/([\d.,]+)\s*%[^%.]{1,85}cr[ií]tico/i)||find(/critical (?:strike|hit)[^%.]{0,40}?([\d.,]+)\s*%/i),find(/([\d.,]+)\s*%[^%.]{1,65}golpear/i)||find(/chance to hit[^%.]{0,40}?([\d.,]+)\s*%/i),find(/perforan\s*(\d+)/i)||find(/penetration[^\d]*(\d+)/i),val(/<!--amr-->(\d+)/)]
 const setMatch=full.match(/<a\b[^>]*item-set=(\d+)[^>]*>(.*?)<\/a>/i),setHtml=setMatch?full.slice(setMatch.index):''
 const setBonuses=[...plain(setHtml).split(/Precio de venta|Sell Price/)[0].matchAll(/\((\d+)\)\s*(?:Conjunto|Set)\s*:\s*(.*?)(?=\(\d+\)\s*(?:Conjunto|Set)\s*:|$)/gi)].filter(m=>m[2].trim()).map(m=>({pieces:+m[1],text:m[2].trim().slice(0,650)}))
 const setItems=[...new Set([...setHtml.matchAll(/<!--si(\d+)-->/g)].map(m=>+m[1]))]
 const statNames=['Poder con hechizos','Intelecto','Aguante','Espíritu','Crítico %','Golpe %','Penetración','Armadura','Agilidad','Fuerza','Sanación','Maná cada 5 s',...schools.map(([n])=>'Daño '+n)]
 return {name:plain(obj.name).replace(/^\[|\]$/g,'').slice(0,130),q:Number(obj.quality)||0,icon:/^[\w-]{2,100}$/.test(obj.icon)?obj.icon:'',lv:val(/<!--ilvl-->(\d+)/),min:val(/<!--rlvl-->(\d+)/),stats,attrs:attrs.filter(([,v])=>v),effects:lines.slice(0,10),bound:text.match(/Se liga al (?:recogerlo|equiparlo|usarlo)|Binds (?:when picked up|when equipped|on use)/i)?.[0]||'',set:plain(setMatch?.[2]).slice(0,85),setId:+setMatch?.[1]||0,setItems,setBonuses,knownStats:statNames,schemaVersion:2}
}
export {itemData}
