---
title: Xito Core
description: Build compiled async HTTP apps directly with Xito, a Starlette-compatible framework with its own HTTP/1.1 server.
---

# Xito Core

[Xito](https://github.com/fastapi-startkit/xito) (छिटो, "fast" in Nepali) is the async web framework and HTTP/1.1 server underneath XitoAPI. It implements the core API of [Starlette](https://www.starlette.io/) 1.11.2 and compiles directly to a native binary with Codon `0.20.9`.

Use Xito directly when you want lightweight Starlette-style routing and middleware without XitoAPI's Pydantic-style models or `Depends`.

## Creating a Xito App

Create a project with [uv](https://docs.astral.sh/uv/) and add `xito` from PyPI:

```bash
uv init my-xito-app
cd my-xito-app
uv add xito
```

Then save this app as `app.py`:

```python
# app.py
from xito import JSON
from xito.applications import Xito
from xito.exceptions import HTTPException
from xito.responses import JSONResponse
from xito.routing import Route


async def show_post(request):
    post_id = int(request.path_params["id"])
    if post_id > 100:
        raise HTTPException(404, "No such post")
    post = JSON.object()
    post["id"] = post_id
    post["title"] = request.query_params.get("title", "Untitled")
    return JSONResponse(post)


async def create_post(request):
    return JSONResponse(await request.json(), status_code=201)


app = Xito(
    routes=[
        Route("/posts/{id:int}", show_post),
        Route("/posts", create_post, methods=["POST"]),
    ]
)
app.run(host="127.0.0.1", port=8000)
```

Compile and start it:

```bash
uv run xito build app.py
build/app
```

Test it from another terminal:

```bash
curl "http://127.0.0.1:8000/posts/7?title=Hello"
# {"id":7,"title":"Hello"}

curl -X POST -d '{"title":"Hello"}' http://127.0.0.1:8000/posts
# {"title":"Hello"}
```

## Supported Starlette API

Module names mirror Starlette 1.11.2, so migrating imports is straightforward (`from starlette.routing import Route` becomes `from xito.routing import Route`):

| Module | Available API |
|---|---|
| `xito` | `JSON` (`JSON.object()`, `JSON.array()`, `.as_int()`, `.as_str()`, `.is_object()`, `.is_str()`) |
| `xito.applications` | `Xito(debug, routes, middleware)`, `add_route`, `add_middleware`, `on_startup`, `run` |
| `xito.routing` | `Route(path, endpoint, methods)`, `Router`, convertors `str`, `int`, `float`, `path`, `uuid`, slash redirects |
| `xito.requests` | `Request`: `method`, `url`, `headers`, `query_params`, `path_params`, `cookies`, `await body()`, `await json()` |
| `xito.responses` | `Response`, `PlainTextResponse`, `HTMLResponse`, `JSONResponse`, `RedirectResponse`, `set_cookie`, `delete_cookie` |
| `xito.middleware` | `Middleware`, `BaseHTTPMiddleware` (in `xito.middleware.base`) |
| `xito.exceptions` | `HTTPException` |
| `xito.status` | Standard `HTTP_404_NOT_FOUND`-style status constants |

## Differences From Starlette

Because Codon compiles Xito apps into a standalone binary rather than running under Python and ASGI, a few details differ:

- **No ASGI server:** Start the server with `app.run(host="127.0.0.1", port=8000, workers=1)`. Uvicorn and ASGI middleware do not apply.
- **Async handlers only:** Every Xito handler must be `async def`. Leave out the return type annotation or write `-> Coroutine[Response]` (Codon rejects `-> Response` on `async def`). A handler that only raises needs `-> Coroutine[Response]` or a `return`.
- **Path parameters are strings:** Even with `{id:int}`, `request.path_params["id"]` is a `str`, so convert it with `int(request.path_params["id"])`.
- **Typed JSON:** `await request.json()` returns a `JSON` value. Extract scalars with `.as_int()`, `.as_str()`, and similar methods. For mixed-value objects, build a `JSON.object()`.
- **Response helpers are functions:** `JSONResponse`, `PlainTextResponse`, `HTMLResponse`, and `RedirectResponse` are factory functions, so they cannot be subclassed.
- **Handlers cannot be closures:** A nested function that captures outer variables cannot be passed as a route handler. Use a top-level function or a bound method on a class.

Some HTTP edge cases are handled slightly differently on purpose:

- Invalid JSON in `await request.json()` returns `400`, and an `HTTPException` raised in middleware returns its own status code (Starlette returns `500` for both).
- `Allow` on `405` responses lists the methods of every route matching that path.
- `debug=True` returns the error type and message in `500` responses rather than a Python traceback.
- Integers in JSON must fit in signed 64 bits; larger integers return `400`.
- The server manages `Date`, `Connection`, `Content-Length`, and `Transfer-Encoding` itself.

## Not Available in Xito Yet

These Starlette features are not implemented yet: `Mount`, `HTTPEndpoint`, `url_for`, `exception_handlers`, `lifespan`, background tasks, `request.state`, `request.client`, forms and file uploads, streaming responses, static files, templates, WebSockets, test client, and built-in CORS, GZip, session, or authentication middleware.

Continue to [Middleware & Packages](/docs/xito/middleware) to add custom middleware and create compiled packages for Xito.
