@echo off
chcp 65001 >nul
rem Mo game co nhac ngay (khong can bam). Dung Edge hoac Chrome, mo cua so rieng, luu cai dat rieng.
set "FILE=%~dp0SanDoVat.html"
if not exist "%FILE%" (echo Khong thay SanDoVat.html. Hay giai nen ZIP truoc khi mo. & pause & exit /b 1)
set "URL=file:///%FILE:\=/%"
set "BROWSER="
for %%P in ("%ProgramFiles(x86)%\Microsoft\Edge\Application\msedge.exe" "%ProgramFiles%\Microsoft\Edge\Application\msedge.exe" "%ProgramFiles%\Google\Chrome\Application\chrome.exe" "%ProgramFiles(x86)%\Google\Chrome\Application\chrome.exe" "%LocalAppData%\Google\Chrome\Application\chrome.exe") do (
  if not defined BROWSER if exist %%P set "BROWSER=%%~P"
)
if not defined BROWSER (
  echo Khong tim thay Edge hoac Chrome. Hay mo file SanDoVat.html bang trinh duyet bat ky va bam vao man hinh de co nhac.
  start "" "%FILE%"
  pause
  exit /b 0
)
start "" "%BROWSER%" --app="%URL%" --autoplay-policy=no-user-gesture-required --user-data-dir="%LocalAppData%\SanDoVatProfile" --no-first-run --no-default-browser-check --start-maximized
