# KM Mubin Portfolio

A responsive, single-page portfolio for KM Mubin, a Data Science student interested in exploratory data analysis, statistical reasoning, and practical machine learning.

## Stack

- React 18
- Vite 6
- Tailwind CSS 3 (utility layer plus custom CSS design system)
- GitHub Actions + GitHub Pages deployment

## Run locally

```bash
npm install
npm run dev
```

Open the local URL printed by Vite. To create a production build:

```bash
npm run build
npm run preview
```

## How it stays up to date

The site and CVs are rebuilt on every push, every day at about 07:17 Dhaka time, and whenever you add a LinkedIn post. If a step fails, the last good version stays online.

| Source | What it feeds |
|---|---|
| [`portfolio.config.json`](./portfolio.config.json) | All text: about, projects, skills, experience, education, FAQ, CV setup |
| Public GitHub repositories | Project cards and CV projects |
| LinkedIn form | Achievements, experience, research, projects, general updates |

### Show a GitHub project

Add the topic `portfolio` to any public repository on GitHub (repository page, gear icon next to **About**). To write your own title, description or tags, add the repository under `github.repos` in `portfolio.config.json`; anything listed there is shown without needing the topic.

### Add a LinkedIn post

LinkedIn has no public way to read your posts automatically, so use [this form](https://github.com/itzmubzy/itzmubzy.github.io/issues/new?template=linkedin-post.yml). It works on a phone. Edit the issue to change the entry, or close it to remove it. Only issues opened by the repository owner are used. The issues are public.

### CVs

The `cvs` list in `portfolio.config.json` defines each PDF: its summary, the order of `sections`, and which sections are `brief` (no bullet details; experience shows only role, organisation and dates). [`scripts/build-cv.mjs`](./scripts/build-cv.mjs) writes the LaTeX and compiles it. Emoji and non-Latin text such as Bangla show on the site but are left out of the PDFs.

`npm run build` needs `pdflatex` (MiKTeX or TeX Live). `npm run dev` does not, but CV links only work after a build. `npm test` checks the form reader and the LaTeX escaping.

## Theme behavior

The theme toggle is in the header. It stores the preference under `km-mubin-theme` in `localStorage` and falls back to the user's system preference on first visit. The small inline script in `index.html` prevents a light/dark flash during initial load.

## Deploy to GitHub Pages

1. Create a GitHub repository and push this folder to the `main` branch.
2. In GitHub, open **Settings -> Pages** and set **Source** to **GitHub Actions**.
3. Push to `main`; [`.github/workflows/deploy.yml`](./.github/workflows/deploy.yml) builds and deploys `dist`.

### Repository visibility choice

If your personal account is on GitHub Free, use a **public repository** for GitHub Pages. GitHub Pages from private repositories requires GitHub Pro, Team, or Enterprise. When your plan allows Pages from a private repository, the source code can stay private while the deployed Pages site remains visible to everyone on the internet.

Recommended free setup: create a public repository named `itzmubzy.github.io` for the portfolio. Recommended paid/private setup: create a private repository named `itzmubzy.github.io`, then publish its Pages site publicly from the Pages settings.

The workflow automatically uses `/` for a user-site repository such as `username.github.io`, and a repository subpath such as `/repository-name/` for ordinary project sites. For the configured custom domain `kmmubin.me`, keep the repository Actions variable `VITE_BASE_PATH` set to `/`.

You can also set the base path locally for a repository URL such as `https://username.github.io/repository-name/`:

```bash
VITE_BASE_PATH=/repository-name/ npm run build
```

For a custom domain hosted at the root, set the repository variable to `/` before deploying.

## Attach the custom domain

The repository is prepared for `kmmubin.me` through [`public/CNAME`](./public/CNAME).

1. In GitHub, open **Settings -> Pages**, set **Source** to **GitHub Actions**, and enter `kmmubin.me` under **Custom domain**.
2. In Namecheap DNS, set these apex `A` records:
   - `@` -> `185.199.108.153`
   - `@` -> `185.199.109.153`
   - `@` -> `185.199.110.153`
   - `@` -> `185.199.111.153`
3. Optional: add a `CNAME` record for host `www` pointing to `itzmubzy.github.io`.
4. After DNS and GitHub verification complete, enable **Enforce HTTPS** in the same Pages screen.

The apex DNS records are already resolving to GitHub Pages. The `www` record is optional and still needs to be added if that hostname should work.

[`public/CNAME.example`](./public/CNAME.example) remains as a reusable placeholder for future domains.

## Add a backend later

Keep the current JSON file as the local content contract. When a CMS or API is ready:

1. Fetch the backend data in `scripts/build-data.mjs` and merge it into `site.json`.
2. Keep the components unchanged; they only read that file.
3. Move contact form handling to a server endpoint or form provider; never put private API keys in this Vite client.

This keeps the rendering layer independent from the eventual source of truth.

## Project structure

```text
.github/workflows/deploy.yml               # daily sync, CV build, deploy
.github/ISSUE_TEMPLATE/linkedin-post.yml   # LinkedIn form
portfolio.config.json                      # editable content
scripts/build-data.mjs                     # config + GitHub + LinkedIn -> src/data/site.json
scripts/build-cv.mjs                       # site.json -> LaTeX -> public/cv/*.pdf
src/App.jsx, src/components/, src/index.css
```

## Accessibility and performance notes

- Skip link, semantic sections, heading hierarchy, visible focus behavior, labelled controls, and reduced-motion support are included.
- The page uses no heavy image assets or runtime animation libraries. Fonts load from Google Fonts.
- The layout is mobile-first and collapses navigation, grids, and timelines for small screens.
- External social links use `noopener` behavior through `rel="noreferrer"`.
