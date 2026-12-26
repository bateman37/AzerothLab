@echo off
setlocal
chcp 65001 >nul
title AzerothLab - Publicador (administrador)
pushd "%~dp0" || goto fallo
set "NODE_OPTIONS="
set "NODE_PATH="
"Aplicacion\node.exe" "boot\publish.mjs"
if errorlevel 1 goto fallo
popd
pause
exit /b 0
:fallo
echo No se pudo preparar la publicacion. Consulta el mensaje anterior.
pause
exit /b 1
