---
title: Routing & Parameters
description: Define HTTP routes, path parameters, query parameters, aliases, and access the Request object in XitoAPI.
---

# Routing & Parameters

XitoAPI registers endpoints with FastAPI's HTTP method decorators and converts path and query parameters into the types declared on your handler signature.

## Defining Routes

Register handlers with `@app.get`, `@app.post`, `@app.put`, `@app.patch`, and `@app.delete`. Each decorator accepts `response_model` and `status_code`:

```python
# app.py
from xitoapi import BaseModel, XitoAPI

app = XitoAPI()


class Note(BaseModel):
    title: str


@app.get("/notes")
async def list_notes() -> list[str]:
    return ["Welcome"]


@app.post("/notes", status_code=201)
async def create_note(note: Note) -> Note:
    return note


@app.put("/notes/{note_id}")
async def replace_note(note_id: int, note: Note) -> Note:
    return note


@app.patch("/notes/{note_id}", status_code=202)
async def update_note(note_id: int, note: Note) -> Note:
    return note


@app.delete("/notes/{note_id}", status_code=204)
async def delete_note(note_id: int) -> None:
    return None


app.run(port=8000)
```

You can register multiple HTTP methods on the same path. Requests using an unregistered method receive a `405 Method Not Allowed` response with an `Allow` header.

### `async def` and `def` Handlers

Both `async def` and plain `def` handlers are supported:

```python
@app.get("/health")
def health() -> dict[str, str]:
    return {"status": "ok"}
```

::: warning
Unlike FastAPI, which runs `def` handlers in a thread pool, a compiled XitoAPI worker runs everything on its single event loop. Use `def` only for fast, non-blocking CPU work; blocking calls inside a `def` handler pause every connection on that worker.
:::

## Path Parameters

Declare path parameters in braces and annotate them in the handler with `str`, `int`, `float`, or `bool`:

```python
@app.get("/items/{item_id}")
async def read_item(item_id: int) -> dict[str, int]:
    return {"item_id": item_id}
```

If a client sends `/items/abc`, XitoAPI answers with `422 Unprocessable Entity` and a validation error describing the bad parameter.

To capture a path containing slashes, add the `:path` convertor:

```python
@app.get("/files/{file_path:path}")
async def read_file(file_path: str) -> str:
    return file_path
```

Avoid placing a numeric parameter directly after another parameter without separator text (such as `{name:path}{id:int}`), as backtracking on very long paths can slow down routing.

## Query Parameters

Any scalar parameter that does not appear in the route path is read from the query string. Supported scalar types are `str`, `int`, `float`, and `bool`, plus `Optional[...]` and `List[...]` of those types.

```python
from typing import Optional

@app.get("/search")
async def search(
    q: str,
    limit: int = 20,
    published: bool = True,
    tag: Optional[str] = None,
) -> str:
    return f"{q} limit={limit} published={published} tag={tag}"
```

Boolean query values follow FastAPI's parsing rules (`true`, `1`, `yes`, `on` for `True`; `false`, `0`, `no`, `off` for `False`).

### Using `Query` and Aliases

Use `Query` with `Annotated` (or as a default value) to set an external parameter `alias`, provide a default, or mark a list parameter as required:

```python
from typing import Annotated, List, Optional
from xitoapi import Query

@app.get("/articles")
async def list_articles(
    tags: Annotated[List[str], Query(alias="tag")] = ["news"],
    page_size: Annotated[int, Query(alias="page-size")] = 20,
    author: Optional[str] = Query(None),
) -> List[str]:
    return tags
```

For a required list query parameter, omit the default:

```python
@app.get("/filter")
async def filter_items(
    ids: Annotated[List[int], Query(alias="id")],
) -> List[int]:
    return ids
```

Non-ASCII aliases such as `Query(alias="é")` are supported as long as the Python parameter name itself uses ASCII characters.

## Reading the `Request` Object

Add a parameter typed as `Request` to inspect the raw HTTP request alongside parsed parameters:

```python
from xitoapi import Request

@app.get("/inspect/{item_id}")
async def inspect_request(item_id: int, request: Request) -> dict[str, str]:
    return {
        "method": request.method,
        "path": request.url.path,
        "agent": request.headers.get("user-agent", "unknown"),
        "raw_id": request.path_params["item_id"],
    }
```

`Request` exposes `method`, `url`, `headers`, `query_params`, `path_params`, `cookies`, `await request.body()`, and `await request.json()`.

## What Is Not Supported Yet

The following FastAPI routing features are not available yet and stop the build with an error if used:

- `APIRouter` and `app.include_router()`
- `Header`, `Cookie`, `Path`, `Body`, `Form`, and `File` / `UploadFile` parameter markers
- Query validation constraints inside `Query(...)` (such as `min_length`, `max_length`, `ge`, `le`, `pattern`)
- Automatic OpenAPI schema generation, `/docs`, and `/redoc`

See [Models & Validation](/docs/basics/models) to parse and validate JSON request bodies.
