# Project Duplication Fix Guide

If you have duplicated this project folder and are experiencing errors (especially with Tailwind CSS or Next.js), follow these steps to reset the environment.

## 1. Clean Installation (The "Hard Reset")
Dependencies often contain hard-coded paths that break when a folder is moved or renamed.

1.  **Delete** the `node_modules` folder.
2.  **Delete** the `package-lock.json` file.
3.  **Delete** the `.next` folder (this is the Next.js build cache).

## 2. Reinstall Dependencies
Open your terminal in this new folder and run:

```bash
npm install
```

## 3. Check Environment Variables
Hidden files are often missed during copy-paste operations.
*   Ensure you have a `.env.local` or `.env` file in the root directory.
*   If missing, copy it manually from your original project folder.

## 4. Tailwind CSS v4 Specifics
This project uses Tailwind v4. If you see "Unknown at rule @tailwindcss" warnings in VS Code but the project runs fine:
1.  Ensure the `postcss.config.mjs` file exists in the root.
2.  Reload VS Code (`Cmd+Shift+P` -> "Developer: Reload Window").

## 5. Quick Fix Command
You can run this single command in your terminal to perform steps 1 and 2 automatically:

```bash
rm -rf node_modules .next package-lock.json && npm install && npm run dev
```
