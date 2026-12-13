# ToolNest starter website

A responsive, static website with 10 browser-based utilities.

## Run locally
Open `index.html` in a modern browser. For best results, use a local development server (for example VS Code Live Server).

## Publish for free
1. Create a GitHub account and a new public repository named `toolnest`.
2. Upload `index.html`, `styles.css`, and `app.js` to the repository root.
3. Create a Cloudflare account and open **Workers & Pages → Create → Pages → Connect to Git**.
4. Connect the repository and deploy. Use the default static build settings (no build command; output directory `/`).
5. Cloudflare will provide a free `*.pages.dev` address.

## Included tools
- Image compressor (JPEG output)
- Image resizer (PNG output)
- JPG/PNG converter
- PDF merger
- PDF page extractor
- QR code generator
- Word and character counter
- Age calculator
- Password generator
- Text case converter

## Important notes
- PDF tools use PDF-Lib from a public CDN.
- QR generation uses QRCode.js from a public CDN.
- Google Fonts and the two libraries require an internet connection.
- Image and PDF processing runs in the browser. Selected files are not sent to a ToolNest backend.
- This is an MVP starter, not a finished commercial product. Test thoroughly before public launch, add a real contact method, privacy policy, terms, accessibility checks and analytics before monetization.
- No AdSense approval or traffic/earnings are guaranteed.
