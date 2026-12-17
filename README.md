# Ronak Das — Portfolio

Personal portfolio for **Ronak Das**, a Computer Engineering student focused on cloud infrastructure, backend engineering, distributed systems, and Linux internals.

The site pairs a dark editorial layout with a fully interactive hero terminal, a custom pixel cursor, subtle motion, and a continuous atmospheric background.

## Stack

- **React 18** + **TypeScript**
- **Vite 6**
- **Tailwind CSS v4** via `@tailwindcss/vite`
- **React Router 6** for the home page and `/work/:slug` project routes
- **Motion** (`motion/react`) for reveals, page transitions, tilt, and magnetic actions
- **lucide-react** for icons
- **Vitest**, Testing Library, and axe-core for tests and accessibility checks
- **ESLint** + **Prettier** for linting and formatting

## Getting started

```bash
npm install
npm run dev        # start the dev server (http://localhost:5173)
npm run build      # type-check and build to dist/
npm run preview    # preview the production build
npm run lint       # run ESLint
npm run typecheck  # run TypeScript checks
npm run test       # run the test suite
npm run format     # format with Prettier
```

Requires Node.js 20+.

## Features

- **Hero + interactive terminal** — supports `help`, `whoami`, `about`, `projects [--all]`, `skills`, `experience`, `education`, `contact`, `resume`, `neofetch`, `open stock-x`, `clear`, and the hidden `coffee` command, with command history, Tab completion, and a cycling ghost hint.
- **Custom pixel cursor** — smooth pointer tracking, trail, click burst, contextual `VIEW` pill on project cards, and hover states, disabled for touch and reduced-motion users.
- **Continuous background** — shared charcoal-black canvas with subtle grid, grain, warm ambient lighting, and a cursor-following spotlight in the hero.
- **Selected Work** — project cards with subtle 3D tilt, orange hover treatment, and lightweight case-study routes.
- **Technical Toolkit** — categorized skills and education in a responsive editorial grid.
- **About, Experience, Contact** — engineering principles, leadership history, and contact links with restrained scroll reveals.
- **Responsive and accessible** — collapsible mobile navigation, keyboard focus states, skip link, semantic landmarks, and `prefers-reduced-motion` support.

## Project structure

```
src/
├── components/
│   ├── Terminal/        # Interactive terminal, commands, and tests
│   ├── layout/          # Root layout, home page, case study route, background
│   ├── sections/        # Hero, Navbar, Work, About, Skills, Experience, Contact, Footer
│   └── ui/              # Cursor, Reveal, Tilt, Magnetic, ScrollProgress, etc.
├── data/                # Site copy, hero content, and portfolio data
├── lib/                 # Motion tokens and active-section hook
├── styles/              # Tailwind entry and design tokens
├── test/                # Test setup and shell/accessibility tests
├── types/               # Shared content types
├── App.tsx              # Routes
└── main.tsx             # Entry point
public/                  # favicon.svg and resume.pdf
```

## Editing content

- `src/data/portfolio.ts` — projects, skills, education, experience, about copy, and contact links
- `src/data/hero.ts` — hero name, intro, and calls to action
- `src/data/site.ts` — wordmark, navigation, resume link, and footer note
- `src/styles/tokens.css` — color, typography, and motion tokens
- `src/styles/index.css` — base styles and shared background/network layers

## Deployment

`npm run build` outputs a static site to `dist/`. Because the site uses `BrowserRouter`, configure the host to rewrite unknown paths to `/index.html` (SPA fallback) so routes like `/work/stock-x` resolve correctly.

- **Vercel / Netlify / Cloudflare Pages:** use build command `npm run build` and output directory `dist`.
- **GitHub Pages:** set `base` in `vite.config.ts` if hosting under a repository subpath and provide a `404.html` fallback for client-side routes.

## Notes

Before publishing, replace the generated placeholder `public/resume.pdf` and the placeholder email address in `src/data/portfolio.ts`. Some project descriptions are also marked as placeholders in the same file.
