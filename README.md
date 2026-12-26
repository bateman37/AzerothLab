# AzerothLab 1.0.3

Planificador personal para WoW Forever EU. La versión de Windows se abre en el navegador y guarda los personajes, el plan y el progreso en SQLite en el propio PC.

**Para jugar**, descarga el ZIP de Windows x64 de [Releases](https://github.com/bateman37/AzerothLab/releases), extráelo completo y ejecuta `INICIAR.bat`. El ZIP automático «Source code» de GitHub contiene el repositorio. El ejecutable de Node y las dependencias se incluyen en el paquete de Windows.

**Para desarrollar**, usa esta copia del código y los pasos siguientes. No hace falta configurar una cuenta de Blizzard para compilar ni para ejecutar las pruebas locales.

## Preparar el proyecto

Usa Node.js con `node:sqlite`, npm y Bash. El paquete declara Node >=22 y la versión probada es **Node 24.24.0**. En Windows, usa Git Bash y comprueba que `bash` esté en el PATH de npm. Si tienes la aplicación abierta, ciérrala antes de probar el proyecto. El servidor y las pruebas utilizan el puerto 47604.

Desde la raíz del repositorio, ejecuta en Bash

```bash
cd Aplicacion
npm ci --ignore-scripts --no-audit --no-fund
npm run build
npm run validate
```

El generador `scripts/render.mjs` compone la interfaz, el código de servidor, los datos y los créditos en `worker/index.js`. El script de compilación también crea `dist/`, que utiliza la validación. Vuelve a compilar después de editar `src/`. Para trabajar solo con el servidor local sin Bash puedes ejecutar `node scripts/render.mjs` desde `Aplicacion/` y después `npm run dev`. La validación completa requiere el paso de compilación con Bash.

## Ejecutar y probar con datos aislados

En una terminal Bash dentro de `Aplicacion/`, crea un directorio temporal para separar el desarrollo de los datos de juego. En Git Bash se convierte la ruta temporal al formato de Windows.

```bash
pruebas="$(mktemp -d)" || exit 1
if command -v cygpath >/dev/null 2>&1; then pruebas="$(cygpath -w "$pruebas")"; fi
export LOCALAPPDATA="$pruebas"
unset TEST_DATABASE_URL AZEROTHLAB_DATABASE_URL AZEROTHLAB_BLIZZARD_CLIENT_ID AZEROTHLAB_BLIZZARD_CLIENT_SECRET
node --test --test-concurrency=1 tests/*.test.js
node --test ../boot/tests/updater.test.mjs
npm run dev
```

Abre [127.0.0.1:47604](http://127.0.0.1:47604) y pulsa Ctrl+C en la terminal para cerrar. Mantén la carpeta temporal mientras necesites los datos de prueba. Las variables anteriores solo afectan a esa sesión de terminal y a sus procesos. El arranque de desarrollo no incluye el actualizador gestionado del lanzador.

- `npm test` ejecuta una selección rápida. Los dos comandos de prueba anteriores cubren la aplicación completa y el actualizador en serie.
- La prueba nativa de DPAPI necesita Windows. La de PostgreSQL requiere `TEST_DATABASE_URL` con una base de pruebas desechable y aislada. Para el uso local basta con SQLite.
- La referencia de la 1.0.3 en Linux con Node 24.24.0 dio 50 pruebas de aplicación superadas, dos omitidas por esos requisitos y cuatro del actualizador superadas.

## Dónde está cada parte

| Ruta | Función |
| --- | --- |
| `Aplicacion/src/` | Interfaz HTML, CSS y JavaScript, módulos de negocio, API, datos de juego, ilustración y créditos. |
| `Aplicacion/local.mjs` | Servidor HTTP en la interfaz local y enlace con el componente generado. |
| `Aplicacion/local-db.mjs` y `Aplicacion/local-vault.mjs` | Persistencia, recuperación, migración y almacenamiento opcional de credenciales mediante DPAPI en Windows. |
| `Aplicacion/scripts/` | Generación y validación de la aplicación. |
| `Aplicacion/drizzle/` | SQL heredado que usan otros adaptadores y las pruebas. |
| `Aplicacion/tests/` y `boot/tests/` | Pruebas y ejemplos reproducibles. |
| `boot/` | Lanzador, comprobaciones de versión, descargas, copias, reversión y preparación de paquetes. |
| `ACTUALIZACIONES.json` | Identifica el repositorio de actualizaciones `bateman37/AzerothLab`. |

## Datos y distribución

En una instalación normal los datos están en `%LOCALAPPDATA%\AzerothLab\`. Deja fuera de Git las bases de datos, copias, credenciales, configuraciones privadas y exportaciones TXT. Los catálogos versionados de `Aplicacion/src/` y los ejemplos de `Aplicacion/tests/fixtures/` son entradas necesarias para la aplicación y sus pruebas.

Los archivos `LEEME.txt` y `PUBLICAR_EN_GITHUB.txt` corresponden al paquete portable. `Aplicacion/TECNICO.md` conserva notas históricas. Para publicar una versión futura habrá que preparar por separado la distribución con el runtime Windows x64, las dependencias de producción y la compilación. El actualizador de protocolo 1 utiliza el adjunto `AzerothLab-update-v1.json.gz`. Un cambio en Git y una publicación de versión son operaciones independientes.

Conserva las atribuciones y licencias incluidas en `Aplicacion/src/credits/` y `Aplicacion/LICENSE-Node.txt`. Consulta las condiciones de cada recurso antes de redistribuirlo.

## Procedencia y comprobación

Las fuentes se extrajeron de `AzerothLab_v1_0_3_Windows_x64.zip`. Se omitieron las dependencias instaladas, el runtime y el archivo generado. Se sustituyó por `maga-ejemplo` un identificador de personaje en `Aplicacion/tests/portable.test.js`. Se añadieron este documento y la configuración de Git. La lógica, los catálogos y los recursos de ejecución se conservaron.

Después de compilar, comprueba desde `Aplicacion/` la suma de `worker/index.js` con `sha256sum worker/index.js`. La referencia es la del archivo incluido en el ZIP de Windows, con los finales de línea originales y los créditos en el mismo orden.

| Archivo de referencia | SHA-256 |
| --- | --- |
| ZIP de Windows 1.0.3 | `3bd4f4f8d8a93c238b5966c2f3c154c8fa4c80a0e6b1c9a5e0f4ae4fbdae2eb0` |
| `Aplicacion/worker/index.js` | `ab359edef4d1ae54544756dbc6829cc75605e9937f840917b0654eb775e9dafc` |
