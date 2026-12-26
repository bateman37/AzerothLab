// Catálogo inicial de Forever, Alianza. El orden es de planificación, no de nivel.
const chains=[
['Acceso a Onyxia','16 misiones · Alianza',[
[4182,'La amenaza de los dragonantes','Vigilia de Morgan','Helendis Rivacuerno · Estepas Ardientes, 85.6, 69.0. Derrota a los cuatro grupos de dragonantes y regresa.'],
[4183,'Los verdaderos maestros I','Villa del Lago','Entrega la carta de Helendis al magistrado Salomón en Crestagrana, 24.8, 44.2.'],
[4184,'Los verdaderos maestros II','Ventormenta','Lleva la petición de Salomón a Bolvar en el castillo, 80.0, 38.6.'],
[4185,'Los verdaderos maestros III','Ventormenta','Habla con Lady Katrana Prestor en el castillo y vuelve con Bolvar.'],
[4186,'Los verdaderos maestros IV','Villa del Lago','Entrega el decreto de Bolvar a Salomón, 24.8, 44.2.'],
[4223,'Los verdaderos maestros V','Vigilia de Morgan','Habla con el alguacil Maxwell, 84.6, 68.8.'],
[4224,'Los verdaderos maestros VI','Estepas Ardientes','Busca a John Andrajoso en la cueva al norte de Thaurissan, 65.0, 23.6. Vuelve con Maxwell.'],
[4241,'El alguacil Windsor','BRD','Entra en Profundidades de Roca Negra y busca la celda del bloque de detención, a la derecha de la entrada.'],
[4242,'Esperanza perdida','Vigilia de Morgan','Lleva las noticias de Windsor a Maxwell antes de buscar la nota.'],
[4264,'Una nota arrugada','BRD','Recoge la nota de los esclavos de la cantera o de enemigos de BRD y llévasela a Windsor.'],
[4282,'Una esperanza hecha trizas','BRD','Recupera los dos informes del general Forjira y el señor gólem Argelmach. Vuelve a la celda.'],
[4322,'La fuga de la prisión','BRD','Reúne al grupo antes de activar la escolta. Mantente junto a Windsor y vuelve a Maxwell.'],
[6402,'Cita en Ventormenta','Ventormenta','Habla con el escudero Rowe en las puertas, 71.2, 89.0. Espera a que aparezca Windsor.'],
[6403,'La gran farsa','Ventormenta','Acompaña a Windsor desde las puertas hasta el castillo. Espera a que termine el evento.'],
[6501,'El Ojo del dragón','Cuna del Invierno','Lleva el fragmento de Bolvar a Haleh. La runa de Mazthoril está en 52.8, 55.8. Busca grupo para la cueva.'],
[6502,'Amuleto Pirodraco','UBRS','Mata al general Drakkisath, recoge la sangre y vuelve con Haleh. Lleva el amuleto en la mochila a Onyxia.']]],
['Hechicero · T0.5','4 entregas clave · Hay pasos intermedios',[
[84149,'Una propuesta seria','Forjaz','Deliana, sala del trono, 44, 51. Lleva las ataduras de Magister, 20 de oro y 15 muestras de sangre de Cuna del Invierno.'],
[84165,'Una compensación justa','Forjaz','Tras la cadena de Mux, lleva el cinturón y los guantes de Magister a Deliana.'],
[84181,'La despedida de Anthion','Forjaz','Completa las pruebas de Anthion. Reserva las botas, las hombreras y las piernas de Magister para este canje.'],
[84197,'Guardar lo mejor para el final','Forjaz','Concluye las pruebas de la cadena. Entrega la corona y la toga de Magister a Deliana.']]],
['Ojo de la Bestia','2 misiones · Alianza',[
[5089,'Órdenes del general Drakkisath','LBRS','Recoge la orden de Vermiothalak en Cumbre de Roca Negra inferior. Entrégala a Maxwell en Vigilia de Morgan.'],
[5102,'La caída del general Drakkisath','UBRS','Acepta la continuación de Maxwell. Derrota a Drakkisath y elige el Ojo de la Bestia al entregar.']]],
['Misiones útiles','Objetivos independientes',[
[7463,'El refresco arcano','La Masacre','Empieza en la biblioteca, recoge la esencia de Hydrospawn en el ala este y regresa para aprender Conjurar agua de rango 7.'],
[5213,'El agente activo','Stratholme','Recoge las muestras de las calderas de los zigurat. Compara la Runa del Alba con tus otras alhajas.'],
[4363,'La sorpresa de la princesa','BRD','Completa la cadena de la princesa de BRD para optar al anillo de Forjaz.'],
[93615,'Gatitos traviesitos','Monte Hyjal','Brie 41.7, 36.6 · Solsticio 38.4, 47.2 · Susurropelaje 27.0, 62.0. Entrega a Shalla’kal, 31.3, 50.3.']]]];
const slots=['Cabeza','Cuello','Hombros','Espalda','Pecho','Muñecas','Manos','Cintura','Piernas','Pies','Anillo 1','Anillo 2','Alhaja 1','Alhaja 2','Mano principal','Mano izquierda','Varita'];
const pre=[[226935,'Corona de hechicero','T0.5 · Última entrega'],[22403,'Nacreous Shell Necklace','Stratholme · Willey'],[226936,'Manto de hechicero','T0.5 · Anthion'],[272411,'Capa de tejido Arcano','Bahía del Botín · 75 reales'],[14152,'Toga del Archimago','Sastrería · 295'],[226929,'Ataduras de hechicero','T0.5 · Primera entrega'],[226930,'Guanteletes de hechicero','T0.5 · Segunda entrega'],[18405,'Cinturón del Archimago','Sastrería · BoE'],[226933,'Leotardos de hechicero','T0.5 · Anthion'],[226931,'Sandalias de hechicero','T0.5 · Anthion'],[272406,'Channeler’s Ring','Bahía del Botín · 75 reales'],[12543,'Songstone of Ironforge','BRD · Cadena de la princesa'],[13968,'Ojo de la Bestia','UBRS · Misión de Drakkisath'],[22268,'Draconic Infused Emblem','UBRS · Drakkisath'],[22383,'Sageblade','Herrería · BoE'],[19315,'Therazane’s Touch','Pico Tormenta · Exaltado'],[13938,'Bonecreeper Stylus','Scholomance · Gandling']];
const bis=[[280455,'Manaflare Crown','T1'],[278495,'King’s Covenant','Consulta la ficha de botín'],[280454,'Manaflare Mantle','T1'],[278270,'Decayer’s Drape','Cima Hyjal · Ancient of Decay'],[280450,'Manaflare Robes','T1'],[280208,'Bracers of the Unmade King','Consulta la ficha de botín'],[280451,'Manaflare Gloves','T1'],pre[7],[278520,'Moonscribe Trousers','Cima Hyjal · Botín de zona'],[280452,'Manaflare Boots','T1'],pre[10],[278395,'Band of the Bound Wyrm','Consulta la ficha de botín'],[272438,'Weakness Analyzer','Bahía del Botín · 125 reales'],[278304,'Prism of Duality','Cima Hyjal · Anara Chillwind'],[278229,'Soulrip Staff','Cima Hyjal · Kathris'],null,[278226,'Wand of Forgotten Wails','Cima Hyjal · Old Gloomlurker']];
const magIds=[16686,16689,16688,16683,16684,16685,16687,16682];
const mag=magIds.map(id=>{const [_,name,area,boss]=data.loot.find(v=>v[0]===id);return [id,name,area+' · '+boss]});
const aliases={84149:[8907],84165:[8932],84181:[8953],84197:[9001]};
const guideSource={gear:'https://www.wowhead.com/forever/guide/classes/mage/arcane/bis-gear',ony:'https://www.wowhead.com/forever/es/guide/raids/onyxias-lair-attunement-guide',t05:'https://www.wowhead.com/forever/guide/tier-05-dungeon-set-2-quest-locations-rewards'};

