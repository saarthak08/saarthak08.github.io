# Saarthak Gupta — Portfolio (`saarthak08.github.io`)

Personal portfolio and blog built with **React**, **Vite**, and **Tailwind CSS v4**, automatically deployed to **GitHub Pages** via GitHub Actions.

## Local Development

```bash
npm install
npm run dev
```

## Production Build

```bash
npm run build
npm run preview
```

## Adding a New Blog Post

Append a new entry to `src/data/posts.js` and push to `main`:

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

## Deployment

Every push to `main` triggers `.github/workflows/deploy.yml`, which runs `npm ci && npm run build` and deploys `./dist` to `https://saarthak08.github.io`.
