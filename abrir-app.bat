@echo off
REM ------------------------------------------------------------
REM  Abre la app de practica en el navegador.
REM  1. Arranca un servidor web local con Python (servidor.py) para la carpeta app\
REM  2. Abre http://localhost:8000 en el navegador
REM  Para apagar el servidor: cierra esta ventana.
REM ------------------------------------------------------------

REM Ir a la carpeta del proyecto (la de este archivo)
cd /d "%~dp0"

REM Buscar Python: primero el lanzador "py", si no "python"
set PYTHON=
where py >nul 2>nul && set PYTHON=py
if not defined PYTHON (
    where python >nul 2>nul && set PYTHON=python
)
if not defined PYTHON (
    echo No encuentro Python. Instalalo desde https://www.python.org y vuelve a probar.
    pause
    exit /b 1
)

echo Servidor en marcha: http://localhost:8000
echo Para apagarlo, cierra esta ventana.
echo.

REM Abrir el navegador (espera 1 segundo a que arranque el servidor)
start "" cmd /c "timeout /t 1 >nul & start http://localhost:8000/"

REM Arrancar el servidor de la carpeta app\ (se queda funcionando hasta cerrar la ventana)
%PYTHON% servidor.py 8000
