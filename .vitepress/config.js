import { defineConfig } from 'vitepress'

export default defineConfig({
  title: 'Xito',
  description: "An async web framework, and FastAPI's API, compiled to a native binary",
  // For people who work on Xito, not for its users.
  srcExclude: ['README.md', 'plans/**'],
  head: [['link', { rel: 'icon', href: '/logo.svg' }]],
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
