# YOS MEN'S WEAR – Digital Stamp Card System

Pure **HTML, CSS, and JavaScript** version ready to deploy directly on **GitHub Pages** with zero backend errors and zero build step required.

## Files
- `index.html` — Page structure and fonts
- `styles.css` — Black, white, and gold luxury styling
- `app.js` — Customer registration, OTP sign-in, 6-stamp digital card, hidden owner PIN gate, and Admin Dashboard (`localStorage` persistence)
- `assets/` — Storefront videos and images

## Deploy on GitHub Pages
1. Push this repository to GitHub.
2. Open your repository **Settings → Pages**.
3. Under **Build and deployment**, select **Deploy from a branch**.
4. Choose branch **`main`** and folder **`/ (root)`**, then click **Save**.
5. Your site will be live at `https://<your-username>.github.io/<repo-name>/`.

## Admin / Store Owner Portal
- Click the small lock icon in the bottom-right footer (or open `#admin`).
- Default Security PIN: **`0000`**.
- First time only: register the Store Owner (Name, Mobile Number, optional Username, Password).
- Every time after: sign in with Mobile Number (or Username) + Password.
- Use **Export Data** in the Admin sidebar to download a JSON backup of your records.

> **Note:** Because GitHub Pages hosts static files with no database server, records are stored in the browser's `localStorage` on each device.
