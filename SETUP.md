# 🚀 Deployment Checklist

**Complete this checklist before your first deployment to GitHub Pages.**

---

## ☑️ Step 1: Google Cloud Setup

- [ ] Create a Google Cloud project at [console.cloud.google.com](https://console.cloud.google.com/)
- [ ] Enable **Google Photos Library API** (APIs & Services > Library)
- [ ] Configure OAuth consent screen (External, add your email as test user)
- [ ] Create OAuth 2.0 Client ID (Web application)
- [ ] Add authorized JavaScript origin: `https://<your-username>.github.io`
- [ ] Add authorized redirect URI: `https://<your-username>.github.io/<repo-name>/auth/callback`
  - **Replace `<your-username>` and `<repo-name>` with your actual GitHub username and repo name**
  - **Example:** `https://sureshbantubilli.github.io/suresh-profile/auth/callback`
- [ ] Copy your Client ID (format: `<numbers>-<hash>.apps.googleusercontent.com`)

---

## ☑️ Step 2: Local Testing (Optional but Recommended)

Before deploying, test locally:

```bash
# 1. Clone the repo
git clone https://github.com/<your-username>/<repo-name>.git
cd <repo-name>

# 2. Install dependencies
npm install

# 3. Create .env.local
cp .env.example .env.local

# 4. Edit .env.local — add your Client ID
nano .env.local  # or use any text editor

# 5. Run locally
npm run dev
```

Visit [http://localhost:5173](http://localhost:5173) and click **"Connect Google Photos"**. If OAuth works, you're ready to deploy.

---

## ☑️ Step 3: GitHub Repository Setup

- [ ] Push code to GitHub:
  ```bash
  git init
  git add .
  git commit -m "Initial commit"
  git branch -M main
  git remote add origin https://github.com/<your-username>/<repo-name>.git
  git push -u origin main
  ```
- [ ] Go to **Settings > Pages** in your GitHub repo
- [ ] Set **Source** to **GitHub Actions** (not "Deploy from branch")
- [ ] Click **Save**

---

## ☑️ Step 4: Add GitHub Secrets

Go to **Settings > Secrets and variables > Actions**:

### Add Secret (required):

- [ ] Click **New repository secret**
- [ ] Name: `VITE_GOOGLE_CLIENT_ID`
- [ ] Value: Your OAuth Client ID from Google Cloud Console
- [ ] Click **Add secret**

### Add Variables (optional):

Click **Variables** tab, then **New repository variable**:

- [ ] `VITE_APP_OWNER` = `Suresh Bantubilli` (or your name)
- [ ] `VITE_PEOPLE` = `Suresh,Nagasireesha,Namish` (or your family names)
- [ ] `VITE_PRIMARY_LOCATION` = `Pune` (or your city)

---

## ☑️ Step 5: Deploy

- [ ] Push any commit to `main` branch (or manually trigger workflow in Actions tab)
- [ ] Wait 2–3 minutes for GitHub Actions to build and deploy
- [ ] Visit your live site at: `https://<your-username>.github.io/<repo-name>/`

---

## ☑️ Step 6: Verify OAuth in Production

- [ ] Visit your live site
- [ ] Click **"Connect Google Photos"**
- [ ] Sign in with your Google account
- [ ] Authorize the app to access Google Photos
- [ ] You should be redirected back to the gallery with your real photos loaded

If you get `redirect_uri_mismatch`, double-check that the redirect URI in Google Cloud Console **exactly matches** your GitHub Pages URL (including the repo name and `/auth/callback`).

---

## 🎉 Done!

Your personal photo gallery is now live. To update:

1. Make changes locally
2. Commit and push to `main`
3. GitHub Actions auto-deploys within 2–3 minutes

---

## 🐛 Common Issues

| Problem | Solution |
|---------|----------|
| "Demo mode" persists in production | Check that `VITE_GOOGLE_CLIENT_ID` is set in GitHub Secrets (not Variables) |
| OAuth redirect fails | Verify redirect URI in Google Cloud Console matches `https://<user>.github.io/<repo>/auth/callback` exactly |
| Build fails on Actions | Check the Actions log for errors; ensure all dependencies are in `package.json` |
| Photos won't load | Ensure Google Photos Library API is enabled; check browser console for errors |

---

## 📚 Next Steps

- Read the full [README.md](./README.md) for detailed documentation
- Customize colors/fonts in `tailwind.config.js` and `src/index.css`
- Edit family details in `src/components/ProfileSection.tsx`
- Add more demo photos in `src/data/demoPhotos.ts` (or remove them once you're live)

---

**Questions?** Open an issue on GitHub or consult the README.
