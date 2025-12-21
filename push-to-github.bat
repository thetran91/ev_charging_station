@echo off
echo ========================================
echo GitHub Push Script
echo ========================================
echo.
echo Please create a GitHub repository first at: https://github.com/new
echo.
set /p REPO_URL="Enter your GitHub repository URL (e.g., https://github.com/username/repo.git): "
echo.
echo Adding remote...
git remote add origin %REPO_URL%
echo.
echo Pushing to GitHub...
git push -u origin main
echo.
echo Done! Check your repository on GitHub.
pause

