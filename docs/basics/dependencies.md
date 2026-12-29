---
title: Dependencies
description: Share request logic with Depends, Annotated, class dependencies, sub-dependencies, and per-request caching in XitoAPI.
---

# Dependencies

XitoAPI supports FastAPI's `Depends` system for sharing validation, pagination, authentication, and service lookups across routes. Dependencies can be top-level functions or classes, synchronous or async, and can depend on other dependencies.

## Function Dependencies

Pass a top-level function to `Depends` using `Annotated` or as a default value:

```python
# app.py
from typing import Annotated

from xitoapi import Depends, HTTPException, XitoAPI

app = XitoAPI()


def page_size(size: int = 20) -> int:
    if size > 100:
        raise HTTPException(400, "Maximum page size is 100")
    return size


@app.get("/items")
async def list_items(size: Annotated[int, Depends(page_size)]) -> list[int]:
    return list(range(size))


app.run(port=8000)
```

Dependencies can declare their own path parameters, query parameters, `Request` parameter, or JSON body (subject to the single-body-per-route rule).

## Class Dependencies

Pass a class to `Depends`, or use the empty `Depends()` shorthand so XitoAPI infers the class from the parameter's type annotation:

```python
from typing import Annotated
from xitoapi import Depends, XitoAPI

app = XitoAPI()


class Pagination:
    size: int
    page: int

    def __init__(self, size: int = 10, page: int = 1):
        self.size = size
        self.page = page


@app.get("/articles")
async def list_articles(paging: Annotated[Pagination, Depends()]) -> dict[str, int]:
    return {"page": paging.page, "size": paging.size}
```

You can also write `paging: Pagination = Depends()` or `paging: Annotated[Pagination, Depends(Pagination)]`.

## Sub-Dependencies

Dependencies can depend on other dependencies, and you can alias common `Annotated` types so routes stay concise:

```python
from typing import Annotated, Optional
from xitoapi import BaseModel, Depends, HTTPException, Request, XitoAPI

app = XitoAPI()


class User(BaseModel):
    name: str


def extract_token(request: Request, token: Optional[str] = None) -> str:
    if token is None:
        raise HTTPException(401, "Missing token", headers={"www-authenticate": "Bearer"})
    return token


async def current_user(token: Annotated[str, Depends(extract_token)]) -> User:
    return User(name=token)


CurrentUser = Annotated[User, Depends(current_user)]


@app.get("/me")
async def read_me(user: CurrentUser) -> User:
    return user
```

## Per-Request Caching

By default, a dependency is evaluated once per request even when multiple parameters or sub-dependencies reference it. Pass `use_cache=False` to run it again each time it is requested:

```python
from typing import Annotated
from xitoapi import Depends, XitoAPI

app = XitoAPI()
counter = [0]


def next_number() -> int:
    counter[0] += 1
    return counter[0]


@app.get("/counts")
def show_counts(
    first: Annotated[int, Depends(next_number)],
    cached: Annotated[int, Depends(next_number)],
    fresh: Annotated[int, Depends(next_number, use_cache=False)],
) -> list[int]:
    return [cached - first, fresh - first]  # [0, 1]
```

## Rules and Current Limits

- **Top-level functions and classes only:** `Depends()` requires a top-level function or class. Nested functions that capture outer variables (closures) cannot be cached by type in Codon and are rejected at compile time.
- **No `yield` dependencies yet:** Teardown dependencies using `yield` are not implemented yet and stop the build. For database connections, use `xitosql`'s `async with db.transaction()` or acquire connections inside your handler.
- **No router or app-level `dependencies=[...]` yet:** Declare dependencies on each route handler.

See [Responses & Errors](/docs/basics/responses) to customize HTTP responses, cookies, and error payloads.
