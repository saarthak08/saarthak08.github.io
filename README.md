# Saarthak Gupta — Portfolio (`saarthak08.github.io`)

[![CI](https://github.com/saarthak08/saarthak08.github.io/actions/workflows/ci.yml/badge.svg?branch=dev)](https://github.com/saarthak08/saarthak08.github.io/actions/workflows/ci.yml)
[![Deploy](https://github.com/saarthak08/saarthak08.github.io/actions/workflows/deploy.yml/badge.svg?branch=main)](https://github.com/saarthak08/saarthak08.github.io/actions/workflows/deploy.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-d97757.svg)](LICENSE)

Personal portfolio, writing index, and research showcase live at **[saarthak08.github.io](https://saarthak08.github.io)**.

Built with **React**, **Vite**, and **Tailwind CSS v4** in an editorial minimal style (Instrument Serif, Inter, JetBrains Mono; warm paper light mode & matte obsidian dark mode).

## Branching & CI/CD Workflow

```text
feature/*  ──PR──▶  dev  ──PR──▶  main  ──▶  verify-and-build  ──▶  deploy (GitHub Pages)  ──▶  release (Release Please)
```

- **`dev`** (protected): integration branch for feature work and weekly Dependabot PRs. Requires passing `verify` check.
- **`main`** (protected): production branch. Requires passing `verify` check. Merging to `main` deploys to GitHub Pages, and **Release Please** runs only after deployment succeeds (`needs: deploy`).
- **Quality gates:** ESLint, Prettier, Vitest + React Testing Library, and Vite production build.

## Local Development

```bash
npm install
npm run dev
```

## Verification Commands

```bash
npm run lint
npm run format:check   # auto-fix: npm run format
npm test
npm run build
npm audit
```

## Adding a Blog Post

Append a new entry to `src/data/posts.js` on a branch targeting `dev`:

```js
{
  slug: 'my-new-post',
  title: 'Post Title',
  platform: 'DEV.to',
  date: 'Dec 2026',
  readTime: '5 min read',
  tags: ['Java', 'Temporal'],
  url: 'https://dev.to/saarthak08/...',
  excerpt: 'Short summary...',
  highlights: ['Point 1', 'Point 2'],
}
```
