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

## The landing page

`index.md` holds the code examples, and `.vitepress/theme/Landing.vue` the rest of the page.

The benchmark section reads `.vitepress/theme/benchmark.json`. While that file is `null`, the page says that measuring is in progress. Put only measured results in it, in this format:

| Key | Value |
| --- | --- |
| `measured` | A sentence with the date, machine and versions |
| `method` | The link to the method and raw data |
| `requests` | Requests per second, as `requests[cores][test][server]`. `cores` is a number such as `"1"`, `test` is `small`, `parameters` or `echo`, and one server is named `XitoAPI` |
| `details.note` | The conditions of the table, such as the request rate |
| `details.rows` | A list of `name`, `p99Ms`, `memoryMb` and `buildSeconds`, which is `null` without a build step |
