@echo off
chcp 65001 >nul
title SmartStudent Server (http://localhost:8080)

set "PORTABLE_JDK=%LOCALAPPDATA%\SmartStudent-JDK21\jdk-21.0.13.1+2"
if exist "%PORTABLE_JDK%\bin\java.exe" (
    set "JAVA_HOME=%PORTABLE_JDK%"
    set "PATH=%JAVA_HOME%\bin;%PATH%"
)

echo ========================================================
echo   SmartStudent Server starting on http://localhost:8080
echo   Student: nurbi@arqa.edu.kz  /  Student123!
echo   Teacher: teacher@arqa.edu.kz / Teacher123!
echo ========================================================
echo.

start "" cmd /c "timeout /t 8 /nobreak >nul && start http://localhost:8080"

cd /d "%~dp0backend"
call gradlew.bat bootRun
pause
