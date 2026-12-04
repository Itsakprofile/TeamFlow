@echo off
echo Stopping TeamFlow...

taskkill /FI "WINDOWTITLE eq TeamFlow Backend*" /T /F
taskkill /FI "WINDOWTITLE eq TeamFlow Frontend*" /T /F

echo TeamFlow services stopped.
pause