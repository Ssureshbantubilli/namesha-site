# Suresh & Family Moments

A beautiful, privacy-first personal photo gallery that connects directly to **Google Photos** (and optionally Facebook) to display your memories in a premium, responsive interface optimized for all devices — from phones to desktops.

**Live Demo:** [Your GitHub Pages URL will appear here after deployment]

---

## ✨ Features

- **Google Photos Integration** — Reads directly from your library via OAuth (PKCE flow)
- **Responsive Masonry Grid** — Adapts perfectly: 1 column (mobile) → 6 columns (large desktop)
- **Lightbox + Slideshow** — Fullscreen viewer with swipe, keyboard nav, and autoplay
- **Timeline View** — Photos grouped by year and month
- **Smart Sections** — Auto-curated collections: "Pune Memories", "Family Moments", "Namish Growing Up"
- **Dark-First Premium UI** — Glassmorphism, custom fonts (Fraunces + Plus Jakarta Sans), cinematic animations
- **100% Static** — No backend required. Works on GitHub Pages. Privacy-first: photos never leave your browser.
- **Facebook (Optional)** — Merge photos from Facebook Graph API alongside Google Photos

---

## 🚀 Quick Start (Local Development)

### 1. Clone & Install

```bash
git clone https://github.com/<your-username>/suresh-profile.git
cd suresh-profile
npm install
```

### 2. Set Up Environment Variables

Copy `.env.example` to `.env.local`:

```bash
cp .env.example .env.local
```

Edit `.env.local`:

```env
VITE_GOOGLE_CLIENT_ID=your-client-id-here.apps.googleusercontent.com
VITE_FACEBOOK_APP_ID=  # Optional — leave blank to disable
VITE_APP_OWNER=Suresh Bantubilli
VITE_PEOPLE=Suresh,Nagasireesha,Namish
VITE_PRIMARY_LOCATION=Pune
```

**Important:** Never commit `.env.local` to git — it's already in `.gitignore`.

### 3. Run Locally

```bash
npm run dev
```

