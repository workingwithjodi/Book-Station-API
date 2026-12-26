@echo off
cd /d "%~dp0"
where node >nul 2>nul || (echo Node.js belum terinstal. Download di https://nodejs.org & pause & exit /b 1)
echo Pastikan MySQL sudah menyala (Laragon / XAMPP).
pushd api
call npm install --no-audit --no-fund --loglevel=error || (pause & exit /b 1)
start "API Book Station" cmd /k npm start
popd
pushd mobile
call npm install --no-audit --no-fund --loglevel=error || (pause & exit /b 1)
popd
timeout /t 6 /nobreak >nul
curl -s -o nul http://localhost:3000/ || echo PERINGATAN: API belum jalan. Lihat jendela "API Book Station" untuk pesan errornya.
cd mobile
call npx expo start --web --port 8082
pause
