@echo off
setlocal enabledelayedexpansion

set "SCRIPT_DIR=%~dp0"
set "ROOT_DIR=%SCRIPT_DIR%.."
set "FLUTTER_DIR=%ROOT_DIR%\mobile\flutter"
set "DIST_DIR=%ROOT_DIR%\dist"
rem Optional: pass a URL to build a "thin" app that always fetches a live
rem deployment instead of the bundled offline build. Leave unset (the
rem default) to ship the normal offline-standalone app.
set "APP_URL=%~1"

echo ==========================================
echo  Building Gyan Yatra Windows Desktop ^& Setup
if not "%APP_URL%"=="" (
    echo  Mode: online ^(Target URL: %APP_URL%^)
) else (
    echo  Mode: offline-standalone ^(bundled build^)
)
echo ==========================================

if not exist "%DIST_DIR%" mkdir "%DIST_DIR%"

if "%APP_URL%"=="" (
    echo 0. Building offline web bundle ^(GYAN_YATRA_NATIVE=1 vite build^)...
    cd /d "%ROOT_DIR%"
    set "GYAN_YATRA_NATIVE=1"
    call npx vite build
    if %ERRORLEVEL% neq 0 (
        echo Web bundle build failed!
        exit /b %ERRORLEVEL%
    )
    set "GYAN_YATRA_NATIVE="
    copy /y "%ROOT_DIR%\dist-native\client\_shell.html" "%ROOT_DIR%\dist-native\client\index.html" >nul
    if not exist "%FLUTTER_DIR%\assets" mkdir "%FLUTTER_DIR%\assets"
    if exist "%FLUTTER_DIR%\assets\www.zip" del /f "%FLUTTER_DIR%\assets\www.zip"
    powershell -NoProfile -Command "Compress-Archive -Path '%ROOT_DIR%\dist-native\client\*' -DestinationPath '%FLUTTER_DIR%\assets\www.zip'"
    if %ERRORLEVEL% neq 0 (
        echo Zipping web bundle failed!
        exit /b %ERRORLEVEL%
    )
)

cd /d "%FLUTTER_DIR%"
echo 1. Building Flutter Windows Release...
if not "%APP_URL%"=="" (
    flutter build windows --release --dart-define=GYAN_YATRA_URL="%APP_URL%"
) else (
    flutter build windows --release
)
if %ERRORLEVEL% neq 0 (
    echo Flutter build failed!
    exit /b %ERRORLEVEL%
)

echo 2. Packaging with Inno Setup Compiler (if installed)...
set "ISCC_PATH="
if exist "C:\Program Files (x86)\Inno Setup 6\ISCC.exe" set "ISCC_PATH=C:\Program Files (x86)\Inno Setup 6\ISCC.exe"
if exist "C:\Program Files\Inno Setup 6\ISCC.exe" set "ISCC_PATH=C:\Program Files\Inno Setup 6\ISCC.exe"

if defined ISCC_PATH (
    echo Compiling Setup installer...
    "%ISCC_PATH%" "%ROOT_DIR%\scripts\windows-installer.iss"
    echo ==========================================
    echo  Windows Setup.exe Created at dist\Gyan-Yatra-Windows-Setup.exe!
    echo ==========================================
) else (
    echo Inno Setup not found in standard paths.
    echo Standalone binaries available at:
    echo %FLUTTER_DIR%\build\windows\x64\runner\Release
    echo To generate Setup installer, install Inno Setup 6 from https://jrsoftware.org/isdl.php and re-run.
)

