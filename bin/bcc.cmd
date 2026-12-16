@echo off
setlocal
set "PKG=binary-collections@https://github.com/dimaslanjaka/bin/raw/515e99f/releases/bin.tgz"
set "ARG=%~1"

if not defined ARG goto main
if "%ARG:~0,1%"=="-" goto main

npx --allow-remote=all --legacy-peer-deps -y --package=%PKG% %*

:main
npx --allow-remote=all --legacy-peer-deps -y --package=%PKG% binary-collections %*