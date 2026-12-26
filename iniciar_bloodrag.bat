@echo off
chcp 65001 >nul
title BloodRAG - Buscador local de PDFs
cd /d "%~dp0"

set "PORT=8080"

if not exist "bloodrag.exe" (
    echo [Error] No se encontro bloodrag.exe en %~dp0
    echo Compilalo primero con: blood build -o bloodrag.exe
    pause
    exit /b 1
)

echo Iniciando BloodRAG en http://127.0.0.1:%PORT% ...
echo Se abrira el navegador automaticamente en 1 segundo.
echo Cierra esta ventana o presiona Ctrl+C para detener el servidor.
echo.

start "" /b powershell -NoProfile -WindowStyle Hidden -Command "Start-Sleep -Seconds 1; Start-Process 'http://127.0.0.1:%PORT%'"
bloodrag.exe --port %PORT% %*

if errorlevel 1 (
    echo.
    echo BloodRAG se cerro con un error. Revisa si el puerto %PORT% ya esta en uso.
    pause
)
