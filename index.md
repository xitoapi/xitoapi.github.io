---
layout: home
markdownStyles: false
title: XitoAPI
titleTemplate: FastAPI's API, compiled to a native binary
description: Write your app with FastAPI's API, and compile it to a native binary with its own HTTP server.
---

<Landing>
<template #routes>

```python
from xitoapi import BaseModel, XitoAPI

app = XitoAPI()


class Item(BaseModel):
    name: str
    price: float


@app.post("/shops/{shop_id}/items")
async def create_item(
    shop_id: int, item: Item
) -> Item:
    return item


app.run(port=8000)
```

</template>
<template #depends>

```python
from typing import Annotated

from xitoapi import Depends, HTTPException, XitoAPI

app = XitoAPI()


def page_size(size: int = 20) -> int:
    if size > 100:
        raise HTTPException(400, "Too many")
    return size


@app.get("/items")
async def list_items(
    size: Annotated[int, Depends(page_size)]
) -> list[int]:
    return list(range(size))


app.run(port=8000)
```

</template>
<template #responses>

```python
from xitoapi import BaseModel, XitoAPI

app = XitoAPI()


class User(BaseModel):
    name: str


class NewUser(User):
    password: str


@app.post("/users", status_code=201)
async def create_user(user: NewUser) -> User:
    return user  # without the password


app.run(port=8000)
```

</template>
<template #terminal>

```bash
$ uv run xito build app.py
$ build/app

# in another terminal
$ curl http://127.0.0.1:8000/shops/7/items \
    -d '{"name": "Tea", "price": 4.5}' \
    -H 'Content-Type: application/json'

{"name":"Tea","price":4.5}
```

</template>
</Landing>
