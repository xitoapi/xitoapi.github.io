import { defineConfig } from 'vitepress'

const trimmedBase = (process.env.BASE_PATH || '').trim().replace(/^\/+|\/+$/g, '')
const base = trimmedBase ? `/${trimmedBase}/` : '/'

export default defineConfig({
  base,
  title: 'Xito',
  description: "An async web framework, and FastAPI's API, compiled to a native binary",
  srcExclude: ['README.md'],
  head: [['link', { rel: 'icon', href: `${base}logo.svg` }]],
  themeConfig: {
    nav: [{ text: 'Guide', link: '/xitoapi' }],
    sidebar: [
      {
        text: 'Guide',
        items: [{ text: "Writing an app with FastAPI's API", link: '/xitoapi' }],
      },
    ],
    outline: [2, 3],
    search: { provider: 'local' },
    socialLinks: [{ icon: 'github', link: 'https://github.com/xitoapi/xitoapi' }],
  },
})
