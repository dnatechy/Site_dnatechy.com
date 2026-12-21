# DnA Techy visiting card

Production uses /visiting-card and /visiting via the existing .htaccess rules. Edit card.json and languages.json in this folder. The static files are built for /pages/visiting-card/. Use the Public branch with ~/bin/deploy-dnatechy-com. Keep count.php installed manually in this folder on hosting. The static deploy skips PHP and dot directories. The private counter remains in ~/private/card/stats.json. It records requests, not confirmed imports.

Use phone, whatsapp, extraPhones, extraEmails, websites, photo, links, videos, slides, interval and popup in card.json. Use relative assets/example.webp or HTTPS. Video entries accept language codes and default. Set poster for a custom rail graphic. The gold entry points to the tools site. Use ?lang=ta&read=en. Verify social accounts before printing.

## Rebuild
Copy card.json, languages.json, count.php and assets/{logo,calling-card}.webp into .app/public retaining the assets folder. From .app run npm ci --legacy-peer-deps and npm run build using Node 24. Copy dist contents to this directory. Preserve other hosting assets. Avoid overwriting direct edits. Test downloads, language links and mobile layout. Revert the release commit to roll back and restore the previous entry point.
