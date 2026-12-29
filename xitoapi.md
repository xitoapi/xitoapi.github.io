# Writing an app with FastAPI's API

XitoAPI reads and checks requests from the types you declare, as FastAPI does.

## Install

XitoAPI and the version of Xito it needs are not on PyPI yet, so `pip install` does not work. For now, use a clone, with [uv](https://docs.astral.sh/uv/) and Python 3.11 or later:

```bash
git clone https://github.com/xitoapi/xitoapi.git
cd xitoapi
uv sync --extra dev
```

Once both are released, `pip install "xitoapi[dev]"` will replace this, and the commands below will work without `uv run`.

## Write and run an app

Save this as `app.py` in the clone:

```python
from typing import Annotated

from xitoapi import BaseModel, Depends, HTTPException, XitoAPI

app = XitoAPI()

class UserBase(BaseModel):
    name: str

class UserIn(UserBase):
    password: str

def page_size(size: int = 20) -> int:
    if size > 100:
        raise HTTPException(400, "Too many")
    return size

@app.post("/users", status_code=201)
async def create_user(user: UserIn) -> UserBase:
    return user    # the answer has no password

@app.get("/shops/{shop_id}")
async def read_shop(shop_id: int, size: Annotated[int, Depends(page_size)]) -> list[int]:
    return [shop_id, size]

app.run(port=8000)
```

During development, run it on Python. It is then served by FastAPI and Uvicorn, and reloads after each edit:

```bash
uv run python app.py
```

For release, compile it. The binary needs no Python:

```bash
uv run xito check app.py    # reports what would stop a build
uv run xito build app.py
build/app
```

An app that runs on Python may still fail to build, so run `xito check` before you push, and test the binary too. [examples/shop.py](https://github.com/xitoapi/xitoapi/blob/main/examples/shop.py) is a longer example.

## Features

What it has, with the behaviour of FastAPI 0.170.2:

- `@app.get`, `post`, `put`, `patch` and `delete`, with `response_model` and `status_code`, on `def` and `async def`
- path and query parameters of type `str`, `int`, `float` and `bool`, `Optional`, and `Query` with a default and `alias`
- one JSON body: a model, or a `List` or `Dict` with types
- `BaseModel` with inheritance, nesting, defaults, methods and `model_dump()`
- `Depends` with functions and classes, `use_cache=False`, and `Annotated`
- `HTTPException`, `Request`, the response classes, and `@app.on_event("startup")`

Import these from `xitoapi`, never from `fastapi`, `pydantic` or `xito`. Anything else, such as `yield` in a dependency, `Field`, `Header`, `APIRouter`, `lifespan`, middleware or the docs pages, is not available yet, and the build stops with an error rather than ignoring it.

## Rules for compiled apps

Codon compiles the app, so [its rules](https://github.com/fastapi-startkit/xito/blob/main/SETUP.md#moving-from-starlette) apply to your own code. Packages that [Codon supports](https://docs.exaloop.io/language/overview#differences-with-python) compile directly into the binary; for other CPython packages, Codon also supports [Python interoperability](https://docs.exaloop.io/integrations/python/python-from-codon/) through `from python import` when a CPython shared library is available at run time. In XitoAPI apps, also note:

- A dict with mixed values needs `JSON`: `{"id": JSON(1), "name": JSON("Ada")}`. A model is usually better.
- `model_dump()` returns `JSON` values, so convert them before use: `int(d["n"]) + 1`.
- Write `Optional[int] = None`, not `int = None`, and `Dict[str, int]`, not `dict`.
- Compiled models do not inherit from each other. Passing a `UserIn` to a function that takes a `UserBase` does not compile, but returning one from a handler, as above, does.
- An async function or handler that returns both a value and `None` needs the return type `Optional[...]`, and must be a handler or dependency. Nothing else can call it then.
- An object's fields that `__init__` sets to more than a parameter or plain value need a declaration, for example `rows: List[int]`.
- A `def` handler that waits stops every connection. FastAPI runs it in a thread.
- Whole numbers must fit in 64 bits. Larger ones in a request are answered with a 422, or a 400 inside JSON. Your own arithmetic wraps around silently.
- Models belong in `.py` files. Names outside ASCII work in strings, such as `alias="é"`, but not as identifiers.

Use `xito build`, not `codon build`, which fails for these apps: without the changes that `xito build` makes, `create_user` could answer with the password.

