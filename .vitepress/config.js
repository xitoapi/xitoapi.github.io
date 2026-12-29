import { defineConfig } from 'vitepress'

const trimmedBase = (process.env.BASE_PATH || '').trim().replace(/^\/+|\/+$/g, '')
const base = trimmedBase ? `/${trimmedBase}/` : '/'

export default defineConfig({
  base,
  title: 'XitoAPI',
  description: "FastAPI's API, compiled to a native binary with Codon",
  lastUpdated: true,
  srcExclude: ['README.md'],
  markdown: {
    config(md) {
      md.renderer.rules.table_open = () => '<div class="table-wrap" tabindex="0"><table>\n'
      md.renderer.rules.table_close = () => '</table></div>\n'
    },
  },
  head: [
    ['link', { rel: 'icon', type: 'image/svg+xml', href: `${base}logo.svg` }],
    ['link', { rel: 'preconnect', href: 'https://fonts.googleapis.com' }],
    ['link', { rel: 'preconnect', href: 'https://fonts.gstatic.com', crossorigin: '' }],
    [
      'link',
      {
        rel: 'stylesheet',
        href: 'https://fonts.googleapis.com/css2?family=Inter+Tight:wght@400;500;600;700;800;900&family=Instrument+Sans:wght@400..700&family=Instrument+Serif:ital@1&family=JetBrains+Mono:wght@400;500;600;700&display=swap',
      },
    ],
  ],
  themeConfig: {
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
