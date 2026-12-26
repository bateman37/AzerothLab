# AzerothLab 1.0.1 — identidad, profesiones API y guías

Revisión: 23 de diciembre de 2026. Archivos modificados: `src/app.js`, `src/classes.js`, `src/api.js`. Pruebas: `tests/profile-guides.test.js`.

## Errores confirmados y corrección

- La clase por defecto era Mago incluso cuando no había perfil. Ahora el inicio no tiene clase, especialización, imagen ni equipo inventados. La selección manual de clase sigue disponible.
- Los planes antiguos sin nombre se atribuían automáticamente a Magitruja. Ahora conservan sus marcas, notas y tareas, sin asignarles una identidad. Los planes con un nombre guardado mantienen ese nombre.
- Guías mostraba a la vez PvE, PvP y builds históricas de mago. Ahora las filas se seleccionan por clase, especialización y objetivo. Los enlaces de conjuntos de la clase se conservan en Recursos. Cambiar de selección borra únicamente la búsqueda y el filtro de la vista, no el progreso.
- El enlace PvP de Oso llevaba a un recurso PvE. Ahora usa Feral Tank, el rol publicado por la guía de campos de batalla. La guía BiS de Feral usa los sufijos `bis-gear-dps` y `bis-gear-tank`, para evitar una redirección a otra versión del juego.
- Restauración compartía el texto de chamán con druida. Los consejos y las prioridades de druida Restauración ahora son propios de esa clase.
- La lectura de profesiones perdía el ID y solo leía el primer nivel de recetas. Ahora conserva ID, categoría primaria/secundaria, nivel y máximo cuando existen, y la unión de las recetas de todos los niveles recibidos.
- Una consulta de profesiones fallida, una lista vacía y un formato inválido se distinguen. Una respuesta que identifica a otro personaje se rechaza para esa sección. Un dato desconocido no se rellena con 205 de Sastrería ni 225 de Encantamiento.

## Alcance de las comprobaciones

Los enlaces PvE de Zockify, los enlaces PvP de build y equipo de Forever Battlegrounds, y las cinco páginas de conjuntos se abrieron el 23/12/2026 y devolvieron contenido del rol y de Forever. La revisión de datos de equipo confirmó las 16 páginas BiS de Wowhead en el trabajo paralelo del catálogo. No se convierte una prioridad de guía en una simulación de DPS ni en un valor universal para cada personaje.

La normalización API se probó con respuestas representativas del esquema de profesiones (primarias/secundarias, niveles, recetas) y respuestas incompletas. No se ha llamado a la cuenta Battle.net del amigo: si Blizzard no facilita esa sección, la aplicación debe mostrarla como desconocida y permitir la declaración manual explícita por personaje.

## Fuentes de las guías

Cada fila corresponde a una especialización del selector. En PvE se mantienen enlaces independientes para la build y las alternativas de equipo. En PvP se muestran exclusivamente los dos enlaces de PvP de esa fila.

