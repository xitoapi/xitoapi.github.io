---
title: Quick Start
description: Write a XitoAPI app, compile it to a native binary with Codon, run it, and organize a multi-file project.
---

# Quick Start

This walkthrough builds a small shop API, compiles it into a native binary with `xito build`, and tests it with `curl`.

## Creating Your First App

Create a project with [uv](https://docs.astral.sh/uv/) and add XitoAPI:

```bash
uv init my-api
cd my-api
uv add xitoapi
```

In the `my-api` directory, save the following code as `app.py`:

```python
# app.py
from typing import Annotated, Dict, List, Optional

from xitoapi import BaseModel, Depends, HTTPException, XitoAPI

app = XitoAPI()


class UserBase(BaseModel):
    name: str


class UserIn(UserBase):
    password: str


class Item(BaseModel):
    name: str
    price: float
    tags: List[str] = []


class Shop:
    items: Dict[int, Item]

    def __init__(self):
        self.items = {}


shop = Shop()


def get_shop() -> Shop:
    return shop


ShopDep = Annotated[Shop, Depends(get_shop)]


@app.on_event("startup")
async def stock():
    shop.items[1] = Item(name="Tea", price=2.5)


@app.post("/users", status_code=201)
async def create_user(user: UserIn) -> UserBase:
    return user


@app.get("/items")
async def list_items(shop: ShopDep, tag: Optional[str] = None) -> List[Item]:
    return [item for item in shop.items.values() if tag is None or tag in item.tags]


@app.get("/items/{item_id}")
async def read_item(item_id: int, shop: ShopDep) -> Item:
    if item_id not in shop.items:
        raise HTTPException(404, "No such item")
    return shop.items[item_id]


@app.post("/items", status_code=201)
async def create_item(item: Item, shop: ShopDep) -> Item:
    shop.items[len(shop.items) + 1] = item
    return item


app.run(port=8000)
```

Notice two details that keep the code clean for Codon:

- `Shop` declares `items: Dict[int, Item]` on the class body before assigning `self.items = {}` in `__init__`.
- `create_user` takes `UserIn` and declares `-> UserBase`, so the compiled binary strips `password` from the response just as FastAPI does.

## Checking and Building the Binary

Run `xito check` for a fast non-release compile check while editing:

```bash
uv run xito check app.py
```

Then build the release binary and start it:

```bash
uv run xito build app.py
build/app
```

In another terminal, send requests to the running binary:

```bash
curl http://127.0.0.1:8000/items
# [{"name":"Tea","price":2.5,"tags":[]}]

curl -X POST http://127.0.0.1:8000/users \
  -H 'Content-Type: application/json' \
  -d '{"name": "Ada", "password": "secret"}'
# {"name":"Ada"}

curl -X POST http://127.0.0.1:8000/items \
  -H 'Content-Type: application/json' \
  -d '{"name": "Coffee", "price": 3.5, "tags": ["hot"]}'
# {"name":"Coffee","price":3.5,"tags":["hot"]}

curl http://127.0.0.1:8000/items/2
# {"name":"Coffee","price":3.5,"tags":["hot"]}
```

Passing an invalid ID or missing item returns the expected status code:

```bash
curl -i http://127.0.0.1:8000/items/99
# HTTP/1.1 404 Not Found
# {"detail":"No such item"}
```

## Organizing a Multi-File App

As an application grows, split models and dependencies into submodules inside the app's directory:

```text
.
├── app.py
└── shop/
    ├── __init__.py
    ├── models.py
    └── deps.py
```

Put your `BaseModel` classes in `shop/models.py`:

```python
# shop/models.py
from typing import List, Optional

from xitoapi import BaseModel


class Item(BaseModel):
    name: str
    price: float = 0.0
    tags: List[str] = []


class UserOut(BaseModel):
    name: str
    email: Optional[str] = None


class UserIn(UserOut):
    password: str
```

Put shared dependencies in `shop/deps.py`:

```python
# shop/deps.py
from typing import Annotated, Optional

from shop.models import UserIn
from xitoapi import Depends, HTTPException


def require_token(token: Optional[str] = None) -> str:
    if token is None:
        raise HTTPException(401, "Missing token", {"www-authenticate": "Bearer"})
    return token


def current_user(token: Annotated[str, Depends(require_token)]) -> UserIn:
    return UserIn(name=token, password="secret")


CurrentUser = Annotated[UserIn, Depends(current_user)]
```

Then import them from `app.py` and build with `uv run xito build app.py`. XitoAPI's build plugin discovers and rewrites every local `.py` module imported by your entry file.

Continue to [Routing & Parameters](/docs/basics/routing) to explore path parameters, query aliases, and request handling.
