# DnA Techy showcase

QR URL https://dnatechy.com/visiting-card
Alternate URL https://dnatechy.com/visiting

## Change details

Edit card.json. Keep it valid UTF-8 JSON. This file is public. Do not put credentials here. Use +91 followed by ten digits for phone, country code and digits for whatsapp. The vCard includes the brand, email, phone and shareLink. Fill channel and links with HTTPS URLs. Leave unknown URLs empty to hide the links. The welcome message appears once per tab. Set popup.enabled to false to disable.

## Add a banner

1. Put the poster in assets with a new filename like bakery.webp. Use a small WebP, JPG or PNG. The included SVG graphics are illustrations, and sales numbers are examples.
2. Copy one slides entry. Change image to assets/bakery.webp, category to the short tile name, and url to a full HTTPS address or whatsapp: followed by the enquiry. Keep title and cta meaningful for screen readers.
3. Set fullPoster to true for artwork with text already printed on it. Default artwork sits beside the title, description and cta. Themes are mint, peach, blue, lilac and gold. The interval is milliseconds. Both sliders use the same ordered array.
4. Reload the page. Check the destination on mobile and desktop before printing.

## Hosting

Public branch deploys via ~/bin/deploy-dnatechy-com. Live path /home/dnatechy/public_html/pages/visiting-card. Shortcut /home/dnatechy/dnatechy.com/pages/visiting-card points to that directory. Editing live files affects production immediately. Direct edits do not update Git. Preserve local changes in Public before the next deploy. The existing deploy guard stops for manual changes or collisions. Back up edits and reconcile with the last managed version before redeploying. Do not run sync-dnatechy-com for this page. The route is in public_html/.htaccess before WordPress. Markdown stays in Git.
