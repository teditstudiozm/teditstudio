# Teditstudio deployment

Default public URL: https://teditstudiozm.github.io/teditstudio/

Pages:

- Home: https://teditstudiozm.github.io/teditstudio/
- Work: https://teditstudiozm.github.io/teditstudio/work.html
- Enquiry: https://teditstudiozm.github.io/teditstudio/enquire.html
- Why redirect: https://teditstudiozm.github.io/teditstudio/why-teditstudio.html

## Workflow

`.github/workflows/pages.yml` deploys on every push to `main` that touches site files. It can also be run by hand from **Actions**.

Steps: checkout, configure Pages, `node build.cjs`, upload `_site/`, deploy.

## Build output

`node build.cjs`:

- copies the explicit site files and every file under `assets/` and `projects/` into `_site/`;
- removes preview `noindex` from the public pages and adds canonical URLs;
- removes the Figma capture helper from the home page;
- adds `noindex` to concept pages that do not have it;
- writes `robots.txt` and `sitemap.xml`;
- fails if any local HTML or CSS reference is missing or has the wrong case.

Default site URL: `https://teditstudiozm.github.io/teditstudio/`. Set `SITE_URL` (must end with `/`) to use another domain.

## Before first deploy

Push this folder to a new repository on `main` first. Then pick one host:

**GitHub Pages**

1. In **Settings → Pages**, set **Source** to **GitHub Actions**.
2. Wait for the **Deploy Teditstudio** workflow to finish.

**Cloudflare Pages**

1. In the Cloudflare dashboard, open **Workers & Pages → Create application → Pages → Import an existing Git repository**.
2. Choose **GitHub** and allow access to the repository.
3. Set the build options:
   - **Production branch:** `main`
   - **Build command:** `node build.cjs`
   - **Build output directory:** `_site`
   - **Root directory:** leave empty when the site files are at the repository root. If the site sits in a `teditstudio/` folder, set it to `teditstudio`.
4. Add an environment variable **name** `SITE_URL` with **value** `https://teditstudio.pages.dev/` (keep the `/` at the end). The first part is the project name you choose. Pick `teditstudio` to get https://teditstudio.pages.dev/.
5. Select **Save and Deploy**. The first build starts at once.

On both hosts, each push to `main` rebuilds and deploys the site. The free Cloudflare plan gives free bandwidth and 500 builds a month. A public GitHub repository works on the free Cloudflare plan.

The old `Tedits` repository still hosts `/Tedits/studio/`. Update its footer and card links to the new URL when the new site is live.

## Custom domain

Add the domain in **Settings → Pages**. Then set `SITE_URL: https://your-domain/` in the workflow file so canonical URLs and the sitemap use it.

## Links to the video portfolio

Footer links point to https://teddybear-cpp.github.io/Tedits/ (the separate video and motion site). Change them if that site moves.

## Notes

- The enquiry form keeps its Formspree endpoint in `enquire.html`.
- Concept pages keep `noindex` so search engines do not treat fictional businesses as real ones.
- The old Sanity CMS is not part of this repository yet. The pages use the checked-in content.
