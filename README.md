# Saarthak Gupta

[![Deploy](https://github.com/saarthak08/saarthak08.github.io/actions/workflows/deploy.yml/badge.svg?branch=main)](https://github.com/saarthak08/saarthak08.github.io/actions/workflows/deploy.yml)
[![CI](https://github.com/saarthak08/saarthak08.github.io/actions/workflows/ci.yml/badge.svg?branch=dev&event=push)](https://github.com/saarthak08/saarthak08.github.io/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-2563eb.svg)](LICENSE)

Personal portfolio, posts, and research site live at **[saarthak08.github.io](https://saarthak08.github.io)**.

## Optional Firebase App Check

Set `VITE_FIREBASE_APPCHECK_SITE_KEY` (reCAPTCHA Enterprise site key) in `.env.local` and GitHub Actions Repository Variables to enable Firebase App Check automatically.

## Local Development

```bash
npm install
npm run dev
```

## Checks

```bash
npm run lint && npm run format:check && npm test && npm run build
```
