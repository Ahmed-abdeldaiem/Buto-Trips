<div align="center">
<img width="1200" height="475" alt="GHBanner" src="https://ai.google.dev/static/site-assets/images/share-ais-513315318.png" />
</div>

# Run and deploy your AI Studio app

This contains everything you need to run your app locally.

View your app in AI Studio: https://ai.studio/apps/98050356-ca98-451c-97fa-caace15d40f9

## Run Locally

**Prerequisites:**  Node.js


1. Install dependencies:
   `npm install`
2. Copy [.env.example](.env.example) to `.env.local` and set `GEMINI_API_KEY`.
3. Add Firebase web config to `.env.local` as `VITE_FIREBASE_*` variables (see `firebase-applet-config.example.json`). Do not commit real keys; `firebase-applet-config.json` is gitignored.
4. Run the app:
   `npm run dev`
