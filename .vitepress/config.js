import { defineConfig } from 'vitepress'

const trimmedBase = (process.env.BASE_PATH || '').trim().replace(/^\/+|\/+$/g, '')
const base = trimmedBase ? `/${trimmedBase}/` : '/'

export default defineConfig({
  base,
  title: 'XitoAPI',
  description: "FastAPI's API, compiled to a native binary with Codon",
  srcExclude: ['README.md'],
  head: [['link', { rel: 'icon', href: `${base}logo.svg` }]],
  themeConfig: {
    nav: [
      { text: 'Guide', link: '/xitoapi' },
      { text: 'Database', link: '/docs/database/xitosql' },
      { text: 'Xito Core', link: '/docs/xito/' },
      { text: 'Deployment', link: '/docs/deployment' },
    ],
    sidebar: [
      {
        text: 'Getting Started',
        items: [
          { text: 'Introduction', link: '/xitoapi' },
          { text: 'Installation', link: '/docs/installation' },
          { text: 'Quick Start', link: '/docs/quick-start' },
        ],
      },
      {
        text: 'The Basics',
        items: [
          { text: 'Routing & Parameters', link: '/docs/basics/routing' },
          { text: 'Models & Validation', link: '/docs/basics/models' },
          { text: 'Dependencies', link: '/docs/basics/dependencies' },
          { text: 'Responses & Errors', link: '/docs/basics/responses' },
        ],
      },
      {
        text: 'Database',
        items: [
          { text: 'MySQL with xitosql', link: '/docs/database/xitosql' },
        ],
      },
      {
        text: 'Xito Core',
        items: [
          { text: 'Overview & Starlette API', link: '/docs/xito/' },
          { text: 'Middleware & Packages', link: '/docs/xito/middleware' },
        ],
      },
      {
        text: 'Compiled Apps & Deployment',
        items: [
          { text: 'Codon Rules & Compatibility', link: '/docs/codon-rules' },
          { text: 'Deployment & Scaling', link: '/docs/deployment' },
        ],
      },
    ],
    outline: [2, 3],
    search: { provider: 'local' },
    socialLinks: [{ icon: 'github', link: 'https://github.com/xitoapi/xitoapi' }],
  },
})
