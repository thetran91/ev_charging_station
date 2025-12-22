@echo off
chcp 65001 >nul
echo ========================================
echo Git Push to GitHub
echo ========================================
echo.

REM Check if git is initialized
if not exist .git (
    echo Initializing git repository...
    git init
    git branch -M main
    echo Git initialized!
    echo.
)

REM Check status
echo Checking git status...
git status
echo.

REM Stage all changes
echo Staging all changes...
git add .
echo.

REM Commit
echo Committing changes...
git commit -m "Fix: Resolve planning page data loading and API route issues

- Fix useEffect dependencies to prevent unnecessary data reloads
- Add console logging for debugging data loading
- Separate SOC update logic from initial data loading
- Ensure data loads only once on component mount
- Fix API routes error handling to match working route patterns
- Add seed-database.bat helper script for database seeding
- Improve error handling and user feedback on planning page"
echo.

REM Check if remote exists
git remote get-url origin >nul 2>&1
if errorlevel 1 (
    echo ========================================
    echo No remote repository configured.
    echo ========================================
    echo.
    echo Please create a GitHub repository first at: https://github.com/new
    echo.
    set /p REPO_URL="Enter your GitHub repository URL (e.g., https://github.com/username/repo.git): "
    if not "%REPO_URL%"=="" (
        echo.
        echo Adding remote repository...
        git remote add origin %REPO_URL%
        echo.
        echo Pushing to GitHub...
        git push -u origin main
        echo.
        echo Done! Check your repository on GitHub.
    ) else (
        echo No URL provided. Exiting.
    )
) else (
    echo ========================================
    echo Pushing to existing remote repository...
    echo ========================================
    echo.
    git push -u origin main
    echo.
    echo Done! Check your repository on GitHub.
)

echo.
pause

