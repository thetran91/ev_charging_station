@echo off
chcp 65001 >nul
echo ========================================
echo Git Status Check
echo ========================================
echo.

if not exist .git (
    echo Git repository not initialized.
    echo Run git-push.bat to initialize and push.
) else (
    echo Current git status:
    git status
    echo.
    echo Current remote repositories:
    git remote -v
)

echo.
pause

