# Cameron Barnwell, Portfolio

The live site: `index.html` plus everything in `img/`. No build step, no database.

## 1. Put it on GitHub (about 5 minutes)

1. Sign in at github.com, then click **+** (top right) → **New repository**.
2. Name it `portfolio`, leave it **Public**, and click **Create repository**.
3. On the next page, click **uploading an existing file**.
4. Open this folder in Finder, select everything inside it (`index.html`, `img`, `_headers`, `README.md`) and drag it all into the browser window.
5. Click **Commit changes**. Wait until the upload finishes.

Alternative: install GitHub Desktop (desktop.github.com), choose **File → Add Local Repository**, pick this folder, then **Publish repository**.

## 2. Host it on Netlify (about 3 minutes)

1. Go to app.netlify.com and sign up **with GitHub**.
2. Click **Add new site → Import an existing project → GitHub**, and pick `portfolio`.
3. Leave **Build command** empty and set **Publish directory** to `.` (a single dot).
4. Click **Deploy**. You get a free address like `something.netlify.app`. Open it and check the videos, decks and magazine.

From then on, any change you push to GitHub goes live by itself in about a minute.

Using Cloudflare Pages instead: dash.cloudflare.com → **Workers & Pages → Create → Pages → Connect to Git**, pick the repo, framework preset **None**, build command empty, output directory `/`.

## 3. Connect your domain

1. In Netlify: **Domain management → Add a domain**, type the name you want, and buy it there if it's free (about $12–15 a year). Netlify connects it and turns on HTTPS for you.
2. If you bought the domain somewhere else (Cloudflare, Namecheap, Porkbun), add it in Netlify the same way and follow the DNS instructions it shows.
3. If the final domain isn't `cameronbarnwellportfolio.com`, open `index.html`, find `og:image`, and change the address so link previews show your photo.

## 4. After it's live

- Swap the claude.ai link on your resume and LinkedIn for the new domain.
- To update the site, edit files in this folder and push to GitHub (or drag the changed files into the repo on github.com).