// Objetivos de entrada. Las opciones de compra o de banda solo cuentan si ya están conseguidas.
guideSource.easy='https://www.icy-veins.com/wow-forever/arcane-mage-ranged-dps-pve-gear-best-in-slot'
data.loot.push(
 [13964,'Espada de bruja','Scholomance','Maestro oscuro Gandling','Daga de una mano. Si ya llevas la Espada focal de inventor puedes esperar a que caiga.'],
 [18316,'Adorno obsidiano','La Masacre Este','Pusillín','Mano izquierda. Habla con el diablillo y síguelo hasta el combate final.'],
 [13170,'Leotardos de sudario celestial','LBRS','Alto señor Omokk','Piernas con poder con hechizos. Aprovecha la visita para buscar las botas de Voone.'],
 [11623,'Capa de lanzaduendes','BRD','Maestro de canes Grebmar','Espalda. Coordina la visita a las perreras con tu grupo.']
)
const easyIds=[22267,22403,18681,11623,16688,16683,16684,16685,13170,22231,22433,12543,13968,22268,13964,18316,13938]
const easyOptions=[
 [16686,18727],[12103],[16689],[12465],[],[],[],[11662],[16687],[16682,11822],
 [],[],[13213],[276744,270276],[17719,18396,276632],[221344],[22408]
]
const easyHints=[
 'Pide una ruta completa de UBRS hasta Drakkisath. Si ya tienes la corona de magíster, puedes esperar.',
 'Ve a Stratholme vivo por la entrada principal. Avisa de que necesitas matar a Willey.',
 'En Scholomance, limpia las salas inferiores antes de Gandling. El manto de magíster también sirve para empezar.',
 'Si ya tienes el Mantón Ocaso, no necesitas hacer una visita solo por la capa.',
 'Aprovecha la visita a Drakkisath para completar la misión del Ojo de la bestia.',
 'Conserva las ataduras de magíster. También sirven para la primera entrega de Hechicero.',
 'Conserva los guantes de magíster y guarda la pieza para una futura mejora.',
 'Conserva el cinturón de magíster. La faja de la arena de BRD también te vale.',
 'En LBRS puedes conseguir también las botas y empezar la cadena de la alhaja.',
 'Pide que el grupo pase por Voone en LBRS. Las botas de magíster también sirven.',
 'Busca el anillo al final de Scholomance. La varita y la daga salen del mismo jefe.',
 'Completa la cadena de la princesa en BRD y elige el anillo de lanzador al volver a Forjaz.',
 'Recoge las órdenes en LBRS antes de matar a Drakkisath en UBRS. Elige la alhaja al entregar.',
 'Si ya tienes una alhaja de Alcaz o el Icono Vilrama, el emblema puede esperar. Valora el efecto según el combate.',
 'Puedes conservar la Espada focal de inventor para empezar. Si te cae la daga, compara el crítico que pierdes con el poder con hechizos que ganas.',
 'Con el Libro de hechizos personal ya tienes una opción válida. El adorno aporta crítico a cambio de un punto de poder con hechizos.',
 'Guarda la varita de Gandling cuando hagas Scholomance por el anillo o las hombreras.'
]
const easyDrops=easyIds.map(id=>data.loot.find(r=>r[0]===id))
const quickTips=[
 [17719,'inv_sword_14',[60,0,0,0,1,0,0,0]],
 [18316,'inv_misc_orb_04',[15,9,0,0,.5,0,0,0]],
 [221344,'inv_misc_book_11',[16,9,0,0,0,0,0,0]],
 [13170,'inv_pants_13',[30,12,11,0,0,0,0,75]],
 [12465,'inv_misc_cape_05',[9,0,14,0,0,0,0,38]],
 [276744,'inv_misc_bag_06',[11,0,0,0,0,0,0,0],['+13 resistencia a Naturaleza','Uso · Invoca una cría de dragón negro durante un breve periodo. Reutilización de 15 min.']]
]
atlas.items[276744]??=['Faltriquera de aperitivos de Zarla',3,'inv_misc_bag_06',55,12,0,0,0,50]
for(const [id,icon,stats,info=[]] of quickTips){
 const [name,q,,lv,,,,,min]=atlas.items[id]
 book.tips[id]??={name,q,icon,stats,lv,min,bound:'Se liga al recogerlo',effects:['+'+stats[0]+' poder con hechizos',...(stats[4]?['+'+String(stats[4]).replace('.',',')+' % de crítico']:[]),...info]}
}
for(const [id,stats,info=[]] of [
 [14558,[11,19,10,0,0,0,0,0]],
 [13253,[23,9,0,8,0,0,0,53]],
 [22408,[11,0,5,0,0,0,0,0]],
 [18761,[9,7,0,0,0,0,0,0]],
 [275837,[8,0,0,0,0,0,1,0],['+1 penetración de hechizos']]
]){
 const [name,q,icon,lv,,,,,min]=atlas.items[id]
 book.tips[id]??={name,q,icon:id===275837?'inv_wand_11':icon,stats,lv,min,bound:id===14558?'Se liga al equiparlo':'Se liga al recogerlo',effects:['+'+stats[0]+' poder con hechizos',...info]}
}
