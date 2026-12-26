# AzerothLab 1.0.1 — profesiones y ruta

Revisión: 23/12/2026. La selección de profesión se basa en los identificadores y nombres del personaje de Blizzard; la clase no determina profesiones. La selección manual es explícita y se guarda por personaje. Una respuesta ausente o inválida deja profesiones sin confirmar; no se rellena con Sastrería/Encantamiento ni habilidad205/225.

## Cambios

- Módulo de doce profesiones principales/secundarias con nombres ES/EN y guías de Forever.
- Economía muestra pestañas, recetas y guías de profesiones activas. Desencantar exige Encantamiento. El calculador detallado ya existente se mantiene para Sastrería y Encantamiento, únicas profesiones con catálogo local completo; las demás tienen guía externa específica y objetivos locales. No se inventan rutas numéricas para datos no incluidos.
- Mi ruta: objetivos personales, comunes, clase, raza y profesiones. Las cinco clases disponen de contenido. Se retienen los IDs de marcas existentes cuando el significado coincide (por ejemplo las misiones del acceso a Onyxia, r1 Resplandor Arcano y r12 reales). No se copian la distribución de Legado, especializaciones ni inventario del mago.
- Prioridades destacadas: aprender recetas, preparar herramientas, ampliar rango artesano y usar fabricaciones con reutilización.
- Contadores manuales por personaje: registro de uso actual, edición de fecha/hora local y borrado. Una ausencia de registro se muestra «Sin uso registrado», nunca «disponible» confirmado. Alquimia comparte un solo contador para arcanita/legionita.
- Guías de builds quedan a cargo del módulo de identidad; las guías de profesiones se añaden a Recursos de acuerdo con profesiones activas.

## Hechos comprobados y referencias

**Tela lunar.** Sastrería230; patrón14526 de Qia, Vista Eterna/Cuna del Invierno; hechizo18560 requiere2 telas viles y poza de la luna. Contador95horas (el texto de ambientación lo llama4días). Fuentes:

- https://www.wowhead.com/forever/item=14526/pattern-mooncloth
- https://www.wowhead.com/forever/spell=18560/mooncloth

**Alquimia.** Piedra filosofal a225, receta de Morterozugg en Gadgetzan. Transmutar arcanita a275: una barra de torio y un cristal Arcano, más la herramienta. Arcanita y legionita comparten47horas; no se crean dos contadores independientes. Fuentes:

- https://www.wowhead.com/forever/spell=11459/philosophers-stone
- https://www.wowhead.com/forever/spell=17187/transmute-arcanite
- https://www.wowhead.com/forever/news/take-advantage-of-profession-cooldowns-for-goldmaking-in-wow-forever-383979

**Peletería.** Salero se usa con250, adquirido a Ingeniería/subasta, una sal de roca profunda produce sal refinada;71horas. No se asigna esta fabricación al ingeniero que construye el aparato. Fuente:

- https://www.wowhead.com/forever/item=15846/salt-shaker
- https://www.wowhead.com/forever/spell=19567/salt-shaker (fabricación del aparato)

**Encantamiento.** Annora en Uldaman enseña artesano; la fórmula de vara de arcanita rúnica exige290, vendedor Lorelae Cantinvernal en Claro de la Luna. Aceite de zahorí exige275 y fórmula de Kania/Fuerte Cenarion. No se presenta Encantamiento como profesión con transmutación de varios días. Fuentes:

- https://www.wowhead.com/forever/guide/professions/enchanting/overview
- https://www.wowhead.com/forever/item=16243/formula-runed-arcanite-rod
- https://www.wowhead.com/forever/spell=20051/runed-arcanite-rod
- https://www.wowhead.com/forever/item=20755/formula-wizard-oil

**Guías de las doce profesiones.** Enlaces resueltos mediante el índice actual. Las ramas de recolección y Pesca tienen guías de zonas e instructores, sin calculador de fabricación. Fuente e índice:

- https://www.wowhead.com/forever/profession-leveling-guides
- https://www.wowhead.com/forever/guide/professions/overview

**Raciales.** Mensajes específicos para Gnomo, Enano, Humano, Elfo de la noche y Skyborne de Alianza. Se recomiendan habilidades concretas sin inventar requisitos de arma de Classic ni cuantificar un DPS. Raza desconocida recibe revisión genérica sin asignarle una racial.

- https://www.wowhead.com/forever/guide/new-race-class-combinations

## Límites deliberados

La API no se usa como prueba del instante de un craft, del contenido de bolsas, de posesión del Salero o de fabricación efectiva de la vara. Conocer una receta no significa tener su resultado. Las notas y tiempos se guardan por perfil. Los niveles manuales son opcionales y reversibles. Las cadenas de misión exclusivas de cada clase siguen sin ser un catálogo completo: esta entrega añade prioridades de preparación de las cinco clases y conserva las cadenas ya conocidas, sin fabricar IDs ni misiones.

## Validación

`node --test tests/professions.test.js`: cinco pruebas, todas satisfactorias. Cubren cambio mago→herborista/alquimista y respuesta ausente, selección manual sin inferencia por clase, recetas y rangos detectados, temporizadores manuales compartidos/aislados, y rutas de las cinco clases más raciales. La integración completa, el navegador y el actualizador corresponden a la verificación final de la entrega.

## Segunda revisión de disponibilidad

La fórmula de Aceite de zahorí conserva Silithus como ubicación en la ficha Live de Forever, pero no se ha probado su disponibilidad actual dentro de un reino. La interfaz la etiqueta como opción que requiere comprobar vendedor/fase y no la eleva a prioridad alta. No se toma el registro PTR de Lokhtos como vendedor confirmado de Live.

Se añade Transmutar legionita como desbloqueo opcional independiente (hechizo1317279, receta284871), manteniendo un solo contador compartido con arcanita. Fuentes Live:

- https://www.wowhead.com/forever/item=284871/recipe-transmute-legionite
- https://www.wowhead.com/forever/spell=1317279/transmute-legionite

Las profesiones y sus objetivos también aparecen si Blizzard ha comunicado las profesiones pero no ha comunicado la clase. La comprobación de recetas contempla IDs y nombres localizados.
