# Digital visiting card

QR destination https://dnatechy.com/visiting-card

Edit card.json on Public. Use UTF-8, double quotes and no trailing commas. All values are public. Never add tokens or passwords.

- brand, tagline, eyebrow, description and accent control the header.
- phone and whatsapp take country code plus digits without spaces. Leave blank for a non-contacting preview. numberLabel is only the preview mask.
- message pre-fills the chat. The customer presses Send. channel takes the separate official WhatsApp Channel HTTPS invite. Joining requires an action in WhatsApp.
- popup.enabled controls the welcome dialog. Edit popup labels and text together.
- links controls order, HTTPS destinations, icon initials and colors. Empty URLs show preview buttons. Remove an entry to hide it.
- shareLink sets the shared URL and vCard URL. Save contact uses phone.

After committing to Public run ~/bin/deploy-dnatechy-com in cPanel. Refresh on mobile. Test both clean paths, close, chat, channel, phone, contact export, share and social destinations before printing. Revert the commit and redeploy to roll back.

The host public_html/.htaccess routes /visiting-card and /visiting to pages/visiting-card/index.html before WordPress. Keep the rule when migrating. CSS, JS and JSON use absolute paths. Markdown stays in Git.
