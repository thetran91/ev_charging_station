# Push Code to GitHub - Quick Guide

## Step 1: Check if Git is Initialized

Open Command Prompt or PowerShell in this directory and run:
```bash
git status
```

If you get an error saying "not a git repository", initialize git first:
```bash
git init
git branch -M main
```

## Step 2: Stage All Changes

```bash
git add .
```

## Step 3: Commit Changes

```bash
git commit -m "Add charger type selection and grid limit configuration to planning page"
```

Or use a more descriptive message:
```bash
git commit -m "Feature: Add charger type selector and peak power configuration

- Add PlanningChargerConfig component for selecting charger types
- Add grid limit/peak power input field
- Update calculations to use selected charger type
- Improve fleet configuration UX with brand grouping and search
- Fix expand/collapse functionality for vehicle models
- Move VinFast brand to top of list"
```

## Step 4: Create GitHub Repository

1. Go to https://github.com/new
2. Repository name: `ev-charging-digital-twin-platform` (or your preferred name)
3. Description: "EV Charging & Battery Digital Twin Platform - Next.js with Prisma"
4. Choose **Public** or **Private**
5. **DO NOT** initialize with README, .gitignore, or license
6. Click **Create repository**

## Step 5: Add Remote and Push

After creating the repository, GitHub will show you commands. Use these:

```bash
# Add the remote (replace YOUR_USERNAME with your GitHub username)
git remote add origin https://github.com/YOUR_USERNAME/ev-charging-digital-twin-platform.git

# Push to GitHub
git push -u origin main
```

## If Remote Already Exists

If you already added a remote before, use:
```bash
git remote set-url origin https://github.com/YOUR_USERNAME/ev-charging-digital-twin-platform.git
git push -u origin main
```

## Troubleshooting

If you get authentication errors:
1. Use GitHub CLI: `gh auth login`
2. Or use a Personal Access Token instead of password
3. Or use SSH: `git remote set-url origin git@github.com:USERNAME/REPO.git`