| Clase / especialización | Build PvE | BiS PvE | Build PvP | Equipo PvP |
| --- | --- | --- | --- | --- |
| mage / arcane | https://www.zockify.com/forever/mage/arcane/ | https://www.wowhead.com/forever/guide/classes/mage/arcane/bis-gear | https://foreverbattlegrounds.com/classes/mage/arcane/ | https://foreverbattlegrounds.com/gearing/mage/arcane/ |
| mage / fire | https://www.zockify.com/forever/mage/fire/ | https://www.wowhead.com/forever/guide/classes/mage/fire/bis-gear | https://foreverbattlegrounds.com/classes/mage/fire/ | https://foreverbattlegrounds.com/gearing/mage/fire/ |
| mage / frost | https://www.zockify.com/forever/mage/frost/ | https://www.wowhead.com/forever/guide/classes/mage/frost/bis-gear | https://foreverbattlegrounds.com/classes/mage/frost/ | https://foreverbattlegrounds.com/gearing/mage/frost/ |
| rogue / assassination | https://www.zockify.com/forever/rogue/assassination/ | https://www.wowhead.com/forever/guide/classes/rogue/assassination/bis-gear | https://foreverbattlegrounds.com/classes/rogue/assassination/ | https://foreverbattlegrounds.com/gearing/rogue/assassination/ |
| rogue / combat | https://www.zockify.com/forever/rogue/combat/ | https://www.wowhead.com/forever/guide/classes/rogue/combat/bis-gear | https://foreverbattlegrounds.com/classes/rogue/combat/ | https://foreverbattlegrounds.com/gearing/rogue/combat/ |
| rogue / subtlety | https://www.zockify.com/forever/rogue/subtlety/ | https://www.wowhead.com/forever/guide/classes/rogue/subtlety/bis-gear | https://foreverbattlegrounds.com/classes/rogue/subtlety/ | https://foreverbattlegrounds.com/gearing/rogue/subtlety/ |
| shaman / elemental | https://www.zockify.com/forever/shaman/elemental/ | https://www.wowhead.com/forever/guide/classes/shaman/elemental/bis-gear | https://foreverbattlegrounds.com/classes/shaman/elemental/ | https://foreverbattlegrounds.com/gearing/shaman/elemental/ |
| shaman / enhancement | https://www.zockify.com/forever/shaman/enhancement/ | https://www.wowhead.com/forever/guide/classes/shaman/enhancement/bis-gear | https://foreverbattlegrounds.com/classes/shaman/enhancement/ | https://foreverbattlegrounds.com/gearing/shaman/enhancement/ |
| shaman / restoration | https://www.zockify.com/forever/shaman/restoration/ | https://www.wowhead.com/forever/guide/classes/shaman/restoration/bis-gear | https://foreverbattlegrounds.com/classes/shaman/restoration/ | https://foreverbattlegrounds.com/gearing/shaman/restoration/ |
| druid / balance | https://www.zockify.com/forever/druid/balance/ | https://www.wowhead.com/forever/guide/classes/druid/balance/bis-gear | https://foreverbattlegrounds.com/classes/druid/balance/ | https://foreverbattlegrounds.com/gearing/druid/balance/ |
| druid / feral | https://www.zockify.com/forever/druid/feral/ | https://www.wowhead.com/forever/guide/classes/druid/feral/bis-gear-dps | https://foreverbattlegrounds.com/classes/druid/feral/ | https://foreverbattlegrounds.com/gearing/druid/feral/ |
| druid / guardian | https://www.zockify.com/forever/druid/guardian/ | https://www.wowhead.com/forever/guide/classes/druid/feral/bis-gear-tank | https://foreverbattlegrounds.com/classes/druid/feral-tank/ | https://foreverbattlegrounds.com/gearing/druid/feral-tank/ |
| druid / restoration | https://www.zockify.com/forever/druid/restoration/ | https://www.wowhead.com/forever/guide/classes/druid/restoration/bis-gear | https://foreverbattlegrounds.com/classes/druid/restoration/ | https://foreverbattlegrounds.com/gearing/druid/restoration/ |
| warrior / arms | https://www.zockify.com/forever/warrior/arms/ | https://www.wowhead.com/forever/guide/classes/warrior/arms/bis-gear | https://foreverbattlegrounds.com/classes/warrior/arms/ | https://foreverbattlegrounds.com/gearing/warrior/arms/ |
| warrior / fury | https://www.zockify.com/forever/warrior/fury/ | https://www.wowhead.com/forever/guide/classes/warrior/fury/bis-gear | https://foreverbattlegrounds.com/classes/warrior/fury/ | https://foreverbattlegrounds.com/gearing/warrior/fury/ |
| warrior / protection | https://www.zockify.com/forever/warrior/protection/ | https://www.wowhead.com/forever/guide/classes/warrior/protection/bis-gear | https://foreverbattlegrounds.com/classes/warrior/protection/ | https://foreverbattlegrounds.com/gearing/warrior/protection/ |

Conjuntos comprobados:

- https://www.zockify.com/forever/mage/sets/
- https://www.zockify.com/forever/rogue/sets/
- https://www.zockify.com/forever/shaman/sets/
- https://www.zockify.com/forever/druid/sets/
- https://www.zockify.com/forever/warrior/sets/

## Pruebas automatizadas

Ejecutado: `node --test tests/profile-guides.test.js`. Resultado: 6 pruebas correctas.

1. Primera apertura vacía, migración de un plan anónimo sin pérdida de progreso y elección manual explícita.
2. Las 48 selecciones clase/especialización/modo muestran solo los enlaces correspondientes; rutas especiales de Feral DPS, Oso PvE y Oso PvP.
3. Cambio de personaje sin imagen, profesiones ni equipo heredados; avatar inválido descartado y especialización desconocida sin ranking.
4. IDs y categorías de profesiones, unión de recetas de varios niveles, máximo/nivel desconocidos, y consulta ausente frente a lista vacía o inválida.
5. Integración de la procedencia en la respuesta normalizada y rechazo de profesiones de otro ID de personaje.
6. SQLite real: guardar las cachés de un mago gnomo y un druida elfo, cambiar mago → druida → mago y comprobar raza, clase, imagen, equipo y profesiones en cada lectura.

Estas pruebas no sustituyen la prueba del ejecutable en Windows ni la lectura en vivo de los perfiles de los cinco jugadores.
