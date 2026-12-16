@echo off
setlocal
set "PKG=binary-collections@https://github.com/dimaslanjaka/bin/raw/515e99f/releases/bin.tgz"
set "FLAGS=--allow-remote=all --legacy-peer-deps -y"
set "ARG=%~1"
set "BIN="

if not defined ARG goto default
if "%ARG:~0,1%"=="-" goto default
goto run

:default
set "BIN=binary-collections"

:run
call npx %FLAGS% --package=%PKG% %BIN% %*
if "%errorlevel%"=="0" exit /b 0

echo npx failed with exit code %errorlevel%, retrying with yarn dlx 1>&2
call yarn dlx -p %PKG% %BIN% %*
exit /b %errorlevel%