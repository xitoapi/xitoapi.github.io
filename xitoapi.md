---
title: Introduction
description: XitoAPI gives you FastAPI's typed routes, models, and Depends, compiled to a native binary with Codon and Xito.
---

# Introduction

XitoAPI is an async web framework with the API of [FastAPI](https://fastapi.tiangolo.com/), compiled to a native binary with [Codon](https://docs.exaloop.io/). It builds on [Xito](https://github.com/fastapi-startkit/xito), an async HTTP framework with Starlette's API and its own built-in HTTP/1.1 server.

You write typed routes, models, and dependencies in Python syntax, and `xito build` compiles the app into a standalone native binary that needs no Python runtime or ASGI server.

## How the Stack Fits Together

The ecosystem has three focused packages:

- **[XitoAPI](https://github.com/xitoapi/xitoapi)** — Typed routes, `BaseModel` validation, `Depends`, response projection, and `HTTPException`, matching the behavior of FastAPI 0.170.2 for its supported features.
- **[Xito](https://github.com/fastapi-startkit/xito)** — The lower-level async framework and built-in HTTP/1.1 server with Starlette 1.11.2's API (`Route`, `Request`, `Response`, `BaseHTTPMiddleware`) and the `xito` build CLI.
- **[xitosql](https://github.com/xitoapi/xitosql)** — A compiled-only, non-blocking MySQL driver built on Codon and MySQL's `libmysqlclient` C API.

All three packages are published on PyPI and installed with [uv](https://docs.astral.sh/uv/) (`uv add xitoapi`, `uv add xito`, or `uv add xitosql`) — see [Installation](/docs/installation).

## Building and Running an App

When you run `uv run xito build app.py`, the `xito` CLI invokes XitoAPI's build plugin, rewrites your routes and models into Codon-compatible source, and compiles the result with Codon into `build/app`. Use `xito check` for a faster non-release compile check while editing:

```bash
uv run xito check app.py      # fast compile check without writing a binary
uv run xito build app.py      # compile a native binary at build/app
build/app                     # run the compiled server
```

## What Is Supported Today

XitoAPI covers the core API needed for typed JSON services:

- Route decorators `@app.get`, `@app.post`, `@app.put`, `@app.patch`, and `@app.delete` with `response_model` and `status_code` on `def` and `async def` handlers
- Path and query parameters typed as `str`, `int`, `float`, `bool`, `Optional`, and `Query` (with defaults and `alias`), including list query parameters
- One JSON request body per route: a `BaseModel`, `List`, or `Dict` with typed elements
- `BaseModel` with inheritance, nesting, defaults, methods, and `model_dump()`
- `Depends` with top-level functions and classes, `use_cache=False`, and `Annotated`
- `HTTPException`, `Request`, `Response`, `JSONResponse`, `PlainTextResponse`, `HTMLResponse`, `RedirectResponse`, and `@app.on_event("startup")`

Import these from `xitoapi`, never from `fastapi`, `pydantic`, `starlette`, `uvicorn`, or `xito`.

## Scope and Current Limits

XitoAPI is in active development and focuses on a clean, predictable subset of FastAPI that compiles to native code. Features not implemented yet — such as `yield` dependencies, `Field`, `Header`, `APIRouter`, `lifespan`, middleware on `XitoAPI`, WebSockets, streaming, and OpenAPI/Swagger UI pages — are rejected at build time with a clear error rather than silently ignored.

Codon compiles the app, so [its rules](/docs/codon-rules) apply to your own code. Packages that [Codon supports](https://docs.exaloop.io/language/overview#differences-with-python) compile directly into the binary; for other CPython packages, Codon also supports [Python interoperability](https://docs.exaloop.io/integrations/python/python-from-codon/) through `from python import` when a CPython shared library is available at run time.

See [Installation](/docs/installation) to set up your environment, or jump to [Quick Start](/docs/quick-start) to build your first app.
