@echo off
setlocal

set "ROOT=%~dp0"

echo Starting MeetSphere backend on http://localhost:5001 ...
start "MeetSphere Backend" cmd /k "cd /d ""%ROOT%backend"" && npm run dev"

echo Starting MeetSphere frontend on http://localhost:5173 ...
start "MeetSphere Frontend" cmd /k "cd /d ""%ROOT%frontend"" && npm run dev"

echo.
echo Backend:  http://localhost:5001/api/health
echo Frontend: http://localhost:5173
echo.
echo Two terminal windows should now be open. Close them to stop the servers.

endlocal
