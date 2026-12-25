import { defineConfig } from 'vitest/config'
import type { Plugin } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { posts } from './src/data/posts.ts'

function escapeXml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;')
}

function rssFeedPlugin(): Plugin {
  return {
    name: 'rss-feed-generator',
    generateBundle() {
      const siteUrl = 'https://saarthak08.github.io'
      const itemsXml = posts
        .map((post) => {
          const link = `${siteUrl}/#/posts/${post.slug}`
          const parsedDate = Date.parse(post.date)
          const pubDate = Number.isNaN(parsedDate)
            ? new Date().toUTCString()
            : new Date(parsedDate).toUTCString()
          return `    <item>
      <title>${escapeXml(post.title)}</title>
      <link>${escapeXml(link)}</link>
      <guid isPermaLink="true">${escapeXml(link)}</guid>
      <pubDate>${pubDate}</pubDate>
      <description>${escapeXml(post.excerpt)}</description>
    </item>`
        })
        .join('\n')

      const rss = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0">
  <channel>
    <title>Saarthak Gupta — Posts</title>
    <link>${siteUrl}/#/posts</link>
    <description>Posts, notes, and updates by Saarthak Gupta on Spring Boot, Java, distributed systems, and backend engineering.</description>
    <language>en-us</language>
${itemsXml}
  </channel>
</rss>
`
      this.emitFile({
        type: 'asset',
        fileName: 'feed.xml',
        source: rss,
      })
    },
  }
}

export default defineConfig({
  plugins: [react(), tailwindcss(), rssFeedPlugin()],
  base: '/',
  build: {
    rolldownOptions: {
      output: {
        codeSplitting: {
          groups: [
            { name: 'firebase', test: /node_modules[\\/](firebase|@firebase)/ },
            { name: 'react-vendor', test: /node_modules[\\/](react|react-dom|scheduler)/ },
          ],
        },
      },
    },
  },
  test: {
    environment: 'jsdom',
    globals: true,
    setupFiles: './src/test/setup.ts',
    exclude: ['**/node_modules/**', '**/dist/**', 'e2e/**'],
    coverage: {
      provider: 'v8',
      reporter: ['text', 'lcov'],
      include: ['src/**/*.{ts,tsx}'],
      exclude: [
        'src/main.tsx',
        'src/vite-env.d.ts',
        'src/types.ts',
        'src/test/**',
        'src/**/*.test.{ts,tsx}',
      ],
    },
  },
})
