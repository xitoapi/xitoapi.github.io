---
title: Codon Rules & Compatibility
description: Writing Python code that compiles cleanly with Codon, package interoperability, and supported vs planned features.
---

# Codon Rules & Compatibility

Because [Codon](https://docs.exaloop.io/) compiles your application ahead of time to native machine code, it needs static types at compile time. Following a few clear conventions keeps your source compiling cleanly.

## Python Packages and Codon Interoperability

Codon compiles the app, so [its rules](https://github.com/fastapi-startkit/xito/blob/main/SETUP.md#moving-from-starlette) apply to your own code. Packages that [Codon supports](https://docs.exaloop.io/language/overview#differences-with-python) compile directly into the binary; for other CPython packages, Codon also supports [Python interoperability](https://docs.exaloop.io/integrations/python/python-from-codon/) through `from python import` when a CPython shared library is available at run time.

Packages built specifically for Xito — such as [xitosql](/docs/database/xitosql) — register via `xito.packages` and compile natively into your binary with no CPython dependency.

## Type Annotations and Models

Keep these rules in mind when writing XitoAPI code:

- **Mixed-value dicts need `JSON`:** Every value in a Codon `Dict` shares one type. Use `{"id": JSON(1), "name": JSON("Ada")}` for mixed values, or define a `BaseModel`.
- **Convert values from `model_dump()`:** `model_dump()` returns `Dict[str, JSON]`, so convert values before using them: `int(data["count"]) + 1`.
- **Be explicit with `Optional` and `Dict`:** Write `Optional[int] = None` rather than `int = None`, and `Dict[str, int]` rather than bare `dict`.
- **Compiled models do not share a runtime class hierarchy:** Passing a `UserIn` instance to a helper function typed as `UserBase` does not compile. Returning a `UserIn` from a route handler declared as `-> UserBase` (or with `response_model=UserBase`) does work because `xito build` projects the response.
- **Declare class fields on plain classes:** Any attribute assigned in `__init__` to something other than a plain literal or parameter needs a class-level type annotation, for example `items: Dict[int, Item]`.
- **Async functions returning `Optional[...]`:** An `async def` handler or dependency that returns both a value and `None` must declare `-> Optional[...]` and can only be used as a handler or dependency (not called directly from other code).

## Runtime and Language Details

- **Blocking `def` handlers:** A synchronous `def` handler runs on the worker's event loop in a compiled binary, not in a thread pool as in FastAPI. Keep `def` handlers non-blocking or use `async def`.
- **64-bit integers:** Integers in Codon are 64-bit signed values. Larger whole numbers in a request return `422` (path/query) or `400` (inside JSON), and integer overflow in your own arithmetic wraps around silently.
- **Imports and file names:** Import FastAPI-style symbols from `xitoapi` only — never from `fastapi`, `pydantic`, `starlette`, `uvicorn`, or `xito`. Place models in `.py` files. Non-ASCII text works in strings (including `Query(alias="é")`), while Python identifiers must be ASCII.
- **Always use `xito build`:** Never run `codon build` directly on a XitoAPI app. `xito build` performs the source rewrites that enforce response models and parameter validation.

## Feature Support Matrix

XitoAPI targets FastAPI 0.170.2 behavior and Xito targets Starlette 1.11.2 behavior. Anything not implemented yet stops `xito check` and `xito build` with an error rather than failing silently at run time.

| Area | Available today | Not available yet |
|---|---|---|
| Routing | `@app.get`, `post`, `put`, `patch`, `delete`, `status_code`, `response_model`, `def` & `async def`, `{name:path}` | `APIRouter`, `include_router`, `Mount`, `HTTPEndpoint`, `url_for`, WebSockets |
| Parameters | Path & query (`str`, `int`, `float`, `bool`, `Optional`, `List`), `Query(default, alias)`, `Request` | `Header`, `Cookie`, `Path`, `Body`, `Form`, `File`/`UploadFile`, `Query` constraints |
| Models | `BaseModel`, inheritance, nesting, defaults, methods, `model_dump()`, `JSON`, single JSON body | `Field`, validators, `model_config`, `datetime`/`UUID`/`Decimal`/`Enum` fields, multiple bodies |
| Dependencies | `Depends` (top-level functions & classes), `Annotated`, `Depends()`, `use_cache=False`, sub-dependencies | `yield` dependencies, closure dependencies, router/app-level `dependencies` |
| Responses & lifecycle | `Response`, `JSONResponse`, `PlainTextResponse`, `HTMLResponse`, `RedirectResponse`, cookies, `HTTPException`, `@app.on_event("startup")` | Streaming, `FileResponse`, static files, templates, `lifespan`, shutdown hooks, `BackgroundTasks`, `exception_handlers` |
| Middleware & docs | `Middleware` and `BaseHTTPMiddleware` on `Xito` | Middleware on `XitoAPI`, built-in CORS/GZip/Session/Auth middleware, OpenAPI, `/docs`, `/redoc` |
| Protocol | Built-in HTTP/1.1 server, keep-alive, multi-process workers | TLS/HTTPS, HTTP/2, chunked request bodies |

Continue to [Deployment & Scaling](/docs/deployment) to run your compiled binary in production.
