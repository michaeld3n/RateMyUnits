#!/bin/bash

# Navigate to project directory
cd /Users/michaeldeng/Desktop/RateMyUnits.Com

echo "Initializing git repository..."
git init

# Remove existing origin if it exists
git remote remove origin 2>/dev/null

# Add remote
echo "Adding GitHub remote..."
git remote add origin https://github.com/Michael1384/RateMyUnitstest1.git

# Create .gitignore
echo "Creating .gitignore..."
cat > .gitignore << 'EOF'
# Dependencies
node_modules
/.pnp
.pnp.js

# Testing
/coverage

# Next.js
/.next/
/out/

# Production
/build

# Misc
.DS_Store
*.pem

# Debug
npm-debug.log*
yarn-debug.log*
yarn-error.log*

# Local env files
.env*.local
.env

# Vercel
.vercel

# Typescript
*.tsbuildinfo
next-env.d.ts
EOF

# Add all files
echo "Adding files..."
git add .

# Commit changes
echo "Committing changes..."
git commit -m "Update About page layout, add Contact form with email API, fix navigation and styling" || echo "Nothing to commit or already committed"

# Set branch to main
echo "Setting branch to main..."
git branch -M main

# Push to GitHub with force
echo "Pushing to GitHub..."
git push -u origin main --force

echo ""
echo "✅ Successfully pushed to GitHub!"
echo "Check your repository at: https://github.com/Michael1384/RateMyUnitstest1"
