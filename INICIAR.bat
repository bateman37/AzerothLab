@echo off
setlocal
title AzerothLab - EU Normal
pushd "%~dp0" || goto fallo
if not exist "Aplicacion\node.exe" goto faltan
if not exist "boot\launcher.mjs" goto faltan
set "NODE_OPTIONS="
set "NODE_PATH="
set "AZEROTHLAB_BOOT_ROOT="
"Aplicacion\node.exe" "boot\launcher.mjs"
if errorlevel 1 goto fallo
popd
exit /b 0
:faltan
echo Faltan archivos. Extrae el ZIP completo en una carpeta antes de iniciar.
goto fin
:fallo
echo No se pudo iniciar. Lee el mensaje anterior y consulta LEEME.txt.
:fin
pause
exit /b 1
