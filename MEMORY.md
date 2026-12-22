# Project Memory: KM Mubin Portfolio

Last updated: 2026-12-22

This file is the single source of truth for any agent continuing this project. Read it before changing code.

## Project overview and goals

Build a GitHub-ready personal portfolio for KM Mubin, a Data Science student in Dhaka, Bangladesh. The website is a fast, responsive, single-page experience with anchor navigation, a persistent light/dark theme toggle, editable content, and a frontend structure that can later consume a CMS or API.

## Tech stack and dependencies

- React 18.3.1
- Vite 6.0.5
- Tailwind CSS 3.4.17 for utility processing
- Custom CSS design tokens and responsive layout in `src/index.css`
- `@vitejs/plugin-react`, PostCSS, and Autoprefixer
- GitHub Actions + GitHub Pages for deployment
- No runtime icon or animation library; icons are small inline SVGs.

Install with `npm install`. Run with `npm run dev`; build with `npm run build`; preview with `npm run preview`.

## Architecture

See README.md for the file map and content workflow. In short: `scripts/build-data.mjs` merges `portfolio.config.json`, public GitHub repositories and LinkedIn form issues into the generated `src/data/site.json`. The page and the LaTeX CVs (`scripts/build-cv.mjs`) both read that file, so they always match.

## Current status

### Done

- React + Vite + Tailwind project scaffolded.
- Content externalized into `portfolio.config.json`.
- Responsive profile layout built for hero, about, research, work, experience, skills, principles, FAQ, contact and footer.
- Light/dark theme toggle implemented with `localStorage` persistence and system-preference fallback.
- Mobile navigation with keyboard-friendly button states implemented.
- Accessible basics included: skip link, semantic sections, labelled controls, descriptive metadata, focusable links, reduced-motion support.
- GitHub Pages workflow added.
- `public/CNAME.example` added as the safe custom-domain placeholder.
- README added with setup, editing, deploy, domain, and backend-adapter guidance.
- Public repository created at `https://github.com/itzmubzy/itzmubzy.github.io`.
- Portfolio source pushed to the `main` branch.
- GitHub Actions build and Pages deployment completed successfully for commit `d7ccc96cf6e5b9f99279573c9e4adb6eea86b3cb`.
- `public/CNAME` added for the chosen custom domain `kmmubin.me`.
- Namecheap apex DNS verified locally against all four GitHub Pages A records.
- Professional profile content expanded with AIUB, climate/agriculture, Bengali NLP, data applications, and updated technical skills.
- The build syncs curated or `portfolio`-tagged public repositories from the `itzmubzy` GitHub account.
- If GitHub is unavailable the build fails and the last deployed site stays online.
- AIESEC experience updated with the current Team Leader - EwA role and completed Exchange Participant Manager role from the supplied profile screenshot.
- Experience entries now support optional `location` and `details` bullet lists.
- WhatsApp contact updated to `+880 1300728183` and added as a direct WhatsApp link.
- Removed the CGPA stat from the About section.
- Expanded the skills config with applied ML, cloud deployment, MLOps, geospatial/remote sensing, business value, and stakeholder-management skills.

### Pending / recommended next

- Set GitHub Pages **Source** to **GitHub Actions** so the compiled `dist` artifact is served instead of the repository source tree.
- Enter `kmmubin.me` under GitHub Pages **Custom domain** and enable **Enforce HTTPS** after certificate verification.
- Add the optional Namecheap `www` CNAME pointing to `itzmubzy.github.io` if the `www` hostname is desired.
- Add descriptions, topics, screenshots, and README documentation to GitHub repositories so the automatic cards are more informative.
- Confirm the published site URL after GitHub's Pages/CDN propagation completes.
- Consider adding automated accessibility checks (for example, Lighthouse or axe) before launch.

## Theme implementation

`index.html` reads `km-mubin-theme` before React paints. `App.jsx` mirrors that value into `document.documentElement.dataset.theme`, updates the `theme-color` meta tag, and persists changes. Theme tokens live at the top of `src/index.css` under `:root` and `:root[data-theme="dark"]`.

## Deploy and attach a custom domain

1. Create a GitHub repository, commit the project, and push the `main` branch.
2. In repository settings, set GitHub Pages source to **GitHub Actions**. This is required for the Vite build artifact to be served.
3. The workflow at `.github/workflows/deploy.yml` runs `npm ci`, builds `dist`, and deploys it.
4. The workflow automatically uses `/` for user-site repositories such as `username.github.io`, and `/<repository-name>/` for ordinary project sites. For a custom root domain, add a repository Actions variable named `VITE_BASE_PATH` with value `/`.
5. The active custom domain is `kmmubin.me`, recorded in `public/CNAME`.
6. In Namecheap, use the four GitHub Pages apex A records: `185.199.108.153`, `185.199.109.153`, `185.199.110.153`, and `185.199.111.153`.
7. Add `kmmubin.me` in GitHub Pages **Custom domain**, wait for HTTPS verification, then enable **Enforce HTTPS**. Add `www` -> `itzmubzy.github.io` as an optional Namecheap CNAME if needed.

### Visibility rule

For a personal GitHub Free account, GitHub Pages is available from public repositories. Pages from private repositories requires GitHub Pro, Team, or Enterprise. If private-repository Pages is available, keep the repository private but set the Pages site visibility to public so visitors do not need repository access. The recommended free repository name for this account is `itzmubzy.github.io` with public visibility.

