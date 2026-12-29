<p align="center">
    <img src="public/logo.svg" alt="XitoAPI" width="72" height="72">
</p>

<p align="center">
    <a href="https://vitepress.dev"><img src="https://img.shields.io/badge/docs-VitePress-646cff.svg" alt="VitePress"></a>
    <a href="https://github.com/xitoapi/xitoapi"><img src="https://img.shields.io/badge/status-in%20development-orange.svg" alt="In Development"></a>
</p>

## Introduction

XitoAPI is an async web framework with the API of [FastAPI](https://fastapi.tiangolo.com/), built on [Xito](https://github.com/fastapi-startkit/xito) and compiled to a native binary with [Codon](https://docs.exaloop.io/). The same `app.py` runs on FastAPI and Uvicorn during development and compiles to a native binary with its own HTTP/1.1 server for release. This repository contains the [VitePress](https://vitepress.dev) documentation site and landing page for XitoAPI.

In our two-machine Chirper MySQL 8.4 benchmark on Linode (`g6-standard-2`, 2 vCPU / 4 GB RAM, Ubuntu 24.04 — app and MySQL on one server, `k6` on the other, 60 VUs, 3×15s), XitoAPI with [xitosql](https://github.com/xitoapi/xitosql) reached a median peak throughput of 2,192.5 requests per second on 1 worker and 2,437.9 on 2 workers — 9.8× and 6.0× FastAPI with SQLModel (223.6 and 406.3 req/s), and 1.4× Laravel Rust (1,596.6 and 1,714.2 req/s) in max throughput (Laravel Rust had lower p99 latency at 50 req/s and used less memory). See [xitoapi-benchmark](https://github.com/xitoapi/xitoapi-benchmark) for the method, hardware limits, and raw data.

## Official Documentation

- [Writing an app with FastAPI's API](xitoapi.md)
- [Plan of XitoAPI v1](plans/2026-12-29-xitoapi.md)
- [Benchmark method and raw results](https://github.com/xitoapi/xitoapi-benchmark)

XitoAPI is in development and is not published on PyPI yet. To try it from source, install [uv](https://docs.astral.sh/uv/) and run:

```bash
git clone https://github.com/xitoapi/xitoapi.git
cd xitoapi
uv sync --extra dev
uv run xito build examples/shop.py && build/shop
```

To build or preview this documentation site locally (requires Node.js 18 or later):

```bash
npm install
npm run dev        # serves the pages, and reloads after each edit
npm run build      # makes .vitepress/dist, and fails on dead links
npm run preview    # serves that build
```

Add a new page to the sidebar in `.vitepress/config.js`. `index.md` holds the landing page code examples, `.vitepress/theme/Landing.vue` holds the rest of the page, and `.vitepress/theme/benchmark.json` holds the measured benchmark data (`null` shows the in-progress notice):

| Key | Value |
| --- | --- |
| `measured` | A sentence with the date, machine and versions |
| `method` | The link to the method and raw data |
| `workload` | A short description of the benchmark workload and traffic mix |
| `requests` | Requests per second, as `requests[workers][server]`. `workers` is a count such as `"1"` or `"2"`, and one server starts with `XitoAPI` |
| `details.note` | The conditions of the table, such as the steady-state request rate |
| `details.rows` | A list of `name`, `p99Ms`, `memoryMb` and `buildSeconds` (a number in seconds, a string such as `"Not measured"`, or `null` without a build step) |

## Contributing

Contributions are welcome. Please open an issue to discuss a change before sending a pull request.

## Code of Conduct

In order to ensure that the XitoAPI community is welcoming to all, please treat fellow contributors with respect and maintain constructive, inclusive discussions across issues, pull requests, and community channels.

## Security Vulnerabilities

If you discover a security vulnerability within XitoAPI, please report it privately via [GitHub Security Advisories](https://github.com/xitoapi/xitoapi/security/advisories/new) rather than opening a public issue. All security vulnerabilities will be promptly addressed.

## License

XitoAPI is open-sourced software licensed under the [MIT license](https://github.com/xitoapi/xitoapi/blob/main/LICENSE).
