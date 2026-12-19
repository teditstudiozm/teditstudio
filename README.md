# Teditstudio website

Standalone website for Teditstudio: homepage, work page, enquiry page and seven concept projects.
Plain HTML, CSS and JavaScript. No framework, no CMS and no external build tools.

## Local preview

From this folder:

```sh
python -m http.server 5085 --bind 127.0.0.1
```

Open http://127.0.0.1:5085/index.html. Preview pages keep `noindex`. `build.cjs` adds canonical links and removes `noindex` from the public pages.

## Build

```sh
node build.cjs
```

This copies the site into `_site/`, removes preview-only settings, adds `robots.txt` and `sitemap.xml`, and checks every local HTML/CSS reference. The default site URL is `https://teditstudiozm.github.io/teditstudio/`. Set `SITE_URL` to change it, for example with a custom domain.

## Publish on a new GitHub repository

1. Create a new empty repository, for example `teditstudio`.
2. In this folder, run:
   ```sh
   git init -b main
   git add .
   git commit -m "Publish Teditstudio website"
   git remote add origin https://github.com/TeddyBear-cpp/teditstudio.git
   git push -u origin main
   ```
3. In the repository, open **Settings → Pages** and set **Source** to **GitHub Actions**.
4. The **Deploy Teditstudio** workflow runs on each push to `main` and publishes `_site/`.

With the default URL the site goes live at https://teditstudiozm.github.io/teditstudio/. For a custom domain, set `SITE_URL` in the workflow (for example `SITE_URL: https://teditstudio.com/`) and add the domain in Pages settings. See `DEPLOYMENT.md`.

## Publish on Cloudflare Pages

Cloudflare Pages can use the same GitHub repository. Each push to `main` builds and deploys the site.

1. Push the site to a GitHub repository first, using the steps above. A public repository works on the free Cloudflare plan.
2. Create a free account at https://dash.cloudflare.com.
3. Open **Workers & Pages → Create application → Pages → Import an existing Git repository**. Choose **GitHub** and allow access to the repository.
4. Set the build options:
   - **Production branch:** `main`
   - **Build command:** `node build.cjs`
   - **Build output directory:** `_site`
   - **Root directory:** leave empty when the site files are at the repository root. If the site sits in a `teditstudio/` folder, set it to `teditstudio`.
5. Add an environment variable so the links match the new address:
   - **Name:** `SITE_URL`
   - **Value:** `https://teditstudio.pages.dev/` (keep the `/` at the end)

   The first part is the project name you choose. Pick `teditstudio` to get https://teditstudio.pages.dev/.
6. Select **Save and Deploy**. The first build starts at once.

The free plan gives free bandwidth and 500 builds a month. A custom domain can be added later under **Custom domains** at no cost; you only pay for the domain name. The GitHub Pages workflow file can stay in the repository or be removed if you do not use GitHub Pages. See `DEPLOYMENT.md`.

## Structure

- `index.html`, `work.html`, `enquire.html`, `why-teditstudio.html`: main pages.
- `studio-*.css`, `studio-*.js`, `staggered-grid-reveal.*`, `smooth-scroll.*`, `section-navigation.js`, `enquiry.js`: shared styles and behaviour.
- `assets/`: fonts, hero images, project previews and device mockups.
- `projects/`: seven independent concept sites. Each keeps `noindex`.
- `vendor/`: local copies of Lenis smooth scroll and h5-device-mockups.
- `build.cjs` and `validate-output.cjs`: packaging and reference checks.

The video and motion portfolio stays in its own repository and is linked from the footer.
