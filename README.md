# Xito documentation

- [Writing an app with FastAPI's API](xitoapi.md)
- [Plan of XitoAPI v1](plans/2026-12-29-xitoapi.md)

## The site

The pages are built with [VitePress](https://vitepress.dev). This needs Node.js 18 or later.

```bash
npm install
npm run dev        # serves the pages, and reloads after each edit
npm run build      # makes .vitepress/dist, and fails on dead links
npm run preview    # serves that build
```

Add a new page to the sidebar in `.vitepress/config.js`.
