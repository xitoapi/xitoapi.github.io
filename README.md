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
| `workload` | A short description of the benchmark workload and traffic mix |
| `requests` | Requests per second, as `requests[workers][server]`. `workers` is a count such as `"1"` or `"2"`, and one server starts with `XitoAPI` |
| `details.note` | The conditions of the table, such as the steady-state request rate |
| `details.rows` | A list of `name`, `p99Ms`, `memoryMb` and `buildSeconds` (a number in seconds, a string such as `"Not measured"`, or `null` without a build step) |