## How to switch or add a backend later

The UI imports the generated `src/data/site.json`. Preserve its shape when adding a backend.

1. Fetch the backend data in `scripts/build-data.mjs` and merge it there.
2. Keep components unchanged.
3. Add server-side contact handling through a secure endpoint or form provider.
4. Keep secrets out of the client bundle; only public API URLs/config belong in Vite environment variables.

## Conventions

- Use two-space indentation in JavaScript, JSON, CSS, and YAML.
- Use `PascalCase` for React component filenames and component names.
- Use `camelCase` for data keys and functions; use kebab-case for CSS class names.
- Keep content in `portfolio.config.json`; components should render data, not own portfolio facts.
- Use semantic HTML and keep keyboard focus visible.
- Prefer inline SVG for small interface icons so the bundle stays lean.
- Use concise, imperative commit messages with a scope, for example `feat: add project cards` or `docs: update deployment notes`.
- Preserve the visual system: Manrope headings, JetBrains Mono metadata, one blue accent, pill buttons, soft tinted project cards.

## Changelog

### 2026-09-29 - Project scaffold

- Confirmed React + Vite + Tailwind CSS as the stack.
- Added package metadata, Vite config, Tailwind/PostCSS config, Git ignore rules, and entry HTML.

### 2026-09-29 - Content contract

- Added `portfolio.config.json` with KM Mubin's identity, resume-grounded projects, skills, leadership, contact, and footer content.

### 2026-09-29 - Portfolio UI

- Added the responsive single-page React composition.
- Added reusable section heading, theme toggle, and project card components.
- Added the editorial design system, dark theme tokens, responsive breakpoints, hover/focus states, and reduced-motion support.

### 2026-09-29 - Deployment and handoff docs

- Added GitHub Pages workflow and custom-domain placeholder.
- Added README setup/deployment instructions.
- Added this MEMORY.md handoff source of truth.

### 2026-09-29 - Build verification

- Installed dependencies and generated a successful Vite production build.
- Added a small Tailwind utility usage to keep the build's content scan meaningful.
- Browser preview was attempted, but no browser surface is available in this environment; visual QA remains a recommended local follow-up.

### 2026-09-29 - Hero portrait refinement

- Inspected the existing portrait asset in the workspace and added a public copy for Vite to serve.
- Updated the hero visual to use the portrait with a lightweight editorial frame, orbit lines, and initials badge.

### 2026-09-29 - Pages base-path hardening

- Updated the GitHub Pages workflow to default to a repository subpath.
- Documented the `VITE_BASE_PATH=/` Actions variable for user-site and custom-domain deployments.

### 2026-09-29 - GitHub visibility guidance

- Documented the GitHub Free versus Pro/Team/Enterprise Pages limitation.
- Documented the public-repository recommendation and private-source/public-site option.

### 2026-09-29 - Public repository hygiene

- Excluded the local resume PDF and duplicate root portrait from the Git-tracked deployment payload because the repository is public.
- Kept the intended hero portrait at `public/KM MUBIN photo.jpeg` for the website.

### 2026-09-29 - GitHub publication

- Created the public repository `itzmubzy/itzmubzy.github.io`.
- Pushed the portfolio source to `main` without the local resume PDF.
- Confirmed successful GitHub Actions build and GitHub Pages deployment.

### 2026-09-29 - User-site base path fix

- Fixed the Pages workflow so `itzmubzy.github.io` builds with root asset paths (`/`) instead of a project-site subpath.
- Kept repository subpath behavior for ordinary project-site repositories.

### 2026-09-29 - Custom domain preparation

- Added `public/CNAME` with `kmmubin.me`.
- Documented the Namecheap A records and optional `www` CNAME.
- Recorded the remaining GitHub Pages settings: Source = GitHub Actions, Custom domain = `kmmubin.me`, then Enforce HTTPS after verification.

### 2026-09-30 - GitHub repository synchronization

- Expanded the public profile copy with AIUB, climate/agriculture, Bengali NLP, data applications, and current technical interests.
- Added `src/data/githubRepos.js` to fetch and map public GitHub repositories without a frontend token.
- Added live repository cards and a GitHub profile link to the Projects section.
- Kept curated JSON projects as a fallback and documented repository filtering in README and this memory file.

### 2026-09-30 - AIESEC experience update

- Added the current Team Leader - EwA role at AIESEC in Bangladesh BD / Dhaka North East.
- Added the Mar-Sep 2026 Exchange Participant Manager - Outgoing Global Exchange role.
- Added config-driven responsibility bullets and work-mode labels to the Experience section.

### 2026-09-30 - Contact, project filters, and skills update

- Replaced the displayed contact number with the supplied WhatsApp number and added a `wa.me` link.
- Removed the CGPA statistic from the About section.
- Filtered the portfolio and GitHub profile-config repositories out of the automatic project section.
- Added requested ML, NLP/LLM, computer vision, time-series, geospatial, cloud, MLOps, leadership, and stakeholder skills.

### 2026-12-22 - Redesign, daily sync and LaTeX CVs

- Replaced the editorial layout with a compact single-column profile layout.
- Moved the GitHub sync from the browser to the build and limited it to curated or `portfolio`-tagged repositories.
- Added the owner-only LinkedIn form, a daily rebuild and three LaTeX CVs.
- LinkedIn is not scraped: there is no public API for it and scraping breaks LinkedIn's terms.
