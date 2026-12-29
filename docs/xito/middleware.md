---
title: Middleware & Packages
description: Add custom HTTP middleware in Xito and package compiled Codon libraries with xito.packages and xito.build entry points.
---

# Middleware & Packages

Xito supports Starlette-style HTTP middleware for cross-cutting concerns such as headers, logging, and request guards. It also exposes packaging hooks so third-party libraries can integrate with `xito build`.

## Writing HTTP Middleware

Subclass `BaseHTTPMiddleware` and implement `async def dispatch(self, request, call_next)`, then pass it to `Xito(middleware=[...])` or `app.add_middleware(...)`:

```python
# app.py
from xito.applications import Xito
from xito.middleware import Middleware
from xito.middleware.base import BaseHTTPMiddleware
from xito.responses import PlainTextResponse
from xito.routing import Route


class AddHeader(BaseHTTPMiddleware):
    async def dispatch(self, request, call_next):
        response = await call_next(request)
        response.headers["x-app"] = "demo"
        return response


async def index(request):
    return PlainTextResponse("Hello")


app = Xito(
    routes=[Route("/", index)],
    middleware=[Middleware(AddHeader)],
)
app.run(host="127.0.0.1", port=8000)
```

For quick middleware without a class, Xito accepts `Middleware(fn)` as a shorthand for `Middleware(BaseHTTPMiddleware, dispatch=fn)`:

```python
async def log_request(request, call_next):
    response = await call_next(request)
    print(request.method, request.url.path, response.status_code, flush=True)
    return response


app = Xito(
    routes=[Route("/", index)],
    middleware=[Middleware(log_request)],
)
```

### Ordering and Errors

- In `Xito(middleware=[A, B])`, the first item (`A`) is outermost and runs first on the request and last on the response.
- Calling `app.add_middleware(Outer)` wraps all existing middleware so `Outer` becomes the new outermost layer.
- Raising `HTTPException` inside middleware returns that exception's status code and body instead of a `500`.

Middleware is currently available on `Xito` apps; `XitoAPI` does not expose middleware yet.

## Packaging Libraries for Xito

`xito build` compiles apps in an isolated `CODON_PATH` containing Xito and any installed packages that declare themselves compatible. Two standard Python entry-point groups in `pyproject.toml` control this integration.

### Exposing Compiled Modules (`xito.packages`)

To let compiled apps import your library (as `xitosql` does), register your package directory under `xito.packages`:

```toml
# pyproject.toml
[project.entry-points."xito.packages"]
mylib = "mylib"
```

Keep these rules in mind when publishing a Xito package:

- The module must be a package directory (not a single `.py` file) and its name cannot shadow `xito` or a Codon standard-library module.
- `xito build` links `.codon` and `.py` files from that directory into Codon's import path, preferring `.codon` when both files share the same stem.
- Packages that fail validation are skipped with a warning so unrelated apps can still build.

### Hooking Into the Build (`xito.build`)

Packages that need to transform user source before Codon runs (as `xitoapi` does) register a callable under `xito.build`:

```toml
# pyproject.toml
[project.entry-points."xito.build"]
xitoapi = "xitoapi_build:prepare"
```

`xito build` calls `prepare(file, tmp, library)` with the entry file path, a temporary working directory, and the Codon library directory. The hook returns `None` if the app does not use the package, or `(rewritten_entry_file, [(rewritten_path, original_name), ...])` so compiler diagnostics still point to the developer's original file names.

See [Codon Rules & Compatibility](/docs/codon-rules) for the language rules that apply to compiled apps.
