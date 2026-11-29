# Roadwise 4.3

Upgrade from 4.1 Restored: replace src/App.jsx, src/icons.jsx and package.json. Keep your existing hosting URL and .git directory. Back up JSON first. Database roadwise-pwa is unchanged. Storage estimates apply to the website, not just this app. Backup reminders are in-app only; backup timestamp records download initiation, not confirmed file saving. Reports use selected vehicle and date range; Excel export includes all records. Custom dates remain inline.

# Roadwise 4.1 PWA
Separate web port of Roadwise 3.6. Node.js 22 recommended. Original native project unchanged.

## Local test (Windows PowerShell)
Extract ZIP, open this folder in VS Code, then run `npm.cmd install`, `npm.cmd run build`, `npm.cmd run preview`. Open the localhost URL printed by Vite. `npm.cmd run dev` is useful for development but does not enable production offline caching.

## Free GitHub Pages deployment
1. Create a free GitHub account and a new PUBLIC repository named roadwise-pwa (do not initialize with README). Only source code should be public, never personal backups.
2. In the extracted project folder run:
   ```powershell
   git init
   git add .
   git commit -m "Roadwise 4.1 PWA"
   git branch -M main
   git remote add origin https://github.com/YOUR-USERNAME/roadwise-pwa.git
   git push -u origin main
   ```
3. On GitHub open repository Settings > Pages > Build and deployment > Source > GitHub Actions. Open Actions > Deploy Roadwise > Run workflow (if initial run failed, rerun it).
4. When green, open the URL shown under Settings > Pages, typically https://YOUR-USERNAME.github.io/roadwise-pwa/.
5. On iPhone open URL in Safari, Share > Add to Home Screen > Open as Web App (if shown) > Add. Launch from icon while online first, wait for assets to cache. Then test airplane mode and relaunch.
6. Export JSON backup from native Roadwise before migration. In installed PWA Settings (gear) > Restore JSON backup. Re-enter EV settings if native backup lacks them. Check counts and totals before removing native app.
7. For updates commit and push changes to main. Keep same URL and app identity. Back up first; service worker may reload on update.

## Acceptance checklist
Create vehicle, crop photo, add two full refills and a partial refill, verify mileage, edit/delete, add service, check dashboard and EV tariff, test date ranges and yearly charts, import Excel with excess decimals, export CSV/template/JSON, restore backup, switch theme, reload, test offline, test double-confirm clear on disposable data. Use one active app window to avoid competing edits. Browser storage can be cleared or evicted; export regular backups. Safari and installed web app may have separate storage. Import into the installed app itself.

## Differences / validation
React Native Web retains the original layout and logic. Icons use Lucide, file exports use browser downloads, confirmations use browser dialogs, photo crop uses drag/zoom canvas. IndexedDB stores records locally, not on GitHub. JSON backups accept native v3.6 records; PWA also includes theme and EV settings. No sync across devices. No signing fees; public GitHub Pages is free subject to service limits. Dependency installation was blocked by network DNS in the creation environment; production build, Safari and physical iPhone tests remain pending. Do not treat this as a verified production build.

## 4.1 update
Settings redesign only: theme selector, collapsible EV preferences, colored data actions and two-step reset. Keep the existing GitHub repository and URL to preserve access to local IndexedDB records. Back up before updating. Copy the updated project files into your existing checkout (keep .git), run npm.cmd install and npm.cmd run build, then commit and push. No database migration required.
