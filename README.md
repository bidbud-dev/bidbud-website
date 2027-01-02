# BidBud website

The landing page for bidbud.co: `index.html`, `styles.css`, `script.js` and the `assets` folder.
Plain web pages, no build step. Terms, privacy and account deletion are in `legal.html` (Arabic: `ar-legal.html`).

## When the apps are live

Open `script.js` and paste the two store links at the top:

```js
const STORE_LINKS = {
  ios: 'https://apps.apple.com/app/...',
  android: 'https://play.google.com/store/apps/details?id=...',
};
```

Every App Store and Google Play button on the page then opens the store, and the
"coming soon" line changes to "Free on iPhone, Android and in your browser".
Also update the answer to "Do I need to install the app?" in `index.html`.
