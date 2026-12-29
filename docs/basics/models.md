---
title: Models & Validation
description: Define BaseModel schemas, validate JSON bodies, inherit models, and filter response fields in XitoAPI.
---

# Models & Validation

XitoAPI uses `BaseModel` to validate JSON request bodies and serialize responses. `xito build` generates native Codon validation and serialization code with FastAPI's 422 error shape.

## Defining Models

Import `BaseModel` from `xitoapi` and declare typed fields with optional defaults:

```python
from typing import Dict, List, Optional
from xitoapi import BaseModel


class Item(BaseModel):
    name: str
    price: float = 0.0
    in_stock: bool = True
    tags: List[str] = []
    meta: Dict[str, str] = {}
    note: Optional[str] = None
```

Supported field types are `str`, `int`, `float`, `bool`, `JSON`, another `BaseModel`, and `Optional`, `List`, or `Dict` of those types.

Models can also define methods:

```python
class Order(BaseModel):
    items: List[Item]
    customer: str

    def total(self) -> float:
        return sum(item.price for item in self.items)
```

Mutable defaults such as `tags: List[str] = []` are cloned per instance so one request never mutates another request's default list or dict.

## Request Bodies

Each route accepts at most one JSON body parameter. The body can be a `BaseModel`, a typed `List`, a typed `Dict`, or an `Optional` body with a default of `None`:

```python
from typing import Dict, List, Optional
from xitoapi import BaseModel, XitoAPI

app = XitoAPI()


class Item(BaseModel):
    name: str
    price: float


@app.post("/items", status_code=201)
async def create_item(item: Item) -> Item:
    return item


@app.post("/items/batch")
async def create_batch(items: List[Item]) -> Dict[str, Item]:
    return {item.name: item for item in items}


@app.post("/items/optional")
async def maybe_create(item: Optional[Item] = None) -> Optional[Item]:
    if item is None:
        return None
    return item
```

Send requests with `Content-Type: application/json`. Invalid JSON or type mismatches return `422 Unprocessable Entity` with a `detail` list describing each error's location, type, and message.

## Inheritance and Response Projection

Subclasses inherit all fields and defaults from their parent `BaseModel`:

```python
class UserBase(BaseModel):
    name: str
    email: Optional[str] = None


class UserIn(UserBase):
    password: str
```

When a handler returns `UserIn` but annotates its return type as `-> UserBase` (or passes `response_model=UserBase`), XitoAPI projects the response onto `UserBase` and strips extra fields such as `password`:

```python
@app.post("/users", status_code=201)
async def create_user(user: UserIn) -> UserBase:
    return user  # response contains only name and email
```

`response_model` also works with generic containers such as `List[UserBase]` or `Dict[str, UserBase]`:

```python
@app.post("/users/wrapped", response_model=Dict[str, UserBase])
async def create_wrapped(user: UserIn):
    return {"user": user}
```

::: warning
In compiled code, Codon flattens model inheritance into independent structs. Returning a `UserIn` from a handler declared as `-> UserBase` works because `xito build` projects the response, but passing a `UserIn` directly to a helper function expecting `UserBase` will not compile.
:::

## Using `model_dump()` and `JSON`

Call `model_dump()` on any model to get a `Dict[str, JSON]` of its fields. Because `model_dump()` returns `JSON` values, convert them to concrete types before doing arithmetic or string operations:

```python
data = item.model_dump()
doubled = float(data["price"]) * 2.0
```

In Codon, every value in a plain `Dict` must share one type. When you need a dictionary with mixed value types (for example `int` and `str`), wrap the values with `JSON` — or prefer a `BaseModel`:

```python
from xitoapi import JSON

payload = {"id": JSON(1), "name": JSON("Ada")}
```

## Validation Rules and Limits

- **64-bit integers:** Whole numbers must fit in signed 64-bit integers. Larger integers in query or path parameters return `422`, and larger integers inside JSON bodies return `400`.
- **Non-finite floats:** When projecting through a response model, `NaN` and `Infinity` serialize as `null`.
- **Not supported yet:** Pydantic `Field(...)` constraints, `@field_validator` / `@model_validator`, `model_config`, `datetime` / `UUID` / `Decimal` / `Enum` model fields, and multiple body parameters (`Body(embed=True)`).

See [Dependencies](/docs/basics/dependencies) to share reusable logic across routes.