Visit [http://localhost:5173](http://localhost:5173) in your browser.

**Note:** Until you configure Google OAuth (see below), the app runs in **demo mode** with sample photos from Unsplash.

---

## 🔐 Google Photos Setup (Required for Real Data)

### Step 1: Create a Google Cloud Project

1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Create a new project (e.g., "Suresh Family Moments")
3. Enable the **Google Photos Library API**:
   - Navigate to **APIs & Services > Library**
   - Search for "Photos Library API"
   - Click **Enable**

### Step 2: Configure OAuth Consent Screen

1. Go to **APIs & Services > OAuth consent screen**
2. Choose **External** (unless you have a Google Workspace)
3. Fill in:
   - **App name:** Suresh & Family Moments
   - **User support email:** Your email
   - **Developer contact:** Your email
4. Click **Save and Continue**
5. **Scopes:** Skip (we'll request them in code)
6. **Test users:** Add your own Google account email
7. Click **Save and Continue**

### Step 3: Create OAuth Client ID

1. Go to **APIs & Services > Credentials**
2. Click **Create Credentials > OAuth client ID**
3. Choose **Web application**
4. **Name:** Suresh Family Gallery
5. **Authorized JavaScript origins:**
   - For local dev: `http://localhost:5173`
   - For GitHub Pages: `https://<your-username>.github.io`
6. **Authorized redirect URIs:**
   - For local dev: `http://localhost:5173/auth/callback`
   - For GitHub Pages: `https://<your-username>.github.io/<repo-name>/auth/callback`
     - Replace `<repo-name>` with your actual repository name (e.g., `suresh-profile`)
     - **Example:** `https://sureshbantubilli.github.io/suresh-profile/auth/callback`
7. Click **Create**
8. **Copy the Client ID** (looks like `123456789-abc.apps.googleusercontent.com`)

### Step 4: Add Client ID to `.env.local`

```env
VITE_GOOGLE_CLIENT_ID=123456789-abc.apps.googleusercontent.com
```

Restart your dev server (`npm run dev`). You should now see a **"Connect Google Photos"** button instead of "Demo mode".

---

## 🌍 Deploy to GitHub Pages

### One-Time Setup

#### 1. Push Code to GitHub

```bash
git init
git add .
git commit -m "Initial commit"
git branch -M main
git remote add origin https://github.com/<your-username>/<repo-name>.git
git push -u origin main
```

#### 2. Enable GitHub Pages

1. Go to your repo on GitHub
2. **Settings > Pages**
3. **Source:** GitHub Actions (not "Deploy from branch")
4. Click **Save**

#### 3. Add Secrets & Variables

Go to **Settings > Secrets and variables > Actions**:

**Secrets (sensitive data):**
- Click **New repository secret**
- Name: `VITE_GOOGLE_CLIENT_ID`
- Value: Your OAuth Client ID from Google Cloud Console
- Click **Add secret**

**Variables (optional, non-sensitive):**
- Click **Variables** tab > **New repository variable**
- Add these (optional):
  - `VITE_APP_OWNER` = `Suresh Bantubilli`
  - `VITE_PEOPLE` = `Suresh,Nagasireesha,Namish`
  - `VITE_PRIMARY_LOCATION` = `Pune`

#### 4. Update Google OAuth Redirect URI

Go back to [Google Cloud Console > Credentials](https://console.cloud.google.com/apis/credentials), edit your OAuth client, and **add** the production redirect URI:

```
https://<your-username>.github.io/<repo-name>/auth/callback
```

**Example:**
```
https://sureshbantubilli.github.io/suresh-profile/auth/callback
```

**Important:** If your repo is named `<your-username>.github.io` (a special "user site"), the URL is just:
```
https://<your-username>.github.io/auth/callback
```

### Deployment

Every push to the `main` branch triggers the GitHub Actions workflow (`.github/workflows/deploy.yml`) which:

1. Installs dependencies
2. Builds the app (with correct `BASE` path auto-detected)
3. Deploys to GitHub Pages

**First deployment takes ~2–3 minutes.** Once done, your site is live at:

```
https://<your-username>.github.io/<repo-name>/
```

---

## 📁 Project Structure

```
suresh-profile/
├── .github/workflows/
│   └── deploy.yml           # GitHub Actions auto-deploy
├── public/
│   ├── 404.html             # SPA redirect shim for GitHub Pages
│   └── favicon.svg          # App icon
├── src/
│   ├── components/          # React components
│   │   ├── Navbar.tsx       # Fixed navbar with auth
│   │   ├── Hero.tsx         # Cinematic intro with photo collage
│   │   ├── MasonryGrid.tsx  # Responsive photo grid
│   │   ├── Lightbox.tsx     # Fullscreen viewer
│   │   ├── Timeline.tsx     # Year/month grouped photos
│   │   ├── SmartSections.tsx # Auto-curated collections
│   │   ├── ProfileSection.tsx # About Suresh & family
│   │   ├── Footer.tsx
│   │   ├── SectionHeader.tsx
│   │   └── Status.tsx       # Loading/error overlays
│   ├── hooks/
│   │   ├── useAuth.ts       # Google OAuth state
│   │   ├── usePhotos.ts     # Fetch photos from Google/demo
│   │   ├── useColumnCount.ts # Responsive masonry columns
│   │   └── useKeyboard.ts   # Keyboard nav for lightbox
│   ├── services/
│   │   ├── googleAuth.ts    # PKCE OAuth flow
│   │   ├── googlePhotos.ts  # Photos API client + cache
│   │   └── facebook.ts      # Optional Facebook Graph API
│   ├── utils/
│   │   ├── photos.ts        # Timeline grouping, smart sections
│   │   └── cn.ts            # className helper
│   ├── types/
│   │   └── index.ts         # TypeScript interfaces
│   ├── data/
│   │   └── demoPhotos.ts    # Fallback demo data
│   ├── App.tsx              # Root component
│   ├── main.tsx             # Entry point
│   ├── index.css            # Global styles + design tokens
│   └── vite-env.d.ts        # Vite env types
├── .env.example             # Environment template
├── .gitignore
├── index.html
├── package.json
├── vite.config.ts
├── tailwind.config.js
├── tsconfig.json
└── README.md                # You are here
```

---

## 🎨 Design Philosophy

This is not a generic AI-generated portfolio. It's a **bespoke photo journal** designed specifically for a family's memories:

- **Typography:** Fraunces (display serif) + Plus Jakarta Sans (body) — no generic Inter/Roboto
- **Palette:** Dark ink tones with saffron/rose/jade accents — warm, personal, not corporate
- **Motion:** Framer Motion with staggered reveals, parallax collage, smooth lightbox transitions
- **Glassmorphism:** Translucent surfaces with backdrop blur — Apple-level polish
- **Responsive:** Mobile-first, tested from 320px (small phones) to 1920px+ (large monitors)

**Zero AI slop.** Every color, font, animation was chosen deliberately.

---

## 🔒 Privacy & Security

- **No server.** All API calls run in your browser.
- **No uploads.** Photos are fetched on-demand via Google Photos API, never copied to any server.
- **Session-only tokens.** OAuth tokens live in `sessionStorage` and die when you close the tab.
- **PKCE flow.** Industry-standard secure OAuth for SPAs — no client secrets in code.
- **Transparent.** Open source. Inspect the code yourself.

---

## 🛠️ Development Scripts

```bash
npm run dev       # Start local dev server (port 5173)
npm run build     # Build for production (output: dist/)
npm run preview   # Preview production build locally
npm run deploy    # Build + deploy to GitHub Pages (requires gh-pages package)
```

### Custom Base Path

If deploying to a **subdirectory** (e.g., `https://example.com/photos/`), set the `BASE` env var:

```bash
BASE=/photos/ npm run build
```

The GitHub Actions workflow auto-detects this.

---

## 🐛 Troubleshooting

### "Demo mode" persists after setting `VITE_GOOGLE_CLIENT_ID`

- Restart the dev server after changing `.env.local`
- Check the browser console for errors
- Verify the Client ID format: `<numbers>-<hash>.apps.googleusercontent.com`

### OAuth redirect fails with "redirect_uri_mismatch"

- The redirect URI in Google Cloud Console **must exactly match** your site's callback URL
- **Protocol matters:** `http://` vs `https://`
- **Trailing slashes matter:** `/auth/callback` vs `/auth/callback/`
- For GitHub Pages, ensure you included the repo name: `/<repo-name>/auth/callback`

### Photos won't load after sign-in

- Check browser console for API errors
- Verify the Google Photos Library API is **enabled** in your GCP project
- Check that your Google account has photos in Google Photos
- Try revoking access and signing in again: [myaccount.google.com/permissions](https://myaccount.google.com/permissions)

### Build fails on GitHub Actions

- Ensure `VITE_GOOGLE_CLIENT_ID` is set in **Repository Secrets** (not Variables)
- Check the Actions logs: repo > Actions tab > click the failed run

### Photos appear blurry

- Google Photos API serves images at the requested size via URL parameters
- The app requests `w=2048` for full-size, `w=600` for thumbs
- If you see blur, the original photo may be lower resolution

---

## 📦 Tech Stack

| Layer          | Technology                        |
|----------------|-----------------------------------|
| **Framework**  | React 18 + TypeScript             |
| **Build**      | Vite 5                            |
| **Styling**    | Tailwind CSS 3                    |
| **Animation**  | Framer Motion 11                  |
| **Icons**      | Lucide React                      |
| **Hosting**    | GitHub Pages (static)             |
| **APIs**       | Google Photos Library API, Facebook Graph API (optional) |

---

## 🤝 Contributing

This is a personal family project, but if you fork it and make improvements, feel free to open a PR. Ideas welcome:

- [ ] Video support (Google Photos API supports it)
- [ ] Map view (cluster photos by location)
- [ ] Face detection (Google Photos API has person detection, but it's limited)
- [ ] Download original photo (add a button in lightbox)
- [ ] Shared albums (Google Photos API supports shared albums)

---

## 📄 License

**MIT License** — you're free to fork, modify, and use this for your own family gallery.

See [LICENSE](./LICENSE) for details.

---

## 🙏 Credits

- **Design & Development:** Suresh Bantubilli
- **Fonts:** [Fraunces](https://fonts.google.com/specimen/Fraunces) (Undercase Type), [Plus Jakarta Sans](https://fonts.google.com/specimen/Plus+Jakarta+Sans) (Tokotype)
- **Demo Photos:** [Unsplash](https://unsplash.com) (until you connect Google Photos)

---

## 📧 Contact

For questions or feedback, reach out to **Suresh Bantubilli** via [GitHub Issues](https://github.com/<your-username>/suresh-profile/issues).

---

**Built with care for the moments we almost forgot to keep.**
