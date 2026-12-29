---
title: Responses & Errors
description: Return response classes, set status codes and cookies, raise HTTPException, and run startup hooks in XitoAPI.
---

# Responses & Errors

By default, XitoAPI serializes handler return values to JSON with `application/json`. You can also return explicit response objects, set custom status codes and headers, raise `HTTPException`, and register startup hooks.

## Status Codes and Response Models

Set the default HTTP status code on the route decorator, and filter output fields with a return annotation or `response_model`:

```python
# app.py
from xitoapi import BaseModel, XitoAPI

app = XitoAPI()


class UserOut(BaseModel):
    name: str


class UserIn(UserOut):
    password: str


@app.post("/users", status_code=201)
async def create_user(user: UserIn) -> UserOut:
    return user


@app.delete("/users/{user_id}", status_code=204)
async def delete_user(user_id: int) -> None:
    return None


app.run(port=8000)
```

For status codes without a response body (`204`, `205`, `304`, and `1xx`), XitoAPI omits the body automatically.

## Response Classes

Import response classes directly from `xitoapi` when you need plain text, HTML, redirects, or custom headers and cookies:

| Class | Content type | Typical use |
|---|---|---|
| `Response` | Custom (`media_type`) | Raw bytes or text with custom headers |
| `JSONResponse` | `application/json` | Dynamic JSON with custom status or headers |
| `PlainTextResponse` | `text/plain; charset=utf-8` | Plain text endpoints |
| `HTMLResponse` | `text/html; charset=utf-8` | HTML pages or fragments |
| `RedirectResponse` | Empty body (`307` default) | Redirects to another URL |

```python
from xitoapi import (
    HTMLResponse,
    PlainTextResponse,
    RedirectResponse,
    Response,
    XitoAPI,
)

app = XitoAPI()


@app.get("/text")
def read_text() -> Response:
    return PlainTextResponse("Hello", headers={"x-mode": "compiled"})


@app.get("/page")
def read_page() -> HTMLResponse:
    return HTMLResponse("<h1>Welcome</h1>")


@app.get("/old")
async def redirect_old() -> Response:
    return RedirectResponse("/text", status_code=303)
```

### Setting and Deleting Cookies

Call `set_cookie` or `delete_cookie` on any response instance before returning it:

```python
from xitoapi import PlainTextResponse, Response


@app.post("/login")
def login() -> Response:
    response = PlainTextResponse("Signed in")
    response.set_cookie("session", "abc123", httponly=True, samesite="lax")
    return response


@app.post("/logout")
def logout() -> Response:
    response = PlainTextResponse("Signed out")
    response.delete_cookie("session")
    return response
```

## Raising `HTTPException`

Raise `HTTPException` from any handler or dependency to stop execution and return an error response:

```python
from xitoapi import HTTPException, XitoAPI

app = XitoAPI()


@app.get("/items/{item_id}")
async def read_item(item_id: int) -> dict[str, int]:
    if item_id <= 0:
        raise HTTPException(
            status_code=400,
            detail={"item_id": item_id, "min": 1},
            headers={"x-error-code": "invalid-id"},
        )
    if item_id > 100:
        raise HTTPException(404, "Item not found")
    return {"item_id": item_id}
```

`detail` accepts a string or any JSON-serializable value (such as a dict, list, or `BaseModel`) and is wrapped in `{"detail": ...}`. If you omit `detail`, XitoAPI uses the standard HTTP reason phrase for that status code.

Unhandled exceptions are logged and return `500 Internal Server Error`.

## Startup Hooks

Use `@app.on_event("startup")` to run initialization code in each worker before it begins accepting requests. Both `async def` and `def` hooks are supported:

```python
from typing import List
from xitoapi import XitoAPI

app = XitoAPI()
ready: List[str] = []


@app.on_event("startup")
async def warm_cache():
    ready.append("cache")


@app.get("/ready")
def check_ready() -> List[str]:
    return ready
```

`lifespan` context managers, `@app.on_event("shutdown")`, custom `exception_handlers`, and `BackgroundTasks` are not available yet.

Continue to [MySQL with xitosql](/docs/database/xitosql) to connect your compiled app to MySQL.
