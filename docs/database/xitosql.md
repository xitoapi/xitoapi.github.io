---
title: MySQL with xitosql
description: Connect compiled Xito and XitoAPI apps to MySQL with xitosql, a non-blocking Codon driver built on libmysqlclient.
---

# MySQL with xitosql

[xitosql](https://github.com/xitoapi/xitosql) is a compiled-only, non-blocking MySQL driver for Xito and XitoAPI. It wraps MySQL's `libmysqlclient` non-blocking C API so queries and result reads run asynchronously on Xito's event loop without blocking worker processes.

## Installation

`xitosql` is not published on PyPI yet. Install `xitoapi` from PyPI and `xitosql` from its Git repository:

```bash
pip install xitoapi
pip install "git+https://github.com/xitoapi/xitosql.git"
```

Or declare both in `pyproject.toml` (with `xitosql` sourced from Git when using `uv`):

```toml
# pyproject.toml
[project]
name = "my-api"
version = "0.1.0"
requires-python = ">=3.11"
dependencies = ["xitoapi", "xitosql"]

[tool.uv.sources]
xitosql = { git = "https://github.com/xitoapi/xitosql" }
```

`xito build` discovers `xitosql` automatically through its `xito.packages` entry point.

### Installing `libmysqlclient`

The compiled binary dynamically loads `libmysqlclient` 8.0 or later at startup:

```bash
# macOS
brew install mysql-client

# Ubuntu / Debian
sudo apt install libmysqlclient21
```

MariaDB's client library (`libmariadb`) does not work because it lacks MySQL's non-blocking functions (`mysql_real_connect_nonblocking`, `mysql_real_query_nonblocking`, `mysql_store_result_nonblocking`, `mysql_next_result_nonblocking`).

If `libmysqlclient` is installed in a non-standard directory, set `XITOSQL_LIBRARY` to the shared library path before starting the binary.

## Building and Running

`xitosql` is compiled-only and cannot be imported in CPython. Check, compile, and run your app with `xito`:

```bash
xito check app.py
xito build app.py
build/app
```

## Configuring `Database`

Create a `Database` pool with keyword arguments or a connection URL:

```python
from xitosql import Database

# Keyword arguments
db = Database(
    host="127.0.0.1",
    port=3306,
    user="app",
    password="secret",
    database="shop",
)

# Connection URL (positional or explicit from_url)
db = Database("mysql://app:secret@127.0.0.1:3306/shop?pool_size=20&connect_timeout=5.0")
db = Database.from_url("mysql://app:secret@127.0.0.1:3306/shop", pool_size=20)
```

Connection URLs follow `scheme[+driver]://[user[:password]@]host[:port][/database][?param=value&...]`:

- **Schemes:** `mysql://` and `mysql+libmysqlclient://` (default port `3306`, default user `root`). Other dialects or drivers raise `ValueError`.
- **IPv6:** Wrap IPv6 hosts in brackets, for example `mysql://app:secret@[::1]:3306/shop`.
- **Query parameters:** `pool_size`, `connect_timeout`, and `query_timeout`. Unknown or invalid parameters raise `ValueError`.
- **Overrides:** Explicit keyword arguments override values parsed from the URL (`Database(url, password="override", pool_size=20)`).
- **Special characters:** Percent-encode reserved characters in usernames, passwords, database names, and query values (`@` as `%40`, `:` as `%3A`, `/` as `%2F`, `%` as `%25`, `#` as `%23`).

## Querying and Reading Rows

Use `?` placeholders to bind values safely. Call `await db.fetch(...)` to read rows and `await db.execute(...)` for inserts, updates, and deletes:

```python
# app.py
from typing import List

from xitoapi import BaseModel, XitoAPI
from xitosql import Database

app = XitoAPI()
db = Database("mysql://root:secret@127.0.0.1:3307/xito_test")


class Item(BaseModel):
    id: int
    name: str
    price: float


class ItemIn(BaseModel):
    name: str
    price: float


@app.get("/items")
async def list_items(max_price: float = 100.0) -> List[Item]:
    rows = await db.fetch(
        "SELECT id, name, price FROM items WHERE price <= ? ORDER BY id",
        max_price,
    )
    return [
        Item(
            id=row.get_int("id"),
            name=row.get_str("name"),
            price=row.get_float("price"),
        )
        for row in rows
    ]


@app.post("/items", status_code=201)
async def create_item(item: ItemIn) -> Item:
    result = await db.execute(
        "INSERT INTO items (name, price) VALUES (?, ?)",
        item.name,
        item.price,
    )
    return Item(id=result.last_insert_id, name=item.name, price=item.price)


app.run(port=8000)
```

### Supported Values and `Row` Methods

`?` accepts `None`, `bool`, `int`, `float` (finite values only — `nan` and `inf` raise `ValueError`), `str`, `bytes`, and a non-empty `list` for `IN (?)` clauses. Passing an empty list raises `ValueError`.

Because `libmysqlclient` does not expose non-blocking prepared statements, `xitosql` quotes and escapes values according to the session's SQL mode before sending the query. Never interpolate user input into SQL strings yourself, and remember that `?` cannot be used for table or column names.

Each `Row` exposes typed column readers:

| Method | Return type | Notes |
|---|---|---|
| `row.get_str(name)` | `str` | Any column formatted by MySQL (for example `2026-01-31 09:00:00` for dates) |
| `row.get_int(name)` | `int` | Parses integer columns |
| `row.get_float(name)` | `float` | Parses floating-point or decimal columns |
| `row.get_bool(name)` | `bool` | Returns `True` when non-zero |
| `row.get_bytes(name)` | `bytes` | Raw column bytes |
| `row.is_null(name)` | `bool` | Check before calling a getter on nullable columns |

`db.execute(...)` returns a `Result` with `result.affected_rows` and `result.last_insert_id`.

## Transactions

Open a transaction with `async with db.transaction() as tx:` and call `await tx.commit()` when all statements succeed:

```python
async def move_stock(source_id: int, target_id: int) -> None:
    async with db.transaction() as tx:
        await tx.execute("UPDATE items SET stock = stock - 1 WHERE id = ?", source_id)
        await tx.execute("UPDATE items SET stock = stock + 1 WHERE id = ?", target_id)
        await tx.commit()
```

::: warning
A transaction always rolls back when exiting the `async with` block unless you explicitly call `await tx.commit()`. Codon does not inform `async with` whether an exception occurred inside the block, so `xitosql` cannot commit automatically.
:::

You can also call `await tx.rollback()` explicitly before exiting the block.

## Connection Pool, Timeouts, and Errors

Connections open lazily up to `pool_size` (default `10`), and waiting callers are served in FIFO order. Each worker process owns its own pool, so MySQL can receive up to `pool_size * workers` connections. Call `db.close()` to close idle connections and mark the pool closed.

| Setting | Default | What it limits |
|---|---|---|
| `pool_size` | `10` | Maximum concurrent connections per worker process |
| `connect_timeout` | `5.0` s | Wait for a free pool slot, connection handshake, and `SELECT` reconnect retries |
| `query_timeout` | `30.0` s | Duration of a single statement |

When a connection drops or MySQL restarts:

- **Idle connection:** Replaced transparently with no error.
- **During a `SELECT`:** Retried on a fresh connection for up to `connect_timeout`.
- **During a write or transaction:** Raises `ConnectionLost` because the server may have already executed the statement.

All database errors inherit from `MySQLError` (with MySQL's error number in `error.code`, or `0` for driver errors), with subclasses `ConnectionLost` and `MySQLTimeout`.

## Security and Limits

::: warning
`xitosql` uses TLS if the MySQL server offers it, **but the driver does not verify TLS certificates**. Do not rely on `xitosql` alone to authenticate a MySQL server over an untrusted network — run MySQL on a private network, loopback, or encrypted tunnel.
:::

Keep these additional limits in mind:

- **Hostname lookup:** Resolving a DNS hostname blocks the event loop while opening a new connection. Connecting by IP address (`127.0.0.1` or a private IP) does not block.
- **Query timeouts:** Timing out closes the client socket, but MySQL may continue running the statement on the server.
- **Session state:** `SET SESSION` changes persist on that pooled connection when it is returned to the pool.
- **`SELECT` retries:** A `SELECT` statement that triggers write side effects (such as calling a stored function that mutates data) may run more than once if the connection drops mid-query.

See [Xito Core](/docs/xito/) to learn about the lower-level HTTP framework underneath XitoAPI.
