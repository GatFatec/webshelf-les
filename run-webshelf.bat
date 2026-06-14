@echo off
setlocal enabledelayedexpansion

REM ===== DETECTA JAVA =====
REM 1. Testa se `java` já está no PATH
java -version >nul 2>&1
if %errorlevel% equ 0 (
  goto :java_ok
)

REM 2. Testa se JAVA_HOME está definido e válido
if defined JAVA_HOME (
  if exist "!JAVA_HOME!\bin\java.exe" (
    set "PATH=!JAVA_HOME!\bin;!PATH!"
    java -version >nul 2>&1
    if %errorlevel% equ 0 (
      goto :java_ok
    )
  )
)

REM 3. Busca instalações comuns de JDK
setlocal
set "found_java="

for %%d in (
  "C:\Program Files\Eclipse Adoptium"
  "C:\Program Files\Java"
  "C:\Program Files (x86)\Java"
  "%LocalAppData%\Java"
) do (
  if exist %%d (
    for /d %%j in (%%d\jdk* %%d\*21* %%d\*22*) do (
      if exist "%%j\bin\java.exe" (
        set "found_java=%%j"
        goto :check_found
      )
    )
  )
)

:check_found
if defined found_java (
  set "PATH=!found_java!\bin;!PATH!"
  java -version >nul 2>&1
  if %errorlevel% equ 0 (
    set "JAVA_HOME=!found_java!"
    goto :java_ok
  )
)

REM 4. Se não encontrou, exibe instruções
cls
echo.
echo ================================================================================
echo  [ERRO] Java nao foi encontrado no sistema
echo ================================================================================
echo.
echo SOLUCAO: Execute UM dos comandos abaixo NO MESMO CMD em que roda este .bat:
echo.
echo Opcao 1 - Defina JAVA_HOME permanentemente (recomendado):
echo.
echo    setx JAVA_HOME "C:\Program Files\Eclipse Adoptium\jdk-21.0.10.7-hotspot"
echo.
echo    (Feche e reabra o CMD depois, entao rode run-webshelf.bat novamente)
echo.
echo Opcao 2 - Configure so para esta janela CMD (temporario):
echo.
echo    set "JAVA_HOME=C:\Program Files\Eclipse Adoptium\jdk-21.0.10.7-hotspot"
echo    set "PATH=%%JAVA_HOME%%\bin;%%PATH%%"
echo    run-webshelf.bat
echo.
echo ================================================================================
echo.
echo NOTA: Se voce nao sabe o caminho exato do JDK, abra PowerShell e execute:
echo.
echo    Get-ChildItem "C:\Program Files\*" -Filter "*jdk*" -Recurse | Select-Object FullName
echo.
echo Depois substitua o caminho nos comandos acima.
echo.
echo ================================================================================
pause
exit /b 1

:java_ok
cls
echo ======================================================================
echo                  WEBSHELF - INICIALIZADOR v2
echo ======================================================================
echo.
echo Backend:  Java 21 + Spring Boot 3.2 (porta 8080)
echo Frontend: React 18 + Vite (porta 5173)
echo Database: PostgreSQL (porta 5432)

echo.
echo ======================================================================
echo                  WEBSHELF - INICIALIZADOR v2
echo ======================================================================
echo.
echo Backend:  Java 21 + Spring Boot 3.2 (porta 8080)
echo Frontend: React 18 + Vite (porta 5173)
echo Database: PostgreSQL (porta 5432)
echo.

REM Mata processo na porta 8080 se existir
echo Liberando porta 8080...
for /f "tokens=5" %%A in ('netstat -aon 2^>nul ^| findstr ":8080"') do (
    taskkill /F /PID %%A >nul 2>&1
)

timeout /t 1 /nobreak >nul

REM Inicia Backend
echo.
echo [1/2] Iniciando BACKEND (Spring Boot em http://localhost:8080)
echo.
cd /d "%~dp0backend"
start "WEBSHELF Backend" cmd /k "mvn clean install -DskipTests && mvn spring-boot:run"

REM Aguarda
timeout /t 40 /nobreak >nul

REM Inicia Frontend
echo [2/2] Iniciando FRONTEND (React em http://localhost:5173)
echo.
cd /d "%~dp0frontend"
start "WEBSHELF Frontend" cmd /k "npm install && npm run dev"

echo.
echo ======================================================================
echo Duas janelas abriram. Aguarde 2-3 minutos para estar pronto.
echo ======================================================================
echo.
pause

