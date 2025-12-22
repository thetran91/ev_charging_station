@echo off
chcp 65001 >nul
echo ========================================
echo Seeding Database
echo ========================================
echo.

echo Running database seed script...
npm run db:seed

echo.
echo ========================================
echo Seed completed!
echo ========================================
echo.
pause

